import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { NewsTabs } from '@/components/news/NewsTabs';
import { BASKETBALL_INTERNATIONAL, BASKETBALL_NATIONAL, type Trophy } from '@/lib/club-info';
import { CLOSING_PHOTO, HONOURS, seasonYear, trophyPhoto, type Lang, type MuseumImage } from '@/lib/palmares';
import { CompetitionIcon } from './CompetitionIcon';
import { TrophyCutout } from './TrophyCutout';

interface Entry {
  id: string;
  name: string;
  scope: 'national' | 'international';
  seasons: string[];
  /** The trophy cut out of its render; else the club's pennant; else an icon */
  render?: MuseumImage;
  pennant?: MuseumImage;
  /** A photograph of the team with the trophy, when the club has supplied one */
  photo?: MuseumImage;
}

/** Photographs of the team with a trophy, as supplied by the club */
const PHOTOS: Record<string, MuseumImage> = { botola: CLOSING_PHOTO };

const fromTrophies = (list: Trophy[], scope: Entry['scope'], lang: Lang): Entry[] =>
  list.map((t) => {
    const render = trophyPhoto(t.id);
    return { id: t.id, name: t.name[lang], scope, seasons: t.years, render: render?.box ? render : undefined };
  });

/** Most titles first; the club's own order for ties */
const byTitles = (a: Entry, b: Entry) => b.seasons.length - a.seasons.length;

function basketballEntries(lang: Lang): Entry[] {
  return [...fromTrophies(BASKETBALL_NATIONAL, 'national', lang), ...fromTrophies(BASKETBALL_INTERNATIONAL, 'international', lang)].sort(byTitles);
}

async function Panel({ entries, lang }: { entries: Entry[]; lang: Lang }) {
  const t = await getTranslations({ locale: lang, namespace: 'museum' });
  const total = entries.reduce((n, e) => n + e.seasons.length, 0);
  const first = Math.min(...entries.flatMap((e) => e.seasons.map(seasonYear)));
  return (
    <div>
      <p className="text-sm font-medium text-fg-secondary">{t('page_total', { count: total, n: String(total), first: String(first) })}</p>
      <ul className="mt-6 space-y-5 sm:space-y-6">
        {entries.map((e) => (
          <Card key={e.id} entry={e} lang={lang} titles={t('titles', { count: e.seasons.length })} />
        ))}
      </ul>
    </div>
  );
}

/**
 * Wydad Basketball's honours, the trophies of the home shelf's Basket-ball tab: the same cards as
 * the palmarès page's basketball tab, for the basketball section's own Palmarès page
 */
export function BasketballHonours({ lang }: { lang: Lang }) {
  return <Panel entries={basketballEntries(lang)} lang={lang} />;
}

/**
 * The club's honours, one card per competition: the trophy, how many times it was won, and every
 * season, with a photograph of the team holding it when the club has one. Football and basketball
 * in tabs. Counts are the seasons listed in lib/club-info.ts, never typed twice.
 */
export async function HonoursPage({ lang }: { lang: Lang }) {
  const t = await getTranslations({ locale: lang, namespace: 'museum' });

  const football: Entry[] = HONOURS.map((h) => ({
    id: h.id,
    name: h.name[lang],
    scope: h.scope,
    seasons: h.seasons,
    render: h.photo?.box ? h.photo : undefined,
    pennant: h.pennant,
    photo: PHOTOS[h.id],
  })).sort(byTitles);
  const panel = (entries: Entry[]) => <Panel entries={entries} lang={lang} />;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8">
      <h1 className="font-condensed text-5xl font-extrabold uppercase italic leading-none text-fg rtl:not-italic sm:text-6xl">{t('page_title')}</h1>
      <div className="mt-8">
        <NewsTabs
          label={t('home_sports')}
          param="sport"
          defaultKey="football"
          panels={[
            { key: 'football', label: t('home_football'), content: panel(football) },
            { key: 'basket', label: t('home_basket'), content: panel(basketballEntries(lang)) },
          ]}
        />
      </div>
    </div>
  );
}

function Card({ entry, lang, titles }: { entry: Entry; lang: Lang; titles: string }) {
  const count = entry.seasons.length;
  return (
    <li className="overflow-hidden rounded-[1.75rem] bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.18)] ring-1 ring-border/70">
      <div className="flex flex-col sm:flex-row">
        <div className="grid flex-1 grid-cols-[auto_auto_1fr] items-center gap-x-5 gap-y-4 p-6 sm:gap-x-10 sm:p-8 lg:px-12">
          {/* The trophy: its cut-out render, else the club's pennant, else an icon */}
          <div className="flex h-[calc(var(--u)*8)] w-[calc(var(--u)*6)] items-end justify-center [--u:0.65rem] sm:[--u:1rem]">
            {entry.render ? (
              <TrophyCutout image={entry.render} alt={entry.render.alt[lang]} width={6} height={8} sizes="(min-width: 640px) 220px, 150px" />
            ) : entry.pennant ? (
              <Image src={entry.pennant.src} alt={entry.pennant.alt[lang]} width={entry.pennant.width} height={entry.pennant.height} className="h-full w-auto object-contain" />
            ) : (
              <CompetitionIcon id={entry.id} scope={entry.scope} className="h-3/4 w-3/4 text-[#A61F24]" />
            )}
          </div>

          <p
            className="min-w-[2ch] bg-gradient-to-b from-wydad-red to-[#8f1a1f] bg-clip-text text-center font-display text-[3.75rem] font-extrabold leading-none tracking-tight text-transparent [font-variant-numeric:lining-nums] sm:text-[6rem]"
            aria-hidden
          >
            {count}
          </p>

          {/* On phones the name and seasons go under the trophy and the count */}
          <div className="col-span-3 min-w-0 sm:col-span-1">
            <h2 className="text-xl font-bold leading-tight text-fg sm:text-[1.65rem]">
              <span className="sr-only">{titles}, </span>
              {entry.name}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-x-3.5 gap-y-1 text-[15px] text-fg-secondary">
              {entry.seasons.map((s) => (
                <li key={s} dir="ltr">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {entry.photo && (
          <div className="relative aspect-[16/10] shrink-0 sm:aspect-auto sm:w-72 lg:w-96">
            <Image src={entry.photo.src} alt={entry.photo.alt[lang]} fill sizes="(min-width: 1024px) 384px, (min-width: 640px) 288px, 100vw" className="object-cover" />
          </div>
        )}
      </div>
    </li>
  );
}
