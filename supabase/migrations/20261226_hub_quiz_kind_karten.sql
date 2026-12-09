-- Live-Quiz auf dem Kinder-Gerät: Spielerkarten (Ausrüstung und Stand) in der Rangliste und in der Lobby
create or replace function public.hub_quiz_kind_stand(p_quiz uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  q public.quizze;
  meine public.quiz_antworten;
  liste jsonb;
  total int;
  rang int;
  erkl jsonb;
begin
  select q2.* into q from public.quizze q2
    join public.klassen_schueler ks on ks.klasse_id = q2.klasse_id
    where q2.id = p_quiz and ks.schueler_id = ich;
  if not found then raise exception 'quiz_unbekannt'; end if;
  perform public.hub_quiz_zeit_pruefen(p_quiz);
  select * into q from public.quizze x where x.id = p_quiz;

  select * into meine from public.quiz_antworten a where a.quiz_id = p_quiz and a.nr = q.nr and a.schueler_id = ich;
  liste := public.hub_quiz_rangliste(p_quiz);
  select coalesce(sum(a.punkte), 0)::int into total from public.quiz_antworten a where a.quiz_id = p_quiz and a.schueler_id = ich;
  select 1 + count(*) into rang from jsonb_array_elements(liste) e where (e ->> 'punkte')::int > total;
  if q.status = 'auswertung' and q.erklaerung_offen then
    select f.erklaerung into erkl from public.quiz_fragen f where f.quiz_id = p_quiz and f.nr = q.nr;
  end if;

  return jsonb_build_object(
    'status', q.status, 'nr', q.nr, 'anzahl', q.anzahl, 'sekunden', q.sekunden, 'thema', q.thema_name,
    'dabei', exists (select 1 from public.quiz_teilnehmer t where t.quiz_id = p_quiz and t.schueler_id = ich),
    'rest', case when q.status = 'frage' then least(q.sekunden, greatest(0, extract(epoch from (q.frage_start + make_interval(secs => q.sekunden) - now())))) end,
    'startIn', case when q.status = 'frage' then greatest(0, extract(epoch from (q.frage_start - now()))) end,
    'frage', case when q.status in ('frage', 'auswertung') then public.hub_quiz_frage_json(p_quiz, q.nr, q.status = 'auswertung') end,
    'meineAntwort', case when meine.schueler_id is not null then meine.antwort end,
    'beantwortet', meine.schueler_id is not null,
    'richtig', case when q.status = 'auswertung' and meine.schueler_id is not null then meine.richtig end,
    'punkteDiese', case when q.status = 'auswertung' then coalesce(meine.punkte, 0) end,
    'punkte', total,
    'rang', rang,
    'teilnehmerZahl', jsonb_array_length(liste),
    -- Die Besten sind während des ganzen Quiz sichtbar (nicht in der Lobby)
    'beste', case when q.status <> 'lobby' then (select coalesce(jsonb_agg(jsonb_build_object('name', b.e ->> 'name', 'punkte', (b.e ->> 'punkte')::int, 'ausruestung', b.e -> 'ausruestung', 'stand', b.e -> 'stand')), '[]'::jsonb) from (select e from jsonb_array_elements(liste) e limit 5) b) end,
    'belohnung', jsonb_build_array(q.coins_platz1, q.coins_platz2, q.coins_platz3),
    -- Wer ist schon dabei? (nur in der Lobby: Name, Ausrüstung und Stand für die Spielerkarten)
    'lobbyKinder', case when q.status = 'lobby' then (select coalesce(jsonb_agg(jsonb_build_object('name', k.e ->> 'name', 'ausruestung', k.e -> 'ausruestung', 'stand', k.e -> 'stand')), '[]'::jsonb) from jsonb_array_elements(liste) k(e)) end,
    'erklaerung', erkl,
    'erklaerungKarte', q.erklaerung_karte,
    'podest', case when q.status = 'ende' then public.hub_intern_quiz_podest(p_quiz) end,
    'coinsErhalten', case when q.status = 'ende' then coalesce((select w.coins from public.hub_intern_quiz_wertung(p_quiz) w where w.schueler_id = ich), 0) end
  );
end;
$$;
