import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { verifyCsrf } from './middleware/csrf.js';
import { errorHandler } from './middleware/errorHandler.js';
import { apiRouter } from './routes/index.js';

export function createApp() {
  const app = express();

  // Security headers (NFR-03) and strict CORS origin allowlist (NFR-02)
  app.use(helmet());
  app.use(cors({ origin: env.clientOrigin, credentials: true }));

  // Body + cookie parsing + API rate limiting (NFR-03)
  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: env.nodeEnv === 'test' ? 5000 : 300,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  // CSRF protection on all state-changing /api requests (NFR-02)
  app.use('/api', verifyCsrf);

  // REST API routes (SRS Table 15)
  app.use('/api', apiRouter);

  // 404 for unknown API paths
  app.use('/api', (_req, res) => {
    res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'API route not found.' } });
  });

  app.use(errorHandler);
  return app;
}
