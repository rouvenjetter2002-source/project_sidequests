-- Live-Quiz mit den echten Aufgaben der Grundkurse: dieselben wie bei Sidequests, auch zum Eintippen, Ziehen und Zeichnen.
-- Die ganze Aufgabe liegt bei der Frage (inhalt.aufgabe). Das Gerät holt sie einmal pro Frage mit hub_quiz_aufgabe,
-- nicht bei jeder Abfrage. Auswahl-Aufgaben prüft die Datenbank, alle anderen prüft die Aufgabenseite wie bei Sidequests.
-- Jede Frage kann ihre eigene Zeit haben. Quiz aus eigenen Kursen bleiben unverändert.

alter table public.quizze drop constraint if exists quizze_sekunden_check;
alter table public.quizze add constraint quizze_sekunden_check check (sekunden between 5 and 300);
alter table public.quiz_fragen add column if not exists sekunden int check (sekunden between 5 and 300);
alter table public.quiz_fragen drop constraint if exists quiz_fragen_art_check;
alter table public.quiz_fragen add constraint quiz_fragen_art_check check (art in ('auswahl', 'stimmt', 'mehrfach', 'aufgabe'));

-- Beginnt eine neue Frage, gilt ihre eigene Zeit. Countdown und Punkte rechnen damit schon richtig.
create or replace function public.hub_intern_quiz_fragezeit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.nr is distinct from old.nr then
    new.sekunden := coalesce((select f.sekunden from public.quiz_fragen f where f.quiz_id = new.id and f.nr = new.nr), new.sekunden);
  end if;
  return new;
end;
$$;
revoke execute on function public.hub_intern_quiz_fragezeit() from public, anon, authenticated;
drop trigger if exists quiz_fragezeit on public.quizze;
create trigger quiz_fragezeit before update of nr on public.quizze for each row execute function public.hub_intern_quiz_fragezeit();

-- Bei echten Aufgaben gibt das Gerät am Ende der Zeit ab, was schon da ist. Dafür wartet die Datenbank 2 Sekunden länger.
create or replace function public.hub_quiz_zeit_pruefen(p_quiz uuid)
returns void
language plpgsql
volatile
set search_path = ''
as $$
begin
  update public.quizze q set status = 'auswertung'
  where q.id = p_quiz and q.status = 'frage'
    and (
      now() >= q.frage_start + make_interval(secs => q.sekunden
        + case when exists (select 1 from public.quiz_fragen f where f.quiz_id = q.id and f.nr = q.nr and f.art = 'aufgabe') then 2 else 0 end)
      or (
        exists (select 1 from public.quiz_teilnehmer t where t.quiz_id = q.id)
        and not exists (
          select 1 from public.quiz_teilnehmer t
          where t.quiz_id = q.id
            and not exists (select 1 from public.quiz_antworten a where a.quiz_id = q.id and a.nr = q.nr and a.schueler_id = t.schueler_id)
        )
      )
    );
end;
$$;

