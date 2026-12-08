-- Das Server-Programm hub-schueler (Rolle service_role) muss prüfen können,
-- ob jemand Lehrperson ist und ob Klassen und Kinder ihr gehören. Nur lesen.
-- (Bereits in Supabase eingespielt am 8.12.2026. Diese Datei ist die Kopie fürs Repo.)
grant select on public.lehrpersonen, public.klassen, public.schueler to service_role;
