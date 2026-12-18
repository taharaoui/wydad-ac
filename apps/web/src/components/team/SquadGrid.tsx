'use client';

import Image from 'next/image';
import { useEffect, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Position } from '@/types';
import { JerseyFlipCard } from './JerseyFlipCard';

export interface SquadPlayer {
  id: string;
  name: string;
  number: number | null;
  /** Null for a CMS player whose position wasn't given */
  position: Position | null;
  photo?: string;
  /** First name(s) and last name as the club writes them (else split from `name`) */
  firstName?: string;
  lastName?: string;
  /** Back of the player's shirt, with his name and number (first team) */
  jersey?: { src: string; alt: string };
  /** Has a profile page at /team/{id} (first team); CMS players don't */
  profile?: boolean;
}

const POSITIONS: Position[] = ['goalkeeper', 'defender', 'midfielder', 'forward'];
type Filter = 'all' | Position;

/** Name particles that belong to the family name: "Abderrazak El Wadi" → "El Wadi" */
const SUFFIXES = new Set(['jr', 'sr', 'ii', 'iii']);
const PARTICLES = new Set(['el', 'al', 'ben', 'bel', 'ait', 'aït', 'ould', 'abou', 'bou', 'ibn', 'van', 'de', 'da', 'dos', 'du']);

/** First name(s) and family name: "El Mehdi Benabid" → ["El Mehdi", "Benabid"], "Ayman El Wafi" → ["Ayman", "El Wafi"] */
export function splitName(name: string): [string, string] {
  const words = name.trim().split(/\s+/);
  let start = words.length - 1;
  // "Fuller Jr": the suffix goes with the family name, which is then the whole name
  if (start > 0 && SUFFIXES.has(words[start].toLowerCase().replace('.', ''))) start--;
  while (start > 1 && PARTICLES.has(words[start - 1].toLowerCase())) start--;
  return [words.slice(0, start).join(' '), words.slice(start).join(' ')];
}

/** Portrait on a slanted backdrop, the crest when there is none, and the shirt number */
function PortraitTile({ player: p }: { player: SquadPlayer }) {
  return (
    <div className="relative aspect-[5/6] overflow-hidden">
      {/* Slanted backdrop */}
      <div className="absolute inset-x-[6%] bottom-0 h-[78%] -skew-x-[8deg] bg-surface-secondary transition-colors group-hover:bg-wydad-logo/15 rtl:skew-x-[8deg]" aria-hidden />
      {p.photo ? (
        <Image
          src={p.photo}
          alt=""
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-contain object-bottom transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        // No portrait yet: the crest stands in, never an invented photo
        <div className="absolute inset-x-0 bottom-[22%] flex justify-center" aria-hidden>
          <Image src="/images/wydad-crest.svg" alt="" width={96} height={122} className="h-auto w-[38%] opacity-25 grayscale transition-all duration-500 group-hover:opacity-60 group-hover:grayscale-0" />
        </div>
      )}
      {p.number != null && (
        <span className="absolute start-[12%] top-[26%] font-condensed text-6xl font-extrabold leading-none text-wydad-red/90" aria-hidden>
          {p.number}
        </span>
      )}
    </div>
  );
}

/** The card links to the player's profile when there is one */
function PlayerLink({ player, children }: { player: SquadPlayer; children: ReactNode }) {
  return player.profile === false ? (
    <div className="group block">{children}</div>
  ) : (
    <Link href={`/team/${player.id}`} className="group block">
      {children}
    </Link>
  );
}

function toCardPlayer(p: SquadPlayer) {
  const [firstName, lastName] = p.firstName && p.lastName ? [p.firstName, p.lastName] : splitName(p.name);
  return { id: p.id, firstName, lastName, number: p.number, position: p.position, back: p.jersey, profile: p.profile };
}

