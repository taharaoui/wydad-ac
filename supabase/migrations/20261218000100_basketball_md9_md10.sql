-- DISLOG Basketball League, matchdays 9 and 10 (Sofascore, 17 Dec 2026): AS FAR ("Rabat") 51-64 Wydad
-- on 9 Dec, Wydad 76-51 CODM on 14 Dec; and the table after them. Idempotent: a game already entered
-- in the admin under the same slug keeps its row and takes the score.

with league as (select id from public.competitions where slug = 'dislog-basketball-league'),
games (slug, kickoff, home, away, matchday, score_home, score_away) as (values
  ('bb-far-wac-2026-12-09', timestamptz '2026-12-09 12:00:00+00', 'basketball-tm_029484', 'basketball-tm_805667', 9, 51, 64),
  ('bb-wac-codm-2026-12-14', timestamptz '2026-12-14 12:00:00+00', 'basketball-tm_805667', 'basketball-tm_446704', 10, 76, 51)
)
insert into public.matches (slug, sport, competition_id, home_team_id, away_team_id, kickoff, matchday, match_status, score_home, score_away, status)
select g.slug, 'basketball', league.id, h.id, a.id, g.kickoff, g.matchday, 'finished', g.score_home, g.score_away, 'published'
from games g
cross join league
join public.teams h on h.slug = g.home
join public.teams a on a.slug = g.away
on conflict (slug) do update set
  match_status = 'finished',
  score_home = excluded.score_home,
  score_away = excluded.score_away,
  updated_at = now();

-- Points: 2 for a win, 1 for a loss
with league as (select id from public.competitions where slug = 'dislog-basketball-league'),
rows_ (position, team, won, lost, point_diff) as (values
  (1, 'basketball-tm_805667', 10, 0, 229),
  (2, 'basketball-tm_337870', 9, 1, 228),
  (3, 'basketball-tm_446779', 8, 2, 230),
  (4, 'basketball-bb-as-sale', 7, 3, 24),
  (5, 'basketball-tm_1309697', 6, 4, -87),
  (6, 'basketball-tm_602409', 5, 5, 6),
  (7, 'basketball-bb-alliance-casablanca', 4, 6, -47),
  (8, 'basketball-tm_029484', 4, 6, 26),
  (9, 'basketball-tm_4560072', 3, 7, -83),
  (10, 'basketball-tm_446704', 2, 8, -139),
  (11, 'basketball-bb-ase', 2, 8, -112),
  (12, 'basketball-bb-majd-tanja', 0, 10, -275)
)
insert into public.standings (competition_id, team_id, position, played, won, drawn, lost, points, point_diff, points_for, points_against)
select league.id, t.id, r.position, r.won + r.lost, r.won, 0, r.lost, 2 * r.won + r.lost, r.point_diff, null, null
from rows_ r
cross join league
join public.teams t on t.slug = r.team
on conflict (competition_id, team_id) do update set
  position = excluded.position,
  played = excluded.played,
  won = excluded.won,
  lost = excluded.lost,
  points = excluded.points,
  point_diff = excluded.point_diff,
  updated_at = now();
