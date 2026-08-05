import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/query/queryKeys';
import { adminUsersApi } from './adminUsersApi';
import type { AdminUserPayload, UpdateAdminUserPayload } from '../types/adminUser.types';

export const useAdminUsersQuery = () =>
  useQuery({ queryKey: queryKeys.adminUsers.all, queryFn: adminUsersApi.list });

export const useCreateAdminUserMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdminUserPayload) => adminUsersApi.create(payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.adminUsers.all }),
  });
};

export const useUpdateAdminUserMutation = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateAdminUserPayload) => adminUsersApi.update(id, payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.adminUsers.all }),
  });
};

export const useResetAdminPasswordMutation = (id: string) =>
  useMutation({ mutationFn: (password: string) => adminUsersApi.resetPassword(id, password) });
