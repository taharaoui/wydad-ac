'use client';

import Image from 'next/image';
import { useRef, useState, type KeyboardEvent } from 'react';
import { TrophyLight } from './TrophyLight';

export interface IntlSlide {
  id: string;
  name: string;
  gallery: string;
  count: number;
  titles: string;
  seasons: string[];
  /** A photo of the trophy, or the club's pennant; none for some trophies, told in type alone */
  image?: { src: string; width: number; height: number; mask?: string; alt: string; kind: 'photo' | 'pennant' };
}

interface Labels {
  region: string;
  prev: string;
  next: string;
  /** "Trophy {n} of {total}", already formatted per slide */
  positions: string[];
}

/**
 * The trophies of a room (national or international), one per screen, the trophy standing large behind its name.
 * Scroll snapping gives touch swipe; the arrows, the indicator and the keyboard (left / right, home /
 * end, when the slider has focus) move one trophy at a time, mirrored in RTL.
 */
export function InternationalSlider({ slides, labels }: { slides: IntlSlide[]; labels: Labels }) {
  const track = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(0);

  const step = () => {
    const [a, b] = items.current;
    return a && b ? Math.abs(b.offsetLeft - a.offsetLeft) : track.current?.clientWidth || 1;
  };
  const rtl = () => !!track.current && getComputedStyle(track.current).direction === 'rtl';

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(slides.length - 1, i));
    setActive(next);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: next * step() * (rtl() ? -1 : 1), behavior: reduce ? 'auto' : 'smooth' });
  };

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const i = Math.min(slides.length - 1, Math.round(Math.abs(el.scrollLeft) / step()));
    if (i !== active) setActive(i);
  };

  const onKey = (e: KeyboardEvent) => {
    // Arrows follow the reading direction: in RTL the right arrow goes back
    const forward = rtl() ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl() ? 'ArrowRight' : 'ArrowLeft';
    const to = e.key === forward ? active + 1 : e.key === back ? active - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? slides.length - 1 : null;
    if (to === null) return;
    e.preventDefault();
    go(to);
  };

  const pad = (n: number) => String(n).padStart(2, '0');
  const arrow = 'flex h-12 w-12 items-center justify-center border border-museum-ivory/25 text-museum-ivory transition-colors hover:border-museum-champagne hover:text-museum-champagne focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-museum-champagne disabled:pointer-events-none disabled:opacity-30';

  return (
    <div role="region" aria-roledescription="carousel" aria-label={labels.region}>
      <div
        ref={track}
        onScroll={onScroll}
        onKeyDown={onKey}
        tabIndex={0}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-museum-champagne/60"
      >
        <ul className="flex w-full">
          {slides.map((s, i) => (
            <li
              key={s.id}
              ref={(el) => {
                items.current[i] = el;
              }}
              role="group"
              aria-roledescription="slide"
              aria-label={labels.positions[i]}
              className="relative isolate flex min-h-[78svh] w-full shrink-0 snap-start items-end overflow-hidden sm:min-h-[640px]"
            >
              {/* The trophy, large, standing at the far side of the room */}
              {s.image ? (
                <div className="pointer-events-none absolute inset-y-0 end-0 -z-10 flex w-full items-center justify-center sm:w-3/5 sm:justify-end sm:pe-[6%]">
                  {s.image.kind === 'photo' && s.image.mask ? (
                    // The rebuilt trophies stand on black: `lighten` and a soft oval mask melt it into the hall, under the moving light
                    <TrophyLight
                      src={s.image.src}
                      width={s.image.width}
                      height={s.image.height}
                      mask={s.image.mask}
                      alt={s.image.alt}
                      sizes="(min-width: 640px) 420px, 70vw"
                      delay={i * 0.8}
                      className="h-[52svh] opacity-50 mix-blend-lighten [mask-image:radial-gradient(ellipse_closest-side,black_70%,transparent)] sm:h-[560px] sm:opacity-95"
                    />
                  ) : (
                  <Image
                    src={s.image.src}
                    alt={s.image.alt}
                    width={s.image.width}
                    height={s.image.height}
                    sizes="(min-width: 640px) 420px, 70vw"
                    loading="lazy"
                    // The photos stand on black: `lighten` and a soft oval mask melt their backdrop into the hall
                    className={`w-auto ${s.image.kind === 'photo' ? 'h-[52svh] opacity-50 mix-blend-lighten [mask-image:radial-gradient(ellipse_closest-side,black_62%,transparent)] sm:h-[560px] sm:opacity-95' : 'h-[46svh] opacity-30 drop-shadow-[0_30px_40px_rgb(0_0_0/0.6)] sm:h-[460px] sm:opacity-85'}`}
                  />
                  )}
                </div>
              ) : (
                // No image yet: the count itself, engraved large, holds the wall
                <p className="pointer-events-none absolute inset-y-0 end-0 -z-10 flex items-center pe-[6%] font-serif text-[clamp(14rem,40vw,30rem)] font-medium leading-none text-museum-champagne/[0.07] lining-nums" aria-hidden>
                  {s.count}
                </p>
              )}
              <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-museum-hall via-museum-hall/40 to-transparent sm:bg-gradient-to-r sm:from-museum-hall sm:via-museum-hall/70 rtl:sm:bg-gradient-to-l" aria-hidden />

              <div className="w-full px-5 pb-28 sm:max-w-[55%] sm:px-8 sm:pb-32 lg:ps-[max(2rem,calc((100vw-80rem)/2+2rem))]">
                <p className="font-body text-[11px] font-medium uppercase tracking-[0.36em] text-museum-champagne sm:text-xs rtl:tracking-normal">{s.gallery}</p>
                <p className="mt-6 font-serif text-[6.5rem] font-medium leading-[0.8] text-museum-ivory sm:text-[9rem] lining-nums">
                  {s.count}
                </p>
                <h3 className="mt-5 font-serif text-3xl font-medium leading-tight sm:text-5xl">{s.name}</h3>
                <p className="sr-only">{s.titles}</p>
                <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1.5 font-body text-sm tabular-nums text-museum-ivory/70">
                  {s.seasons.map((season) => (
                    <li key={season}>
                      <bdi dir="ltr">{season}</bdi>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Position and controls, under the room */}
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-5 pb-20 sm:px-8 sm:pb-28">
        <p className="font-serif text-2xl tabular-nums text-museum-ivory lining-nums" dir="ltr" aria-live="polite">
          <span className="sr-only">{labels.positions[active]}</span>
          <span aria-hidden>
            {pad(active + 1)} <span className="text-museum-ivory/40">/ {pad(slides.length)}</span>
          </span>
        </p>
        <div className="relative h-px flex-1 bg-museum-ivory/15" aria-hidden>
          <span
            className="absolute inset-y-0 start-0 bg-museum-champagne transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${((active + 1) / slides.length) * 100}%` }}
          />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label={labels.prev} className={arrow}>
            <Chevron className="rotate-180 rtl:rotate-0" />
          </button>
          <button type="button" onClick={() => go(active + 1)} disabled={active === slides.length - 1} aria-label={labels.next} className={arrow}>
            <Chevron className="rtl:rotate-180" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Chevron({ className = '' }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}
