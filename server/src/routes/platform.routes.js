import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { categorySchema } from '../validators/challenge.validator.js';
import {
  contactSchema,
  createReportSchema,
  updateReportSchema,
  verifyCompanySchema,
  userStatusSchema,
  moderateChallengeSchema,
} from '../validators/platform.validator.js';
import * as ctrl from '../controllers/platform.controller.js';

export const publicRouter = Router();
publicRouter.get('/overview', ctrl.publicOverview);
publicRouter.post('/contact', validate(contactSchema), ctrl.submitContact);

export const notificationsRouter = Router();
notificationsRouter.use(requireAuth);
notificationsRouter.get('/', ctrl.listNotifications);
notificationsRouter.patch('/read-all', ctrl.markAllRead);
notificationsRouter.patch('/:id/read', ctrl.markRead);

export const reportsRouter = Router();
reportsRouter.post('/', requireAuth, validate(createReportSchema), ctrl.createReport);

export const adminRouter = Router();
adminRouter.use(requireAuth, requireRole('ADMIN'));
adminRouter.get('/users', ctrl.listUsers);
adminRouter.patch('/users/:id/status', validate(userStatusSchema), ctrl.updateUserStatus);
adminRouter.get('/companies', ctrl.listCompanies);
adminRouter.patch('/companies/:id/verify', validate(verifyCompanySchema), ctrl.verifyCompany);
adminRouter.get('/challenges', ctrl.listAllChallenges);
adminRouter.patch('/challenges/:id', validate(moderateChallengeSchema), ctrl.moderateChallenge);
adminRouter.get('/categories', ctrl.listAllCategories);
adminRouter.post('/categories', validate(categorySchema), ctrl.createCategory);
adminRouter.put('/categories/:id', validate(categorySchema.partial()), ctrl.updateCategory);
adminRouter.get('/reports', ctrl.listReports);
adminRouter.patch('/reports/:id', validate(updateReportSchema), ctrl.updateReport);
