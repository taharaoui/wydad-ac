'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';

/**
 * The Gold card presented in a black premium case: double gold border, textured velvet interior,
 * spotlight from above, glass reflection (globals.css, .gv). The card is the centrepiece: the
 * studio render in its diagonal pose, centred with room around it, a soft gold glow behind it, a
 * pool of light under it, a slow reflection sweeping its metal and a barely perceptible float.
 *
 * The render has a black studio background (no alpha): the card group is screen-blended into the
 * dark case, so only the lit metal shows. Motion pauses off screen and is off for reduced motion.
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
            <span className="gv-glow absolute inset-0" aria-hidden />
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

            {/* The card, centred: about four fifths of the stage's height, a third of its width left free on each side */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="gv-card relative aspect-square w-[86%] sm:w-auto sm:h-[80%] lg:h-[78%]">
                <Image src="/images/membership/gold-card-stage.webp" alt={alt} fill sizes="(min-width: 1024px) 620px, (min-width: 640px) 70vw, 86vw" className="object-contain" />
                <span className="gv-sheen absolute inset-0" aria-hidden />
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
