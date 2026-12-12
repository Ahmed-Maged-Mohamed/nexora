import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';
import { assertTransition } from '../utils/transitions.js';
import { notify } from './notification.service.js';

// FR-01, FR-02: Live landing page stats + featured challenges & companies
export async function getPublicOverview() {
  const [challengesCount, companiesCount, teamsCount, projectsCount, featuredChallenges, featuredCompanies] =
    await Promise.all([
      prisma.challenge.count({ where: { status: 'OPEN', visibility: 'PUBLIC' } }),
      prisma.companyProfile.count({ where: { verificationStatus: 'APPROVED' } }),
      prisma.team.count(),
      prisma.project.count(),
      prisma.challenge.findMany({
        where: { status: 'OPEN', visibility: 'PUBLIC', isFeatured: true },
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          category: { select: { name: true } },
          company: { select: { companyName: true, industry: true } },
          _count: { select: { proposals: true } },
        },
      }),
      prisma.companyProfile.findMany({
        where: { verificationStatus: 'APPROVED' },
        take: 6,
        include: { _count: { select: { challenges: { where: { status: 'OPEN' } } } } },
      }),
    ]);

  return {
    stats: {
      challenges: challengesCount,
      verifiedCompanies: companiesCount,
      teams: teamsCount,
      sponsoredProjects: projectsCount,
    },
    featuredChallenges,
    featuredCompanies,
  };
}

// FR-05: Public directory of approved companies
export async function listApprovedCompanies() {
  return prisma.companyProfile.findMany({
    where: { verificationStatus: 'APPROVED' },
    orderBy: { companyName: 'asc' },
    select: {
      id: true,
      companyName: true,
      industry: true,
      description: true,
      website: true,
      location: true,
      size: true,
      _count: { select: { challenges: { where: { status: 'OPEN' } } } },
    },
  });
}

// FR-03: Store Contact Us messages
export async function submitContactMessage(data) {
  return prisma.contactMessage.create({ data });
}

// FR-41 & FR-43: Role-specific dashboards from live MySQL data
export async function getDashboard(user) {
  if (user.role === 'STUDENT') {
    const sid = user.studentProfile.id;
    const [teams, proposals, projects, unreadNotifications] = await Promise.all([
      prisma.teamMember.count({ where: { studentId: sid } }),
      prisma.proposal.findMany({ where: { team: { members: { some: { studentId: sid } } } }, select: { status: true } }),
      prisma.project.count({ where: { proposal: { team: { members: { some: { studentId: sid } } } } } }),
      prisma.notification.count({ where: { userId: user.id, isRead: false } }),
    ]);

    const statusCounts = ['SUBMITTED', 'UNDER_REVIEW', 'ACCEPTED', 'REJECTED', 'WITHDRAWN'].map((status) => ({
      label: status.replace('_', ' '),
      value: proposals.filter((p) => p.status === status).length,
    }));

    return {
      metrics: [
        { label: 'My Teams', value: teams },
        { label: 'Proposals Sent', value: proposals.length },
        { label: 'Sponsored Projects', value: projects },
        { label: 'Unread Alerts', value: unreadNotifications },
      ],
      chart: { title: 'Proposals by Status', items: statusCounts },
    };
  }

  if (user.role === 'COMPANY') {
    const cid = user.companyProfile.id;
    const [challenges, proposals, projects, pendingOffers] = await Promise.all([
      prisma.challenge.findMany({ where: { companyId: cid }, select: { status: true } }),
      prisma.proposal.count({ where: { challenge: { companyId: cid } } }),
      prisma.project.count({ where: { proposal: { challenge: { companyId: cid } } } }),
      prisma.sponsorship.count({ where: { status: 'PENDING', proposal: { challenge: { companyId: cid } } } }),
    ]);

    const challengeChart = ['DRAFT', 'OPEN', 'CLOSED', 'ARCHIVED'].map((status) => ({
      label: status,
      value: challenges.filter((c) => c.status === status).length,
    }));

    return {
      verificationStatus: user.companyProfile.verificationStatus,
      metrics: [
        { label: 'My Challenges', value: challenges.length },
        { label: 'Proposals Received', value: proposals },
        { label: 'Pending Offers', value: pendingOffers },
        { label: 'Sponsored Projects', value: projects },
      ],
      chart: { title: 'Challenges by Status', items: challengeChart },
    };
  }

  // ADMIN dashboard (FR-43)
  const [users, pendingCompanies, openChallenges, proposals, projects, openReports] = await Promise.all([
    prisma.user.count(),
    prisma.companyProfile.count({ where: { verificationStatus: 'PENDING' } }),
    prisma.challenge.count({ where: { status: 'OPEN' } }),
    prisma.proposal.count(),
    prisma.project.count(),
    prisma.report.count({ where: { status: { in: ['OPEN', 'UNDER_REVIEW'] } } }),
  ]);

  return {
    metrics: [
      { label: 'Total Users', value: users },
      { label: 'Pending Companies', value: pendingCompanies },
      { label: 'Open Challenges', value: openChallenges },
      { label: 'Open Reports', value: openReports },
    ],
    chart: {
      title: 'Platform Funnel',
      items: [
        { label: 'Users', value: users },
        { label: 'Open Challenges', value: openChallenges },
        { label: 'Proposals', value: proposals },
        { label: 'Projects', value: projects },
      ],
    },
  };
}

