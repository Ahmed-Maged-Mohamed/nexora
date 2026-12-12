import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';
import { assertTransition } from '../utils/transitions.js';
import { notify, notifyMany } from './notification.service.js';

const PROJECT_INCLUDE = {
  proposal: {
    include: {
      challenge: { select: { id: true, title: true, companyId: true, company: { select: { userId: true, companyName: true } } } },
      team: { include: { members: { include: { student: { select: { id: true, userId: true, fullName: true } } } } } },
    },
  },
  sponsorship: true,
  milestones: { orderBy: [{ sortOrder: 'asc' }, { dueDate: 'asc' }] },
  reviews: {
    include: {
      reviewer: {
        select: {
          id: true,
          role: true,
          studentProfile: { select: { fullName: true } },
          companyProfile: { select: { companyName: true } },
        },
      },
    },
  },
};

function getParticipantRole(project, user) {
  if (user.role === 'ADMIN') return 'ADMIN';
  if (user.role === 'COMPANY' && user.companyProfile?.id === project.proposal.challenge.companyId) {
    return 'COMPANY';
  }
  if (
    user.role === 'STUDENT' &&
    project.proposal.team.members.some((m) => m.studentId === user.studentProfile?.id)
  ) {
    return 'TEAM';
  }
  return null;
}

export async function listProjects(user) {
  const where = {};
  if (user.role === 'STUDENT') {
    where.proposal = { team: { members: { some: { studentId: user.studentProfile.id } } } };
  } else if (user.role === 'COMPANY') {
    where.proposal = { challenge: { companyId: user.companyProfile.id } };
  }
  return prisma.project.findMany({ where, orderBy: { createdAt: 'desc' }, include: PROJECT_INCLUDE });
}

export async function getProjectById(projectId, user) {
  const project = await prisma.project.findUnique({ where: { id: Number(projectId) }, include: PROJECT_INCLUDE });
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found.');
  if (!getParticipantRole(project, user)) {
    throw new AppError(403, 'FORBIDDEN', 'You are not a participant in this project.');
  }
  return project;
}

// FR-34: Sponsoring company defines milestones
export async function createMilestone(user, data) {
  const project = await getProjectById(data.projectId, user);
  if (getParticipantRole(project, user) !== 'COMPANY') {
    throw new AppError(403, 'FORBIDDEN', 'Only the sponsoring company can define milestones.');
  }
  if (project.status !== 'ACTIVE') {
    throw new AppError(400, 'PROJECT_COMPLETED', 'Cannot add milestones to a completed project.');
  }
  return prisma.milestone.create({
    data: {
      projectId: project.id,
      title: data.title,
      description: data.description,
      dueDate: data.dueDate,
      sortOrder: data.sortOrder,
    },
  });
}

// FR-34: Sponsoring company edits / reorders milestone
export async function updateMilestone(milestoneId, user, data) {
  const milestone = await prisma.milestone.findUnique({ where: { id: Number(milestoneId) } });
  if (!milestone) throw new AppError(404, 'MILESTONE_NOT_FOUND', 'Milestone not found.');

  const project = await getProjectById(milestone.projectId, user);
  if (getParticipantRole(project, user) !== 'COMPANY') {
    throw new AppError(403, 'FORBIDDEN', 'Only the sponsoring company can edit milestones.');
  }
  return prisma.milestone.update({
    where: { id: milestone.id },
    data: {
      title: data.title,
      description: data.description,
      dueDate: data.dueDate,
      sortOrder: data.sortOrder,
    },
  });
}

