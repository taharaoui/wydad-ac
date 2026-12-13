import 'server-only';
import type { NewsArticle, NewsTab, NewsTabKey } from '@/types';
import type { Tables } from '@/types/database';
import { mockNews } from '@/lib/mock-data';
import { cmsRead, unwrap } from './read';
import { leadOf, storiesOf } from '@/lib/news-layout';
import { full, pick, toLang } from './l10n';

type Client = Parameters<Parameters<typeof cmsRead>[2]>[0];

type CategoryInfo = { slug: string; label: string; tab: NewsTab };

/**
 * Tab of a category: its group (Football, Autres sports → Basket, Club). Older topic categories
 * have no group: their stories are football, or basket for the basketball section.
 */
export function tabOf(slug: string, groupSlug: string | undefined, sport?: string | null): NewsTab {
  const key = groupSlug ?? slug;
  if (key === 'other_sports' || slug === 'basketball' || sport === 'basketball') return 'basket';
  if (key === 'club') return 'club';
  return 'football';
}

export async function categoryMap(db: Client, locale: string): Promise<Map<string, CategoryInfo>> {
  const rows = unwrap(await db.from('categories').select('id, slug, name, parent_id, sport')) ?? [];
  const slugs = new Map(rows.map((c) => [c.id, c.slug]));
  return new Map(
    rows.map((c) => [c.id, { slug: c.slug, label: pick(c.name, locale), tab: tabOf(c.slug, c.parent_id ? slugs.get(c.parent_id) : undefined, c.sport) }]),
  );
}

export function toArticle(row: Tables<'news_articles'>, categories: Map<string, CategoryInfo>, locale: string): NewsArticle {
  const category = categories.get(row.category_id);
  const opt = <T,>(v: T | null | undefined) => v ?? undefined;
  return {
    id: row.legacy_id ?? row.id,
    slug: row.slug,
    title: full(row.title),
    excerpt: full(row.excerpt),
    body: full(row.body),
    category: category?.slug ?? 'club',
    category_label: category?.label || undefined,
    sport: row.sport === 'basketball' ? 'basketball' : row.sport === 'football' ? 'football' : undefined,
    cover_image_url: row.cover_url ?? undefined,
    cover_position: row.cover_position ?? undefined,
    cover_orientation: (row.cover_orientation as NewsArticle['cover_orientation']) ?? undefined,
    match_id: row.match_id ?? undefined,
    published_at: row.published_at ?? row.created_at,
    read_time_minutes: row.read_time_minutes,
    author: row.author ?? undefined,
    seo_title: pick(row.seo_title, locale) || undefined,
    seo_description: pick(row.seo_description, locale) || undefined,
    language: (row.language as NewsArticle['language']) ?? undefined,
    body_html: row.body_format === 'html' ? pick(row.body, row.language ?? locale) : undefined,
    cover_alt: row.cover_alt ?? undefined,
    cover_mobile_url: row.cover_mobile_url ?? undefined,
    cover_wide: !!row.cover_width,
    featured: row.featured,
    pinned_at: opt(row.pinned_at),
    tab: category?.tab ?? tabOf('', undefined, row.sport),
    cover_caption: opt(row.cover_caption),
    cover_credit: opt(row.cover_credit),
    video_url: opt(row.video_url),
    video_duration: opt(row.video_duration),
    og_image_url: opt(row.og_image_url),
    translation_group_id: opt(row.translation_group_id),
    source_type: (row.source_type as NewsArticle['source_type']) ?? 'editorial',
    external_url: opt(row.external_url),
    edited_at: opt(row.edited_at),
  };
}

/** Tab of a bundled article (they predate the CMS taxonomy) */
const bundledTab = (a: NewsArticle): NewsTab => a.tab ?? tabOf(a.category, undefined, a.sport);
const withTab = (a: NewsArticle): NewsArticle => ({ ...a, tab: bundledTab(a) });

/**
 * Published articles, newest first (RLS hides drafts and articles scheduled for later): those
 * written in the page language, and the older ones written in all three.
 */
