-- Live-Quiz: Die Tafel zeigt bei jedem Kind auch den Rang (gewählter Rang und Sterne pro Thema).
create or replace function public.hub_quiz_rangliste(p_quiz uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(jsonb_agg(z.eintrag order by z.punkte desc, z.name), '[]'::jsonb)
  from (
    select s.vorname || ' ' || s.initial || '.' as name,
      coalesce((select sum(a.punkte) from public.quiz_antworten a where a.quiz_id = p_quiz and a.schueler_id = s.id), 0)::int as punkte,
      jsonb_build_object(
        'id', s.id,
        'name', s.vorname || ' ' || s.initial || '.',
        'stand', coalesce((select jsonb_agg(jsonb_build_object('thema', x.thema, 'sterne', x.sterne)) from public.themen_stand x where x.schueler_id = s.id), '[]'::jsonb),
        'ausruestung', coalesce(jsonb_build_object('figur', st.ausruestung -> 'figur', 'rahmen', st.ausruestung -> 'rahmen', 'hintergrund', st.ausruestung -> 'hintergrund', 'rang', st.ausruestung -> 'rang'), '{}'::jsonb),
        'punkte', coalesce((select sum(a.punkte) from public.quiz_antworten a where a.quiz_id = p_quiz and a.schueler_id = s.id), 0)::int,
        'beantwortet', exists (select 1 from public.quiz_antworten a join public.quizze q on q.id = a.quiz_id where a.quiz_id = p_quiz and a.nr = q.nr and a.schueler_id = s.id)
      ) as eintrag
    from public.quiz_teilnehmer t join public.schueler s on s.id = t.schueler_id
    left join public.kind_spielstand st on st.schueler_id = s.id
    where t.quiz_id = p_quiz
  ) z;
$$;
