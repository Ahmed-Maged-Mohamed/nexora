import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { asyncHandler, ok } from '../utils/errors.js';
import { authRouter, usersRouter, studentsRouter, companiesRouter } from './auth.routes.js';
import { teamsRouter, categoriesRouter, challengesRouter } from './core.routes.js';
import { proposalsRouter, sponsorshipsRouter, projectsRouter, milestonesRouter, reviewsRouter } from './workflow.routes.js';
import { publicRouter, notificationsRouter, reportsRouter, adminRouter } from './platform.routes.js';

// Mounts every endpoint group specified in SRS Table 15 under /api
export const apiRouter = Router();

apiRouter.get(
  '/health',
  asyncHandler(async (_req, res) => {
    await prisma.$queryRaw`SELECT 1`;
    ok(res, { status: 'ok', database: 'connected' });
  })
);

apiRouter.use('/public', publicRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/students', studentsRouter);
apiRouter.use('/companies', companiesRouter);
apiRouter.use('/teams', teamsRouter);
apiRouter.use('/categories', categoriesRouter);
apiRouter.use('/challenges', challengesRouter);
apiRouter.use('/proposals', proposalsRouter);
apiRouter.use('/sponsorships', sponsorshipsRouter);
apiRouter.use('/projects', projectsRouter);
apiRouter.use('/milestones', milestonesRouter);
apiRouter.use('/reviews', reviewsRouter);
apiRouter.use('/notifications', notificationsRouter);
apiRouter.use('/reports', reportsRouter);
apiRouter.use('/admin', adminRouter);
