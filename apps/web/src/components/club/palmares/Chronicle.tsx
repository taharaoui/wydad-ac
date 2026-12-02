'use client';

import { useEffect, useRef, useState } from 'react';

export interface ChronicleDecade {
  start: number;
  label: string;
  count: string;
  titles: { key: string; year: number; season: string; name: string; national: boolean }[];
  milestones: { year: string; title: string; text: string }[];
}

interface Props {
  id: string;
  decades: ChronicleDecade[];
  copy: { kicker: string; title: string; intro: string; decades: string; prev: string; next: string; national: string; international: string };
}

/**
 * Chapter III: every title in the order it was won, one column per decade, with the key dates of
 * the club's history. The row scrolls sideways (finger, wheel, arrow keys once focused); the
 * decade buttons jump to a decade and show where the visitor is.
 */
export function Chronicle({ id, decades, copy }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // The active decade is the one at the row's starting edge (left, or right in Arabic); the last
  // one once the row is scrolled to its end
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      const rtl = getComputedStyle(el).direction === 'rtl';
      const columns = [...el.children] as HTMLElement[];
      if (Math.abs(el.scrollLeft) + el.clientWidth >= el.scrollWidth - 4) return setActive(columns.length - 1);
      const edge = (c: HTMLElement) => Math.abs(rtl ? box.right - c.getBoundingClientRect().right : c.getBoundingClientRect().left - box.left);
      setActive(columns.reduce((best, c, i) => (edge(c) < edge(columns[best]) ? i : best), 0));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      el.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const go = (i: number) => {
    const el = track.current;
    const column = el?.children[Math.max(0, Math.min(decades.length - 1, i))] as HTMLElement | undefined;
    if (!el || !column) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    column.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest', inline: 'start' });
  };

  const arrow = 'flex h-11 w-11 shrink-0 items-center justify-center text-[#f0c488] transition-colors hover:text-white disabled:opacity-30';

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="bg-[#070504] py-24 text-[#f3ece2] lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#d9a566]">{copy.kicker}</p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div>
            <h3 id={`${id}-title`} className="font-condensed text-[clamp(48px,7vw,104px)] font-extrabold uppercase italic leading-[0.9] rtl:not-italic">
              {copy.title}
            </h3>
            <p className="mt-5 max-w-[560px] font-plaque text-2xl italic leading-snug text-[#cfc5b8] rtl:not-italic">{copy.intro}</p>
          </div>
          <p className="flex gap-6 text-sm text-[#cfc5b8]">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className="h-2 w-2 rounded-full bg-[#ef5b52]" />
              {copy.national}
            </span>
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className="h-2 w-2 rounded-full bg-[#f0c488]" />
              {copy.international}
            </span>
          </p>
        </div>

        {/* Decades */}
        <nav aria-label={copy.decades} className="mt-12 flex items-center border-y border-[#2a211c]">
          <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label={copy.prev} className={arrow}>
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="rtl:rotate-180" aria-hidden>
              <path d="M12 4L6 10l6 6" />
            </svg>
          </button>
          <ol className="no-scrollbar flex flex-1 overflow-x-auto">
            {decades.map((d, i) => (
              <li key={d.start} className="flex-1">
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === active ? 'true' : undefined}
                  className={`relative min-h-11 w-full whitespace-nowrap px-3 font-condensed text-lg font-bold tabular-nums transition-colors ${
                    i === active ? 'text-white' : 'text-[#8f8579] hover:text-[#e6ddd1]'
                  }`}
                >
                  {d.start}
                  <span aria-hidden className={`absolute inset-x-3 -bottom-px h-0.5 transition-colors ${i === active ? 'bg-[#ef5b52]' : 'bg-transparent'}`} />
                </button>
              </li>
            ))}
          </ol>
          <button type="button" onClick={() => go(active + 1)} disabled={active === decades.length - 1} aria-label={copy.next} className={arrow}>
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="rtl:rotate-180" aria-hidden>
              <path d="M8 4l6 6-6 6" />
            </svg>
          </button>
        </nav>
      </div>

      <div
        ref={track}
        tabIndex={0}
        role="region"
        aria-label={copy.title}
        className="museum-scroll mx-auto mt-2 flex max-w-7xl snap-x snap-mandatory overflow-x-auto scroll-smooth outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#f0c488] motion-reduce:scroll-auto sm:px-2 lg:px-4"
      >
        {decades.map((d) => (
          <article key={d.start} aria-label={d.label} className="w-[86vw] shrink-0 snap-start border-s border-[#2a211c] px-5 pb-6 pt-10 first:border-s-0 sm:w-[400px] sm:px-7">
            <p aria-hidden className="font-condensed text-[96px] font-extrabold italic leading-[0.8] tracking-[-0.03em] text-transparent [-webkit-text-stroke:1.5px_rgba(240,196,136,0.5)] rtl:not-italic">
              {d.start}
            </p>
            <h4 className="mt-4 flex items-baseline justify-between gap-4 font-condensed text-sm font-bold uppercase tracking-[0.16em] text-[#d9a566]">
              <span>{d.label}</span>
              <span className="text-[#b5aa9c]">{d.count}</span>
            </h4>
            <ol className="mt-6 space-y-4">
              {d.titles.map((t) => (
                <li key={t.key} className="grid grid-cols-[3.6rem_minmax(0,1fr)] items-baseline gap-3">
                  <span className={`font-condensed text-[28px] font-extrabold italic leading-none tabular-nums rtl:not-italic ${t.national ? 'text-[#ef5b52]' : 'text-[#f0c488]'}`}>{t.year}</span>
                  <span className="min-w-0">
                    <span className="block font-plaque text-xl font-semibold italic leading-tight rtl:not-italic">{t.name}</span>
                    {t.season !== String(t.year) && (
                      <span className="text-xs text-[#a89e92]" dir="ltr">
                        {t.season}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ol>
            {d.milestones.length > 0 && (
              <div className="mt-10 space-y-6 border-t border-[#2a211c] pt-6">
                {d.milestones.map((m) => (
                  <div key={m.year}>
                    <p className="font-condensed text-sm font-bold uppercase tracking-[0.12em] text-[#f3ece2]">
                      <span className="text-[#d9a566]">{m.year}</span> · {m.title}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#b5aa9c]">{m.text}</p>
                  </div>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
