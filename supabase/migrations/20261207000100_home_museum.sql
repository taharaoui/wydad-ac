-- The museum on the home page: a section key the admin can show, hide, reorder and retitle like the
-- others, placed right after the news.
--
-- As in 20261121000100: only a database that already holds the seeded sections gets the row (a fresh
-- one gets it from the seed), and `on conflict do nothing` keeps any later edit. Safe to run twice.

alter table public.home_sections drop constraint if exists home_sections_key_check;
alter table public.home_sections
  add constraint home_sections_key_check check (key in ('fixtures', 'news', 'museum', 'teams', 'standings', 'brand', 'newsletter', 'instagram'));

insert into public.home_sections (key, visible, sort)
select 'museum', true, coalesce((select sort from public.home_sections where key = 'news'), 10) + 1
where exists (select 1 from public.home_sections)
on conflict (key) do nothing;
