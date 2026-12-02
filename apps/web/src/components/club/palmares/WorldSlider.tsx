'use client';

import Image from 'next/image';
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { TrophyOutline } from './TrophyPlaceholder';

export interface WorldSlide {
  id: string;
  name: string;
  count: number;
  seasons: string[];
  image?: { src: string; width: number; height: number; alt: string };
}

interface Props {
  id: string;
  slides: WorldSlide[];
  rtl: boolean;
  copy: { kicker: string; title: string; region: string; prev: string; next: string; photoSoon: string; slideLabels: string[]; dotLabels: string[] };
}

const pad = (n: number) => String(n).padStart(2, '0');
/** The photo's edges fade out so its frame never shows */
const TROPHY_FADE = 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 60%, transparent 100%)';

/**
 * International trophies, one per slide: arrows, dots, swipe, and the arrow keys once the slider
 * has focus. Only the current slide is reachable by keyboard and screen readers; its label is
 * announced politely. No slide animation with reduced motion.
 */
export function WorldSlider({ id, slides, rtl, copy }: Props) {
  const [index, setIndex] = useState(0);
  const start = useRef<number | null>(null);
  const last = slides.length - 1;
  const go = (i: number) => setIndex(Math.max(0, Math.min(last, i)));

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    // In Arabic the next slide is on the left
    go(index + ((e.key === 'ArrowRight') !== rtl ? 1 : -1));
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') start.current = e.clientX;
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (start.current == null) return;
    const dx = e.clientX - start.current;
    start.current = null;
    if (Math.abs(dx) < 50) return;
    go(index + ((dx < 0) !== rtl ? 1 : -1));
  };

  const arrow = 'flex h-[52px] w-[52px] items-center justify-center border border-[#7a5a3a] bg-[#17120f] text-[#f0c488] transition-opacity hover:border-[#e0a96d] disabled:cursor-default disabled:opacity-35';

  return (
    <div id={id} className="border-t border-[#2a211c] bg-[#0a0807] py-20 text-[#f3ece2] lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-condensed text-xs font-bold uppercase tracking-[0.18em] text-[#d9a566]">{copy.kicker}</p>
            <h3 className="mt-2.5 font-condensed text-5xl font-extrabold uppercase italic leading-none rtl:not-italic lg:text-[64px]">{copy.title}</h3>
          </div>
          <div className="flex items-center gap-3.5">
            <span className="min-w-[70px] text-end font-plaque text-[22px] font-semibold text-[#d9b27c]" dir="ltr" aria-hidden>
              {pad(index + 1)} / {pad(slides.length)}
            </span>
            <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label={copy.prev} className={arrow}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="rtl:rotate-180" aria-hidden>
                <path d="M12 4L6 10l6 6" />
              </svg>
            </button>
            <button type="button" onClick={() => go(index + 1)} disabled={index === last} aria-label={copy.next} className={arrow}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="rtl:rotate-180" aria-hidden>
                <path d="M8 4l6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label={copy.region}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (start.current = null)}
          className="mt-10 touch-pan-y overflow-hidden border border-[#3a2a1e] outline-none focus-visible:ring-2 focus-visible:ring-[#f0c488]"
        >
          <div
            className="flex transition-transform duration-[600ms] ease-[cubic-bezier(.65,0,.25,1)] motion-reduce:transition-none"
            style={{ transform: `translateX(${(rtl ? 100 : -100) * index}%)` }}
          >
            {slides.map((s, i) => (
              <div
                key={s.id}
                role="group"
                aria-roledescription="slide"
                aria-label={copy.slideLabels[i]}
                aria-hidden={i !== index}
                {...((i !== index ? { inert: '' } : {}) as object)}
                className={`relative h-[460px] min-w-0 flex-[0_0_100%] overflow-hidden sm:h-[520px] ${i === 0 ? 'bg-[linear-gradient(120deg,#2a0d0d,#0a0807_70%)] rtl:bg-[linear-gradient(240deg,#2a0d0d,#0a0807_70%)]' : 'bg-[linear-gradient(120deg,#1a1410,#0a0807_70%)] rtl:bg-[linear-gradient(240deg,#1a1410,#0a0807_70%)]'}`}
              >
                {/* The trophy in the back; its black background melts into the room */}
                {s.image ? (
                  <Image
                    src={s.image.src}
                    alt=""
                    width={s.image.width}
                    height={s.image.height}
                    sizes="(min-width: 640px) 480px, 320px"
                    loading="lazy"
                    style={{ maskImage: TROPHY_FADE, WebkitMaskImage: TROPHY_FADE }}
                    className="pointer-events-none absolute -bottom-16 -end-6 h-[125%] w-auto opacity-25 mix-blend-screen"
                  />
                ) : (
                  <>
                    <TrophyOutline strokeWidth={0.9} className="pointer-events-none absolute -bottom-16 -end-16 h-[480px] w-[320px] opacity-[0.14] sm:-bottom-24 sm:-end-5 sm:h-[840px] sm:w-[560px] sm:opacity-[0.22]" />
                    <span className="absolute end-6 top-6 border border-dashed border-[#6b5a48] px-2.5 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#b5aa9c] sm:end-12 sm:top-8">
                      {copy.photoSoon}
                    </span>
                  </>
                )}
                {s.image && <span className="sr-only">{s.image.alt}</span>}

                <div className="relative flex h-full max-w-[700px] flex-col justify-end gap-2.5 p-8 sm:p-14">
                  <span className="font-condensed text-[clamp(140px,22vw,220px)] font-extrabold italic leading-[0.8] text-[#f0c488] rtl:not-italic">{s.count}</span>
                  <span className="font-condensed text-4xl font-extrabold uppercase italic leading-none rtl:not-italic sm:text-[52px]">{s.name}</span>
                  <span className="font-plaque text-[28px] font-semibold text-[#d9b27c]">
                    {s.seasons.map((y, k) => (
                      <span key={y}>
                        {k > 0 && ' · '}
                        <bdi dir="ltr">{y}</bdi>
                      </span>
                    ))}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p aria-live="polite" className="sr-only">
          {copy.slideLabels[index]}
        </p>

        <div className="mt-6 flex justify-center sm:gap-2.5">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => go(i)}
              aria-label={copy.dotLabels[i]}
              aria-current={i === index ? 'true' : undefined}
              className="flex h-11 w-11 items-center justify-center"
            >
              <span className={`block h-1.5 transition-all motion-reduce:transition-none ${i === index ? 'w-9 bg-[#f0c488]' : 'w-3.5 bg-[#5a4636]'}`} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
