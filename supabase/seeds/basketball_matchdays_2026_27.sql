-- Matchday numbers of Wydad's eight 2026-27 basketball games, from the club's poster "Championnat
-- national – Programme saison 2026/2027". Only the matchday column of these eight games changes.
-- Re-runnable.
update public.matches m set matchday = v.matchday
from (values
  ('bb-wac-ase-2026-10-11', 1),
  ('bb-rsb-wac-2026-10-18', 2),
  ('bb-wac-fus-2026-10-26', 3),
  ('bb-wac-asc-2026-11-02', 4),
  ('bb-mtb-wac-2026-11-08', 5),
  ('bb-wac-irt-2026-11-16', 6),
  ('bb-kacm-wac-2026-11-23', 7),
  ('bb-wac-ass-2026-11-30', 8)
) as v(slug, matchday)
where m.slug = v.slug;
