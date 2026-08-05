import { Building2, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { useBusinessesInfiniteQuery } from '@/features/businesses/services/businessQueries';
import type { SubscriptionPlan, SubscriptionStatus } from '@/features/businesses/types/business.types';
import { planStyles } from '@/theme/statusColors';
import { resolveQueryLoadingState } from '@/shared/loading/resolveQueryLoadingState';
import { useDebouncedValue } from '@/shared/loading/useDebouncedValue';
import { cn } from '@/lib/utils';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

export const BusinessListScreen = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'createdAt' | 'plan' | 'status'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [planFilter, setPlanFilter] = useState<SubscriptionPlan | ''>('');
  const [statusFilter, setStatusFilter] = useState<SubscriptionStatus | ''>('');

  const debouncedSearch = useDebouncedValue(search, 300);
  const isSearchPending = search !== debouncedSearch;

  const query = useBusinessesInfiniteQuery({
    limit: 20,
    search: debouncedSearch || undefined,
    sortBy,
    sortOrder,
    plan: planFilter || undefined,
    status: statusFilter || undefined,
  });

  const items = useMemo(
    () => query.data?.pages.flatMap((page) => page.items) ?? [],
    [query.data?.pages],
  );

  const loadingPhase = resolveQueryLoadingState({
    isPending: query.isPending,
    isFetching: query.isFetching,
    isFetchingNextPage: query.isFetchingNextPage,
    isError: query.isError,
    hasData: items.length > 0,
    isRefetching: query.isFetching && !query.isFetchingNextPage && !query.isPending,
  });

  const toggleSort = (column: typeof sortBy) => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const SortHeader = ({ column, label }: { column: typeof sortBy; label: string }) => (
    <button
      type="button"
      className="inline-flex items-center gap-1 font-semibold hover:text-foreground"
      onClick={() => toggleSort(column)}
    >
      {label}
      {sortBy === column ? (sortOrder === 'asc' ? ' ↑' : ' ↓') : null}
    </button>
  );

  return (
    <div className="space-y-6">
      <AppTopProgressBar visible={loadingPhase === 'fetching' || loadingPhase === 'refreshing'} />

      <div>
        <h1 className="text-2xl font-bold text-foreground">Businesses</h1>
        <p className="mt-1 text-sm text-muted">Search, filter, and manage landlord accounts</p>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <AppSearchBar value={search} onChange={setSearch} placeholder="Search name, phone, or ID" loading={isSearchPending && query.isFetching} />
        <select
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value as SubscriptionPlan | '')}
          className="h-12 rounded-xl border border-border bg-white px-3 text-sm"
        >
          <option value="">All plans</option>
          {(['FREE', 'STARTER', 'PRO', 'ENTERPRISE'] as SubscriptionPlan[]).map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as SubscriptionStatus | '')}
          className="h-12 rounded-xl border border-border bg-white px-3 text-sm"
        >
          <option value="">All statuses</option>
          {(['FREE', 'ACTIVE', 'PAST_DUE', 'GRACE_PERIOD', 'CANCELLED', 'HALTED'] as SubscriptionStatus[]).map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        {loadingPhase === 'initial' ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : loadingPhase === 'error' ? (
          <div className="p-6">
            <AppErrorState description="Could not load businesses." onRetry={() => void query.refetch()} />
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <AppEmptyState
              icon={Building2}
              title="No businesses found"
              description="Try adjusting your search or filters."
              actionLabel="Clear search"
              onAction={() => {
                setSearch('');
                setPlanFilter('');
                setStatusFilter('');
              }}
            />
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <SortHeader column="name" label="Business" />
                  </TableHead>
                  <TableHead>
                    <SortHeader column="plan" label="Plan" />
                  </TableHead>
                  <TableHead>
                    <SortHeader column="status" label="Subscription" />
                  </TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>
                    <SortHeader column="createdAt" label="Created" />
                  </TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((row) => (
                  <TableRow
                    key={row.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/businesses/${row.id}`)}
                  >
                    <TableCell>
                      <p className="font-medium text-foreground">{row.name}</p>
                      <p className="text-xs text-muted">{row.id}</p>
                    </TableCell>
                    <TableCell>
                      <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', planStyles[row.plan])}>
                        {row.plan}
                      </span>
                    </TableCell>
                    <TableCell>
                      {row.subscription ? <AppStatusBadge status={row.subscription.status} /> : '—'}
                    </TableCell>
                    <TableCell>
                      {row.subscription
                        ? `${row.subscription.currentOccupancy}/${row.subscription.subscribedCapacity}`
                        : '—'}
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{row.owner?.fullName ?? '—'}</p>
                      <p className="text-xs text-muted">{row.owner?.phoneNumber ?? ''}</p>
                    </TableCell>
                    <TableCell className="text-sm text-muted">{formatDate(row.createdAt)}</TableCell>
                    <TableCell>
                      <ChevronRight className="h-4 w-4 text-muted" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="border-t border-border p-4">
              {query.hasNextPage ? (
                <Button
                  variant="secondary"
                  onClick={() => void query.fetchNextPage()}
                  loading={query.isFetchingNextPage}
                  className="w-full sm:w-auto"
                >
                  Load more
                </Button>
              ) : (
                <p className="text-sm text-muted">End of list</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
