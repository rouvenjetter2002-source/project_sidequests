-- Live-Quiz mit den normalen Aufgaben der Grundkurse (Mathe, Deutsch, …).
-- Diese Aufgaben liegen im Programm, nicht in der Datenbank. Darum wählt die Seite der Lehrperson die Fragen aus
-- und schickt sie beim Start mit. Die Datenbank prüft die Form und behandelt sie danach wie jede andere «Auswahl»-Frage:
-- Die Kinder bekommen die richtige Antwort erst, wenn die Frage vorbei ist.
-- Bild einer Frage: entweder {pfad, alt} (eigene Aufgaben), {svg, alt} (fertig gezeichnet) oder {name, alt} (Datei im Programm).

create or replace function public.hub_quiz_starten_fragen(p_klasse uuid, p_thema text, p_sekunden int, p_fragen jsonb)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  neu uuid;
  n int;
  f jsonb;
  i int := 0;
  b jsonb;
begin
  if ich is null or not exists (select 1 from public.lehrpersonen l where l.id = ich) then
    raise exception 'keine_lehrperson';
  end if;
  if p_sekunden is null or p_sekunden < 5 or p_sekunden > 120
     or p_thema is null or char_length(btrim(p_thema)) not between 1 and 60
     or jsonb_typeof(p_fragen) <> 'array' or jsonb_array_length(p_fragen) not between 1 and 30 then
    raise exception 'ungueltige_angaben';
  end if;
  if not exists (select 1 from public.klassen k where k.id = p_klasse and k.lehrperson_id = ich) then
    raise exception 'klasse_unbekannt';
  end if;
  n := jsonb_array_length(p_fragen);

  -- Jede Frage prüfen
  for f in select * from jsonb_array_elements(p_fragen) loop
    if jsonb_typeof(f) <> 'object'
       or jsonb_typeof(f -> 'frage') <> 'string' or char_length(btrim(f ->> 'frage')) not between 1 and 300
       or jsonb_typeof(f -> 'antworten') <> 'array' or jsonb_array_length(f -> 'antworten') not between 2 and 6
       or jsonb_typeof(f -> 'richtig') <> 'number' then
      raise exception 'ungueltige_angaben';
    end if;
    if (f ->> 'richtig')::numeric <> trunc((f ->> 'richtig')::numeric)
       or (f ->> 'richtig')::numeric not between 0 and jsonb_array_length(f -> 'antworten') - 1 then
      raise exception 'ungueltige_angaben';
    end if;
    if exists (
      select 1 from jsonb_array_elements(f -> 'antworten') a
      where jsonb_typeof(a) <> 'string' or char_length(btrim(a #>> '{}')) not between 1 and 150
    ) then
      raise exception 'ungueltige_angaben';
    end if;
    b := f -> 'bild';
    if b is not null and jsonb_typeof(b) <> 'null' then
      if jsonb_typeof(b) <> 'object' or jsonb_typeof(b -> 'alt') <> 'string' or char_length(b ->> 'alt') > 300
         or not coalesce(
           (jsonb_typeof(b -> 'svg') = 'string' and char_length(b ->> 'svg') <= 30000)
           or (jsonb_typeof(b -> 'name') = 'string' and char_length(b ->> 'name') <= 60), false
         ) then
        raise exception 'ungueltige_angaben';
      end if;
    end if;
  end loop;

  update public.quizze set status = 'ende' where lehrperson_id = ich and status <> 'ende';
  insert into public.quizze (lehrperson_id, klasse_id, thema_name, anzahl, sekunden)
  values (ich, p_klasse, btrim(p_thema), n, p_sekunden) returning id into neu;

  for f in select * from jsonb_array_elements(p_fragen) loop
    insert into public.quiz_fragen (quiz_id, nr, art, frage, inhalt, bild)
    values (
      neu, i, 'auswahl', btrim(f ->> 'frage'),
      jsonb_build_object('antworten', f -> 'antworten', 'richtig', f -> 'richtig'),
      case when jsonb_typeof(f -> 'bild') = 'object'
        then jsonb_build_object('alt', f -> 'bild' ->> 'alt') || case when f -> 'bild' ? 'svg' then jsonb_build_object('svg', f -> 'bild' -> 'svg') else jsonb_build_object('name', f -> 'bild' -> 'name') end
      end
    );
    i := i + 1;
  end loop;
  return neu;
end;
$$;

revoke execute on function public.hub_quiz_starten_fragen(uuid, text, int, jsonb) from public, anon;
grant execute on function public.hub_quiz_starten_fragen(uuid, text, int, jsonb) to authenticated;
