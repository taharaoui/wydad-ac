'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { CafTrophyIcon } from './CafTrophyIcon';
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';

export interface HonoursCompetition {
  id: string;
  name: string;
  scope: 'national' | 'international';
  /** Year of each title won (a season counts in the year it ended) */
  years: number[];
}

export interface HonoursSport {
  key: 'football' | 'basket';
  competitions: HonoursCompetition[];
}

export interface ShelfTrophy {
  id: string;
  src: string;
  mask: string;
  alt: string;
  /** Silhouette inside the render: left, top, right, bottom, as fractions of the image */
  box: [number, number, number, number];
  /** Relative to the tallest trophy on the shelf (1) */
  height: number;
  /** Width / height of the render */
  aspect: number;
}

/**
 * The museum wall (generated with Higgsfield, empty: the trophies are the club's own renders, set on
 * it here). Measured on the image: the lit niche starts at 35.5% of its height and the trophies
 * stand on the shelf's surface at 63.5%. The photo is filled from its top down to 76% of its
 * height, and cropped at both sides to the shape of its column.
 */
const WALL = { src: '/images/honours/museum-wall.webp', ratio: 1520 / 2688 };
const NICHE_TOP = 0.355;
const SHELF_LINE = 0.635;
const CROP = 0.76;
/** The tallest trophy, as a share of the niche's height (the LED strip stays clear above it) */
const TALLEST = 0.8;
/** Share of the shelf's width the trophies may take together, so they always fit with air between */
const FILL = 0.8;

/**
 * The home museum's interactive part: the trophies on the shelf, then the titles per competition up
 * to the year chosen on the slider. Moving back in time dims the trophies not yet won; pointing at a
 * competition lights its trophy.
 */