/** Portrait, first name(s) and family name; the section title gives the position */
function SquadCard({ player }: { player: SquadPlayer }) {
  const [first, last] = player.firstName && player.lastName ? [player.firstName, player.lastName] : splitName(player.name);
  return (
    <PlayerLink player={player}>
      <PortraitTile player={player} />
      <div className="mt-3">
        {first && <p className="text-sm text-fg-secondary">{first}</p>}
        <p className="font-condensed text-2xl font-extrabold uppercase leading-tight text-fg transition-colors group-hover:text-wydad-red">
          {player.number != null && <span className="sr-only">{player.number} </span>}
          {last}
        </p>
      </div>
    </PlayerLink>
  );
}

/**
 * Position filter + player cards in one section per line (goalkeepers, defenders, midfielders,
 * forwards), after psg.fr/mens-football/squad: portraits on a slanted backdrop, or (variant
 * "jersey", first team) JerseyFlipCards that turn from the club's front mockup (`front`, or
 * `goalkeeperFront` for goalkeepers) to each player's back. Players without a position close the list.
 */
export function SquadGrid({
  players,
  variant = 'portrait',
  front,
  goalkeeperFront,
}: {
  players: SquadPlayer[];
  variant?: 'portrait' | 'jersey';
  front?: string;
  /** Goalkeeper kit front, for players whose position is goalkeeper */
  goalkeeperFront?: string;
}) {
  const t = useTranslations('football');
  const tTeam = useTranslations('team');
  const [filter, setFilter] = useState<Filter>('all');
  // One card selected at a time (tap, keyboard): selecting another one deselects the previous
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Deep links from the menus: /team#goalkeeper etc.
  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash.slice(1) as Position;
      if (POSITIONS.includes(hash)) setFilter(hash);
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  const shown = filter === 'all' ? players : players.filter((p) => p.position === filter);
  const filters: { key: Filter; label: string }[] = [{ key: 'all', label: t('all') }, ...POSITIONS.map((p) => ({ key: p, label: tTeam(p) }))];
  const sections = [
    ...POSITIONS.map((pos) => ({ key: pos, title: tTeam(pos), players: shown.filter((p) => p.position === pos) })),
    { key: 'other', title: tTeam('no_position'), players: shown.filter((p) => !p.position) },
  ].filter((s) => s.players.length > 0);

  return (
    <div>
      <div role="group" aria-label={t('filter_label')} className="no-scrollbar -mx-4 flex gap-6 overflow-x-auto px-4 sm:gap-8">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={filter === f.key}
            onClick={() => {
              setFilter(f.key);
              history.replaceState(null, '', f.key === 'all' ? window.location.pathname : `#${f.key}`);
            }}
            className={`relative whitespace-nowrap py-2 font-condensed text-lg font-bold uppercase tracking-wide transition-colors ${
              filter === f.key ? 'text-fg' : 'text-fg-muted hover:text-fg'
            }`}
          >
            {f.label}
            {filter === f.key && <span className="absolute inset-x-0 -bottom-0.5 h-[3px] bg-fg" aria-hidden />}
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {/* `n` as a plain string: Node and browsers format Arabic digits differently */}
        {t('count', { count: shown.length, n: String(shown.length) })}
      </p>

      <div className="mt-10 space-y-16">
        {sections.map((s) => (
          <section key={s.key} aria-labelledby={s.title ? `squad-${s.key}` : undefined}>
            {s.title && (
              <h2
                id={`squad-${s.key}`}
                className="mb-8 flex items-baseline gap-3 border-t-[3px] border-wydad-red pt-4 font-condensed text-3xl font-extrabold uppercase italic leading-none text-fg rtl:not-italic sm:text-4xl"
              >
                {s.title}
                <span className="text-lg font-bold not-italic text-fg-muted">{String(s.players.length)}</span>
              </h2>
            )}
            <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
              {s.players.map((p) => (
                <li key={p.id}>
                  {variant === 'jersey' ? (
                    <JerseyFlipCard
                      player={toCardPlayer(p)}
                      front={p.position === 'goalkeeper' && goalkeeperFront ? goalkeeperFront : front}
                      selected={selectedId === p.id}
                      onToggle={() => setSelectedId((current) => (current === p.id ? null : p.id))}
                    />
                  ) : (
                    <SquadCard player={p} />
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
