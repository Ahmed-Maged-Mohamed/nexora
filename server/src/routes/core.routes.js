import { Router } from 'express';
import { optionalAuth, requireAuth, requireRole, requireApprovedCompany } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createTeamSchema, updateTeamSchema, inviteMemberSchema } from '../validators/team.validator.js';
import { challengeSchema, updateChallengeSchema, challengeStatusSchema } from '../validators/challenge.validator.js';
import * as teamCtrl from '../controllers/team.controller.js';
import * as challengeCtrl from '../controllers/challenge.controller.js';

export const teamsRouter = Router();
teamsRouter.use(requireAuth, requireRole('STUDENT'));
teamsRouter.get('/', teamCtrl.listMine);
teamsRouter.post('/', validate(createTeamSchema), teamCtrl.create);
teamsRouter.put('/:id', validate(updateTeamSchema), teamCtrl.update);
teamsRouter.post('/:id/invitations', validate(inviteMemberSchema), teamCtrl.invite);
teamsRouter.patch('/invitations/:invitationId/cancel', teamCtrl.cancelInvite);
teamsRouter.patch('/invitations/:invitationId/accept', teamCtrl.respondInvite(true));
teamsRouter.patch('/invitations/:invitationId/decline', teamCtrl.respondInvite(false));
teamsRouter.delete('/:id/members/:studentId', teamCtrl.removeMember);

export const categoriesRouter = Router();
categoriesRouter.get('/', challengeCtrl.listCategories);

export const challengesRouter = Router();
challengesRouter.get('/', optionalAuth, challengeCtrl.list);
challengesRouter.get('/:id', optionalAuth, challengeCtrl.getOne);
challengesRouter.post('/', requireAuth, requireApprovedCompany, validate(challengeSchema), challengeCtrl.create);
challengesRouter.put('/:id', requireAuth, requireApprovedCompany, validate(updateChallengeSchema), challengeCtrl.update);
challengesRouter.patch('/:id/status', requireAuth, requireRole('COMPANY'), validate(challengeStatusSchema), challengeCtrl.changeStatus);
