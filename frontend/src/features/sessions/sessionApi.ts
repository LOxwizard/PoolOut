import { useAuth } from "@clerk/react";
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import type { PaginationMeta } from '@/types/api';
import type {
  CreateSessionPayload,
  SessionDto,
  SessionListParams,
  UpdateSessionPayload,
} from '@/types/session';

export const sessionQueryKeys = {
  all: ['sessions'] as const,
  list: (params: SessionListParams) => ['sessions', 'list', params] as const,
  mine: ['sessions', 'mine'] as const,
  detail: (id: string) => ['sessions', 'detail', id] as const,
};

function buildSessionsQueryString(params: SessionListParams): string {
  const search = new URLSearchParams();
  if (params.page !== undefined) {
    search.set('page', String(params.page));
  }
  if (params.limit !== undefined) {
    search.set('limit', String(params.limit));
  }
  if (params.status) {
    search.set('status', params.status);
  }
  if (params.skill?.trim()) {
    search.set('skill', params.skill.trim());
  }
  if (params.tech?.trim()) {
    search.set('tech', params.tech.trim());
  }
  if (params.q?.trim()) {
    search.set('q', params.q.trim());
  }
  if (params.leadId) {
    search.set('leadId', params.leadId);
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export interface SessionListResult {
  items: SessionDto[];
  meta: PaginationMeta;
}

export function useSessions(params: SessionListParams) {
  return useQuery({
    queryKey: sessionQueryKeys.list(params),
    queryFn: async (): Promise<SessionListResult> => {
      const response = await apiRequest<SessionDto[]>(
        `/api/sessions${buildSessionsQueryString(params)}`
      );
      return {
        items: response.data,
        meta: response.meta ?? {
          page: params.page ?? 1,
          limit: params.limit ?? 12,
          total: response.data.length,
        },
      };
    },
  });
}

export function useMySessions(enabled = true) {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  return useQuery({
    queryKey: sessionQueryKeys.mine,
    enabled: enabled && isLoaded && Boolean(isSignedIn),
    queryFn: async (): Promise<SessionDto[]> => {
      const response = await apiRequest<SessionDto[]>('/api/sessions/mine', {
        getToken,
      });
      return response.data;
    },
  });
}

export function useSessionDetail(sessionId: string | undefined) {
  return useQuery({
    queryKey: sessionQueryKeys.detail(sessionId ?? ''),
    enabled: Boolean(sessionId),
    queryFn: async (): Promise<SessionDto> => {
      if (!sessionId) {
        throw new Error('Session ID is required');
      }
      const response = await apiRequest<SessionDto>(`/api/sessions/${sessionId}`);
      return response.data;
    },
  });
}

export function useCreateSession() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateSessionPayload): Promise<SessionDto> => {
      const response = await apiRequest<SessionDto>('/api/sessions', {
        method: 'POST',
        body: payload,
        getToken,
      });
      return response.data;
    },
    onSuccess: (created) => {
      queryClient.setQueryData(sessionQueryKeys.detail(created.id), created);
      void queryClient.invalidateQueries({ queryKey: sessionQueryKeys.all });
    },
  });
}

export function useUpdateSession(sessionId: string) {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateSessionPayload): Promise<SessionDto> => {
      const response = await apiRequest<SessionDto>(
        `/api/sessions/${sessionId}`,
        {
          method: 'PATCH',
          body: payload,
          getToken,
        }
      );
      return response.data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(sessionQueryKeys.detail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: sessionQueryKeys.all });
    },
  });
}

export function useDeleteSession() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sessionId: string): Promise<{ id: string }> => {
      const response = await apiRequest<{ id: string }>(
        `/api/sessions/${sessionId}`,
        {
          method: 'DELETE',
          getToken,
        }
      );
      return response.data;
    },
    onSuccess: ({ id }) => {
      queryClient.removeQueries({ queryKey: sessionQueryKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: sessionQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['updates'] });
      void queryClient.invalidateQueries({ queryKey: ['collaborations'] });
      void queryClient.invalidateQueries({ queryKey: ['chat'] });
    },
  });
}
