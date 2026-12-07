-- Walid Atik (20) and Salaheddine Cofi (32) play in defence: the 2026-2027 squad listed them as
-- midfielders. Matched on season, number and name, so another player wearing those numbers later is
-- left alone. Running this again changes nothing.
update public.first_team_players
set position = 'DEF'
where season = '2026-2027'
  and (shirt_number, last_name) in ((20, 'Atik'), (32, 'Cofi'))
  and position <> 'DEF';
