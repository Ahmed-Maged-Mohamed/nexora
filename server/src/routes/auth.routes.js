import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  studentProfileSchema,
  companyProfileSchema,
} from '../validators/auth.validator.js';
import * as ctrl from '../controllers/auth.controller.js';
import * as platformCtrl from '../controllers/platform.controller.js';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.nodeEnv === 'test' ? 1000 : 25,
  message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many attempts. Try again later.' } },
});

export const authRouter = Router();
authRouter.get('/csrf', ctrl.getCsrf);
authRouter.post('/register', authLimiter, validate(registerSchema), ctrl.register);
authRouter.post('/login', authLimiter, validate(loginSchema), ctrl.login);
authRouter.post('/logout', ctrl.logout);
authRouter.get('/me', requireAuth, ctrl.me);
authRouter.patch('/password', requireAuth, validate(changePasswordSchema), ctrl.changePassword);

export const usersRouter = Router();
usersRouter.get('/dashboard', requireAuth, platformCtrl.dashboard);

export const studentsRouter = Router();
studentsRouter.put('/profile', requireAuth, requireRole('STUDENT'), validate(studentProfileSchema), ctrl.updateStudentProfile);

export const companiesRouter = Router();
companiesRouter.get('/', platformCtrl.listApprovedCompanies);
companiesRouter.put('/profile', requireAuth, requireRole('COMPANY'), validate(companyProfileSchema), ctrl.updateCompanyProfile);
