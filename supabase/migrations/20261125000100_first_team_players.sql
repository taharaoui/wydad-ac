-- First-team squad, one row per season and shirt number. It replaces the Goal API squad feed: the
-- site reads the players from here, and only the service role writes them (seed script, SQL editor).
--
-- Its own table because public.players already exists: the CMS table behind the Espoirs and
-- basketball rosters and the admin panel, with another shape. That one is left untouched.

create table public.first_team_players (
  id uuid primary key default gen_random_uuid(),
  season text not null check (season ~ '^[0-9]{4}-[0-9]{4}$'),
  shirt_number integer not null check (shirt_number between 1 and 99),
  full_name text not null check (btrim(full_name) <> ''),
  -- Lettering on the back of the shirt, when it differs from the name ("EL HASSOUNI")
  jersey_name text,
  position text not null check (position in ('GK', 'DEF', 'MID', 'FWD')),
  -- Site path or URL of the player's shirt mockup; the squad page shows a numbered placeholder without one
  jersey_image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (season, shirt_number)
);

-- Public read only: anon and signed-in users can select, nobody writes through the API
alter table public.first_team_players enable row level security;
create policy "public read" on public.first_team_players for select to anon, authenticated using (true);

-- Supabase grants every privilege on new public tables to the API roles: keep only select
revoke all on public.first_team_players from anon, authenticated;
grant select on public.first_team_players to anon, authenticated;
grant all on public.first_team_players to service_role;
