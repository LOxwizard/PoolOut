import type { Request, Response } from 'express';
import { getAuthContext } from '../../middleware/auth';
import { sendSuccess } from '../../utils/apiResponse';
import type {
  CollaborationIdParam,
  CreateCollaborationInput,
  ListIncomingQuery,
  ListOutgoingQuery,
  RespondCollaborationInput,
} from './collaborations.schema';
import {
  createCollaborationRequest,
  listIncomingRequests,
  listOutgoingRequests,
  respondToCollaborationRequest,
} from './collaborations.service';

export async function createCollaborationController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const body = req.body as CreateCollaborationInput;
  const created = await createCollaborationRequest(userId, body);
  sendSuccess(res, created, 201);
}

export async function listOutgoingController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const query = req.query as unknown as ListOutgoingQuery;
  const items = await listOutgoingRequests(userId, query);
  sendSuccess(res, items);
}

export async function listIncomingController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const query = req.query as unknown as ListIncomingQuery;
  const items = await listIncomingRequests(userId, query);
  sendSuccess(res, items);
}

export async function respondCollaborationController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const { id } = req.params as CollaborationIdParam;
  const body = req.body as RespondCollaborationInput;
  const updated = await respondToCollaborationRequest(id, userId, body);
  sendSuccess(res, updated);
}
