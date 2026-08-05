import { apiClient, unwrap } from '@/services/api/axiosClient';
import type { MasterDiscount, MasterDiscountListParams, MasterDiscountPayload } from '../types/discount.types';

export const masterDiscountsApi = {
  list: async (params?: MasterDiscountListParams) =>
    unwrap<MasterDiscount[]>(await apiClient.get('/discounts/master', { params })),

  getById: async (id: string) => unwrap<MasterDiscount>(await apiClient.get(`/discounts/master/${id}`)),

  create: async (payload: MasterDiscountPayload) =>
    unwrap<MasterDiscount>(await apiClient.post('/discounts/master', payload)),

  update: async (id: string, payload: Partial<MasterDiscountPayload>) =>
    unwrap<MasterDiscount>(await apiClient.patch(`/discounts/master/${id}`, payload)),

  archive: async (id: string) => unwrap<MasterDiscount>(await apiClient.delete(`/discounts/master/${id}`)),

  listAuditLogs: async (params?: { discountId?: string; action?: string; limit?: number }) =>
    unwrap<Array<{
      id: string;
      discountId: string | null;
      action: string;
      actorId: string | null;
      reason: string | null;
      createdAt: string;
      discount: { id: string; code: string; name: string } | null;
    }>>(await apiClient.get('/discounts/audit', { params })),

  listRedemptions: async (params?: { discountId?: string; businessId?: string; limit?: number }) =>
    unwrap<Array<{
      id: string;
      discountId: string;
      businessId: string;
      appliedAmountPaise: number;
      status: string;
      billingEvent: string;
      redeemedAt: string;
      discount: { id: string; code: string; name: string };
      business: { id: string; name: string };
    }>>(await apiClient.get('/discounts/redemptions', { params })),
};