// FR-35: Team member submits milestone progress update
export async function submitMilestone(milestoneId, user, { submissionNotes, deliverableLink }) {
  const milestone = await prisma.milestone.findUnique({ where: { id: Number(milestoneId) } });
  if (!milestone) throw new AppError(404, 'MILESTONE_NOT_FOUND', 'Milestone not found.');

  const project = await getProjectById(milestone.projectId, user);
  if (getParticipantRole(project, user) !== 'TEAM') {
    throw new AppError(403, 'FORBIDDEN', 'Only members of the project team can submit milestone updates.');
  }
  assertTransition('Milestone', milestone.status, 'SUBMITTED');

  const updated = await prisma.milestone.update({
    where: { id: milestone.id },
    data: { status: 'SUBMITTED', submissionNotes, deliverableLink },
  });

  await notify(
    project.proposal.challenge.company.userId,
    'MILESTONE_SUBMITTED',
    'Milestone Update Submitted',
    `Progress submitted for "${milestone.title}" in "${project.title}".`,
    '/projects'
  );
  return updated;
}

// FR-36: Sponsoring company approves milestone or requests revision
export async function reviewMilestone(milestoneId, user, { status, reviewNotes }) {
  const milestone = await prisma.milestone.findUnique({ where: { id: Number(milestoneId) } });
  if (!milestone) throw new AppError(404, 'MILESTONE_NOT_FOUND', 'Milestone not found.');

  const project = await getProjectById(milestone.projectId, user);
  if (getParticipantRole(project, user) !== 'COMPANY') {
    throw new AppError(403, 'FORBIDDEN', 'Only the sponsoring company can review milestones.');
  }
  assertTransition('Milestone', milestone.status, status);

  const updated = await prisma.milestone.update({
    where: { id: milestone.id },
    data: { status, reviewNotes },
  });

  const teamUserIds = project.proposal.team.members.map((m) => m.student.userId);
  await notifyMany(
    teamUserIds,
    'MILESTONE_REVIEWED',
    `Milestone ${status === 'APPROVED' ? 'Approved' : 'Revision Requested'}`,
    `"${milestone.title}" was marked ${status.replace('_', ' ')}.`,
    '/projects'
  );
  return updated;
}

// FR-37: Company marks active project as completed once milestones are satisfied
export async function completeProject(projectId, user, { completionNotes }) {
  const project = await getProjectById(projectId, user);
  if (getParticipantRole(project, user) !== 'COMPANY') {
    throw new AppError(403, 'FORBIDDEN', 'Only the sponsoring company can complete the project.');
  }
  assertTransition('Project', project.status, 'COMPLETED');

  const unsatisfied = project.milestones.filter((m) => m.status !== 'APPROVED');
  if (unsatisfied.length > 0) {
    throw new AppError(400, 'MILESTONES_INCOMPLETE', 'All milestones must be approved before completing the project.');
  }

  const updated = await prisma.project.update({
    where: { id: project.id },
    data: { status: 'COMPLETED', completionNotes, completedAt: new Date() },
  });

  const teamUserIds = project.proposal.team.members.map((m) => m.student.userId);
  await notifyMany(
    teamUserIds,
    'PROJECT_COMPLETED',
    'Project Completed!',
    `"${project.title}" has been marked as completed. You can now leave a review.`,
    '/projects'
  );
  return updated;
}

// FR-38 & BR-15: Participants of a completed project can each submit 1 review
export async function createReview(user, { projectId, rating, comment }) {
  const project = await getProjectById(projectId, user);
  const role = getParticipantRole(project, user);
  if (role !== 'COMPANY' && role !== 'TEAM') {
    throw new AppError(403, 'FORBIDDEN', 'Only participants of this project can submit a review.');
  }
  if (project.status !== 'COMPLETED') {
    throw new AppError(400, 'PROJECT_NOT_COMPLETED', 'Reviews can only be submitted after project completion.');
  }

  const existing = await prisma.review.findUnique({
    where: { projectId_reviewerId: { projectId: project.id, reviewerId: user.id } },
  });
  if (existing) {
    throw new AppError(409, 'ALREADY_REVIEWED', 'You have already reviewed this project.');
  }

  return prisma.review.create({
    data: { projectId: project.id, reviewerId: user.id, rating, comment },
  });
}
