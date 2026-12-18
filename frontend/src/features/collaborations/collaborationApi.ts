import { useAuth } from '@clerk/clerk-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { sessionQueryKeys } from '@/features/sessions/sessionApi';
import { apiRequest } from '@/lib/api';
import type {
  CollaborationRequestDto,
  CollaborationStatus,
  CreateCollaborationPayload,
  RespondCollaborationPayload,
} from '@/types/collaboration';

export interface IncomingCollaborationsParams {
  sessionId?: string;
  status?: CollaborationStatus;
}

export const collaborationQueryKeys = {
  all: ['collaborations'] as const,
  outgoing: (status?: CollaborationStatus) =>
    ['collaborations', 'outgoing', status ?? 'all'] as const,
  incoming: (params: IncomingCollaborationsParams = {}) =>
    ['collaborations', 'incoming', params] as const,
};

export function useOutgoingCollaborations(
  status?: CollaborationStatus,
  enabled = true
) {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const qs = status ? `?status=${status}` : '';

  return useQuery({
    queryKey: collaborationQueryKeys.outgoing(status),
    enabled: enabled && isLoaded && Boolean(isSignedIn),
    queryFn: async (): Promise<CollaborationRequestDto[]> => {
      const response = await apiRequest<CollaborationRequestDto[]>(
        `/api/collaborations/outgoing${qs}`,
        { getToken }
      );
      return response.data;
    },
  });
}

export function useIncomingCollaborations(
  params: IncomingCollaborationsParams = {},
  enabled = true
) {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const search = new URLSearchParams();
  if (params.sessionId) {
    search.set('sessionId', params.sessionId);
  }
  if (params.status) {
    search.set('status', params.status);
  }
  const qs = search.toString() ? `?${search.toString()}` : '';

  return useQuery({
    queryKey: collaborationQueryKeys.incoming(params),
    enabled: enabled && isLoaded && Boolean(isSignedIn),
    queryFn: async (): Promise<CollaborationRequestDto[]> => {
      const response = await apiRequest<CollaborationRequestDto[]>(
        `/api/collaborations/incoming${qs}`,
        { getToken }
      );
      return response.data;
    },
  });
}

export function useCreateCollaboration() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      payload: CreateCollaborationPayload
    ): Promise<CollaborationRequestDto> => {
      const response = await apiRequest<CollaborationRequestDto>(
        '/api/collaborations',
        {
          method: 'POST',
          body: payload,
          getToken,
        }
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: collaborationQueryKeys.all,
      });
    },
  });
}

export function useRespondCollaboration() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      requestId,
      status,
    }: RespondCollaborationPayload): Promise<CollaborationRequestDto> => {
      const response = await apiRequest<CollaborationRequestDto>(
        `/api/collaborations/${requestId}`,
        {
          method: 'PATCH',
          body: { status },
          getToken,
        }
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: collaborationQueryKeys.all,
      });
      void queryClient.invalidateQueries({
        queryKey: sessionQueryKeys.all,
      });
    },
  });
}
