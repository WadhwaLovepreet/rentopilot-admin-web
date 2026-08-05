import { Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppEmptyState, AppSearchBar, AppTopProgressBar } from '@/components/app';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useUsersSearchQuery } from '@/features/users/services/usersQueries';
import { useDebouncedValue } from '@/shared/loading/useDebouncedValue';

export const UsersListScreen = () => {
  const [search, setSearch] = useState('');
  const debounced = useDebouncedValue(search, 300);
  const query = useUsersSearchQuery(debounced, debounced.trim().length >= 2);

  return (
    <div className="space-y-6">
      <AppTopProgressBar visible={query.isFetching} />
      <div>
        <h1 className="text-2xl font-bold">Mobile users</h1>
        <p className="mt-1 text-sm text-muted">Search landlords by phone, name, email, or user ID</p>
      </div>
      <AppSearchBar value={search} onChange={setSearch} placeholder="Search users (min 2 characters)" loading={query.isFetching} />

      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        {debounced.trim().length < 2 ? (
          <AppEmptyState icon={Users} title="Search for a user" description="Enter at least 2 characters to search." />
        ) : query.isPending ? (
          <div className="p-4"><Skeleton className="h-14 w-full" /></div>
        ) : (query.data ?? []).length === 0 ? (
          <AppEmptyState icon={Users} title="No users found" description="Try a different search term." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Businesses</TableHead>
                <TableHead>Sessions</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(query.data ?? []).map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <Link to={`/users/${user.id}`} className="font-medium hover:text-primary">
                      {user.fullName ?? user.phoneNumber}
                    </Link>
                    <p className="text-xs text-muted">{user.phoneNumber}</p>
                  </TableCell>
                  <TableCell>{user.businesses.map((b) => b.name).join(', ') || '—'}</TableCell>
                  <TableCell>{user.sessionCount}</TableCell>
                  <TableCell>{user.isActive ? 'Active' : 'Inactive'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};
