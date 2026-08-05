import { apiClient, unwrap } from '@/services/api/axiosClient';

export type MobileUserListItem = {
  id: string;
  phoneNumber: string;
  fullName: string | null;
  email: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  businesses: Array<{ id: string; name: string; role: string }>;
  sessionCount: number;
  deviceCount: number;
};

export type MobileUserDetail = MobileUserListItem & {
  onboardingStep: string;
  updatedAt: string;
  businesses: Array<{ id: string; name: string; plan: string; subscriptionStatus: string | null; role: string }>;
  sessions: Array<{
    id: string;
    deviceName: string | null;
    platform: string | null;
    ipAddress: string | null;
    lastUsedAt: string;
    expiresAt: string;
    createdAt: string;
  }>;
  devices: Array<{ id: string; deviceName: string | null; platform: string | null; lastActiveAt: string }>;
};

export const usersApi = {
  search: async (search: string, limit = 20) =>
    unwrap<MobileUserListItem[]>(await apiClient.get('/users', { params: { search, limit } })),
  getById: async (id: string) => unwrap<MobileUserDetail>(await apiClient.get(`/users/${id}`)),
  deactivate: async (id: string, reason?: string) =>
    unwrap(await apiClient.post(`/users/${id}/deactivate`, { reason })),
  revokeSessions: async (id: string) => unwrap(await apiClient.post(`/users/${id}/revoke-sessions`)),
};
