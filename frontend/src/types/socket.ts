import type { SessionMemberSummary } from '@/types/session';

export interface ChatMessageDto {
  id: string;
  roomId: string;
  senderId: string;
  sender?: SessionMemberSummary;
  content: string;
  createdAt: string;
}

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
