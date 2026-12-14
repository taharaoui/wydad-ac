// Partner links (migration 20261214000200): each partner gets its website, nothing else changes.
// In-memory Postgres (PGlite). Run: npm run test:db -w apps/web
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const all = fs.readdirSync(dir).sort();
const at = all.indexOf('20261214000200_partner_links.sql');

test('every partner links to its website; order, names and logos unchanged', async () => {
  const db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth; create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text, owner uuid);
  `);
  for (const f of all.slice(0, at)) await db.exec(fs.readFileSync(path.join(dir, f), 'utf8'));
  // Production as it is now
  await db.exec(`
    insert into public.site_settings (id, partners) values (1, '[{"name":"Ingelec","logo_url":"/images/sponsors/ingelec.png"},{"name":"Kappa","logo_url":"/images/sponsors/kappa.svg"},{"name":"Coca-Cola","logo_url":"/images/sponsors/coca-cola.webp"},{"name":"Fiat","logo_url":"/images/sponsors/fiat.svg"},{"name":"Or Blanc","logo_url":"/images/sponsors/or-blanc.svg"}]')
    on conflict (id) do update set partners = excluded.partners;
  `);
  const migration = fs.readFileSync(path.join(dir, all[at]), 'utf8');
  await db.exec(migration);
  await db.exec(migration);
  const { rows } = await db.query('select partners from public.site_settings where id = 1');
  const partners = rows[0].partners;
  assert.deepEqual(partners.map((p) => p.name), ['Ingelec', 'Kappa', 'Coca-Cola', 'Fiat', 'Or Blanc']);
  assert.deepEqual(partners.map((p) => p.url), ['https://ingelec.ma/', 'https://www.kappa.com/en-us', 'https://www.coca-cola.com/ma/fr', 'https://www.fiat.ma/', 'https://prolainat.ma/']);
  assert.equal(partners[4].logo_url, '/images/sponsors/or-blanc.svg');
});
