import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Copy, Trash2, Check } from 'lucide-react';
import { apiRequest, ProjectSummary } from '../lib/api';
import { EmptyWorkspaceState } from '../components/EmptyWorkspaceState';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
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

const availableScopes = [
  { id: 'users:read', label: 'Read Users' },
  { id: 'users:write', label: 'Write Users' },
  { id: 'sessions:read', label: 'Read Sessions' },
  { id: 'sessions:revoke', label: 'Revoke Sessions' },
  { id: 'audit:read', label: 'Read Audit Logs' },
];

interface ApiKeyRecord {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  createdAt: string;
  lastUsedAt: string | null;
}

export function ApiKeysPage() {
  const [apiKeys, setApiKeys] = useState<ApiKeyRecord[]>([]);
  const [hasProjects, setHasProjects] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedScopes, setSelectedScopes] = useState<string[]>([]);
  const [newKeyValue, setNewKeyValue] = useState<string | null>(null);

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

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    toast.success('Key copied to clipboard');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCreateKey = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;

    const fullKey = `authx_org_live_${Math.random().toString(36).substr(2, 20)}`;
    const newKey = {
      id: `key_${Date.now()}`,
      name,
      prefix: fullKey.substring(0, 20),
      scopes: selectedScopes,
      createdAt: new Date().toISOString(),
      lastUsedAt: null,
    };

    setApiKeys([...apiKeys, newKey]);
    setNewKeyValue(fullKey);
    setSelectedScopes([]);
  };

  const handleCloseCreateDialog = () => {
    setIsCreateOpen(false);
    setNewKeyValue(null);
    setSelectedScopes([]);
  };

  const handleRevokeKey = (keyId: string) => {
    setApiKeys(apiKeys.filter(k => k.id !== keyId));
    toast.success('API key revoked successfully');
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
            <h1 className="text-3xl font-semibold">API Keys</h1>
            <p className="text-neutral-500 mt-2">Manage service tokens for API access</p>
          </div>

          <Dialog open={isCreateOpen} onOpenChange={handleCloseCreateDialog}>
            <DialogTrigger asChild>
              <Button className="bg-indigo-600 hover:bg-indigo-700">
                <Plus className="w-4 h-4 mr-2" />
                Create API Key
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {newKeyValue ? 'API Key Created' : 'Create New API Key'}
                </DialogTitle>
              </DialogHeader>

              {newKeyValue ? (
                <div className="space-y-4 mt-4">
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800 font-medium mb-2">
                      ⚠️ Save this key now!
                    </p>
                    <p className="text-xs text-yellow-700">
                      You won't be able to see it again after closing this dialog.
                    </p>
                  </div>
                  
                  <div>
                    <Label>API Key</Label>
                    <div className="flex items-center gap-2 mt-2">
                      <code className="flex-1 text-xs bg-neutral-50 px-3 py-2 rounded border break-all">
                        {newKeyValue}
                      </code>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopyKey(newKeyValue)}
                      >
                        {copiedKey === newKeyValue ? (
                          <Check className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button onClick={handleCloseCreateDialog}>
                      Done
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCreateKey} className="space-y-4 mt-4">
                  <div>
                    <Label htmlFor="name">Key Name</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="CI/CD Pipeline"
                      required
                      className="mt-2"
                    />
                  </div>
                  
                  <div>
                    <Label className="mb-3 block">Scopes</Label>
                    <div className="space-y-3 border rounded-lg p-4">
                      {availableScopes.map((scope) => (
                        <div key={scope.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={scope.id}
                            checked={selectedScopes.includes(scope.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedScopes([...selectedScopes, scope.id]);
                              } else {
                                setSelectedScopes(selectedScopes.filter(s => s !== scope.id));
                              }
                            }}
                          />
                          <label
                            htmlFor={scope.id}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                          >
                            {scope.label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <Button type="button" variant="outline" onClick={handleCloseCreateDialog}>
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-700"
                      disabled={selectedScopes.length === 0}
                    >
                      Create Key
                    </Button>
                  </div>
                </form>
              )}
            </DialogContent>
          </Dialog>
        </div>

        {!loading && hasProjects === false ? (
          <EmptyWorkspaceState kind="project" />
        ) : (
        <div className="space-y-4">
          {apiKeys.map((key, index) => (
            <motion.div
              key={key.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="font-semibold text-lg">{key.name}</h3>
                      <code className="text-xs bg-neutral-100 px-2 py-1 rounded">
                        {key.prefix}...
                      </code>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {key.scopes.map((scope) => (
                        <Badge key={scope} variant="secondary">
                          {scope}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex items-center gap-6 text-sm text-neutral-500">
                      <span>Created {new Date(key.createdAt).toLocaleDateString()}</span>
                      <span>
                        Last used:{' '}
                        {key.lastUsedAt
                          ? new Date(key.lastUsedAt).toLocaleDateString()
                          : 'Never'}
                      </span>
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
                        <AlertDialogTitle>Revoke API Key</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to revoke this API key? Applications using this key
                          will immediately lose access.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleRevokeKey(key.id)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Revoke Key
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </Card>
            </motion.div>
          ))}

          {!loading && apiKeys.length === 0 && (
            <Card className="p-12">
              <div className="text-center">
                <p className="text-neutral-500 mb-4">No API keys created yet</p>
                <Button onClick={() => setIsCreateOpen(true)} variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First API Key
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
