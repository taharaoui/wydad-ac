-- The footer's "Suivez-nous" also links to the club's official TikTok account (@wacofficiel).
-- Added at the end of the list when no TikTok link exists yet; a TikTok link set in the admin is
-- kept as it is. Running this again changes nothing.
update public.site_settings
set social_links = coalesce(social_links, '[]'::jsonb)
  || '[{"network": "tiktok", "url": "https://www.tiktok.com/@wacofficiel"}]'::jsonb
where not exists (
  select 1 from jsonb_array_elements(coalesce(social_links, '[]'::jsonb)) link where link->>'network' = 'tiktok'
);
