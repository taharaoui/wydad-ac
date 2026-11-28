-- The three teams on the home page ("Our teams"), a CMS team for the Espoirs (U23) players and the
-- Espoirs staff page in the menu.
--
-- As in 20261111000100: only a database that already holds the seeded content gets the home section
-- and the menu entry (a fresh one gets them from the seed), and `on conflict do nothing` keeps edits.

-- ── Home: "Our teams" right after the news ──
alter table public.home_sections drop constraint if exists home_sections_key_check;
alter table public.home_sections
  add constraint home_sections_key_check check (key in ('fixtures', 'news', 'teams', 'standings', 'brand', 'newsletter', 'instagram'));
insert into public.home_sections (key, visible, sort)
select 'teams', true, 15 where exists (select 1 from public.home_sections)
on conflict (key) do nothing;

-- ── Espoirs (U23): the team their CMS players belong to ──
insert into public.teams (slug, sport, name, short_name, external_id, is_wydad)
values ('wydad-espoirs', 'football', 'Wydad AC Espoirs (U23)', 'WAC U23', null, true)
on conflict (slug) do nothing;

-- ── Main menu: Teams › Football › Espoirs › Staff, between squad and fixtures ──
insert into public.navigation_items (id, menu, label_key, href, sort, visible, parent_id)
select md5('nav:main:nav:main:nav:main:nav:main:/teams/football/espoirs/staff')::uuid, 'main', 'staff', '/team/espoirs/staff', 5, true,
  md5('nav:main:nav:main:nav:main:/teams/football/espoirs')::uuid
where exists (select 1 from public.navigation_items where id = md5('nav:main:nav:main:nav:main:/teams/football/espoirs')::uuid)
on conflict (id) do nothing;
