import type { MetadataRoute } from 'next';
import { defaultLocale, locales } from '@/i18n/config';
import { SITE_URL } from '@/lib/links';
import { getLatestNews } from '@/services/news';
import { getVideos } from '@/lib/videos';
import { ALLOW_INDEXING } from '@/lib/indexing';

export const revalidate = 3600;

/** Public pages; each is listed once with its three language versions */
const PAGES = [
  '/',
  '/news',
  '/team',
  '/team/staff',
  '/team/honours',
  '/club/honours',
  '/matches',
  '/standings',
  '/team/espoirs',
  '/team/espoirs/staff',
  '/team/espoirs/fixtures',
  '/basketball',
  '/basketball/squad',
  '/basketball/staff',
  '/basketball/standings',
  '/basketball/honours',
  '/wydad-tv',
  '/club',
  '/fans',
  '/community',
  '/quiz',
  '/newsletter',
  '/gold-membership',
  '/gold-membership/yassine-bounou',
  '/billetterie',
  '/brand',
  '/boutique',
  '/sections/women',
  '/sections/academy',
];

/** Arabic, the default language, has no prefix */
const url = (locale: string, path: string) => `${SITE_URL}${locale === defaultLocale ? '' : `/${locale}`}${path === '/' ? (locale === defaultLocale ? '/' : '') : path}`;

const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap[number] => ({
  url: url(defaultLocale, path),
  lastModified,
  alternates: { languages: Object.fromEntries(locales.map((l) => [l, url(l, path)])) },
});

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Nothing listed before the public launch (lib/indexing.ts)
  if (!ALLOW_INDEXING) return [];
  const [news, videos] = await Promise.all([getLatestNews(200).catch(() => []), getVideos().catch(() => [])]);
  return [
    ...PAGES.map((path) => entry(path)),
    ...news.map((a) => entry(`/news/${a.slug}`, a.published_at)),
    ...videos.map((v) => entry(`/wydad-tv/${v.id}`, v.published_at)),
  ];
}
