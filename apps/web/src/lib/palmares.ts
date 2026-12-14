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
  /** White silhouette of the trophy (same framing), for the moving light; renders only */
  mask?: string;
  /**
   * The trophy's silhouette inside the render (left, top, right, bottom, as fractions of the image),
   * measured on the mask: it ends at the bottom of the trophy's own base, so a cut-out trophy stands
   * on any surface (the render's display stand is left out)
   */
  box?: [number, number, number, number];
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

/**
 * Museum renders of the trophies (899 × 1205, black background), rebuilt with Higgsfield from
 * photos supplied by the club and checked against them: lettering unreadable on a photo is left
 * blank, never invented. The Botola plate is engraved « نادي الوداد الرياضي » with no year, as the
 * club asked. public/trophies/<id>-mask.png holds each trophy's silhouette, for light effects.
 */
const BOX: Record<string, MuseumImage['box']> = {
  'north-african-championship': [0.281, 0.012, 0.692, 0.952],
  'arab-champions-cup': [0.242, 0.083, 0.806, 0.996],
  'throne-cup': [0.089, 0.046, 0.883, 0.885],
  'botola': [0.014, 0.102, 0.964, 0.861],
  'caf-champions-league': [0.331, 0.098, 0.667, 0.888],
  'mohammed-v-cup': [0.264, 0.063, 0.729, 0.809],
  'african-cup-winners-cup': [0.256, 0.075, 0.714, 0.923],
  'caf-super-cup': [0.228, 0.145, 0.783, 0.786],
  'afro-asian-cup': [0.128, 0.05, 0.864, 0.871],
  'basket-championship': [0.058, 0.123, 0.923, 0.829],
  'basket-throne-cup': [0.263, 0.155, 0.732, 0.911],
};

const render = (id: string, alt: L10n): MuseumImage => ({ src: `/trophies/${id}.jpg`, width: 899, height: 1205, mask: `/trophies/${id}-mask.png`, box: BOX[id], alt });

const PHOTOS: Record<string, MuseumImage> = {
  botola: render('botola', {
    fr: 'Le plateau de la Botola Pro, gravé au nom du Wydad',
    en: 'The Botola Pro plate, engraved with Wydad’s name',
    ar: 'درع البطولة الاحترافية منقوش باسم نادي الوداد الرياضي',
  }),
  'throne-cup': render('throne-cup', { fr: 'La Coupe du Trône', en: 'The Throne Cup', ar: 'كأس العرش' }),
  'caf-champions-league': render('caf-champions-league', {
    fr: 'Le trophée de la Ligue des champions de la CAF',
    en: 'The CAF Champions League trophy',
    ar: 'كأس دوري أبطال إفريقيا',
  }),
  'african-cup-winners-cup': render('african-cup-winners-cup', {
    fr: 'La Coupe d’Afrique des vainqueurs de coupe',
    en: 'The African Cup Winners’ Cup',
    ar: 'كأس إفريقيا للأندية الفائزة بالكؤوس',
  }),
  'caf-super-cup': render('caf-super-cup', { fr: 'Le trophée de la Supercoupe de la CAF', en: 'The CAF Super Cup trophy', ar: 'كأس السوبر الإفريقي' }),
  'afro-asian-cup': render('afro-asian-cup', { fr: 'La Coupe afro-asiatique', en: 'The Afro-Asian Club Championship cup', ar: 'الكأس الأفرو-آسيوية' }),
  'arab-champions-cup': render('arab-champions-cup', {
    fr: 'Le trophée de la Coupe arabe des clubs champions',
    en: 'The Arab Club Champions Cup trophy',
    ar: 'كأس الأندية العربية البطلة',
  }),
  // Rendered with Higgsfield from a photo of the trophy supplied by the club; its plaques are left blank
  'mohammed-v-cup': render('mohammed-v-cup', {
    fr: 'La Coupe Mohammed V, coupe en argent surmontée d’une flamme, sur un socle à pattes de lion',
    en: 'The Mohammed V Cup, a silver cup topped by a flame, on a base with lion-paw feet',
    ar: 'كأس محمد الخامس، كأس فضية تعلوها شعلة، على قاعدة بأرجل أسد',
  }),
  // Basketball: the Moroccan championship plate, rendered from the club's photo; its inscriptions are
  // left out (no lettering invented)
  'basket-championship': render('basket-championship', {
    fr: 'Le plateau de champion du Maroc de basket-ball, en argent, sur son présentoir',
    en: 'The Moroccan basketball championship plate, in silver, on its stand',
    ar: 'درع بطولة المغرب لكرة السلة، من الفضة، على حامله',
  }),
  // Basketball: the Throne Cup, rendered from the club's photo; its plaque is left blank
  'basket-throne-cup': render('basket-throne-cup', {
    fr: 'La Coupe du Trône de basket-ball, coupe dorée sur un socle rouge',
    en: 'The basketball Throne Cup, a gold cup on a red base',
    ar: 'كأس العرش لكرة السلة، كأس ذهبية على قاعدة حمراء',
  }),
  'north-african-championship': render('north-african-championship', {
    fr: 'Le trophée du Championnat d’Afrique du Nord',
    en: 'The North African Championship trophy',
    ar: 'كأس بطولة شمال إفريقيا',
  }),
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
  'mohammed-v-cup': 'world',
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

/** A trophy's render, football or basketball (cut out along its silhouette: see `box`) */
export const trophyPhoto = (id: string): MuseumImage | undefined => PHOTOS[id];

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
