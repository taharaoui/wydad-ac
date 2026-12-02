import { TROPHIES_INTERNATIONAL, TROPHIES_NATIONAL, type Trophy } from '@/lib/club-info';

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

export interface Competition {
  id: string;
  name: L10n;
  scope: 'national' | 'international';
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

const NATIONAL_IDS = ['botola', 'throne-cup', 'independence-cup'];
const INTERNATIONAL_IDS = ['caf-champions-league', 'african-cup-winners-cup', 'caf-super-cup', 'afro-asian-cup', 'arab-champions-cup', 'arab-super-cup', 'north-african-championship'];

function competitions(trophies: Trophy[], ids: string[], scope: Competition['scope']): Competition[] {
  if (trophies.length !== ids.length) throw new Error(`palmares: ${trophies.length} ${scope} trophies for ${ids.length} ids`);
  return trophies.map((t, i) => ({ id: ids[i], name: t.name, scope, count: t.years.length, seasons: t.years, image: IMAGES[ids[i]] }));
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
