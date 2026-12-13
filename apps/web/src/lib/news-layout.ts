import type { NewsArticle, NewsTabKey } from '@/types';
import { NEWS_TABS } from '@/types';

/** Rail beside the hero, and grid under them */
export const RAIL_SIZE = 4;
export const GRID_SIZE = 3;
/** Below this many stories the grid is dropped: hero and rail only */
export const GRID_MIN_STORIES = 6;

export interface LayoutC {
  hero: NewsArticle | null;
  rail: NewsArticle[];
  grid: NewsArticle[];
}

const newestFirst = (a: NewsArticle, b: NewsArticle) => b.published_at.localeCompare(a.published_at);

/** Stories of a tab, newest first */
export function storiesOf(articles: NewsArticle[], tab: NewsTabKey): NewsArticle[] {
  return articles.filter((a) => tab === 'all' || a.tab === tab).sort(newestFirst);
}

/** The tab's "À la une" story (the most recent pin), else its latest story */
export function leadOf(stories: NewsArticle[]): NewsArticle | null {
  const pinned = stories
    .filter((a) => a.featured)
    .sort((a, b) => (b.pinned_at ?? b.published_at).localeCompare(a.pinned_at ?? a.published_at))[0];
  return pinned ?? stories[0] ?? null;
}

/**
 * Homepage layout C for one tab: hero, then up to four stories in the rail, then three in the grid.
 * Fewer than six stories: no grid. Never an empty slot: every list holds real stories only.
 */
export function layoutC(articles: NewsArticle[], tab: NewsTabKey): LayoutC {
  const stories = storiesOf(articles, tab);
  const hero = leadOf(stories);
  const rest = stories.filter((a) => a !== hero);
  const rail = rest.slice(0, RAIL_SIZE);
  const grid = stories.length >= GRID_MIN_STORIES ? rest.slice(RAIL_SIZE, RAIL_SIZE + GRID_SIZE) : [];
  return { hero, rail, grid };
}

/** Tabs to show: "Tout" and each tab with at least one published story (none at all: no tabs) */
export function tabsWithNews(articles: NewsArticle[]): NewsTabKey[] {
  if (!articles.length) return [];
  return NEWS_TABS.filter((t) => t === 'all' || articles.some((a) => a.tab === t));
}

export const isNewsTab = (v: unknown): v is NewsTabKey => typeof v === 'string' && (NEWS_TABS as readonly string[]).includes(v);

/** Where a card goes: the article page, or the source of a curated external link */
export function storyHref(a: NewsArticle): { href: string; external: boolean } {
  if (a.source_type === 'curated_external' && a.external_url) return { href: a.external_url, external: true };
  return { href: `/news/${a.slug}`, external: false };
}

/** "3:05" / "1:02:10" from seconds */
export function formatDuration(seconds: number | undefined): string | undefined {
  if (!seconds || seconds <= 0) return undefined;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const pad = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/** ISO 8601 duration for structured data, e.g. PT3M5S */
export const isoDuration = (seconds: number) => `PT${Math.floor(seconds / 60)}M${seconds % 60}S`;
