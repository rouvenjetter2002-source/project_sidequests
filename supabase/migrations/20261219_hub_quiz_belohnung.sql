-- Live-Quiz: Coins für die ersten drei Plätze, Podest am Ende, Erklärung zu einer Frage für alle freischalten.
-- * Die Lehrperson stellt die Coins pro Platz ein (0 bis 100, Vorschlag 20 / 10 / 5), solange das Quiz in der Lobby ist.
-- * Am Ende (Status «ende», egal wie das Quiz zu Ende geht) schreibt die Datenbank die Coins einmal gut.
--   Bei Punktegleichstand bekommen alle Kinder den Platz mit den Coins dieses Platzes. Wer 0 Punkte hat, bekommt nichts.
-- * Eine Frage kann eine Erklärung mitbringen. In der Auswertung kann die Lehrperson sie für alle Kinder zeigen.

alter table public.quizze
  add column coins_platz1 int not null default 20 check (coins_platz1 between 0 and 100),
  add column coins_platz2 int not null default 10 check (coins_platz2 between 0 and 100),
  add column coins_platz3 int not null default 5 check (coins_platz3 between 0 and 100),
  add column belohnt boolean not null default false,
  add column erklaerung_offen boolean not null default false;

alter table public.quiz_fragen add column erklaerung jsonb check (erklaerung is null or (jsonb_typeof(erklaerung) = 'object' and char_length(erklaerung::text) <= 40000));

-- Im Kontoauszug gibt es einen neuen Grund
alter table public.coins_buchungen drop constraint coins_buchungen_grund_check;
alter table public.coins_buchungen add constraint coins_buchungen_grund_check
  check (grund in ('aufgaben', 'hinweis', 'kauf', 'duell', 'lehrperson', 'quiz'));

-- ---------- Intern: Wertung (Platz und Coins pro Kind) ----------
create function public.hub_intern_quiz_wertung(p_quiz uuid)
returns table (schueler_id uuid, name text, punkte int, platz int, coins int)
language sql
stable
security definer
set search_path = ''
as $$
  with e as (
    select s.id, s.vorname || ' ' || s.initial || '.' as name,
      coalesce((select sum(a.punkte) from public.quiz_antworten a where a.quiz_id = p_quiz and a.schueler_id = s.id), 0)::int as punkte
    from public.quiz_teilnehmer t join public.schueler s on s.id = t.schueler_id
    where t.quiz_id = p_quiz
  ), r as (
    select e.id, e.name, e.punkte, (1 + (select count(*) from e e2 where e2.punkte > e.punkte))::int as platz from e
  )
  select r.id, r.name, r.punkte, r.platz,
    case when r.punkte > 0 then
      case r.platz when 1 then q.coins_platz1 when 2 then q.coins_platz2 when 3 then q.coins_platz3 else 0 end
    else 0 end
  from r cross join public.quizze q
  where q.id = p_quiz
  order by r.platz, r.name;
$$;

-- Die ersten drei Plätze als Liste für die Anzeige
create function public.hub_intern_quiz_podest(p_quiz uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('platz', w.platz, 'name', w.name, 'punkte', w.punkte, 'coins', w.coins) order by w.platz, w.name), '[]'::jsonb)
  from public.hub_intern_quiz_wertung(p_quiz) w
  where w.platz <= 3 and w.punkte > 0;
$$;

-- Coins gutschreiben, sobald ein Quiz zu Ende ist (nur einmal)
create function public.hub_intern_quiz_belohnen()
returns trigger
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  z record;
begin
  if new.status = 'ende' and old.status <> 'ende' and not new.belohnt then
    for z in select * from public.hub_intern_quiz_wertung(new.id) w where w.coins > 0 loop
      perform public.hub_intern_coins_buchen(z.schueler_id, z.coins, 'quiz', 'Live-Quiz: Platz ' || z.platz);
    end loop;
    new.belohnt := true;
  end if;
  return new;
end;
$$;

create trigger quiz_belohnen before update of status on public.quizze
  for each row execute function public.hub_intern_quiz_belohnen();

-- ---------- Lehrperson: Einstellungen ----------

