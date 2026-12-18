import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Trash2, Play, CheckCircle, XCircle } from 'lucide-react';
import { apiRequest, ProjectSummary } from '../lib/api';
import { EmptyWorkspaceState } from '../components/EmptyWorkspaceState';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Switch } from '../components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Checkbox } from '../components/ui/checkbox';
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

const availableEvents = [
  'user.created',
  'user.updated',
  'user.deleted',
  'user.login',
  'session.created',
  'session.revoked',
  'mfa.enabled',
  'mfa.disabled',
];

interface WebhookRecord {
  id: string;
  url: string;
  events: string[];
  enabled: boolean;
  createdAt: string;
}

export function WebhooksPage() {
  const [webhooks, setWebhooks] = useState<WebhookRecord[]>([]);
  const [hasProjects, setHasProjects] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [testingWebhook, setTestingWebhook] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const projRes = await apiRequest<{ projects: ProjectSummary[] }>('/v1/projects');
        if (!cancelled) {
          setHasProjects((projRes.projects || []).length > 0);
        }
      } catch {
        if (!cancelled) setHasProjects(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const handleCreateWebhook = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const url = formData.get('url') as string;

    const newWebhook = {
      id: `wh_${Date.now()}`,
      url,
      events: selectedEvents,
      enabled: true,
      createdAt: new Date().toISOString(),
    };

    setWebhooks([...webhooks, newWebhook]);
    setIsCreateOpen(false);
    setSelectedEvents([]);
    toast.success('Webhook created successfully');
  };

  const handleToggleWebhook = (webhookId: string) => {
    setWebhooks(webhooks.map(wh => 
      wh.id === webhookId ? { ...wh, enabled: !wh.enabled } : wh
    ));
    toast.success('Webhook status updated');
  };

  const handleDeleteWebhook = (webhookId: string) => {
    setWebhooks(webhooks.filter(wh => wh.id !== webhookId));
    toast.success('Webhook deleted successfully');
  };

  const handleTestWebhook = async (webhookId: string) => {
    setTestingWebhook(webhookId);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setTestingWebhook(null);
    toast.success('Test event sent successfully', {
      description: 'Status: 200 OK • Latency: 145ms',
    });
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold">Webhooks</h1>
            <p className="text-neutral-500 mt-2">Configure webhook endpoints for real-time events</p>
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-indigo-600 hover:bg-indigo-700">
                <Plus className="w-4 h-4 mr-2" />
                New Webhook
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Webhook</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateWebhook} className="space-y-4 mt-4">
                <div>
                  <Label htmlFor="url">Endpoint URL</Label>
                  <Input
                    id="url"
                    name="url"
                    type="url"
                    placeholder="https://example.com/webhooks/authx"
                    required
                    className="mt-2"
                  />
                </div>
                
                <div>
                  <Label className="mb-3 block">Events to Subscribe</Label>
                  <div className="space-y-3 border rounded-lg p-4 max-h-60 overflow-y-auto">
                    {availableEvents.map((event) => (
                      <div key={event} className="flex items-center space-x-2">
                        <Checkbox
                          id={event}
                          checked={selectedEvents.includes(event)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedEvents([...selectedEvents, event]);
                            } else {
                              setSelectedEvents(selectedEvents.filter(e => e !== event));
                            }
                          }}
                        />
                        <label
                          htmlFor={event}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                        >
                          {event}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsCreateOpen(false);
                      setSelectedEvents([]);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700"
                    disabled={selectedEvents.length === 0}
                  >
                    Create Webhook
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {!loading && hasProjects === false ? (
          <EmptyWorkspaceState kind="project" />
        ) : (
        <div className="space-y-4">
          {webhooks.map((webhook, index) => (
            <motion.div
              key={webhook.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">{webhook.url}</h3>
                      {webhook.enabled ? (
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Enabled
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          <XCircle className="w-3 h-3 mr-1" />
                          Disabled
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      {webhook.events.map((event) => (
                        <Badge key={event} variant="outline" className="font-mono text-xs">
                          {event}
                        </Badge>
                      ))}
                    </div>

                    <p className="text-sm text-neutral-500">
                      Created {new Date(webhook.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTestWebhook(webhook.id)}
                      disabled={!webhook.enabled || testingWebhook === webhook.id}
                    >
                      <Play className="w-4 h-4 mr-1" />
                      {testingWebhook === webhook.id ? 'Testing...' : 'Test'}
                    </Button>

                    <div className="flex items-center gap-2">
                      <Switch
                        checked={webhook.enabled}
                        onCheckedChange={() => handleToggleWebhook(webhook.id)}
                      />
                    </div>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Webhook</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete this webhook? This action cannot be
                            undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteWebhook(webhook.id)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}

          {!loading && webhooks.length === 0 && (
            <Card className="p-12">
              <div className="text-center">
                <p className="text-neutral-500 mb-4">No webhooks configured yet</p>
                <Button
                  onClick={() => setIsCreateOpen(true)}
                  variant="outline"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Webhook
                </Button>
              </div>
            </Card>
          )}
        </div>
        )}
      </motion.div>
    </div>
  );
}
