import { useAuth } from '@clerk/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import type {
  ConnectionDto,
  ConnectionRelationshipDto,
  ConnectionStatus,
} from '@/types/connection';

export const connectionQueryKeys = {
  all: ['connections'] as const,
  list: (status?: ConnectionStatus) =>
    ['connections', 'list', status ?? 'all'] as const,
  status: (userId: string) => ['connections', 'status', userId] as const,
};

export function useConnections(status?: ConnectionStatus, enabled = true) {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const qs = status ? `?status=${status}` : '';

  return useQuery({
    queryKey: connectionQueryKeys.list(status),
    enabled: enabled && isLoaded && Boolean(isSignedIn),
    queryFn: async (): Promise<ConnectionDto[]> => {
      const response = await apiRequest<ConnectionDto[]>(
        `/api/connections${qs}`,
        { getToken }
      );
      return response.data;
    },
  });
}

export function useConnectionStatus(
  targetUserId: string | undefined,
  enabled = true
) {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  return useQuery({
    queryKey: connectionQueryKeys.status(targetUserId ?? ''),
    enabled:
      enabled && Boolean(targetUserId) && isLoaded && Boolean(isSignedIn),
    queryFn: async (): Promise<ConnectionRelationshipDto> => {
      if (!targetUserId) {
        throw new Error('User ID is required');
      }
      const response = await apiRequest<ConnectionRelationshipDto>(
        `/api/connections/status/${targetUserId}`,
        { getToken }
      );
      return response.data;
    },
  });
}

function invalidateConnectionDependents(
  queryClient: ReturnType<typeof useQueryClient>
) {
  void queryClient.invalidateQueries({ queryKey: connectionQueryKeys.all });
  void queryClient.invalidateQueries({ queryKey: ['users'] });
  void queryClient.invalidateQueries({ queryKey: ['updates'] });
}

export function useSendConnection() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (recipientId: string): Promise<ConnectionDto> => {
      const response = await apiRequest<ConnectionDto>('/api/connections', {
        method: 'POST',
        body: { recipientId },
        getToken,
      });
      return response.data;
    },
    onSuccess: () => {
      invalidateConnectionDependents(queryClient);
    },
  });
}

export function useRespondConnection() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      connectionId,
      status,
    }: {
      connectionId: string;
      status: 'accepted' | 'declined';
    }): Promise<ConnectionDto> => {
      const response = await apiRequest<ConnectionDto>(
        `/api/connections/${connectionId}`,
        {
          method: 'PATCH',
          body: { status },
          getToken,
        }
      );
      return response.data;
    },
    onSuccess: () => {
      invalidateConnectionDependents(queryClient);
    },
  });
}

export function useRemoveConnection() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (connectionId: string): Promise<{ id: string }> => {
      const response = await apiRequest<{ id: string }>(
        `/api/connections/${connectionId}`,
        {
          method: 'DELETE',
          getToken,
        }
      );
      return response.data;
    },
    onSuccess: () => {
      invalidateConnectionDependents(queryClient);
    },
  });
}
