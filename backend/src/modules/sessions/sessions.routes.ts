import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  createSessionController,
  deleteSessionController,
  getSessionByIdController,
  listMySessionsController,
  listSessionsController,
  updateSessionController,
} from './sessions.controller';
import {
  createSessionBodySchema,
  listSessionsQuerySchema,
  sessionIdParamSchema,
  updateSessionBodySchema,
} from './sessions.schema';

export const sessionsRouter = Router();

sessionsRouter.get(
  '/',
  validate({ query: listSessionsQuerySchema }),
  listSessionsController
);
sessionsRouter.get('/mine', requireAuth, listMySessionsController);
sessionsRouter.get(
  '/:id',
  validate({ params: sessionIdParamSchema }),
  getSessionByIdController
);
sessionsRouter.post(
  '/',
  requireAuth,
  validate({ body: createSessionBodySchema }),
  createSessionController
);
sessionsRouter.patch(
  '/:id',
  requireAuth,
  validate({ params: sessionIdParamSchema, body: updateSessionBodySchema }),
  updateSessionController
);
sessionsRouter.delete(
  '/:id',
  requireAuth,
  validate({ params: sessionIdParamSchema }),
  deleteSessionController
);
