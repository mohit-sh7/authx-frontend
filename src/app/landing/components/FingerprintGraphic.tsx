import type { CSSProperties } from 'react';

interface FingerprintGraphicProps {
  /** Incrementing key to replay the SVG stroke generation animation */
  animationKey?: number;
  size?: number;
  scanning?: boolean;
  /** Slowly reveals ridge-by-ridge in a continuous biometric emergence loop */
  slowLoop?: boolean;
  /** Pause animation until scrolled into view */
  active?: boolean;
  className?: string;
}

/**
 * Anatomically balanced biometric fingerprint ridges on a 100x100 grid,
 * ordered from inner core outward so the fingerprint materializes naturally.
 */
const FINGERPRINT_RIDGES = [
  // Core loop
  { d: 'M 50 40 C 46 40 44 43 44 48 L 44 56 C 44 60.5 46.5 63.5 50 63.5 C 53.5 63.5 56 60.5 56 56 L 56 49', len: 52, delay: 0 },
  // Inner ring (top + bottom minutiae)
  { d: 'M 39.5 58 L 39.5 47 C 39.5 39 44.2 34 50 34 C 55.8 34 60.5 39 60.5 47 L 60.5 55', len: 68, delay: 180 },
  { d: 'M 40.5 63.5 C 42.5 67.5 46 69.5 50 69.5 C 54.5 69.5 58 66.5 59.8 61.5', len: 30, delay: 320 },
  // Mid-inner ring
  { d: 'M 34.5 61.5 C 34 57 34 51.5 34 46 C 34 35 41.2 28 50 28 C 58.8 28 66 35 66 46 L 66 51', len: 92, delay: 460 },
  { d: 'M 65.5 57.5 C 64.8 66 59 75.5 50 75.5 C 44 75.5 39 72.5 36.2 67.5', len: 46, delay: 620 },
  // Mid-outer ring
  { d: 'M 28.8 65.5 C 28 59.5 28 52 28 45 C 28 31.5 37.8 22 50 22 C 55 22 59.8 23.6 63.5 26.8', len: 82, delay: 780 },
  { d: 'M 67.8 31.5 C 70.5 35.5 72 40.5 72 46 C 72 56 70.8 63.5 67.8 69.5', len: 48, delay: 940 },
  { d: 'M 32.8 73.8 C 37.2 79 43.2 81.8 50 81.8 C 56 81.8 61.8 79 65.2 74.5', len: 42, delay: 1080 },
  // Outer ring
  { d: 'M 23 57.5 C 22 52.5 22 47 22 43 C 22 27 34.2 16 50 16 C 65.8 16 78 27 78 43 C 78 47 77.8 51 77.2 55', len: 120, delay: 1220 },
  { d: 'M 24.8 64.5 C 26.5 70.5 29.2 75.8 33.2 79.8', len: 24, delay: 1380 },
  { d: 'M 75.8 62 C 74.2 70 70.8 76.8 65.2 81.8', len: 28, delay: 1480 },
  { d: 'M 39.5 85.2 C 42.8 86.8 46.2 87.5 50 87.5 C 54 87.5 57.5 86.8 60.8 85.2', len: 26, delay: 1580 },
  // Crown & outer flanks
  { d: 'M 31 19.2 C 36.5 13 43 10.5 50 10.5 C 57 10.5 63.5 13 69 19.2', len: 48, delay: 1700 },
  { d: 'M 16.8 51 C 16.2 47 16.2 42.5 16.8 38 C 18.2 30 21.8 24 26.5 19.8', len: 42, delay: 1820 },
  { d: 'M 73.5 19.8 C 78.2 24 81.8 30 83.2 38 C 83.8 42.5 83.8 48 83.2 53', len: 42, delay: 1920 },
] as const;

export function FingerprintGraphic({
  animationKey = 0,
  size = 28,
  scanning = true,
  slowLoop = false,
  active = true,
  className = '',
}: FingerprintGraphicProps) {
  const strokeWidth = size >= 56 ? 2.6 : 3.4;

  return (
    <div
      className={`relative inline-flex items-center justify-center overflow-hidden ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        key={animationKey}
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-primary"
      >
        {/* Subtle recessed guide ridges underneath */}
        {FINGERPRINT_RIDGES.map((ridge, idx) => (
          <path
            key={`bg-${idx}`}
            d={ridge.d}
            stroke="currentColor"
            strokeOpacity="0.16"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        ))}

        {/* Progressively emerging emerald ridges */}
        {active &&
          FINGERPRINT_RIDGES.map((ridge, idx) => (
            <path
              key={`fg-${idx}`}
              d={ridge.d}
              stroke="currentColor"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              className={slowLoop ? 'authx-fp-ridge-slow' : 'authx-fp-ridge'}
              style={
                {
                  '--fp-len': ridge.len,
                  animationDelay: `${slowLoop ? ridge.delay : Math.round(ridge.delay * 0.45)}ms`,
                } as CSSProperties
              }
            />
          ))}
      </svg>

      {scanning && (
        <span
          className={`${
            slowLoop ? 'authx-scan-sweep inset-y-0 h-full' : 'authx-scan-line top-1/2 h-[2px]'
          } pointer-events-none absolute inset-x-0 flex items-center`}
        >
          <span className="w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_8px_rgba(0,232,164,0.85)]" />
        </span>
      )}
    </div>
  );
}
