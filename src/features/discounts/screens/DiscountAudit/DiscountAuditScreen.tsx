import { Link } from 'react-router-dom';
import { AppTopProgressBar } from '@/components/app';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  useDiscountAuditLogsQuery,
  useDiscountRedemptionsQuery,
} from '@/features/discounts/services/discountQueries';
import { formatPaise } from '@/features/discounts/utils/formatDiscount';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const DiscountAuditScreen = () => {
  const auditQuery = useDiscountAuditLogsQuery();
  const redemptionsQuery = useDiscountRedemptionsQuery();

  return (
    <div className="space-y-6">
      <AppTopProgressBar visible={auditQuery.isFetching || redemptionsQuery.isFetching} />
      <div>
        <div className="text-sm text-muted">
          <Link to="/discounts" className="hover:text-primary">Master discounts</Link> / Audit
        </div>
        <h1 className="mt-2 text-2xl font-bold">Discount audit & redemptions</h1>
        <p className="text-sm text-muted">Read-only history of discount changes and applications</p>
      </div>

      <Tabs defaultValue="audit">
        <TabsList>
          <TabsTrigger value="audit">Audit log</TabsTrigger>
          <TabsTrigger value="redemptions">Redemptions</TabsTrigger>
        </TabsList>

        <TabsContent value="audit">
          <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
            {auditQuery.isPending ? (
              <div className="p-4"><Skeleton className="h-14 w-full" /></div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Action</TableHead>
                    <TableHead>Discount</TableHead>
                    <TableHead>Actor</TableHead>
                    <TableHead>When</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(auditQuery.data ?? []).map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>{log.action.replace(/_/g, ' ')}</TableCell>
                      <TableCell>{log.discount ? `${log.discount.name} (${log.discount.code})` : '—'}</TableCell>
                      <TableCell>{log.actorId ?? '—'}</TableCell>
                      <TableCell>{formatDate(log.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>

        <TabsContent value="redemptions">
          <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
            {redemptionsQuery.isPending ? (
              <div className="p-4"><Skeleton className="h-14 w-full" /></div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Discount</TableHead>
                    <TableHead>Business</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Event</TableHead>
                    <TableHead>When</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(redemptionsQuery.data ?? []).map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>{r.discount.name}</TableCell>
                      <TableCell>
                        <Link to={`/businesses/${r.business.id}`} className="hover:text-primary">{r.business.name}</Link>
                      </TableCell>
                      <TableCell>{formatPaise(r.appliedAmountPaise)}</TableCell>
                      <TableCell>{r.billingEvent.replace(/_/g, ' ')}</TableCell>
                      <TableCell>{formatDate(r.redeemedAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
