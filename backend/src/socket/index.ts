import type { Server as HttpServer } from 'node:http';
import { verifyToken } from '@clerk/express';
import { Server, type Socket } from 'socket.io';
import { corsOriginOption, env } from '../config/env';
import type { ChatMessageDto } from '../modules/chat/chat.model';
import { findOrCreateUserByClerkId } from '../modules/users/users.service';
import { registerChatHandlers } from './chatHandlers';

export type { ChatMessageDto };

export interface SocketErrorPayload {
  code: string;
  message: string;
  details?: unknown;
}

export type SocketAck<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: SocketErrorPayload };

export interface RoomJoinPayload {
  roomId: string;
}

export interface RoomLeavePayload {
  roomId: string;
}

export interface MessageSendPayload {
  roomId: string;
  content: string;
}

export interface ClientToServerEvents {
  'room:join': (
    payload: RoomJoinPayload,
    ack?: (response: SocketAck<{ roomId: string }>) => void
  ) => void;
  'room:leave': (
    payload: RoomLeavePayload,
    ack?: (response: SocketAck<{ roomId: string }>) => void
  ) => void;
  'message:send': (
    payload: MessageSendPayload,
    ack?: (response: SocketAck<ChatMessageDto>) => void
  ) => void;
}

export interface ServerToClientEvents {
  'message:new': (message: ChatMessageDto) => void;
  'message:deleted': (payload: { roomId: string; messageId: string }) => void;
  'chat:error': (error: SocketErrorPayload) => void;
}

export type InterServerEvents = Record<string, never>;

export interface SocketData {
  clerkUserId: string;
  sessionId: string | null;
  userId?: string;
}

export type TypedSocketServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

export type AuthenticatedSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

function extractHandshakeToken(socket: AuthenticatedSocket): string | null {
  const rawToken = socket.handshake.auth?.token;

  if (typeof rawToken !== 'string') {
    return null;
  }

  const trimmed = rawToken.trim();
  if (!trimmed) {
    return null;
  }

  return trimmed.startsWith('Bearer ') ? trimmed.slice(7).trim() : trimmed;
}

let activeSocketServer: TypedSocketServer | null = null;

export function getSocketServer(): TypedSocketServer | null {
  return activeSocketServer;
}

export function initSocketServer(httpServer: HttpServer): TypedSocketServer {
  const io: TypedSocketServer = new Server(httpServer, {
    cors: {
      origin: corsOriginOption,
      credentials: true,
    },
  });

  activeSocketServer = io;

  io.use(async (socket, next) => {
    try {
      const token = extractHandshakeToken(socket);

      if (!token) {
        next(new Error('UNAUTHORIZED'));
        return;
      }

      const payload = await verifyToken(token, {
        secretKey: env.CLERK_SECRET_KEY,
      });

      if (!payload.sub) {
        next(new Error('UNAUTHORIZED'));
        return;
      }

      const user = await findOrCreateUserByClerkId(payload.sub);

      socket.data.clerkUserId = payload.sub;
      socket.data.sessionId = typeof payload.sid === 'string' ? payload.sid : null;
      socket.data.userId = user.id;

      next();
    } catch {
      next(new Error('UNAUTHORIZED'));
    }
  });

  io.on('connection', (socket) => {
    console.info(
      `[socket] Client connected (socketId=${socket.id}, clerkUserId=${socket.data.clerkUserId})`
    );

    registerChatHandlers(io, socket);

    socket.on('disconnect', (reason) => {
      console.info(
        `[socket] Client disconnected (socketId=${socket.id}, reason=${reason})`
      );
    });
  });

  return io;
}
