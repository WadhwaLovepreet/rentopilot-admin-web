import { apiClient, unwrap } from '@/services/api/axiosClient';

export type DashboardOverview = {
  kpis: {
    totalBusinesses: number;
    activeSubscriptions: number;
    pastDueSubscriptions: number;
    gracePeriodSubscriptions: number;
    redemptionsThisMonth: number;
    revenueThisMonthPaise: number;
    paidInvoicesThisMonth: number;
  };
  recentBusinesses: Array<{
    id: string;
    name: string;
    status: string;
    createdAt: string;
  }>;
  recentActivity: Array<
    | {
        type: 'discount_audit';
        id: string;
        action: string;
        actorId: string | null;
        discount: { id: string; code: string; name: string } | null;
        createdAt: string;
      }
    | {
        type: 'discount_assigned';
        id: string;
        business: { id: string; name: string };
        discount: { id: string; code: string; name: string };
        assignedBy: string | null;
        createdAt: string;
      }
  >;
};

export const dashboardApi = {
  overview: async () => unwrap<DashboardOverview>(await apiClient.get('/dashboard/overview')),
};
