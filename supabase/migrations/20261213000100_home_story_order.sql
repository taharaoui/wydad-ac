-- Home page order, told as a story: what is happening now (Calendrier, Classement, Actualités), who
-- we are (Nos équipes), what we have won (Palmarès), then the brand (products, then the Gold
-- Membership showcase), Instagram and the newsletter. Only the order changes: what is shown or
-- hidden and the titles set in the admin stay as they are. Running this again changes nothing.
update public.home_sections h
set sort = v.sort
from (values ('fixtures', 0), ('standings', 10), ('news', 20), ('teams', 30), ('museum', 40), ('brand', 50), ('instagram', 60), ('newsletter', 70)) as v (key, sort)
where h.key = v.key and h.sort is distinct from v.sort;
