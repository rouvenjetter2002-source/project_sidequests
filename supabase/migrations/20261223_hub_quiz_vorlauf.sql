-- Live-Quiz: Vor jeder Frage zählt die Tafel «3, 2, 1». Die Zeit der Frage beginnt erst danach, und vorher kann niemand antworten.
create or replace function public.hub_quiz_weiter(p_quiz uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  q public.quizze;
begin
  select * into q from public.quizze x where x.id = p_quiz and x.lehrperson_id = auth.uid() for update;
  if not found then raise exception 'quiz_unbekannt'; end if;
  perform public.hub_quiz_zeit_pruefen(p_quiz);
  select * into q from public.quizze x where x.id = p_quiz;
  if q.status = 'lobby' then
    update public.quizze set status = 'frage', nr = 0, frage_start = now() + interval '3 seconds', erklaerung_offen = false where id = p_quiz;
  elsif q.status = 'frage' then
    update public.quizze set status = 'auswertung', erklaerung_offen = false where id = p_quiz;
  elsif q.status = 'auswertung' then
    if q.nr + 1 >= q.anzahl then
      update public.quizze set status = 'ende', erklaerung_offen = false where id = p_quiz;
    else
      update public.quizze set status = 'frage', nr = q.nr + 1, frage_start = now() + interval '3 seconds', erklaerung_offen = false where id = p_quiz;
    end if;
  end if;
end;
$$;

create or replace function public.hub_quiz_antworten(p_quiz uuid, p_antwort jsonb)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  q public.quizze;
  f public.quiz_fragen;
  sek numeric;
  ok boolean;
  pkt int;
begin
  if not exists (select 1 from public.quiz_teilnehmer t where t.quiz_id = p_quiz and t.schueler_id = ich) then
    raise exception 'nicht_dabei';
  end if;
  perform public.hub_quiz_zeit_pruefen(p_quiz);
  select * into q from public.quizze x where x.id = p_quiz;
  if q.status <> 'frage' then raise exception 'frage_vorbei'; end if;
  if now() < q.frage_start then raise exception 'noch_nicht'; end if;
  sek := extract(epoch from (now() - q.frage_start));
  select * into f from public.quiz_fragen x where x.quiz_id = p_quiz and x.nr = q.nr;
  ok := public.hub_quiz_korrekt(f.art, f.inhalt, p_antwort);
  pkt := case when ok then 500 + round(500 * greatest(0, 1 - sek / q.sekunden))::int else 0 end;
  insert into public.quiz_antworten (quiz_id, nr, schueler_id, antwort, richtig, punkte, sekunden)
  values (p_quiz, q.nr, ich, p_antwort, coalesce(ok, false), pkt, sek)
  on conflict do nothing;
  perform public.hub_quiz_zeit_pruefen(p_quiz);
end;
$$;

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
    'rest', case when q.status = 'frage' then least(q.sekunden, greatest(0, extract(epoch from (q.frage_start + make_interval(secs => q.sekunden) - now())))) end,
    'startIn', case when q.status = 'frage' then greatest(0, extract(epoch from (q.frage_start - now()))) end,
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
    'beste', case when q.status <> 'lobby' then (select coalesce(jsonb_agg(jsonb_build_object('name', b.e ->> 'name', 'punkte', (b.e ->> 'punkte')::int)), '[]'::jsonb) from (select e from jsonb_array_elements(liste) e limit 5) b) end,
    'belohnung', jsonb_build_array(q.coins_platz1, q.coins_platz2, q.coins_platz3),
    'erklaerung', erkl,
    'erklaerungKarte', q.erklaerung_karte,
    'podest', case when q.status = 'ende' then public.hub_intern_quiz_podest(p_quiz) end,
    'coinsErhalten', case when q.status = 'ende' then coalesce((select w.coins from public.hub_intern_quiz_wertung(p_quiz) w where w.schueler_id = ich), 0) end
  );
end;
$$;
