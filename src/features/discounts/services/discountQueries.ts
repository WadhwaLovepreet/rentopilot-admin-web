import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/query/queryKeys';
import { masterDiscountsApi } from './masterDiscountsApi';
import type { MasterDiscountListParams, MasterDiscountPayload } from '../types/discount.types';

export const useMasterDiscountsQuery = (params?: MasterDiscountListParams) =>
  useQuery({
    queryKey: queryKeys.discounts.masterList(params ?? {}),
    queryFn: () => masterDiscountsApi.list(params),
  });

export const useMasterDiscountQuery = (id: string) =>
  useQuery({
    queryKey: queryKeys.discounts.masterDetail(id),
    queryFn: () => masterDiscountsApi.getById(id),
    enabled: Boolean(id),
  });

export const useCreateMasterDiscountMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: MasterDiscountPayload) => masterDiscountsApi.create(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.discounts.all });
    },
  });
};

export const useUpdateMasterDiscountMutation = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<MasterDiscountPayload>) => masterDiscountsApi.update(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.discounts.all });
    },
  });
};

export const useArchiveMasterDiscountMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => masterDiscountsApi.archive(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.discounts.all });
    },
  });
};

export const useDiscountAuditLogsQuery = (params?: { discountId?: string; action?: string }) =>
  useQuery({
    queryKey: queryKeys.discounts.audit(params ?? {}),
    queryFn: () => masterDiscountsApi.listAuditLogs({ ...params, limit: 50 }),
  });

export const useDiscountRedemptionsQuery = (params?: { discountId?: string; businessId?: string }) =>
  useQuery({
    queryKey: queryKeys.discounts.redemptions(params ?? {}),
    queryFn: () => masterDiscountsApi.listRedemptions({ ...params, limit: 50 }),
  });
