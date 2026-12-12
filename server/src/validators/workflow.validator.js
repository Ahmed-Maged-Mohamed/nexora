import { z } from 'zod';

export const submitProposalSchema = z.object({
  challengeId: z.coerce.number().int().positive(),
  teamId: z.coerce.number().int().positive(),
  description: z.string().trim().min(20, 'Describe your proposed solution (at least 20 chars)').max(5000),
  isConfidential: z.union([z.boolean(), z.string()]).transform((v) => v === true || v === 'true').default(false),
});

export const reviewProposalSchema = z.object({
  status: z.enum(['UNDER_REVIEW', 'ACCEPTED', 'REJECTED']),
  feedback: z.string().trim().max(2000).default(''),
});

export const createSponsorshipSchema = z.object({
  proposalId: z.coerce.number().int().positive(),
  supportType: z.string().trim().min(2, 'Support type is required').max(150),
  offeredAmount: z.coerce.number().nonnegative().nullable().optional(),
  terms: z.string().trim().min(10, 'Terms summary is required').max(3000),
  expiryDate: z.coerce.date(),
});

export const milestoneSchema = z.object({
  projectId: z.coerce.number().int().positive().optional(),
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().max(1500).default(''),
  dueDate: z.coerce.date(),
  sortOrder: z.coerce.number().int().min(1).default(1),
});

export const submitMilestoneSchema = z.object({
  submissionNotes: z.string().trim().min(5, 'Progress notes are required').max(2000),
  deliverableLink: z.string().trim().max(500).default(''),
});

export const reviewMilestoneSchema = z.object({
  status: z.enum(['APPROVED', 'REVISION_REQUESTED']),
  reviewNotes: z.string().trim().max(2000).default(''),
});

export const completeProjectSchema = z.object({
  completionNotes: z.string().trim().max(2000).default(''),
});

export const reviewSchema = z.object({
  projectId: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(1500).default(''),
});
