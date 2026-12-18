import { useAuth } from "@clerk/react";
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import type { PaginationMeta } from '@/types/api';
import type {
  CreateUpdatePayload,
  UpdateDto,
  UpdateListParams,
} from '@/types/update';

export const updateQueryKeys = {
  all: ['updates'] as const,
  list: (params: UpdateListParams) => ['updates', 'list', params] as const,
  personalized: (params: UpdateListParams) =>
    ['updates', 'personalized', params] as const,
};

function buildUpdatesQueryString(params: UpdateListParams): string {
  const search = new URLSearchParams();
  if (params.page !== undefined) {
    search.set('page', String(params.page));
  }
  if (params.limit !== undefined) {
    search.set('limit', String(params.limit));
  }
  if (params.sessionId) {
    search.set('sessionId', params.sessionId);
  }
  if (params.tag?.trim()) {
    search.set('tag', params.tag.trim());
  }
  if (params.q?.trim()) {
    search.set('q', params.q.trim());
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export interface UpdateListResult {
  items: UpdateDto[];
  meta: PaginationMeta;
}

export function useUpdatesFeed(params: UpdateListParams, enabled = true) {
  return useQuery({
    queryKey: updateQueryKeys.list(params),
    enabled,
    queryFn: async (): Promise<UpdateListResult> => {
      const response = await apiRequest<UpdateDto[]>(
        `/api/updates${buildUpdatesQueryString(params)}`
      );
      return {
        items: response.data,
        meta: response.meta ?? {
          page: params.page ?? 1,
          limit: params.limit ?? 15,
          total: response.data.length,
        },
      };
    },
  });
}

export function usePersonalizedFeed(params: UpdateListParams, enabled = true) {
  const { isLoaded, isSignedIn, getToken } = useAuth();

  return useQuery({
    queryKey: updateQueryKeys.personalized(params),
    enabled: enabled && isLoaded && Boolean(isSignedIn),
    queryFn: async (): Promise<UpdateListResult> => {
      const response = await apiRequest<UpdateDto[]>(
        `/api/updates/personalized${buildUpdatesQueryString(params)}`,
        { getToken }
      );
      return {
        items: response.data,
        meta: response.meta ?? {
          page: params.page ?? 1,
          limit: params.limit ?? 15,
          total: response.data.length,
        },
      };
    },
  });
}

export function useSessionUpdates(
  sessionId: string | undefined,
  page = 1,
  limit = 10
) {
  return useUpdatesFeed(
    { sessionId, page, limit },
    Boolean(sessionId)
  );
}

export function useCreateUpdate() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateUpdatePayload): Promise<UpdateDto> => {
      const response = await apiRequest<UpdateDto>('/api/updates', {
        method: 'POST',
        body: payload,
        getToken,
      });
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: updateQueryKeys.all });
    },
  });
}

export function useDeleteUpdate() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updateId: string): Promise<{ id: string }> => {
      const response = await apiRequest<{ id: string }>(
        `/api/updates/${updateId}`,
        {
          method: 'DELETE',
          getToken,
        }
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: updateQueryKeys.all });
    },
  });
}
