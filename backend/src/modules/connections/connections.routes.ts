import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  createConnectionController,
  getConnectionStatusController,
  listConnectionsController,
  removeConnectionController,
  respondConnectionController,
} from './connections.controller';
import {
  connectionIdParamSchema,
  connectionUserParamSchema,
  createConnectionBodySchema,
  listConnectionsQuerySchema,
  respondConnectionBodySchema,
} from './connections.schema';

export const connectionsRouter = Router();

connectionsRouter.get(
  '/',
  requireAuth,
  validate({ query: listConnectionsQuerySchema }),
  listConnectionsController
);
connectionsRouter.get(
  '/status/:userId',
  requireAuth,
  validate({ params: connectionUserParamSchema }),
  getConnectionStatusController
);
connectionsRouter.post(
  '/',
  requireAuth,
  validate({ body: createConnectionBodySchema }),
  createConnectionController
);
connectionsRouter.patch(
  '/:id',
  requireAuth,
  validate({
    params: connectionIdParamSchema,
    body: respondConnectionBodySchema,
  }),
  respondConnectionController
);
connectionsRouter.delete(
  '/:id',
  requireAuth,
  validate({ params: connectionIdParamSchema }),
  removeConnectionController
);
