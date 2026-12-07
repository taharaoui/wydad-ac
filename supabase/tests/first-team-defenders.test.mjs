// Applies the migrations up to the Atik / Cofi fix to an in-memory Postgres (PGlite), starting from
// the squad production held (both listed as midfielders), and checks both end in defence.
// Run: npm run test:db -w apps/web
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const FIX = '20261206000100_first_team_defenders_atik_cofi.sql';
const db = new PGlite();
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth; create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  grant usage on schema public to anon, authenticated, service_role;
`);
for (const file of fs.readdirSync(dir).sort().filter((f) => f < FIX)) {
  await db.exec(fs.readFileSync(path.join(dir, file), 'utf8'));
}
const migration = fs.readFileSync(path.join(dir, FIX), 'utf8');

// Production before the fix, plus a past season where number 20 is someone else's
await db.exec(`
  insert into public.first_team_players (season, shirt_number, full_name, first_name, last_name, position) values
    ('2026-2027', 20, 'Walid Atik', 'Walid', 'Atik', 'MID'),
    ('2026-2027', 32, 'Salaheddine Cofi', 'Salaheddine', 'Cofi', 'MID'),
    ('2026-2027', 18, 'Nizar Al-Rashdan', 'Nizar', 'Al-Rashdan', 'MID'),
    ('2025-2026', 20, 'Someone Else', 'Someone', 'Else', 'MID');
`);
const positions = async () =>
  (await db.query(`select season, shirt_number, position from public.first_team_players order by season desc, shirt_number`)).rows;
const expected = [
  { season: '2026-2027', shirt_number: 18, position: 'MID' },
  { season: '2026-2027', shirt_number: 20, position: 'DEF' },
  { season: '2026-2027', shirt_number: 32, position: 'DEF' },
  { season: '2025-2026', shirt_number: 20, position: 'MID' },
];

test('Atik and Cofi move to defence; nobody else changes', async () => {
  await db.exec(migration);
  assert.deepEqual(await positions(), expected);
});

test('running it again changes nothing', async () => {
  await db.exec(migration);
  assert.deepEqual(await positions(), expected);
});
