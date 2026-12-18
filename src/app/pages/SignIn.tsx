import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, CircleAlert, Eye, EyeOff, KeyRound, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { Chrome, Github } from 'lucide-react-0.487.0';
import { ThemeToggle } from '../components/ThemeToggle';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { API_BASE, apiRequest, setAccessToken } from '../lib/api';
import {
  isFirebaseConfigured,
  signInWithFirebaseProvider,
  completeFirebaseRedirect,
} from '../lib/firebase';

function VaultArtwork() {
  return (
    <svg viewBox="0 0 520 425" fill="none" aria-hidden="true" className="h-full w-full">
      <defs>
        <pattern id="vault-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0v32" stroke="var(--vault-line)" strokeOpacity=".19" />
        </pattern>
        <radialGradient id="vault-halo">
          <stop stopColor="var(--vault-panel)" stopOpacity=".9" />
          <stop offset="1" stopColor="var(--vault-panel)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="vault-face" x1="145" y1="102" x2="377" y2="328" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--vault-panel)" /><stop offset="1" stopColor="var(--vault-surface)" />
        </linearGradient>
        <linearGradient id="vault-core" x1="211" y1="152" x2="318" y2="268" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--vault-bg)" /><stop offset="1" stopColor="var(--vault-panel)" />
        </linearGradient>
      </defs>
      <ellipse cx="260" cy="217" rx="259" ry="196" fill="url(#vault-halo)" />
      <path d="M20 0h480v425H20z" fill="url(#vault-grid)" />
      <g transform="rotate(-24 260 214)" stroke="var(--vault-line)">
        <ellipse cx="260" cy="214" rx="230" ry="119" strokeOpacity=".52" />
        <ellipse cx="260" cy="214" rx="218" ry="98" strokeOpacity=".36" strokeDasharray="3 7" />
        <circle cx="31" cy="214" r="4" fill="var(--vault-accent)" stroke="none" />
        <circle cx="476" cy="213" r="4" fill="var(--vault-accent)" stroke="none" />
      </g>
      <g transform="rotate(-15 259 208)">
        <rect x="150" y="117" width="229" height="219" rx="36" fill="var(--vault-bg)" />
        <rect x="148" y="106" width="225" height="217" rx="34" fill="var(--vault-surface)" stroke="var(--vault-line)" />
        <rect x="135" y="89" width="225" height="217" rx="34" fill="url(#vault-face)" stroke="var(--vault-line)" strokeWidth="2" />
        <rect x="147" y="101" width="201" height="193" rx="24" stroke="var(--vault-line)" strokeOpacity=".68" />
        <circle cx="247.5" cy="197.5" r="69" stroke="var(--vault-line)" strokeDasharray="2 5" />
        <circle cx="247.5" cy="197.5" r="59" fill="url(#vault-core)" stroke="var(--vault-line)" />
        <path d="M248 170a17 17 0 0 0-8 32l-4 19a4 4 0 0 0 4 5h16a4 4 0 0 0 4-5l-4-19a17 17 0 0 0-8-32Z" fill="var(--vault-accent)" />
        <path d="M169 136h11m-5-5v10m145 124h11m-5-5v10" stroke="var(--vault-line)" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g strokeLinejoin="round" strokeLinecap="round">
        <rect x="62" y="72" width="54" height="54" rx="12" fill="var(--vault-panel)" stroke="var(--vault-line)" />
        <path d="m82 92-7 7 7 7m14-14 7 7-7 7m-9 5 5-24" stroke="var(--vault-ink)" strokeWidth="1.8" />
        <rect x="385" y="284" width="65" height="65" rx="12" fill="var(--vault-accent)" />
        <path d="m406 316 8 8 15-16" stroke="var(--vault-bg)" strokeWidth="3" />
        <path d="M425 59v22m-11-11h22M103 314v18m-9-9h18" stroke="var(--vault-line)" strokeWidth="2" />
      </g>
    </svg>
  );
}

