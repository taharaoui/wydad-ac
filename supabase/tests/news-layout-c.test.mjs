// News layout C (migration 20261212000400): the "À la une" date, the "Mis à jour" date, curated
// external links, and the public read rules still hiding drafts and scheduled articles.
// All migrations on an in-memory Postgres (PGlite) with Supabase's roles. Run: npm run test:db -w apps/web
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const db = new PGlite();
const ADMIN = '00000000-0000-0000-0000-00000000000a';
const FAN = '00000000-0000-0000-0000-00000000000b';

async function as(role, userId, sql) {
  await db.exec('reset role');
  await db.query(`select set_config('request.jwt.claims', $1, false)`, [userId ? JSON.stringify({ sub: userId, role }) : '']);
  await db.exec(`set role ${role}`);
  try {
    return await db.query(sql);
  } finally {
    await db.exec('reset role');
  }
}

{
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth; create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub', '')::uuid
    $$;
    grant usage on schema auth to anon, authenticated;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text, owner uuid);
    alter table storage.objects enable row level security;
    grant usage on schema storage to anon, authenticated;
    grant all on storage.objects to anon, authenticated;
  `);
  for (const file of fs.readdirSync(dir).sort()) await db.exec(fs.readFileSync(path.join(dir, file), 'utf8'));
  await db.exec(`
    grant usage on schema public to anon, authenticated;
    grant all on all tables in schema public to anon, authenticated;
    insert into auth.users (id, email) values ('${ADMIN}', 'admin@wydad.test'), ('${FAN}', 'fan@wydad.test');
    insert into public.admin_users (user_id, note, role, can_publish) values ('${ADMIN}', 'test admin', 'admin', true);
  `);
}

const firstTeam = `(select id from public.categories where slug = 'first_team')`;
const hashOf = (slug) => `(select content_hash from public.news_articles where slug = '${slug}')`;
const report = (slug) => `jsonb_build_object('hash', ${hashOf(slug)}, 'ok', true)`;
const draft = (slug, extra = '') =>
  `insert into public.news_articles (slug, language, title, excerpt, body, body_format, category_id, cover_url, cover_alt${extra ? ', ' + extra.split('=')[0] : ''})
   values ('${slug}', 'fr', '{"fr":"Titre"}', '{"fr":"Résumé"}', '{"fr":"<p>Texte</p>"}', 'html', ${firstTeam}, '/c.jpg', 'Alt'${extra ? ', ' + extra.split('=').slice(1).join('=') : ''})`;
const publish = (slug, when = 'now()') =>
  `update public.news_articles set status = 'published', published_at = ${when}, responsive_report = ${report(slug)} where slug = '${slug}'`;
const row = async (slug) => (await as('authenticated', ADMIN, `select * from public.news_articles where slug = '${slug}'`)).rows[0];

test('existing articles keep rendering: editorial by default, no pin, no video', async () => {
  await as('authenticated', ADMIN, draft('plain'));
  const r = await row('plain');
  assert.equal(r.source_type, 'editorial');
  assert.equal(r.pinned_at, null);
  assert.equal(r.video_url, null);
});

test('pinning dates the slot; unpinning clears it; a later pin is more recent', async () => {
  await as('authenticated', ADMIN, draft('pin-a'));
  await as('authenticated', ADMIN, draft('pin-b'));
  await as('authenticated', ADMIN, `update public.news_articles set featured = true where slug = 'pin-a'`);
  const a = await row('pin-a');
  assert.ok(a.pinned_at, 'pinned_at set');
  // Saving the article again keeps its pin date
  await as('authenticated', ADMIN, `update public.news_articles set author = 'X' where slug = 'pin-a'`);
  assert.deepEqual((await row('pin-a')).pinned_at, a.pinned_at);
  await new Promise((r) => setTimeout(r, 5));
  await as('authenticated', ADMIN, `update public.news_articles set featured = true where slug = 'pin-b'`);
  assert.ok((await row('pin-b')).pinned_at > a.pinned_at, 'the most recent pin is later');
  await as('authenticated', ADMIN, `update public.news_articles set featured = false where slug = 'pin-a'`);
  assert.equal((await row('pin-a')).pinned_at, null);
});

test('"Mis à jour" is recorded for content edits after publication only', async () => {
  await as('authenticated', ADMIN, draft('edited'));
  await as('authenticated', ADMIN, publish('edited', `now() - interval '1 day'`));
  assert.equal((await row('edited')).edited_at, null, 'publishing is not an update');
  await as('authenticated', ADMIN, `update public.news_articles set featured = true where slug = 'edited'`);
  assert.equal((await row('edited')).edited_at, null, 'pinning is not an update');
  // A new version of an online article comes with its own responsive check
  await as('authenticated', ADMIN, `update public.news_articles set title = '{"fr":"Nouveau titre"}', responsive_report = jsonb_build_object('hash', public.article_content_hash('fr', '{"fr":"Nouveau titre"}'::jsonb, excerpt, body, body_format, cover_url, cover_mobile_url, cover_position), 'ok', true) where slug = 'edited'`);
  const after = await row('edited');
  assert.equal(after.title.fr, 'Nouveau titre');
  assert.ok(after.edited_at, 'edited_at set');
});

test('edits to a scheduled article are not updates', async () => {
  await as('authenticated', ADMIN, draft('later'));
  await as('authenticated', ADMIN, publish('later', `now() + interval '2 days'`));
  await as('authenticated', ADMIN, `update public.news_articles set title = '{"fr":"Autre"}', responsive_report = jsonb_build_object('hash', public.article_content_hash('fr', '{"fr":"Autre"}'::jsonb, excerpt, body, body_format, cover_url, cover_mobile_url, cover_position), 'ok', true) where slug = 'later'`);
  assert.equal((await row('later')).edited_at, null);
});

test('a curated external link publishes with its address, without body or responsive check', async () => {
  await assert.rejects(
    as('authenticated', ADMIN, `insert into public.news_articles (slug, language, title, category_id, source_type) values ('ext-bad', 'fr', '{"fr":"Lien"}', ${firstTeam}, 'curated_external')`),
    /news_external_needs_url/,
  );
  await as('authenticated', ADMIN, `insert into public.news_articles (slug, language, title, category_id, source_type, external_url, status, published_at)
    values ('ext-ok', 'fr', '{"fr":"Lien"}', ${firstTeam}, 'curated_external', 'https://example.org/story', 'published', now() - interval '1 hour')`);
  const { rows } = await as('anon', null, `select slug from public.news_articles where slug = 'ext-ok'`);
  assert.equal(rows.length, 1, 'visible once published');
  // An editorial article still needs its full checks
  await assert.rejects(as('authenticated', ADMIN, `insert into public.news_articles (slug, language, title, category_id, status) values ('ed-bad', 'fr', '{"fr":"x"}', ${firstTeam}, 'published')`), /publish_rules/);
});

test('video links are limited to YouTube and Vimeo; durations are positive', async () => {
  await as('authenticated', ADMIN, draft('vid', `video_url='https://www.youtube.com/watch?v=abc'`));
  await assert.rejects(as('authenticated', ADMIN, `update public.news_articles set video_url = 'javascript:alert(1)' where slug = 'vid'`), /check/);
  await assert.rejects(as('authenticated', ADMIN, `update public.news_articles set video_duration = 0 where slug = 'vid'`), /check/);
});

test('visitors and signed-in fans still only read published, due articles, and cannot write', async () => {
  await as('authenticated', ADMIN, draft('hidden-draft'));
  for (const [role, id] of [['anon', null], ['authenticated', FAN]]) {
    const { rows } = await as(role, id, `select slug from public.news_articles`);
    const slugs = rows.map((r) => r.slug);
    assert.ok(slugs.includes('edited') && slugs.includes('ext-ok'));
    assert.ok(!slugs.includes('hidden-draft'), `${role}: drafts hidden`);
    assert.ok(!slugs.includes('later'), `${role}: scheduled hidden`);
    const upd = await as(role, id, `update public.news_articles set featured = true where slug = 'edited'`).catch((e) => e);
    assert.ok(upd instanceof Error || upd.affectedRows === 0, `${role}: cannot pin`);
    await assert.rejects(as(role, id, draft(`by-${role}`)), /row-level security|permission denied/);
  }
});
