import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/query/queryKeys';
import { dashboardApi } from './dashboardApi';

export const useDashboardOverviewQuery = () =>
  useQuery({
    queryKey: queryKeys.dashboard.overview,
    queryFn: dashboardApi.overview,
    staleTime: 60_000,
  });
