import { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Trash2 } from 'lucide-react';
import { mockSessions } from '../lib/mock-data';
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

export function SessionsPage() {
  const [sessions, setSessions] = useState(mockSessions);

  const handleRevokeSession = (sessionId: string) => {
    setSessions(sessions.filter(s => s.id !== sessionId));
    toast.success('Session revoked successfully');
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
                        <h3 className="font-semibold">{session.device.name}</h3>
                        {session.current && (
                          <Badge className="bg-green-100 text-green-700 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400">
                            Current
                          </Badge>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-neutral-500 dark:text-neutral-400">IP Address:</span>{' '}
                          <span className="font-mono">{session.device.ip}</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 dark:text-neutral-400">User ID:</span>{' '}
                          <span className="font-mono text-xs">{session.userId}</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 dark:text-neutral-400">Created:</span>{' '}
                          <span>{new Date(session.createdAt).toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 dark:text-neutral-400">Last Active:</span>{' '}
                          <span>{new Date(session.lastActive).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {!session.current && (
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
                  )}
                </div>
              </Card>
            </motion.div>
          ))}

          {sessions.length === 0 && (
            <Card className="p-12">
              <div className="text-center text-neutral-500">
                No active sessions found
              </div>
            </Card>
          )}
        </div>
      </motion.div>
    </div>
  );
}