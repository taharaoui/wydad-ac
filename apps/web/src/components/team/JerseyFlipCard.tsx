'use client';

import Image from 'next/image';
import { useRef, type MouseEvent, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Position } from '@/types';

export interface JerseyCardPlayer {
  id: string;
  firstName: string;
  lastName: string;
  number: number | null;
  position: Position | null;
  /** Back of the player's shirt (name and number), when there is one */
  back?: { src: string; alt: string };
  /** Has a profile page at /team/{id} */
  profile?: boolean;
  /** Position as shown, when it isn't one of football's (basketball) */
  positionLabel?: string;
  /**
   * Lettering the site prints on a blank kit (basketball): the name and number on the back, the
   * number on the front. Image models garble lettering, so it isn't baked into the mockups.
   */
  print?: { name: string; number: number | null };
}

const SIZES = '(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw';
/** Soft floor shadow under the cut-out shirt (the mockups have a transparent background) */
const SHIRT = 'object-contain [filter:drop-shadow(0_10px_8px_rgb(0_0_0/0.12))]';

/**
 * Name and number printed on a blank basketball kit, placed in fractions of the 4:5 mockup (the
 * card has the same ratio, so they follow the shirt at every size). Measured on
 * public/assets/jerseys/basketball-*.webp.
 */
function Print({ side, name, number }: { side: 'front' | 'back'; name: string; number: number | null }) {
  const lettering = 'absolute inset-x-0 text-center font-condensed font-extrabold uppercase leading-none text-white [text-shadow:0_0.15cqw_0.3cqw_rgb(0_0_0/0.25)]';
  return (
    <span className="absolute inset-0 [container-type:size]" aria-hidden>
      {side === 'back' && (
        <span className={`${lettering} top-[17.5%] mx-auto max-w-[34%] truncate text-[4.6cqw] tracking-[0.06em]`}>{name}</span>
      )}
      {number != null && (
        <span className={`${lettering} ${side === 'back' ? 'top-[23%] text-[27cqw]' : 'top-[31%] text-[15cqw]'} tracking-[-0.02em] [font-variant-numeric:lining-nums]`}>{number}</span>
      )}
    </span>
  );
}

/** Neutral shirt with the number, for a player when the club's front mockup is missing */
function ShirtPlaceholder({ number }: { number: number | null }) {
  return (
    <svg viewBox="0 0 160 200" className="absolute inset-0 h-full w-full" aria-hidden>
      <path d="M62 22 L40 28 L12 50 L24 86 L42 78 L42 178 L118 178 L118 78 L136 86 L148 50 L120 28 L98 22 Q80 36 62 22 Z" fill="#d2d4d8" />
      {number != null && (
        <text x="80" y="136" textAnchor="middle" className="fill-white font-condensed font-extrabold" style={{ fontSize: 62 }}>
          {number}
        </text>
      )}
    </svg>
  );
}

/** The profile link wraps the footer (name, number, position, chevron) when the player has a page */
function FooterLink({ player, children }: { player: JerseyCardPlayer; children: ReactNode }) {
  const className = 'mt-3 block rounded-sm';
  return player.profile === false ? (
    <div className={className}>{children}</div>
  ) : (
    <Link href={`/team/${player.id}`} className={className}>
      {children}
    </Link>
  );
}

/**
 * Squad card, after psg.fr's squad page in Wydad colours. Default: the club's match-day front over a
 * light grey slanted shape, the number, first and last name and the position underneath. Selected
 * (mouse hover, or a tap / Enter / Space on the shirt): the shirt turns to the player's back, the
 * shape turns red, the number fades while the name slides into its place, and a chevron appears.
 * A player without a back gets the same card without the turn.
 *
 * The shirt area is the toggle button and the footer the profile link, so the two never conflict. A
 * mouse click on the shirt does nothing: hovering already selects it.
 */
