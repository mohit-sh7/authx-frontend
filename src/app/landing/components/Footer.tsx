import type { ModalKind } from '../types/authx';

interface FooterProps {
  onOpenModal: (modal: ModalKind) => void;
}

export function Footer({ onOpenModal }: FooterProps) {
  return (
    <footer className="bg-surface">
      <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg py-12 md:py-16 flex flex-col gap-gutter-xl">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-gutter-xl">
          <div className="col-span-2 md:col-span-1 flex flex-col gap-gutter-sm">
            <a href="#top" className="flex items-center gap-gutter-sm text-ink">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-primary-soft border border-primary/40 text-primary">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  shield_lock
                </span>
              </span>
              <span className="font-headline text-title-md text-ink">AuthX</span>
            </a>
            <p className="font-body text-body-sm text-ink-2">
              Identity infrastructure built for speed and tenant isolation.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-lg text-ink">Product</h3>
            <ul className="flex flex-col gap-gutter-xs">
              <li>
                <a href="#features" className="font-body text-body-sm text-ink-2 hover:text-ink">
                  Features
                </a>
              </li>
              <li>
                <a href="#architecture" className="font-body text-body-sm text-ink-2 hover:text-ink">
                  Security
                </a>
              </li>
              <li>
                <a href="#pricing" className="font-body text-body-sm text-ink-2 hover:text-ink">
                  Pricing
                </a>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-lg text-ink">Developers</h3>
            <ul className="flex flex-col gap-gutter-xs">
              <li>
                <a href="#faq" className="font-body text-body-sm text-ink-2 hover:text-ink">
                  Documentation
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('api-reference')}
                  className="font-body text-body-sm text-ink-2 hover:text-ink text-left cursor-pointer"
                >
                  API Reference
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('status')}
                  className="font-body text-body-sm text-ink-2 hover:text-ink text-left cursor-pointer"
                >
                  Status
                </button>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-lg text-ink">Company</h3>
            <ul className="flex flex-col gap-gutter-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('company-info')}
                  className="font-body text-body-sm text-ink-2 hover:text-ink text-left cursor-pointer"
                >
                  About
                </button>
              </li>
              <li>
                <a href="#architecture" className="font-body text-body-sm text-ink-2 hover:text-ink">
                  Blog
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('talk-to-sales')}
                  className="font-body text-body-sm text-ink-2 hover:text-ink text-left cursor-pointer"
                >
                  Careers
                </button>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-lg text-ink">Legal</h3>
            <ul className="flex flex-col gap-gutter-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('company-info')}
                  className="font-body text-body-sm text-ink-2 hover:text-ink text-left cursor-pointer"
                >
                  Privacy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('company-info')}
                  className="font-body text-body-sm text-ink-2 hover:text-ink text-left cursor-pointer"
                >
                  Terms
                </button>
              </li>
              <li>
                <a href="#architecture" className="font-body text-body-sm text-ink-2 hover:text-ink">
                  Security
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-line pt-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-sm">
          <p className="font-body text-body-sm text-ink-2">
            © 2026 AuthX, Inc. All rights reserved. San Francisco, CA.
          </p>
        </div>
      </div>
    </footer>
  );
}
