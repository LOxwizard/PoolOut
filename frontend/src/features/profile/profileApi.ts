import { useAuth } from '@clerk/clerk-react';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import type {
  PublicUserDto,
  UpdateProfilePayload,
  UserDto,
} from '@/types/user';

export const userQueryKeys = {
  me: ['users', 'me'] as const,
  publicProfile: (id: string) => ['users', 'public', id] as const,
};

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
