-- The footer's "Wydad Athletic Club" column keeps four links: Actualités, Football, Basket-ball and
-- Wydad TV. The other footer_club links (Le Club, Fans, Wydad Football School, Wydad Live) are hidden,
-- not deleted, so they can be shown again from the admin. Running this again changes nothing.
update public.navigation_items
set visible = false
where menu = 'footer_club'
  and visible
  and coalesce(label_key, '') not in ('news', 'football', 'basketball', 'wydad_tv');
