import type { Honour, Lang } from '@/lib/palmares';
import type { IntlSlide } from './InternationalSlider';

type T = (key: string, values?: Record<string, string | number>) => string;

/** One slide per trophy, for both rooms: its photo (or the club's pennant), name, gallery and seasons */
export function toSlides(honours: Honour[], lang: Lang, t: T): IntlSlide[] {
  return honours.map((h) => {
    const image = h.photo ? { ...h.photo, kind: 'photo' as const } : h.pennant ? { ...h.pennant, kind: 'pennant' as const } : undefined;
    return {
      id: h.id,
      name: h.name[lang],
      gallery: t(`gallery_${h.gallery}`),
      count: h.count,
      titles: t('titles', { count: h.count }),
      seasons: h.seasons,
      image: image && { src: image.src, width: image.width, height: image.height, mask: image.mask, alt: image.alt[lang], kind: image.kind },
    };
  });
}

/** The slider's accessible labels, with "Trophy {n} of {total}" per slide */
export function sliderLabels(region: string, count: number, t: T) {
  return { region, prev: t('prev'), next: t('next'), positions: Array.from({ length: count }, (_, i) => t('position', { n: i + 1, total: count })) };
}
