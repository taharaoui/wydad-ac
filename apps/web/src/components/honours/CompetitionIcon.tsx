import { BotolaIcon } from './BotolaIcon';
import { CafSuperCupIcon } from './CafSuperCupIcon';
import { CafTrophyIcon } from './CafTrophyIcon';
import { ThroneCupIcon } from './ThroneCupIcon';

/**
 * Filled trophies: the club's own drawings of the league plate and the Throne Cup (football and
 * basketball), the CAF Champions League's and Super Cup's trophies; otherwise a cup with handles
 * for national titles and a tall cup for international ones. Colour and size come from `className`.
 */
export function CompetitionIcon({ id, scope, className = '' }: { id: string; scope: 'national' | 'international'; className?: string }) {
  if (id === 'caf-champions-league') return <CafTrophyIcon className={className} />;
  if (id === 'caf-super-cup') return <CafSuperCupIcon className={className} />;
  // The league and the Throne Cup: the same trophies for football and basketball
  if (id === 'botola' || id === 'basket-championship') return <BotolaIcon className={className} />;
  if (id === 'throne-cup' || id === 'basket-throne-cup') return <ThroneCupIcon className={className} />;
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className={className}>
      {scope === 'national' ? (
        <path
          fillRule="evenodd"
          d="M7 2h10v2h4v3a5 5 0 0 1-4.6 5A5 5 0 0 1 13 14.9V18h3v4H8v-4h3v-3.1A5 5 0 0 1 7.6 12 5 5 0 0 1 3 7V4h4V2Zm0 4H5v1a3 3 0 0 0 2 2.8V6Zm10 0v3.8A3 3 0 0 0 19 7V6h-2Z"
        />
      ) : (
        <path d="M8 2h8c0 3.2-.8 5.6-1.8 7.5A4 4 0 0 1 16 13c0 1.9-1.3 3.4-3 3.9V19h3v3H8v-3h3v-2.1c-1.7-.5-3-2-3-3.9a4 4 0 0 1 1.8-3.5C8.8 7.6 8 5.2 8 2Z" />
      )}
    </svg>
  );
}
