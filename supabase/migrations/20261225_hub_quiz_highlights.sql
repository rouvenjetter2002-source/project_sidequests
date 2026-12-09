-- Live-Quiz Tafel: Highlights nach jeder Frage (schnellste richtige Antwort, Serien ab 3 richtigen in Folge)
create or replace function public.hub_quiz_lehrer_stand(p_quiz uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  q public.quizze;
  frage jsonb;
  verteilung jsonb;
  erkl jsonb;
  hl jsonb;
begin
  select * into q from public.quizze x where x.id = p_quiz and x.lehrperson_id = auth.uid();
  if not found then raise exception 'quiz_unbekannt'; end if;
  perform public.hub_quiz_zeit_pruefen(p_quiz);
  select * into q from public.quizze x where x.id = p_quiz;

  if q.status in ('frage', 'auswertung') then
    frage := public.hub_quiz_frage_json(p_quiz, q.nr, q.status = 'auswertung');
  end if;
  if q.status = 'auswertung' then
    select f.erklaerung into erkl from public.quiz_fragen f where f.quiz_id = p_quiz and f.nr = q.nr;
    -- Wie viele Kinder haben welche Antwort gewählt (Nummer → Anzahl)
    select coalesce(jsonb_object_agg(w.nr_antwort, w.anzahl), '{}'::jsonb) into verteilung
    from (
      select e #>> '{}' as nr_antwort, count(*) as anzahl
      from public.quiz_antworten a,
        lateral jsonb_array_elements(case when jsonb_typeof(a.antwort) = 'array' then a.antwort else jsonb_build_array(a.antwort) end) e
      where a.quiz_id = p_quiz and a.nr = q.nr
      group by 1
    ) w;
    -- Highlights: wer war am schnellsten (richtig), wer hat mindestens 3 Fragen in Folge richtig
    select jsonb_build_object(
      'schnellster', (
        select jsonb_build_object('name', s.vorname || ' ' || s.initial || '.', 'sekunden', round(a.sekunden, 1))
        from public.quiz_antworten a join public.schueler s on s.id = a.schueler_id
        where a.quiz_id = p_quiz and a.nr = q.nr and a.richtig
        order by a.sekunden, s.vorname limit 1),
      'serien', coalesce((
        select jsonb_agg(jsonb_build_object('name', z.name, 'laenge', z.laenge) order by z.laenge desc, z.name)
        from (
          select s.vorname || ' ' || s.initial || '.' as name,
            q.nr - coalesce((
              select max(g) from generate_series(0, q.nr) g
              where not exists (select 1 from public.quiz_antworten b where b.quiz_id = p_quiz and b.nr = g and b.schueler_id = s.id and b.richtig)
            ), -1) as laenge
          from public.quiz_teilnehmer t join public.schueler s on s.id = t.schueler_id
          where t.quiz_id = p_quiz
        ) z
        where z.laenge >= 3
      ), '[]'::jsonb)
    ) into hl;
  end if;

  return jsonb_build_object(
    'status', q.status, 'nr', q.nr, 'anzahl', q.anzahl, 'sekunden', q.sekunden, 'thema', q.thema_name,
    'rest', case when q.status = 'frage' then least(q.sekunden, greatest(0, extract(epoch from (q.frage_start + make_interval(secs => q.sekunden) - now())))) end,
    'startIn', case when q.status = 'frage' then greatest(0, extract(epoch from (q.frage_start - now()))) end,
    'frage', frage,
    'highlights', hl,
    'verteilung', verteilung,
    'richtigAnzahl', case when q.status = 'auswertung' then (select count(*) from public.quiz_antworten a where a.quiz_id = p_quiz and a.nr = q.nr and a.richtig) end,
    'teilnehmer', public.hub_quiz_rangliste(p_quiz),
    'belohnung', jsonb_build_array(q.coins_platz1, q.coins_platz2, q.coins_platz3),
    'erklaerung', erkl,
    'erklaerungOffen', q.status = 'auswertung' and q.erklaerung_offen,
    'erklaerungKarte', q.erklaerung_karte,
    'namenZeigen', q.namen_zeigen,
    'podest', case when q.status = 'ende' then public.hub_intern_quiz_podest(p_quiz) end
  );
end;
$$;
