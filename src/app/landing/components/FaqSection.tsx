import { useState } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';

const FAQS = [
  {
    q: 'How does the free tier work?',
    a: 'You get full access to biometric passkeys, MFA, and multi-tenant isolation for up to 10,000 monthly active users with no credit card required.',
  },
  {
    q: 'What is your uptime guarantee?',
    a: 'AuthX runs on active-active global edge clusters backed by a 99.99% uptime SLA and automated failover.',
  },
  {
    q: 'Can I migrate users from my current provider?',
    a: 'Yes. Import password hashes and user metadata via our CLI or trickle-migrate seamlessly on each user sign-in with zero downtime.',
  },
  {
    q: 'What makes AuthX different?',
    a: 'Sub-10ms edge verification, native tenant isolation, instant session revocation, and drop-in animated UI components built on a single coherent design system.',
  },
] as const;

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { ref, visible } = useScrollReveal<HTMLDivElement>();

  return (
    <section id="faq" className="py-16 md:py-24 border-b border-line bg-surface">
      <div
        ref={ref}
        data-visible={visible}
        className="authx-reveal max-w-3xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-xl"
      >
        <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink text-center">
          Frequently asked questions
        </h2>

        <div className="flex flex-col gap-gutter-sm">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="rounded-lg bg-background border border-line overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md text-left transition-colors duration-state-change hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                >
                  <span className="font-title text-title-md text-ink">{item.q}</span>
                  <span
                    className={`material-symbols-outlined transition-transform duration-state-change ${
                      isOpen ? 'rotate-180 text-primary' : 'text-ink-2'
                    }`}
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </button>
                {isOpen && (
                  <div className="px-gutter-lg pb-gutter-md pt-gutter-sm border-t border-line">
                    <p className="font-body text-body-md text-ink-2">{item.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
