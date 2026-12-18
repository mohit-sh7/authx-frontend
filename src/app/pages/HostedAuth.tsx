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
  const inviteToken = params.get('invite') || '';
  const magicToken = params.get('magicToken') || '';

  const [projectKey, setProjectKey] = useState(initialKey);
  const [config, setConfig] = useState<ProjectPublicConfig | null>(null);
  const [inviteInfo, setInviteInfo] = useState<{
    orgId: string;
    orgName: string;
    email: string;
    role: string;
  } | null>(null);
  const [loading, setLoading] = useState(Boolean(initialKey || inviteToken));
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState(
    oauthToken ? 'Signed in successfully via OAuth!' : ''
  );

  const [mode, setMode] = useState<'login' | 'register' | 'magic'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaToken, setMfaToken] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaHint, setMfaHint] = useState('');
  const [signedInInfo, setSignedInInfo] = useState<{
    userId: string;
    accessToken?: string;
    organizations: Array<{ id: string; name: string; role: string }>;
  } | null>(null);

  function b64uToBuf(str: string): ArrayBuffer {
    const pad = str.length % 4 ? '='.repeat(4 - (str.length % 4)) : '';
    const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  function bufToB64u(buf: ArrayBuffer | null | undefined): string {
    if (!buf) return '';
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  async function handlePasskeySignIn() {
    if (!projectKey.trim()) {
      setError('Project Public Key (`x-project-key`) is required for Passkey sign-in.');
      return;
    }
    if (!window.PublicKeyCredential || !navigator.credentials) {
      setError('Passkeys (WebAuthn) are not supported in this browser.');
      return;
    }
    setError('');
    setStatusMsg('');
    try {
      const optRes = await fetch(`${API_BASE}/v1/webauthn/login/options`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-project-key': projectKey.trim(),
        },
        body: JSON.stringify({ email: email.trim() || undefined, inviteToken: inviteToken || undefined }),
      });
      const opts = await optRes.json();
      if (!optRes.ok) throw new Error(opts?.error || 'Failed to get passkey options');
      const cred = (await navigator.credentials.get({
        publicKey: {
          challenge: b64uToBuf(opts.challenge),
          rpId: opts.rpId,
          timeout: opts.timeout || 60000,
          userVerification: opts.userVerification || 'preferred',
          allowCredentials: (opts.allowCredentials || []).map((c: any) => ({
            type: 'public-key',
            id: b64uToBuf(c.id),
          })),
        },
      })) as PublicKeyCredential | null;
      if (!cred) throw new Error('Passkey prompt was cancelled');
      const resp = cred.response as AuthenticatorAssertionResponse;
      const verRes = await fetch(`${API_BASE}/v1/webauthn/login/verify`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'x-project-key': projectKey.trim(),
        },
        body: JSON.stringify({
          id: cred.id,
          inviteToken: inviteToken || undefined,
          response: {
            clientDataJSON: bufToB64u(resp.clientDataJSON),
            authenticatorData: bufToB64u(resp.authenticatorData),
            signature: bufToB64u(resp.signature),
          },
        }),
      });
      const data = await verRes.json();
      if (!verRes.ok) throw new Error(data?.error || 'Passkey verification failed');
      setStatusMsg('Signed in with Passkey!');
      setSignedInInfo({
        userId: data.userId,
        accessToken: data.accessToken,
        organizations: data.organizations || [],
      });
      if (redirectUri && data?.accessToken) {
        const target = new URL(redirectUri);
        target.searchParams.set('accessToken', data.accessToken);
        window.location.href = target.toString();
      }
    } catch (err: any) {
      setError(err?.message || 'Passkey sign-in failed');
    }
  }

  async function handleRegisterPasskey() {
    if (!signedInInfo?.accessToken || !projectKey.trim()) return;
    setError('');
    try {
      const optRes = await fetch(`${API_BASE}/v1/webauthn/register/options`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-project-key': projectKey.trim(),
          Authorization: `Bearer ${signedInInfo.accessToken}`,
        },
        body: JSON.stringify({}),
      });
      const opts = await optRes.json();
      if (!optRes.ok) throw new Error(opts?.error || 'Failed to start passkey registration');
      const cred = (await navigator.credentials.create({
        publicKey: {
          challenge: b64uToBuf(opts.challenge),
          rp: opts.rp,
          user: {
            ...opts.user,
            id: b64uToBuf(opts.user.id),
          },
          pubKeyCredParams: opts.pubKeyCredParams,
          authenticatorSelection: opts.authenticatorSelection,
          timeout: opts.timeout || 60000,
        },
      })) as PublicKeyCredential | null;
      if (!cred) throw new Error('Passkey creation cancelled');
      const resp = cred.response as AuthenticatorAttestationResponse & {
        getPublicKey?: () => ArrayBuffer | null;
        getPublicKeyAlgorithm?: () => number;
      };
      const spki = typeof resp.getPublicKey === 'function' ? resp.getPublicKey() : null;
      const alg = typeof resp.getPublicKeyAlgorithm === 'function' ? resp.getPublicKeyAlgorithm() : -7;
      const verRes = await fetch(`${API_BASE}/v1/webauthn/register/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-project-key': projectKey.trim(),
          Authorization: `Bearer ${signedInInfo.accessToken}`,
        },
        body: JSON.stringify({
          id: cred.id,
          response: {
            clientDataJSON: bufToB64u(resp.clientDataJSON),
            publicKeySpki: bufToB64u(spki),
            alg,
          },
        }),
      });
      const data = await verRes.json();
      if (!verRes.ok) throw new Error(data?.error || 'Failed to save passkey');
      setStatusMsg('Passkey registered on this device! You can now sign in with it.');
    } catch (err: any) {
      setError(err?.message || 'Passkey registration failed');
    }
  }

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
    } else if (inviteToken) {
      setLoading(true);
      fetch(`${API_BASE}/v1/auth/invite/${encodeURIComponent(inviteToken)}`)
        .then(async (r) => {
          const d = await r.json();
          if (!r.ok) throw new Error(d?.error || 'Invalid or expired invite');
          setConfig(d.config);
          setInviteInfo(d.invite);
          if (d.invite?.email) setEmail(d.invite.email);
        })
        .catch((err: any) => setError(err?.message || 'Unable to load invitation'))
        .finally(() => setLoading(false));
    }
  }, [projectId]);

  useEffect(() => {
    if (!magicToken || !projectKey.trim()) return;
    fetch(`${API_BASE}/v1/auth/magic-link/verify`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-project-key': projectKey.trim(),
      },
      body: JSON.stringify({ token: magicToken, inviteToken: inviteToken || undefined }),
    })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d?.error || 'Invalid magic link');
        setStatusMsg('Signed in via magic link!');
        if (d.userId) setSignedInInfo({ userId: d.userId, accessToken: d.accessToken, organizations: d.organizations || [] });
      })
      .catch((err: any) => setError(err?.message || 'Magic link verification failed'));
  }, [magicToken, projectKey]);

  async function handleMfaVerify(e: FormEvent) {
    e.preventDefault();
    if (!mfaToken) return;
    setError('');
    setStatusMsg('');
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (projectKey.trim()) headers['x-project-key'] = projectKey.trim();
      const res = await fetch(`${API_BASE}/v1/auth/mfa/verify`, {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({ mfaToken, code: mfaCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Invalid verification code');
      setMfaToken(null);
      setMfaCode('');
      setStatusMsg('MFA verified! Signed in successfully.');
      if (data.userId) {
        setSignedInInfo({ userId: data.userId, accessToken: data.accessToken, organizations: data.organizations || [] });
      }
      if (redirectUri && data?.accessToken) {
        const target = new URL(redirectUri);
        target.searchParams.set('accessToken', data.accessToken);
        window.location.href = target.toString();
      }
    } catch (err: any) {
      setError(err?.message || 'MFA verification failed');
    }
  }

  async function handleResendMfa() {
    if (!mfaToken) return;
    setError('');
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (projectKey.trim()) headers['x-project-key'] = projectKey.trim();
      const res = await fetch(`${API_BASE}/v1/auth/mfa/send`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ mfaToken }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to resend code');
      setMfaHint(
        data.emailSent
          ? 'A new 6-digit verification code was sent to your email.'
          : data.devOtp
            ? `Email provider not configured — dev verification code: ${data.devOtp}`
            : 'Verification code regenerated.'
      );
    } catch (err: any) {
      setError(err?.message || 'Failed to resend code');
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!projectKey.trim() && !inviteToken) return;
    setError('');
    setStatusMsg('');

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (projectKey.trim()) headers['x-project-key'] = projectKey.trim();

    try {
      if (mode === 'magic') {
        const res = await fetch(`${API_BASE}/v1/auth/magic-link/request`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ email, inviteToken: inviteToken || undefined }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Failed to send magic link');
        setStatusMsg(
          data.emailSent
            ? 'Magic login link sent to your email!'
            : 'Magic link generated! Check backend logs or use your configured email provider.'
        );
        return;
      }

      const path = mode === 'login' ? '/v1/auth/login' : '/v1/auth/register';
      const body =
        mode === 'login'
          ? { identifier: email, credential: password, inviteToken: inviteToken || undefined }
          : { email, password, inviteToken: inviteToken || undefined };

      const res = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Authentication failed');

      if (data?.mfaRequired && data?.mfaToken) {
        setMfaToken(data.mfaToken);
        setMfaHint(
          data.emailSent
            ? 'We sent a 6-digit verification code to your email.'
            : data.devOtp
              ? `Email provider not configured — dev verification code: ${data.devOtp}`
              : 'Enter your 6-digit MFA code.'
        );
        return;
      }

      if (mode === 'register') {
        setStatusMsg(
          inviteInfo
            ? `Account created (${data.userId}) and added to ${inviteInfo.orgName}! You can now sign in.`
            : 'Account created! You can now sign in.'
        );
        if (data.userId) {
          setSignedInInfo({ userId: data.userId, accessToken: data.accessToken, organizations: data.organizations || [] });
        }
        setMode('login');
      } else {
        setStatusMsg('Signed in successfully!');
        if (data.userId) {
          setSignedInInfo({ userId: data.userId, accessToken: data.accessToken, organizations: data.organizations || [] });
        }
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

        {inviteInfo && (
          <div className="mb-4 p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-sm">
            <p className="font-semibold text-emerald-500">
              Invited to join {inviteInfo.orgName} ({inviteInfo.role})
            </p>
            <p className="text-xs opacity-80 mt-0.5">
              Sign in or create an account below to accept your invitation.
            </p>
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

        {signedInInfo && (
          <div className="mb-4 p-3 rounded-xl border border-neutral-500/30 bg-neutral-500/10 text-xs space-y-2">
            <p>
              <span className="opacity-70">User ID:</span>{' '}
              <code className="font-mono">{signedInInfo.userId}</code>
            </p>
            <p>
              <span className="opacity-70">Organizations:</span>{' '}
              {signedInInfo.organizations.length > 0
                ? signedInInfo.organizations.map((o) => `${o.name} (${o.role})`).join(', ')
                : 'None'}
            </p>
            {config?.providers.passkeys && signedInInfo.accessToken && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="w-full mt-1"
                onClick={() => void handleRegisterPasskey()}
              >
                <Fingerprint className="w-3.5 h-3.5 mr-1.5" />
                Register Passkey on this device
              </Button>
            )}
          </div>
        )}

        {config && mfaToken && (
          <form onSubmit={handleMfaVerify} className="space-y-4">
            <div className="p-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-xs">
              {mfaHint}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mfa-code">6-digit Verification Code</Label>
              <Input
                id="mfa-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                placeholder="123456"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              className="w-full h-11 text-white font-semibold"
              style={{ backgroundColor: primaryColor }}
            >
              Verify & Sign In
            </Button>
            <div className="flex justify-between text-xs opacity-80">
              <button type="button" onClick={handleResendMfa} className="underline">
                Resend code
              </button>
              <button
                type="button"
                onClick={() => {
                  setMfaToken(null);
                  setMfaCode('');
                }}
                className="underline"
              >
                Back to sign in
              </button>
            </div>
          </form>
        )}

        {config && !mfaToken && (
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
                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-11 mt-1"
                  onClick={() => void handlePasskeySignIn()}
                >
                  <Fingerprint className="w-4 h-4 mr-2" />
                  Sign in with Passkey
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
