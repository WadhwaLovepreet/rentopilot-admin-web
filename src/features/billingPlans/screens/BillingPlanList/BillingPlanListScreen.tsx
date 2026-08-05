import { CreditCard, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AppEmptyState,
  AppErrorState,
  AppSearchBar,
  AppStatusBadge,
  AppTopProgressBar,
} from '@/components/app';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useBillingPlansQuery } from '@/features/billingPlans/services/billingPlanQueries';
import { formatPaisePerUnit } from '@/features/billingPlans/utils/formatBillingPlan';
import { useDebouncedValue } from '@/shared/loading/useDebouncedValue';

export const BillingPlanListScreen = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const debouncedSearch = useDebouncedValue(search, 300);

  const query = useBillingPlansQuery({
    search: debouncedSearch || undefined,
    isActive: activeFilter === 'all' ? undefined : activeFilter === 'active',
  });

  const items = useMemo(() => query.data ?? [], [query.data]);

  return (
    <div className="space-y-6">
      <AppTopProgressBar visible={query.isFetching && !query.isPending} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Billing plans</h1>
          <p className="mt-1 text-sm text-muted">
            Master subscription plans with per-unit pricing and free tier limits.
          </p>
        </div>
        <Button onClick={() => navigate('/billing-plans/new')}>
          <Plus className="h-4 w-4" />
          Add plan
        </Button>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <AppSearchBar value={search} onChange={setSearch} placeholder="Search code or name" loading={query.isFetching} />
        <select
          value={activeFilter}
          onChange={(e) => setActiveFilter(e.target.value as 'all' | 'active' | 'inactive')}
          className="h-12 rounded-xl border border-border bg-white px-3 text-sm"
        >
          <option value="all">All plans</option>
          <option value="active">Active only</option>
          <option value="inactive">Inactive only</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        {query.isPending ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : query.isError ? (
          <div className="p-4">
            <AppErrorState description="Could not load billing plans." onRetry={() => void query.refetch()} />
          </div>
        ) : items.length === 0 ? (
          <AppEmptyState
            icon={CreditCard}
            title="No billing plans found"
            description="Create a billing plan or adjust your filters."
            actionLabel="Add plan"
            onAction={() => navigate('/billing-plans/new')}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan</TableHead>
                <TableHead>Price / unit</TableHead>
                <TableHead>GST</TableHead>
                <TableHead>Free limits</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Subscriptions</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-muted">{item.code}</p>
                  </TableCell>
                  <TableCell>
                    {item.activePricing ? formatPaisePerUnit(item.activePricing.pricePerUnitPaise) : '—'}
                  </TableCell>
                  <TableCell>{item.activePricing ? `${item.activePricing.gstPercent}%` : '—'}</TableCell>
                  <TableCell className="text-sm text-muted">
                    {item.freePropertyLimit} properties · {item.freeOccupiedUnits} units
                  </TableCell>
                  <TableCell>
                    <AppStatusBadge status={item.isActive ? 'ACTIVE' : 'INACTIVE'} />
                  </TableCell>
                  <TableCell>{item.subscriptionCount}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="secondary" size="sm" asChild>
                      <Link to={`/billing-plans/${item.id}`}>Edit</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};
