import 'server-only';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';
import { CMS_TAG, SUPABASE_ANON_KEY, SUPABASE_URL, isCmsLive, isSupabaseConfigured } from './config';

/** Anonymous (anon key) client whose responses go through Next's data cache under the `cms` tag */
function anonClient() {
  return createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, next: { tags: [CMS_TAG], revalidate: 300 } }),
    },
  });
}

/**
 * Anonymous client for public pages: it only ever sees what RLS lets visitors see (published
 * content). Responses are refreshed every 5 minutes and immediately after an admin edit.
 */
export function createPublicClient() {
  if (!isCmsLive()) return null;
  return anonClient();
}

/**
 * The same client for data that exists only in Supabase, with no bundled copy to keep showing until
 * the CMS goes live (the first-team squad): available as soon as Supabase is configured.
 */
export function createDataClient() {
  if (!isSupabaseConfigured()) return null;
  return anonClient();
}
