import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { AppStatusBadge, AppTopProgressBar } from '@/components/app';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  useDeactivateUserMutation,
  useRevokeUserSessionsMutation,
  useUserDetailQuery,
} from '@/features/users/services/usersQueries';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const UserDetailScreen = () => {
  const { id = '' } = useParams();
  const { data, isLoading, isFetching } = useUserDetailQuery(id);
  const deactivateMutation = useDeactivateUserMutation(id);
  const revokeMutation = useRevokeUserSessionsMutation(id);

  const onDeactivate = async () => {
    try {
      await deactivateMutation.mutateAsync('Deactivated by admin');
      toast.success('User deactivated');
    } catch {
      toast.error('Failed to deactivate user');
    }
  };

  const onRevokeSessions = async () => {
    try {
      await revokeMutation.mutateAsync();
      toast.success('Sessions revoked');
    } catch {
      toast.error('Failed to revoke sessions');
    }
  };

  if (isLoading || !data) {
    return <Skeleton className="h-64 w-full" />;
  }

  return (
    <div className="space-y-6">
      <AppTopProgressBar visible={isFetching && !isLoading} />
      <div>
        <div className="text-sm text-muted">
          <Link to="/users" className="hover:text-primary">Users</Link> / <span className="text-foreground">{data.fullName ?? data.phoneNumber}</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold">{data.fullName ?? 'Unnamed user'}</h1>
        <p className="text-sm text-muted">{data.phoneNumber} · {data.email ?? 'No email'}</p>
      </div>

      <div className="flex gap-2">
        {data.isActive ? (
          <Button variant="destructive" onClick={() => void onDeactivate()} loading={deactivateMutation.isPending}>
            Deactivate user
          </Button>
        ) : null}
        <Button variant="secondary" onClick={() => void onRevokeSessions()} loading={revokeMutation.isPending}>
          Revoke all sessions
        </Button>
      </div>

      <Card>
        <CardHeader><CardTitle>Linked businesses</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Business</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Subscription</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.businesses.map((b) => (
                <TableRow key={b.id}>
                  <TableCell><Link to={`/businesses/${b.id}`} className="hover:text-primary">{b.name}</Link></TableCell>
                  <TableCell>{b.role}</TableCell>
                  <TableCell>{b.plan}</TableCell>
                  <TableCell>{b.subscriptionStatus ? <AppStatusBadge status={b.subscriptionStatus} /> : '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Recent sessions</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Device</TableHead>
                <TableHead>Platform</TableHead>
                <TableHead>Last used</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.sessions.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{s.deviceName ?? 'Unknown'}</TableCell>
                  <TableCell>{s.platform ?? '—'}</TableCell>
                  <TableCell>{formatDate(s.lastUsedAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
