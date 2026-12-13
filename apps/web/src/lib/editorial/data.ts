import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Tables } from '@/types/database';
import { pick } from '@/lib/cms/l10n';
import type { ArticleDraft } from './checks';
import type { CategoryOption } from '@/components/admin/editorial/ArticleEditor';
import { isLang } from './spec';
import { tabOf } from '@/lib/cms/news';

type Db = SupabaseClient<Database>;

export interface CategoryRow {
  id: string;
  slug: string;
  kind: 'group' | 'category';
  parentId: string | null;
  name: { fr: string; ar: string; en: string };
  description: { fr: string; ar: string; en: string };
  sport: string | null;
  active: boolean;
  sort: number;
  articles: number;
}

const tri = (v: unknown) => {
  const o = (v ?? {}) as Record<string, string>;
  return { fr: o.fr ?? '', ar: o.ar ?? '', en: o.en ?? '' };
};

/** Groups and their categories, in display order, with how many articles each holds */
export async function getTaxonomy(db: Db): Promise<{ groups: CategoryRow[]; categories: CategoryRow[] }> {
  const [{ data: rows }, { data: used }] = await Promise.all([
    db.from('categories').select('*').order('sort'),
    db.from('news_articles').select('category_id'),
  ]);
  const counts = new Map<string, number>();
  for (const r of used ?? []) counts.set(r.category_id, (counts.get(r.category_id) ?? 0) + 1);
  const all: CategoryRow[] = (rows ?? []).map((r) => ({
    id: r.id,
    slug: r.slug,
    kind: r.kind as CategoryRow['kind'],
    parentId: r.parent_id,
    name: tri(r.name),
    description: tri(r.description),
    sport: r.sport,
    active: r.active,
    sort: r.sort,
    articles: counts.get(r.id) ?? 0,
  }));
  return { groups: all.filter((c) => c.kind === 'group'), categories: all.filter((c) => c.kind === 'category') };
}

/** Choices of the article editor: active categories under their group */
export async function editorCategories(db: Db, keep?: string): Promise<CategoryOption[]> {
  const { groups, categories } = await getTaxonomy(db);
  return groups
    .flatMap((g) =>
      categories
        .filter((c) => c.parentId === g.id && (c.active || c.id === keep))
        .map((c) => ({ id: c.id, name: c.active ? c.name.fr : `${c.name.fr} (désactivée)`, group: g.name.fr, description: c.description.fr })),
    );
}

/** Editor fields of a stored article (older multilingual articles open in French) */
export function rowToDraft(row: Tables<'news_articles'>): ArticleDraft {
  const lang = isLang(row.language) ? row.language : 'fr';
  const text = (v: unknown) => pick(v as never, lang);
  const body = text(row.body);
  return {
    id: row.id,
    language: row.language && isLang(row.language) ? row.language : '',
    categoryId: row.category_id,
    title: text(row.title),
    slug: row.slug,
    excerpt: text(row.excerpt),
    bodyHtml:
      row.body_format === 'html'
        ? body
        : body
            .split(/(?:\r?\n\s*){2,}/)
            .filter(Boolean)
            .map((p) => `<p>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`)
            .join(''),
    coverUrl: row.cover_url ?? '',
    coverAlt: row.cover_alt ?? '',
    coverWidth: row.cover_width,
    coverHeight: row.cover_height,
    coverMobileUrl: row.cover_mobile_url ?? '',
    author: row.author ?? '',
    publishedAt: row.published_at ?? '',
    featured: row.featured,
    seoTitle: text(row.seo_title),
    seoDescription: text(row.seo_description),
    matchId: row.match_id ?? '',
    coverCaption: row.cover_caption ?? '',
    coverCredit: row.cover_credit ?? '',
    videoUrl: row.video_url ?? '',
    videoDuration: row.video_duration,
    ogImageUrl: row.og_image_url ?? '',
    // Linked versions are listed by the editor page; this field links a new one
    translationOf: '',
  };
}

export const articleTitle = (row: Pick<Tables<'news_articles'>, 'title' | 'language'>) => pick(row.title as never, row.language ?? 'fr');

export interface PinSlot {
  tab: 'all' | 'football' | 'basket' | 'club';
  id: string;
  title: string;
}

/**
 * Who holds "À la une" in each homepage tab now: the most recently pinned published story of the
 * tab ("all": of every tab). Shown next to the editor's pin checkbox and in the article list.
 */
export async function currentPins(db: Db): Promise<PinSlot[]> {
  const [{ data: cats }, { data: rows }] = await Promise.all([
    db.from('categories').select('id, slug, parent_id, sport'),
    db
      .from('news_articles')
      .select('id, title, language, category_id, sport, pinned_at')
      .eq('featured', true)
      .eq('status', 'published')
      .lte('published_at', new Date().toISOString())
      .order('pinned_at', { ascending: false, nullsFirst: false })
      .limit(50),
  ]);
  const slugs = new Map((cats ?? []).map((c) => [c.id, c.slug]));
  const tabs = new Map((cats ?? []).map((c) => [c.id, tabOf(c.slug, c.parent_id ? slugs.get(c.parent_id) : undefined, c.sport)]));
  const out: PinSlot[] = [];
  for (const r of rows ?? []) {
    const tab = tabs.get(r.category_id) ?? tabOf('', undefined, r.sport);
    const title = articleTitle(r) || '(sans titre)';
    if (!out.some((p) => p.tab === 'all')) out.push({ tab: 'all', id: r.id, title });
    if (!out.some((p) => p.tab === tab)) out.push({ tab, id: r.id, title });
  }
  return out;
}

/** Other language versions linked to an article (same translation group) */
export async function linkedVersions(db: Db, row: { id: string; translation_group_id: string | null }): Promise<{ slug: string; language: string | null }[]> {
  if (!row.translation_group_id) return [];
  const { data } = await db
    .from('news_articles')
    .select('id, slug, language')
    .or(`translation_group_id.eq.${row.translation_group_id},id.eq.${row.translation_group_id}`);
  return (data ?? []).filter((v) => v.id !== row.id).map((v) => ({ slug: v.slug, language: v.language }));
}
