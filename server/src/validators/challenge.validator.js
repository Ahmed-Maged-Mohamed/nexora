import { z } from 'zod';

export const challengeSchema = z.object({
  title: z.string().trim().min(4, 'Title must be at least 4 characters').max(180),
  categoryId: z.coerce.number().int().positive('Category is required'),
  summary: z.string().trim().min(10, 'Summary is required').max(500),
  description: z.string().trim().min(20, 'Full description is required').max(5000),
  deliverables: z.string().trim().max(2000).default(''),
  requiredSkills: z.string().trim().max(500).default(''),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).default('INTERMEDIATE'),
  visibility: z.enum(['PUBLIC', 'REGISTERED_ONLY']).default('PUBLIC'),
  deadline: z.coerce.date(),
  budgetMin: z.coerce.number().nonnegative().nullable().optional(),
  budgetMax: z.coerce.number().nonnegative().nullable().optional(),
  teamSize: z.coerce.number().int().min(1).max(15).nullable().optional(),
  status: z.enum(['DRAFT', 'OPEN']).optional(),
});

export const updateChallengeSchema = challengeSchema.partial();

export const challengeStatusSchema = z.object({
  status: z.enum(['OPEN', 'CLOSED', 'ARCHIVED']),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers, and hyphens only'),
  description: z.string().trim().max(400).default(''),
  isActive: z.boolean().optional(),
});
