import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const AppEmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
      <Icon className="h-7 w-7" />
    </div>
    <h3 className="text-lg font-semibold text-foreground">{title}</h3>
    <p className="mt-2 max-w-md text-sm text-muted">{description}</p>
    {actionLabel && onAction ? (
      <Button className="mt-6" onClick={onAction}>
        {actionLabel}
      </Button>
    ) : null}
  </div>
);

export const AppErrorState = ({
  title = 'Something went wrong',
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
}) => (
  <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center">
    <h3 className="text-lg font-semibold text-red-800">{title}</h3>
    <p className="mt-2 text-sm text-red-700">{description}</p>
    {onRetry ? (
      <Button variant="secondary" className="mt-4" onClick={onRetry}>
        Try again
      </Button>
    ) : null}
  </div>
);

export const AppTopProgressBar = ({ visible }: { visible: boolean }) =>
  visible ? (
    <div className="fixed left-0 right-0 top-0 z-[100] h-0.5 overflow-hidden bg-transparent">
      <div className="h-full w-full origin-left bg-primary animate-top-progress" />
    </div>
  ) : null;

export const AppStatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    FREE: 'bg-slate-100 text-slate-700',
    ACTIVE: 'bg-emerald-50 text-emerald-700',
    PAST_DUE: 'bg-red-50 text-red-700',
    GRACE_PERIOD: 'bg-amber-50 text-amber-800',
    CANCELLED: 'bg-slate-100 text-slate-600',
    HALTED: 'bg-red-50 text-red-800',
    REVOKED: 'bg-slate-100 text-slate-600',
    EXHAUSTED: 'bg-slate-100 text-slate-600',
    EXPIRED: 'bg-slate-100 text-slate-600',
    DRAFT: 'bg-slate-100 text-slate-700',
    PAUSED: 'bg-amber-50 text-amber-800',
    ARCHIVED: 'bg-slate-100 text-slate-600',
    APPROVED: 'bg-emerald-50 text-emerald-700',
    PAID: 'bg-emerald-50 text-emerald-700',
    PENDING: 'bg-amber-50 text-amber-800',
    FAILED: 'bg-red-50 text-red-700',
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status] ?? 'bg-slate-100 text-slate-700'}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
};

export const AppMetricCard = ({
  label,
  value,
  hint,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
}) => (
  <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
    <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
    <div className="mt-2 text-2xl font-semibold text-foreground">{value}</div>
    {hint ? <p className="mt-1 text-sm text-muted">{hint}</p> : null}
  </div>
);

export const AppSearchBar = ({
  value,
  onChange,
  placeholder = 'Search…',
  loading,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  loading?: boolean;
}) => (
  <div className="relative max-w-md flex-1">
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-12 w-full rounded-xl border border-border bg-white px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
      aria-label={placeholder}
    />
    {loading ? (
      <span className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    ) : null}
  </div>
);
