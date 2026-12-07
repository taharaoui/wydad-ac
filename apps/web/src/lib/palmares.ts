import { TROPHIES_INTERNATIONAL, TROPHIES_NATIONAL, type Trophy } from '@/lib/club-info';

/**
 * The honours museum (/club/honours, /team/honours), read from the club's one list of trophies and seasons
 * (lib/club-info.ts: TROPHIES_NATIONAL, TROPHIES_INTERNATIONAL). Counts are always the number of
 * seasons listed there, never typed twice. This module only adds what the museum shows of each
 * trophy: a real photo or the club's pennant, and the gallery it hangs in.
 *
 * No Supabase table holds honours yet; if one is added, read it here and keep this shape.
 */
export type Lang = 'ar' | 'fr' | 'en';
type L10n = Record<Lang, string>;

export interface MuseumImage {
  src: string;
  width: number;
  height: number;
  alt: L10n;
}

/** Galleries of the Hall of Glory, in visit order */
export type Gallery = 'morocco' | 'africa' | 'arab' | 'world';

export interface Honour {
  id: string;
  name: L10n;
  scope: 'national' | 'international';
  gallery: Gallery;
  /** Seasons won, oldest first, as the club writes them ("1947-48", "1992") */
  seasons: string[];
  count: number;
  /** A photograph of the trophy itself (supplied by the club) */
  photo?: MuseumImage;
  /** The club's pennant for this competition (public/images/honours), with the count drawn on it */
  pennant?: MuseumImage;
}

const PHOTOS: Record<string, MuseumImage> = {
  botola: {
    src: '/trophies/botola-pro.jpg',
    width: 328,
    height: 444,
    alt: { fr: 'Le bouclier de la Botola Pro', en: 'The Botola Pro shield', ar: 'درع البطولة الاحترافية' },
  },
  'caf-champions-league': {
    src: '/trophies/caf-champions-league.jpg',
    width: 495,
    height: 619,
    alt: { fr: 'Le trophée de la Ligue des champions de la CAF', en: 'The CAF Champions League trophy', ar: 'كأس دوري أبطال إفريقيا' },
  },
};

const GALLERY: Record<string, Gallery> = {
  botola: 'morocco',
  'throne-cup': 'morocco',
  'independence-cup': 'morocco',
  'caf-champions-league': 'africa',
  'african-cup-winners-cup': 'africa',
  'caf-super-cup': 'africa',
  'north-african-championship': 'africa',
  'arab-champions-cup': 'arab',
  'arab-super-cup': 'arab',
  'afro-asian-cup': 'world',
};
export const GALLERIES: Gallery[] = ['morocco', 'africa', 'arab', 'world'];

function honour(t: Trophy, scope: Honour['scope']): Honour {
  const gallery = GALLERY[t.id];
  if (!gallery) throw new Error(`palmares: no gallery for trophy "${t.id}"`);
  return {
    id: t.id,
    name: t.name,
    scope,
    gallery,
    seasons: t.years,
    count: t.years.length,
    photo: PHOTOS[t.id],
    pennant: t.banner ? { src: t.banner, width: 264, height: 470, alt: t.name } : undefined,
  };
}

export const NATIONAL: Honour[] = TROPHIES_NATIONAL.map((t) => honour(t, 'national'));
export const INTERNATIONAL: Honour[] = TROPHIES_INTERNATIONAL.map((t) => honour(t, 'international'));
export const HONOURS: Honour[] = [...NATIONAL, ...INTERNATIONAL];

function byId(id: string): Honour {
  const h = HONOURS.find((x) => x.id === id);
  if (!h) throw new Error(`palmares: no trophy "${id}"`);
  return h;
}

/** The league: the museum's centrepiece */
export const BOTOLA = byId('botola');

export const totalTitles = (list: Honour[]) => list.reduce((n, h) => n + h.count, 0);

/** The year a title was won: the end of a season ("1947-48" → 1948, "1999-00" → 2000), or the year itself */
export function seasonYear(season: string): number {
  const [start, end] = season.split('-');
  if (!end) return Number(start);
  const century = Math.floor(Number(start) / 100) * 100;
  const year = century + Number(end.slice(-2));
  return year < Number(start) ? year + 100 : year;
}

/** First and last year a trophy was won */
export const span = (h: Honour) => ({ first: seasonYear(h.seasons[0]), last: seasonYear(h.seasons[h.seasons.length - 1]) });

/**
 * The entrance's background. Empty for now: the hall shows its own composition (the 22 seasons
 * engraved in the dark). Set `video` (and `poster`) or `image` to put a render behind the title;
 * the files go in public/museum/.
 */
export const HERO_MEDIA: { video?: { webm?: string; mp4?: string }; poster?: string; image?: MuseumImage } | null = null;

/** The closing photograph: the 2021-22 title celebration, as supplied by the club */
export const CLOSING_PHOTO: MuseumImage & { season: string } = {
  src: '/images/honours/botola-2022-celebration.webp',
  width: 800,
  height: 533,
  season: '2021-22',
  alt: {
    fr: 'Les joueurs du Wydad fêtent le titre de champion du Maroc 2021-22 autour du bouclier de la Botola',
    en: 'Wydad players celebrate the 2021-22 Moroccan title around the Botola shield',
    ar: 'لاعبو الوداد يحتفلون بلقب البطولة 2021-22 حول درع البطولة الاحترافية',
  },
};
