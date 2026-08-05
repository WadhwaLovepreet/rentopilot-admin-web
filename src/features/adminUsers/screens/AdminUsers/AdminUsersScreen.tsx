import { Plus, Shield } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AppEmptyState, AppStatusBadge, AppTopProgressBar } from '@/components/app';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  useAdminUsersQuery,
  useCreateAdminUserMutation,
  useResetAdminPasswordMutation,
  useUpdateAdminUserMutation,
} from '@/features/adminUsers/services/adminUsersQueries';
import type { AdminUser } from '@/features/adminUsers/types/adminUser.types';

const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export const AdminUsersScreen = () => {
  const query = useAdminUsersQuery();
  const createMutation = useCreateAdminUserMutation();
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState<AdminUser | null>(null);
  const [resetUser, setResetUser] = useState<AdminUser | null>(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const updateMutation = useUpdateAdminUserMutation(editUser?.id ?? '');
  const resetMutation = useResetAdminPasswordMutation(resetUser?.id ?? '');

  const onCreate = async () => {
    try {
      await createMutation.mutateAsync({ username, password, displayName: displayName || undefined });
      toast.success('Admin user created');
      setCreateOpen(false);
      setUsername('');
      setPassword('');
      setDisplayName('');
    } catch {
      toast.error('Failed to create admin user');
    }
  };

  const onToggleActive = async (user: AdminUser) => {
    try {
      await updateMutation.mutateAsync({ isActive: !user.isActive });
      toast.success(user.isActive ? 'User deactivated' : 'User activated');
      setEditUser(null);
    } catch {
      toast.error('Failed to update user');
    }
  };

  const onResetPassword = async () => {
    if (!newPassword || newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    try {
      await resetMutation.mutateAsync(newPassword);
      toast.success('Password reset');
      setResetUser(null);
      setNewPassword('');
    } catch {
      toast.error('Failed to reset password');
    }
  };

  return (
    <div className="space-y-6">
      <AppTopProgressBar visible={query.isFetching && !query.isPending} />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Admin users</h1>
          <p className="mt-1 text-sm text-muted">Manage console access for your team</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Add admin
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        {query.isPending ? (
          <div className="space-y-3 p-4">
            <Skeleton className="h-14 w-full" />
          </div>
        ) : (query.data ?? []).length === 0 ? (
          <AppEmptyState icon={Shield} title="No admin users" description="Create the first admin account." actionLabel="Add admin" onAction={() => setCreateOpen(true)} />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last login</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {(query.data ?? []).map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <p className="font-medium">{user.displayName ?? user.username}</p>
                    <p className="text-xs text-muted">{user.username}</p>
                  </TableCell>
                  <TableCell>
                    <AppStatusBadge status={user.isActive ? 'ACTIVE' : 'CANCELLED'} />
                  </TableCell>
                  <TableCell>{formatDate(user.lastLoginAt)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="secondary" size="sm" onClick={() => setEditUser(user)}>
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => setResetUser(user)}>
                        Reset password
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create admin user</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Username</Label><Input value={username} onChange={(e) => setUsername(e.target.value)} /></div>
            <div className="space-y-2"><Label>Password</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            <div className="space-y-2"><Label>Display name</Label><Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={() => void onCreate()} loading={createMutation.isPending}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editUser)} onOpenChange={(open) => !open && setEditUser(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editUser?.isActive ? 'Deactivate' : 'Activate'} user?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted">{editUser?.username}</p>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setEditUser(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => editUser && void onToggleActive(editUser)} loading={updateMutation.isPending}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(resetUser)} onOpenChange={(open) => !open && setResetUser(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Reset password</DialogTitle></DialogHeader>
          <div className="space-y-2">
            <Label>New password for {resetUser?.username}</Label>
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setResetUser(null)}>Cancel</Button>
            <Button onClick={() => void onResetPassword()} loading={resetMutation.isPending}>Reset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
