-- Football data comes from Goal API again, TheStatsAPI is gone: match notes and articles tied to a
-- TheStatsAPI match (mt_…) move to that game's Goal API id. The site still reads the old ids
-- (lib/legacy-match-ids.ts), so a row left behind (a note already exists under the new id) is harmless.

with ids (old_id, new_id) as (values
  ('mt_982767800', 'cmtwihhyf5ec6qs07aa74zwqo'),
  ('mt_735424375', 'cmu9exfop16wikm08sjxacs94'),
  ('mt_982177608', 'cmuuzned3tv2vti07yy6v9d7j'),
  ('mt_371866534', 'cmuuzodrtu4noti07roj377su'),
  ('mt_468151508', 'cmvgff319ojujnv07n48jhibs'),
  ('mt_890646438', 'cmvgfhvdir4bsnv073gb9a5t8'),
  ('mt_982484323', 'cmvgfjihqrkpgnv0781rvevx8'),
  ('mt_029820240', 'cmuvsfta533cyti07oe2tgllg'),
  ('mt_896498953', 'cmuvsfy5e35doti07pv754n1c')
),
notes as (
  update public.match_notes n set external_match_id = ids.new_id
  from ids
  where n.external_match_id = ids.old_id
    and not exists (select 1 from public.match_notes m where m.external_match_id = ids.new_id)
  returning 1
)
update public.news_articles a set match_id = ids.new_id from ids where a.match_id = ids.old_id;
