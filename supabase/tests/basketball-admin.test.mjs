// Basketball managed from the admin (migration 20261130000100): the league and its twelve clubs are
// there, re-running the migration or the seed duplicates nothing and overwrites nothing, no game or
// standings row is inserted, and a standings row takes a points difference. In-memory Postgres
// (PGlite) set up like Supabase.
// Run: npm run test:db -w apps/web
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const supabaseDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const migrationsDir = path.join(supabaseDir, 'migrations');
const MIGRATION = '20261130000100_basketball_admin.sql';
const db = new PGlite();
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth; create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
`);
const files = fs.readdirSync(migrationsDir).sort();
// Production already has the seed's rows when this migration arrives: apply everything before it,
// then the seed, then the migration
for (const file of files.filter((f) => f < MIGRATION)) await db.exec(fs.readFileSync(path.join(migrationsDir, file), 'utf8'));
// The seed of that time had no museum section on the home page (added by 20261207000100_home_museum)
const seed = fs.readFileSync(path.join(supabaseDir, 'seed.sql'), 'utf8').replace(/^insert into public\.home_sections .*'museum'.*$/m, '');
await db.exec(seed);
// A name changed in the admin before the migration runs: the migration must keep it
await db.exec(`update public.teams set name = 'Wydad Athletic Club' where slug = 'basketball-tm_805667'`);
const before = (await db.query(`select (select count(*) from public.matches)::int as matches, (select count(*) from public.standings)::int as standings`)).rows[0];
for (const file of files.filter((f) => f >= MIGRATION)) await db.exec(fs.readFileSync(path.join(migrationsDir, file), 'utf8'));

const SLUGS = [
  'basketball-tm_805667', 'basketball-tm_446779', 'basketball-tm_337870', 'basketball-bb-as-sale', 'basketball-tm_1309697', 'basketball-tm_602409',
  'basketball-bb-alliance-casablanca', 'basketball-tm_029484', 'basketball-tm_446704', 'basketball-tm_4560072', 'basketball-bb-ase', 'basketball-bb-majd-tanja',
];
const teams = async () => (await db.query(`select slug, name, short_name, external_id, is_wydad from public.teams where sport = 'basketball' order by slug`)).rows;

test('the DISLOG Basketball League, season 2026-27', async () => {
  const { rows } = await db.query(`select name, short_name, season, sport from public.competitions where slug = 'dislog-basketball-league'`);
  assert.deepEqual(rows, [{ name: 'DISLOG Basketball League', short_name: 'DBL', season: '2026-27', sport: 'basketball' }]);
});

test('the twelve clubs, with the slugs of seed.ts and the ids of lib/basketball.ts', async () => {
  const rows = await teams();
  assert.deepEqual(rows.map((r) => r.slug).sort(), [...SLUGS].sort());
  for (const r of rows) assert.equal(r.slug, `basketball-${r.external_id}`);
  assert.deepEqual(rows.filter((r) => r.is_wydad).map((r) => r.slug), ['basketball-tm_805667']);
  assert.ok(rows.some((r) => r.name === 'AS Essaouira' && r.external_id === 'bb-ase'));
});

test('existing rows are kept as they are; running the migration and the seed again changes nothing', async () => {
  assert.equal((await teams()).find((r) => r.slug === 'basketball-tm_805667').name, 'Wydad Athletic Club');
  const snapshot = await teams();
  await db.exec(fs.readFileSync(path.join(migrationsDir, MIGRATION), 'utf8'));
  await db.exec(seed);
  assert.deepEqual(await teams(), snapshot);
  assert.equal((await db.query(`select count(*)::int as n from public.competitions where slug = 'dislog-basketball-league'`)).rows[0].n, 1);
});

test('the migration inserts no game and no standings row', async () => {
  const after = (await db.query(`select (select count(*) from public.matches)::int as matches, (select count(*) from public.standings)::int as standings`)).rows[0];
  assert.deepEqual(after, before);
  assert.equal(after.standings, 0);
});

test('a standings row takes a signed difference; points for / against may stay empty', async () => {
  await db.exec(`
    insert into public.standings (competition_id, team_id, position, played, won, lost, points, point_diff)
    select c.id, t.id, 1, 8, 8, 0, 16, 191 from public.competitions c, public.teams t
    where c.slug = 'dislog-basketball-league' and t.slug = 'basketball-tm_805667';
    insert into public.standings (competition_id, team_id, position, played, won, lost, points, point_diff)
    select c.id, t.id, 5, 8, 5, 3, 13, -91 from public.competitions c, public.teams t
    where c.slug = 'dislog-basketball-league' and t.slug = 'basketball-tm_1309697';
  `);
  const { rows } = await db.query(`select position, point_diff, points_for, points_against, drawn from public.standings order by position`);
  assert.deepEqual(rows, [
    { position: 1, point_diff: 191, points_for: null, points_against: null, drawn: 0 },
    { position: 5, point_diff: -91, points_for: null, points_against: null, drawn: 0 },
  ]);
});

test('visitors read the clubs and the standings, and cannot change them', async () => {
  await db.exec('set role anon');
  try {
    assert.equal((await db.query(`select count(*)::int as n from public.teams where sport = 'basketball'`)).rows[0].n, 12);
    assert.equal((await db.query(`select count(*)::int as n from public.standings`)).rows[0].n, 2);
    // RLS: an update or delete reaches no row, an insert is refused
    assert.equal((await db.query(`update public.standings set points = 99 returning id`)).rows.length, 0);
    assert.equal((await db.query(`delete from public.standings returning id`)).rows.length, 0);
    assert.equal((await db.query(`update public.teams set name = 'x' where slug = 'basketball-bb-ase' returning id`)).rows.length, 0);
    await assert.rejects(
      db.query(`insert into public.standings (competition_id, team_id, position, points) select competition_id, team_id, 3, 1 from public.standings limit 1`),
      /row-level security|permission denied/,
    );
  } finally {
    await db.exec('reset role');
  }
});
