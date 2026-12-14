// Home page order (migration 20261212000500): only the sort changes; visibility and titles stay.
// In-memory Postgres (PGlite). Run: npm run test:db -w apps/web
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const all = fs.readdirSync(dir).sort();
const order = all.indexOf('20261212000500_home_sections_order.sql');

test('sections take the new order, keeping what the admin hid and retitled', async () => {
  const db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth; create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text, owner uuid);
  `);
  for (const f of all.slice(0, order)) await db.exec(fs.readFileSync(path.join(dir, f), 'utf8'));
  // The production order before this change, with one section hidden and one retitled in the admin
  await db.exec(`
    insert into public.home_sections (key, visible, sort, title) values
      ('fixtures', true, 0, null), ('news', true, 10, null), ('museum', true, 11, null), ('teams', true, 30, '{"fr":"Nos équipes"}'),
      ('standings', true, 40, null), ('brand', true, 50, null), ('instagram', false, 60, null), ('newsletter', true, 70, null);
  `);
  const migration = fs.readFileSync(path.join(dir, all[order]), 'utf8');
  await db.exec(migration);
  await db.exec(migration);
  const { rows } = await db.query('select key, visible, title from public.home_sections order by sort');
  assert.deepEqual(rows.map((r) => r.key), ['fixtures', 'standings', 'teams', 'news', 'brand', 'museum', 'instagram', 'newsletter']);
  assert.equal(rows.find((r) => r.key === 'instagram').visible, false, 'hidden stays hidden');
  assert.deepEqual(rows.find((r) => r.key === 'teams').title, { fr: 'Nos équipes' }, 'title kept');
});

test('the story order (20261213000100): news, teams, honours, then brand and Gold', async () => {
  const db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth; create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text, owner uuid);
  `);
  const at = all.indexOf('20261213000100_home_story_order.sql');
  for (const f of all.slice(0, at)) await db.exec(fs.readFileSync(path.join(dir, f), 'utf8'));
  // The production order before this change, with one section hidden and one retitled in the admin
  await db.exec(`
    insert into public.home_sections (key, visible, sort, title) values
      ('fixtures', true, 0, null), ('standings', true, 10, null), ('teams', true, 20, '{"fr":"Nos équipes"}'), ('news', true, 30, null),
      ('brand', true, 40, null), ('museum', true, 50, null), ('instagram', false, 60, null), ('newsletter', true, 70, null)
    on conflict (key) do update set visible = excluded.visible, sort = excluded.sort, title = excluded.title;
  `);
  const migration = fs.readFileSync(path.join(dir, all[at]), 'utf8');
  await db.exec(migration);
  await db.exec(migration);
  const { rows } = await db.query('select key, visible, title from public.home_sections order by sort');
  assert.deepEqual(rows.map((r) => r.key), ['fixtures', 'standings', 'news', 'teams', 'museum', 'brand', 'instagram', 'newsletter']);
  assert.equal(rows.find((r) => r.key === 'instagram').visible, false, 'hidden stays hidden');
  assert.deepEqual(rows.find((r) => r.key === 'teams').title, { fr: 'Nos équipes' }, 'title kept');
});
