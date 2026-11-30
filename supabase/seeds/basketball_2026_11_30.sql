-- Wydad basketball, 2026-27: the eight results and the DISLOG Basketball League table after
-- Wydad 76-53 AS Salé (Sofascore, Division Excellence 26/27, 30 Nov 2026). Same data as
-- apps/web/src/lib/basketball.ts.
-- Needs migration 20261130000100 (the twelve clubs, standings.point_diff).
-- Re-runnable: a game or a table row already there is brought to these values; nothing is deleted.
-- Tip-off times not known are 12:00 UTC (results show their date only).

-- ── Results (home team first) ──
insert into public.matches (slug, sport, competition_id, home_team_id, away_team_id, kickoff, venue, matchday, match_status, score_home, score_away, status)
select v.slug, 'basketball'::public.sport, c.id, h.id, a.id, v.kickoff::timestamptz, v.venue, v.matchday,
  'finished'::public.match_status, v.score_home, v.score_away, 'published'::public.content_status
from (values
  ('bb-wac-ase-2026-10-11', '2026-10-11T12:00:00Z', 'tm_805667', 'bb-ase', 94, 48, null::integer, null::text),
  ('bb-rsb-wac-2026-10-18', '2026-10-18T12:00:00Z', 'tm_4560072', 'tm_805667', 56, 66, null, null),
  ('bb-wac-fus-2026-10-26', '2026-10-26T19:00:00Z', 'tm_805667', 'tm_337870', 61, 51, 3, 'Salle du complexe sportif Mohammed V, Casablanca'),
  ('bb-wac-asc-2026-11-02', '2026-11-02T12:00:00Z', 'tm_805667', 'bb-alliance-casablanca', 67, 36, null, null),
  ('bb-mtb-wac-2026-11-08', '2026-11-08T12:00:00Z', 'bb-majd-tanja', 'tm_805667', 39, 76, null, null),
  ('bb-wac-irt-2026-11-16', '2026-11-16T12:00:00Z', 'tm_805667', 'tm_1309697', 63, 40, null, null),
  ('bb-kacm-wac-2026-11-23', '2026-11-23T12:00:00Z', 'tm_602409', 'tm_805667', 63, 74, null, null),
  ('bb-wac-ass-2026-11-30', '2026-11-30T19:00:00Z', 'tm_805667', 'bb-as-sale', 76, 53, null, 'Salle du complexe sportif Mohammed V, Casablanca')
) as v(slug, kickoff, home, away, score_home, score_away, matchday, venue)
join public.competitions c on c.slug = 'dislog-basketball-league'
join public.teams h on h.slug = 'basketball-' || v.home
join public.teams a on a.slug = 'basketball-' || v.away
on conflict (slug) do update set
  kickoff = excluded.kickoff,
  match_status = excluded.match_status,
  score_home = excluded.score_home,
  score_away = excluded.score_away;

-- ── Table: played = won + lost, 2 points a win and 1 a loss ──
insert into public.standings (competition_id, team_id, position, played, won, drawn, lost, points, point_diff)
select c.id, t.id, v.position, v.won + v.lost, v.won, 0, v.lost, 2 * v.won + v.lost, v.point_diff
from (values
  (1, 'tm_805667', 8, 0, 191),
  (2, 'tm_446779', 7, 1, 214),
  (3, 'tm_337870', 6, 1, 197),
  (4, 'bb-as-sale', 5, 3, 11),
  (5, 'tm_1309697', 5, 3, -91),
  (6, 'tm_602409', 4, 4, 13),
  (7, 'bb-alliance-casablanca', 3, 5, -55),
  (8, 'tm_029484', 3, 4, 32),
  (9, 'tm_446704', 2, 6, -90),
  (10, 'tm_4560072', 2, 6, -74),
  (11, 'bb-ase', 2, 6, -94),
  (12, 'bb-majd-tanja', 0, 8, -254)
) as v(position, team, won, lost, point_diff)
join public.competitions c on c.slug = 'dislog-basketball-league'
join public.teams t on t.slug = 'basketball-' || v.team
on conflict (competition_id, team_id) do update set
  position = excluded.position,
  played = excluded.played,
  won = excluded.won,
  drawn = excluded.drawn,
  lost = excluded.lost,
  points = excluded.points,
  point_diff = excluded.point_diff,
  updated_at = now();
