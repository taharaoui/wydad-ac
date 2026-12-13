-- Home page order: Calendrier, Classement, Nos équipes, Actualités, Brand (products, then the Gold
-- Membership showcase), Palmarès, Instagram, Newsletter. Only the order changes: what is shown or
-- hidden and the titles set in the admin stay as they are. Running this again changes nothing.
update public.home_sections h
set sort = v.sort
from (values ('fixtures', 0), ('standings', 10), ('teams', 20), ('news', 30), ('brand', 40), ('museum', 50), ('instagram', 60), ('newsletter', 70)) as v (key, sort)
where h.key = v.key and h.sort is distinct from v.sort;
