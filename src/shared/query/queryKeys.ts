export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  dashboard: {
    overview: ['dashboard', 'overview'] as const,
  },
  adminUsers: {
    all: ['admin-users'] as const,
  },
  users: {
    search: (q: string) => ['users', 'search', q] as const,
    detail: (id: string) => ['users', 'detail', id] as const,
  },
  businesses: {
    all: ['businesses'] as const,
    list: (params: Record<string, unknown>) => ['businesses', 'list', params] as const,
    detail: (id: string) => ['businesses', 'detail', id] as const,
    subscription: (id: string) => ['businesses', 'subscription', id] as const,
    billing: (id: string) => ['businesses', 'billing', id] as const,
  },
  discounts: {
    all: ['discounts'] as const,
    manual: ['discounts', 'manual'] as const,
    masterList: (params: Record<string, unknown>) => ['discounts', 'master', 'list', params] as const,
    masterDetail: (id: string) => ['discounts', 'master', 'detail', id] as const,
    assignments: (businessId: string) => ['discounts', 'assignments', businessId] as const,
    audit: (params: Record<string, unknown>) => ['discounts', 'audit', params] as const,
    redemptions: (params: Record<string, unknown>) => ['discounts', 'redemptions', params] as const,
  },
  billingPlans: {
    all: ['billing-plans'] as const,
    list: (params: Record<string, unknown>) => ['billing-plans', 'list', params] as const,
    detail: (id: string) => ['billing-plans', 'detail', id] as const,
  },
};