export async function cmsLatestNews(limit: number, locale = 'fr', category?: string): Promise<NewsArticle[]> {
  const bundled = mockNews.filter((n) => !category || n.category === category).slice(0, limit).map(withTab);
  return cmsRead('news_articles', bundled, async (db) => {
    const categories = await categoryMap(db, locale);
    let query = db
      .from('news_articles')
      .select('*')
      .or(`language.is.null,language.eq.${toLang(locale)}`)
      .order('published_at', { ascending: false })
      .limit(limit);
    if (category) {
      const id = [...categories].find(([, c]) => c.slug === category)?.[0];
      if (!id) return [];
      query = query.eq('category_id', id);
    }
    const rows = unwrap(await query) ?? [];
    return rows.map((r) => toArticle(r, categories, locale));
  });
}

export async function cmsNewsBySlug(slug: string, locale = 'fr'): Promise<NewsArticle | null> {
  const found = await cmsRead<{ article: NewsArticle | null }>(
    'news_articles/slug',
    { article: (() => { const a = mockNews.find((n) => n.slug === slug); return a ? withTab(a) : null; })() },
    async (db) => {
      const row = unwrap(await db.from('news_articles').select('*').eq('slug', slug).maybeSingle());
      if (!row) return { article: null };
      return { article: toArticle(row, await categoryMap(db, locale), locale) };
    },
  );
  return found.article;
}

export interface NewsPage {
  items: NewsArticle[];
  total: number;
  /** The story holding the "À la une" slot of this tab, shown first on page 1 and not repeated */
  pinned: NewsArticle | null;
}

/**
 * One page of the news listing for a tab, newest first. The tab's pinned story opens page 1 and is
 * left out of the list, so it never shows twice; every page holds `perPage` stories in all.
 */
export async function cmsNewsPage(locale: string, tab: NewsTabKey, page: number, perPage: number): Promise<NewsPage> {
  // Bundled articles follow the same rule: the most recent pin opens page 1
  const all = storiesOf(mockNews.map(withTab), tab);
  const pin = leadOf(all.filter((a) => a.featured));
  const rest = all.filter((a) => a !== pin);
  const from = (page - 1) * perPage - (pin && page > 1 ? 1 : 0);
  const bundled: NewsPage = {
    items: rest.slice(from, from + (pin && page === 1 ? perPage - 1 : perPage)),
    total: all.length,
    pinned: page === 1 ? pin : null,
  };
  return cmsRead('news_articles/page', bundled, async (db) => {
    const categories = await categoryMap(db, locale);
    const ids = [...categories].filter(([, c]) => tab === 'all' || c.tab === tab).map(([id]) => id);
    if (!ids.length) return { items: [], total: 0, pinned: null };
    const base = () =>
      db.from('news_articles').select('*', { count: 'exact' }).or(`language.is.null,language.eq.${toLang(locale)}`).in('category_id', ids);

    const pinnedRow = (unwrap(await base().eq('featured', true).order('pinned_at', { ascending: false, nullsFirst: false }).limit(1)) ?? [])[0];
    const pinned = pinnedRow ? toArticle(pinnedRow, categories, locale) : null;
    // With a pin, page 1 keeps a slot for it and the next pages start one story earlier
    const from = (page - 1) * perPage - (pinned && page > 1 ? 1 : 0);
    const size = pinned && page === 1 ? perPage - 1 : perPage;
    let query = base().order('published_at', { ascending: false });
    if (pinnedRow) query = query.neq('id', pinnedRow.id);
    const res = await query.range(from, from + size - 1);
    const rows = unwrap(res) ?? [];
    return { items: rows.map((r) => toArticle(r, categories, locale)), total: (res.count ?? 0) + (pinned ? 1 : 0), pinned: page === 1 ? pinned : null };
  });
}

/** The other language versions of a story (hreflang), published and due */
export async function cmsTranslations(groupId: string | undefined, exceptId: string): Promise<{ language: string; slug: string }[]> {
  if (!groupId) return [];
  return cmsRead('news_articles/translations', [], async (db) => {
    const rows = unwrap(await db.from('news_articles').select('id, slug, language').eq('translation_group_id', groupId).neq('id', exceptId)) ?? [];
    return rows.filter((r) => r.language).map((r) => ({ language: r.language!, slug: r.slug }));
  });
}
