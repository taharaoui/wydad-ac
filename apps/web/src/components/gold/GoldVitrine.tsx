'use client';

import { useEffect, useRef } from 'react';
import { GoldCardStage } from './GoldCardStage';

/**
 * The Gold card presented in a black premium case: double gold border, textured velvet interior,
 * spotlight from above, a pool of light on the floor, a few faint sparkles and a glass reflection
 * (globals.css, .gv). The centrepiece is the spinning card: the membership page's film
 * (GoldCardStage, blended into the dark case, playing only on screen, a still for reduced motion).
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
    <div ref={root} className="gv mx-auto w-full" data-paused="true">
      {/* The case: black lacquer with bevelled edges */}
      <div className="gv-case rounded-[20px] p-2.5 sm:rounded-[28px] sm:p-4 lg:rounded-[32px] lg:p-5">
        {/* Thin double gold border: outer line, a black gap, inner line */}
        <div className="gv-bezel rounded-[13px] border border-[#E8C468]/70 p-[3px] sm:rounded-[17px] sm:p-1 lg:rounded-[19px]">
          <div className="gv-well relative aspect-[4/5] overflow-hidden rounded-[10px] border border-[#E8C468]/40 sm:aspect-[16/11] sm:rounded-[13px] lg:aspect-[16/10] lg:rounded-[15px]">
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

            {/* The spinning card, centred, as large as the stage's height allows */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="aspect-square w-full sm:h-full sm:w-auto">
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
