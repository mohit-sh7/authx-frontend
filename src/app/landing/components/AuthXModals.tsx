import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { ModalKind, SignedInSession, TenantId } from '../types/authx';
import { FingerprintGraphic } from './FingerprintGraphic';

interface AuthXModalsProps {
  modal: ModalKind;
  activeTenant: TenantId;
  onClose: () => void;
  onSignInSuccess: (session: SignedInSession) => void;
  onLogEvent: (event: string, actor: string, tone: 'success' | 'warning' | 'danger') => void;
}

export function AuthXModals({
  modal,
  activeTenant,
  onClose,
  onSignInSuccess,
  onLogEvent,
}: AuthXModalsProps) {
  const [signInEmail, setSignInEmail] = useState('alex@acme.co');
  const [signInTenant, setSignInTenant] = useState<TenantId>(activeTenant);
  const [otpCode, setOtpCode] = useState('');
  const [signInMode, setSignInMode] = useState<'passkey' | 'mfa'>('passkey');
  const [signInError, setSignInError] = useState<string | null>(null);
  const [passkeyBusy, setPasskeyBusy] = useState(false);
  const [modalFpKey, setModalFpKey] = useState(0);
  const otpInputRef = useRef<HTMLInputElement | null>(null);

  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadCompany, setLeadCompany] = useState('');
  const [leadScale, setLeadScale] = useState('10k - 100k MAUs');
  const [leadError, setLeadError] = useState<string | null>(null);
  const [leadSubmitted, setLeadSubmitted] = useState(false);

  const [copiedSnippet, setCopiedSnippet] = useState(false);

  useEffect(() => {
    setSignInTenant(activeTenant);
  }, [activeTenant]);

  useEffect(() => {
    if (!modal) return;
    setSignInError(null);
    setLeadError(null);
    setLeadSubmitted(false);
    setCopiedSnippet(false);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal, onClose]);

  if (!modal) return null;

  const handlePasskeySignIn = () => {
    const trimmed = signInEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setSignInError('Enter a valid email address to verify your passkey.');
      return;
    }
    setSignInError(null);
    setPasskeyBusy(true);
    setModalFpKey((k) => k + 1);
    window.setTimeout(() => {
      setPasskeyBusy(false);
      const session: SignedInSession = {
        email: trimmed,
        tenant: signInTenant,
        role: signInTenant === 'acme' ? 'approver' : 'admin',
        method: 'passkey',
        tokenPreview: `eyJhbGciOiJFZERTQSJ9.${signInTenant}.9k2f`,
      };
      onSignInSuccess(session);
      onClose();
    }, 620);
  };

  const handleAutoFillOtp = () => {
    const demo = '482917';
    setOtpCode('');
    setSignInError(null);
    otpInputRef.current?.focus();
    demo.split('').forEach((_, idx) => {
      window.setTimeout(() => {
        setOtpCode(demo.slice(0, idx + 1));
      }, (idx + 1) * 140);
    });
  };

  const handleMfaSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = signInEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setSignInError('Enter a valid email address.');
      return;
    }
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setSignInError('Enter the 6-digit authenticator code (e.g. 482917).');
      return;
    }
    setSignInError(null);
    const session: SignedInSession = {
      email: trimmed,
      tenant: signInTenant,
      role: signInTenant === 'acme' ? 'approver' : 'admin',
      method: 'mfa',
      tokenPreview: `eyJhbGciOiJFZERTQSJ9.${signInTenant}.4m1x`,
    };
    onSignInSuccess(session);
    onClose();
  };

  const handleLeadSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadCompany.trim()) {
      setLeadError('Please fill in your name and company.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(leadEmail.trim())) {
      setLeadError('Please enter a valid work email.');
      return;
    }
    setLeadError(null);
    setLeadSubmitted(true);
    onLogEvent(
      modal === 'book-demo' ? 'demo.requested' : 'sales.inquiry',
      leadEmail.trim(),
      'success',
    );
  };

  const handleCopyCurl = () => {
    const snippet = `curl -X POST https://api.authx.dev/v1/auth/passkey/verify \\
  -H "Authorization: Bearer sk_live_authx_8f3a2b1c" \\
  -H "X-AuthX-Tenant: ${activeTenant}" \\
  -d '{"assertionId":"cred_94a2","origin":"https://app.acme.co"}'`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(snippet).catch(() => {});
    }
    setCopiedSnippet(true);
    window.setTimeout(() => setCopiedSnippet(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-background/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-surface border border-line p-gutter-lg flex flex-col gap-gutter-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sign In Modal */}
        {modal === 'sign-in' && (
          <>
            <div className="flex items-start justify-between gap-gutter-md border-b border-line pb-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-primary-soft border border-primary/40 text-primary">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    shield_lock
                  </span>
                </span>
                <div>
                  <h2 className="font-headline text-headline-sm text-ink">Sign in to AuthX</h2>
                  <p className="font-body text-body-sm text-ink-2">
                    Test passkey or TOTP sign-in with tenant isolation.
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={onClose}
                className="rounded p-1.5 text-ink-2 hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-md">
              <div className="grid grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setSignInMode('passkey')}
                  className={`rounded-md border px-gutter-md py-2 font-label text-label-md transition-colors cursor-pointer ${
                    signInMode === 'passkey'
                      ? 'bg-primary-soft border-primary text-primary'
                      : 'bg-surface-2 border-line text-ink-2 hover:text-ink'
                  }`}
                >
                  Biometric Passkey
                </button>
                <button
                  type="button"
                  onClick={() => setSignInMode('mfa')}
                  className={`rounded-md border px-gutter-md py-2 font-label text-label-md transition-colors cursor-pointer ${
                    signInMode === 'mfa'
                      ? 'bg-primary-soft border-primary text-primary'
                      : 'bg-surface-2 border-line text-ink-2 hover:text-ink'
                  }`}
                >
                  6-Digit TOTP
                </button>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label className="font-label text-label-md text-ink-2" htmlFor="signin-tenant">
                  Tenant Workspace
                </label>
                <div id="signin-tenant" className="grid grid-cols-2 gap-gutter-sm">
                  {(['acme', 'globex'] as const).map((tenant) => (
                    <button
                      key={tenant}
                      type="button"
                      onClick={() => setSignInTenant(tenant)}
                      className={`rounded bg-surface-2 border px-gutter-md py-2 flex items-center justify-between font-label text-label-md transition-colors cursor-pointer ${
                        signInTenant === tenant
                          ? 'border-primary text-ink'
                          : 'border-line text-ink-2 hover:text-ink'
                      }`}
                    >
                      <span>{tenant}</span>
                      <span className="text-label-sm text-primary">
                        {tenant === 'acme' ? 'approver' : 'admin'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label className="font-label text-label-md text-ink-2" htmlFor="signin-email">
                  Work Email
                </label>
                <input
                  id="signin-email"
                  type="email"
                  value={signInEmail}
                  onChange={(e) => setSignInEmail(e.target.value)}
                  className="w-full rounded bg-surface-2 border border-line px-gutter-md py-2.5 font-body text-body-md text-ink focus:border-primary focus:outline-none"
                />
              </div>

              {signInMode === 'passkey' ? (
                <div className="flex flex-col gap-gutter-md">
                  <div className="rounded-lg bg-surface-2 border border-line p-gutter-md flex items-center gap-gutter-md">
                    <div className="relative flex items-center justify-center w-12 h-12 rounded-full bg-primary-soft border border-primary/40 shrink-0">
                      <span className="authx-pulse-ring absolute inset-0 rounded-full border border-primary" />
                      <FingerprintGraphic
                        animationKey={modalFpKey}
                        size={28}
                        scanning={true}
                      />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-title text-title-md text-ink">
                        {passkeyBusy ? 'Generating WebAuthn signature...' : 'Hardware Passkey Ready'}
                      </span>
                      <span className="font-body text-body-sm text-ink-2">
                        Cryptographic assertion bound to {signInTenant}.authx.dev
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={passkeyBusy}
                    onClick={handlePasskeySignIn}
                    className="w-full inline-flex items-center justify-center gap-gutter-sm rounded bg-primary text-on-primary px-gutter-lg py-3 font-label text-label-lg hover:bg-success transition-colors cursor-pointer disabled:opacity-75"
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      fingerprint
                    </span>
                    <span>{passkeyBusy ? 'Verifying...' : 'Verify with Passkey'}</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleMfaSubmit} className="flex flex-col gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between">
                      <label className="font-label text-label-md text-ink-2" htmlFor="signin-otp">
                        Authenticator Code
                      </label>
                      <button
                        type="button"
                        onClick={handleAutoFillOtp}
                        className="font-label text-label-sm text-primary hover:text-success transition-colors cursor-pointer"
                      >
                        Auto-enter demo code
                      </button>
                    </div>
                    <div
                      onClick={() => otpInputRef.current?.focus()}
                      className="relative grid grid-cols-6 gap-2 cursor-text"
                    >
                      <input
                        ref={otpInputRef}
                        id="signin-otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        aria-label="6-digit authenticator code"
                        className="sr-only"
                      />
                      {Array.from({ length: 6 }).map((_, idx) => {
                        const char = otpCode[idx];
                        const isActive = idx === otpCode.length;
                        return (
                          <div
                            key={`${idx}-${char ?? 'empty'}`}
                            className={`h-12 flex items-center justify-center rounded-md bg-surface-2 border font-headline text-title-lg tabular-nums transition-colors ${
                              char
                                ? 'border-primary/60 text-primary authx-otp-pop'
                                : isActive
                                  ? 'border-primary text-ink'
                                  : 'border-line text-ink-2'
                            }`}
                          >
                            {char ? (
                              char
                            ) : isActive ? (
                              <span className="authx-caret-blink inline-block w-[2px] h-5 bg-primary rounded-full" />
                            ) : (
                              '·'
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center rounded bg-primary text-on-primary px-gutter-lg py-3 font-label text-label-lg hover:bg-success transition-colors cursor-pointer"
                  >
                    <span>Verify Code &amp; Sign In</span>
                  </button>
                </form>
              )}

              {signInError && (
                <p role="alert" className="font-body text-body-sm text-danger">
                  {signInError}
                </p>
              )}
            </div>
          </>
        )}

        {/* Book Demo / Talk to Sales Modal */}
        {(modal === 'book-demo' || modal === 'talk-to-sales') && (
          <>
            <div className="flex items-start justify-between gap-gutter-md border-b border-line pb-gutter-md">
              <div>
                <h2 className="font-headline text-headline-sm text-ink">
                  {modal === 'book-demo' ? 'Book an AuthX Architecture Demo' : 'Talk to Sales'}
                </h2>
                <p className="font-body text-body-sm text-ink-2">
                  Connect with an identity engineer for custom SLAs, SSO, and migration plans.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={onClose}
                className="rounded p-1.5 text-ink-2 hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {leadSubmitted ? (
              <div className="rounded-lg bg-inverse border border-primary/50 p-gutter-lg flex flex-col gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm text-primary">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    check_circle
                  </span>
                  <span className="font-title text-title-md text-on-inverse">
                    Request confirmed
                  </span>
                </div>
                <p className="font-body text-body-md text-on-inverse/80">
                  We&apos;ve scheduled a follow-up for <span className="text-primary">{leadEmail}</span>{' '}
                  regarding <span className="text-on-inverse">{leadCompany}</span> ({leadScale}).
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-gutter-sm self-start rounded bg-primary text-on-primary px-gutter-md py-2 font-label text-label-md hover:bg-success transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} noValidate className="flex flex-col gap-gutter-md">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-md text-ink-2" htmlFor="lead-name">
                      Full Name
                    </label>
                    <input
                      id="lead-name"
                      type="text"
                      placeholder="Jordan Patel"
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      className="rounded bg-surface-2 border border-line px-gutter-md py-2.5 font-body text-body-md text-ink focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-md text-ink-2" htmlFor="lead-company">
                      Company
                    </label>
                    <input
                      id="lead-company"
                      type="text"
                      placeholder="Acme Corp"
                      value={leadCompany}
                      onChange={(e) => setLeadCompany(e.target.value)}
                      className="rounded bg-surface-2 border border-line px-gutter-md py-2.5 font-body text-body-md text-ink focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label className="font-label text-label-md text-ink-2" htmlFor="lead-email">
                    Work Email
                  </label>
                  <input
                    id="lead-email"
                    type="email"
                    placeholder="jordan@company.com"
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    className="rounded bg-surface-2 border border-line px-gutter-md py-2.5 font-body text-body-md text-ink focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label className="font-label text-label-md text-ink-2" htmlFor="lead-scale">
                    Monthly Active Users
                  </label>
                  <select
                    id="lead-scale"
                    value={leadScale}
                    onChange={(e) => setLeadScale(e.target.value)}
                    className="rounded bg-surface-2 border border-line px-gutter-md py-2.5 font-body text-body-md text-ink focus:border-primary focus:outline-none"
                  >
                    <option value="Up to 10k MAUs">Up to 10k MAUs</option>
                    <option value="10k - 100k MAUs">10k - 100k MAUs</option>
                    <option value="100k - 1M MAUs">100k - 1M MAUs</option>
                    <option value="1M+ Enterprise">1M+ Enterprise</option>
                  </select>
                </div>

                {leadError && (
                  <p role="alert" className="font-body text-body-sm text-danger">
                    {leadError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded bg-surface-2 border border-line text-ink px-gutter-md py-2.5 font-label text-label-md hover:border-primary transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded bg-primary text-on-primary px-gutter-lg py-2.5 font-label text-label-md hover:bg-success transition-colors cursor-pointer"
                  >
                    {modal === 'book-demo' ? 'Schedule Demo' : 'Submit Inquiry'}
                  </button>
                </div>
              </form>
            )}
          </>
        )}

        {/* API Reference Modal */}
        {modal === 'api-reference' && (
          <>
            <div className="flex items-start justify-between gap-gutter-md border-b border-line pb-gutter-md">
              <div>
                <h2 className="font-headline text-headline-sm text-ink">AuthX Edge API Reference</h2>
                <p className="font-body text-body-sm text-ink-2">
                  Verify WebAuthn assertions and mint tenant-scoped JWTs in one call.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={onClose}
                className="rounded p-1.5 text-ink-2 hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="rounded-lg bg-background border border-line p-gutter-md font-body text-body-sm text-ink-2 overflow-x-auto">
              <pre className="whitespace-pre-wrap break-all tabular-nums">
                <span className="text-primary">POST</span> https://api.authx.dev/v1/auth/passkey/verify
                {'\n'}X-AuthX-Tenant: {activeTenant}
                {'\n'}Authorization: Bearer sk_live_authx_8f3a2b1c
              </pre>
            </div>

            <div className="flex items-center justify-between gap-gutter-sm">
              <button
                type="button"
                onClick={handleCopyCurl}
                className="inline-flex items-center gap-gutter-xs rounded bg-primary-soft border border-primary/40 text-primary px-gutter-md py-2 font-label text-label-md hover:border-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {copiedSnippet ? 'check' : 'content_copy'}
                </span>
                <span>{copiedSnippet ? 'Copied cURL' : 'Copy cURL'}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded bg-surface-2 border border-line text-ink px-gutter-md py-2 font-label text-label-md hover:border-primary transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </>
        )}

        {/* Cluster Status Modal */}
        {modal === 'status' && (
          <>
            <div className="flex items-start justify-between gap-gutter-md border-b border-line pb-gutter-md">
              <div>
                <h2 className="font-headline text-headline-sm text-ink">Global Edge Cluster Status</h2>
                <p className="font-body text-body-sm text-ink-2">
                  99.99% SLA · All 38 cryptographic verification nodes operational.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={onClose}
                className="rounded p-1.5 text-ink-2 hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm tabular-nums">
              {[
                { region: 'us-west-1 (San Francisco)', latency: '6.8 ms', state: 'Operational' },
                { region: 'us-east-1 (Virginia)', latency: '7.4 ms', state: 'Operational' },
                { region: 'eu-central-1 (Frankfurt)', latency: '8.1 ms', state: 'Operational' },
                { region: 'ap-south-1 (Mumbai)', latency: '7.9 ms', state: 'Operational' },
              ].map((node) => (
                <div
                  key={node.region}
                  className="rounded-md bg-surface-2 border border-line px-gutter-md py-2.5 flex items-center justify-between gap-gutter-sm"
                >
                  <span className="font-body text-body-sm text-ink">{node.region}</span>
                  <div className="flex items-center gap-gutter-md">
                    <span className="font-label text-label-sm text-primary">{node.latency}</span>
                    <span className="font-label text-label-sm text-success">{node.state}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Company & Compliance Modal */}
        {modal === 'company-info' && (
          <>
            <div className="flex items-start justify-between gap-gutter-md border-b border-line pb-gutter-md">
              <div>
                <h2 className="font-headline text-headline-sm text-ink">
                  AuthX Trust, Privacy &amp; Compliance
                </h2>
                <p className="font-body text-body-sm text-ink-2">
                  San Francisco, CA · Built for multi-tenant isolation and zero-trust identity.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={onClose}
                className="rounded p-1.5 text-ink-2 hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm font-body text-body-md text-ink-2">
              <p>
                AuthX enforces strict tenant data partitioning at the storage and token-signing
                layers. Every session is backed by EdDSA asymmetric keys rotated automatically.
              </p>
              <p>
                SOC 2 Type II audited, GDPR compliant, and available with HIPAA Business Associate
                Agreements on Enterprise plans.
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded bg-primary text-on-primary px-gutter-md py-2 font-label text-label-md hover:bg-success transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
