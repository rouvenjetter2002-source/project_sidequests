-- Aufgabenart «zahl» (Zahl eingeben):
-- inhalt = { wert: Zahl, einheit: Text (leer erlaubt), toleranz: Zahl >= 0, fehler: [ { wert: Zahl, text: Text } ] }
-- wert: von -1000000 bis 1000000, höchstens 3 Stellen nach dem Punkt.
-- toleranz: «ungefähr reicht» (0 = genau). fehler: höchstens 3 typische falsche Zahlen mit eigener Rückmeldung.

alter table public.aufgaben drop constraint aufgaben_art_check;
alter table public.aufgaben add constraint aufgaben_art_check check (art in ('auswahl', 'stimmt', 'zahl'));

-- Ist das eine Zahl im erlaubten Bereich mit höchstens 3 Stellen nach dem Punkt?
create or replace function public.hub_zahl_gueltig(p jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case when jsonb_typeof(p) = 'number'
    then (p #>> '{}')::numeric between -1000000 and 1000000
         and (p #>> '{}')::numeric * 1000 = round((p #>> '{}')::numeric * 1000)
    else false end;
$$;

create or replace function public.hub_aufgabe_inhalt_gueltig(p_art text, p_inhalt jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  anzahl int;
begin
  if jsonb_typeof(p_inhalt) <> 'object' then return false; end if;
  if p_art = 'auswahl' then
    if jsonb_typeof(p_inhalt -> 'antworten') <> 'array'
       or jsonb_typeof(p_inhalt -> 'richtig') <> 'number'
       or jsonb_typeof(p_inhalt -> 'mischen') <> 'boolean' then
      return false;
    end if;
    anzahl := jsonb_array_length(p_inhalt -> 'antworten');
    if anzahl < 2 or anzahl > 6 then return false; end if;
    if (p_inhalt ->> 'richtig')::numeric not in (select generate_series(0, anzahl - 1)) then return false; end if;
    if exists (
      select 1 from jsonb_array_elements(p_inhalt -> 'antworten') a
      where jsonb_typeof(a) <> 'string' or char_length(btrim(a #>> '{}')) not between 1 and 150
    ) then return false; end if;
    -- keine doppelten Antworten
    if (select count(distinct lower(btrim(a #>> '{}'))) from jsonb_array_elements(p_inhalt -> 'antworten') a) <> anzahl then
      return false;
    end if;
    return true;
  end if;
  if p_art = 'stimmt' then
    -- { stimmt: true/false }, sonst nichts
    return jsonb_typeof(p_inhalt -> 'stimmt') = 'boolean'
       and (select count(*) from jsonb_object_keys(p_inhalt)) = 1;
  end if;
  if p_art = 'zahl' then
    if (select count(*) from jsonb_object_keys(p_inhalt)) <> 4 then return false; end if;
    if not public.hub_zahl_gueltig(p_inhalt -> 'wert') or not public.hub_zahl_gueltig(p_inhalt -> 'toleranz') then return false; end if;
    if (p_inhalt ->> 'toleranz')::numeric < 0 then return false; end if;
    if jsonb_typeof(p_inhalt -> 'einheit') <> 'string' or char_length(p_inhalt ->> 'einheit') > 10 then return false; end if;
    if jsonb_typeof(p_inhalt -> 'fehler') <> 'array' then return false; end if;
    anzahl := jsonb_array_length(p_inhalt -> 'fehler');
    if anzahl > 3 then return false; end if;
    -- jeder Eintrag: { wert, text }; erst die Form prüfen, dann die Werte (die Reihenfolge von «and» ist nicht garantiert)
    if exists (
      select 1 from jsonb_array_elements(p_inhalt -> 'fehler') f
      where jsonb_typeof(f) <> 'object'
         or case when jsonb_typeof(f) = 'object' then (select count(*) from jsonb_object_keys(f)) <> 2 else true end
         or not public.hub_zahl_gueltig(f -> 'wert')
         or jsonb_typeof(f -> 'text') <> 'string'
    ) then return false; end if;
    if exists (
      select 1 from jsonb_array_elements(p_inhalt -> 'fehler') f
      where (f ->> 'wert')::numeric = (p_inhalt ->> 'wert')::numeric
         or char_length(btrim(f ->> 'text')) not between 1 and 200
    ) then return false; end if;
    -- keine doppelten falschen Zahlen
    if (select count(distinct (f ->> 'wert')::numeric) from jsonb_array_elements(p_inhalt -> 'fehler') f) <> anzahl then
      return false;
    end if;
    return true;
  end if;
  return false;
end;
$$;
