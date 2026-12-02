import { ERAS, TIMELINE, TROPHIES_INTERNATIONAL, TROPHIES_NATIONAL, type Trophy } from '@/lib/club-info';

/**
 * The club's football honours for the museum on /club#honours, from the trophies of
 * lib/club-info.ts (the one list of seasons; the team's honours page reads it too).
 *
 * No Supabase table holds honours yet. To manage them in the admin later: a `honours` table
 * (id text primary key, scope 'national' | 'international', name jsonb l10n, seasons text[],
 * image_url, sort), public read / admin write like the other content tables, seeded from this
 * module, and a reader in lib/cms with this module as its fallback.
 */
export type L10n = { ar: string; fr: string; en: string };

export interface TrophyImage {
  src: string;
  width: number;
  height: number;
  alt: L10n;
}

/** Where a competition is played, for the trophy room */
export type Category = 'morocco' | 'africa' | 'arab' | 'intercontinental' | 'north-africa';

export interface Competition {
  id: string;
  name: L10n;
  scope: 'national' | 'international';
  category: Category;
  count: number;
  seasons: string[];
  /** A photo of the trophy; none yet for most, which show a marked placeholder */
  image?: TrophyImage;
}

const IMAGES: Record<string, TrophyImage> = {
  botola: {
    // Cropped from the club's photo: the purple banner under it is cut off
    src: '/trophies/botola-pro.jpg',
    width: 328,
    height: 444,
    alt: { fr: 'Le trophée de la Botola Pro', en: 'The Botola Pro trophy', ar: 'درع البطولة الاحترافية' },
  },
  'caf-champions-league': {
    src: '/trophies/caf-champions-league.jpg',
    width: 495,
    height: 619,
    alt: { fr: 'Le trophée de la Ligue des champions de la CAF', en: 'The CAF Champions League trophy', ar: 'كأس دوري أبطال إفريقيا' },
  },
};

const CATEGORY: Record<string, Category> = {
  botola: 'morocco',
  'throne-cup': 'morocco',
  'independence-cup': 'morocco',
  'caf-champions-league': 'africa',
  'african-cup-winners-cup': 'africa',
  'caf-super-cup': 'africa',
  'afro-asian-cup': 'intercontinental',
  'arab-champions-cup': 'arab',
  'arab-super-cup': 'arab',
  'north-african-championship': 'north-africa',
};
export const CATEGORIES: Category[] = ['morocco', 'africa', 'arab', 'intercontinental', 'north-africa'];

const NATIONAL_IDS = ['botola', 'throne-cup', 'independence-cup'];
const INTERNATIONAL_IDS = ['caf-champions-league', 'african-cup-winners-cup', 'caf-super-cup', 'afro-asian-cup', 'arab-champions-cup', 'arab-super-cup', 'north-african-championship'];

function competitions(trophies: Trophy[], ids: string[], scope: Competition['scope']): Competition[] {
  if (trophies.length !== ids.length) throw new Error(`palmares: ${trophies.length} ${scope} trophies for ${ids.length} ids`);
  return trophies.map((t, i) => ({ id: ids[i], name: t.name, scope, category: CATEGORY[ids[i]], count: t.years.length, seasons: t.years, image: IMAGES[ids[i]] }));
}

export const PALMARES: Competition[] = [
  ...competitions(TROPHIES_NATIONAL, NATIONAL_IDS, 'national'),
  ...competitions(TROPHIES_INTERNATIONAL, INTERNATIONAL_IDS, 'international'),
];

export const NATIONAL = PALMARES.filter((c) => c.scope === 'national');
export const INTERNATIONAL = PALMARES.filter((c) => c.scope === 'international');
/** The league titles hung in the entrance hall, one pennant each */
export const LEAGUE = NATIONAL.find((c) => c.id === 'botola')!;

export const totalTitles = (list: Competition[]) => list.reduce((n, c) => n + c.count, 0);

export const CHAMPIONS_LEAGUE = INTERNATIONAL.find((c) => c.id === 'caf-champions-league')!;

/** The year a title was won: the end of a season ("1947-48" → 1948, "1999-00" → 2000), or the year itself */
export function seasonYear(season: string): number {
  const [start, end] = season.split('-');
  if (!end) return Number(start);
  const century = Math.floor(Number(start) / 100) * 100;
  const year = century + Number(end.slice(-2));
  return year < Number(start) ? year + 100 : year;
}

export interface Title {
  year: number;
  season: string;
  competition: Competition;
}

/** Every title, oldest first (league before cup within a year) */
export const CHRONOLOGY: Title[] = PALMARES.flatMap((competition) => competition.seasons.map((season) => ({ year: seasonYear(season), season, competition }))).sort(
  (a, b) => a.year - b.year || PALMARES.indexOf(a.competition) - PALMARES.indexOf(b.competition),
);

export interface Decade {
  start: number;
  titles: Title[];
  /** Key dates of the club's history in this decade (lib/club-info.ts) */
  milestones: (typeof TIMELINE)[number][];
}

/** The decades with titles, oldest first */
export const DECADES: Decade[] = [...new Set(CHRONOLOGY.map((t) => Math.floor(t.year / 10) * 10))].map((start) => ({
  start,
  titles: CHRONOLOGY.filter((t) => t.year >= start && t.year < start + 10),
  milestones: TIMELINE.filter((m) => Number(m.year) >= start && Number(m.year) < start + 10),
}));

export interface AfricanNight {
  season: string;
  year: number;
  title: L10n;
  /** The paragraph of the club's history (lib/club-info.ts, ERAS) that tells this final */
  story: L10n;
}

/**
 * Each Champions League title, told with the club's own published history: the era paragraph
 * that names the year, and the key-date title of that year
 */
export const AFRICAN_NIGHTS: AfricanNight[] = CHAMPIONS_LEAGUE.seasons.map((season) => {
  const year = seasonYear(season);
  const paragraphs = ERAS.flatMap((e) => e.paragraphs);
  const story = paragraphs.find((p) => new RegExp(`\\b[Ee]n ${year}\\b`).test(p.fr) && /Ligue des champions|sacre/.test(p.fr));
  const key = TIMELINE.find((m) => Number(m.year) === year);
  if (!story || !key) throw new Error(`palmares: no published story for the ${year} Champions League`);
  return { season, year, title: key.title, story };
});
