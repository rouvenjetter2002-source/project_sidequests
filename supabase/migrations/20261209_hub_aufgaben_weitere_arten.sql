-- Weitere Aufgabenarten: wort, mehrfach, luecken, reihenfolge, gruppen, verbinden, zahlenstrahl, bildstelle.
-- Formate (inhalt):
--  wort:         { loesungen: [1 bis 6 Texte, je 1 bis 40 Zeichen], gross: true/false, fehler: [ { wert: Text, text: Text } ] (höchstens 3) }
--  mehrfach:     { antworten: [2 bis 6 Texte], richtig: [Nummern, mindestens 1 und weniger als alle], mischen: true/false, verraten: true/false }
--  luecken:      { teile: [Texte], woerter: [1 bis 4 Texte], modus: 'tippen' | 'waehlen', ablenker: [höchstens 3 Texte], gross: true/false }
--                (teile hat genau ein Element mehr als woerter: der Text vor, zwischen und nach den Lücken)
--  reihenfolge:  { eintraege: [3 bis 6 Texte], anfang: Text, ende: Text }
--  gruppen:      { gruppen: [2 bis 3 Namen], karten: [ { text, gruppe: Nummer } ] (3 bis 8) }
--  verbinden:    { paare: [ { links, rechts } ] (2 bis 6) }
--  zahlenstrahl: { anfang, ende, abschnitte: 2 bis 20, wert: liegt auf einem Teilstrich }
--  bildstelle:   { x: 0 bis 1, y: 0 bis 1, radius: 'klein' | 'mittel' | 'gross' }, die Aufgabe braucht ein Bild

alter table public.aufgaben drop constraint aufgaben_art_check;
alter table public.aufgaben add constraint aufgaben_art_check check (
  art in ('auswahl', 'stimmt', 'zahl', 'wort', 'mehrfach', 'luecken', 'reihenfolge', 'gruppen', 'verbinden', 'zahlenstrahl', 'bildstelle'));

-- Eine Bildstelle-Aufgabe braucht das Bild
alter table public.aufgaben add constraint aufgaben_bildstelle_braucht_bild check (art <> 'bildstelle' or bild is not null);

-- Hilfen ---------------------------------------------------------------

