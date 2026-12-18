import { useAuth } from "@clerk/react";
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import type { PaginationMeta } from '@/types/api';
import type { ChatRoomDto, OpenDmPayload } from '@/types/chat';
import type { ChatMessageDto } from '@/types/socket';

export interface RoomMessagesResult {
  items: ChatMessageDto[];
  meta: PaginationMeta;
}

export const chatQueryKeys = {
  all: ['chat'] as const,
  rooms: ['chat', 'rooms'] as const,
  messages: (roomId: string, page = 1) =>
    ['chat', 'messages', roomId, page] as const,
};

export function appendUniqueMessage(
  existing: ChatMessageDto[],
  incoming: ChatMessageDto
): ChatMessageDto[] {
  if (existing.some((msg) => msg.id === incoming.id)) {
    return existing;
  }
  return [...existing, incoming];
}

export function removeMessageById(
  existing: ChatMessageDto[],
  messageId: string
): ChatMessageDto[] {
  return existing.filter((msg) => msg.id !== messageId);
}

export function useChatRooms(enabled = true) {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  return useQuery({
    queryKey: chatQueryKeys.rooms,
    enabled: enabled && isLoaded && Boolean(isSignedIn),
    queryFn: async (): Promise<ChatRoomDto[]> => {
      const response = await apiRequest<ChatRoomDto[]>('/api/chat/rooms', {
        getToken,
      });
      return response.data;
    },
  });
}

export function useRoomMessages(roomId: string | undefined, page = 1, limit = 30) {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  return useQuery({
    queryKey: chatQueryKeys.messages(roomId ?? '', page),
    enabled: Boolean(roomId) && isLoaded && Boolean(isSignedIn),
    queryFn: async (): Promise<RoomMessagesResult> => {
      if (!roomId) {
        throw new Error('Room ID is required');
      }
      const response = await apiRequest<ChatMessageDto[]>(
        `/api/chat/rooms/${roomId}/messages?page=${page}&limit=${limit}`,
        { getToken }
      );
      return {
        items: response.data,
        meta: response.meta ?? {
          page,
          limit,
          total: response.data.length,
        },
      };
    },
  });
}

export function useOpenDmRoom() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: OpenDmPayload): Promise<ChatRoomDto> => {
      const response = await apiRequest<ChatRoomDto>('/api/chat/dm', {
        method: 'POST',
        body: payload,
        getToken,
      });
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: chatQueryKeys.rooms });
    },
  });
}

export function useOpenSessionRoom() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sessionId: string): Promise<ChatRoomDto> => {
      const response = await apiRequest<ChatRoomDto>(
        `/api/chat/sessions/${sessionId}`,
        {
          method: 'POST',
          getToken,
        }
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: chatQueryKeys.rooms });
    },
  });
}

export function useDeleteChatRoom() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (roomId: string): Promise<{ roomId: string }> => {
      const response = await apiRequest<{ roomId: string }>(
        `/api/chat/rooms/${roomId}`,
        {
          method: 'DELETE',
          getToken,
        }
      );
      return response.data;
    },
    onSuccess: ({ roomId }) => {
      queryClient.setQueryData<ChatRoomDto[]>(chatQueryKeys.rooms, (prev) =>
        prev ? prev.filter((room) => room.id !== roomId) : prev
      );
      queryClient.removeQueries({ queryKey: ['chat', 'messages', roomId] });
      void queryClient.invalidateQueries({ queryKey: chatQueryKeys.rooms });
    },
  });
}

export interface DeleteMessageVariables {
  messageId: string;
  roomId: string;
  scope: 'me' | 'everyone';
}

export function useDeleteChatMessage() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      messageId,
      scope,
    }: DeleteMessageVariables): Promise<{
      messageId: string;
      roomId: string;
      scope: 'me' | 'everyone';
    }> => {
      const response = await apiRequest<{
        messageId: string;
        roomId: string;
        scope: 'me' | 'everyone';
      }>(`/api/chat/messages/${messageId}?scope=${scope}`, {
        method: 'DELETE',
        getToken,
      });
      return response.data;
    },
    onSuccess: ({ messageId, roomId }) => {
      queryClient.setQueriesData<RoomMessagesResult>(
        { queryKey: ['chat', 'messages', roomId] },
        (prev) => {
          if (!prev) {
            return prev;
          }
          const nextItems = removeMessageById(prev.items, messageId);
          return {
            items: nextItems,
            meta: {
              ...prev.meta,
              total: Math.max(0, prev.meta.total - (prev.items.length - nextItems.length)),
            },
          };
        }
      );
    },
  });
}
