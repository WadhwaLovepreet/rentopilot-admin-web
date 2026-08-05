import { apiClient, unwrap } from '@/services/api/axiosClient';
import type { BusinessBillingSummary } from '../types/billing.types';
import type {
  BusinessDetail,
  BusinessListResponse,
  DiscountAssignment,
  ManualDiscount,
} from '../types/business.types';

export type BusinessListParams = {
  cursor?: string;
  limit?: number;
  search?: string;
  sortBy?: 'name' | 'createdAt' | 'plan' | 'status';
  sortOrder?: 'asc' | 'desc';
  status?: string;
  plan?: string;
  includeTotal?: boolean;
};

export const businessesApi = {
  list: async (params: BusinessListParams) =>
    unwrap<BusinessListResponse>(await apiClient.get('/businesses', { params })),

  getById: async (id: string) => unwrap<BusinessDetail>(await apiClient.get(`/businesses/${id}`)),

  update: async (
    id: string,
    payload: {
      name?: string;
      address?: string | null;
      gstin?: string | null;
      type?: string;
      plan?: string;
      updatedAt?: string;
    },
  ) => unwrap(await apiClient.patch(`/businesses/${id}`, payload)),
};

export const discountsApi = {
  listManual: async () => unwrap<ManualDiscount[]>(await apiClient.get('/discounts/manual')),

  listAssignments: async (businessId: string) =>
    unwrap<DiscountAssignment[]>(await apiClient.get(`/discounts/business/${businessId}/assignments`)),

  assign: async (
    businessId: string,
    payload: { discountId: string; reason?: string; remainingCycles?: number },
  ) => unwrap(await apiClient.post(`/discounts/business/${businessId}/assignments`, payload)),

  revoke: async (assignmentId: string, reason?: string) =>
    unwrap(await apiClient.post(`/discounts/assignments/${assignmentId}/revoke`, { reason })),
};

export const businessBillingApi = {
  get: async (businessId: string) =>
    unwrap<BusinessBillingSummary>(await apiClient.get(`/businesses/${businessId}/billing`)),
};

export const authApi = {
  login: async (username: string, password: string) =>
    unwrap<{
      user: { id: string; username: string; displayName: string | null; isActive: boolean };
      session: {
        accessToken: string;
        refreshToken: string;
        accessTokenExpiresAt: string;
        refreshTokenExpiresAt: string;
        sessionId: string;
      };
    }>(await apiClient.post('/auth/login', { username, password })),

  me: async () =>
    unwrap<{ id: string; username: string; displayName: string | null; isActive: boolean }>(
      await apiClient.get('/auth/me'),
    ),

  logout: async () => unwrap(await apiClient.post('/auth/logout')),
};