-- Coins für Platz 1, 2 und 3 (nur in der Lobby)
create function public.hub_quiz_belohnung_setzen(p_quiz uuid, p_platz1 int, p_platz2 int, p_platz3 int)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if p_platz1 is null or p_platz2 is null or p_platz3 is null
     or least(p_platz1, p_platz2, p_platz3) < 0 or greatest(p_platz1, p_platz2, p_platz3) > 100 then
    raise exception 'ungueltige_angaben';
  end if;
  update public.quizze set coins_platz1 = p_platz1, coins_platz2 = p_platz2, coins_platz3 = p_platz3
    where id = p_quiz and lehrperson_id = auth.uid() and status = 'lobby';
  if not found then raise exception 'quiz_unbekannt'; end if;
end;
$$;

-- Erklärungen zu den Fragen (Liste in der Reihenfolge der Fragen; null = keine Erklärung), nur in der Lobby
create function public.hub_quiz_erklaerungen_setzen(p_quiz uuid, p_liste jsonb)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  i int := 0;
  e jsonb;
begin
  if jsonb_typeof(p_liste) <> 'array' or jsonb_array_length(p_liste) > 30 then
    raise exception 'ungueltige_angaben';
  end if;
  if not exists (select 1 from public.quizze q where q.id = p_quiz and q.lehrperson_id = auth.uid() and q.status = 'lobby') then
    raise exception 'quiz_unbekannt';
  end if;
  for e in select * from jsonb_array_elements(p_liste) loop
    if jsonb_typeof(e) = 'object' then
      if char_length(e::text) > 40000 then raise exception 'ungueltige_angaben'; end if;
      update public.quiz_fragen set erklaerung = e where quiz_id = p_quiz and nr = i;
    end if;
    i := i + 1;
  end loop;
end;
$$;

-- Erklärung der aktuellen Frage für alle zeigen oder wieder verstecken (nur in der Auswertung)
create function public.hub_quiz_erklaerung_zeigen(p_quiz uuid, p_zeigen boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  update public.quizze set erklaerung_offen = coalesce(p_zeigen, false)
    where id = p_quiz and lehrperson_id = auth.uid() and status = 'auswertung';
  if not found then raise exception 'quiz_unbekannt'; end if;
end;
$$;

-- ---------- Weiter: die Erklärung schliesst sich bei jedem Schritt ----------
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
    update public.quizze set status = 'frage', nr = 0, frage_start = now(), erklaerung_offen = false where id = p_quiz;
  elsif q.status = 'frage' then
    update public.quizze set status = 'auswertung', erklaerung_offen = false where id = p_quiz;
  elsif q.status = 'auswertung' then
    if q.nr + 1 >= q.anzahl then
      update public.quizze set status = 'ende', erklaerung_offen = false where id = p_quiz;
    else
      update public.quizze set status = 'frage', nr = q.nr + 1, frage_start = now(), erklaerung_offen = false where id = p_quiz;
    end if;
  end if;
end;
$$;

-- ---------- Stand für die Lehrperson (neu: Belohnung, Erklärung, Podest) ----------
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
    'podest', case when q.status = 'ende' then public.hub_intern_quiz_podest(p_quiz) end
  );
end;
$$;

-- ---------- Stand für die Kinder (neu: Rangliste immer, Belohnung, Erklärung, Podest) ----------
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
    'rest', case when q.status = 'frage' then greatest(0, extract(epoch from (q.frage_start + make_interval(secs => q.sekunden) - now()))) end,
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
    'podest', case when q.status = 'ende' then public.hub_intern_quiz_podest(p_quiz) end,
    'coinsErhalten', case when q.status = 'ende' then coalesce((select w.coins from public.hub_intern_quiz_wertung(p_quiz) w where w.schueler_id = ich), 0) end
  );
end;
$$;

revoke execute on function public.hub_intern_quiz_wertung(uuid) from public, anon, authenticated;
revoke execute on function public.hub_intern_quiz_podest(uuid) from public, anon, authenticated;
revoke execute on function public.hub_intern_quiz_belohnen() from public, anon, authenticated;
revoke execute on function public.hub_quiz_belohnung_setzen(uuid, int, int, int) from public, anon;
revoke execute on function public.hub_quiz_erklaerungen_setzen(uuid, jsonb) from public, anon;
revoke execute on function public.hub_quiz_erklaerung_zeigen(uuid, boolean) from public, anon;
grant execute on function public.hub_quiz_belohnung_setzen(uuid, int, int, int) to authenticated;
grant execute on function public.hub_quiz_erklaerungen_setzen(uuid, jsonb) to authenticated;
grant execute on function public.hub_quiz_erklaerung_zeigen(uuid, boolean) to authenticated;
