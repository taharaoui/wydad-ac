'use client';

import { useEffect, useRef } from 'react';
import { GoldCardStage } from './GoldCardStage';

/**
 * The Gold card on its stage: a dark rounded picture set on the page like the other home visuals
 * (no case or frame around it), with a textured velvet ground, a spotlight from above, a pool of
 * light on the floor, a few faint sparkles and a glass reflection (globals.css, .gv). The
 * centrepiece is the spinning card: the membership page's film (GoldCardStage, blended into the dark
 * ground, playing only on screen, a still for reduced motion).
 */
const SPARKS = [
  { left: '11%', top: '22%', size: 4, duration: '5.2s', delay: '0s' },
  { left: '87%', top: '18%', size: 3, duration: '5.8s', delay: '1.9s' },
  { left: '84%', top: '72%', size: 3, duration: '4.9s', delay: '3.3s' },
  { left: '15%', top: '76%', size: 3, duration: '6.1s', delay: '2.6s' },
];

export function GoldVitrine({ alt }: { alt: string }) {
  const root = useRef<HTMLDivElement>(null);

  // The case animates only while it is on screen
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      el.dataset.paused = entry.isIntersecting ? 'false' : 'true';
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className="gv w-full" data-paused="true">
      <div className="relative aspect-square overflow-hidden rounded-[1.5rem] bg-[#070607] ring-1 ring-inset ring-[#E8C468]/25 sm:rounded-[2rem]">
        <span className="gv-velvet absolute inset-0" aria-hidden />
        <span className="gv-spot absolute inset-0" aria-hidden />
        <span className="gv-floor absolute inset-x-[22%] bottom-[5%] h-[12%]" aria-hidden />
        <span className="gv-inner absolute inset-0" aria-hidden />

        {SPARKS.map((s) => (
          <span
            key={`${s.left}-${s.top}`}
            className="gv-spark absolute"
            style={{ left: s.left, top: s.top, width: s.size * 2, height: s.size * 2, animationDuration: s.duration, animationDelay: s.delay }}
            aria-hidden
          />
        ))}

        {/* The spinning card, centred */}
        <div className="absolute inset-[4%] flex items-center justify-center">
          <GoldCardStage alt={alt} />
        </div>

        {/* Glass in front of everything */}
        <span className="gv-glass pointer-events-none absolute inset-0" aria-hidden />
      </div>
    </div>
  );
}
