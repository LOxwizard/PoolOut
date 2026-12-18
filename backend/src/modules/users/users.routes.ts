import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  getMeController,
  getPublicProfileController,
  updateMeController,
} from './users.controller';
import { updateProfileBodySchema, userIdParamSchema } from './users.schema';

export const usersRouter = Router();

usersRouter.get('/me', requireAuth, getMeController);
usersRouter.patch(
  '/me',
  requireAuth,
  validate({ body: updateProfileBodySchema }),
  updateMeController
);
usersRouter.get(
  '/:id',
  validate({ params: userIdParamSchema }),
  getPublicProfileController
);
