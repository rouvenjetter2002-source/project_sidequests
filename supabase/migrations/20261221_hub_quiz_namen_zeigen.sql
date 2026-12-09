-- Live-Quiz: Die Lehrperson stellt ein, ob die Tafel die Namen zeigt (wer schon geantwortet hat und wer noch nicht).
alter table public.quizze add column namen_zeigen boolean not null default true;

create function public.hub_quiz_namen_setzen(p_quiz uuid, p_zeigen boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  update public.quizze set namen_zeigen = coalesce(p_zeigen, true)
    where id = p_quiz and lehrperson_id = auth.uid() and status <> 'ende';
  if not found then raise exception 'quiz_unbekannt'; end if;
end;
$$;

revoke execute on function public.hub_quiz_namen_setzen(uuid, boolean) from public, anon;
grant execute on function public.hub_quiz_namen_setzen(uuid, boolean) to authenticated;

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
  end if;

  return jsonb_build_object(
    'status', q.status, 'nr', q.nr, 'anzahl', q.anzahl, 'sekunden', q.sekunden, 'thema', q.thema_name,
    'rest', case when q.status = 'frage' then greatest(0, extract(epoch from (q.frage_start + make_interval(secs => q.sekunden) - now()))) end,
    'frage', frage,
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
