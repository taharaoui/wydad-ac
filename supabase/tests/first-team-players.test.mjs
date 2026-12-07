// First-team squad table: applies the migrations and the 2026-2027 seed to an in-memory Postgres set
// up like Supabase (the API roles get every privilege on new tables by default), then checks the seed
// can be re-run and that the public can only read.
// Run: npm run test:db -w apps/web
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const supabaseDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const db = new PGlite();
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth; create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  grant usage on schema public to anon, authenticated, service_role;
  -- What Supabase does for tables created in public: all privileges to the API roles
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
`);
for (const file of fs.readdirSync(path.join(supabaseDir, 'migrations')).sort()) {
  await db.exec(fs.readFileSync(path.join(supabaseDir, 'migrations', file), 'utf8'));
}
const seed = fs.readFileSync(path.join(supabaseDir, 'seeds', 'first_team_2026_2027.sql'), 'utf8');

async function as(role, sql) {
  await db.exec(`set role ${role}`);
  try {
    return await db.query(sql);
  } finally {
    await db.exec('reset role');
  }
}
const squad = async () => (await db.query(`select * from public.first_team_players where season = '2026-2027' order by shirt_number`)).rows;

test('the seed loads the 22 players of 2026-2027, names as written', async () => {
  await db.exec(seed);
  const rows = await squad();
  assert.equal(rows.length, 22);
  const byLine = Object.fromEntries(['GK', 'DEF', 'MID', 'FWD'].map((p) => [p, rows.filter((r) => r.position === p).map((r) => r.shirt_number)]));
  assert.deepEqual(byLine, { GK: [1, 12, 16], DEF: [2, 3, 13, 14, 20, 25, 32], MID: [4, 5, 6, 10, 18, 23, 33], FWD: [7, 15, 19, 22, 91] });
  const n = (num) => rows.find((r) => r.shirt_number === num);
  assert.equal(n(6).full_name, 'Naïm Byar');
  assert.equal(n(15).full_name, 'Silvère Ganvoula');
  assert.equal(n(18).full_name, 'Nizar Al-Rashdan');
  assert.deepEqual([n(10).jersey_name, n(10).jersey_image_url], ['EL HASSOUNI', '/assets/jerseys/back-10.webp']);
  assert.deepEqual([n(7).jersey_name, n(7).jersey_image_url], ['HAMANI', '/assets/jerseys/back-7.webp']);
  assert.ok(rows.filter((r) => ![7, 10].includes(r.shirt_number)).every((r) => r.jersey_name === null));
  // Goalkeepers wear the goalkeeper kit, everyone else the home kit; 7 players have no back yet
  for (const r of rows.filter((r) => r.jersey_image_url)) {
    assert.equal(r.jersey_image_url.startsWith('/jerseys/gk-back-'), r.position === 'GK', `kit of #${r.shirt_number}`);
    assert.ok(r.jersey_image_url.endsWith(`-${r.shirt_number}.webp`), `number in the file of #${r.shirt_number}`);
  }
  assert.deepEqual(rows.filter((r) => !r.jersey_image_url).map((r) => r.shirt_number), [15, 19, 22, 23, 32, 33, 91]);
  assert.ok(rows.every((r) => r.is_active));
});

test('first and last names, compound ones as the club writes them', async () => {
  const names = Object.fromEntries((await squad()).map((r) => [r.shirt_number, [r.first_name, r.last_name]]));
  assert.deepEqual(names[16], ['El Mehdi', 'Benabid']);
  assert.deepEqual(names[12], ['Abderrazak', 'El Wadi']);
  assert.deepEqual(names[10], ['Ayman', 'El Hassouni']);
  assert.deepEqual(names[14], ['Yahia', 'Attiyat Allah']);
  assert.deepEqual(names[18], ['Nizar', 'Al-Rashdan']);
  assert.deepEqual(names[6], ['Naïm', 'Byar']);
  assert.ok((await squad()).every((r) => `${r.first_name} ${r.last_name}` === r.full_name));
  await assert.rejects(db.query(`insert into public.first_team_players (season, shirt_number, full_name, position) values ('2026-2027', 99, 'No Names', 'MID')`), /null value/);
});

