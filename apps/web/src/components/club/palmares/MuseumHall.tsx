'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

interface Props {
  count: number;
  seasons: string[];
  copy: { entrance: string; title: string; accent: string; lamp: string; lit: string; pennants: string; pennantLabels: string[]; scroll: string };
  /** Anchor of the next room, for the scroll cue */
  next: string;
  rtl: boolean;
}

/**
 * Entrance hall: the league titles in a dark room lit by the visitor's lamp. The lamp is a
 * radial hole in a veil (globals.css, .museum-veil) that follows the mouse through two CSS
 * variables, written once per frame: no re-render. Without a fine pointer, or with reduced motion,
 * there is no veil and everything is lit. The headline and the outline of the number stay above it.
 */
export function MuseumHall({ id, count, seasons, copy, next, rtl }: Props & { id: string }) {
  const hall = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = hall.current;
    if (!el) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const box = el.getBoundingClientRect();
      x = e.clientX - box.left;
      y = e.clientY - box.top;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        el.style.setProperty('--x', `${x}px`);
        el.style.setProperty('--y', `${y}px`);
      });
    };
    el.addEventListener('pointermove', move, { passive: true });
    return () => {
      el.removeEventListener('pointermove', move);
      cancelAnimationFrame(frame);
    };
  }, []);

  // The lamp starts on the big number
  const start = { '--x': rtl ? '22%' : '78%', '--y': '30%' } as CSSProperties;
  const number = 'block font-condensed text-[clamp(180px,34vw,480px)] font-extrabold italic leading-[0.9] tracking-[-0.02em] rtl:not-italic';

  return (
    <div ref={hall} id={id} style={start} className="relative isolate overflow-hidden bg-[#070504] text-[#f3ece2] lg:min-h-[1100px]">
      <div aria-hidden className="museum-veil pointer-events-none absolute inset-0 z-[1]" />

      <div className="mx-auto max-w-7xl px-4 pb-40 pt-14 sm:px-6 lg:px-8 lg:pt-[72px]">
        <div className="relative z-[2] flex items-center gap-4">
          <span className="font-condensed text-xs font-bold uppercase tracking-[0.18em] text-[#d9a566]">{copy.entrance}</span>
          <span className="h-px flex-1 bg-[#3a302a]" aria-hidden />
        </div>

        <div className="mt-6 grid items-start gap-2 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-8">
          <div className="relative z-[2] lg:pt-6">
            <h3 className="max-w-[640px] font-condensed text-5xl font-extrabold uppercase italic leading-[0.95] rtl:not-italic sm:text-6xl lg:text-[76px]">
              {copy.title}
              <br />
              <span className="text-[#ef5b52]">{copy.accent}</span>
            </h3>
            <p className="mt-5 max-w-[500px] text-lg leading-relaxed text-[#b5aa9c]">
              <span className="museum-lamp-text">{copy.lamp}</span>
              <span className="museum-lit-text">{copy.lit}</span>
            </p>
          </div>

          {/* The fill sits under the veil, the outline above it */}
          <div className="relative select-none justify-self-end" aria-hidden>
            <span className={`${number} bg-gradient-to-b from-[#f6d29a] to-[#b07a42] bg-clip-text text-transparent`}>{count}</span>
            <span className={`${number} absolute inset-0 z-[2] text-transparent [-webkit-text-stroke:2px_rgba(240,196,136,0.45)]`}>{count}</span>
          </div>
        </div>

        <ol aria-label={copy.pennants} className="mt-8 grid grid-cols-4 gap-y-6 sm:grid-cols-6 lg:mt-9 lg:grid-cols-11 lg:gap-y-[22px]">
          {seasons.map((season, i) => (
            <li key={season} className="flex flex-col items-center px-1.5">
              <span aria-hidden className="h-[5px] w-[calc(100%+12px)] bg-gradient-to-b from-[#e0a96d] to-[#8a6238]" />
              <span aria-hidden className="h-3.5 w-0.5 bg-[#8a6238]" />
              <span aria-hidden className="relative aspect-[3/5] w-full bg-gradient-to-b from-[#f0c488] to-[#a8733f] [clip-path:polygon(0_0,100%_0,100%_100%,50%_90%,0_100%)]">
                <span className="absolute inset-[3px] flex flex-col items-center bg-gradient-to-b from-[#c8231f] to-[#7a0f14] pt-3 [clip-path:polygon(0_0,100%_0,100%_100%,50%_90%,0_100%)] lg:pt-3.5">
                  <span className="font-condensed text-3xl font-extrabold italic leading-none text-[#f0c488] rtl:not-italic lg:text-[38px]">{i + 1}</span>
                  <span className="mt-1.5 font-plaque text-xs font-semibold text-[#ffe6c7] lg:text-sm" dir="ltr">{season}</span>
                </span>
              </span>
              <span className="sr-only">{copy.pennantLabels[i]}</span>
            </li>
          ))}
        </ol>
      </div>

      <a href={`#${next}`} className="absolute inset-x-0 bottom-7 z-[2] mx-auto flex w-fit flex-col items-center gap-2.5 px-4 py-2">
        <span className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-[#d9a566]">{copy.scroll}</span>
        <span aria-hidden className="h-12 w-px bg-gradient-to-b from-[#d9a566] to-transparent" />
      </a>
    </div>
  );
}
