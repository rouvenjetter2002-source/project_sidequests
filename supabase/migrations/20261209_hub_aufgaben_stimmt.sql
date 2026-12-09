-- Aufgabenart «stimmt» (Stimmt / Stimmt nicht): inhalt = { stimmt: true/false }.
-- Die Antworten «Stimmt» und «Stimmt nicht» sind fest und werden nicht gespeichert.

alter table public.aufgaben drop constraint aufgaben_art_check;
alter table public.aufgaben add constraint aufgaben_art_check check (art in ('auswahl', 'stimmt'));

create or replace function public.hub_aufgabe_inhalt_gueltig(p_art text, p_inhalt jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  anzahl int;
begin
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
    return jsonb_typeof(p_inhalt) = 'object'
       and jsonb_typeof(p_inhalt -> 'stimmt') = 'boolean'
       and (select count(*) from jsonb_object_keys(p_inhalt)) = 1;
  end if;
  return false;
end;
$$;