test('re-running the seed adds nothing and keeps images set since', async () => {
  await db.exec(`update public.first_team_players set jersey_image_url = '/assets/jerseys/back-15.webp' where season = '2026-2027' and shirt_number = 15`);
  await db.exec(seed);
  const rows = await squad();
  assert.equal(rows.length, 22);
  assert.equal(rows.find((r) => r.shirt_number === 15).jersey_image_url, '/assets/jerseys/back-15.webp');
});

test('one player per shirt number and season, known positions only', async () => {
  await assert.rejects(db.query(`insert into public.first_team_players (season, shirt_number, full_name, first_name, last_name, position) values ('2026-2027', 10, 'Some One', 'Some', 'One', 'MID')`), /unique/);
  await assert.rejects(db.query(`insert into public.first_team_players (season, shirt_number, full_name, first_name, last_name, position) values ('2026-2027', 99, 'Some One', 'Some', 'One', 'ST')`), /check/);
  await assert.rejects(db.query(`insert into public.first_team_players (season, shirt_number, full_name, first_name, last_name, position) values ('2026/27', 99, 'Some One', 'Some', 'One', 'MID')`), /check/);
});

test('anon and signed-in users read every player but cannot write', async () => {
  for (const role of ['anon', 'authenticated']) {
    assert.equal((await as(role, `select id from public.first_team_players`)).rows.length, 22);
    await assert.rejects(as(role, `insert into public.first_team_players (season, shirt_number, full_name, first_name, last_name, position) values ('2026-2027', 99, 'X Y', 'X', 'Y', 'MID')`), /permission denied/);
    await assert.rejects(as(role, `update public.first_team_players set full_name = 'X'`), /permission denied/);
    await assert.rejects(as(role, `delete from public.first_team_players`), /permission denied/);
  }
});

test('the service role writes', async () => {
  await as('service_role', `insert into public.first_team_players (season, shirt_number, full_name, first_name, last_name, position) values ('2027-2028', 10, 'Test Player', 'Test', 'Player', 'MID')`);
  await as('service_role', `update public.first_team_players set is_active = false where season = '2027-2028'`);
  await as('service_role', `delete from public.first_team_players where season = '2027-2028'`);
  assert.equal((await squad()).length, 22);
});

test('the names migration fills a squad already in the database (production case)', async () => {
  const fresh = new PGlite();
  await fresh.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth; create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  `);
  const files = fs.readdirSync(path.join(supabaseDir, 'migrations')).sort();
  const names = files.find((f) => f.includes('first_team_player_names'));
  for (const file of files.filter((f) => f < names)) await fresh.exec(fs.readFileSync(path.join(supabaseDir, 'migrations', file), 'utf8'));
  await fresh.exec(`insert into public.first_team_players (season, shirt_number, full_name, position) values
    ('2026-2027', 16, 'El Mehdi Benabid', 'GK'), ('2026-2027', 12, 'Abderrazak El Wadi', 'GK'), ('2026-2027', 14, 'Yahia Attiyat Allah', 'DEF'),
    ('2026-2027', 10, 'Ayman El Hassouni', 'MID'), ('2026-2027', 18, 'Nizar Al-Rashdan', 'MID'), ('2026-2027', 15, 'Silvère Ganvoula', 'FWD')`);
  await fresh.exec(fs.readFileSync(path.join(supabaseDir, 'migrations', names), 'utf8'));
  const rows = (await fresh.query(`select shirt_number, first_name, last_name from public.first_team_players order by shirt_number`)).rows;
  assert.deepEqual(rows.map((r) => [r.shirt_number, r.first_name, r.last_name]), [
    [10, 'Ayman', 'El Hassouni'], [12, 'Abderrazak', 'El Wadi'], [14, 'Yahia', 'Attiyat Allah'],
    [15, 'Silvère', 'Ganvoula'], [16, 'El Mehdi', 'Benabid'], [18, 'Nizar', 'Al-Rashdan'],
  ]);
});
