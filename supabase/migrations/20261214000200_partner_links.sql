-- Each partner's logo in the footer links to its website (opened in a new tab). Or Blanc links to
-- Prolainat, its maker. Only the link is set; names, logos and order stay as they are. Running this
-- again changes nothing.
update public.site_settings s
set partners = (
  select jsonb_agg(case when v.url is null then e.p else e.p || jsonb_build_object('url', v.url) end order by e.ord)
  from jsonb_array_elements(s.partners) with ordinality as e(p, ord)
  left join (values
    ('Ingelec', 'https://ingelec.ma/'),
    ('Kappa', 'https://www.kappa.com/en-us'),
    ('Coca-Cola', 'https://www.coca-cola.com/ma/fr'),
    ('Fiat', 'https://www.fiat.ma/'),
    ('Or Blanc', 'https://prolainat.ma/')
  ) as v(name, url) on v.name = e.p ->> 'name'
)
where s.id = 1 and jsonb_typeof(s.partners) = 'array' and jsonb_array_length(s.partners) > 0;
