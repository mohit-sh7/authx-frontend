import { motion } from 'motion/react';
import { ArrowLeft, Shield, Smartphone, Activity, Trash2 } from 'lucide-react';
import { mockUsers, mockSessions, mockDevices, mockAuditEvents } from '../lib/mock-data';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Link } from '../lib/router';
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

export function UserDetailPage({ params }: { params: { id: string } }) {
  const user = mockUsers.find(u => u.id === params.id);
  const userSessions = mockSessions.filter(s => s.userId === params.id);
  const userDevices = mockDevices;
  const userAuditEvents = mockAuditEvents.filter(e => e.actor.userId === params.id);

  if (!user) {
    return (
      <div className="p-6 md:p-8">
        <p className="text-neutral-500">User not found</p>
      </div>
    );
  }

  const handleRevokeSession = (sessionId: string) => {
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
          <Link to="/users" className="inline-flex items-center gap-2 text-neutral-600 hover:text-neutral-900 mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Users
          </Link>
          <h1 className="text-3xl font-semibold">User Details</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 lg:col-span-1">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 text-indigo-600 text-2xl font-semibold mb-4 mx-auto">
              {user.email[0].toUpperCase()}
            </div>
            <h2 className="text-xl font-semibold text-center mb-2">{user.email}</h2>
            <div className="flex justify-center mb-6">
              <Badge
                variant={user.status === 'active' ? 'default' : 'secondary'}
                className={
                  user.status === 'active'
                    ? 'bg-green-100 text-green-700 hover:bg-green-100'
                    : 'bg-red-100 text-red-700 hover:bg-red-100'
                }
              >
                {user.status}
              </Badge>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b">
                <span className="text-neutral-500">User ID</span>
                <span className="font-mono text-xs">{user.id}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-neutral-500">MFA Status</span>
                <span className={user.mfaEnabled ? 'text-green-600 font-medium' : 'text-neutral-600'}>
                  {user.mfaEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-neutral-500">Last Login</span>
                <span className="text-neutral-600">{new Date(user.lastLoginAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-neutral-500">Created</span>
                <span className="text-neutral-600">{new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
            <div className="mt-6 space-y-2">
              <Button variant="outline" className="w-full" disabled={user.status === 'disabled'}>
                {user.status === 'active' ? 'Disable User' : 'Enable User'}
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
                    <AlertDialogAction className="bg-red-600 hover:bg-red-700">
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </Card>

          <div className="lg:col-span-2">
            <Tabs defaultValue="sessions">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="sessions">Sessions</TabsTrigger>
                <TabsTrigger value="devices">Devices</TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
              </TabsList>

              <TabsContent value="sessions">
                <Card className="p-6">
                  <h3 className="font-semibold mb-4">Active Sessions</h3>
                  <div className="space-y-4">
                    {userSessions.map((session) => (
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
                            <p className="font-medium">{session.device.name}</p>
                            <p className="text-sm text-neutral-500 mt-1">IP: {session.device.ip}</p>
                            <p className="text-xs text-neutral-400 mt-1">
                              Last active: {new Date(session.lastActive).toLocaleString()}
                            </p>
                            {session.current && (
                              <Badge className="mt-2 bg-green-100 text-green-700 hover:bg-green-100">
                                Current Session
                              </Badge>
                            )}
                          </div>
                        </div>
                        {!session.current && (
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
                        )}
                      </motion.div>
                    ))}
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="devices">
                <Card className="p-6">
                  <h3 className="font-semibold mb-4">Registered Devices</h3>
                  <div className="space-y-4">
                    {userDevices.map((device) => (
                      <motion.div
                        key={device.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-start gap-3 p-4 border rounded-lg"
                      >
                        <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
                          <Smartphone className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{device.name}</p>
                          <p className="text-sm text-neutral-500 mt-1">
                            Fingerprint: {device.fingerprint}
                          </p>
                          <p className="text-xs text-neutral-400 mt-1">
                            Last seen: {new Date(device.lastSeen).toLocaleString()}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="activity">
                <Card className="p-6">
                  <h3 className="font-semibold mb-4">Recent Activity</h3>
                  <div className="space-y-4">
                    {userAuditEvents.map((event) => (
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
                            IP: {event.actor.ip}
                          </p>
                          <p className="text-xs text-neutral-400 mt-1">
                            {new Date(event.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </motion.div>
                    ))}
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
