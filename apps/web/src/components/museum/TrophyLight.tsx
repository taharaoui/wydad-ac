'use client';

import Image from 'next/image';
import type { CSSProperties, PointerEvent } from 'react';

interface Props {
  src: string;
  width: number;
  height: number;
  /** White silhouette of the trophy, same framing as src (public/trophies/<id>-mask.png) */
  mask: string;
  alt: string;
  sizes: string;
  className?: string;
  imageClassName?: string;
  /** Staggers the sweep between trophies seen together, in seconds */
  delay?: number;
  priority?: boolean;
}

/**
 * A trophy under the museum light: a reflection sweeps across its metal only (masked to its
 * silhouette), the render drifts in slowly, and with a mouse a warm lamp follows the pointer.
 * Nothing moves with reduced motion; no lamp on touch screens (see .trophy-* in globals.css).
 */
export function TrophyLight({ src, width, height, mask, alt, sizes, className = '', imageClassName = '', delay = 0, priority }: Props) {
  const follow = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--lx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--ly', `${e.clientY - r.top}px`);
  };
  const silhouette = `url(${mask}) center / contain no-repeat`;
  return (
    <div onPointerMove={follow} className={`group/light relative isolate overflow-hidden ${className}`} style={{ aspectRatio: `${width} / ${height}` }}>
      <div className="trophy-drift absolute inset-0">
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} loading={priority ? undefined : 'lazy'} className={`object-contain ${imageClassName}`} />
        <div aria-hidden className="trophy-sheen absolute inset-0" style={{ mask: silhouette, WebkitMask: silhouette, animationDelay: `${delay}s` } as CSSProperties} />
      </div>
      <div aria-hidden className="trophy-lamp pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/light:opacity-100" />
    </div>
  );
}
