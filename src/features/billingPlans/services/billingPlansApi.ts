import { apiClient, unwrap } from '@/services/api/axiosClient';
import type { BillingPlan, BillingPlanListParams, BillingPlanPayload } from '../types/billingPlan.types';

export const billingPlansApi = {
  list: async (params?: BillingPlanListParams) =>
    unwrap<BillingPlan[]>(await apiClient.get('/billing-plans', { params })),

  getById: async (id: string) => unwrap<BillingPlan>(await apiClient.get(`/billing-plans/${id}`)),

  create: async (payload: BillingPlanPayload) =>
    unwrap<BillingPlan>(await apiClient.post('/billing-plans', payload)),

  update: async (id: string, payload: Partial<BillingPlanPayload>) =>
    unwrap<BillingPlan>(await apiClient.patch(`/billing-plans/${id}`, payload)),
};
