import { asyncHandler, ok } from '../utils/errors.js';
import * as proposalService from '../services/proposal.service.js';
import * as sponsorshipService from '../services/sponsorship.service.js';
import * as projectService from '../services/project.service.js';

// Proposals
export const submitProposal = asyncHandler(async (req, res) => {
  const proposal = await proposalService.submitProposal(req.user, req.body, req.file);
  ok(res, { proposal }, 201);
});

export const listProposals = asyncHandler(async (req, res) => {
  const proposals = await proposalService.listProposals(req.user, req.query);
  ok(res, { proposals });
});

export const downloadAttachment = asyncHandler(async (req, res) => {
  const attachment = await proposalService.getAttachmentForDownload(
    req.params.id,
    req.params.attachmentId,
    req.user
  );
  res.download(attachment.storagePath, attachment.originalName);
});

export const withdrawProposal = asyncHandler(async (req, res) => {
  const proposal = await proposalService.withdrawProposal(req.params.id, req.user);
  ok(res, { proposal });
});

export const evaluateProposal = asyncHandler(async (req, res) => {
  const proposal = await proposalService.evaluateProposal(req.params.id, req.user, req.body);
  ok(res, { proposal });
});

// Sponsorships
export const createOffer = asyncHandler(async (req, res) => {
  const sponsorship = await sponsorshipService.createSponsorshipOffer(req.user, req.body);
  ok(res, { sponsorship }, 201);
});

export const listOffers = asyncHandler(async (req, res) => {
  const sponsorships = await sponsorshipService.listSponsorships(req.user);
  ok(res, { sponsorships });
});

export const cancelOffer = asyncHandler(async (req, res) => {
  const sponsorship = await sponsorshipService.cancelOffer(req.params.id, req.user);
  ok(res, { sponsorship });
});

export const respondOffer = (accept) =>
  asyncHandler(async (req, res) => {
    const result = await sponsorshipService.respondToOffer(req.params.id, req.user, accept);
    ok(res, result);
  });

// Projects, Milestones & Reviews
export const listProjects = asyncHandler(async (req, res) => {
  const projects = await projectService.listProjects(req.user);
  ok(res, { projects });
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectById(req.params.id, req.user);
  ok(res, { project });
});

export const completeProject = asyncHandler(async (req, res) => {
  const project = await projectService.completeProject(req.params.id, req.user, req.body);
  ok(res, { project });
});

export const createMilestone = asyncHandler(async (req, res) => {
  const milestone = await projectService.createMilestone(req.user, req.body);
  ok(res, { milestone }, 201);
});

export const updateMilestone = asyncHandler(async (req, res) => {
  const milestone = await projectService.updateMilestone(req.params.id, req.user, req.body);
  ok(res, { milestone });
});

export const submitMilestone = asyncHandler(async (req, res) => {
  const milestone = await projectService.submitMilestone(req.params.id, req.user, req.body);
  ok(res, { milestone });
});

export const reviewMilestone = asyncHandler(async (req, res) => {
  const milestone = await projectService.reviewMilestone(req.params.id, req.user, req.body);
  ok(res, { milestone });
});

export const createReview = asyncHandler(async (req, res) => {
  const review = await projectService.createReview(req.user, req.body);
  ok(res, { review }, 201);
});
