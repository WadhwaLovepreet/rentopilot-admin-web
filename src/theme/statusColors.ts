export const subscriptionStatusStyles: Record<
  string,
  { label: string; className: string }
> = {
  FREE: { label: 'Free', className: 'bg-slate-100 text-slate-700' },
  ACTIVE: { label: 'Active', className: 'bg-emerald-50 text-emerald-700' },
  PAST_DUE: { label: 'Past Due', className: 'bg-red-50 text-red-700' },
  GRACE_PERIOD: { label: 'Grace Period', className: 'bg-amber-50 text-amber-800' },
  CANCELLED: { label: 'Cancelled', className: 'bg-slate-100 text-slate-600' },
  HALTED: { label: 'Halted', className: 'bg-red-50 text-red-800' },
};

export const planStyles: Record<string, string> = {
  FREE: 'bg-slate-100 text-slate-700',
  STARTER: 'bg-blue-50 text-blue-700',
  PRO: 'bg-indigo-50 text-indigo-700',
  ENTERPRISE: 'bg-violet-50 text-violet-700',
};
