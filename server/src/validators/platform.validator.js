import { z } from 'zod';

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  subject: z.string().trim().min(3).max(180),
  message: z.string().trim().min(10).max(3000),
});

export const createReportSchema = z.object({
  targetType: z.enum(['CHALLENGE', 'PROPOSAL', 'COMPANY', 'USER']),
  targetId: z.coerce.number().int().positive(),
  reason: z.string().trim().min(3).max(150),
  description: z.string().trim().max(2000).default(''),
});

export const updateReportSchema = z.object({
  status: z.enum(['UNDER_REVIEW', 'RESOLVED', 'DISMISSED']),
  resolutionNotes: z.string().trim().max(2000).default(''),
});

export const verifyCompanySchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  notes: z.string().trim().max(1000).default(''),
});

export const userStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'SUSPENDED']),
});

export const moderateChallengeSchema = z.object({
  status: z.enum(['CLOSED', 'ARCHIVED']).optional(),
  isFeatured: z.boolean().optional(),
});