function BrandPanel() {
  return (
    <aside className="relative isolate flex min-h-32 flex-col justify-between overflow-hidden rounded-xl bg-vault-bg px-5 py-5 text-vault-ink lg:min-h-[660px] lg:p-9">
      <div className="pointer-events-none absolute -right-9 -top-9 -z-10 h-52 w-56 motion-safe:animate-vault-arrival sm:right-0 lg:-right-2 lg:top-[12%] lg:h-[64%] lg:w-full">
        <VaultArtwork />
      </div>
      <div className="flex min-h-11 items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-vault-accent text-vault-bg">
          <svg viewBox="0 0 24 24" width="23" height="23" fill="none" aria-hidden="true">
            <path d="M5 18 11 5h2l6 13M8 13h8m-4 1v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
          </svg>
        </span>
        <span className="font-display text-2xl font-extrabold tracking-tight">AuthX</span>
      </div>
      <div className="hidden motion-safe:animate-console-reveal lg:block">
        <p className="mb-3 flex items-center gap-2 font-mono text-sm text-vault-accent">
          <span className="size-1.5 rounded-full bg-vault-accent" /> Identity console
        </p>
        <p className="font-display text-3xl font-bold tracking-tight xl:text-4xl">Workspace access</p>
        <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-vault-ink">Manage sign-ins, sessions, and access across your apps from one workspace.</p>
      </div>
    </aside>
  );
}

