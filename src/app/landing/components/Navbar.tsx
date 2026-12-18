import { useState } from 'react';
import type { ModalKind, SignedInSession } from '../types/authx';

interface NavbarProps {
  onOpenModal: (modal: ModalKind) => void;
  onStartTrial: () => void;
  session: SignedInSession | null;
  onSignOut: () => void;
}

export function Navbar({ onOpenModal, onStartTrial, session, onSignOut }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleMobileNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
        <a
          href="#top"
          className="flex items-center gap-gutter-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded shrink-0"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary-soft border border-primary/40 text-primary">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              shield_lock
            </span>
          </span>
          <span className="font-headline text-title-lg tracking-tight text-ink whitespace-nowrap">
            AuthX
          </span>
        </a>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-lg">
          <a
            href="#features"
            className="font-label text-label-lg text-ink-2 hover:text-ink transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Features
          </a>
          <a
            href="#architecture"
            className="font-label text-label-lg text-ink-2 hover:text-ink transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Security
          </a>
          <a
            href="#pricing"
            className="font-label text-label-lg text-ink-2 hover:text-ink transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Pricing
          </a>
          <a
            href="#faq"
            className="font-label text-label-lg text-ink-2 hover:text-ink transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Docs
          </a>
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          {session ? (
            <button
              type="button"
              onClick={onSignOut}
              className="hidden sm:inline-flex items-center justify-center gap-gutter-sm rounded bg-transparent text-ink-2 px-gutter-md py-2 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:text-ink hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap shrink-0"
            >
              <span>Sign out ({session.tenant})</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenModal('sign-in')}
              className="hidden sm:inline-flex items-center justify-center gap-gutter-sm rounded bg-transparent text-ink-2 px-gutter-md py-2 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:text-ink hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap shrink-0"
            >
              <span>Sign in</span>
            </button>
          )}

          <button
            type="button"
            onClick={onStartTrial}
            className="inline-flex items-center justify-center gap-gutter-sm rounded bg-primary text-on-primary px-gutter-md py-2 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-success focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Get Started</span>
          </button>

          <button
            id="mobile-menu-btn"
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center rounded bg-surface-2 text-ink border border-line p-2 transition-colors duration-state-change hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-nav" className="md:hidden border-t border-line bg-surface px-gutter-md py-gutter-md">
          <nav aria-label="Mobile" className="flex flex-col gap-gutter-sm">
            <a
              href="#features"
              onClick={handleMobileNavClick}
              className="font-label text-label-lg text-ink-2 hover:text-ink py-2"
            >
              Features
            </a>
            <a
              href="#architecture"
              onClick={handleMobileNavClick}
              className="font-label text-label-lg text-ink-2 hover:text-ink py-2"
            >
              Security
            </a>
            <a
              href="#pricing"
              onClick={handleMobileNavClick}
              className="font-label text-label-lg text-ink-2 hover:text-ink py-2"
            >
              Pricing
            </a>
            <a
              href="#faq"
              onClick={handleMobileNavClick}
              className="font-label text-label-lg text-ink-2 hover:text-ink py-2"
            >
              Docs
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (session) {
                  onSignOut();
                } else {
                  onOpenModal('sign-in');
                }
              }}
              className="text-left font-label text-label-lg text-primary py-2"
            >
              {session ? `Sign out (${session.tenant})` : 'Sign in'}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
