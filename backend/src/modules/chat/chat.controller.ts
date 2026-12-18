import type { Request, Response } from 'express';
import { getAuthContext } from '../../middleware/auth';
import { getSocketServer } from '../../socket';
import { sendSuccess } from '../../utils/apiResponse';
import type {
  DeleteMessageQuery,
  ListMessagesQuery,
  MessageIdParam,
  OpenDmInput,
  RoomIdParam,
  SessionRoomParam,
} from './chat.schema';
import {
  deleteChatRoomForUser,
  deleteRoomMessage,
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

export async function deleteChatRoomController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const { roomId } = req.params as RoomIdParam;
  const result = await deleteChatRoomForUser(roomId, userId);
  sendSuccess(res, result);
}

export async function deleteMessageController(
  req: Request,
  res: Response
): Promise<void> {
  const { userId } = getAuthContext(req);
  const { messageId } = req.params as MessageIdParam;
  const { scope } = req.query as unknown as DeleteMessageQuery;
  const result = await deleteRoomMessage(messageId, userId, scope);

  if (result.scope === 'everyone') {
    getSocketServer()?.to(result.roomId).emit('message:deleted', {
      roomId: result.roomId,
      messageId: result.messageId,
    });
  }

  sendSuccess(res, result);
}
