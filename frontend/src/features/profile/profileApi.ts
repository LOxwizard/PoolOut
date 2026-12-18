import { useAuth } from '@clerk/react';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import type { PaginationMeta } from '@/types/api';
import type {
  PublicUserDto,
  UpdateProfilePayload,
  UserDto,
  UserListParams,
} from '@/types/user';

export const userQueryKeys = {
  all: ['users'] as const,
  me: ['users', 'me'] as const,
  list: (params: UserListParams) => ['users', 'list', params] as const,
  publicProfile: (id: string) => ['users', 'public', id] as const,
};

function buildUsersQueryString(params: UserListParams): string {
  const search = new URLSearchParams();
  if (params.page !== undefined) {
    search.set('page', String(params.page));
  }
  if (params.limit !== undefined) {
    search.set('limit', String(params.limit));
  }
  if (params.q?.trim()) {
    search.set('q', params.q.trim());
  }
  if (params.skill?.trim()) {
    search.set('skill', params.skill.trim());
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export interface UserDirectoryResult {
  items: PublicUserDto[];
  meta: PaginationMeta;
}

export function useUsersDirectory(params: UserListParams) {
  return useQuery({
    queryKey: userQueryKeys.list(params),
    queryFn: async (): Promise<UserDirectoryResult> => {
      const response = await apiRequest<PublicUserDto[]>(
        `/api/users${buildUsersQueryString(params)}`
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

export function useCurrentUser(enabled = true) {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  return useQuery({
    queryKey: userQueryKeys.me,
    enabled: enabled && isLoaded && Boolean(isSignedIn),
    queryFn: async () => {
      const response = await apiRequest<UserDto>('/api/users/me', {
        getToken,
      });
      return response.data;
    },
  });
}

export function useUpdateProfile() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateProfilePayload) => {
      const response = await apiRequest<UserDto>('/api/users/me', {
        method: 'PATCH',
        body: payload,
        getToken,
      });
      return response.data;
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(userQueryKeys.me, updatedUser);
      void queryClient.invalidateQueries({
        queryKey: userQueryKeys.publicProfile(updatedUser.id),
      });
      void queryClient.invalidateQueries({
        queryKey: ['users', 'list'],
      });
      void queryClient.invalidateQueries({
        queryKey: ['updates'],
      });
    },
  });
}

export function usePublicUser(userId: string | undefined) {
  return useQuery({
    queryKey: userQueryKeys.publicProfile(userId ?? ''),
    enabled: Boolean(userId),
    queryFn: async () => {
      if (!userId) {
        throw new Error('User ID is required');
      }
      const response = await apiRequest<PublicUserDto>(`/api/users/${userId}`);
      return response.data;
    },
  });
}
