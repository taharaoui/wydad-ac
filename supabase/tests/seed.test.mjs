// Applies the migrations and supabase/seed.sql twice to an in-memory Postgres: the import must load
// the bundled content, satisfy every constraint, and add nothing the second time.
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
  alter table storage.objects enable row level security;
`);
for (const file of fs.readdirSync(path.join(supabaseDir, 'migrations')).sort()) {
  await db.exec(fs.readFileSync(path.join(supabaseDir, 'migrations', file), 'utf8'));
}
const seed = fs.readFileSync(path.join(supabaseDir, 'seed.sql'), 'utf8');

const TABLES = ['site_settings', 'home_sections', 'navigation_items', 'categories', 'news_articles', 'staff_members', 'galleries', 'gallery_items', 'competitions', 'teams', 'matches', 'match_notes', 'section_highlights', 'membership_offers'];
async function counts() {
  const out = {};
  for (const t of TABLES) out[t] = Number((await db.query(`select count(*) as n from public.${t}`)).rows[0].n);
  return out;
}

test('the seed loads the bundled content', async () => {
  await db.exec(seed);
  const c = await counts();
  for (const t of TABLES) assert.ok(c[t] > 0, `${t} has rows`);
  assert.equal(c.site_settings, 1);
  assert.equal(c.home_sections, 8);
  // Menu tree keeps its nesting: Football > First team > Squad
  const { rows } = await db.query(`
    select c.href from public.navigation_items c
    join public.navigation_items p on p.id = c.parent_id and p.label_key = 'first_team'
    join public.navigation_items g on g.id = p.parent_id and g.label_key = 'football'
    where c.label_key = 'squad'`);
  assert.deepEqual(rows.map((r) => r.href), ['/team']);
  const news = await db.query(`select n.slug, c.slug as category from public.news_articles n join public.categories c on c.id = n.category_id where n.status = 'published' order by n.published_at desc`);
  assert.ok(news.rows.length >= 4, 'bundled articles imported and published');
});

test('running the seed again adds nothing and keeps admin edits', async () => {
  const before = await counts();
  await db.exec(`update public.membership_offers set price_amount = 1234 where slug = 'gold'`);
  await db.exec(seed);
  assert.deepEqual(await counts(), before);
  const { rows } = await db.query(`select price_amount from public.membership_offers where slug = 'gold'`);
  assert.equal(Number(rows[0].price_amount), 1234, 'edit kept');
});

test('the ecosystem migration upgrades an already seeded database without undoing edits', async () => {
  const migration = fs.readFileSync(path.join(supabaseDir, 'migrations', '20261111000100_ecosystem_navigation.sql'), 'utf8');
  // A database seeded before Live, Community, Quiz and the newsletter existed (so before the teams
  // section of a later migration too), with the old Fans links
  await db.exec(`
    delete from public.home_sections where key in ('newsletter', 'teams', 'museum');
    delete from public.navigation_items where label_key in ('wydad_live', 'community_hub', 'quiz', 'newsletter');
    insert into public.navigation_items (id, menu, label_key, href, sort, visible, parent_id) values
      (md5('nav:main:nav:main:/fans/podcasts')::uuid, 'main', 'podcasts', '/fans#podcasts', 10, true, md5('nav:main:/fans')::uuid),
      (md5('nav:main:nav:main:/fans/community')::uuid, 'main', 'community', '/fans#community', 40, true, md5('nav:main:/fans')::uuid);
    update public.home_sections set sort = 99 where key = 'instagram';
  `);
  await db.exec(migration);
  await db.exec(migration); // runs twice harmlessly

  const sections = await db.query(`select key, sort from public.home_sections order by sort`);
  assert.equal(sections.rows.find((r) => r.key === 'newsletter')?.sort, 35, 'band added');
  assert.equal(sections.rows.at(-1).key, 'instagram', 'admin order kept');
  const nav = await db.query(`select menu, label_key, visible from public.navigation_items where label_key in ('wydad_live', 'community_hub', 'quiz', 'newsletter', 'podcasts', 'community') order by menu, label_key`);
  const shown = nav.rows.filter((r) => r.visible).map((r) => `${r.menu}:${r.label_key}`);
  for (const item of ['bar:wydad_live', 'footer_club:wydad_live', 'footer_services:community_hub', 'footer_services:quiz', 'footer_services:newsletter', 'main:wydad_live', 'main:community_hub', 'main:quiz', 'main:newsletter']) {
    assert.ok(shown.includes(item), `${item} visible`);
  }
  assert.ok(!shown.includes('main:podcasts') && !shown.includes('main:community'), 'old Fans anchors hidden');
});

test('the teams migration adds the teams section, the U23 team and the U23 staff link to a seeded database', async () => {
  const migration = fs.readFileSync(path.join(supabaseDir, 'migrations', '20261121000100_teams_hub.sql'), 'utf8');
  // A database seeded before the teams section and the U23 staff page, with the news moved by the newsroom
  await db.exec(`
    delete from public.home_sections where key = 'teams';
    delete from public.navigation_items where href = '/team/espoirs/staff';
    delete from public.teams where slug = 'wydad-espoirs';
    update public.home_sections set sort = 999 where key = 'news';
    -- The seed of that time had the standings further down (the current seed puts them right after the fixtures)
    update public.home_sections set sort = 40 where key = 'standings';
  `);
  await db.exec(migration);
  await db.exec(migration); // runs twice harmlessly

  const sections = await db.query(`select key from public.home_sections order by sort`);
  assert.equal(sections.rows[1].key, 'teams', 'teams section after the fixtures');
  assert.equal(sections.rows.at(-1).key, 'news', 'newsroom order kept');
  const team = await db.query(`select sport, is_wydad from public.teams where slug = 'wydad-espoirs'`);
  assert.deepEqual(team.rows, [{ sport: 'football', is_wydad: true }]);
  const nav = await db.query(`
    select n.label_key, p.label_key as parent from public.navigation_items n join public.navigation_items p on p.id = n.parent_id
    where n.href = '/team/espoirs/staff'`);
  assert.deepEqual(nav.rows, [{ label_key: 'staff', parent: 'espoirs' }]);
});

test('the newsletter migration moves the band below Instagram, once, keeping the other sections in order', async () => {
  const migration = fs.readFileSync(path.join(supabaseDir, 'migrations', '20261125000300_newsletter_last.sql'), 'utf8');
  // The order in production before it (no museum section yet): the band between the Gold showcase (brand) and Instagram
  await db.exec(`
    delete from public.home_sections where key = 'museum';
    update public.home_sections set sort = case key
      when 'fixtures' then 0 when 'news' then 10 when 'teams' then 15 when 'standings' then 20
      when 'brand' then 30 when 'newsletter' then 35 when 'instagram' then 40 end;
  `);
  await db.exec(migration);
  const once = await db.query(`select key, sort from public.home_sections order by sort`);
  await db.exec(migration);
  const twice = await db.query(`select key, sort from public.home_sections order by sort`);

  assert.deepEqual(once.rows.map((r) => r.key), ['fixtures', 'news', 'teams', 'standings', 'brand', 'instagram', 'newsletter']);
  assert.equal(once.rows.at(-1).sort, 50);
  assert.deepEqual(twice.rows, once.rows, 'second run changes nothing');

  // An admin who then moves the band elsewhere (below the news) keeps that place on a re-run
  await db.exec(`update public.home_sections set sort = 12 where key = 'newsletter'`);
  await db.exec(`update public.home_sections set sort = 5 where key = 'instagram'`);
  await db.exec(migration);
  const kept = await db.query(`select sort from public.home_sections where key = 'newsletter'`);
  assert.equal(kept.rows[0].sort, 12);
});

test('the museum migration puts the museum right after the news, once, keeping every other place', async () => {
  const migration = fs.readFileSync(path.join(supabaseDir, 'migrations', '20261207000100_home_museum.sql'), 'utf8');
  // Production before it: no museum section, the order the newsroom left
  await db.exec(`
    delete from public.home_sections where key = 'museum';
    update public.home_sections set sort = case key
      when 'fixtures' then 0 when 'news' then 10 when 'teams' then 15 when 'standings' then 20
      when 'brand' then 30 when 'instagram' then 40 when 'newsletter' then 50 end;
  `);
  await db.exec(migration);
  const once = await db.query(`select key, sort, visible from public.home_sections order by sort`);
  await db.exec(migration);
  const twice = await db.query(`select key, sort, visible from public.home_sections order by sort`);

  assert.deepEqual(once.rows.map((r) => r.key), ['fixtures', 'news', 'museum', 'teams', 'standings', 'brand', 'instagram', 'newsletter']);
  assert.deepEqual(once.rows.find((r) => r.key === 'museum'), { key: 'museum', sort: 11, visible: true });
  assert.deepEqual(twice.rows, once.rows, 'second run changes nothing');

  // An admin who hides it or moves it keeps that on a re-run
  await db.exec(`update public.home_sections set visible = false, sort = 45 where key = 'museum'`);
  await db.exec(migration);
  const kept = await db.query(`select sort, visible from public.home_sections where key = 'museum'`);
  assert.deepEqual(kept.rows[0], { sort: 45, visible: false });

  // Any other key is still refused
  await assert.rejects(db.exec(`insert into public.home_sections (key, visible, sort) values ('gallery', true, 99)`));
});
