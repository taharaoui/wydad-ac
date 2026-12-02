/** A trophy outline standing in for a photo not provided yet (decorative) */
export function TrophyOutline({ className, strokeWidth = 1.6 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 64 96" fill="none" stroke="#d9a566" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M16 8h32v20c0 10-7 18-16 18S16 38 16 28z" />
      <path d="M16 14H6c0 12 4 18 12 20M48 14h10c0 12-4 18-12 20" />
      <path d="M32 46v18M26 64h12v16H26zM22 84h20" />
    </svg>
  );
}
