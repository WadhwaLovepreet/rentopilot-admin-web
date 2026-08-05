import { Percent, Plus, Tag } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  AppEmptyState,
  AppErrorState,
  AppSearchBar,
  AppStatusBadge,
  AppTopProgressBar,
} from '@/components/app';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  useArchiveMasterDiscountMutation,
  useMasterDiscountsQuery,
} from '@/features/discounts/services/discountQueries';
import type { DiscountApplicationMode, DiscountStatus } from '@/features/discounts/types/discount.types';
import {
  formatApplicationMode,
  formatDiscountValue,
  formatDurationType,
} from '@/features/discounts/utils/formatDiscount';
import { useDebouncedValue } from '@/shared/loading/useDebouncedValue';
import { cn } from '@/lib/utils';

export const MasterDiscountListScreen = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState<DiscountApplicationMode | ''>('');
  const [statusFilter, setStatusFilter] = useState<DiscountStatus | ''>('');
  const [archiveId, setArchiveId] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const query = useMasterDiscountsQuery({
    search: debouncedSearch || undefined,
    applicationMode: modeFilter || undefined,
    status: statusFilter || undefined,
  });
  const archiveMutation = useArchiveMasterDiscountMutation();

  const items = useMemo(() => query.data ?? [], [query.data]);

  const onArchive = async () => {
    if (!archiveId) return;
    try {
      await archiveMutation.mutateAsync(archiveId);
      toast.success('Discount archived');
      setArchiveId(null);
    } catch {
      toast.error('Failed to archive discount');
    }
  };

  return (
    <div className="space-y-6">
      <AppTopProgressBar visible={query.isFetching && !query.isPending} />

        <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Master discounts</h1>
          <p className="mt-1 text-sm text-muted">
            Automatic discounts apply by default. Manual discounts are assigned per business.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" asChild>
            <Link to="/discounts/audit">Audit log</Link>
          </Button>
          <Button onClick={() => navigate('/discounts/new')}>
            <Plus className="h-4 w-4" />
            Add discount
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <AppSearchBar value={search} onChange={setSearch} placeholder="Search code or name" loading={query.isFetching} />
        <select
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value as DiscountApplicationMode | '')}
          className="h-12 rounded-xl border border-border bg-white px-3 text-sm"
        >
          <option value="">All modes</option>
          <option value="AUTOMATIC">Automatic</option>
          <option value="MANUAL_ASSIGNMENT">Manual</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as DiscountStatus | '')}
          className="h-12 rounded-xl border border-border bg-white px-3 text-sm"
        >
          <option value="">All statuses</option>
          {(['DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED'] as DiscountStatus[]).map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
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
            <AppErrorState description="Could not load master discounts." onRetry={() => void query.refetch()} />
          </div>
        ) : items.length === 0 ? (
          <AppEmptyState
            icon={Percent}
            title="No discounts found"
            description="Create a master discount or adjust your filters."
            actionLabel="Add discount"
            onAction={() => navigate('/discounts/new')}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Discount</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Mode</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assignments</TableHead>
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
                  <TableCell>{formatDiscountValue(item)}</TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
                        item.applicationMode === 'AUTOMATIC'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-violet-50 text-violet-700',
                      )}
                    >
                      {formatApplicationMode(item.applicationMode)}
                    </span>
                  </TableCell>
                  <TableCell>{formatDurationType(item.durationType, item.recurrenceCount)}</TableCell>
                  <TableCell>
                    <AppStatusBadge status={item.status} />
                  </TableCell>
                  <TableCell>{item._count?.assignments ?? 0}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="secondary" size="sm" asChild>
                        <Link to={`/discounts/${item.id}`}>Edit</Link>
                      </Button>
                      {item.status !== 'ARCHIVED' ? (
                        <Button variant="destructive" size="sm" onClick={() => setArchiveId(item.id)}>
                          Archive
                        </Button>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-slate-50 px-4 py-3 text-sm text-muted">
        <div className="flex items-start gap-2">
          <Tag className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong className="text-foreground">Automatic</strong> discounts are shown on business pages for visibility
            but are not selectable for assignment. <strong className="text-foreground">Manual</strong> discounts can be
            assigned to specific businesses from the business edit screen.
          </p>
        </div>
      </div>

      <Dialog open={Boolean(archiveId)} onOpenChange={(open) => !open && setArchiveId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Archive discount?</DialogTitle>
            <DialogDescription>
              Archived discounts cannot be assigned to businesses. Existing assignments remain visible in history.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setArchiveId(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => void onArchive()} loading={archiveMutation.isPending}>
              Archive
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
