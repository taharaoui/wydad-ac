// The 30 Nov 2026 basketball data (supabase/seeds/basketball_2026_11_30.sql) on a database in the
// state production is in: migrations, seed.sql, then the basketball migration. Every row lands, the
// two games already there are updated rather than duplicated, and running it again changes nothing.
// In-memory Postgres (PGlite). Run: npm run test:db -w apps/web
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const supabaseDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const migrationsDir = path.join(supabaseDir, 'migrations');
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
const BASKETBALL = '20261130000100_basketball_admin.sql';
for (const file of files.filter((f) => f < BASKETBALL)) await db.exec(fs.readFileSync(path.join(migrationsDir, file), 'utf8'));
// The seed of that time had no museum section on the home page (added by 20261207000100_home_museum)
await db.exec(fs.readFileSync(path.join(supabaseDir, 'seed.sql'), 'utf8').replace(/^insert into public\.home_sections .*'museum'.*$/m, ''));
for (const file of files.filter((f) => f >= BASKETBALL)) await db.exec(fs.readFileSync(path.join(migrationsDir, file), 'utf8'));
// Production's two games still have their former 18:00Z kickoff
await db.exec(`update public.matches set kickoff = kickoff - interval '1 hour' where slug in ('bb-wac-fus-2026-10-26', 'bb-wac-ass-2026-11-30')`);
const data = fs.readFileSync(path.join(supabaseDir, 'seeds', 'basketball_2026_11_30.sql'), 'utf8');
await db.exec(data);
await db.exec(fs.readFileSync(path.join(supabaseDir, 'seeds', 'amal_essaouira_2026_12_02.sql'), 'utf8'));

const games = async () =>
  (await db.query(`
    select m.slug, to_char(m.kickoff at time zone 'UTC', 'YYYY-MM-DD HH24:MI') as kickoff, h.slug as home, a.slug as away, m.score_home, m.score_away,
      m.match_status::text as state, m.status::text as status, m.tickets_url, m.matchday
    from public.matches m join public.teams h on h.id = m.home_team_id join public.teams a on a.id = m.away_team_id
    where m.sport = 'basketball' order by m.kickoff`)).rows;
const table = async () =>
  (await db.query(`
    select s.position, t.name, s.played, s.won, s.lost, s.points, s.point_diff from public.standings s join public.teams t on t.id = s.team_id order by s.position`)).rows;

test('the eight Wydad results, finished and published, home team first', async () => {
  const rows = await games();
  assert.deepEqual(rows.map((g) => [g.slug, g.score_home, g.score_away]), [
    ['bb-wac-ase-2026-10-11', 94, 48],
    ['bb-rsb-wac-2026-10-18', 56, 66],
    ['bb-wac-fus-2026-10-26', 61, 51],
    ['bb-wac-asc-2026-11-02', 67, 36],
    ['bb-mtb-wac-2026-11-08', 39, 76],
    ['bb-wac-irt-2026-11-16', 63, 40],
    ['bb-kacm-wac-2026-11-23', 63, 74],
    ['bb-wac-ass-2026-11-30', 76, 53],
  ]);
  assert.ok(rows.every((g) => g.state === 'finished' && g.status === 'published'));
  assert.ok(rows.every((g) => g.home === 'basketball-tm_805667' || g.away === 'basketball-tm_805667'));
});

test('the two games already there: updated in place (19:00, final score), the rest of the row kept', async () => {
  const rows = await games();
  const fus = rows.find((g) => g.slug === 'bb-wac-fus-2026-10-26');
  const ass = rows.find((g) => g.slug === 'bb-wac-ass-2026-11-30');
  assert.equal(fus.kickoff, '2026-10-26 19:00');
  assert.equal(fus.matchday, 3);
  assert.equal(ass.kickoff, '2026-11-30 19:00');
  assert.equal(ass.state, 'finished');
  // Kept, and no longer shown once the game is over
  assert.equal(ass.tickets_url, 'https://wydad.ticketing.ma/event/390/WAC-vs-ASS');
  assert.ok(rows.filter((g) => g.kickoff.endsWith('12:00')).length === 6, 'times not known: 12:00 UTC');
});

test('the twelve rows of the table, as published', async () => {
  assert.deepEqual(
    (await table()).map((r) => [r.position, r.name, r.played, r.won, r.lost, r.points, r.point_diff]),
    [
      [1, 'Wydad AC', 8, 8, 0, 16, 191],
      [2, 'MAS Fès', 8, 7, 1, 15, 214],
      [3, 'FUS Rabat', 7, 6, 1, 13, 197],
      [4, 'AS Salé', 8, 5, 3, 13, 11],
      [5, 'Ittihad Tanger', 8, 5, 3, 13, -91],
      [6, 'Kawkab Marrakech', 8, 4, 4, 12, 13],
      [7, 'Alliance Sportive Casablanca', 8, 3, 5, 11, -55],
      [8, 'AS FAR', 7, 3, 4, 10, 32],
      [9, 'CODM Meknès', 8, 2, 6, 10, -90],
      [10, 'RS Berkane', 8, 2, 6, 10, -74],
      [11, 'Amal Essaouira', 8, 2, 6, 10, -94],
      [12, 'Majd Tanger', 8, 0, 8, 8, -254],
    ],
  );
});

test('running it again changes nothing and duplicates nothing', async () => {
  const before = { games: await games(), table: await table() };
  await db.exec(data);
  assert.deepEqual(await games(), before.games);
  assert.deepEqual(await table(), before.table);
});
