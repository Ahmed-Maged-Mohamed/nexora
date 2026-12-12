import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadPdfMiddleware } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import {
  submitProposalSchema,
  reviewProposalSchema,
  createSponsorshipSchema,
  milestoneSchema,
  submitMilestoneSchema,
  reviewMilestoneSchema,
  completeProjectSchema,
  reviewSchema,
} from '../validators/workflow.validator.js';
import * as ctrl from '../controllers/workflow.controller.js';

export const proposalsRouter = Router();
proposalsRouter.use(requireAuth);
proposalsRouter.get('/', ctrl.listProposals);
proposalsRouter.post('/', requireRole('STUDENT'), uploadPdfMiddleware, validate(submitProposalSchema), ctrl.submitProposal);
proposalsRouter.get('/:id/attachments/:attachmentId', ctrl.downloadAttachment);
proposalsRouter.patch('/:id/withdraw', requireRole('STUDENT'), ctrl.withdrawProposal);
proposalsRouter.patch('/:id/evaluate', requireRole('COMPANY'), validate(reviewProposalSchema), ctrl.evaluateProposal);

export const sponsorshipsRouter = Router();
sponsorshipsRouter.use(requireAuth);
sponsorshipsRouter.get('/', ctrl.listOffers);
sponsorshipsRouter.post('/', requireRole('COMPANY'), validate(createSponsorshipSchema), ctrl.createOffer);
sponsorshipsRouter.patch('/:id/cancel', requireRole('COMPANY'), ctrl.cancelOffer);
sponsorshipsRouter.patch('/:id/accept', requireRole('STUDENT'), ctrl.respondOffer(true));
sponsorshipsRouter.patch('/:id/decline', requireRole('STUDENT'), ctrl.respondOffer(false));

export const projectsRouter = Router();
projectsRouter.use(requireAuth);
projectsRouter.get('/', ctrl.listProjects);
projectsRouter.get('/:id', ctrl.getProject);
projectsRouter.patch('/:id/complete', requireRole('COMPANY'), validate(completeProjectSchema), ctrl.completeProject);

export const milestonesRouter = Router();
milestonesRouter.use(requireAuth);
milestonesRouter.post('/', requireRole('COMPANY'), validate(milestoneSchema), ctrl.createMilestone);
milestonesRouter.put('/:id', requireRole('COMPANY'), validate(milestoneSchema), ctrl.updateMilestone);
milestonesRouter.patch('/:id/submit', requireRole('STUDENT'), validate(submitMilestoneSchema), ctrl.submitMilestone);
milestonesRouter.patch('/:id/review', requireRole('COMPANY'), validate(reviewMilestoneSchema), ctrl.reviewMilestone);

export const reviewsRouter = Router();
reviewsRouter.post('/', requireAuth, requireRole('STUDENT', 'COMPANY'), validate(reviewSchema), ctrl.createReview);
