import { useEffect, useState } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import type { AuditLogEntry, TenantId } from '../types/authx';
import { FingerprintGraphic } from './FingerprintGraphic';

interface FeatureHighlightsProps {
  activeTenant: TenantId;
  onSelectTenant: (tenant: TenantId) => void;
  tokenExpiry: string;
  tokenMinutesLeft: number;
  onRotateToken: () => void;
  keyRevoked: boolean;
  onToggleKeyRevocation: () => void;
  auditLogs: AuditLogEntry[];
  onTriggerPasskeyTest: () => void;
  onVerifyMfaCode: () => void;
}

const DEMO_OTP = ['4', '8', '2', '9', '1', '7'] as const;

export function FeatureHighlights({
  activeTenant,
  onSelectTenant,
  tokenExpiry,
  tokenMinutesLeft,
  onRotateToken,
  keyRevoked,
  onToggleKeyRevocation,
  auditLogs,
  onTriggerPasskeyTest,
  onVerifyMfaCode,
}: FeatureHighlightsProps) {
  const { ref: sectionRef, visible } = useScrollReveal<HTMLDivElement>();
  const [passkeyVerifiedState, setPasskeyVerifiedState] = useState<'ready' | 'verifying' | 'done'>('ready');
  const [fpKey, setFpKey] = useState(0);

  // Sequential OTP entering animation state (0..6 digits entered)
  const [enteredCount, setEnteredCount] = useState(4);
  const [otpLoopNonce, setOtpLoopNonce] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setEnteredCount(6);
      return;
    }

    let step = 0;
    setEnteredCount(0);

    const interval = window.setInterval(() => {
      step += 1;
      if (step <= DEMO_OTP.length) {
        setEnteredCount(step);
      } else if (step === DEMO_OTP.length + 5) {
        step = 0;
        setEnteredCount(0);
      }
    }, 340);

    return () => {
      window.clearInterval(interval);
    };
  }, [otpLoopNonce]);

  const FEATURES_HEADLINE = "Everything login needs. Nothing it doesn't.";
  const [typedLength, setTypedLength] = useState(0);
  const [showTypingCursor, setShowTypingCursor] = useState(true);

  useEffect(() => {
    if (!visible) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setTypedLength(FEATURES_HEADLINE.length);
      setShowTypingCursor(false);
      return;
    }

    let index = 0;
    setTypedLength(0);
    setShowTypingCursor(true);
    let hideCursorTimeout: number | null = null;

    const typeInterval = window.setInterval(() => {
      index += 1;
      setTypedLength(index);
      if (index >= FEATURES_HEADLINE.length) {
        window.clearInterval(typeInterval);
        hideCursorTimeout = window.setTimeout(() => {
          setShowTypingCursor(false);
        }, 1200);
      }
    }, 34);

    return () => {
      window.clearInterval(typeInterval);
      if (hideCursorTimeout !== null) window.clearTimeout(hideCursorTimeout);
    };
  }, [visible, FEATURES_HEADLINE.length]);

  const handlePasskeyClick = () => {
    setPasskeyVerifiedState('verifying');
    setFpKey((k) => k + 1);
    onTriggerPasskeyTest();
    window.setTimeout(() => {
      setPasskeyVerifiedState('done');
    }, 750);
  };

  const handleMfaClick = () => {
    setOtpLoopNonce((n) => n + 1);
    onVerifyMfaCode();
  };

  const mfaComplete = enteredCount >= DEMO_OTP.length;

  return (
    <section id="features" className="py-16 md:py-24 border-b border-line">
      <div
        ref={sectionRef}
        data-visible={visible}
        className="authx-reveal max-w-6xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-xl"
      >
        <div className="flex flex-col gap-gutter-sm max-w-2xl">
          <h2
            aria-label={FEATURES_HEADLINE}
            className="relative font-headline text-headline-lg-mobile md:text-headline-lg text-ink text-balance"
          >
            <span aria-hidden="true" className="opacity-0 select-none pointer-events-none">
              {FEATURES_HEADLINE}
            </span>
            <span aria-hidden="true" className="absolute inset-0">
              {FEATURES_HEADLINE.slice(0, typedLength)}
              {showTypingCursor && (
                <span className="authx-caret-blink inline-block align-middle ml-1 w-[3px] h-[0.9em] bg-primary rounded-full" />
              )}
            </span>
          </h2>
          <p className="font-body text-body-md md:text-body-lg text-ink-2 text-pretty">
            Passkeys, MFA and tenant isolation, built in.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {/* Card 1: Biometric Passkeys */}
          <article className="h-full flex flex-col justify-between gap-gutter-lg rounded-lg bg-surface border border-line p-gutter-lg transition-colors duration-surface-enter hover:border-primary">
            <header className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm mb-gutter-xs">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary-soft text-primary">
                  <FingerprintGraphic animationKey={fpKey} size={24} scanning={false} active={visible} />
                </span>
                <span className="font-label text-label-sm text-primary">WebAuthn</span>
              </div>
              <h3 className="font-title text-title-lg text-ink">Biometric Passkeys</h3>
              <p className="font-body text-body-md text-ink-2">
                Phishing-resistant sign-in with a touch.
              </p>
            </header>

            <button
              type="button"
              onClick={handlePasskeyClick}
              title="Click to generate and verify biometric passkey"
              className="group relative w-full text-left rounded-md bg-surface-2 border border-line hover:border-primary/60 p-gutter-md flex items-center justify-between gap-gutter-md overflow-hidden transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <div className="flex items-center gap-gutter-md">
                <div className="relative flex items-center justify-center w-16 h-16 rounded-lg bg-background border border-primary/30 shrink-0">
                  <FingerprintGraphic
                    animationKey={fpKey}
                    size={50}
                    scanning={true}
                    slowLoop={true}
                    active={visible}
                  />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-sm text-ink">
                    {passkeyVerifiedState === 'verifying'
                      ? 'Generating passkey assertion...'
                      : passkeyVerifiedState === 'done'
                        ? 'Biometric assertion signed'
                        : 'Face ID / Touch ID ready'}
                  </span>
                  <span className="font-label text-label-sm text-primary/80">
                    {passkeyVerifiedState === 'verifying'
                      ? 'Scanning ridge minutiae...'
                      : 'Touch sensor active'}
                  </span>
                </div>
              </div>
              <span
                className={`material-symbols-outlined text-title-lg shrink-0 ${
                  passkeyVerifiedState === 'verifying' ? 'text-primary' : 'text-success'
                }`}
                aria-hidden="true"
              >
                {passkeyVerifiedState === 'verifying' ? 'progress_activity' : 'check_circle'}
              </span>
            </button>
          </article>

          {/* Card 2: Multi-Tenant Isolation */}
          <article className="h-full flex flex-col justify-between gap-gutter-lg rounded-lg bg-surface border border-line p-gutter-lg transition-colors duration-surface-enter hover:border-primary">
            <header className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm mb-gutter-xs">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary-soft text-primary">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    domain
                  </span>
                </span>
                <span className="font-label text-label-sm text-secondary">Isolated</span>
              </div>
              <h3 className="font-title text-title-lg text-ink">Multi-Tenant Isolation</h3>
              <p className="font-body text-body-md text-ink-2 text-balance">
                Each company&apos;s users stay in their own lane.
              </p>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => onSelectTenant('acme')}
                aria-pressed={activeTenant === 'acme'}
                className={`w-full rounded-md bg-surface-2 border px-gutter-md py-2.5 flex items-center justify-between transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer ${
                  activeTenant === 'acme' ? 'border-primary' : 'border-line hover:border-ink-2/50'
                }`}
              >
                <span className="font-label text-label-lg text-ink">acme</span>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary-soft text-on-primary-soft font-label text-label-sm">
                    JD
                  </span>
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary-soft text-on-primary-soft font-label text-label-sm">
                    AS
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSelectTenant('globex')}
                aria-pressed={activeTenant === 'globex'}
                className={`w-full rounded-md bg-surface-2 border px-gutter-md py-2.5 flex items-center justify-between transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer ${
                  activeTenant === 'globex' ? 'border-primary' : 'border-line hover:border-ink-2/50'
                }`}
              >
                <span className="font-label text-label-lg text-ink">globex</span>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-inverse text-on-inverse font-label text-label-sm">
                    MK
                  </span>
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-inverse text-on-inverse font-label text-label-sm">
                    RT
                  </span>
                </div>
              </button>
            </div>
          </article>

          {/* Card 3: Advanced Security & MFA */}
          <article className="h-full flex flex-col justify-between gap-gutter-lg rounded-lg bg-surface border border-line p-gutter-lg transition-colors duration-surface-enter hover:border-primary">
            <header className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm mb-gutter-xs">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary-soft text-primary">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    password
                  </span>
                </span>
                <span className="font-label text-label-sm text-primary">
                  {mfaComplete ? 'TOTP Verified' : 'Entering OTP'}
                </span>
              </div>
              <h3 className="font-title text-title-lg text-ink">Advanced Security &amp; MFA</h3>
              <p className="font-body text-body-md text-ink-2">
                Email codes, authenticator apps, passkeys.
              </p>
            </header>

            <button
              type="button"
              onClick={handleMfaClick}
              title="Click to replay 6-digit OTP entry animation"
              className="w-full rounded-md bg-surface-2 border border-line hover:border-primary/60 p-gutter-md flex items-center justify-between gap-1.5 tabular-nums transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              {DEMO_OTP.map((digit, index) => {
                const isEntered = index < enteredCount;
                const isCurrent = index === enteredCount;
                return (
                  <span
                    key={`${otpLoopNonce}-${index}-${isEntered ? 'on' : 'off'}`}
                    className={`relative flex-1 h-11 flex items-center justify-center rounded bg-background border font-headline text-title-lg transition-colors duration-state-change ${
                      isEntered
                        ? 'border-primary/60 text-primary authx-otp-pop'
                        : isCurrent
                          ? 'border-primary text-ink'
                          : 'border-line text-ink-2'
                    }`}
                  >
                    {isEntered ? (
                      digit
                    ) : isCurrent ? (
                      <span className="authx-caret-blink inline-block w-[2px] h-5 bg-primary rounded-full" />
                    ) : (
                      '_'
                    )}
                  </span>
                );
              })}
            </button>
          </article>

          {/* Card 4: Short-lived tokens */}
          <article className="h-full flex flex-col justify-between gap-gutter-lg rounded-lg bg-surface border border-line p-gutter-lg transition-colors duration-surface-enter hover:border-primary">
            <header className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm mb-gutter-xs">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary-soft text-primary">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    token
                  </span>
                </span>
                <span
                  role="status"
                  className="inline-flex items-center rounded-full bg-primary-soft text-on-primary-soft px-2.5 py-0.5 font-label text-label-sm tabular-nums"
                >
                  <span>{tokenMinutesLeft}m</span>
                </span>
              </div>
              <h3 className="font-title text-title-lg text-ink">Short-lived tokens</h3>
              <p className="font-body text-body-md text-ink-2 text-balance">
                15-minute JWTs with tenant and role. Issues secure tokens specifying user identity,
                tenant association, and precise assigned roles.
              </p>
            </header>

            <button
              type="button"
              onClick={onRotateToken}
              title="Click to rotate JWT signing key and refresh 15m TTL"
              className="w-full text-left rounded-md bg-surface-2 border border-line hover:border-primary/60 px-gutter-md py-3 flex items-center justify-between gap-gutter-sm tabular-nums transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <span className="font-body text-body-sm text-primary">
                {activeTenant} · role: {activeTenant === 'acme' ? 'approver' : 'admin'}
              </span>
              <span className="font-label text-label-sm text-ink-2">exp: {tokenExpiry}</span>
            </button>
          </article>

          {/* Card 5: Instant revocation */}
          <article className="h-full flex flex-col justify-between gap-gutter-lg rounded-lg bg-surface border border-line p-gutter-lg transition-colors duration-surface-enter hover:border-primary">
            <header className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm mb-gutter-xs">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary-soft text-primary">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    block
                  </span>
                </span>
                <span className="font-label text-label-sm text-ink-2">MacBook, Delhi</span>
              </div>
              <h3 className="font-title text-title-lg text-ink">Instant revocation</h3>
              <p className="font-body text-body-md text-ink-2">
                Sessions and API keys, cut off at once. Robustly manages active user sessions and
                developer API keys with instant revocation.
              </p>
            </header>

            <button
              type="button"
              onClick={onToggleKeyRevocation}
              title="Click to toggle API key revocation state"
              className="w-full text-left rounded-md bg-surface-2 border border-line hover:border-primary/60 px-gutter-md py-3 flex items-center justify-between gap-gutter-sm tabular-nums transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <span className="font-body text-body-sm text-ink">sk_live_...4f2a</span>
              <span
                role="status"
                className={`inline-flex items-center rounded-full bg-background border border-line px-2.5 py-0.5 font-label text-label-sm ${
                  keyRevoked ? 'text-danger' : 'text-success'
                }`}
              >
                <span>{keyRevoked ? 'Revoked' : 'Active'}</span>
              </span>
            </button>
          </article>

          {/* Card 6: Dedicated Audit Log */}
          <article className="h-full flex flex-col justify-between gap-gutter-lg rounded-lg bg-surface border border-line p-gutter-lg transition-colors duration-surface-enter hover:border-primary">
            <header className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm mb-gutter-xs">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary-soft text-primary">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    receipt_long
                  </span>
                </span>
                <span className="font-label text-label-sm text-secondary">Immutable</span>
              </div>
              <h3 className="font-title text-title-lg text-ink">Dedicated Audit Log</h3>
              <p className="font-body text-body-md text-ink-2">
                Every sign-in and change, recorded.
              </p>
            </header>

            <div className="rounded-md bg-surface-2 border border-line p-gutter-md flex flex-col gap-gutter-xs tabular-nums">
              {auditLogs.slice(0, 3).map((entry) => (
                <div key={entry.id} className="flex items-center justify-between gap-gutter-xs">
                  <span className="font-label text-label-sm text-ink-2">{entry.time}</span>
                  <span
                    className={`font-label text-label-sm ${
                      entry.tone === 'success'
                        ? 'text-success'
                        : entry.tone === 'warning'
                          ? 'text-warning'
                          : 'text-danger'
                    }`}
                  >
                    {entry.event}
                  </span>
                  <span className="font-label text-label-sm text-ink truncate max-w-[104px]">
                    {entry.actor}
                  </span>
                  <span className="font-label text-label-sm text-ink-2">{entry.hash}</span>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
