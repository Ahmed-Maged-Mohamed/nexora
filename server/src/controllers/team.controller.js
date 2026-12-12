import { asyncHandler, ok } from '../utils/errors.js';
import * as teamService from '../services/team.service.js';

export const listMine = asyncHandler(async (req, res) => {
  const data = await teamService.getMyTeamsAndInvitations(req.user.studentProfile.id);
  ok(res, data);
});

export const create = asyncHandler(async (req, res) => {
  const team = await teamService.createTeam(req.user.studentProfile.id, req.body);
  ok(res, { team }, 201);
});

export const update = asyncHandler(async (req, res) => {
  const team = await teamService.updateTeam(Number(req.params.id), req.user.studentProfile.id, req.body);
  ok(res, { team });
});

export const invite = asyncHandler(async (req, res) => {
  const invitation = await teamService.inviteMember(Number(req.params.id), req.user.studentProfile.id, req.body.email);
  ok(res, { invitation }, 201);
});

export const cancelInvite = asyncHandler(async (req, res) => {
  const invitation = await teamService.cancelInvitation(Number(req.params.invitationId), req.user.studentProfile.id);
  ok(res, { invitation });
});

export const respondInvite = (accept) =>
  asyncHandler(async (req, res) => {
    const invitation = await teamService.respondInvitation(
      Number(req.params.invitationId),
      req.user.studentProfile.id,
      accept
    );
    ok(res, { invitation });
  });

export const removeMember = asyncHandler(async (req, res) => {
  await teamService.removeMember(Number(req.params.id), req.user.studentProfile.id, Number(req.params.studentId));
  ok(res, { message: 'Member removed.' });
});
