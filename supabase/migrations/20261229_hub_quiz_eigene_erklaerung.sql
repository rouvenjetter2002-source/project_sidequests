-- Live-Quiz mit eigenen Aufgaben: Die Erklärung der Aufgabe wird im Quiz gezeigt.
create or replace function public.hub_quiz_starten(p_klasse uuid, p_thema uuid, p_anzahl int, p_sekunden int)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  neu uuid;
  name_thema text;
  echt int;
begin
  if ich is null or not exists (select 1 from public.lehrpersonen l where l.id = ich) then
    raise exception 'keine_lehrperson';
  end if;
  if p_anzahl is null or p_anzahl < 1 or p_anzahl > 30 or p_sekunden is null or p_sekunden < 5 or p_sekunden > 120 then
    raise exception 'ungueltige_angaben';
  end if;
  if not exists (select 1 from public.klassen k where k.id = p_klasse and k.lehrperson_id = ich) then
    raise exception 'klasse_unbekannt';
  end if;
  select t.name into name_thema from public.themen t join public.kurse ku on ku.id = t.kurs_id
    where t.id = p_thema and ku.lehrperson_id = ich;
  if name_thema is null then
    raise exception 'thema_unbekannt';
  end if;

  update public.quizze set status = 'ende' where lehrperson_id = ich and status <> 'ende';

  insert into public.quizze (lehrperson_id, klasse_id, thema_name, anzahl, sekunden)
  values (ich, p_klasse, name_thema, p_anzahl, p_sekunden) returning id into neu;

  -- Die Erklärung, die die Lehrperson bei der Aufgabe geschrieben hat, kommt als einzelne Karte («Erklärung») ins Quiz
  insert into public.quiz_fragen (quiz_id, nr, art, frage, inhalt, bild, erklaerung)
  select neu, (row_number() over (order by z.zufall) - 1)::int, z.art, z.frage, z.inhalt, z.bild,
         jsonb_build_object('schritte', '[]'::jsonb, 'merke', z.erklaerung, 'merkeTitel', 'Erklärung', 'merkeBild', null, 'kontrolle', null)
  from (
    select a.art, a.frage, a.inhalt, a.bild, a.erklaerung, random() as zufall
    from public.aufgaben a
    where a.thema_id = p_thema and a.art in ('auswahl', 'stimmt', 'mehrfach')
    order by random() limit p_anzahl
  ) z;
  get diagnostics echt = row_count;
  if echt = 0 then
    raise exception 'keine_aufgaben';
  end if;
  update public.quizze set anzahl = echt where id = neu;
  return neu;
end;
$$;
