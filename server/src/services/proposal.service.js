import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';
import { assertTransition } from '../utils/transitions.js';
import { saveValidatedPdf } from '../middleware/upload.js';
import { notify, notifyMany } from './notification.service.js';

// FR-22..26, BR-05..07, BR-14
export async function submitProposal(user, { challengeId, teamId, description, isConfidential }, file) {
  const studentId = user.studentProfile?.id;
  const membership = await prisma.teamMember.findUnique({
    where: { teamId_studentId: { teamId, studentId } },
  });
  if (!membership || membership.role !== 'LEADER') {
    throw new AppError(403, 'LEADER_REQUIRED', 'Only the team leader can submit a proposal.');
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: { company: { select: { userId: true, companyName: true } } },
  });
  if (!challenge || challenge.status !== 'OPEN') {
    throw new AppError(400, 'CHALLENGE_NOT_OPEN', 'Proposals can only be submitted to open challenges.');
  }
  if (challenge.deadline <= new Date()) {
    throw new AppError(400, 'DEADLINE_PASSED', 'The submission deadline for this challenge has passed.');
  }

  // BR-06: One proposal per team per challenge (withdrawn still counts)
  const existing = await prisma.proposal.findUnique({
    where: { challengeId_teamId: { challengeId, teamId } },
  });
  if (existing) {
    throw new AppError(409, 'DUPLICATE_PROPOSAL', 'Your team has already submitted a proposal for this challenge.');
  }

  // Validate and save optional PDF privately before inserting
  const pdfMeta = await saveValidatedPdf(file);

  const proposal = await prisma.proposal.create({
    data: {
      challengeId,
      teamId,
      description,
      isConfidential,
      ...(pdfMeta && { attachments: { create: pdfMeta } }),
    },
    include: {
      challenge: { select: { id: true, title: true } },
      team: { select: { id: true, name: true } },
      attachments: { select: { id: true, originalName: true, sizeBytes: true, mimeType: true } },
    },
  });

  await notify(
    challenge.company.userId,
    'NEW_PROPOSAL',
    'New Proposal Received',
    `Team "${proposal.team.name}" submitted a proposal for "${challenge.title}".`,
    '/proposals'
  );

  return proposal;
}

// FR-25, FR-29, BR-08, BR-09
export async function listProposals(user, query = {}) {
  const where = {};
  if (query.challengeId) where.challengeId = Number(query.challengeId);

  if (user.role === 'STUDENT') {
    where.team = { members: { some: { studentId: user.studentProfile.id } } };
  } else if (user.role === 'COMPANY') {
    where.challenge = { companyId: user.companyProfile.id };
  }
  // ADMIN sees all proposals for moderation (BR-09)

  return prisma.proposal.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      challenge: {
        select: {
          id: true,
          title: true,
          status: true,
          company: { select: { id: true, companyName: true } },
        },
      },
      team: {
        select: {
          id: true,
          name: true,
          university: true,
          members: { select: { studentId: true, role: true } },
        },
      },
      attachments: { select: { id: true, originalName: true, sizeBytes: true } },
      sponsorships: { orderBy: { createdAt: 'desc' } },
      project: { select: { id: true, title: true, status: true } },
    },
  });
}

// FR-27 & BR-09: Only submitting team, challenge owner, or Admin can view/download
async function assertCanAccessProposal(proposalId, user) {
  const proposal = await prisma.proposal.findUnique({
    where: { id: Number(proposalId) },
    include: {
      challenge: { select: { companyId: true } },
      team: { include: { members: { select: { studentId: true } } } },
      attachments: true,
    },
  });
  if (!proposal) throw new AppError(404, 'PROPOSAL_NOT_FOUND', 'Proposal not found.');

  const isAdmin = user.role === 'ADMIN';
  const isOwningCompany = user.role === 'COMPANY' && user.companyProfile?.id === proposal.challenge.companyId;
  const isTeamMember = user.role === 'STUDENT' &&
    proposal.team.members.some((m) => m.studentId === user.studentProfile?.id);

  if (!isAdmin && !isOwningCompany && !isTeamMember) {
    throw new AppError(403, 'FORBIDDEN', 'You are not authorized to access this proposal.');
  }
  return proposal;
}

export async function getAttachmentForDownload(proposalId, attachmentId, user) {
  const proposal = await assertCanAccessProposal(proposalId, user);
  const attachment = proposal.attachments.find((a) => a.id === Number(attachmentId));
  if (!attachment) throw new AppError(404, 'ATTACHMENT_NOT_FOUND', 'Attachment not found.');
  return attachment;
}

// FR-28 & BR-05: Only team leader can withdraw before decision
export async function withdrawProposal(proposalId, user) {
  const proposal = await prisma.proposal.findUnique({
    where: { id: Number(proposalId) },
    include: { team: { include: { members: true } } },
  });
  if (!proposal) throw new AppError(404, 'PROPOSAL_NOT_FOUND', 'Proposal not found.');

  const isLeader = proposal.team.members.some(
    (m) => m.studentId === user.studentProfile?.id && m.role === 'LEADER'
  );
  if (!isLeader) throw new AppError(403, 'LEADER_REQUIRED', 'Only the team leader can withdraw a proposal.');

  assertTransition('Proposal', proposal.status, 'WITHDRAWN');
  return prisma.proposal.update({ where: { id: proposal.id }, data: { status: 'WITHDRAWN' } });
}

// FR-29, FR-30, BR-08, BR-10: Company evaluates proposal (accepting does NOT create a project)
export async function evaluateProposal(proposalId, user, { status, feedback }) {
  const proposal = await prisma.proposal.findUnique({
    where: { id: Number(proposalId) },
    include: {
      challenge: { select: { companyId: true, title: true } },
      team: { include: { members: { include: { student: { select: { userId: true } } } } } },
    },
  });
  if (!proposal || proposal.challenge.companyId !== user.companyProfile?.id) {
    throw new AppError(403, 'FORBIDDEN', 'You can only evaluate proposals submitted to your own challenges.');
  }

  assertTransition('Proposal', proposal.status, status);

  const updated = await prisma.proposal.update({
    where: { id: proposal.id },
    data: { status, feedback },
  });

  const memberUserIds = proposal.team.members.map((m) => m.student.userId);
  await notifyMany(
    memberUserIds,
    'PROPOSAL_DECISION',
    `Proposal ${status.replace('_', ' ')}`,
    `Your proposal for "${proposal.challenge.title}" is now ${status.replace('_', ' ')}.`,
    '/proposals'
  );

  return updated;
}
