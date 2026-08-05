import { Link } from 'react-router-dom';
import { AppMetricCard, AppTopProgressBar } from '@/components/app';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useDashboardOverviewQuery } from '@/features/dashboard/services/dashboardQueries';
import { formatPaise } from '@/features/discounts/utils/formatDiscount';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const DashboardScreen = () => {
  const { data, isLoading, isFetching } = useDashboardOverviewQuery();

  if (isLoading || !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AppTopProgressBar visible={isFetching && !isLoading} />
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">Platform overview and recent activity</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <AppMetricCard label="Total businesses" value={data.kpis.totalBusinesses} />
        <AppMetricCard label="Active subscriptions" value={data.kpis.activeSubscriptions} />
        <AppMetricCard label="Past due" value={data.kpis.pastDueSubscriptions} hint={`${data.kpis.gracePeriodSubscriptions} in grace`} />
        <AppMetricCard label="Revenue this month" value={formatPaise(data.kpis.revenueThisMonthPaise)} hint={`${data.kpis.paidInvoicesThisMonth} paid invoices`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-border bg-white shadow-sm">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-semibold">Recent businesses</h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.recentBusinesses.map((b) => (
                <TableRow key={b.id}>
                  <TableCell>
                    <Link to={`/businesses/${b.id}`} className="font-medium hover:text-primary">
                      {b.name}
                    </Link>
                  </TableCell>
                  <TableCell>{b.status.replace(/_/g, ' ')}</TableCell>
                  <TableCell>{formatDate(b.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="rounded-2xl border border-border bg-white shadow-sm">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-semibold">Recent activity</h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>When</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.recentActivity.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={2} className="text-center text-muted">
                    No recent activity
                  </TableCell>
                </TableRow>
              ) : (
                data.recentActivity.map((item) => (
                  <TableRow key={`${item.type}-${item.id}`}>
                    <TableCell className="text-sm">
                      {item.type === 'discount_audit' ? (
                        <>
                          <span className="font-medium">{item.action.replace(/_/g, ' ')}</span>
                          {item.discount ? ` · ${item.discount.name}` : ''}
                        </>
                      ) : (
                        <>
                          Assigned <span className="font-medium">{item.discount.name}</span> to{' '}
                          <Link to={`/businesses/${item.business.id}`} className="text-primary hover:underline">
                            {item.business.name}
                          </Link>
                        </>
                      )}
                    </TableCell>
                    <TableCell>{formatDate(item.createdAt)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};
