import { z } from 'zod';

export const NewsCategoryEnum = z.enum(['match_report', 'transfer', 'club', 'interview', 'youth']);

export const NewsArticleSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.object({
    ar: z.string(),
    fr: z.string(),
    en: z.string(),
  }),
  excerpt: z.object({
    ar: z.string(),
    fr: z.string(),
    en: z.string(),
  }),
  body: z.object({
    ar: z.string(),
    fr: z.string(),
    en: z.string(),
  }),
  /** Category slug: one of NewsCategoryEnum for bundled articles, any CMS category otherwise */
  category: z.string(),
  /** Category name from the CMS, in the page language (bundled categories use the `news` messages) */
  category_label: z.string().optional(),
  /** Section the story is about; football when omitted */
  sport: z.enum(['football', 'basketball']).optional(),
  cover_image_url: z.string().optional(),
  /** CSS object-position for crops of the cover, e.g. "center 78%" */
  cover_position: z.string().optional(),
  /** Portrait covers (club graphics) are shown as a poster in the hero instead of full-bleed */
  cover_orientation: z.enum(['landscape', 'portrait']).optional(),
  /** Linked match, for match reports (opens the match centre) */
  match_id: z.string().optional(),
  published_at: z.string(), // ISO datetime
  read_time_minutes: z.number(),
  author: z.string().optional(),
  seo_title: z.string().optional(),
  seo_description: z.string().optional(),
  /** Articles written in the CMS editor are in one language; omitted for stories in all three */
  language: z.enum(['ar', 'fr', 'en']).optional(),
  /** Sanitised rich text (CMS editor); `body` keeps the plain text of older articles */
  body_html: z.string().optional(),
  cover_alt: z.string().optional(),
  /** Portrait (4:5) crop of the cover for phones */
  cover_mobile_url: z.string().optional(),
  /** 16:9 cover made to the newsroom standard (1200 × 675): shown whole instead of cropped */
  cover_wide: z.boolean().optional(),
  featured: z.boolean().optional(),
  /** When it took the "À la une" slot; the most recent pin leads */
  pinned_at: z.string().optional(),
  /** Homepage and listing tab: Football, Basket or Club (from the category's group) */
  tab: z.enum(['football', 'basket', 'club']).optional(),
  cover_caption: z.string().optional(),
  cover_credit: z.string().optional(),
  /** YouTube or Vimeo link shown instead of the lead image */
  video_url: z.string().optional(),
  /** Video length in seconds */
  video_duration: z.number().optional(),
  /** Sharing image when it differs from the cover */
  og_image_url: z.string().optional(),
  /** Groups the FR, AR and EN versions of one story */
  translation_group_id: z.string().optional(),
  /** editorial, or one of the future automated sources; curated_external opens external_url */
  source_type: z.enum(['editorial', 'auto_match_preview', 'auto_match_report', 'curated_external']).optional(),
  external_url: z.string().optional(),
  /** Last change to the text or images after publication ("Mis à jour") */
  edited_at: z.string().optional(),
});
export type NewsArticle = z.infer<typeof NewsArticleSchema>;
export type NewsTab = NonNullable<NewsArticle['tab']>;
/** Tabs in display order ("all" is the default and is always shown when there is news) */
export const NEWS_TABS = ['all', 'football', 'basket', 'club'] as const;
export type NewsTabKey = (typeof NEWS_TABS)[number];
