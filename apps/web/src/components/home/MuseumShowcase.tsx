import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { BASKETBALL_INTERNATIONAL, BASKETBALL_NATIONAL } from '@/lib/club-info';
import { HONOURS, seasonYear, trophyPhoto, type Lang } from '@/lib/palmares';
import { HonoursPanel, type HonoursSport, type ShelfTrophy } from './HonoursPanel';

/**
 * Trophies on the home shelf, left to right: the league plate and the Champions League trophy in the
 * middle, the others around them. The basketball trophies (championship plate, Throne Cup) show on
 * the Basket-ball tab, the football ones on the Football tab. `height` is relative to the tallest
 * (1). Each trophy is cut out of its render along its silhouette (lib/palmares.ts, `box`), so it
 * stands on the shelf whatever the framing of its render. Competitions without a render are counted
 * beside the shelf only.
 */
const SHELF: { id: string; height: number }[] = [
  { id: 'north-african-championship', height: 0.82 },
  { id: 'arab-champions-cup', height: 0.78 },
  { id: 'throne-cup', height: 0.82 },
  { id: 'botola', height: 0.8 },
  { id: 'caf-champions-league', height: 1 },
  { id: 'mohammed-v-cup', height: 0.94 },
  { id: 'african-cup-winners-cup', height: 0.82 },
  { id: 'caf-super-cup', height: 0.72 },
  { id: 'afro-asian-cup', height: 0.74 },
  { id: 'basket-championship', height: 0.84 },
  { id: 'basket-throne-cup', height: 0.86 },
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

  const shelf: ShelfTrophy[] = SHELF.flatMap(({ id, height }) => {
    const photo = trophyPhoto(id);
    if (!photo?.mask || !photo.box) return [];
    return [{ id, src: photo.src, mask: photo.mask, alt: photo.alt[lang], box: photo.box, height, aspect: photo.width / photo.height }];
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
