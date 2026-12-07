'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface StandingsSlide {
  key: string;
  label: string;
  logo: { src: string; width: number; height: number };
  content: ReactNode;
}

/**
 * The home page's league tables side by side (football, then basketball): the buttons above slide
 * from one to the other, and on touch screens a swipe does the same (scroll snapping). The table not
 * on screen is inert, so keyboard focus never lands in it.
 */
export function StandingsSlider({ slides, label }: { slides: StandingsSlide[]; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);

  // Distance between two slides (width + gap), the same in LTR and RTL
  const step = () => {
    const [a, b] = panels.current;
    return a && b ? Math.abs(b.offsetLeft - a.offsetLeft) : 1;
  };

  // Follow swipes: the slide nearest the track's start is the active one (scrollLeft is negative in RTL)
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const i = Math.min(Math.round(Math.abs(el.scrollLeft) / step()), slides.length - 1);
    if (i !== active) setActive(i);
  };

  useEffect(() => {
    panels.current.forEach((p, i) => {
      if (p) p.inert = i !== active;
    });
  }, [active]);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    setActive(i);
    const rtl = getComputedStyle(el).direction === 'rtl';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: i * step() * (rtl ? -1 : 1), behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div>
      <div role="tablist" aria-label={label} className="mb-3 flex gap-2">
        {slides.map((s, i) => (
          <button
            key={s.key}
            type="button"
            role="tab"
            id={`standings-tab-${s.key}`}
            aria-selected={i === active}
            aria-controls={`standings-panel-${s.key}`}
            onClick={() => go(i)}
            className={`flex h-10 items-center gap-2 rounded-full border px-4 font-condensed text-[15px] font-bold uppercase tracking-wide transition-colors ${
              i === active
                ? 'border-wydad-logo bg-wydad-logo text-white'
                : 'border-border bg-surface text-fg-secondary hover:border-wydad-logo/60 hover:text-fg'
            }`}
          >
            {/* On a white disc, so the league's colours read on the red active button too */}
            <span className="-ms-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white" aria-hidden>
              <Image src={s.logo.src} alt="" width={s.logo.width} height={s.logo.height} className="h-5 w-auto" />
            </span>
            {s.label}
            {i !== active && (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="rtl:rotate-180" aria-hidden>
                <polyline points="9 18 15 12 9 6" />
              </svg>
            )}
          </button>
        ))}
      </div>

      <div ref={track} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory items-start gap-4 overflow-x-auto">
        {slides.map((s, i) => (
          <div
            key={s.key}
            ref={(el) => {
              panels.current[i] = el;
            }}
            role="tabpanel"
            id={`standings-panel-${s.key}`}
            aria-labelledby={`standings-tab-${s.key}`}
            className="w-full shrink-0 snap-start"
          >
            {s.content}
          </div>
        ))}
      </div>
    </div>
  );
}
