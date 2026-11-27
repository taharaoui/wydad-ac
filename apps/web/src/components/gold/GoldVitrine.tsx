'use client';

import { useEffect, useRef } from 'react';
import { GoldCardStage } from './GoldCardStage';

/**
 * The Gold card displayed in a black premium case: double gold border, velvet interior, spotlight
 * from above, glass reflection and a few faint sparkles (globals.css, .gv).
 *
 * The card is exactly the animation of the Gold Membership page: the same GoldCardStage (the
 * Higgsfield film, blended into the dark case, playing only on screen, a still for reduced motion).
 */
const SPARKS = [
  { left: '12%', top: '20%', size: 5, duration: '4.6s', delay: '0s' },
  { left: '86%', top: '16%', size: 4, duration: '5.2s', delay: '1.7s' },
  { left: '89%', top: '64%', size: 3, duration: '4.1s', delay: '3.1s' },
  { left: '9%', top: '70%', size: 4, duration: '5.6s', delay: '2.4s' },
  { left: '64%', top: '8%', size: 3, duration: '4.8s', delay: '0.9s' },
];

export function GoldVitrine({ alt }: { alt: string }) {
  const root = useRef<HTMLDivElement>(null);

  // The sparkles twinkle only while the case is on screen (the film pauses itself off screen)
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
    <div ref={root} className="gv mx-auto w-full max-w-[880px]" data-paused="true">
      {/* The case: black lacquer with bevelled edges */}
      <div className="gv-case rounded-[20px] p-2.5 sm:rounded-[28px] sm:p-4 lg:rounded-[32px] lg:p-5">
        {/* Thin double gold border: outer line, a black gap, inner line */}
        <div className="gv-bezel rounded-[13px] border border-[#E8C468]/70 p-[3px] sm:rounded-[17px] sm:p-1 lg:rounded-[19px]">
          <div className="gv-well relative aspect-square overflow-hidden rounded-[10px] border border-[#E8C468]/40 sm:aspect-[16/11] sm:rounded-[13px] lg:aspect-[16/10] lg:rounded-[15px]">
            <span className="gv-velvet absolute inset-0" aria-hidden />
            <span className="gv-spot absolute inset-0" aria-hidden />
            <span className="gv-inner absolute inset-0" aria-hidden />

            {SPARKS.map((s) => (
              <span
                key={`${s.left}-${s.top}`}
                className="gv-spark absolute"
                style={{ left: s.left, top: s.top, width: s.size * 2, height: s.size * 2, animationDuration: s.duration, animationDelay: s.delay }}
                aria-hidden
              />
            ))}

            {/* The membership page's card film, as large as the case's height allows */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="aspect-square h-full">
                <GoldCardStage alt={alt} />
              </div>
            </div>

            {/* Glass in front of everything */}
            <span className="gv-glass pointer-events-none absolute inset-0" aria-hidden />
          </div>
        </div>
      </div>
    </div>
  );
}
