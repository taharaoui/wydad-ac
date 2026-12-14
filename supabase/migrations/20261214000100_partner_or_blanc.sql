-- Or Blanc joins the club's official partners (footer), after Fiat. Only added when it isn't
-- there yet: the other partners, their order and anything changed in the admin stay as they are.
-- Running this again changes nothing.
update public.site_settings
set partners = coalesce(partners, '[]'::jsonb) || '[{"name":"Or Blanc","logo_url":"/images/sponsors/or-blanc.svg"}]'::jsonb
where id = 1
  and not coalesce(partners, '[]'::jsonb) @> '[{"name":"Or Blanc"}]'::jsonb;
