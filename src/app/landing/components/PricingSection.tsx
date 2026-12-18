import { useState } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import type { BillingInterval } from '../types/authx';

interface PricingSectionProps {
  onSelectPlan: (plan: 'Developer' | 'Scale' | 'Enterprise') => void;
}

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
  const [interval, setInterval] = useState<BillingInterval>('monthly');
  const { ref, visible } = useScrollReveal<HTMLDivElement>();

  const isYearly = interval === 'yearly';

  return (
    <section id="pricing" className="py-16 md:py-24 border-b border-line">
      <div
        ref={ref}
        data-visible={visible}
        className="authx-reveal max-w-6xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-xl"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink">
              Simple, predictable pricing
            </h2>
            <p className="font-body text-body-md text-ink-2">
              Scale from your first prototype to enterprise workloads without surprise fees.
            </p>
          </div>

          <div
            role="group"
            aria-label="Billing interval"
            className="inline-flex items-center rounded-full bg-surface border border-line p-1 self-start"
          >
            <button
              id="toggle-monthly"
              type="button"
              aria-pressed={!isYearly}
              onClick={() => setInterval('monthly')}
              className={`rounded-full px-gutter-md py-1.5 font-label text-label-md transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                !isYearly
                  ? 'bg-primary text-on-primary'
                  : 'bg-transparent text-ink-2 hover:text-ink'
              }`}
            >
              <span>Monthly</span>
            </button>
            <button
              id="toggle-yearly"
              type="button"
              aria-pressed={isYearly}
              onClick={() => setInterval('yearly')}
              className={`rounded-full px-gutter-md py-1.5 font-label text-label-md transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                isYearly
                  ? 'bg-primary text-on-primary'
                  : 'bg-transparent text-ink-2 hover:text-ink'
              }`}
            >
              <span>Yearly</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {/* Tier 1: Developer */}
          <article className="h-full flex flex-col justify-between gap-gutter-lg rounded-lg bg-surface border border-line p-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-gutter-xs">
                <h3 className="font-headline text-headline-sm text-ink">Developer</h3>
                <div className="flex items-baseline gap-1 tabular-nums">
                  <span className="font-headline text-display-md-mobile md:text-display-md text-ink">
                    $0
                  </span>
                  <span className="font-body text-body-md text-ink-2">/mo</span>
                </div>
                <p className="font-body text-body-sm text-ink-2">
                  Free tier up to 10,000 monthly active users
                </p>
              </header>

              <ul className="flex flex-col gap-gutter-sm border-t border-line pt-gutter-md">
                <li className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                    check
                  </span>
                  <span className="font-body text-body-md text-ink">10,000 MAUs</span>
                </li>
                <li className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                    check
                  </span>
                  <span className="font-body text-body-md text-ink">Community Support</span>
                </li>
                <li className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                    check
                  </span>
                  <span className="font-body text-body-md text-ink">Basic Audit Logs</span>
                </li>
              </ul>
            </div>

            <footer>
              <button
                type="button"
                onClick={() => onSelectPlan('Developer')}
                className="w-full inline-flex items-center justify-center rounded bg-surface-2 text-ink border border-line px-gutter-lg py-3 font-label text-label-lg transition-colors duration-state-change hover:border-primary hover:text-primary cursor-pointer"
              >
                <span>Get Started</span>
              </button>
            </footer>
          </article>

          {/* Tier 2: Scale (Most Popular) */}
          <article className="h-full flex flex-col justify-between gap-gutter-lg rounded-lg bg-inverse border border-primary p-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-headline text-headline-sm text-on-inverse">Scale</h3>
                  <span
                    role="status"
                    className="inline-flex items-center rounded-full bg-primary-soft text-on-primary-soft border border-primary/40 px-3 py-0.5 font-label text-label-sm"
                  >
                    <span>Most popular</span>
                  </span>
                </div>
                <div className="flex items-baseline gap-1 tabular-nums">
                  <span
                    id="scale-price"
                    className="font-headline text-display-md-mobile md:text-display-md text-on-inverse"
                  >
                    {isYearly ? '$79' : '$99'}
                  </span>
                  <span className="font-body text-body-md text-primary">/mo</span>
                </div>
                <p id="scale-billing-note" className="font-body text-body-sm text-on-inverse/80">
                  {isYearly ? 'Billed yearly, cancel anytime' : 'Billed monthly, cancel anytime'}
                </p>
              </header>

              <ul className="flex flex-col gap-gutter-sm border-t border-primary/30 pt-gutter-md">
                <li className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                    check
                  </span>
                  <span className="font-body text-body-md text-on-inverse">100,000 MAUs</span>
                </li>
                <li className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                    check
                  </span>
                  <span className="font-body text-body-md text-on-inverse">Priority Support</span>
                </li>
                <li className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                    check
                  </span>
                  <span className="font-body text-body-md text-on-inverse">Custom Domains</span>
                </li>
                <li className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                      check
                    </span>
                    <span className="font-body text-body-md text-on-inverse">SSO</span>
                  </div>
                  <span
                    role="status"
                    className="inline-flex items-center rounded-full bg-tertiary text-on-tertiary px-2.5 py-0.5 font-label text-label-sm"
                  >
                    <span>Add-on</span>
                  </span>
                </li>
              </ul>
            </div>

            <footer>
              <button
                type="button"
                onClick={() => onSelectPlan('Scale')}
                className="w-full inline-flex items-center justify-center rounded bg-primary text-on-primary px-gutter-lg py-3 font-label text-label-lg transition-colors duration-state-change hover:bg-success cursor-pointer"
              >
                <span>Choose Scale</span>
              </button>
            </footer>
          </article>

          {/* Tier 3: Enterprise */}
          <article className="h-full flex flex-col justify-between gap-gutter-lg rounded-lg bg-surface border border-line p-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-gutter-xs">
                <h3 className="font-headline text-headline-sm text-ink">Enterprise</h3>
                <div className="flex items-baseline gap-1">
                  <span className="font-headline text-display-md-mobile md:text-display-md text-ink">
                    Custom
                  </span>
                  <span className="font-body text-body-md text-ink-2">/mo</span>
                </div>
                <p className="font-body text-body-sm text-ink-2">Priced on request</p>
              </header>

              <ul className="flex flex-col gap-gutter-sm border-t border-line pt-gutter-md">
                <li className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                    check
                  </span>
                  <span className="font-body text-body-md text-ink">Unlimited MAUs</span>
                </li>
                <li className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                    check
                  </span>
                  <span className="font-body text-body-md text-ink">Dedicated Account Manager</span>
                </li>
                <li className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                    check
                  </span>
                  <span className="font-body text-body-md text-ink">99.99% uptime SLA</span>
                </li>
                <li className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                    check
                  </span>
                  <span className="font-body text-body-md text-ink">HIPAA compliance</span>
                </li>
              </ul>
            </div>

            <footer>
              <button
                type="button"
                onClick={() => onSelectPlan('Enterprise')}
                className="w-full inline-flex items-center justify-center rounded bg-surface-2 text-ink border border-line px-gutter-lg py-3 font-label text-label-lg transition-colors duration-state-change hover:border-primary hover:text-primary cursor-pointer"
              >
                <span>Talk to sales</span>
              </button>
            </footer>
          </article>
        </div>
      </div>
    </section>
  );
}
