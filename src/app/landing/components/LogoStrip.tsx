const LOGOS = [
  { name: 'VeloPay', icon: 'bolt' },
  { name: 'CloudScale', icon: 'cloud_sync' },
  { name: 'NexusHealth', icon: 'health_and_safety' },
  { name: 'QuantumAI', icon: 'neurology' },
  { name: 'ByteStream', icon: 'stream' },
] as const;

function LogoItems({ prefix, ariaHidden }: { prefix: string; ariaHidden?: boolean }) {
  return (
    <div
      aria-hidden={ariaHidden}
      className="flex shrink-0 items-center gap-12 md:gap-20 pr-12 md:pr-20"
    >
      {[...LOGOS, ...LOGOS].map((logo, idx) => (
        <div
          key={`${prefix}-${logo.name}-${idx}`}
          className="flex items-center gap-gutter-sm text-ink-2 hover:text-ink transition-colors duration-state-change whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
            {logo.icon}
          </span>
          <span className="font-headline text-title-md tracking-tight">{logo.name}</span>
        </div>
      ))}
    </div>
  );
}

export function LogoStrip() {
  return (
    <section
      aria-label="Trusted by engineering teams"
      className="border-b border-line bg-surface overflow-hidden"
    >
      <div className="group relative max-w-6xl mx-auto py-gutter-lg overflow-hidden">
        {/* Left & right soft blur + gradient fade overlays */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 sm:w-28 md:w-36 bg-gradient-to-r from-surface via-surface/75 to-transparent backdrop-blur-[3px]"
          style={{
            WebkitMaskImage: 'linear-gradient(to right, black 35%, transparent 100%)',
            maskImage: 'linear-gradient(to right, black 35%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 sm:w-28 md:w-36 bg-gradient-to-l from-surface via-surface/75 to-transparent backdrop-blur-[3px]"
          style={{
            WebkitMaskImage: 'linear-gradient(to left, black 35%, transparent 100%)',
            maskImage: 'linear-gradient(to left, black 35%, transparent 100%)',
          }}
        />

        {/* Continuous right-to-left looping track */}
        <div className="authx-marquee-mask overflow-hidden">
          <div className="authx-marquee-track">
            <LogoItems prefix="track-a" />
            <LogoItems prefix="track-b" ariaHidden />
          </div>
        </div>
      </div>
    </section>
  );
}
