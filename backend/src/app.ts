import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { getDbStatus } from './config/db';
import { env } from './config/env';
import { clerkAuthMiddleware } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { AppError } from './utils/AppError';
import { sendSuccess } from './utils/apiResponse';

export function createApp(): Express {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.FRONTEND_ORIGIN,
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(clerkAuthMiddleware);

  app.get('/health', (_req, res) => {
    sendSuccess(res, {
      status: 'ok',
      db: getDbStatus(),
      uptime: process.uptime(),
    });
  });

  app.use((req, _res, next) => {
    next(
      new AppError(
        404,
        'NOT_FOUND',
        `Route ${req.method} ${req.originalUrl} not found`
      )
    );
  });

  app.use(errorHandler);

  return app;
}

export const app = createApp();
