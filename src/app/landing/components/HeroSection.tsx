import { useEffect, useRef, useState } from 'react';
import type { AuditLogEntry, TenantId } from '../types/authx';
import { FingerprintGraphic } from './FingerprintGraphic';

interface HeroSectionProps {
  activeTenant: TenantId;
  auditLogs: AuditLogEntry[];
  latencyMs: string;
  tokenExpiry: string;
  onStartTrial: () => void;
  onBookDemo: () => void;
  onSimulateHandshake: () => void;
}

export function HeroSection({
  activeTenant,
  auditLogs,
  latencyMs,
  tokenExpiry,
  onStartTrial,
  onBookDemo,
  onSimulateHandshake,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const orbRef = useRef<HTMLDivElement | null>(null);
  const [handshaking, setHandshaking] = useState(false);
  const [fingerprintKey, setFingerprintKey] = useState(0);

  useEffect(() => {
    const heroSection = heroRef.current;
    const cursorOrb = orbRef.current;
    if (!heroSection || !cursorOrb) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return;

    const initialRect = heroSection.getBoundingClientRect();
    let targetX = initialRect.width * 0.55 || 520;
    let targetY = initialRect.height * 0.45 || 240;
    let currentX = targetX;
    let currentY = targetY;
    let rafId: number | null = null;

    const updatePosition = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      cursorOrb.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
      if (Math.abs(targetX - currentX) > 0.25 || Math.abs(targetY - currentY) > 0.25) {
        rafId = requestAnimationFrame(updatePosition);
      } else {
        rafId = null;
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updatePosition);
      }
    };

    cursorOrb.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;

    const onPointerMove = (e: PointerEvent) => {
      const bounds = heroSection.getBoundingClientRect();
      targetX = e.clientX - bounds.left;
      targetY = e.clientY - bounds.top;
      cursorOrb.style.opacity = '1';
      scheduleTick();
    };

    const onPointerLeave = () => {
      const bounds = heroSection.getBoundingClientRect();
      targetX = bounds.width * 0.55;
      targetY = bounds.height * 0.45;
      cursorOrb.style.opacity = '0.8';
      scheduleTick();
    };

    const onResize = () => {
      const bounds = heroSection.getBoundingClientRect();
      targetX = bounds.width * 0.55;
      targetY = bounds.height * 0.45;
      scheduleTick();
    };

    heroSection.addEventListener('pointermove', onPointerMove);
    heroSection.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);

    return () => {
      heroSection.removeEventListener('pointermove', onPointerMove);
      heroSection.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleCardHandshake = () => {
    setHandshaking(true);
    setFingerprintKey((k) => k + 1);
    onSimulateHandshake();
    window.setTimeout(() => setHandshaking(false), 680);
  };

  const handleScrollDown = () => {
    const featuresEl = document.getElementById('features');
    if (featuresEl) {
      featuresEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const recentStream = auditLogs.slice(0, 2);
  const heroHeadlineWords = [
    'Next-Generation',
    'Identity',
    'Infrastructure',
    'with',
    'Multi-Tenant',
    'Security',
  ];

  return (
    <section
      ref={heroRef}
      id="hero-section"
      className="relative overflow-hidden border-b border-line"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="authx-hero-gradient-a absolute -inset-24" />
        <div className="authx-hero-gradient-b absolute -inset-24" />
        <div
          ref={orbRef}
          id="hero-cursor-orb"
          className="authx-cursor-orb absolute left-0 top-0 opacity-85"
          style={{ transform: 'translate3d(520px, 240px, 0)' }}
        />
      </div>

      <div className="relative max-w-6xl mx-auto px-gutter-md md:px-gutter-lg py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        <div className="lg:col-span-7 flex flex-col items-start gap-gutter-lg">
          <div
            className="authx-hero-rise inline-flex items-center gap-gutter-sm rounded-full bg-primary-soft border border-line px-3 py-1"
            style={{ animationDelay: '40ms' }}
          >
            <span
              role="status"
              aria-label="Operational"
              className="inline-block w-2 h-2 rounded-full bg-primary"
            />
            <span className="font-label text-label-md text-on-primary-soft tabular-nums">
              99.99% Uptime SLA · Sub-10ms Edge Auth
            </span>
          </div>

          <h1
            aria-label="Next-Generation Identity Infrastructure with Multi-Tenant Security"
            className="font-headline text-display-lg-mobile md:text-display-lg text-ink text-balance"
          >
            {heroHeadlineWords.map((word, idx) => (
              <span
                key={word}
                aria-hidden="true"
                className="authx-word-appear mr-[0.26em] last:mr-0"
                style={{ animationDelay: `${140 + idx * 95}ms` }}
              >
                {word}
              </span>
            ))}
          </h1>

          <p
            className="authx-hero-rise font-body text-body-md md:text-body-lg text-ink-2 max-w-prose text-pretty"
            style={{ animationDelay: '680ms' }}
          >
            Secure your users with AuthX, offering lightning-fast authentication backed by our
            99.99% uptime SLA.
          </p>

          <div
            className="authx-hero-rise flex flex-wrap items-center gap-gutter-md pt-gutter-xs"
            style={{ animationDelay: '840ms' }}
          >
            <button
              type="button"
              onClick={onStartTrial}
              className="inline-flex items-center justify-center gap-gutter-sm rounded bg-primary text-on-primary px-gutter-lg py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-success focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer"
            >
              <span>Start Free Trial</span>
            </button>

            <button
              type="button"
              onClick={onBookDemo}
              className="inline-flex items-center justify-center gap-gutter-sm rounded bg-surface-2 text-ink border border-line px-gutter-lg py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer"
            >
              <span>Book Demo</span>
            </button>
          </div>
        </div>

        {/* Animated Live Auth Telemetry Preview Card */}
        <div className="lg:col-span-5 authx-hero-card-in" style={{ animationDelay: '340ms' }}>
          <div className="rounded-xl bg-surface border border-line p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm border-b border-line pb-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <FingerprintGraphic animationKey={fingerprintKey} size={22} scanning={false} />
                <span className="font-title text-title-md text-ink">Live Session Handshake</span>
              </div>
              <span
                role="status"
                className="inline-flex items-center rounded-full bg-primary-soft text-on-primary-soft px-2.5 py-0.5 font-label text-label-sm tabular-nums"
              >
                <span>{latencyMs} ms</span>
              </span>
            </div>

            <button
              type="button"
              onClick={handleCardHandshake}
              title="Click to simulate a live passkey verification handshake"
              className="relative w-full text-left rounded-lg bg-inverse border border-line hover:border-primary/60 p-gutter-md flex items-center justify-between gap-gutter-md overflow-hidden transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <div className="flex items-center gap-gutter-md">
                <div className="relative flex items-center justify-center w-12 h-12 rounded-full bg-primary-soft border border-primary/40">
                  <span className="authx-pulse-ring absolute inset-0 rounded-full border border-primary" />
                  <FingerprintGraphic
                    animationKey={fingerprintKey}
                    size={28}
                    scanning={handshaking}
                  />
                </div>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-on-inverse">
                    {handshaking ? 'Verifying Edge Key...' : 'Passkey Verified'}
                  </span>
                  <span className="font-body text-body-sm text-primary tabular-nums">
                    {activeTenant} · role: {activeTenant === 'acme' ? 'approver' : 'admin'}
                  </span>
                </div>
              </div>
              <span className="font-label text-label-sm text-success tabular-nums">200 OK</span>
            </button>

            <div className="rounded-lg bg-surface-2 border border-line p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-ink-2">JWT Token Stream</span>
                <span className="font-label text-label-sm text-secondary tabular-nums">
                  exp: {tokenExpiry}
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs tabular-nums">
                {recentStream.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-body-sm">
                    <span className="font-body text-body-sm text-ink-2">
                      {item.time} · {item.event}
                    </span>
                    <span
                      className={`font-label text-label-sm ${
                        item.tone === 'success'
                          ? 'text-success'
                          : item.tone === 'warning'
                            ? 'text-warning'
                            : 'text-danger'
                      }`}
                    >
                      {item.hash}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Animated Scroll-Down Cue */}
      <div
        className="authx-hero-rise relative pb-gutter-lg flex justify-center"
        style={{ animationDelay: '960ms' }}
      >
        <button
          type="button"
          onClick={handleScrollDown}
          aria-label="Scroll down to features"
          className="group inline-flex flex-col items-center gap-1.5 px-gutter-md py-1.5 rounded-full text-ink-2 hover:text-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
        >
          <span className="font-label text-label-sm">Scroll to explore</span>
          <span
            className="authx-scroll-chevron material-symbols-outlined text-title-lg text-primary"
            aria-hidden="true"
          >
            keyboard_arrow_down
          </span>
        </button>
      </div>
    </section>
  );
}
