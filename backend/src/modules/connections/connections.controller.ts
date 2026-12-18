import type { Request, Response } from 'express';
import { getAuthContext } from '../../middleware/auth';
import { sendSuccess } from '../../utils/apiResponse';
import type {
  ConnectionIdParam,
  ConnectionUserParam,
  CreateConnectionInput,
  ListConnectionsQuery,
  RespondConnectionInput,
} from './connections.schema';
import {
  getConnectionStatusWithUser,
  listMyConnections,
  removeConnection,
  respondToConnection,
  sendConnectionRequest,
} from './connections.service';

export async function createConnectionController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const { recipientId } = req.body as CreateConnectionInput;
  const created = await sendConnectionRequest(userId, recipientId);
  sendSuccess(res, created, 201);
}

export async function listConnectionsController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const query = req.query as unknown as ListConnectionsQuery;
  const items = await listMyConnections(userId, query);
  sendSuccess(res, items);
}

export async function getConnectionStatusController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const { userId: targetUserId } = req.params as ConnectionUserParam;
  const relationship = await getConnectionStatusWithUser(userId, targetUserId);
  sendSuccess(res, relationship);
}

export async function respondConnectionController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const { id } = req.params as ConnectionIdParam;
  const { status } = req.body as RespondConnectionInput;
  const updated = await respondToConnection(id, userId, status);
  sendSuccess(res, updated);
}

export async function removeConnectionController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const { id } = req.params as ConnectionIdParam;
  const deleted = await removeConnection(id, userId);
  sendSuccess(res, deleted);
}
