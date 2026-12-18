import type { Request, Response } from 'express';
import { getAuthContext } from '../../middleware/auth';
import { AppError } from '../../utils/AppError';
import { sendSuccess } from '../../utils/apiResponse';
import type {
  ListUsersQuery,
  UpdateProfileInput,
  UserIdParam,
} from './users.schema';
import {
  getPublicUserById,
  getUserById,
  listUsersDirectory,
  updateCurrentUser,
} from './users.service';

export async function listUsersController(
  req: Request,
  res: Response
): Promise<void> {
  const query = req.query as unknown as ListUsersQuery;
  const result = await listUsersDirectory(query);
  sendSuccess(res, result.items, 200, result.meta);
}

export async function getMeController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  if (!userId) {
    throw new AppError(
      500,
      'USER_SYNC_FAILED',
      'Authenticated user record missing'
    );
  }

  const user = await getUserById(userId);
  sendSuccess(res, user);
}

export async function updateMeController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  if (!userId) {
    throw new AppError(
      500,
      'USER_SYNC_FAILED',
      'Authenticated user record missing'
    );
  }

  const body = req.body as UpdateProfileInput;
  const updated = await updateCurrentUser(userId, body);
  sendSuccess(res, updated);
}

export async function getPublicProfileController(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = req.params as UserIdParam;
  const profile = await getPublicUserById(id);
  sendSuccess(res, profile);
}
