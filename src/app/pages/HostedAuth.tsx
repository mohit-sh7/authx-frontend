import { useEffect, useState, type FormEvent } from 'react';
import { Sparkles, Mail, KeyRound, Fingerprint, CircleAlert, Check } from 'lucide-react';
import { Chrome, Github } from 'lucide-react-0.487.0';
import { API_BASE, type ProjectPublicConfig } from '../lib/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

export function HostedAuthPage({ projectId }: { projectId: string }) {
  const params = new URLSearchParams(window.location.search);
  const initialKey = params.get('projectKey') || '';
  const redirectUri = params.get('redirectUri') || '';
  const oauthToken = params.get('accessToken') || '';

  const [projectKey, setProjectKey] = useState(initialKey);
  const [config, setConfig] = useState<ProjectPublicConfig | null>(null);
  const [loading, setLoading] = useState(Boolean(initialKey));
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState(
    oauthToken ? 'Signed in successfully via OAuth!' : ''
  );

  const [mode, setMode] = useState<'login' | 'register' | 'magic'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function loadConfig(key: string) {
    if (!key.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/v1/projects/${projectId}/config`, {
        headers: { 'x-project-key': key.trim() },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to load project config');
      }
      setConfig(data);
    } catch (err: any) {
      setError(err?.message || 'Unable to load project config');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialKey) {
      void loadConfig(initialKey);
    }
  }, [projectId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!projectKey.trim()) return;
    setError('');
    setStatusMsg('');

    try {
      if (mode === 'magic') {
        const res = await fetch(`${API_BASE}/v1/auth/magic-link/request`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-project-key': projectKey.trim(),
          },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Failed to send magic link');
        setStatusMsg('Magic login link sent! Check your email or backend dev console.');
        return;
      }

      const path = mode === 'login' ? '/v1/auth/login' : '/v1/auth/register';
      const body =
        mode === 'login'
          ? { identifier: email, credential: password }
          : { email, password };

      const res = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'x-project-key': projectKey.trim(),
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Authentication failed');

      if (mode === 'register') {
        setStatusMsg('Account created! You can now sign in.');
        setMode('login');
      } else {
        setStatusMsg('Signed in successfully!');
        if (redirectUri && data?.accessToken) {
          const target = new URL(redirectUri);
          target.searchParams.set('accessToken', data.accessToken);
          window.location.href = target.toString();
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Request failed');
    }
  }

  function startOAuth(provider: 'google' | 'github') {
    const url = new URL(`${API_BASE}/v1/auth/oauth/${provider}`);
    url.searchParams.set('projectId', projectId);
    if (redirectUri) url.searchParams.set('redirectUri', redirectUri);
    window.location.href = url.toString();
  }

  const isDark = config?.ui.theme === 'dark';
  const primaryColor = config?.ui.primaryColor || '#4f46e5';

  return (
    <div
      className={`min-h-dvh flex items-center justify-center p-4 ${
        isDark ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-900'
      }`}
    >
      <div
        className={`w-full max-w-md p-7 rounded-2xl border ${
          config?.ui.layout === 'minimal'
            ? 'border-transparent'
            : isDark
              ? 'bg-neutral-900 border-neutral-800 shadow-2xl'
              : 'bg-white border-neutral-200 shadow-xl'
        }`}
      >
        <div className="text-center mb-6">
          <div
            className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center text-white"
            style={{ backgroundColor: primaryColor }}
          >
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold">
            {config?.ui.appName || config?.name || 'Hosted Sign In'}
          </h1>
          <p className="text-sm opacity-70 mt-1">Project: {projectId}</p>
        </div>

        {!config && (
          <div className="space-y-3 mb-4">
            <Label htmlFor="pk-input">Project Public Key (`x-project-key`)</Label>
            <div className="flex gap-2">
              <Input
                id="pk-input"
                placeholder="pk_live_..."
                value={projectKey}
                onChange={(e) => setProjectKey(e.target.value)}
              />
              <Button
                type="button"
                onClick={() => void loadConfig(projectKey)}
                disabled={loading}
                style={{ backgroundColor: primaryColor }}
                className="text-white"
              >
                {loading ? 'Loading...' : 'Load'}
              </Button>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-sm text-red-500 flex items-center gap-2">
            <CircleAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {statusMsg && (
          <div className="mb-4 p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-sm text-emerald-500 flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {config && (
          <div className="space-y-5">
            {(config.providers.google.enabled || config.providers.github.enabled) && (
              <div className="space-y-2.5">
                {config.providers.google.enabled && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-11"
                    onClick={() => startOAuth('google')}
                  >
                    <Chrome className="w-4 h-4 mr-2 text-blue-500" />
                    Continue with Google
                  </Button>
                )}
                {config.providers.github.enabled && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-11"
                    onClick={() => startOAuth('github')}
                  >
                    <Github className="w-4 h-4 mr-2" />
                    Continue with GitHub
                  </Button>
                )}
              </div>
            )}

            {(config.providers.password || config.providers.magicLink) && (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="hosted-email">Email</Label>
                  <Input
                    id="hosted-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                {mode !== 'magic' && config.providers.password && (
                  <div className="space-y-1.5">
                    <Label htmlFor="hosted-password">Password</Label>
                    <Input
                      id="hosted-password"
                      type="password"
                      required
                      minLength={8}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full h-11 text-white font-semibold"
                  style={{ backgroundColor: primaryColor }}
                >
                  {mode === 'magic'
                    ? 'Send Magic Link'
                    : mode === 'login'
                      ? 'Sign In'
                      : 'Create Account'}
                </Button>
              </form>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 text-xs opacity-80 pt-1">
              {config.providers.password && mode !== 'login' && (
                <button type="button" onClick={() => setMode('login')} className="underline">
                  <KeyRound className="w-3 h-3 inline mr-1" />
                  Password Sign In
                </button>
              )}
              {config.providers.password && mode !== 'register' && (
                <button type="button" onClick={() => setMode('register')} className="underline">
                  Create Account
                </button>
              )}
              {config.providers.magicLink && mode !== 'magic' && (
                <button type="button" onClick={() => setMode('magic')} className="underline">
                  <Mail className="w-3 h-3 inline mr-1" />
                  Magic Link
                </button>
              )}
              {config.providers.passkeys && (
                <span className="inline-flex items-center">
                  <Fingerprint className="w-3 h-3 mr-1" />
                  Passkeys Enabled
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
