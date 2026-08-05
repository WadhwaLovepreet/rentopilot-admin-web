import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/query/queryKeys';
import { usersApi } from './usersApi';

export const useUsersSearchQuery = (search: string, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.users.search(search),
    queryFn: () => usersApi.search(search),
    enabled: enabled && search.trim().length >= 2,
  });

export const useUserDetailQuery = (id: string) =>
  useQuery({
    queryKey: queryKeys.users.detail(id),
    queryFn: () => usersApi.getById(id),
    enabled: Boolean(id),
  });

export const useDeactivateUserMutation = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reason?: string) => usersApi.deactivate(id, reason),
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.users.detail(id) }),
  });
};

export const useRevokeUserSessionsMutation = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => usersApi.revokeSessions(id),
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.users.detail(id) }),
  });
};
