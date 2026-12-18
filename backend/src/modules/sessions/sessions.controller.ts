import type { Request, Response } from 'express';
import { getAuthContext } from '../../middleware/auth';
import { sendSuccess } from '../../utils/apiResponse';
import type {
  CreateSessionInput,
  ListSessionsQuery,
  SessionIdParam,
  UpdateSessionInput,
} from './sessions.schema';
import {
  createSession,
  deleteSession,
  getSessionById,
  listMySessions,
  listSessions,
  updateSession,
} from './sessions.service';

export async function listSessionsController(
  req: Request,
  res: Response
): Promise<void> {
  const query = req.query as unknown as ListSessionsQuery;
  const result = await listSessions(query);
  sendSuccess(res, result.items, 200, result.meta);
}

export async function listMySessionsController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const items = await listMySessions(userId);
  sendSuccess(res, items);
}

export async function getSessionByIdController(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = req.params as SessionIdParam;
  const session = await getSessionById(id);
  sendSuccess(res, session);
}

export async function createSessionController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const body = req.body as CreateSessionInput;
  const created = await createSession(userId, body);
  sendSuccess(res, created, 201);
}

export async function updateSessionController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const { id } = req.params as SessionIdParam;
  const body = req.body as UpdateSessionInput;
  const updated = await updateSession(id, userId, body);
  sendSuccess(res, updated);
}

export async function deleteSessionController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const { id } = req.params as SessionIdParam;
  const result = await deleteSession(id, userId);
  sendSuccess(res, result);
}
