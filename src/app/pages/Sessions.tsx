import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Trash2 } from 'lucide-react';
import { apiRequest, ProjectSummary } from '../lib/api';
import { EmptyWorkspaceState } from '../components/EmptyWorkspaceState';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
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
import { toast } from 'sonner';

interface DashboardSession {
  id: string;
  userId: string;
  projectId: string;
  status: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  expiresAt: string;
}

export function SessionsPage() {
  const [sessions, setSessions] = useState<DashboardSession[]>([]);
  const [hasProjects, setHasProjects] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [projRes, sessRes] = await Promise.all([
          apiRequest<{ projects: ProjectSummary[] }>('/v1/projects'),
          apiRequest<{ data: DashboardSession[] }>('/v1/sessions'),
        ]);
        if (!cancelled) {
          setHasProjects((projRes.projects || []).length > 0);
          setSessions(sessRes.data || []);
        }
      } catch {
        if (!cancelled) {
          setHasProjects(false);
          setSessions([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const handleRevokeSession = async (sessionId: string) => {
    try {
      await apiRequest(`/v1/sessions/${sessionId}`, { method: 'DELETE' });
      setSessions(sessions.filter(s => s.id !== sessionId));
      toast.success('Session revoked successfully');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to revoke session');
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
          <h1 className="text-3xl font-semibold mb-2">Active Sessions</h1>
          <p className="text-neutral-500">Monitor and manage user sessions across all projects</p>
        </div>

        {!loading && hasProjects === false ? (
          <EmptyWorkspaceState kind="project" />
        ) : (
        <div className="space-y-4">
          {sessions.map((session, index) => (
            <motion.div
              key={session.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center flex-shrink-0">
                      <Shield className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold truncate">{session.userAgent || 'Browser Session'}</h3>
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400">
                          {session.status || 'active'}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-neutral-500 dark:text-neutral-400">IP Address:</span>{' '}
                          <span className="font-mono">{session.ipAddress || 'Unavailable'}</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 dark:text-neutral-400">User ID:</span>{' '}
                          <span className="font-mono text-xs">{session.userId || 'Unknown'}</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 dark:text-neutral-400">Created:</span>{' '}
                          <span>{session.createdAt ? new Date(session.createdAt).toLocaleString() : '—'}</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 dark:text-neutral-400">Expires:</span>{' '}
                          <span>{session.expiresAt ? new Date(session.expiresAt).toLocaleString() : '—'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="flex-shrink-0">
                        <Trash2 className="w-4 h-4 text-red-600 dark:text-red-500" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Revoke Session</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will log out the user from this device. Are you sure?
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleRevokeSession(session.id)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Revoke Session
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </Card>
            </motion.div>
          ))}

          {!loading && sessions.length === 0 && (
            <Card className="p-12">
              <div className="text-center text-neutral-500">
                No active sessions found
              </div>
            </Card>
          )}
        </div>
        )}
      </motion.div>
    </div>
  );
}