import { io, type Socket } from 'socket.io-client';
import type { ClientToServerEvents, ServerToClientEvents } from '@/types/socket';

export type TypedSocketClient = Socket<
  ServerToClientEvents,
  ClientToServerEvents
>;

const DEFAULT_SOCKET_URL = 'http://localhost:5000';

export function getSocketUrl(): string {
  const configured = import.meta.env.VITE_SOCKET_URL;
  if (typeof configured === 'string' && configured.trim().length > 0) {
    return configured.trim().replace(/\/+$/, '');
  }
  return DEFAULT_SOCKET_URL;
}

export function createSocketClient(token: string): TypedSocketClient {
  return io(getSocketUrl(), {
    autoConnect: false,
    auth: {
      token,
    },
    transports: ['websocket', 'polling'],
  });
}