export function HonoursPanel({ sports, shelf, currentYear, cta }: { sports: HonoursSport[]; shelf: ShelfTrophy[]; currentYear: number; cta: ReactNode }) {
  const t = useTranslations('museum');
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [sportKey, setSportKey] = useState<HonoursSport['key']>(sports[0].key);
  const [year, setYear] = useState(currentYear);
  const [lit, setLit] = useState<string | null>(null);

  const sport = sports.find((s) => s.key === sportKey) ?? sports[0];
  const longest = sports.reduce((a, b) => (b.competitions.length > a.competitions.length ? b : a));
  const allYears = sport.competitions.flatMap((c) => c.years);
  const firstYear = allYears.length ? Math.min(...allYears) : currentYear;
  const counts = sport.competitions.map((c) => ({ ...c, count: c.years.filter((y) => y <= year).length }));
  const shown = counts.filter((c) => c.count > 0);
  const most = Math.max(1, ...shown.map((c) => c.count));
  const football = sports.find((s) => s.key === 'football');
  // The shelf holds the football trophies: on the basketball tab it shows them as they are today
  const titlesOf = (trophy: string) =>
    (football?.competitions.find((c) => c.id === trophy)?.years ?? []).filter((y) => y <= (sportKey === 'football' ? year : currentYear)).length;

  const choose = (key: HonoursSport['key'], focus = false) => {
    setSportKey(key);
    setYear(currentYear);
    setLit(null);
    if (focus) tabs.current[sports.findIndex((s) => s.key === key)]?.focus();
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
    let next: number | undefined;
    if (step) next = (index + step + sports.length) % sports.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = sports.length - 1;
    if (next === undefined) return;
    e.preventDefault();
    choose(sports[next].key, true);
  };

  const onRangeKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const step = { PageUp: 10, PageDown: -10 }[e.key];
    if (!step) return;
    e.preventDefault();
    setYear((y) => Math.min(currentYear, Math.max(firstYear, y + step)));
  };

  // The tallest trophy's height: set by the niche's height (cqh of the photo), and capped by the
  // photo's visible width (cqw) so the whole row always fits on the shelf
  const niche = ((SHELF_LINE - NICHE_TOP) / CROP) * 100;
  const silhouette = (s: ShelfTrophy) => ((s.box[2] - s.box[0]) * s.aspect) / (s.box[3] - s.box[1]);
  const rowWidth = shelf.reduce((sum, s) => sum + s.height * silhouette(s), 0);
  const tallest = `min(${TALLEST * niche}cqh, ${(FILL * 100) / rowWidth}cqw)`;
  const pct = currentYear > firstYear ? (year - firstYear) / (currentYear - firstYear) : 1;

  return (
    <div className="mt-8 lg:mt-10">
      <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_25rem] xl:gap-12">
        {/* The photo of the museum wall, on its own: as tall as the records beside it */}
        <div className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] xl:aspect-auto xl:h-full xl:min-h-[28rem]" style={{ containerType: 'size' }}>
          <div
            className="absolute left-1/2 top-0 -translate-x-1/2"
            style={{ width: `max(100%, ${100 / (WALL.ratio * CROP)}cqh)`, aspectRatio: `${1 / WALL.ratio}` }}
          >
            <Image src={WALL.src} alt="" fill sizes="(min-width: 1280px) 1500px, 150vw" className="object-cover" />

        <ul
          className="absolute flex items-end justify-evenly"
          style={{ top: `${NICHE_TOP * 100}%`, bottom: `${(1 - SHELF_LINE) * 100}%`, insetInline: 'calc((100% - 100cqw) / 2 + max(12px, 6cqw))' }}
        >
          {shelf.map((s) => {
            const [x0, y0, x1, y1] = s.box;
            const titles = titlesOf(s.id);
            // Not won yet at the chosen year: its light is off. Another competition pointed at: dimmed
            const light = titles === 0 ? 'brightness-[0.3] saturate-[0.3]' : lit !== null && lit !== s.id ? 'brightness-[0.55]' : '';
            const mask = `url(${s.mask}) center / 100% 100% no-repeat`;
            const inner = (s.height / (y1 - y0)) * s.aspect;
            return (
              <li key={s.id} className="relative shrink-0" style={{ width: `calc(${tallest} * ${s.height * silhouette(s)})`, height: `calc(${tallest} * ${s.height})` }}>
                {/* Where it touches the shelf */}
                <div
                  aria-hidden
                  className="absolute -bottom-[0.5cqh] left-1/2 h-[1.6cqh] w-[115%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(0_0_0/0.6),transparent)]"
                />
                {/* Its shadow on the back wall, from the light above */}
                {/* Clipped at its base: nothing of the render's own display stand shows under it */}
                <div className="absolute inset-0 [clip-path:inset(-50%_-50%_0_-50%)] [filter:drop-shadow(0_0.9cqh_1.4cqh_rgb(8_12_16/0.4))]">
                  <div
                    className={`absolute transition-[filter] duration-500 motion-reduce:transition-none ${light}`}
                    style={{
                      width: `${100 / (x1 - x0)}%`,
                      height: `${100 / (y1 - y0)}%`,
                      left: `${(-x0 / (x1 - x0)) * 100}%`,
                      top: `${(-y0 / (y1 - y0)) * 100}%`,
                      mask,
                      WebkitMask: mask,
                    }}
                  >
                    <Image
                      src={s.src}
                      alt={s.alt}
                      fill
                      sizes={`(min-width: 1024px) ${Math.ceil(inner * 260)}px, ${Math.ceil(inner * 100)}px`}
                      className="object-cover"
                    />
                    {/* The niche's cool light from above: brighter at the top, falling off at the base */}
                    <div aria-hidden className="absolute inset-0 bg-[#c4d3e2] opacity-[0.14] mix-blend-color" />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-b from-[rgb(226_236_246/0.45)] via-transparent to-[rgb(8_12_18/0.5)] mix-blend-soft-light"
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
          </div>
        </div>

        {/* The records, beside the photo */}
        <div className="mt-8 flex flex-col xl:mt-0">
          <div role="tablist" aria-label={t('home_sports')} className="flex h-12 shrink-0 rounded-full bg-[#f1f1ef]">
            {sports.map((s, i) => {
              const selected = s.key === sportKey;
              return (
                <button
                  key={s.key}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${s.key}`}
                  aria-selected={selected}
                  aria-controls={`${id}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => choose(s.key)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={`flex-1 rounded-full text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wydad-red focus-visible:ring-offset-2 ${
                    selected ? 'bg-wydad-red text-white' : 'text-fg-secondary hover:text-fg'
                  }`}
                >
                  {t(s.key === 'football' ? 'home_football' : 'home_basket')}
                </button>
              );
            })}
          </div>

          <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${sportKey}`} className="grid flex-1">
            {/* On wide screens the longest list, invisible, keeps the column (and the photo) the same height from one tab to the other */}
            <div aria-hidden className="invisible col-start-1 row-start-1 hidden flex-col xl:flex">
              <StatGrid competitions={longest.competitions} />
              <div className="h-[4.75rem]" />
            </div>

            <div className="col-start-1 row-start-1 flex flex-col">
              {sport.competitions.length === 0 ? (
                <p className="mt-8 max-w-md text-sm leading-relaxed text-fg-secondary">{t('home_basket_empty')}</p>
              ) : (
                <>
                  {/* This sport's full list, invisible, keeps the slider in place while the year changes */}
                  <div className="grid">
                    <ul className={`col-start-1 row-start-1 content-start ${GRID}`}>
                      {shown.map((c) => (
                        <Stat key={c.id} id={c.id} name={c.name} scope={c.scope} count={c.count} share={c.count / most} onLight={(on) => setLit(on ? c.id : null)} />
                      ))}
                    </ul>
                    <div aria-hidden className="invisible col-start-1 row-start-1">
                      <StatGrid competitions={sport.competitions} />
                    </div>
                  </div>

                  <div className="mt-auto pt-8">
                    <div className="relative h-11">
                      <input
                        type="range"
                        min={firstYear}
                        max={currentYear}
                        step={1}
                        value={year}
                        onChange={(e) => setYear(Number(e.target.value))}
                        onKeyDown={onRangeKey}
                        aria-label={t('home_year')}
                        aria-valuetext={t('home_year_value', { year })}
                        className="honours-range peer absolute inset-0 h-11 w-full"
                        style={{ '--fill': `calc(48px + ${pct} * (100% - 96px))` } as CSSProperties}
                      />
                      {/* The thumb as drawn: the year in a framed box, between its arrows */}
                      <span
                        aria-hidden
                        className="pointer-events-none absolute top-1/2 flex h-11 w-24 -translate-y-1/2 items-center justify-between rounded-xl border-2 border-wydad-red bg-white px-2 text-[17px] font-bold text-fg [font-variant-numeric:tabular-nums] peer-focus-visible:ring-2 peer-focus-visible:ring-wydad-red peer-focus-visible:ring-offset-2"
                        style={{ insetInlineStart: `calc(${pct} * (100% - 96px))` }}
                      >
                        <Chevron />
                        {year}
                        <Chevron flip />
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10">{cta}</div>
    </div>
  );
}

const GRID = 'mt-8 grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-3 sm:gap-x-10 lg:grid-cols-5 xl:grid-cols-2 xl:gap-x-8 xl:gap-y-5';

/** Every competition at its full count: the space the list can take (rendered invisible) */
function StatGrid({ competitions }: { competitions: HonoursCompetition[] }) {
  return (
    <ul className={GRID}>
      {competitions.map((c) => (
        <Stat key={c.id} id={c.id} name={c.name} scope={c.scope} count={c.years.length} share={1} />
      ))}
    </ul>
  );
}

function Stat({ id, name, scope, count, share, onLight }: { id: string; name: string; scope: HonoursCompetition['scope']; count: number; share: number; onLight?: (on: boolean) => void }) {
  return (
    <li onMouseEnter={() => onLight?.(true)} onMouseLeave={() => onLight?.(false)}>
      <div className="flex items-center gap-2">
        <CompetitionIcon id={id} scope={scope} />
        <span aria-hidden className="font-body text-[2.1rem] font-extrabold leading-none tracking-tight text-fg [font-variant-numeric:tabular-nums]">
          <Counter value={count} />
        </span>
        <span className="sr-only">{count}, </span>
      </div>
      <p className="mt-2 text-[14px] font-medium leading-snug text-fg">{name}</p>
      <div aria-hidden className="mt-1.5 h-[5px] rounded-full bg-fg-muted/60 transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${Math.max(share * 100, 6)}%` }} />
    </li>
  );
}

/**
 * Filled trophies: the CAF Champions League's own trophy for it, otherwise a cup with handles for
 * national titles and a tall cup for international ones
 */
function CompetitionIcon({ id, scope }: { id: string; scope: HonoursCompetition['scope'] }) {
  if (id === 'caf-champions-league') return <CafTrophyIcon className="h-8 w-8 shrink-0 text-[#A61F24]" />;
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8 shrink-0 text-[#A61F24]">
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

function Chevron({ flip = false }: { flip?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} className={`h-3.5 w-3.5 text-fg-muted ${flip ? 'rotate-180 rtl:rotate-0' : 'rtl:rotate-180'}`}>
      <path d="M10 3 5 8l5 5" />
    </svg>
  );
}

/** A number that runs to its new value (at once with reduced motion) */
function Counter({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);

  useEffect(() => {
    const start = from.current;
    if (start === value) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      from.current = value;
      setShown(value);
      return;
    }
    const began = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const p = Math.min(1, (now - began) / 450);
      const v = Math.round(start + (value - start) * (1 - (1 - p) ** 3));
      from.current = v;
      setShown(v);
      if (p < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{shown}</>;
}
