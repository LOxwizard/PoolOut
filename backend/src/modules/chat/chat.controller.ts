import type { Request, Response } from 'express';
import { getAuthContext } from '../../middleware/auth';
import { sendSuccess } from '../../utils/apiResponse';
import type {
  ListMessagesQuery,
  OpenDmInput,
  RoomIdParam,
  SessionRoomParam,
} from './chat.schema';
import {
  listRoomMessages,
  listUserChatRooms,
  openDmRoom,
  openSessionChatRoom,
} from './chat.service';

export async function listChatRoomsController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const rooms = await listUserChatRooms(userId);
  sendSuccess(res, rooms);
}

export async function openDmRoomController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const { recipientId } = req.body as OpenDmInput;
  const room = await openDmRoom(userId, recipientId);
  sendSuccess(res, room);
}

export async function openSessionChatRoomController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const { sessionId } = req.params as SessionRoomParam;
  const room = await openSessionChatRoom(sessionId, userId);
  sendSuccess(res, room);
}

export async function listRoomMessagesController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const { roomId } = req.params as RoomIdParam;
  const query = req.query as unknown as ListMessagesQuery;
  const result = await listRoomMessages(roomId, userId, query);
  sendSuccess(res, result.items, 200, result.meta);
}