-- Text mit 1 bis p_max Zeichen (nach dem Abschneiden von Leerzeichen)?
create or replace function public.hub_text_gueltig(p jsonb, p_max int)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case when jsonb_typeof(p) = 'string' then char_length(btrim(p #>> '{}')) between 1 and p_max else false end;
$$;

-- Liste von Texten: Anzahl zwischen p_min und p_max, jeder Text 1 bis p_laenge Zeichen, keine doppelten (ohne Gross/Klein)
create or replace function public.hub_textliste_gueltig(p jsonb, p_min int, p_max int, p_laenge int)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  n int;
begin
  if jsonb_typeof(p) <> 'array' then return false; end if;
  n := jsonb_array_length(p);
  if n < p_min or n > p_max then return false; end if;
  if exists (select 1 from jsonb_array_elements(p) e where not public.hub_text_gueltig(e, p_laenge)) then return false; end if;
  return (select count(distinct lower(btrim(e #>> '{}'))) from jsonb_array_elements(p) e) = n;
end;
$$;

-- Ganze Zahl zwischen p_min und p_max?
create or replace function public.hub_ganzzahl_gueltig(p jsonb, p_min int, p_max int)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case when jsonb_typeof(p) = 'number'
    then (p #>> '{}')::numeric = trunc((p #>> '{}')::numeric) and (p #>> '{}')::numeric between p_min and p_max
    else false end;
$$;

-- Hauptprüfung --------------------------------------------------------------
-- Die Prüfung selbst («roh») kann «unbekannt» (null) ergeben, zum Beispiel bei fehlenden Angaben.
-- Ein Check lässt null durch. Darum macht die äussere Funktion daraus «nicht gültig».

-- Typ eines Wertes; fehlt der Wert ganz, kommt «fehlt» heraus (statt «unbekannt»), damit Vergleiche nie durchrutschen
create or replace function public.hub_typ(p jsonb)
returns text
language sql
immutable
set search_path = ''
as $$
  select coalesce(jsonb_typeof(p), 'fehlt');
$$;

create or replace function public.hub_aufgabe_inhalt_gueltig_roh(p_art text, p_inhalt jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  anzahl int;
  n int;
  g int;
begin
  if public.hub_typ(p_inhalt) <> 'object' then return false; end if;

  if p_art = 'auswahl' then
    if public.hub_typ(p_inhalt -> 'antworten') <> 'array'
       or public.hub_typ(p_inhalt -> 'richtig') <> 'number'
       or public.hub_typ(p_inhalt -> 'mischen') <> 'boolean' then
      return false;
    end if;
    anzahl := jsonb_array_length(p_inhalt -> 'antworten');
    if anzahl < 2 or anzahl > 6 then return false; end if;
    if (p_inhalt ->> 'richtig')::numeric not in (select generate_series(0, anzahl - 1)) then return false; end if;
    if exists (
      select 1 from jsonb_array_elements(p_inhalt -> 'antworten') a
      where public.hub_typ(a) <> 'string' or char_length(btrim(a #>> '{}')) not between 1 and 150
    ) then return false; end if;
    if (select count(distinct lower(btrim(a #>> '{}'))) from jsonb_array_elements(p_inhalt -> 'antworten') a) <> anzahl then
      return false;
    end if;
    return true;
  end if;

  if p_art = 'stimmt' then
    return public.hub_typ(p_inhalt -> 'stimmt') = 'boolean'
       and (select count(*) from jsonb_object_keys(p_inhalt)) = 1;
  end if;

  if p_art = 'zahl' then
    if (select count(*) from jsonb_object_keys(p_inhalt)) <> 4 then return false; end if;
    if not public.hub_zahl_gueltig(p_inhalt -> 'wert') or not public.hub_zahl_gueltig(p_inhalt -> 'toleranz') then return false; end if;
    if (p_inhalt ->> 'toleranz')::numeric < 0 then return false; end if;
    if public.hub_typ(p_inhalt -> 'einheit') <> 'string' or char_length(p_inhalt ->> 'einheit') > 10 then return false; end if;
    if public.hub_typ(p_inhalt -> 'fehler') <> 'array' then return false; end if;
    anzahl := jsonb_array_length(p_inhalt -> 'fehler');
    if anzahl > 3 then return false; end if;
    if exists (
      select 1 from jsonb_array_elements(p_inhalt -> 'fehler') f
      where public.hub_typ(f) <> 'object'
         or case when public.hub_typ(f) = 'object' then (select count(*) from jsonb_object_keys(f)) <> 2 else true end
         or not public.hub_zahl_gueltig(f -> 'wert')
         or public.hub_typ(f -> 'text') <> 'string'
    ) then return false; end if;
    if exists (
      select 1 from jsonb_array_elements(p_inhalt -> 'fehler') f
      where (f ->> 'wert')::numeric = (p_inhalt ->> 'wert')::numeric
         or char_length(btrim(f ->> 'text')) not between 1 and 200
    ) then return false; end if;
    if (select count(distinct (f ->> 'wert')::numeric) from jsonb_array_elements(p_inhalt -> 'fehler') f) <> anzahl then
      return false;
    end if;
    return true;
  end if;

  if p_art = 'wort' then
    if (select count(*) from jsonb_object_keys(p_inhalt)) <> 3 then return false; end if;
    if not public.hub_textliste_gueltig(p_inhalt -> 'loesungen', 1, 6, 40) then return false; end if;
    if public.hub_typ(p_inhalt -> 'gross') <> 'boolean' then return false; end if;
    if public.hub_typ(p_inhalt -> 'fehler') <> 'array' or jsonb_array_length(p_inhalt -> 'fehler') > 3 then return false; end if;
    if exists (
      select 1 from jsonb_array_elements(p_inhalt -> 'fehler') f
      where public.hub_typ(f) <> 'object'
         or case when public.hub_typ(f) = 'object' then (select count(*) from jsonb_object_keys(f)) <> 2 else true end
         or not public.hub_text_gueltig(f -> 'wert', 40)
         or not public.hub_text_gueltig(f -> 'text', 200)
    ) then return false; end if;
    -- eine falsche Eingabe darf nicht zugleich eine richtige Lösung sein, und keine doppelten
    if exists (
      select 1 from jsonb_array_elements(p_inhalt -> 'fehler') f, jsonb_array_elements(p_inhalt -> 'loesungen') l
      where lower(btrim(f ->> 'wert')) = lower(btrim(l #>> '{}'))
    ) then return false; end if;
    if (select count(distinct lower(btrim(f ->> 'wert'))) from jsonb_array_elements(p_inhalt -> 'fehler') f) <> jsonb_array_length(p_inhalt -> 'fehler') then
      return false;
    end if;
    return true;
  end if;

  if p_art = 'mehrfach' then
    if (select count(*) from jsonb_object_keys(p_inhalt)) <> 4 then return false; end if;
    if not public.hub_textliste_gueltig(p_inhalt -> 'antworten', 2, 6, 150) then return false; end if;
    if public.hub_typ(p_inhalt -> 'mischen') <> 'boolean' or public.hub_typ(p_inhalt -> 'verraten') <> 'boolean' then return false; end if;
    if public.hub_typ(p_inhalt -> 'richtig') <> 'array' then return false; end if;
    n := jsonb_array_length(p_inhalt -> 'antworten');
    anzahl := jsonb_array_length(p_inhalt -> 'richtig');
    if anzahl < 1 or anzahl > n - 1 then return false; end if;
    if exists (select 1 from jsonb_array_elements(p_inhalt -> 'richtig') r where not public.hub_ganzzahl_gueltig(r, 0, n - 1)) then return false; end if;
    return (select count(distinct (r #>> '{}')::int) from jsonb_array_elements(p_inhalt -> 'richtig') r) = anzahl;
  end if;

  if p_art = 'luecken' then
    if (select count(*) from jsonb_object_keys(p_inhalt)) <> 5 then return false; end if;
    if public.hub_typ(p_inhalt -> 'teile') <> 'array' or public.hub_typ(p_inhalt -> 'woerter') <> 'array' then return false; end if;
    anzahl := jsonb_array_length(p_inhalt -> 'woerter');
    if anzahl < 1 or anzahl > 4 then return false; end if;
    if jsonb_array_length(p_inhalt -> 'teile') <> anzahl + 1 then return false; end if;
    if exists (select 1 from jsonb_array_elements(p_inhalt -> 'teile') t where public.hub_typ(t) <> 'string') then return false; end if;
    if exists (select 1 from jsonb_array_elements(p_inhalt -> 'woerter') w where not public.hub_text_gueltig(w, 30)) then return false; end if;
    -- Text insgesamt höchstens 300 Zeichen
    if (select coalesce(sum(char_length(t #>> '{}')), 0) from jsonb_array_elements(p_inhalt -> 'teile') t)
       + (select coalesce(sum(char_length(w #>> '{}')), 0) from jsonb_array_elements(p_inhalt -> 'woerter') w) > 300 then
      return false;
    end if;
    if coalesce(p_inhalt ->> 'modus', '') not in ('tippen', 'waehlen') or coalesce(public.hub_typ(p_inhalt -> 'gross'), '') <> 'boolean' then return false; end if;
    if coalesce(public.hub_typ(p_inhalt -> 'ablenker'), '') <> 'array' or jsonb_array_length(p_inhalt -> 'ablenker') > 3 then return false; end if;
    if jsonb_array_length(p_inhalt -> 'ablenker') > 0 then
      if p_inhalt ->> 'modus' <> 'waehlen' then return false; end if;
      if exists (select 1 from jsonb_array_elements(p_inhalt -> 'ablenker') a where not public.hub_text_gueltig(a, 30)) then return false; end if;
      if exists (
        select 1 from jsonb_array_elements(p_inhalt -> 'ablenker') a, jsonb_array_elements(p_inhalt -> 'woerter') w
        where lower(btrim(a #>> '{}')) = lower(btrim(w #>> '{}'))
      ) then return false; end if;
      if (select count(distinct lower(btrim(a #>> '{}'))) from jsonb_array_elements(p_inhalt -> 'ablenker') a) <> jsonb_array_length(p_inhalt -> 'ablenker') then return false; end if;
    end if;
    return true;
  end if;

  if p_art = 'reihenfolge' then
    if (select count(*) from jsonb_object_keys(p_inhalt)) <> 3 then return false; end if;
    if not public.hub_textliste_gueltig(p_inhalt -> 'eintraege', 3, 6, 40) then return false; end if;
    if public.hub_typ(p_inhalt -> 'anfang') <> 'string' or char_length(p_inhalt ->> 'anfang') > 20 then return false; end if;
    return public.hub_typ(p_inhalt -> 'ende') = 'string' and char_length(p_inhalt ->> 'ende') <= 20;
  end if;

  if p_art = 'gruppen' then
    if (select count(*) from jsonb_object_keys(p_inhalt)) <> 2 then return false; end if;
    if not public.hub_textliste_gueltig(p_inhalt -> 'gruppen', 2, 3, 20) then return false; end if;
    if public.hub_typ(p_inhalt -> 'karten') <> 'array' then return false; end if;
    g := jsonb_array_length(p_inhalt -> 'gruppen');
    n := jsonb_array_length(p_inhalt -> 'karten');
    if n < 3 or n > 8 then return false; end if;
    if exists (
      select 1 from jsonb_array_elements(p_inhalt -> 'karten') k
      where public.hub_typ(k) <> 'object'
         or case when public.hub_typ(k) = 'object' then (select count(*) from jsonb_object_keys(k)) <> 2 else true end
         or not public.hub_text_gueltig(k -> 'text', 30)
         or not public.hub_ganzzahl_gueltig(k -> 'gruppe', 0, g - 1)
    ) then return false; end if;
    if (select count(distinct lower(btrim(k ->> 'text'))) from jsonb_array_elements(p_inhalt -> 'karten') k) <> n then return false; end if;
    -- jede Gruppe hat mindestens eine Karte
    return (select count(distinct (k ->> 'gruppe')::int) from jsonb_array_elements(p_inhalt -> 'karten') k) = g;
  end if;

  if p_art = 'verbinden' then
    if (select count(*) from jsonb_object_keys(p_inhalt)) <> 1 then return false; end if;
    if public.hub_typ(p_inhalt -> 'paare') <> 'array' then return false; end if;
    n := jsonb_array_length(p_inhalt -> 'paare');
    if n < 2 or n > 6 then return false; end if;
    if exists (
      select 1 from jsonb_array_elements(p_inhalt -> 'paare') k
      where public.hub_typ(k) <> 'object'
         or case when public.hub_typ(k) = 'object' then (select count(*) from jsonb_object_keys(k)) <> 2 else true end
         or not public.hub_text_gueltig(k -> 'links', 40)
         or not public.hub_text_gueltig(k -> 'rechts', 40)
    ) then return false; end if;
    return (select count(distinct lower(btrim(k ->> 'links'))) from jsonb_array_elements(p_inhalt -> 'paare') k) = n
       and (select count(distinct lower(btrim(k ->> 'rechts'))) from jsonb_array_elements(p_inhalt -> 'paare') k) = n;
  end if;

  if p_art = 'zahlenstrahl' then
    if (select count(*) from jsonb_object_keys(p_inhalt)) <> 4 then return false; end if;
    if not public.hub_zahl_gueltig(p_inhalt -> 'anfang') or not public.hub_zahl_gueltig(p_inhalt -> 'ende') or not public.hub_zahl_gueltig(p_inhalt -> 'wert') then return false; end if;
    if not public.hub_ganzzahl_gueltig(p_inhalt -> 'abschnitte', 2, 20) then return false; end if;
    if (p_inhalt ->> 'ende')::numeric <= (p_inhalt ->> 'anfang')::numeric then return false; end if;
    if (p_inhalt ->> 'wert')::numeric < (p_inhalt ->> 'anfang')::numeric or (p_inhalt ->> 'wert')::numeric > (p_inhalt ->> 'ende')::numeric then return false; end if;
    -- der Wert liegt genau auf einem Teilstrich
    return ((p_inhalt ->> 'wert')::numeric - (p_inhalt ->> 'anfang')::numeric) * (p_inhalt ->> 'abschnitte')::numeric
           % ((p_inhalt ->> 'ende')::numeric - (p_inhalt ->> 'anfang')::numeric) = 0;
  end if;

  if p_art = 'bildstelle' then
    if (select count(*) from jsonb_object_keys(p_inhalt)) <> 3 then return false; end if;
    if public.hub_typ(p_inhalt -> 'x') <> 'number' or public.hub_typ(p_inhalt -> 'y') <> 'number' then return false; end if;
    if (p_inhalt ->> 'x')::numeric not between 0 and 1 or (p_inhalt ->> 'y')::numeric not between 0 and 1 then return false; end if;
    return coalesce(p_inhalt ->> 'radius', '') in ('klein', 'mittel', 'gross');
  end if;

  return false;
end;
$$;

create or replace function public.hub_aufgabe_inhalt_gueltig(p_art text, p_inhalt jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(public.hub_aufgabe_inhalt_gueltig_roh(p_art, p_inhalt), false);
$$;
