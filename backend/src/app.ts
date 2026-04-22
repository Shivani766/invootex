import * as Sentry from '@sentry/node';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { mongoSanitize } from './middleware/mongoSanitize';
import { notFound } from './middleware/notFound';
import { apiV1Router } from './modules';

export function createApp() {
  const app = express();

  // 1) Security headers
  app.use(helmet());

  // 2) CORS (explicit allowlist, with credentials)
  app.use(
    cors({
      origin: env.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean),
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    })
  );

  // 3) Body parsing
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true }));

  // 4) NoSQL injection prevention
  app.use(mongoSanitize);

  // 5) Cookie parsing
  app.use(cookieParser());

  // 6) HTTP logging (dev only)
  if (env.NODE_ENV === 'development') app.use(morgan('dev'));

  // 7) Rate limiting
  const globalLimiter = rateLimit({
    windowMs: 60_000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api', globalLimiter);

  const authLimiter = rateLimit({
    windowMs: 60_000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
  });
  app.use('/api/v1/auth', authLimiter);

  // Health endpoints (no auth)
  app.get('/', (_req, res) =>
    res.status(200).json({
      success: true,
      data: {
        name: 'Invootex API',
        message: 'Backend is running',
        docsHint: 'Use /api/v1 for API routes',
      },
    })
  );
  app.get('/api', (_req, res) =>
    res.status(200).json({
      success: true,
      data: {
        version: 'v1',
        basePath: '/api/v1',
      },
    })
  );
  app.get('/health', (_req, res) => res.status(200).send('ok'));

  // Routes (mounted later as modules are built)
  app.get('/api/v1', (_req, res) => res.json({ success: true, data: { name: 'Invootex API', version: 'v1' } }));
  app.use('/api/v1', apiV1Router);

  // Sentry error handler (before custom error handler)
  if (env.SENTRY_DSN) {
    Sentry.setupExpressErrorHandler(app);
  }

  // 404 + central error handler (always last)
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

