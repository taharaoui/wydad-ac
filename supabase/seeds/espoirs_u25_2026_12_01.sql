-- The Espoirs are the club's U25 team, not U23: the two rows of the database that said U23.
-- Re-runnable; nothing else changes.
update public.teams set name = 'Wydad AC Espoirs (U25)', short_name = 'WAC U25'
where slug = 'wydad-espoirs' and (name <> 'Wydad AC Espoirs (U25)' or short_name is distinct from 'WAC U25');

update public.categories
set name = '{"ar": "الأمل (أقل من 25 سنة)", "en": "Espoirs (U25)", "fr": "Espoirs (U25)"}'::jsonb
where name ->> 'fr' = 'Espoirs (U23)';
