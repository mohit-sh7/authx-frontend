import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Copy, Check, RotateCw, Plus, X, Sparkles, KeyRound, Mail, Fingerprint } from 'lucide-react';
import { Chrome, Github } from 'lucide-react-0.487.0';
import { apiRequest, type ProjectPublicConfig, type ProjectSummary } from '../lib/api';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Switch } from '../components/ui/switch';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

type ProjectWithConfig = ProjectSummary & { config?: ProjectPublicConfig };

export function ProjectSettingsPage({ params }: { params: { id: string } }) {
  const { navigate } = useRouter();
  const [project, setProject] = useState<ProjectWithConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [projectName, setProjectName] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [origins, setOrigins] = useState<string[]>([]);
  const [newOrigin, setNewOrigin] = useState('');
  const [showSecretKey, setShowSecretKey] = useState(false);
  const [rotatedSecretKey, setRotatedSecretKey] = useState<string | null>(null);

  // Branding & Provider Config state
  const [layout, setLayout] = useState<'card' | 'split' | 'minimal'>('card');
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('dark');
  const [primaryColor, setPrimaryColor] = useState('#6366f1');
  const [passwordEnabled, setPasswordEnabled] = useState(true);
  const [magicLinkEnabled, setMagicLinkEnabled] = useState(true);
  const [passkeysEnabled, setPasskeysEnabled] = useState(true);
  const [githubEnabled, setGithubEnabled] = useState(false);
  const [githubClientId, setGithubClientId] = useState('');
  const [githubClientSecret, setGithubClientSecret] = useState('');
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [googleClientId, setGoogleClientId] = useState('');
  const [googleClientSecret, setGoogleClientSecret] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest<{ projects: ProjectWithConfig[] }>('/v1/projects')
      .then((res) => {
        if (!active) return;
        const found = res.projects.find((p) => p.id === params.id) ?? null;
        setProject(found);
        if (found) {
          setProjectName(found.name);
          setOrigins(Array.isArray(found.allowedOrigins) ? found.allowedOrigins : []);
          const cfg = found.config;
          if (cfg) {
            setLayout(cfg.ui.layout);
            setTheme(cfg.ui.theme);
            setPrimaryColor(cfg.ui.primaryColor);
            setPasswordEnabled(cfg.providers.password);
            setMagicLinkEnabled(cfg.providers.magicLink);
            setPasskeysEnabled(cfg.providers.passkeys);
            setGithubEnabled(cfg.providers.github.enabled);
            setGithubClientId(cfg.providers.github.clientId ?? '');
            setGoogleEnabled(cfg.providers.google.enabled);
            setGoogleClientId(cfg.providers.google.clientId ?? '');
          }
        }
      })
      .catch(() => {
        if (active) toast.error('Failed to load project settings');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [params.id]);

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto">
        <p className="text-neutral-500">Loading project settings...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-6 md:p-8">
        <p className="text-neutral-500">Project not found</p>
      </div>
    );
  }

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    toast.success('Key copied to clipboard');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSaveBranding = async () => {
    setSaving(true);
    try {
      await apiRequest(`/v1/projects/${project.id}/config`, {
        method: 'PATCH',
        body: JSON.stringify({
          authConfig: {
            providers: {
              password: passwordEnabled,
              magicLink: magicLinkEnabled,
              passkeys: passkeysEnabled,
              github: {
                enabled: githubEnabled,
                ...(githubClientId.trim() ? { clientId: githubClientId.trim() } : {}),
                ...(githubClientSecret.trim() ? { clientSecret: githubClientSecret.trim() } : {}),
              },
              google: {
                enabled: googleEnabled,
                ...(googleClientId.trim() ? { clientId: googleClientId.trim() } : {}),
                ...(googleClientSecret.trim() ? { clientSecret: googleClientSecret.trim() } : {}),
              },
            },
          },
          uiConfig: {
            layout,
            theme,
            primaryColor,
          },
        }),
      });
      setGithubClientSecret('');
      setGoogleClientSecret('');
      toast.success('Providers & UI configuration saved');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save configuration');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveGeneral = async () => {
    if (!projectName.trim()) return;
    try {
      await apiRequest(`/v1/projects/${project.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: projectName.trim() }),
      });
      setProject({ ...project, name: projectName.trim() });
      toast.success('Project updated');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update project');
    }
  };

  const saveOrigins = async (nextOrigins: string[]) => {
    try {
      await apiRequest(`/v1/projects/${project.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ allowedOrigins: nextOrigins }),
      });
      setOrigins(nextOrigins);
      toast.success('Allowed origins updated');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update origins');
    }
  };

  const handleAddOrigin = () => {
    const trimmed = newOrigin.trim();
    if (trimmed && !origins.includes(trimmed)) {
      void saveOrigins([...origins, trimmed]);
      setNewOrigin('');
    }
  };

  const handleRemoveOrigin = (origin: string) => {
    void saveOrigins(origins.filter((o) => o !== origin));
  };

  const handleRotateSecretKey = async () => {
    try {
      const res = await apiRequest<{ secret: string }>(
        `/v1/projects/${project.id}/rotate-secret`,
        { method: 'POST' }
      );
      setRotatedSecretKey(res.secret);
      toast.success('Secret key rotated successfully');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to rotate secret key');
    }
  };

  const handleDeleteProject = async () => {
    try {
      await apiRequest(`/v1/projects/${project.id}`, { method: 'DELETE' });
      toast.success('Project deleted');
      navigate('/projects');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete project');
    }
  };

  const secretKeyPlaceholder = `sk_live_••••••••••••••••••••••••`;
  const previewDark = theme === 'dark';

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mb-8">
          <Link to="/projects" className="inline-flex items-center gap-2 text-neutral-600 hover:text-neutral-900 mb-4 transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Projects
          </Link>
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg"
              style={{ backgroundColor: primaryColor }}
            >
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-semibold">{project.name}</h1>
              <p className="text-neutral-500 mt-1">Project Settings & Configuration</p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="branding" className="space-y-6">
          <TabsList className="bg-neutral-100 dark:bg-neutral-800/50 p-1 border border-neutral-200 dark:border-neutral-700/50">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="branding">Branding & UI</TabsTrigger>
            <TabsTrigger value="keys">API Keys</TabsTrigger>
            <TabsTrigger value="origins">Allowed Origins</TabsTrigger>
            <TabsTrigger value="danger">Danger Zone</TabsTrigger>
          </TabsList>

          <TabsContent value="branding">
            <Card className="p-6 overflow-hidden relative">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Login UI & Provider Configuration</h3>
                    <p className="text-sm text-neutral-500">
                      Choose which auth providers are enabled and how the login UI renders on your site.
                    </p>
                  </div>

                  <div className="space-y-5">
                    <div className="space-y-2">
                      <Label>Layout Template</Label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['card', 'split', 'minimal'] as const).map((t) => (
                          <Button
                            key={t}
                            type="button"
                            variant={layout === t ? 'default' : 'outline'}
                            onClick={() => setLayout(t)}
                            className="capitalize"
                          >
                            {t}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Theme Mode</Label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['light', 'dark', 'system'] as const).map((m) => (
                          <Button
                            key={m}
                            type="button"
                            variant={theme === m ? 'default' : 'outline'}
                            onClick={() => setTheme(m)}
                            className="capitalize"
                          >
                            {m}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Brand Primary Color</Label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={primaryColor}
                          onChange={(e) => setPrimaryColor(e.target.value)}
                          className="w-10 h-10 rounded-lg border border-black/10 cursor-pointer bg-transparent"
                        />
                        <Input
                          value={primaryColor}
                          onChange={(e) => setPrimaryColor(e.target.value)}
                          className="font-mono uppercase"
                        />
                      </div>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
                      <h4 className="text-sm font-semibold uppercase tracking-wider text-neutral-400">
                        Auth Providers
                      </h4>

                      <div className="flex items-center justify-between p-3 rounded-xl border border-neutral-200 dark:border-neutral-800">
                        <div className="flex items-center gap-3">
                          <KeyRound className="w-5 h-5" />
                          <span className="font-medium">Email & Password</span>
                        </div>
                        <Switch checked={passwordEnabled} onCheckedChange={setPasswordEnabled} />
                      </div>

                      <div className="flex items-center justify-between p-3 rounded-xl border border-neutral-200 dark:border-neutral-800">
                        <div className="flex items-center gap-3">
                          <Mail className="w-5 h-5" />
                          <span className="font-medium">Magic Link</span>
                        </div>
                        <Switch checked={magicLinkEnabled} onCheckedChange={setMagicLinkEnabled} />
                      </div>

                      <div className="flex items-center justify-between p-3 rounded-xl border border-neutral-200 dark:border-neutral-800">
                        <div className="flex items-center gap-3">
                          <Fingerprint className="w-5 h-5" />
                          <span className="font-medium">Passkeys (WebAuthn)</span>
                        </div>
                        <Switch checked={passkeysEnabled} onCheckedChange={setPasskeysEnabled} />
                      </div>

                      <div className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Github className="w-5 h-5" />
                            <span className="font-medium">GitHub OAuth</span>
                          </div>
                          <Switch checked={githubEnabled} onCheckedChange={setGithubEnabled} />
                        </div>
                        {githubEnabled && (
                          <div className="grid grid-cols-2 gap-2 pt-2">
                            <Input
                              placeholder="GitHub Client ID"
                              value={githubClientId}
                              onChange={(e) => setGithubClientId(e.target.value)}
                            />
                            <Input
                              type="password"
                              placeholder="Client Secret (optional)"
                              value={githubClientSecret}
                              onChange={(e) => setGithubClientSecret(e.target.value)}
                            />
                          </div>
                        )}
                      </div>

                      <div className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Chrome className="w-5 h-5 text-blue-500" />
                            <span className="font-medium">Google OAuth</span>
                          </div>
                          <Switch checked={googleEnabled} onCheckedChange={setGoogleEnabled} />
                        </div>
                        {googleEnabled && (
                          <div className="grid grid-cols-2 gap-2 pt-2">
                            <Input
                              placeholder="Google Client ID"
                              value={googleClientId}
                              onChange={(e) => setGoogleClientId(e.target.value)}
                            />
                            <Input
                              type="password"
                              placeholder="Client Secret (optional)"
                              value={googleClientSecret}
                              onChange={(e) => setGoogleClientSecret(e.target.value)}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={handleSaveBranding}
                    disabled={saving}
                    className="w-full lg:w-auto text-white"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {saving ? 'Saving...' : 'Save Branding & Providers'}
                  </Button>
                </div>

                {/* Live Preview */}
                <div className="bg-neutral-50 dark:bg-neutral-900/50 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800 relative">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                    <span className="ml-2 text-xs text-neutral-400 font-mono">
                      GET /v1/projects/{project.id.slice(0, 8)}.../config
                    </span>
                  </div>
                  <div
                    className={`rounded-xl shadow-2xl overflow-hidden border p-6 min-h-[380px] flex items-center justify-center ${
                      previewDark ? 'bg-neutral-950 text-white border-neutral-800' : 'bg-white text-neutral-900 border-neutral-200'
                    }`}
                  >
                    <div
                      className={`w-full max-w-xs p-6 rounded-xl border ${
                        layout === 'minimal'
                          ? 'border-transparent shadow-none'
                          : previewDark
                            ? 'bg-neutral-900 border-neutral-800 shadow-xl'
                            : 'bg-white border-neutral-200 shadow-xl'
                      }`}
                    >
                      <div className="text-center space-y-4">
                        <div
                          className="w-10 h-10 rounded-lg mx-auto flex items-center justify-center text-white"
                          style={{ backgroundColor: primaryColor }}
                        >
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <h4 className="font-bold">Sign in to {project.name}</h4>

                        {(githubEnabled || googleEnabled) && (
                          <div className="space-y-2">
                            {googleEnabled && (
                              <div className={`h-9 rounded-md border flex items-center justify-center gap-2 text-xs font-medium ${previewDark ? 'border-neutral-700 bg-neutral-800' : 'border-neutral-200 bg-neutral-50'}`}>
                                <Chrome className="w-3.5 h-3.5 text-blue-500" /> Continue with Google
                              </div>
                            )}
                            {githubEnabled && (
                              <div className={`h-9 rounded-md border flex items-center justify-center gap-2 text-xs font-medium ${previewDark ? 'border-neutral-700 bg-neutral-800' : 'border-neutral-200 bg-neutral-50'}`}>
                                <Github className="w-3.5 h-3.5" /> Continue with GitHub
                              </div>
                            )}
                          </div>
                        )}

                        {passwordEnabled && (
                          <div className="space-y-2">
                            <div className={`h-9 rounded-md px-3 flex items-center text-xs ${previewDark ? 'bg-neutral-800 text-neutral-400' : 'bg-neutral-100 text-neutral-500'}`}>
                              email@example.com
                            </div>
                            <div className={`h-9 rounded-md px-3 flex items-center text-xs ${previewDark ? 'bg-neutral-800 text-neutral-400' : 'bg-neutral-100 text-neutral-500'}`}>
                              ••••••••
                            </div>
                            <div
                              className="h-9 rounded-md flex items-center justify-center text-xs font-semibold text-white"
                              style={{ backgroundColor: primaryColor }}
                            >
                              Sign in
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap justify-center gap-2 pt-1">
                          {magicLinkEnabled && (
                            <span className="text-[11px] opacity-75">Magic Link</span>
                          )}
                          {passkeysEnabled && (
                            <span className="text-[11px] opacity-75">• Passkey</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 text-center">
                    <p className="text-xs text-neutral-400">
                      Live preview ({layout} · {theme})
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="general">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4">Project Information</h3>
              <div className="space-y-4 max-w-md">
                <div>
                  <Label htmlFor="project-name">Project Name</Label>
                  <Input
                    id="project-name"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="project-env">Environment</Label>
                  <Input
                    id="project-env"
                    value={project.environment}
                    disabled
                    className="mt-2"
                  />
                  <p className="text-xs text-neutral-500 mt-1">
                    Environment cannot be changed after creation
                  </p>
                </div>
                <div>
                  <Label>Project ID</Label>
                  <code className="block text-sm bg-neutral-50 dark:bg-neutral-900 px-3 py-2 rounded border mt-2">
                    {project.id}
                  </code>
                </div>
                <Button onClick={handleSaveGeneral} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                  Save Changes
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="keys">
            <div className="space-y-6">
              <Card className="p-6">
                <h3 className="font-semibold text-lg mb-4">Public Key</h3>
                <p className="text-sm text-neutral-500 mb-4">
                  Use this key in your client-side application (`x-project-key`). It's safe to expose publicly.
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-sm bg-neutral-50 dark:bg-neutral-900 px-3 py-2 rounded border break-all">
                    {project.publicKey}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopyKey(project.publicKey)}
                  >
                    {copiedKey === project.publicKey ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-2">Secret Key</h3>
                    <p className="text-sm text-neutral-500">
                      Keep this key secure! Never expose it in client-side code.
                    </p>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <RotateCw className="w-4 h-4 mr-2" />
                        Rotate Key
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Rotate Secret Key</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will generate a new secret key and revoke the previous secret key.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleRotateSecretKey}>
                          Rotate Key
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-sm bg-neutral-50 dark:bg-neutral-900 px-3 py-2 rounded border">
                    {showSecretKey ? secretKeyPlaceholder : secretKeyPlaceholder}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSecretKey(!showSecretKey)}
                  >
                    {showSecretKey ? 'Hide' : 'Show'}
                  </Button>
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="origins">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4">Allowed Origins (CORS)</h3>
              <p className="text-sm text-neutral-500 mb-6">
                Configure which origins are allowed to make requests to the API.
              </p>

              <div className="space-y-4 mb-6">
                {origins.map((origin, index) => (
                  <motion.div
                    key={origin}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="flex items-center gap-2 p-3 border rounded-lg"
                  >
                    <code className="flex-1 text-sm">{origin}</code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveOrigin(origin)}
                    >
                      <X className="w-4 h-4 text-red-600" />
                    </Button>
                  </motion.div>
                ))}
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder="https://example.com"
                  value={newOrigin}
                  onChange={(e) => setNewOrigin(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAddOrigin();
                    }
                  }}
                />
                <Button onClick={handleAddOrigin} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Origin
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="danger">
            <Card className="p-6 border-red-200">
              <h3 className="font-semibold text-lg mb-2 text-red-600">Danger Zone</h3>
              <p className="text-sm text-neutral-500 mb-6">
                Irreversible and destructive actions
              </p>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg">
                  <div>
                    <h4 className="font-medium">Delete Project</h4>
                    <p className="text-sm text-neutral-500 mt-1">
                      Once deleted, all data will be permanently removed.
                    </p>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" className="text-red-600 hover:text-red-700 border-red-200">
                        Delete Project
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Project</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the project
                          and all associated data.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteProject} className="bg-red-600 hover:bg-red-700">
                          Delete Project
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>

      <Dialog open={!!rotatedSecretKey} onOpenChange={() => setRotatedSecretKey(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Secret Key Generated</DialogTitle>
            <DialogDescription>
              Save this key now. You won't be able to see it again.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label>New Secret Key</Label>
              <div className="flex items-center gap-2 mt-2">
                <code className="flex-1 text-xs bg-neutral-50 dark:bg-neutral-900 px-3 py-2 rounded border break-all">
                  {rotatedSecretKey}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => rotatedSecretKey && handleCopyKey(rotatedSecretKey)}
                >
                  {copiedKey === rotatedSecretKey ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