// FR-44 & BR-16: View/filter users and suspend/reactivate non-admin accounts
export async function listUsers(query = {}) {
  const where = {};
  if (query.role) where.role = query.role;
  if (query.status) where.status = query.status;
  if (query.q) where.email = { contains: String(query.q) };

  return prisma.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      studentProfile: { select: { fullName: true, university: true } },
      companyProfile: { select: { companyName: true, verificationStatus: true } },
    },
  });
}

export async function updateUserStatus(adminId, targetUserId, status) {
  const id = Number(targetUserId);
  if (id === adminId) {
    throw new AppError(400, 'CANNOT_SUSPEND_SELF', 'An administrator cannot suspend their own account.');
  }
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
  if (target.role === 'ADMIN') {
    throw new AppError(403, 'CANNOT_MODIFY_ADMIN', 'Administrator accounts cannot be suspended.');
  }
  return prisma.user.update({
    where: { id },
    data: { status },
    select: { id: true, email: true, role: true, status: true },
  });
}

// FR-45 & NFR-18: Verify companies and record verifier + timestamp
export async function listCompaniesForAdmin() {
  return prisma.companyProfile.findMany({
    orderBy: [{ verificationStatus: 'asc' }, { id: 'desc' }],
    include: {
      user: { select: { id: true, email: true, status: true } },
      verifiedBy: { select: { id: true, email: true } },
    },
  });
}

export async function verifyCompany(adminId, companyProfileId, { status, notes }) {
  const company = await prisma.companyProfile.findUnique({ where: { id: Number(companyProfileId) } });
  if (!company) throw new AppError(404, 'COMPANY_NOT_FOUND', 'Company not found.');

  const updated = await prisma.companyProfile.update({
    where: { id: company.id },
    data: {
      verificationStatus: status,
      verificationNotes: notes,
      verifiedAt: new Date(),
      verifiedById: adminId,
    },
  });

  await notify(
    company.userId,
    'COMPANY_VERIFICATION',
    `Company Verification ${status}`,
    status === 'APPROVED'
      ? 'Your company has been approved! You can now publish challenges.'
      : `Your company verification was rejected. ${notes || ''}`,
    '/profile'
  );
  return updated;
}

// FR-46: Admin view all challenges, close/archive, mark featured
export async function listAllChallengesAdmin() {
  return prisma.challenge.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      category: { select: { name: true } },
      company: { select: { companyName: true } },
      _count: { select: { proposals: true } },
    },
  });
}

export async function moderateChallenge(challengeId, { status, isFeatured }) {
  const challenge = await prisma.challenge.findUnique({ where: { id: Number(challengeId) } });
  if (!challenge) throw new AppError(404, 'CHALLENGE_NOT_FOUND', 'Challenge not found.');
  if (status) assertTransition('Challenge', challenge.status, status);

  return prisma.challenge.update({
    where: { id: challenge.id },
    data: {
      ...(status !== undefined && { status }),
      ...(isFeatured !== undefined && { isFeatured }),
    },
  });
}

// FR-47: Categories management
export async function listCategories(onlyActive = false) {
  return prisma.category.findMany({
    where: onlyActive ? { isActive: true } : undefined,
    orderBy: { name: 'asc' },
  });
}

export async function createCategory(data) {
  return prisma.category.create({ data });
}

export async function updateCategory(id, data) {
  return prisma.category.update({ where: { id: Number(id) }, data });
}

// FR-42 & FR-48: Reports
export async function createReport(reporterId, data) {
  return prisma.report.create({ data: { ...data, reporterId } });
}

export async function listReports() {
  return prisma.report.findMany({
    orderBy: { createdAt: 'desc' },
    include: { reporter: { select: { id: true, email: true, role: true } } },
  });
}

export async function updateReport(id, data) {
  return prisma.report.update({ where: { id: Number(id) }, data });
}
