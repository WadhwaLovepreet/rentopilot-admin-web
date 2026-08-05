import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { businessesApi, discountsApi, type BusinessListParams, businessBillingApi } from './businessesApi';
import { queryKeys } from '@/shared/query/queryKeys';

export const useBusinessesInfiniteQuery = (params: Omit<BusinessListParams, 'cursor'>) =>
  useInfiniteQuery({
    queryKey: queryKeys.businesses.list(params),
    queryFn: ({ pageParam }) => businessesApi.list({ ...params, cursor: pageParam as string | undefined }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextCursor ?? undefined : undefined),
    placeholderData: (prev) => prev,
  });

export const useBusinessDetailQuery = (id: string) =>
  useQuery({
    queryKey: queryKeys.businesses.detail(id),
    queryFn: () => businessesApi.getById(id),
    enabled: Boolean(id),
  });

export const useUpdateBusinessMutation = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: businessesApi.update.bind(null, id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.businesses.detail(id) });
      void qc.invalidateQueries({ queryKey: queryKeys.businesses.all });
    },
  });
};

export const useManualDiscountsQuery = () =>
  useQuery({
    queryKey: queryKeys.discounts.manual,
    queryFn: discountsApi.listManual,
    staleTime: 60_000,
  });

export const useAssignDiscountMutation = (businessId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { discountId: string; reason?: string; remainingCycles?: number }) =>
      discountsApi.assign(businessId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.businesses.detail(businessId) });
      void qc.invalidateQueries({ queryKey: queryKeys.discounts.assignments(businessId) });
    },
  });
};

export const useRevokeDiscountMutation = (businessId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (assignmentId: string) => discountsApi.revoke(assignmentId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.businesses.detail(businessId) });
      void qc.invalidateQueries({ queryKey: queryKeys.discounts.assignments(businessId) });
    },
  });
};

export const useBusinessBillingQuery = (businessId: string) =>
  useQuery({
    queryKey: queryKeys.businesses.billing(businessId),
    queryFn: () => businessBillingApi.get(businessId),
    enabled: Boolean(businessId),
  });
