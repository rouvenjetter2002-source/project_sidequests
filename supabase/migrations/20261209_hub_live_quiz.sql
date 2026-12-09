-- Neuer Lehrer-Hub, Schritt 8: Live-Quiz.
-- Die Lehrperson startet ein Quiz für eine Klasse und ein eigenes Thema. Die Kinder der Klasse machen mit.
-- Die Seiten fragen alle 1.5 Sekunden den Stand ab. Die Lösungen und die Punkte rechnet nur die Datenbank:
-- Ein Kind bekommt die richtige Antwort erst, wenn die Frage vorbei ist.
-- Aufgabenarten: auswahl, stimmt, mehrfach. Punkte: falsch 0, richtig 500 bis 1000 (je schneller, desto mehr).

create table public.quizze (
  id uuid primary key default gen_random_uuid(),
  lehrperson_id uuid not null default auth.uid() references public.lehrpersonen(id) on delete cascade,
  klasse_id uuid not null references public.klassen(id) on delete cascade,
  thema_name text not null,
  -- lobby: Kinder treten bei; frage: Kinder antworten; auswertung: richtige Antwort sichtbar; ende: fertig
  status text not null default 'lobby' check (status in ('lobby', 'frage', 'auswertung', 'ende')),
  nr int not null default -1,
  anzahl int not null check (anzahl between 1 and 30),
  sekunden int not null check (sekunden between 5 and 120),
  frage_start timestamptz,
  erstellt_am timestamptz not null default now()
);
create index quizze_klasse on public.quizze (klasse_id);
create index quizze_lehrperson on public.quizze (lehrperson_id);

-- Eine Kopie der Fragen, damit spätere Änderungen an den Aufgaben ein laufendes Quiz nicht stören
create table public.quiz_fragen (
  quiz_id uuid not null references public.quizze(id) on delete cascade,
  nr int not null check (nr >= 0),
  art text not null check (art in ('auswahl', 'stimmt', 'mehrfach')),
  frage text not null,
  inhalt jsonb not null,
  bild jsonb,
  primary key (quiz_id, nr)
);

create table public.quiz_teilnehmer (
  quiz_id uuid not null references public.quizze(id) on delete cascade,
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  primary key (quiz_id, schueler_id)
);

create table public.quiz_antworten (
  quiz_id uuid not null references public.quizze(id) on delete cascade,
  nr int not null,
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  antwort jsonb not null,
  richtig boolean not null,
  punkte int not null check (punkte between 0 and 1000),
  sekunden numeric not null,
  primary key (quiz_id, nr, schueler_id)
);

-- Kein direkter Zugriff: alles läuft über die Funktionen unten
alter table public.quizze enable row level security;
alter table public.quiz_fragen enable row level security;
alter table public.quiz_teilnehmer enable row level security;
alter table public.quiz_antworten enable row level security;
revoke all on public.quizze, public.quiz_fragen, public.quiz_teilnehmer, public.quiz_antworten from anon, authenticated;

-- ---------- Hilfen (nur intern) ----------

-- Stimmt die Antwort? auswahl/stimmt: Nummer; mehrfach: Liste von Nummern (alle richtigen, nicht mehr)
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
  if p_art = 'auswahl' then
    return jsonb_typeof(p_antwort) = 'number' and (p_antwort #>> '{}')::numeric = (p_inhalt ->> 'richtig')::numeric;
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

-- Die Frage für die Anzeige. «mit_loesung»: auch die richtigen Antworten (als Liste von Nummern) mitgeben.
create or replace function public.hub_quiz_frage_json(p_quiz uuid, p_nr int, mit_loesung boolean)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'frage', f.frage,
    'art', f.art,
    'antworten', case when f.art = 'stimmt' then '["Stimmt", "Stimmt nicht"]'::jsonb else f.inhalt -> 'antworten' end,
    'anzahlRichtig', case when f.art = 'mehrfach' and (f.inhalt ->> 'verraten')::boolean then jsonb_array_length(f.inhalt -> 'richtig') end,
    'bild', f.bild
  ) || case when mit_loesung then jsonb_build_object(
    'richtig', case f.art
      when 'auswahl' then jsonb_build_array(f.inhalt -> 'richtig')
      when 'stimmt' then jsonb_build_array(case when (f.inhalt ->> 'stimmt')::boolean then 0 else 1 end)
      else f.inhalt -> 'richtig' end
  ) else '{}'::jsonb end
  from public.quiz_fragen f where f.quiz_id = p_quiz and f.nr = p_nr;
$$;

-- Zeit abgelaufen oder alle haben geantwortet: Frage beenden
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
      now() >= q.frage_start + make_interval(secs => q.sekunden)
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

-- Rangliste: Teilnehmer mit Punkten, beste zuerst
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
        'punkte', coalesce((select sum(a.punkte) from public.quiz_antworten a where a.quiz_id = p_quiz and a.schueler_id = s.id), 0)::int,
        'beantwortet', exists (select 1 from public.quiz_antworten a join public.quizze q on q.id = a.quiz_id where a.quiz_id = p_quiz and a.nr = q.nr and a.schueler_id = s.id)
      ) as eintrag
    from public.quiz_teilnehmer t join public.schueler s on s.id = t.schueler_id
    where t.quiz_id = p_quiz
  ) z;
