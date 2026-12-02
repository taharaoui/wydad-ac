import 'server-only';
import { unstable_cache } from 'next/cache';
import { defaultLocale, locales, type Locale } from '@/i18n/config';
import type { Video } from '@/lib/videos';
import overridesFile from '@/data/video-title-overrides.json';

/**
 * Wydad TV titles in the site's language. The channel publishes one title per video (usually
 * English); the original stays the source of truth and each locale is resolved in this order:
 *   1. src/data/video-title-overrides.json ({ "<youtube id>": { "ar": "…", "fr": "…", "en": "…" } }), always wins
 *   2. the original, when it is already in that language
 *   3. a machine translation (Claude, server-side), cached per video, locale and title
 *   4. the original, when translation is unavailable or fails, so nothing breaks
 */

type Overrides = Record<string, Partial<Record<Locale, string>>>;
const overrides = overridesFile as Overrides;

const MODEL = 'claude-haiku-5-5';
const LANGUAGE_NAMES: Record<Locale, string> = { ar: 'Arabic', fr: 'French', en: 'English' };

/** Arabic script is reliable to detect; Latin-script titles are taken as English */
export function detectTitleLang(title: string): Locale {
  return /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/.test(title) ? 'ar' : 'en';
}

const SYSTEM = [
  'You translate YouTube video titles from the official channel of Wydad AC, a Moroccan football club.',
  'Translate only the title text. Keep these untranslated, exactly as written: Wydad, Wydad AC, WAC, Botola, Botola Pro, CAF,',
  'and every name of a person, club, competition, stadium or training ground (for example Benjelloun). Keep scores such as',
  '2-0, numbers, the "|" separators, quotation marks and exclamation marks. Do not add, explain or drop anything.',
  'Reply with the translated title only, on one line.',
].join(' ');

async function translate(title: string, from: Locale, to: Locale): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not set');

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2026-10-21' },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 300,
      thinking: { type: 'disabled' },
      output_config: { effort: 'low' },
      system: SYSTEM,
      messages: [
        {
          role: 'user',
          content: `Translate this title from ${LANGUAGE_NAMES[from]} into ${LANGUAGE_NAMES[to]}.\n<title>${title}</title>`,
        },
      ],
    }),
    // The result is cached by unstable_cache below, not by the fetch cache
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const message = (await res.json()) as { stop_reason: string; content: { type: string; text?: string }[] };
  if (message.stop_reason !== 'end_turn') throw new Error(`stop_reason ${message.stop_reason}`);
  const text = message.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text ?? '')
    .join('')
    .replace(/<\/?title>/g, '')
    .trim();
  // A title, not an essay: reject empty, multi-line or runaway output
  if (!text || text.includes('\n') || text.length > title.length * 3 + 40) throw new Error('unexpected output');
  if (to === 'ar' && detectTitleLang(text) !== 'ar') throw new Error('output is not Arabic');
  return text;
}

/**
 * Cached per video, locale and original title (a retitled video is translated again). A failure
 * throws inside the cache, so it is never stored and the next request retries.
 */
function cachedTranslation(id: string, title: string, from: Locale, to: Locale): Promise<string> {
  return unstable_cache(() => translate(title, from, to), ['video-title', id, to, title], {
    revalidate: false,
    tags: ['video-titles'],
  })();
}

export interface LocalizedTitle {
  title: string;
  /** Language the returned title is in, for the element's lang/dir */
  lang: Locale;
}

export async function localizeVideoTitle(video: Pick<Video, 'id' | 'title'>, locale: string): Promise<LocalizedTitle> {
  const target = (locales as readonly string[]).includes(locale) ? (locale as Locale) : defaultLocale;
  const manual = overrides[video.id]?.[target];
  if (manual) return { title: manual, lang: target };

  const source = detectTitleLang(video.title);
  if (source === target) return { title: video.title, lang: source };

  try {
    return { title: await cachedTranslation(video.id, video.title, source, target), lang: target };
  } catch (err) {
    console.warn(`[video-titles] ${video.id} → ${target} kept in the original:`, err instanceof Error ? err.message : err);
    return { title: video.title, lang: source };
  }
}

/** The videos with their titles in `locale` (title_lang says which language each title ended up in) */
export async function localizeVideos<V extends Video>(videos: V[], locale: string): Promise<V[]> {
  return Promise.all(
    videos.map(async (v) => {
      const { title, lang } = await localizeVideoTitle(v, locale);
      return { ...v, title, title_lang: lang };
    }),
  );
}

