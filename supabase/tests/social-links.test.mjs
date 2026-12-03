// Applies the base schema and the social links migration to an in-memory Postgres (PGlite), starting
// from the handles production held, and checks every link ends on the WACofficiel accounts.
// Run: npm run test:db -w apps/web
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const db = new PGlite();
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth; create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub', '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
`);
await db.exec(fs.readFileSync(path.join(dir, '20261024000100_schema.sql'), 'utf8'));

// What production held before the migration (plus a TikTok link, to check networks added in the admin)
await db.exec(`
  insert into public.site_settings (id, social_links) values (1, '[
    {"url": "https://youtube.com/@WydadAC", "network": "youtube"},
    {"url": "https://instagram.com/wydad.official", "network": "instagram"},
    {"url": "https://x.com/WACofficiel", "network": "x"},
    {"url": "https://facebook.com/WydadAC", "network": "facebook"},
    {"url": "https://www.tiktok.com/@someone", "network": "tiktok"}
  ]');
  insert into public.navigation_items (menu, label_key, href, sort, visible) values
    ('main', 'youtube_channel', 'https://youtube.com/@WydadAC', 10, true),
    ('main', 'news', '/news', 0, true);
`);
const migration = fs.readFileSync(path.join(dir, '20261202000100_social_links_wacofficiel.sql'), 'utf8');

const links = async () => (await db.query('select social_links from public.site_settings where id = 1')).rows[0].social_links;
const expected = [
  { url: 'https://www.youtube.com/@WACofficiel', network: 'youtube' },
  { url: 'https://www.instagram.com/wacofficiel/', network: 'instagram' },
  { url: 'https://x.com/WACofficiel', network: 'x' },
  { url: 'https://www.facebook.com/WACofficiel/', network: 'facebook' },
  { url: 'https://www.tiktok.com/@wacofficiel', network: 'tiktok' },
];

test('every footer link points to its WACofficiel account, in the same order', async () => {
  await db.exec(migration);
  assert.deepEqual(await links(), expected);
});

test('the menu YouTube link follows; other menu links are untouched', async () => {
  const rows = (await db.query('select label_key, href from public.navigation_items order by sort')).rows;
  assert.deepEqual(rows, [
    { label_key: 'news', href: '/news' },
    { label_key: 'youtube_channel', href: 'https://www.youtube.com/@WACofficiel' },
  ]);
});

test('running it again changes nothing', async () => {
  await db.exec(migration);
  assert.deepEqual(await links(), expected);
});
