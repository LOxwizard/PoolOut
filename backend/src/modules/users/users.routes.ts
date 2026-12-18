import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  getMeController,
  getPublicProfileController,
  listUsersController,
  updateMeController,
} from './users.controller';
import {
  listUsersQuerySchema,
  updateProfileBodySchema,
  userIdParamSchema,
} from './users.schema';

export const usersRouter = Router();

usersRouter.get(
  '/',
  validate({ query: listUsersQuerySchema }),
  listUsersController
);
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
