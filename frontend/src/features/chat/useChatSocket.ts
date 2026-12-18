import { useAuth } from "@clerk/react";
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  appendUniqueMessage,
  chatQueryKeys,
  removeMessageById,
  type RoomMessagesResult,
} from '@/features/chat/chatApi';
import { createSocketClient, type TypedSocketClient } from '@/lib/socket';
import type { ChatRoomDto } from '@/types/chat';
import type { ChatMessageDto, SocketErrorPayload } from '@/types/socket';

export type SocketConnectionState =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'error';

export function useChatSocket(activeRoomId: string | undefined) {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const queryClient = useQueryClient();
  const socketRef = useRef<TypedSocketClient | null>(null);
  const activeRoomRef = useRef<string | undefined>(activeRoomId);

  const [connectionState, setConnectionState] =
    useState<SocketConnectionState>('disconnected');
  const [socketError, setSocketError] = useState<string | null>(null);

  useEffect(() => {
    activeRoomRef.current = activeRoomId;
  }, [activeRoomId]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      return;
    }

    let cancelled = false;
    let socketInstance: TypedSocketClient | null = null;

    const handleConnect = () => {
      if (cancelled) {
        return;
      }
      setConnectionState('connected');
      setSocketError(null);
      if (activeRoomRef.current) {
        socketInstance?.emit('room:join', { roomId: activeRoomRef.current });
      }
    };

    const handleDisconnect = () => {
      if (!cancelled) {
        setConnectionState('disconnected');
      }
    };

    const handleConnectError = (err: Error) => {
      if (!cancelled) {
        setConnectionState('error');
        setSocketError(err.message || 'Socket connection failed');
      }
    };

    const handleChatError = (payload: SocketErrorPayload) => {
      if (!cancelled) {
        setSocketError(payload.message);
      }
    };

    const handleNewMessage = (incoming: ChatMessageDto) => {
      queryClient.setQueryData<RoomMessagesResult>(
        chatQueryKeys.messages(incoming.roomId, 1),
        (prev) => {
          if (!prev) {
            return {
              items: [incoming],
              meta: { page: 1, limit: 30, total: 1 },
            };
          }
          const nextItems = appendUniqueMessage(prev.items, incoming);
          if (nextItems === prev.items) {
            return prev;
          }
          return {
            items: nextItems,
            meta: {
              ...prev.meta,
              total: prev.meta.total + 1,
            },
          };
        }
      );

      let foundRoomInCache = false;
      queryClient.setQueryData<ChatRoomDto[]>(chatQueryKeys.rooms, (prev) => {
        if (!prev) {
          return prev;
        }
        return prev.map((room) => {
          if (room.id === incoming.roomId) {
            foundRoomInCache = true;
            return { ...room, lastMessageAt: incoming.createdAt };
          }
          return room;
        });
      });

      if (!foundRoomInCache) {
        void queryClient.invalidateQueries({ queryKey: chatQueryKeys.rooms });
      }
    };

    const handleDeletedMessage = (payload: {
      roomId: string;
      messageId: string;
    }) => {
      queryClient.setQueriesData<RoomMessagesResult>(
        { queryKey: ['chat', 'messages', payload.roomId] },
        (prev) => {
          if (!prev) {
            return prev;
          }
          const nextItems = removeMessageById(prev.items, payload.messageId);
          if (nextItems.length === prev.items.length) {
            return prev;
          }
          return {
            items: nextItems,
            meta: {
              ...prev.meta,
              total: Math.max(0, prev.meta.total - 1),
            },
          };
        }
      );
    };

    const setup = async () => {
      setConnectionState('connecting');
      const token = await getToken();
      if (cancelled || !token) {
        if (!cancelled) {
          setConnectionState('disconnected');
        }
        return;
      }

      socketInstance = createSocketClient(token);
      socketRef.current = socketInstance;

      socketInstance.on('connect', handleConnect);
      socketInstance.on('disconnect', handleDisconnect);
      socketInstance.on('connect_error', handleConnectError);
      socketInstance.on('chat:error', handleChatError);
      socketInstance.on('message:new', handleNewMessage);
      socketInstance.on('message:deleted', handleDeletedMessage);

      socketInstance.connect();
    };

    void setup();

    return () => {
      cancelled = true;
      if (socketInstance) {
        socketInstance.off('connect', handleConnect);
        socketInstance.off('disconnect', handleDisconnect);
        socketInstance.off('connect_error', handleConnectError);
        socketInstance.off('chat:error', handleChatError);
        socketInstance.off('message:new', handleNewMessage);
        socketInstance.off('message:deleted', handleDeletedMessage);
        socketInstance.disconnect();
      }
      if (socketRef.current === socketInstance) {
        socketRef.current = null;
      }
    };
  }, [getToken, isLoaded, isSignedIn, queryClient]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !socket.connected || !activeRoomId) {
      return;
    }

    socket.emit('room:join', { roomId: activeRoomId }, (ack) => {
      if (!ack.ok) {
        setSocketError(ack.error.message);
      }
    });

    return () => {
      if (socket.connected) {
        socket.emit('room:leave', { roomId: activeRoomId });
      }
    };
  }, [activeRoomId, connectionState]);

  const sendMessage = useCallback(
    (content: string): Promise<ChatMessageDto> => {
      return new Promise((resolve, reject) => {
        const socket = socketRef.current;
        const roomId = activeRoomRef.current;

        if (!socket || !socket.connected || !roomId) {
          reject(new Error('Chat connection is not active'));
          return;
        }

        socket.emit('message:send', { roomId, content }, (ack) => {
          if (ack.ok) {
            setSocketError(null);
            resolve(ack.data);
          } else {
            setSocketError(ack.error.message);
            reject(new Error(ack.error.message));
          }
        });
      });
    },
    []
  );

  return {
    connectionState,
    socketError,
    sendMessage,
  };
}
