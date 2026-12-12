import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';
import { assertTransition } from '../utils/transitions.js';

// FR-04, FR-21, NFR-12: Search, filter, sort, and paginate challenges
export async function listChallenges(query, user) {
  const page = Math.max(1, Number(query.page || 1));
  const limit = Math.min(50, Math.max(1, Number(query.limit || 9)));
  const where = {};

  // Non-admins only browse published/closed challenges from approved companies
  if (query.mine === 'true' && user?.role === 'COMPANY') {
    where.companyId = user.companyProfile.id;
  } else {
    where.status = query.status && ['OPEN', 'CLOSED'].includes(query.status)
      ? query.status
      : { in: ['OPEN', 'CLOSED'] };
    where.company = { verificationStatus: 'APPROVED' };
    if (!user) where.visibility = 'PUBLIC';
  }

  if (query.categoryId) where.categoryId = Number(query.categoryId);
  if (query.skill) where.requiredSkills = { contains: String(query.skill) };
  if (query.hasBudget === 'true') where.budgetMax = { not: null };
  if (query.q) {
    const q = String(query.q);
    where.OR = [
      { title: { contains: q } },
      { summary: { contains: q } },
      { description: { contains: q } },
      { requiredSkills: { contains: q } },
    ];
  }

  const sortMap = {
    newest: { createdAt: 'desc' },
    deadline: { deadline: 'asc' },
    budget: { budgetMax: 'desc' },
  };
  const orderBy = sortMap[query.sort] || sortMap.newest;

  const [items, total] = await Promise.all([
    prisma.challenge.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        company: { select: { id: true, companyName: true, industry: true, location: true } },
        _count: { select: { proposals: true } },
      },
    }),
    prisma.challenge.count({ where }),
  ]);

  return { items, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } };
}

export async function getChallengeById(id, user) {
  const challenge = await prisma.challenge.findUnique({
    where: { id: Number(id) },
    include: {
      category: true,
      company: {
        select: {
          id: true,
          userId: true,
          companyName: true,
          industry: true,
          location: true,
          website: true,
          verificationStatus: true,
        },
      },
      _count: { select: { proposals: true } },
    },
  });

  if (!challenge) throw new AppError(404, 'CHALLENGE_NOT_FOUND', 'Challenge not found.');

  const isOwner = user?.role === 'COMPANY' && user.companyProfile?.id === challenge.companyId;
  const isAdmin = user?.role === 'ADMIN';
  if (!isOwner && !isAdmin) {
    if (challenge.status === 'DRAFT' || challenge.status === 'ARCHIVED') {
      throw new AppError(404, 'CHALLENGE_NOT_FOUND', 'Challenge not found.');
    }
    if (challenge.visibility === 'REGISTERED_ONLY' && !user) {
      throw new AppError(401, 'UNAUTHORIZED', 'Please log in to view this challenge.');
    }
  }
  return challenge;
}

export async function createChallenge(companyProfileId, data) {
  if (data.status === 'OPEN' && data.deadline <= new Date()) {
    throw new AppError(400, 'INVALID_DEADLINE', 'Deadline must be in the future to publish.');
  }
  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category || !category.isActive) {
    throw new AppError(400, 'INVALID_CATEGORY', 'Selected category is not available.');
  }

  return prisma.challenge.create({
    data: { ...data, companyId: companyProfileId, status: data.status || 'OPEN' },
    include: { category: true },
  });
}

export async function updateChallenge(id, companyProfileId, data) {
  const challenge = await prisma.challenge.findUnique({ where: { id: Number(id) } });
  if (!challenge || challenge.companyId !== companyProfileId) {
    throw new AppError(404, 'CHALLENGE_NOT_FOUND', 'Challenge not found.');
  }
  if (challenge.status === 'ARCHIVED') {
    throw new AppError(400, 'CHALLENGE_ARCHIVED', 'Archived challenges cannot be edited.');
  }
  return prisma.challenge.update({ where: { id: challenge.id }, data, include: { category: true } });
}

// FR-20 & Table 23: Allowed status transitions for company challenges
export async function changeChallengeStatus(id, companyProfileId, nextStatus) {
  const challenge = await prisma.challenge.findUnique({ where: { id: Number(id) } });
  if (!challenge || challenge.companyId !== companyProfileId) {
    throw new AppError(404, 'CHALLENGE_NOT_FOUND', 'Challenge not found.');
  }
  assertTransition('Challenge', challenge.status, nextStatus);
  if (challenge.status === 'CLOSED' && nextStatus === 'OPEN' && challenge.deadline <= new Date()) {
    throw new AppError(400, 'DEADLINE_PASSED', 'Cannot reopen a challenge whose deadline has passed.');
  }
  return prisma.challenge.update({ where: { id: challenge.id }, data: { status: nextStatus } });
}
