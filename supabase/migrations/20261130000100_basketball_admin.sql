-- Basketball managed from the admin: the DISLOG Basketball League, its twelve clubs, and a points
-- difference column on the standings. Idempotent and additive: rows already there (seed.sql) are
-- kept as they are. No game and no standings row is inserted: the club enters them in the admin.

-- ── Standings ──
-- The difference as the league publishes it (+191, -91); points for / against stay empty when
-- unknown instead of showing 0
alter table public.standings add column if not exists point_diff integer;
alter table public.standings alter column points_for drop not null;
alter table public.standings alter column points_for drop default;
alter table public.standings alter column points_against drop not null;
alter table public.standings alter column points_against drop default;

-- ── League ──
insert into public.competitions (slug, sport, name, short_name, season)
values ('dislog-basketball-league', 'basketball', 'DISLOG Basketball League', 'DBL', '2026-27')
on conflict (slug) do nothing;

-- ── Clubs, 2026-27 ──
-- Same slugs as scripts/seed.ts (basketball-<id>) and ids as src/lib/basketball.ts: a club with a
-- football crest keeps its TheStatsAPI id (tm_…), the others a bb-… id
insert into public.teams (slug, sport, name, short_name, external_id, is_wydad) values
  ('basketball-tm_805667', 'basketball', 'Wydad AC', 'WAC', 'tm_805667', true),
  ('basketball-tm_446779', 'basketball', 'MAS Fès', 'MAS', 'tm_446779', false),
  ('basketball-tm_337870', 'basketball', 'FUS Rabat', 'FUS', 'tm_337870', false),
  ('basketball-bb-as-sale', 'basketball', 'AS Salé', 'ASS', 'bb-as-sale', false),
  ('basketball-tm_1309697', 'basketball', 'Ittihad Tanger', 'IRT', 'tm_1309697', false),
  ('basketball-tm_602409', 'basketball', 'Kawkab Marrakech', 'KACM', 'tm_602409', false),
  ('basketball-bb-alliance-casablanca', 'basketball', 'Alliance Sportive Casablanca', 'ASC', 'bb-alliance-casablanca', false),
  ('basketball-tm_029484', 'basketball', 'AS FAR', 'ASFAR', 'tm_029484', false),
  ('basketball-tm_446704', 'basketball', 'CODM Meknès', 'CODM', 'tm_446704', false),
  ('basketball-tm_4560072', 'basketball', 'RS Berkane', 'RSB', 'tm_4560072', false),
  ('basketball-bb-ase', 'basketball', 'AS Essaouira', 'ASE', 'bb-ase', false),
  ('basketball-bb-majd-tanja', 'basketball', 'Majd Tanger', 'MTB', 'bb-majd-tanja', false)
on conflict (slug) do nothing;
