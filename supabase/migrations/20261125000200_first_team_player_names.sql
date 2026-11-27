-- First and last name of each first-team player, shown apart on the squad cards: the first name
-- small above the last name. Compound names are given as the club writes them; every other name is
-- split at its first space.

alter table public.first_team_players
  add column first_name text,
  add column last_name text;

update public.first_team_players p
set first_name = v.first_name, last_name = v.last_name
from (values
  ('El Mehdi Benabid',    'El Mehdi',   'Benabid'),
  ('Abderrazak El Wadi',  'Abderrazak', 'El Wadi'),
  ('Ayman El Hassouni',   'Ayman',      'El Hassouni'),
  ('Yahia Attiyat Allah', 'Yahia',      'Attiyat Allah')
) as v (full_name, first_name, last_name)
where p.full_name = v.full_name;

update public.first_team_players
set first_name = split_part(full_name, ' ', 1),
    last_name = substr(full_name, strpos(full_name, ' ') + 1)
where first_name is null and strpos(full_name, ' ') > 0;

-- Every player has both from now on
alter table public.first_team_players
  alter column first_name set not null,
  alter column last_name set not null,
  add constraint first_team_players_names check (btrim(first_name) <> '' and btrim(last_name) <> '');
