import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  createUpdateController,
  deleteUpdateController,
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
