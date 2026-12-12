import { z } from 'zod';

export const createTeamSchema = z.object({
  name: z.string().trim().min(2, 'Team name is required').max(120),
  description: z.string().trim().max(1000).default(''),
  university: z.string().trim().min(2, 'University is required').max(150),
  specialization: z.string().trim().min(2, 'Specialization is required').max(150),
  maxSize: z.coerce.number().int().min(2).max(10).default(5),
});

export const updateTeamSchema = createTeamSchema.partial();

export const inviteMemberSchema = z.object({
  email: z.string().trim().email('Valid student email is required'),
});
