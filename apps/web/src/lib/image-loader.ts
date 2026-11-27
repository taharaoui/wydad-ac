import { mediaSrc } from './media';

/**
 * Shirt mockups (public/assets/jerseys/ for the home kit, public/jerseys/ for the goalkeeper kit) are
 * exported at full size (1440px wide) plus these narrower copies: front-480.webp…
 */
const JERSEY_WIDTHS = [480, 960];
const JERSEY = /^(\/(?:assets\/)?jerseys\/[a-z0-9-]+)\.webp$/;

/** Smallest exported copy of a shirt mockup that covers the requested width, or null for other images */
export function jerseyVariant(src: string, width: number): string | null {
  const match = src.match(JERSEY);
  if (!match) return null;
  const w = JERSEY_WIDTHS.find((x) => x >= width);
  return w ? `${match[1]}-${w}.webp` : src;
}

/**
 * next/image loader. Images are served at their source size: the Vercel image optimizer is
 * metered per plan, and once its quota runs out every optimized image answers 402. Shirt mockups,
 * exported at several widths, get the copy that fits.
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  return jerseyVariant(src, width) ?? mediaSrc(src);
}
