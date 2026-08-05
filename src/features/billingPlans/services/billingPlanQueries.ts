import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/query/queryKeys';
import { billingPlansApi } from './billingPlansApi';
import type { BillingPlanListParams, BillingPlanPayload } from '../types/billingPlan.types';

export const useBillingPlansQuery = (params?: BillingPlanListParams) =>
  useQuery({
    queryKey: queryKeys.billingPlans.list(params ?? {}),
    queryFn: () => billingPlansApi.list(params),
  });

export const useBillingPlanQuery = (id: string) =>
  useQuery({
    queryKey: queryKeys.billingPlans.detail(id),
    queryFn: () => billingPlansApi.getById(id),
    enabled: Boolean(id),
  });

export const useCreateBillingPlanMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: BillingPlanPayload) => billingPlansApi.create(payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.billingPlans.all }),
  });
};

export const useUpdateBillingPlanMutation = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<BillingPlanPayload>) => billingPlansApi.update(id, payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.billingPlans.all }),
  });
};
