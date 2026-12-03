import { cn } from '@/lib/utils';

/**
 * Odyssey brand mark: an astrolabe bezel crossed by a subtle meridian horizon
 * arc and a faceted compass needle pointing northeast. Uses `currentColor` for
 * the primary frame and `text-accent` for the leading needle half so it adapts
 * seamlessly to every Odyssey palette and light/dark mode.
 */
export default function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={cn('text-primary', className)}
    >
      {/* Astrolabe bezel with an opening at the northeast bearing */}
      <path
        d="M19.8 6.4A9.6 9.6 0 1 0 21.6 8.2"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      {/* Cardinal ticks */}
      <path
        d="M14 2.1v2M25.9 14h-2M14 25.9v-2M2.1 14h2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Subtle horizon / folio arc */}
      <path
        d="M6.2 17.2c2.3-2.1 5-3.2 7.8-3.2s5.5 1.1 7.8 3.2"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* Faceted compass needle: accent north-east tip + primary south-west tail */}
      <path d="M19.4 8.6 15.6 15.6 12.4 12.4Z" fill="currentColor" className="text-accent" />
      <path d="M8.6 19.4 15.6 15.6 12.4 12.4Z" fill="currentColor" />
      {/* Center pivot */}
      <circle cx="14" cy="14" r="1.25" fill="hsl(var(--background))" />
    </svg>
  );
}
