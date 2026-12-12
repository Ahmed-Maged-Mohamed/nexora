import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';
import { assertTransition } from '../utils/transitions.js';
import { notify, notifyMany } from './notification.service.js';

// FR-31 & BR-12: Offer sponsorship only for an ACCEPTED proposal with no pending offer and no project
export async function createSponsorshipOffer(user, { proposalId, supportType, offeredAmount, terms, expiryDate }) {
  if (expiryDate <= new Date()) {
    throw new AppError(400, 'INVALID_EXPIRY', 'Offer expiry date must be in the future.');
  }

  const proposal = await prisma.proposal.findUnique({
    where: { id: proposalId },
    include: {
      challenge: { select: { companyId: true, title: true } },
      team: { include: { members: { include: { student: { select: { userId: true } } } } } },
      project: true,
      sponsorships: { where: { status: 'PENDING' } },
    },
  });

  if (!proposal || proposal.challenge.companyId !== user.companyProfile?.id) {
    throw new AppError(403, 'FORBIDDEN', 'You can only offer sponsorship for proposals to your own challenges.');
  }
  if (proposal.status !== 'ACCEPTED') {
    throw new AppError(400, 'PROPOSAL_NOT_ACCEPTED', 'Sponsorship offers require an accepted proposal.');
  }
  if (proposal.project) {
    throw new AppError(409, 'PROJECT_EXISTS', 'This proposal already has a sponsored project.');
  }
  if (proposal.sponsorships.length > 0) {
    throw new AppError(409, 'PENDING_OFFER_EXISTS', 'A pending sponsorship offer already exists for this proposal.');
  }

  const offer = await prisma.sponsorship.create({
    data: { proposalId, supportType, offeredAmount, terms, expiryDate, status: 'PENDING' },
  });

  const memberUserIds = proposal.team.members.map((m) => m.student.userId);
  await notifyMany(
    memberUserIds,
    'SPONSORSHIP_OFFER',
    'New Sponsorship Offer',
    `You received a sponsorship offer for "${proposal.challenge.title}".`,
    '/proposals'
  );

  return offer;
}

export async function listSponsorships(user) {
  const where = {};
  if (user.role === 'STUDENT') {
    where.proposal = { team: { members: { some: { studentId: user.studentProfile.id } } } };
  } else if (user.role === 'COMPANY') {
    where.proposal = { challenge: { companyId: user.companyProfile.id } };
  }

  return prisma.sponsorship.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      proposal: {
        include: {
          challenge: { select: { id: true, title: true, company: { select: { companyName: true } } } },
          team: { select: { id: true, name: true } },
        },
      },
      project: { select: { id: true, title: true, status: true } },
    },
  });
}

// UC-05 & Table 23: Company cancels pending offer
export async function cancelOffer(offerId, user) {
  const offer = await prisma.sponsorship.findUnique({
    where: { id: Number(offerId) },
    include: { proposal: { include: { challenge: { select: { companyId: true } } } } },
  });
  if (!offer || offer.proposal.challenge.companyId !== user.companyProfile?.id) {
    throw new AppError(403, 'FORBIDDEN', 'You can only cancel your own sponsorship offers.');
  }
  assertTransition('Sponsorship', offer.status, 'CANCELLED');
  return prisma.sponsorship.update({ where: { id: offer.id }, data: { status: 'CANCELLED' } });
}

// FR-32, FR-33, BR-05, BR-11, NFR-05: Team leader accepts or declines offer (transactional project creation)
export async function respondToOffer(offerId, user, accept) {
  const id = Number(offerId);

  return prisma.$transaction(async (tx) => {
    const offer = await tx.sponsorship.findUnique({
      where: { id },
      include: {
        proposal: {
          include: {
            challenge: { select: { title: true, company: { select: { userId: true } } } },
            team: { include: { members: true } },
            project: true,
          },
        },
      },
    });
    if (!offer) throw new AppError(404, 'OFFER_NOT_FOUND', 'Sponsorship offer not found.');

    const isLeader = offer.proposal.team.members.some(
      (m) => m.studentId === user.studentProfile?.id && m.role === 'LEADER'
    );
    if (!isLeader) {
      throw new AppError(403, 'LEADER_REQUIRED', 'Only the team leader can respond to a sponsorship offer.');
    }

    if (offer.status !== 'PENDING') {
      throw new AppError(400, 'INVALID_STATUS', `This offer is already ${offer.status}.`);
    }

    // UC-06 & Table 23: Expire past-due offers and block response
    if (offer.expiryDate <= new Date()) {
      await tx.sponsorship.update({ where: { id }, data: { status: 'EXPIRED' } });
      throw new AppError(400, 'OFFER_EXPIRED', 'This sponsorship offer has expired.');
    }

    if (!accept) {
      assertTransition('Sponsorship', offer.status, 'DECLINED');
      const declined = await tx.sponsorship.update({ where: { id }, data: { status: 'DECLINED' } });
      await notify(
        offer.proposal.challenge.company.userId,
        'SPONSORSHIP_RESPONSE',
        'Sponsorship Offer Declined',
        `Team "${offer.proposal.team.name}" declined your offer for "${offer.proposal.challenge.title}".`,
        '/proposals',
        tx
      );
      return { offer: declined, project: null };
    }

    // Confirm no project exists yet for this proposal (FR-33 & BR-11)
    if (offer.proposal.project) {
      throw new AppError(409, 'PROJECT_EXISTS', 'A project already exists for this proposal.');
    }

    assertTransition('Sponsorship', offer.status, 'ACCEPTED');
    const acceptedOffer = await tx.sponsorship.update({ where: { id }, data: { status: 'ACCEPTED' } });

    const project = await tx.project.create({
      data: {
        proposalId: offer.proposalId,
        sponsorshipId: offer.id,
        title: `${offer.proposal.challenge.title} — ${offer.proposal.team.name}`,
        status: 'ACTIVE',
      },
    });

    await notify(
      offer.proposal.challenge.company.userId,
      'SPONSORSHIP_RESPONSE',
      'Sponsorship Offer Accepted!',
      `Team "${offer.proposal.team.name}" accepted your sponsorship offer. Project "${project.title}" is now active.`,
      '/projects',
      tx
    );

    return { offer: acceptedOffer, project };
  });
}
