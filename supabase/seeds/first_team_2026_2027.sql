-- First-team squad 2026-2027 (22 players). Run with: npm run db:seed:players -w apps/web
--
-- Safe to re-run: rows are matched on (season, shirt_number) and updated in place, nothing is
-- deleted, and a jersey name or image already set is kept when this file leaves it empty.

insert into public.first_team_players (season, shirt_number, full_name, first_name, last_name, jersey_name, position, jersey_image_url) values
  ('2026-2027',  1, 'Rachid Ghanimi',      'Rachid',      'Ghanimi',       null,          'GK',  '/jerseys/gk-back-1.webp'),
  ('2026-2027', 12, 'Abderrazak El Wadi',  'Abderrazak',  'El Wadi',       null,          'GK',  '/jerseys/gk-back-12.webp'),
  ('2026-2027', 16, 'El Mehdi Benabid',    'El Mehdi',    'Benabid',       null,          'GK',  '/jerseys/gk-back-16.webp'),
  ('2026-2027',  2, 'Mohamed Moufid',      'Mohamed',     'Moufid',        null,          'DEF', '/assets/jerseys/back-2.webp'),
  ('2026-2027',  3, 'Hamza Jananallah',    'Hamza',       'Jananallah',    null,          'DEF', '/assets/jerseys/back-3.webp'),
  ('2026-2027', 13, 'Sallah Moussaddaq',   'Sallah',      'Moussaddaq',    null,          'DEF', '/assets/jerseys/back-13.webp'),
  ('2026-2027', 14, 'Yahia Attiyat Allah', 'Yahia',       'Attiyat Allah', null,          'DEF', '/assets/jerseys/back-14.webp'),
  ('2026-2027', 25, 'Issoufou Dayo',       'Issoufou',    'Dayo',          null,          'DEF', '/assets/jerseys/back-25.webp'),
  ('2026-2027',  4, 'Rayane Mahtou',       'Rayane',      'Mahtou',        null,          'MID', '/assets/jerseys/back-4.webp'),
  ('2026-2027',  5, 'Yahya Jabrane',       'Yahya',       'Jabrane',       null,          'MID', '/assets/jerseys/back-5.webp'),
  ('2026-2027',  6, 'Naïm Byar',           'Naïm',        'Byar',          null,          'MID', '/assets/jerseys/back-6.webp'),
  ('2026-2027', 10, 'Ayman El Hassouni',   'Ayman',       'El Hassouni',   'EL HASSOUNI', 'MID', '/assets/jerseys/back-10.webp'),
  ('2026-2027', 18, 'Nizar Al-Rashdan',    'Nizar',       'Al-Rashdan',    null,          'MID', '/assets/jerseys/back-18.webp'),
  ('2026-2027', 20, 'Walid Atik',          'Walid',       'Atik',          null,          'MID', '/assets/jerseys/back-20.webp'),
  ('2026-2027', 23, 'Oussama Zemraoui',    'Oussama',     'Zemraoui',      null,          'MID', null),
  ('2026-2027', 32, 'Salaheddine Cofi',    'Salaheddine', 'Cofi',          null,          'MID', null),
  ('2026-2027', 33, 'Adil Khalloufi',      'Adil',        'Khalloufi',     null,          'MID', null),
  ('2026-2027',  7, 'Haitam Hamani',       'Haitam',      'Hamani',        'HAMANI',      'FWD', '/assets/jerseys/back-7.webp'),
  ('2026-2027', 15, 'Silvère Ganvoula',    'Silvère',     'Ganvoula',      null,          'FWD', null),
  ('2026-2027', 19, 'Hamza Hannouri',      'Hamza',       'Hannouri',      null,          'FWD', null),
  ('2026-2027', 22, 'Mouad Aounzou',       'Mouad',       'Aounzou',       null,          'FWD', null),
  ('2026-2027', 91, 'Yassine Jabrane',     'Yassine',     'Jabrane',       null,          'FWD', null)
on conflict (season, shirt_number) do update set
  full_name = excluded.full_name,
  first_name = excluded.first_name,
  last_name = excluded.last_name,
  jersey_name = coalesce(excluded.jersey_name, first_team_players.jersey_name),
  position = excluded.position,
  jersey_image_url = coalesce(excluded.jersey_image_url, first_team_players.jersey_image_url),
  is_active = true;
