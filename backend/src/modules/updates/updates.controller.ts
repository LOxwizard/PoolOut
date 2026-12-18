import type { Request, Response } from 'express';
import { getAuthContext } from '../../middleware/auth';
import { sendSuccess } from '../../utils/apiResponse';
import type {
  CreateUpdateInput,
  ListUpdatesQuery,
  UpdateIdParam,
} from './updates.schema';
import {
  createUpdate,
  deleteUpdate,
  listPersonalizedUpdates,
  listUpdates,
} from './updates.service';

export async function listUpdatesController(
  req: Request,
  res: Response
): Promise<void> {
  const query = req.query as unknown as ListUpdatesQuery;
  const result = await listUpdates(query);
  sendSuccess(res, result.items, 200, result.meta);
}

export async function listPersonalizedUpdatesController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const query = req.query as unknown as ListUpdatesQuery;
  const result = await listPersonalizedUpdates(userId, query);
  sendSuccess(res, result.items, 200, result.meta);
}

export async function createUpdateController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const body = req.body as CreateUpdateInput;
  const created = await createUpdate(userId, body);
  sendSuccess(res, created, 201);
}

export async function deleteUpdateController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const { id } = req.params as UpdateIdParam;
  const deleted = await deleteUpdate(id, userId);
  sendSuccess(res, deleted);
}
