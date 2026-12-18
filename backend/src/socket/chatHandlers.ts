import { ZodError } from 'zod';
import {
  socketMessageSendSchema,
  socketRoomPayloadSchema,
} from '../modules/chat/chat.schema';
import {
  persistRoomMessage,
  verifyRoomParticipant,
} from '../modules/chat/chat.service';
import { AppError } from '../utils/AppError';
import type {
  AuthenticatedSocket,
  SocketAck,
  SocketErrorPayload,
  TypedSocketServer,
} from './index';

function toSocketError(error: unknown): SocketErrorPayload {
  if (error instanceof AppError) {
    return {
      code: error.code,
      message: error.message,
      details: error.details,
    };
  }

  if (error instanceof ZodError) {
    return {
      code: 'VALIDATION_ERROR',
      message: 'Invalid socket event payload',
      details: error.issues.map((issue) => ({
        path: issue.path.map(String).join('.'),
        message: issue.message,
      })),
    };
  }

  return {
    code: 'INTERNAL_SERVER_ERROR',
    message:
      error instanceof Error ? error.message : 'Unexpected socket error',
  };
}

function sendSocketFailure<T>(
  socket: AuthenticatedSocket,
  ack: ((response: SocketAck<T>) => void) | undefined,
  error: unknown
): void {
  const payload = toSocketError(error);
  socket.emit('chat:error', payload);
  ack?.({ ok: false, error: payload });
}

export function registerChatHandlers(
  io: TypedSocketServer,
  socket: AuthenticatedSocket
): void {
  socket.on('room:join', async (payload, ack) => {
    try {
      const userId = socket.data.userId;
      if (!userId) {
        throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
      }

      const { roomId } = socketRoomPayloadSchema.parse(payload);
      await verifyRoomParticipant(roomId, userId);
      await socket.join(roomId);

      ack?.({ ok: true, data: { roomId } });
    } catch (error) {
      sendSocketFailure(socket, ack, error);
    }
  });

  socket.on('room:leave', async (payload, ack) => {
    try {
      const { roomId } = socketRoomPayloadSchema.parse(payload);
      await socket.leave(roomId);
      ack?.({ ok: true, data: { roomId } });
    } catch (error) {
      sendSocketFailure(socket, ack, error);
    }
  });

  socket.on('message:send', async (payload, ack) => {
    try {
      const userId = socket.data.userId;
      if (!userId) {
        throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
      }

      const { roomId, content } = socketMessageSendSchema.parse(payload);
      const savedMessage = await persistRoomMessage(roomId, userId, content);

      io.to(roomId).emit('message:new', savedMessage);
      ack?.({ ok: true, data: savedMessage });
    } catch (error) {
      sendSocketFailure(socket, ack, error);
    }
  });
}
