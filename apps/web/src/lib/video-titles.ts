import 'server-only';
import { defaultLocale, locales, type Locale } from '@/i18n/config';
import type { Video } from '@/lib/videos';
import overridesFile from '@/data/video-title-overrides.json';

/**
 * Wydad TV titles in the site's language. The channel publishes one title per video (usually
 * English); translations live in src/data/video-title-overrides.json, keyed by YouTube id →
 * { ar, fr, en }. A video or language missing there keeps its original YouTube title.
 * `npm run videos:missing` lists the videos still to translate.
 */

type Overrides = Record<string, Partial<Record<Locale, string>>>;
const overrides = overridesFile as Overrides;

/** Arabic script is reliable to detect; Latin-script titles are taken as English */
export function detectTitleLang(title: string): Locale {
  return /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/.test(title) ? 'ar' : 'en';
}

export interface LocalizedTitle {
  title: string;
  /** Language the returned title is in, for the element's lang/dir */
  lang: Locale;
}

export function localizeVideoTitle(video: Pick<Video, 'id' | 'title'>, locale: string): LocalizedTitle {
  const target = (locales as readonly string[]).includes(locale) ? (locale as Locale) : defaultLocale;
  const translated = overrides[video.id]?.[target]?.trim();
  if (translated) return { title: translated, lang: target };
  return { title: video.title, lang: detectTitleLang(video.title) };
}

/** The videos with their titles in `locale` (title_lang says which language each title ended up in) */
export function localizeVideos<V extends Video>(videos: V[], locale: string): V[] {
  return videos.map((v) => {
    const { title, lang } = localizeVideoTitle(v, locale);
    return { ...v, title, title_lang: lang };
  });
}
