import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';
import { notify } from './notification.service.js';

async function assertLeader(teamId, studentProfileId) {
  const membership = await prisma.teamMember.findUnique({
    where: { teamId_studentId: { teamId, studentId: studentProfileId } },
  });
  if (!membership || membership.role !== 'LEADER') {
    throw new AppError(403, 'LEADER_REQUIRED', 'Only the team leader can perform this action.');
  }
}

// FR-13 & NFR-05: Create team + leader membership in one transaction
export async function createTeam(studentProfileId, data) {
  return prisma.$transaction(async (tx) => {
    const team = await tx.team.create({
      data: { ...data, creatorId: studentProfileId },
    });
    await tx.teamMember.create({
      data: { teamId: team.id, studentId: studentProfileId, role: 'LEADER' },
    });
    return tx.team.findUnique({
      where: { id: team.id },
      include: { members: { include: { student: { include: { user: { select: { id: true, email: true } } } } } } },
    });
  });
}

// FR-17: List teams the student belongs to + incoming invitations
export async function getMyTeamsAndInvitations(studentProfileId) {
  const [memberships, incomingInvitations] = await Promise.all([
    prisma.teamMember.findMany({
      where: { studentId: studentProfileId },
      include: {
        team: {
          include: {
            members: {
              include: {
                student: {
                  select: {
                    id: true,
                    fullName: true,
                    university: true,
                    specialization: true,
                    user: { select: { id: true, email: true } },
                  },
                },
              },
            },
            invitations: {
              orderBy: { createdAt: 'desc' },
              include: {
                invitedStudent: {
                  select: { id: true, fullName: true, user: { select: { email: true } } },
                },
              },
            },
          },
        },
      },
    }),
    prisma.teamInvitation.findMany({
      where: { invitedStudentId: studentProfileId, status: 'PENDING' },
      include: { team: { select: { id: true, name: true, university: true, specialization: true } } },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return {
    teams: memberships.map((m) => ({ ...m.team, myRole: m.role })),
    incomingInvitations,
  };
}

export async function updateTeam(teamId, studentProfileId, data) {
  await assertLeader(teamId, studentProfileId);
  return prisma.team.update({ where: { id: teamId }, data });
}

// FR-14: Team leader invites a registered student by email
export async function inviteMember(teamId, leaderStudentId, email) {
  await assertLeader(teamId, leaderStudentId);

  const team = await prisma.team.findUnique({
    where: { id: teamId },
    include: { _count: { select: { members: true } } },
  });
  if (!team) throw new AppError(404, 'TEAM_NOT_FOUND', 'Team not found.');
  if (team._count.members >= team.maxSize) {
    throw new AppError(400, 'TEAM_FULL', 'This team has already reached its maximum size.');
  }

  const targetUser = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: { studentProfile: true },
  });
  if (!targetUser || targetUser.role !== 'STUDENT' || !targetUser.studentProfile) {
    throw new AppError(404, 'STUDENT_NOT_FOUND', 'No registered student found with that email.');
  }

  const targetStudentId = targetUser.studentProfile.id;
  const alreadyMember = await prisma.teamMember.findUnique({
    where: { teamId_studentId: { teamId, studentId: targetStudentId } },
  });
  if (alreadyMember) throw new AppError(409, 'ALREADY_MEMBER', 'Student is already in this team.');

  const pendingInvite = await prisma.teamInvitation.findFirst({
    where: { teamId, invitedStudentId: targetStudentId, status: 'PENDING' },
  });
  if (pendingInvite) throw new AppError(409, 'INVITE_EXISTS', 'A pending invitation already exists.');

  const invite = await prisma.teamInvitation.create({
    data: { teamId, invitedStudentId: targetStudentId, status: 'PENDING' },
    include: { invitedStudent: { select: { id: true, fullName: true, user: { select: { email: true } } } } },
  });

  await notify(
    targetUser.id,
    'TEAM_INVITATION',
    'New Team Invitation',
    `You have been invited to join "${team.name}".`,
    '/teams'
  );

  return invite;
}

export async function cancelInvitation(invitationId, leaderStudentId) {
  const invite = await prisma.teamInvitation.findUnique({ where: { id: invitationId } });
  if (!invite) throw new AppError(404, 'INVITATION_NOT_FOUND', 'Invitation not found.');
  await assertLeader(invite.teamId, leaderStudentId);
  if (invite.status !== 'PENDING') {
    throw new AppError(400, 'INVALID_STATUS', 'Only pending invitations can be cancelled.');
  }
  return prisma.teamInvitation.update({ where: { id: invitationId }, data: { status: 'CANCELLED' } });
}

// FR-15 & NFR-05: Accept/decline invitation inside a transaction
export async function respondInvitation(invitationId, studentProfileId, accept) {
  return prisma.$transaction(async (tx) => {
    const invite = await tx.teamInvitation.findUnique({
      where: { id: invitationId },
      include: {
        team: {
          include: {
            creator: { select: { userId: true } },
            _count: { select: { members: true } },
          },
        },
        invitedStudent: { select: { fullName: true } },
      },
    });

    if (!invite || invite.invitedStudentId !== studentProfileId) {
      throw new AppError(404, 'INVITATION_NOT_FOUND', 'Invitation not found.');
    }
    if (invite.status !== 'PENDING') {
      throw new AppError(400, 'INVALID_STATUS', 'This invitation is no longer pending.');
    }

    if (!accept) {
      const declined = await tx.teamInvitation.update({
        where: { id: invitationId },
        data: { status: 'DECLINED' },
      });
      await notify(
        invite.team.creator.userId,
        'TEAM_INVITATION_RESPONSE',
        'Invitation Declined',
        `${invite.invitedStudent.fullName} declined your invitation to "${invite.team.name}".`,
        '/teams',
        tx
      );
      return declined;
    }

    if (invite.team._count.members >= invite.team.maxSize) {
      throw new AppError(400, 'TEAM_FULL', 'This team is already full.');
    }

    const accepted = await tx.teamInvitation.update({
      where: { id: invitationId },
      data: { status: 'ACCEPTED' },
    });
    await tx.teamMember.create({
      data: { teamId: invite.teamId, studentId: studentProfileId, role: 'MEMBER' },
    });
    await notify(
      invite.team.creator.userId,
      'TEAM_INVITATION_RESPONSE',
      'Invitation Accepted',
      `${invite.invitedStudent.fullName} joined "${invite.team.name}".`,
      '/teams',
      tx
    );
    return accepted;
  });
}

// FR-16: Remove a non-leader member
export async function removeMember(teamId, leaderStudentId, targetStudentId) {
  await assertLeader(teamId, leaderStudentId);
  const member = await prisma.teamMember.findUnique({
    where: { teamId_studentId: { teamId, studentId: targetStudentId } },
  });
  if (!member) throw new AppError(404, 'MEMBER_NOT_FOUND', 'Team member not found.');
  if (member.role === 'LEADER') {
    throw new AppError(400, 'CANNOT_REMOVE_LEADER', 'The team leader cannot be removed.');
  }
  await prisma.teamMember.delete({ where: { id: member.id } });
}
