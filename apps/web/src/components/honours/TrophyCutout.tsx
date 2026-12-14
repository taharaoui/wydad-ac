import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { MuseumImage } from '@/lib/palmares';

/**
 * A trophy render cut out along its silhouette (mask + box, lib/palmares.ts), so it sits on any
 * background without its studio backdrop or display stand. It fits a `width` x `height` box (in
 * units of --u, set by the parent) and stands on the box's bottom edge.
 */
export function TrophyCutout({ image, alt, width, height, sizes }: { image: MuseumImage; alt: string; width: number; height: number; sizes: string }) {
  const box = image.box;
  if (!box || !image.mask) return null;
  const [x0, y0, x1, y1] = box;
  const aspect = ((x1 - x0) * image.width) / ((y1 - y0) * image.height);
  // As large as the box allows, keeping the silhouette's proportions
  const w = Math.min(width, height * aspect);
  const h = w / aspect;
  const mask = `url(${image.mask}) center / 100% 100% no-repeat`;
  return (
    // Clipped at the bottom of the trophy's own base, as on the home shelf: nothing of the render's
    // display stand shows under it (the Throne Cup and the Super Cup were shot on a slab)
    <div
      className="relative [clip-path:inset(-20%_-20%_0_-20%)]"
      style={{ width: `calc(var(--u) * ${w})`, height: `calc(var(--u) * ${h})` } as CSSProperties}
    >
      <div
        className="absolute"
        style={{
          width: `${100 / (x1 - x0)}%`,
          height: `${100 / (y1 - y0)}%`,
          left: `${(-x0 / (x1 - x0)) * 100}%`,
          top: `${(-y0 / (y1 - y0)) * 100}%`,
          mask,
          WebkitMask: mask,
        }}
      >
        <Image src={image.src} alt={alt} fill sizes={sizes} className="object-cover" />
      </div>
    </div>
  );
}
