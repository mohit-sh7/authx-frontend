import { useState, type FormEvent, type RefObject } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface CtaSectionProps {
  emailInputRef: RefObject<HTMLInputElement | null>;
  selectedPlanLabel: string | null;
  onContactSales: () => void;
  onProvisionWorkspace: (email: string) => void;
}

export function CtaSection({
  emailInputRef,
  selectedPlanLabel,
  onContactSales,
  onProvisionWorkspace,
}: CtaSectionProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [provisionedEmail, setProvisionedEmail] = useState<string | null>(null);
  const { ref, visible } = useScrollReveal<HTMLDivElement>();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid work email address.');
      return;
    }
    setError(null);
    setProvisionedEmail(trimmed);
    onProvisionWorkspace(trimmed);
  };

  return (
    <section id="cta" className="relative overflow-hidden py-16 md:py-24 border-b border-line">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="authx-hero-gradient-a absolute -inset-24 opacity-60" />
      </div>

      <div
        ref={ref}
        data-visible={visible}
        className="authx-reveal relative max-w-3xl mx-auto px-gutter-md md:px-gutter-lg text-center flex flex-col items-center gap-gutter-lg"
      >
        <h2 className="font-headline text-display-md-mobile md:text-display-md text-ink text-balance">
          Secure your application with AuthX today
        </h2>
        <p className="font-body text-body-md md:text-body-lg text-ink-2 max-w-prose text-pretty">
          {selectedPlanLabel
            ? `Selected plan: ${selectedPlanLabel}. Start your free tier up to 10,000 monthly active users.`
            : 'No credit card needed. Start your free tier up to 10,000 monthly active users.'}
        </p>

        <form
          id="cta-form"
          onSubmit={handleSubmit}
          noValidate
          className="w-full max-w-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm"
        >
          <label className="relative flex-1 flex items-center">
            <span className="sr-only">Work email</span>
            <span
              className="material-symbols-outlined absolute left-3 text-ink-2 text-title-lg pointer-events-none"
              aria-hidden="true"
            >
              mail
            </span>
            <input
              ref={emailInputRef}
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              placeholder="you@company.com"
              inputMode="email"
              aria-invalid={Boolean(error)}
              className="w-full rounded bg-surface-2 border border-line pl-10 pr-gutter-md py-3 font-body text-body-md text-ink placeholder:text-ink-2 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-state-change"
            />
          </label>

          <button
            type="submit"
            className="inline-flex items-center justify-center rounded bg-primary text-on-primary px-gutter-lg py-3 font-label text-label-lg transition-colors duration-state-change hover:bg-success focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Get Started Free</span>
          </button>

          <button
            type="button"
            onClick={onContactSales}
            className="inline-flex items-center justify-center rounded bg-surface-2 text-ink border border-line px-gutter-md py-3 font-label text-label-lg transition-colors duration-state-change hover:border-primary hover:text-primary whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Contact Sales</span>
          </button>
        </form>

        {error && (
          <p role="alert" className="font-body text-body-sm text-danger">
            {error}
          </p>
        )}

        {provisionedEmail && !error && (
          <div
            role="status"
            className="w-full max-w-xl rounded-lg bg-surface border border-primary/50 px-gutter-md py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm text-left"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-success text-title-lg" aria-hidden="true">
                check_circle
              </span>
              <span className="font-body text-body-sm text-ink">
                Tenant workspace ready for <span className="text-primary">{provisionedEmail}</span>
              </span>
            </div>
            <span className="font-label text-label-sm text-ink-2 tabular-nums">
              pk_live_authx_9a4c
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
