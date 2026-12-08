-- Bei gleichen Namen darf die Lehrperson mehr Buchstaben des Nachnamens nehmen: «Simon P.» oder «Simon Pi.»
-- (Bereits in Supabase eingespielt am 8.12.2026. Diese Datei ist die Kopie fürs Repo.)
alter table public.schueler drop constraint schueler_initial_check;
alter table public.schueler add constraint schueler_initial_check
  check (initial ~ '^[[:upper:]][[:lower:]]{0,2}$');
alter table public.schueler drop constraint schueler_benutzername_check;
alter table public.schueler add constraint schueler_benutzername_check
  check (benutzername ~ '^[a-z]+\.[a-z]{1,3}[0-9]*$');

-- Benutzername nimmt alle (bis 3) Buchstaben: «Simon», «Pi» -> «simon.pi»
create or replace function public.hub_benutzername_basis(p_vorname text, p_initial text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v text;
  i text;
begin
  v := lower(coalesce(p_vorname, ''));
  v := replace(replace(replace(replace(v, 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss');
  v := translate(v, 'àáâãåèéêëìíîïòóôõùúûñçÿ', 'aaaaaeeeeiiiioooouuuncy');
  v := regexp_replace(v, '[^a-z]', '', 'g');
  if v = '' then v := 'kind'; end if;
  i := lower(coalesce(p_initial, ''));
  i := translate(replace(replace(replace(i, 'ä', 'a'), 'ö', 'o'), 'ü', 'u'), 'àáâãåèéêëìíîïòóôõùúûñçÿ', 'aaaaaeeeeiiiioooouuuncy');
  i := left(regexp_replace(i, '[^a-z]', '', 'g'), 3);
  if i = '' then i := 'x'; end if;
  return v || '.' || i;
end;
$$;
