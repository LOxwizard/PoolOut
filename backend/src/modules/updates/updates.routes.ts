import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  createUpdateController,
  deleteUpdateController,
  listPersonalizedUpdatesController,
  listUpdatesController,
} from './updates.controller';
import {
  createUpdateBodySchema,
  listUpdatesQuerySchema,
  updateIdParamSchema,
} from './updates.schema';

export const updatesRouter = Router();

updatesRouter.get(
  '/',
  validate({ query: listUpdatesQuerySchema }),
  listUpdatesController
);
updatesRouter.get(
  '/personalized',
  requireAuth,
  validate({ query: listUpdatesQuerySchema }),
  listPersonalizedUpdatesController
);
updatesRouter.post(
  '/',
  requireAuth,
  validate({ body: createUpdateBodySchema }),
  createUpdateController
);
updatesRouter.delete(
  '/:id',
  requireAuth,
  validate({ params: updateIdParamSchema }),
  deleteUpdateController
);
