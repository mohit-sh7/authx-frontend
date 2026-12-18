import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Search, MoreVertical, Shield, ShieldOff } from 'lucide-react';
import { apiRequest, ProjectSummary } from '../lib/api';
import { EmptyWorkspaceState } from '../components/EmptyWorkspaceState';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { Link } from '../lib/router';
import { toast } from 'sonner';

interface DashboardUser {
  id: string;
  projectId: string;
  email: string | null;
  createdAt: string;
  deletedAt: string | null;
  organizations?: Array<{ id: string; name: string; role: string }>;
}

export function UsersPage() {
  const [users, setUsers] = useState<DashboardUser[]>([]);
  const [hasProjects, setHasProjects] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [projRes, usersRes] = await Promise.all([
          apiRequest<{ projects: ProjectSummary[] }>('/v1/projects'),
          apiRequest<{ users: DashboardUser[] }>('/v1/users'),
        ]);
        if (!cancelled) {
          setHasProjects((projRes.projects || []).length > 0);
          setUsers(usersRes.users || []);
        }
      } catch {
        if (!cancelled) {
          setHasProjects(false);
          setUsers([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const filteredUsers = users.filter((user) =>
    (user.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDisableUser = async (userId: string) => {
    try {
      await apiRequest(`/v1/users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify({ disabled: true }),
      });
      setUsers(users.map(u => u.id === userId ? { ...u, deletedAt: new Date().toISOString() } : u));
      toast.success('User disabled successfully');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to disable user');
    }
  };

  const handleEnableUser = async (userId: string) => {
    try {
      await apiRequest(`/v1/users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify({ disabled: false }),
      });
      setUsers(users.map(u => u.id === userId ? { ...u, deletedAt: null } : u));
      toast.success('User enabled successfully');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to enable user');
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mb-8">
          <h1 className="text-3xl font-semibold mb-2">Users</h1>
          <p className="text-neutral-500">Manage user accounts and permissions</p>
        </div>

        {!loading && hasProjects === false ? (
          <EmptyWorkspaceState kind="project" />
        ) : (
        <Card className="p-6">
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <Input
                placeholder="Search users by email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Organizations</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>MFA</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user, index) => {
                  const status = user.deletedAt ? 'disabled' : 'active';
                  return (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="group"
                  >
                    <TableCell>
                      <Link
                        to={`/users/${user.id}`}
                        className="font-medium hover:text-indigo-600 transition-colors"
                      >
                        {user.email || 'Pending user'}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {user.organizations && user.organizations.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {user.organizations.map((org) => (
                            <Badge key={org.id} variant="outline" className="text-xs">
                              {org.name} ({org.role})
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-neutral-400">None</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={status === 'active' ? 'default' : 'secondary'}
                        className={
                          status === 'active'
                            ? 'bg-green-100 text-green-700 hover:bg-green-100'
                            : 'bg-red-100 text-red-700 hover:bg-red-100'
                        }
                      >
                        {status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-neutral-400">
                        <ShieldOff className="w-4 h-4" />
                        <span className="text-sm">Disabled</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-neutral-600">
                      {user.createdAt ? new Date(user.createdAt).toLocaleString() : 'Never'}
                    </TableCell>
                    <TableCell className="text-sm text-neutral-600">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link to={`/users/${user.id}`}>View Details</Link>
                          </DropdownMenuItem>
                          {status === 'active' ? (
                            <DropdownMenuItem onClick={() => handleDisableUser(user.id)}>
                              Disable User
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => handleEnableUser(user.id)}>
                              Enable User
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </motion.tr>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-12 text-neutral-500">
              {users.length === 0 ? 'No users have signed up in your projects yet.' : 'No users found matching your search.'}
            </div>
          )}
        </Card>
        )}
      </motion.div>
    </div>
  );
}