export function SignInPage({ onSignIn }: { onSignIn: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const submitButton = useRef<HTMLButtonElement>(null);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function exchangeFirebaseToken(idToken: string) {
    const res = await apiRequest<{ accessToken: string }>('/v1/platform/auth/firebase', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
      skipAuth: true,
    });
    setAccessToken(res.accessToken);
    onSignIn();
  }

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    const params = new URLSearchParams(window.location.search);
    const oauthErr = params.get('oauthError');
    const prov = params.get('provider') || 'OAuth';
    if (oauthErr) {
      setError(
        oauthErr === 'OAUTH_NOT_CONFIGURED'
          ? `${prov.charAt(0).toUpperCase() + prov.slice(1)} OAuth is not configured on the backend yet (missing client ID / secret).`
          : `OAuth sign-in failed (${oauthErr}).`
      );
      window.history.replaceState({}, '', window.location.pathname);
    }

    if (isFirebaseConfigured()) {
      setLoading(true);
      completeFirebaseRedirect()
        .then((idToken) => (idToken ? exchangeFirebaseToken(idToken) : undefined))
        .catch((err: any) => setError(err?.message || 'Firebase sign-in failed'))
        .finally(() => setLoading(false));
    }
  }, []);

  async function handleOAuthClick(provider: 'google' | 'github') {
    if (!isFirebaseConfigured()) {
      window.location.href = `${API_BASE}/v1/platform/auth/${provider}`;
      return;
    }
    setError('');
    setLoading(true);
    try {
      const idToken = await signInWithFirebaseProvider(provider);
      if (idToken) {
        await exchangeFirebaseToken(idToken);
      }
    } catch (err: any) {
      setError(err?.message || `Failed to sign in with ${provider}`);
      setLoading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint =
        mode === 'login' ? '/v1/platform/auth/login' : '/v1/platform/auth/register';
      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : { name: name.trim() || 'Developer', email: email.trim(), password };

      const res = await apiRequest<{ accessToken: string }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
        skipAuth: true,
      });

      setAccessToken(res.accessToken);
      onSignIn();
    } catch (err: any) {
      setError(
        err?.code === 'INVALID_CREDENTIALS'
          ? 'Invalid email or password.'
          : err?.code === 'EMAIL_ALREADY_EXISTS'
            ? 'An account with this email already exists.'
            : err?.message || 'Authentication failed. Check that the backend is running.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col justify-center bg-background bg-[radial-gradient(ellipse_at_top,var(--signal-soft),transparent_66%)] p-3 sm:p-6">
      <main className="mx-auto grid w-full max-w-6xl gap-3 rounded-2xl border bg-card p-2 shadow-sm sm:p-3 lg:grid-cols-[1fr_1.08fr]">
        <BrandPanel />
        <section aria-labelledby="sign-in-title" className="flex min-w-0 flex-col px-4 pb-6 sm:px-8 lg:px-10">
          <div className="flex justify-end"><ThemeToggle /></div>
          <div className="mx-auto flex w-full max-w-[385px] flex-1 flex-col justify-center py-3 motion-safe:animate-console-reveal sm:py-6">
            <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-signal-soft text-signal"><KeyRound size={22} aria-hidden="true" /></span>
            <h1 ref={heading} tabIndex={-1} id="sign-in-title" className="font-display text-3xl font-extrabold tracking-[-0.04em] focus:outline-none sm:text-[2.5rem]">
              {mode === 'login' ? 'Sign in to AuthX' : 'Create AuthX account'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {mode === 'login' ? 'Sign in to manage your projects, providers, and auth UI.' : 'Register a platform account to create and configure projects.'}
            </p>

            <form onSubmit={submit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <div className="space-y-1.5">
                  <Label htmlFor="platform-name" className="text-sm font-semibold">Name</Label>
                  <Input id="platform-name" type="text" required placeholder="Alex Rivera" value={name}
                    onChange={(event) => { setName(event.target.value); setError(''); }}
                    className="h-12 rounded-xl border-border bg-background focus-visible:ring-signal" />
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="demo-email" className="text-sm font-semibold">Email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <Input id="demo-email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required
                    placeholder="you@company.com" value={email} aria-invalid={!!error} aria-describedby={error ? 'sign-in-error' : undefined}
                    onChange={(event) => { setEmail(event.target.value); setError(''); }}
                    className="h-12 rounded-xl border-border bg-background pl-10 focus-visible:ring-signal" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="demo-password" className="text-sm font-semibold">Password</Label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <Input id="demo-password" type={visible ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={8}
                    placeholder="At least 8 characters" value={password} aria-invalid={!!error} aria-describedby={error ? 'sign-in-error' : undefined}
                    onChange={(event) => { setPassword(event.target.value); setError(''); }}
                    className="h-12 rounded-xl border-border bg-background pl-10 pr-12 focus-visible:ring-signal" />
                  <Button type="button" variant="ghost" aria-label={visible ? 'Hide password' : 'Show password'}
                    aria-controls="demo-password" onClick={() => setVisible(!visible)}
                    className="absolute right-0.5 top-0.5 size-11 rounded-lg text-muted-foreground">
                    {visible ? <EyeOff aria-hidden="true" className="motion-safe:animate-confirm-pop" /> : <Eye aria-hidden="true" className="motion-safe:animate-confirm-pop" />}
                  </Button>
                </div>
              </div>
              {error && <p id="sign-in-error" role="alert" className="flex gap-2 rounded-xl border border-red-500/30 bg-red-500/8 p-3 text-sm text-red-700 motion-safe:animate-console-fade dark:text-red-300">
                <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> {error}
              </p>}
              <Button ref={submitButton} type="submit" disabled={loading}
                className="group h-12 w-full justify-between rounded-xl bg-brand-action px-4 font-bold text-brand-action-ink hover:bg-brand-action/90 focus-visible:ring-signal motion-safe:active:scale-[.985]">
                {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              or continue with
              <span className="h-px flex-1 bg-border" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => void handleOAuthClick('google')}
                className="h-11 rounded-xl font-medium"
              >
                <Chrome className="mr-2 size-4 text-blue-500" aria-hidden="true" /> Google
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => void handleOAuthClick('github')}
                className="h-11 rounded-xl font-medium"
              >
                <Github className="mr-2 size-4" aria-hidden="true" /> GitHub
              </Button>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-2xl border bg-background p-3.5 text-sm">
              <span className="text-muted-foreground">
                {mode === 'login' ? 'New to AuthX?' : 'Already have an account?'}
              </span>
              <Button type="button" variant="ghost" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
                className="min-h-10 rounded-lg px-3 font-bold text-signal hover:bg-signal-soft hover:text-signal">
                <UserPlus size={15} className="mr-1.5" aria-hidden="true" />
                {mode === 'login' ? 'Create account' : 'Sign in instead'}
              </Button>
            </div>
            <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck size={16} className="shrink-0 text-signal" aria-hidden="true" /> Connected to AuthX Platform API.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