export function JerseyFlipCard({ player, front, selected, onToggle }: { player: JerseyCardPlayer; front?: string; selected: boolean; onToggle: () => void }) {
  const t = useTranslations('football');
  const tHeader = useTranslations('header');
  const pointer = useRef<string>('');
  const fullName = `${player.firstName} ${player.lastName}`.trim();
  const turns = Boolean(front && player.back);
  const shown = front ?? player.back?.src;
  const positionText = player.positionLabel ?? (player.position ? tHeader(`pos_${player.position}`) : null);
  const position = positionText && (
    <>
      {positionText}
      <span className="jfc-chevron inline-flex" aria-hidden>
        <svg viewBox="0 0 16 16" className="h-4 w-4 text-wydad-red rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 3.5 10.5 8 6 12.5" />
        </svg>
      </span>
    </>
  );

  const toggle = (e: MouseEvent) => {
    // A keyboard press has no pointer (detail 0); a mouse click is left to hovering
    if (e.detail !== 0 && pointer.current === 'mouse') return;
    onToggle();
  };

  return (
    <div className="jfc" data-selected={selected}>
      <button
        type="button"
        aria-pressed={selected}
        aria-label={turns ? t('jersey_flip', { name: fullName }) : t('card_select', { name: fullName })}
        onPointerDown={(e) => (pointer.current = e.pointerType)}
        onClick={toggle}
        className="relative block aspect-[4/5] w-full cursor-default touch-manipulation"
      >
        {/* Slanted shape behind the lower part of the shirt: grey, red when selected */}
        <span className="jfc-shape absolute inset-x-[7%] bottom-0 h-1/2 -skew-x-[9deg] rtl:skew-x-[9deg]" aria-hidden />
        {turns ? (
          <span className="absolute inset-0 [perspective:1400px]" aria-hidden>
            <span className="jfc-turn relative block h-full w-full">
              <span className="jfc-face jfc-front absolute inset-0">
                <Image src={front!} alt="" fill sizes={SIZES} className={SHIRT} />
                {player.print && <Print side="front" name={player.print.name} number={player.print.number} />}
              </span>
              <span className="jfc-face jfc-back absolute inset-0">
                <Image src={player.back!.src} alt="" fill sizes={SIZES} className={SHIRT} />
                {player.print && <Print side="back" name={player.print.name} number={player.print.number} />}
              </span>
            </span>
          </span>
        ) : shown ? (
          <Image src={shown} alt="" fill sizes={SIZES} className={SHIRT} aria-hidden />
        ) : (
          <ShirtPlaceholder number={player.number} />
        )}
        {/* Touch screens: a hint that the shirt turns (mouse users just hover) */}
        {turns && (
          <span className="absolute end-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-black shadow-md can-hover:hidden" aria-hidden>
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" />
              <path d="M21 3v5h-5" />
              <path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" />
              <path d="M3 21v-5h5" />
            </svg>
          </span>
        )}
      </button>

      <FooterLink player={player}>
        <div className="grid grid-cols-[var(--num)_minmax(0,1fr)] items-start gap-x-[var(--gap)] sm:grid-cols-[var(--num)_minmax(0,1fr)_auto]">
          {/* Fades when selected, but stays in the text read by screen readers */}
          <span className="jfc-number font-condensed text-[2.6rem] font-extrabold italic leading-[0.85] text-wydad-red rtl:not-italic sm:text-[3.4rem]">
            {player.number}
          </span>
          <span className="jfc-names block min-w-0">
            <span className="block font-condensed text-xs font-bold uppercase tracking-[0.08em] text-fg-secondary sm:text-sm">{player.firstName}</span>
            <span className="block font-condensed text-xl font-extrabold uppercase leading-[1.02] text-fg [overflow-wrap:anywhere] sm:text-2xl">{player.lastName}</span>
            {/* Phones: the position sits under the name and slides with it */}
            {position && <span className="mt-1 flex items-center gap-1 text-xs text-fg-muted sm:hidden">{position}</span>}
          </span>
          {/* Wider screens: the position on the right, the chevron under it */}
          {position && <span className="hidden flex-col items-end gap-1.5 text-sm text-fg-muted sm:flex">{position}</span>}
        </div>
      </FooterLink>
    </div>
  );
}
