import { apiClient, unwrap } from '@/services/api/axiosClient';
import type { AdminUser, AdminUserPayload, UpdateAdminUserPayload } from '../types/adminUser.types';

export const adminUsersApi = {
  list: async () => unwrap<AdminUser[]>(await apiClient.get('/admin-users')),
  getById: async (id: string) => unwrap<AdminUser>(await apiClient.get(`/admin-users/${id}`)),
  create: async (payload: AdminUserPayload) => unwrap<AdminUser>(await apiClient.post('/admin-users', payload)),
  update: async (id: string, payload: UpdateAdminUserPayload) =>
    unwrap<AdminUser>(await apiClient.patch(`/admin-users/${id}`, payload)),
  resetPassword: async (id: string, password: string) =>
    unwrap(await apiClient.post(`/admin-users/${id}/reset-password`, { password })),
};
