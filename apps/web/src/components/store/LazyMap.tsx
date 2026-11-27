'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * A map iframe that only loads once its box comes within 200 px of the screen: the browser's own
 * lazy loading starts far earlier, so a page with two maps would fetch both on arrival.
 */
export function LazyMap({ src, title, className }: { src: string; title: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || visible) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '200px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  return (
    <div ref={box} className={className}>
      {visible && <iframe src={src} title={title} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full border-0" />}
    </div>
  );
}
