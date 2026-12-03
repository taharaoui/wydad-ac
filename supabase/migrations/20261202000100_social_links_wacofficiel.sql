-- Social links point to the club's official accounts, all named WACofficiel.
--
-- Production held older handles (youtube.com/@WydadAC, instagram.com/wydad.official,
-- facebook.com/WydadAC). Each footer link is set by its network, keeping the order and any network
-- added in the admin; the menu's "YouTube channel" link follows. Running this again changes nothing.
update public.site_settings
set social_links = (
  select coalesce(
    jsonb_agg(
      case link->>'network'
        when 'youtube' then jsonb_set(link, '{url}', '"https://www.youtube.com/@WACofficiel"')
        when 'instagram' then jsonb_set(link, '{url}', '"https://www.instagram.com/wacofficiel/"')
        when 'x' then jsonb_set(link, '{url}', '"https://x.com/WACofficiel"')
        when 'facebook' then jsonb_set(link, '{url}', '"https://www.facebook.com/WACofficiel/"')
        when 'tiktok' then jsonb_set(link, '{url}', '"https://www.tiktok.com/@wacofficiel"')
        else link
      end
      order by position
    ),
    '[]'::jsonb
  )
  from jsonb_array_elements(social_links) with ordinality as links(link, position)
);

update public.navigation_items
set href = 'https://www.youtube.com/@WACofficiel'
where label_key = 'youtube_channel'
  and href is distinct from 'https://www.youtube.com/@WACofficiel';
