import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { BASKETBALL_INTERNATIONAL, BASKETBALL_NATIONAL } from '@/lib/club-info';
import { HONOURS, seasonYear, type Lang } from '@/lib/palmares';
import { HonoursPanel, type HonoursSport, type ShelfTrophy } from './HonoursPanel';

/**
 * Trophies on the home shelf, left to right: the league plate and the Champions League trophy in the
 * middle, the others around them. `box` is the trophy's silhouette inside its render (left, top,
 * right, bottom, as fractions of the image), measured on public/trophies/<id>-mask.png, so every
 * trophy stands on the shelf whatever the framing of its render. `height` is relative to the
 * tallest (1). The bottom of `box` is the bottom of the trophy's own base: the Throne Cup and the
 * Super Cup renders stand on a display slab, cut off here (everything under it is clipped). Renders
 * exist only for these nine; the others are counted below the shelf.
 */
const SHELF: { id: string; box: [number, number, number, number]; height: number }[] = [
  { id: 'north-african-championship', box: [0.281, 0.012, 0.692, 0.952], height: 0.82 },
  { id: 'arab-champions-cup', box: [0.242, 0.083, 0.806, 0.996], height: 0.78 },
  { id: 'throne-cup', box: [0.089, 0.046, 0.883, 0.885], height: 0.82 },
  { id: 'botola', box: [0.014, 0.102, 0.964, 0.861], height: 0.8 },
  { id: 'caf-champions-league', box: [0.331, 0.098, 0.667, 0.888], height: 1 },
  { id: 'mohammed-v-cup', box: [0.264, 0.063, 0.729, 0.809], height: 0.94 },
  { id: 'african-cup-winners-cup', box: [0.256, 0.075, 0.714, 0.923], height: 0.82 },
  { id: 'caf-super-cup', box: [0.228, 0.145, 0.783, 0.786], height: 0.72 },
  { id: 'afro-asian-cup', box: [0.128, 0.05, 0.864, 0.871], height: 0.74 },
];

/**
 * The museum on the home page: the club's trophies on the lit shelf of a museum wall, and under it
 * the titles per competition up to a chosen year, for football and basketball. Counts come from the
 * club's one list of honours (lib/club-info.ts, through lib/palmares.ts), never typed here. The full
 * museum stays on /club/honours.
 */
export async function MuseumShowcase({ locale, title }: { locale: string; title?: string }) {
  const t = await getTranslations('museum');
  const lang = locale as Lang;

  const football: HonoursSport = {
    key: 'football',
    competitions: HONOURS.map((h) => ({ id: h.id, name: h.name[lang], scope: h.scope, years: h.seasons.map(seasonYear) })),
  };
  // Wydad Basketball's titles (lib/club-info.ts); the shelf keeps the football trophies
  const basket: HonoursSport = {
    key: 'basket',
    competitions: [
      ...BASKETBALL_NATIONAL.map((h) => ({ id: h.id, name: h.name[lang], scope: 'national' as const, years: h.years.map(seasonYear) })),
      ...BASKETBALL_INTERNATIONAL.map((h) => ({ id: h.id, name: h.name[lang], scope: 'international' as const, years: h.years.map(seasonYear) })),
    ],
  };

  const shelf: ShelfTrophy[] = SHELF.flatMap(({ id, box, height }) => {
    const h = HONOURS.find((x) => x.id === id);
    if (!h?.photo?.mask) return [];
    return [{ id, src: h.photo.src, mask: h.photo.mask, alt: h.photo.alt[lang], box, height, aspect: h.photo.width / h.photo.height }];
  });

  return (
    <section aria-labelledby="home-museum" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Same title style as the home page's other sections (Actualités, Calendrier) */}
      <h2 id="home-museum" className="font-condensed text-4xl font-extrabold uppercase italic leading-none text-fg rtl:not-italic">
        {title ?? t('home_honours')}
      </h2>

      <HonoursPanel
        sports={[football, basket]}
        shelf={shelf}
        currentYear={new Date().getFullYear()}
        cta={
          <Link
            href="/club/honours"
            className="group inline-flex min-h-11 items-center gap-3 rounded-md text-[17px] font-semibold text-wydad-red hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wydad-red focus-visible:ring-offset-2"
          >
            {t('home_cta_full')}
            <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-5 w-5 transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1">
              <path d="M3 10h14m-5-5 5 5-5 5" />
            </svg>
          </Link>
        }
      />
    </section>
  );
}
