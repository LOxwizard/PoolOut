import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { getDbStatus } from './config/db';
import { corsOriginOption } from './config/env';
import { clerkAuthMiddleware } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { chatRouter } from './modules/chat/chat.routes';
import { collaborationsRouter } from './modules/collaborations/collaborations.routes';
import { connectionsRouter } from './modules/connections/connections.routes';
import { sessionsRouter } from './modules/sessions/sessions.routes';
import { updatesRouter } from './modules/updates/updates.routes';
import { usersRouter } from './modules/users/users.routes';
import { AppError } from './utils/AppError';
import { sendSuccess } from './utils/apiResponse';

export function createApp(): Express {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: corsOriginOption,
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

  app.use('/api/users', usersRouter);
  app.use('/api/connections', connectionsRouter);
  app.use('/api/sessions', sessionsRouter);
  app.use('/api/collaborations', collaborationsRouter);
  app.use('/api/chat', chatRouter);
  app.use('/api/updates', updatesRouter);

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
