/** Line icons for the store page (decorative: the text next to them carries the meaning) */

const base = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

/** Points along the reading direction (flips in Arabic) */
export function ArrowIcon({ className = '' }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="2.25" className={`shrink-0 rtl:-scale-x-100 ${className}`} {...base}>
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

export function ArrowDownIcon({ className = '' }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="2.25" className={`shrink-0 ${className}`} {...base}>
      <path d="M12 4v15M6 13l6 6 6-6" />
    </svg>
  );
}

/** Opens elsewhere (new tab) */
export function ExternalIcon({ className = '' }: { className?: string }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" strokeWidth="2.25" className={`shrink-0 rtl:-scale-x-100 ${className}`} {...base}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export function PinIcon({ className = '' }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" strokeWidth="2" className={`shrink-0 ${className}`} {...base}>
      <path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

export function InstagramIcon({ className = '' }: { className?: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="1.9" className={`shrink-0 ${className}`} {...base}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
