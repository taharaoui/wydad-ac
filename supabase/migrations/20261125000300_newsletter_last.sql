-- Home: the newsletter band becomes the last section before the footer, below Instagram.
--
-- Only moves it while it still sits above Instagram, so running this again changes nothing, and a
-- database without an Instagram section is left as it is. The other sections keep their order.
update public.home_sections
set sort = (select max(sort) + 10 from public.home_sections where key <> 'newsletter')
where key = 'newsletter'
  and sort < (select sort from public.home_sections where key = 'instagram');
