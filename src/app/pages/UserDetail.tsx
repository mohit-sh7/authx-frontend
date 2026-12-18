import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Shield, Activity, Trash2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Link, useRouter } from '../lib/router';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../components/ui/alert-dialog';

interface DetailUser {
  id: string;
  projectId: string;
  email: string | null;
  createdAt: string;
  deletedAt: string | null;
}
interface DetailSession {
  id: string;
  userId: string;
  status: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}
interface DetailAudit {
  id: string;
  userId: string | null;
  event: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export function UserDetailPage({ params }: { params: { id: string } }) {
  const { navigate } = useRouter();
  const [user, setUser] = useState<DetailUser | null>(null);
  const [userSessions, setUserSessions] = useState<DetailSession[]>([]);
  const [userAuditEvents, setUserAuditEvents] = useState<DetailAudit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [uRes, sRes, aRes] = await Promise.all([
          apiRequest<{ users: DetailUser[] }>('/v1/users'),
          apiRequest<{ data: DetailSession[] }>('/v1/sessions'),
          apiRequest<{ events: DetailAudit[] }>('/v1/audit'),
        ]);
        if (!active) return;
        setUser((uRes.users || []).find((u) => u.id === params.id) || null);
        setUserSessions((sRes.data || []).filter((s) => s.userId === params.id));
        setUserAuditEvents((aRes.events || []).filter((e) => e.userId === params.id));
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [params.id]);

  if (loading) {
    return (
      <div className="p-6 md:p-8">
        <p className="text-neutral-500">Loading user...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6 md:p-8">
        <p className="text-neutral-500">User not found</p>
      </div>
    );
  }

  const isDisabled = Boolean(user.deletedAt);
  const displayEmail = user.email || 'Pending user';

  const handleRevokeSession = async (sessionId: string) => {
    try {
      await apiRequest(`/v1/sessions/${sessionId}`, { method: 'DELETE' });
      setUserSessions((prev) => prev.filter((s) => s.id !== sessionId));
      toast.success('Session revoked successfully');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to revoke session');
    }
  };

  const handleToggleUser = async () => {
    try {
      await apiRequest(`/v1/users/${user.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ disabled: !isDisabled }),
      });
      setUser({ ...user, deletedAt: isDisabled ? null : new Date().toISOString() });
      toast.success(isDisabled ? 'User enabled' : 'User disabled');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update user');
    }
  };

  const handleDeleteUser = async () => {
    try {
      await apiRequest(`/v1/users/${user.id}`, { method: 'DELETE' });
      toast.success('User deleted');
      navigate('/users');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete user');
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
          <Link to="/users" className="inline-flex items-center gap-2 text-neutral-600 hover:text-neutral-900 mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Users
          </Link>
          <h1 className="text-3xl font-semibold">User Details</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 lg:col-span-1">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 text-indigo-600 text-2xl font-semibold mb-4 mx-auto">
              {displayEmail[0].toUpperCase()}
            </div>
            <h2 className="text-xl font-semibold text-center mb-2">{displayEmail}</h2>
            <div className="flex justify-center mb-6">
              <Badge
                variant={!isDisabled ? 'default' : 'secondary'}
                className={
                  !isDisabled
                    ? 'bg-green-100 text-green-700 hover:bg-green-100'
                    : 'bg-red-100 text-red-700 hover:bg-red-100'
                }
              >
                {isDisabled ? 'disabled' : 'active'}
              </Badge>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b">
                <span className="text-neutral-500">User ID</span>
                <span className="font-mono text-xs">{user.id}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-neutral-500">Project ID</span>
                <span className="font-mono text-xs">{user.projectId}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-neutral-500">Created</span>
                <span className="text-neutral-600">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</span>
              </div>
            </div>
            <div className="mt-6 space-y-2">
              <Button variant="outline" className="w-full" onClick={handleToggleUser}>
                {isDisabled ? 'Enable User' : 'Disable User'}
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="w-full text-red-600 hover:text-red-700">
                    Delete User
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete User</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete this user? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteUser} className="bg-red-600 hover:bg-red-700">
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </Card>

          <div className="lg:col-span-2">
            <Tabs defaultValue="sessions">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="sessions">Sessions</TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
              </TabsList>

              <TabsContent value="sessions">
                <Card className="p-6">
                  <h3 className="font-semibold mb-4">Active Sessions</h3>
                  <div className="space-y-4">
                    {userSessions.length === 0 ? (
                      <p className="text-sm text-neutral-500">No sessions recorded for this user.</p>
                    ) : (
                    userSessions.map((session) => (
                      <motion.div
                        key={session.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-start justify-between p-4 border rounded-lg"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
                            <Shield className="w-5 h-5 text-indigo-600" />
                          </div>
                          <div>
                            <p className="font-medium">{session.userAgent || 'Browser Session'}</p>
                            <p className="text-sm text-neutral-500 mt-1">IP: {session.ipAddress || 'Unavailable'}</p>
                            <p className="text-xs text-neutral-400 mt-1">
                              Created: {session.createdAt ? new Date(session.createdAt).toLocaleString() : '—'}
                            </p>
                          </div>
                        </div>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Revoke Session</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will log out the user from this device.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleRevokeSession(session.id)}>
                                Revoke
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </motion.div>
                    ))
                    )}
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="activity">
                <Card className="p-6">
                  <h3 className="font-semibold mb-4">Recent Activity</h3>
                  <div className="space-y-4">
                    {userAuditEvents.length === 0 ? (
                      <p className="text-sm text-neutral-500">No audit events recorded for this user.</p>
                    ) : (
                    userAuditEvents.map((event) => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-start gap-3 p-4 border rounded-lg"
                      >
                        <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
                          <Activity className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">
                            {event.event.replace('.', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                          </p>
                          <p className="text-sm text-neutral-500 mt-1">
                            IP: {String(event.metadata?.ip || '—')}
                          </p>
                          <p className="text-xs text-neutral-400 mt-1">
                            {event.createdAt ? new Date(event.createdAt).toLocaleString() : '—'}
                          </p>
                        </div>
                      </motion.div>
                    ))
                    )}
                  </div>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