create or replace function public.hub_quiz_korrekt(p_art text, p_inhalt jsonb, p_antwort jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  soll int[];
  ist int[];
begin
  if p_art = 'auswahl' or (p_art = 'aufgabe' and (p_inhalt ->> 'wahl')::boolean) then
    return jsonb_typeof(p_antwort) = 'number' and (p_antwort #>> '{}')::numeric = (p_inhalt ->> 'richtig')::numeric;
  end if;
  if p_art = 'aufgabe' then
    return p_antwort = 'true'::jsonb;
  end if;
  if p_art = 'stimmt' then
    return jsonb_typeof(p_antwort) = 'number'
      and (p_antwort #>> '{}')::numeric = case when (p_inhalt ->> 'stimmt')::boolean then 0 else 1 end;
  end if;
  if p_art = 'mehrfach' then
    if jsonb_typeof(p_antwort) <> 'array' or jsonb_array_length(p_antwort) > 6 then return false; end if;
    if exists (select 1 from jsonb_array_elements(p_antwort) e where jsonb_typeof(e) <> 'number') then return false; end if;
    select coalesce(array_agg(distinct (e #>> '{}')::numeric::int order by (e #>> '{}')::numeric::int), '{}') into ist from jsonb_array_elements(p_antwort) e;
    select coalesce(array_agg((e #>> '{}')::int order by (e #>> '{}')::int), '{}') into soll from jsonb_array_elements(p_inhalt -> 'richtig') e;
    return ist = soll;
  end if;
  return false;
end;
$$;

create or replace function public.hub_quiz_frage_json(p_quiz uuid, p_nr int, mit_loesung boolean)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'frage', f.frage,
    'art', f.art,
    'antworten', case f.art when 'stimmt' then '["Stimmt", "Stimmt nicht"]'::jsonb when 'aufgabe' then '[]'::jsonb else f.inhalt -> 'antworten' end,
    'anzahlRichtig', case when f.art = 'mehrfach' and (f.inhalt ->> 'verraten')::boolean then jsonb_array_length(f.inhalt -> 'richtig') end,
    'bild', f.bild
  ) || case when mit_loesung then jsonb_build_object(
    'richtig', case f.art
      when 'auswahl' then jsonb_build_array(f.inhalt -> 'richtig')
      when 'aufgabe' then case when (f.inhalt ->> 'wahl')::boolean then jsonb_build_array(f.inhalt -> 'richtig') else '[]'::jsonb end
      when 'stimmt' then jsonb_build_array(case when (f.inhalt ->> 'stimmt')::boolean then 0 else 1 end)
      else f.inhalt -> 'richtig' end
  ) else '{}'::jsonb end
  from public.quiz_fragen f where f.quiz_id = p_quiz and f.nr = p_nr;
$$;

-- Die ganze Aufgabe einer Frage: für die Lehrperson und für Kinder, die mitmachen (nie eine Frage im Voraus)
create or replace function public.hub_quiz_aufgabe(p_quiz uuid, p_nr int)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  -- Auswahl: Kinder bekommen die Lösung erst, wenn die Frage vorbei ist
  select case when (f.inhalt ->> 'wahl')::boolean and q.lehrperson_id is distinct from auth.uid() and f.nr = q.nr and q.status = 'frage'
    then jsonb_set(f.inhalt -> 'aufgabe', '{richtig}', '-1') else f.inhalt -> 'aufgabe' end
  from public.quiz_fragen f join public.quizze q on q.id = f.quiz_id
  where f.quiz_id = p_quiz and f.nr = p_nr and f.nr <= q.nr
    and (q.lehrperson_id = auth.uid()
      or exists (select 1 from public.quiz_teilnehmer t where t.quiz_id = p_quiz and t.schueler_id = auth.uid()));
$$;

-- Quiz mit echten Aufgaben beginnen. Jede Frage: { aufgabe, sekunden, wahl }
create or replace function public.hub_quiz_starten_aufgaben(p_klasse uuid, p_thema text, p_sekunden int, p_fragen jsonb)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  neu uuid;
  f jsonb;
  i int := 0;
begin
  if ich is null or not exists (select 1 from public.lehrpersonen l where l.id = ich) then
    raise exception 'keine_lehrperson';
  end if;
  if p_sekunden is null or p_sekunden not between 5 and 120
     or p_thema is null or char_length(btrim(p_thema)) not between 1 and 60
     or p_fragen is null or jsonb_typeof(p_fragen) <> 'array' or jsonb_array_length(p_fragen) not between 1 and 30 then
    raise exception 'ungueltige_angaben';
  end if;
  if not exists (select 1 from public.klassen k where k.id = p_klasse and k.lehrperson_id = ich) then
    raise exception 'klasse_unbekannt';
  end if;
  for f in select * from jsonb_array_elements(p_fragen) loop
    if not coalesce(
      jsonb_typeof(f) = 'object' and jsonb_typeof(f -> 'aufgabe') = 'object' and octet_length(f ->> 'aufgabe') <= 100000
      and jsonb_typeof(f -> 'aufgabe' -> 'frage') = 'string' and char_length(btrim(f -> 'aufgabe' ->> 'frage')) between 1 and 600
      and jsonb_typeof(f -> 'aufgabe' -> 'richtig') = 'number'
      and jsonb_typeof(f -> 'wahl') = 'boolean'
      and jsonb_typeof(f -> 'sekunden') = 'number', false) then
      raise exception 'ungueltige_angaben';
    end if;
    if (f ->> 'sekunden')::numeric not between 5 and 300 then raise exception 'ungueltige_angaben'; end if;
  end loop;

  update public.quizze set status = 'ende' where lehrperson_id = ich and status <> 'ende';
  insert into public.quizze (lehrperson_id, klasse_id, thema_name, anzahl, sekunden)
  values (ich, p_klasse, btrim(p_thema), jsonb_array_length(p_fragen), p_sekunden) returning id into neu;
  for f in select * from jsonb_array_elements(p_fragen) loop
    insert into public.quiz_fragen (quiz_id, nr, art, frage, inhalt, sekunden)
    values (neu, i, 'aufgabe', btrim(f -> 'aufgabe' ->> 'frage'),
      jsonb_build_object('aufgabe', f -> 'aufgabe', 'wahl', f -> 'wahl', 'richtig', f -> 'aufgabe' -> 'richtig'),
      round((f ->> 'sekunden')::numeric)::int);
    i := i + 1;
  end loop;
  return neu;
end;
$$;

revoke execute on function public.hub_quiz_zeit_pruefen(uuid) from public, anon, authenticated;
revoke execute on function public.hub_quiz_korrekt(text, jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public.hub_quiz_frage_json(uuid, int, boolean) from public, anon, authenticated;
revoke execute on function public.hub_quiz_aufgabe(uuid, int) from public, anon;
revoke execute on function public.hub_quiz_starten_aufgaben(uuid, text, int, jsonb) from public, anon;
grant execute on function public.hub_quiz_aufgabe(uuid, int) to authenticated;
grant execute on function public.hub_quiz_starten_aufgaben(uuid, text, int, jsonb) to authenticated;
