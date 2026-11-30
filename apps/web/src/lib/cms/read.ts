import 'server-only';
import { createDataClient, createPublicClient } from '@/lib/supabase/public';

type Client = NonNullable<ReturnType<typeof createPublicClient>>;

// The client is created inside the try: if even that fails, the page keeps its bundled content
async function readWith<T>(client: () => Client | null, label: string, fallback: T, query: (db: Client) => Promise<T | null>): Promise<T> {
  try {
    const db = client();
    if (!db) return fallback;
    const result = await query(db);
    return result ?? fallback;
  } catch (err) {
    console.warn(`[cms] ${label} failed, using bundled content:`, err instanceof Error ? err.message : err);
    return fallback;
  }
}

/**
 * Reads published content from Supabase, or returns the content bundled with the site when the CMS
 * isn't live yet (see isCmsLive) or the query fails: a network error never breaks a page. Once
 * live, an empty result is real (the club removed everything) and is returned as is.
 */
export async function cmsRead<T>(label: string, fallback: T, query: (db: Client) => Promise<T | null>): Promise<T> {
  return readWith(createPublicClient, label, fallback, query);
}

/**
 * The same for data the club keeps up to date in the admin before the whole CMS goes live
 * (basketball games and standings): read as soon as Supabase is configured, whatever CMS_SOURCE
 * says. The query returns null when nothing is published yet, and the bundled content shows.
 */
export async function dataRead<T>(label: string, fallback: T, query: (db: Client) => Promise<T | null>): Promise<T> {
  return readWith(createDataClient, label, fallback, query);
}

/** Throws on a Supabase error so cmsRead falls back */
export function unwrap<R extends { data: unknown; error: { message: string } | null }>(result: R): Exclude<R['data'], null> | null {
  if (result.error) throw new Error(result.error.message);
  return (result.data ?? null) as Exclude<R['data'], null> | null;
}
