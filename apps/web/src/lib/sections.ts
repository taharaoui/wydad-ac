import { fetchInstagramFeed, type InstagramFeed } from './instagram';
import { SECTION_SNAPSHOTS } from './section-snapshots';

/**
 * Club sections fed by their official Instagram account (read live, local snapshot as fallback):
 * women's football, the Wydad Football School and basketball's academy highlight. Texts are in the `sections` messages under the section key; highlights retell
 * posts from the account and link to them.
 */
export type SectionKey = 'women' | 'academy' | 'basketball';

export interface SectionHighlight {
  /** Message keys: `{key}.{id}_title` and `{key}.{id}_text` */
  id: string;
  image: string;
  /** ISO date of the source post */
  date: string;
  url: string;
  /** Optional call to action (e.g. a registration form): label key `{key}.{id}_cta` */
  cta?: string;
}

export interface SectionConfig {
  key: SectionKey;
  instagram: string;
  facebook?: string;
  hero: string;
  /** CSS object-position of the hero photo */
  heroPosition?: string;
  highlights: SectionHighlight[];
  /** Extra photos with their own heading (`{key}.gallery_title`) */
  gallery?: { images: string[]; url: string };
  /** People named by the section, label key `{key}.staff_{role}` */
  staff?: { role: string; name: string }[];
}

const ig = (shortcode: string) => `https://www.instagram.com/p/${shortcode}/`;
const img = (key: SectionKey, file: string) => `/images/sections/${key}/${file}.jpg`;

export const SECTION_PAGES: SectionConfig[] = [
  {
    key: 'women',
    instagram: 'wydadacwomen',
    hero: img('women', 'DerRYo-iKzR'),
    heroPosition: '50% 20%',
    highlights: [],
  },
  {
    key: 'academy',
    instagram: 'wydadacschool',
    hero: img('academy', 'DbAnzQzPps6'),
    heroPosition: '50% 40%',
    highlights: [
      { id: 'registrations', image: img('academy', 'Dc_XJqnDm8D'), date: '2026-09-07', url: 'https://app.atlasclubmorocco.com/inscription/INS-Z9UZL5', cta: 'register' },
      { id: 'summer_camp', image: img('academy', 'DbAnzQzPps6'), date: '2026-07-20', url: ig('DbAnzQzPps6') },
    ],
  },
  {
    key: 'basketball',
    instagram: 'wacbasketball',
    hero: img('basketball', 'Dep1utPIiJo'),
    highlights: [
      { id: 'academy', image: img('basketball', 'Dee8jhVRSYE'), date: '2026-10-14', url: 'https://wydadbasketball.ma/inscription/', cta: 'register' },
    ],
  },
];

/** Sections with their own page at /sections/{key} (basketball has its own pages) */
export const SECTION_ROUTES = SECTION_PAGES.filter((s) => s.key !== 'basketball').map((s) => s.key);

export const getSection = (key: string) => SECTION_PAGES.find((s) => s.key === key);

/** Live feed of the section's account, or its snapshot */
export async function getSectionFeed(section: SectionConfig): Promise<InstagramFeed> {
  return (await fetchInstagramFeed(section.instagram)) ?? SECTION_SNAPSHOTS[section.key];
}

/** The bundled highlights of a section with their texts from the `sections` messages */
export function bundledHighlights(section: SectionConfig, t: (key: string) => string) {
  return section.highlights.map((h) => ({
    id: h.id,
    image: h.image,
    date: h.date,
    url: h.url,
    title: t(`${section.key}.${h.id}_title`),
    text: t(`${section.key}.${h.id}_text`),
    cta: h.cta ? t(h.cta) : undefined,
  }));
}
