// The TikTok link (migration 20261212000200): appended once to the footer's social links, after the
// four existing networks; a TikTok link already set in the admin is kept. In-memory Postgres (PGlite).
// Run: npm run test:db -w apps/web
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const migration = fs.readFileSync(path.join(dir, '20261212000200_social_links_tiktok.sql'), 'utf8');
const TIKTOK = { network: 'tiktok', url: 'https://www.tiktok.com/@wacofficiel' };
const FOUR = [
  { network: 'youtube', url: 'https://www.youtube.com/@WACofficiel' },
  { network: 'instagram', url: 'https://www.instagram.com/wacofficiel/' },
  { network: 'x', url: 'https://x.com/WACofficiel' },
  { network: 'facebook', url: 'https://www.facebook.com/WACofficiel/' },
];

async function database(socialLinks) {
  const db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
  `);
  await db.exec(fs.readFileSync(path.join(dir, '20261024000100_schema.sql'), 'utf8'));
  await db.query('insert into public.site_settings (id, social_links) values (1, $1)', [JSON.stringify(socialLinks)]);
  return db;
}
const links = async (db) => (await db.query('select social_links from public.site_settings where id = 1')).rows[0].social_links;

test('TikTok is added after the four networks production holds; running it again changes nothing', async () => {
  const db = await database(FOUR);
  await db.exec(migration);
  assert.deepEqual(await links(db), [...FOUR, TIKTOK]);
  await db.exec(migration);
  assert.deepEqual(await links(db), [...FOUR, TIKTOK]);
});

test('a TikTok link already set in the admin is kept where it is', async () => {
  const own = [{ network: 'tiktok', url: 'https://www.tiktok.com/@wacofficiel' }, ...FOUR];
  const db = await database(own);
  await db.exec(migration);
  assert.deepEqual(await links(db), own);
});
