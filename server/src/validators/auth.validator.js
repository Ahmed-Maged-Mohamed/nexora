import { z } from 'zod';

// FR-06 & BR-02: Only STUDENT or COMPANY may register publicly (ADMIN is rejected)
export const registerSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
  role: z.enum(['STUDENT', 'COMPANY'], {
    errorMap: () => ({ message: 'Role must be STUDENT or COMPANY' }),
  }),
  name: z.string().trim().min(2, 'Name is required').max(120),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(72),
});

export const studentProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  university: z.string().trim().max(150).default(''),
  faculty: z.string().trim().max(150).default(''),
  department: z.string().trim().max(150).default(''),
  level: z.string().trim().max(60).default(''),
  graduationYear: z.coerce.number().int().min(2020).max(2040).nullable().optional(),
  gpa: z.string().trim().max(20).default(''),
  specialization: z.string().trim().max(150).default(''),
  skills: z.string().trim().max(500).default(''),
  bio: z.string().trim().max(1000).default(''),
  portfolioLinks: z.string().trim().max(500).default(''),
});

export const companyProfileSchema = z.object({
  companyName: z.string().trim().min(2).max(150),
  industry: z.string().trim().max(120).default(''),
  description: z.string().trim().max(2000).default(''),
  website: z.string().trim().max(250).default(''),
  location: z.string().trim().max(150).default(''),
  size: z.string().trim().max(60).default(''),
  registrationRef: z.string().trim().max(120).default(''),
});