$$;

-- ---------- Lehrperson ----------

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

  insert into public.quiz_fragen (quiz_id, nr, art, frage, inhalt, bild)
  select neu, (row_number() over (order by z.zufall) - 1)::int, z.art, z.frage, z.inhalt, z.bild
  from (
    select a.art, a.frage, a.inhalt, a.bild, random() as zufall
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

-- Weiter: Lobby → erste Frage → Auswertung → nächste Frage … → Ende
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
    update public.quizze set status = 'frage', nr = 0, frage_start = now() where id = p_quiz;
  elsif q.status = 'frage' then
    update public.quizze set status = 'auswertung' where id = p_quiz;
  elsif q.status = 'auswertung' then
    if q.nr + 1 >= q.anzahl then
      update public.quizze set status = 'ende' where id = p_quiz;
    else
      update public.quizze set status = 'frage', nr = q.nr + 1, frage_start = now() where id = p_quiz;
    end if;
  end if;
end;
$$;

create or replace function public.hub_quiz_beenden(p_quiz uuid)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.quizze set status = 'ende' where id = p_quiz and lehrperson_id = (select auth.uid());
$$;

-- Stand für die Lehrperson (die richtige Antwort erst in der Auswertung)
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
begin
  select * into q from public.quizze x where x.id = p_quiz and x.lehrperson_id = auth.uid();
  if not found then raise exception 'quiz_unbekannt'; end if;
  perform public.hub_quiz_zeit_pruefen(p_quiz);
  select * into q from public.quizze x where x.id = p_quiz;

  if q.status in ('frage', 'auswertung') then
    frage := public.hub_quiz_frage_json(p_quiz, q.nr, q.status = 'auswertung');
  end if;
  if q.status = 'auswertung' then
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
    'teilnehmer', public.hub_quiz_rangliste(p_quiz)
  );
end;
$$;

-- ---------- Kinder ----------

-- Läuft für meine Klasse gerade ein Quiz? (null = nein)
create or replace function public.hub_quiz_aktiv()
returns jsonb
language sql
volatile
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', q.id, 'thema', q.thema_name, 'status', q.status)
  from public.quizze q
  join public.klassen_schueler ks on ks.klasse_id = q.klasse_id
  where ks.schueler_id = (select auth.uid()) and q.status <> 'ende' and q.erstellt_am > now() - interval '6 hours'
  order by q.erstellt_am desc limit 1;
$$;

create or replace function public.hub_quiz_beitreten(p_quiz uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if not exists (
    select 1 from public.quizze q join public.klassen_schueler ks on ks.klasse_id = q.klasse_id
    where q.id = p_quiz and ks.schueler_id = ich and q.status <> 'ende'
  ) then
    raise exception 'quiz_unbekannt';
  end if;
  insert into public.quiz_teilnehmer (quiz_id, schueler_id) values (p_quiz, ich) on conflict do nothing;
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
    'beste', case when q.status in ('auswertung', 'ende') then (select coalesce(jsonb_agg(jsonb_build_object('name', b.e ->> 'name', 'punkte', (b.e ->> 'punkte')::int)), '[]'::jsonb) from (select e from jsonb_array_elements(liste) e limit 5) b) end
  );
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

revoke execute on function public.hub_quiz_korrekt(text, jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public.hub_quiz_frage_json(uuid, int, boolean) from public, anon, authenticated;
revoke execute on function public.hub_quiz_zeit_pruefen(uuid) from public, anon, authenticated;
revoke execute on function public.hub_quiz_rangliste(uuid) from public, anon, authenticated;
revoke execute on function public.hub_quiz_starten(uuid, uuid, int, int) from public, anon;
revoke execute on function public.hub_quiz_weiter(uuid) from public, anon;
revoke execute on function public.hub_quiz_beenden(uuid) from public, anon;
revoke execute on function public.hub_quiz_lehrer_stand(uuid) from public, anon;
revoke execute on function public.hub_quiz_aktiv() from public, anon;
revoke execute on function public.hub_quiz_beitreten(uuid) from public, anon;
revoke execute on function public.hub_quiz_kind_stand(uuid) from public, anon;
revoke execute on function public.hub_quiz_antworten(uuid, jsonb) from public, anon;
grant execute on function public.hub_quiz_starten(uuid, uuid, int, int) to authenticated;
grant execute on function public.hub_quiz_weiter(uuid) to authenticated;
grant execute on function public.hub_quiz_beenden(uuid) to authenticated;
grant execute on function public.hub_quiz_lehrer_stand(uuid) to authenticated;
grant execute on function public.hub_quiz_aktiv() to authenticated;
grant execute on function public.hub_quiz_beitreten(uuid) to authenticated;
grant execute on function public.hub_quiz_kind_stand(uuid) to authenticated;
grant execute on function public.hub_quiz_antworten(uuid, jsonb) to authenticated;
