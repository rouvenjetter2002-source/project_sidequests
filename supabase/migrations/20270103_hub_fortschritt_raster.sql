-- Fortschritt als Raster für die Lehrperson.
-- 1. Lektionen speichern zusätzlich: Stand jeder Grundlage (pro Lernziel) und die Zahlen der Lernkontrolle.
-- 2. Neue Abfrage hub_solo_stand: pro Kind und Thema die Sterne und die letzte Solo-Runde.

alter table public.lektion_laeufe
  -- Grundlagen pro Lernziel: {"tv-terme-x": {"schritt": 2, "gesamt": 5, "fertig": false}}
  add column grundlagen jsonb not null default '{}'::jsonb check (jsonb_typeof(grundlagen) = 'object'),
  -- Lernkontrolle pro Lernziel: {"tv-terme-x": {"richtig": 2, "gesamt": 2}}
  add column kontrolle_zahlen jsonb not null default '{}'::jsonb check (jsonb_typeof(kontrolle_zahlen) = 'object');

-- Speichern: zwei neue Angaben (freiwillig, damit ältere Seiten noch speichern können)
drop function public.hub_lektion_speichern(text, text, text, jsonb, jsonb, int, boolean);
create or replace function public.hub_lektion_speichern(
  p_lektion text, p_niveau text, p_checkin text,
  p_checkin_ergebnis jsonb, p_kontrolle_ergebnis jsonb, p_prozent int, p_erledigt boolean,
  p_grundlagen jsonb default '{}'::jsonb, p_kontrolle_zahlen jsonb default '{}'::jsonb
)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  ci jsonb := '{}'::jsonb;
  ko jsonb := '{}'::jsonb;
  gr jsonb := '{}'::jsonb;
  kz jsonb := '{}'::jsonb;
  k text;
  v jsonb;
begin
  if ich is null or not exists (select 1 from public.schueler s where s.id = ich) then
    raise exception 'kein_kind';
  end if;
  if p_prozent is null or p_prozent < 0 or p_prozent > 100 then
    raise exception 'ungueltige_angaben';
  end if;

  -- Nur gültige Einträge übernehmen, höchstens 20 pro Teil
  if jsonb_typeof(p_checkin_ergebnis) = 'object' then
    for k, v in select * from jsonb_each(p_checkin_ergebnis) limit 20 loop
      if k ~ '^[a-z0-9_-]{1,60}$' and jsonb_typeof(v) = 'object'
         and jsonb_typeof(v -> 'richtig') = 'number' and jsonb_typeof(v -> 'gesamt') = 'number'
         and (v ->> 'richtig')::numeric between 0 and 50 and (v ->> 'gesamt')::numeric between 0 and 50 then
        ci := ci || jsonb_build_object(k, jsonb_build_object('richtig', (v ->> 'richtig')::int, 'gesamt', (v ->> 'gesamt')::int));
      end if;
    end loop;
  end if;
  if jsonb_typeof(p_kontrolle_ergebnis) = 'object' then
    for k, v in select * from jsonb_each(p_kontrolle_ergebnis) limit 20 loop
      if k ~ '^[a-z0-9_-]{1,60}$' and v in ('"gut"'::jsonb, '"fast"'::jsonb, '"noch"'::jsonb) then
        ko := ko || jsonb_build_object(k, v);
      end if;
    end loop;
  end if;
  if jsonb_typeof(p_kontrolle_zahlen) = 'object' then
    for k, v in select * from jsonb_each(p_kontrolle_zahlen) limit 20 loop
      if k ~ '^[a-z0-9_-]{1,60}$' and jsonb_typeof(v) = 'object'
         and jsonb_typeof(v -> 'richtig') = 'number' and jsonb_typeof(v -> 'gesamt') = 'number'
         and (v ->> 'richtig')::numeric between 0 and 50 and (v ->> 'gesamt')::numeric between 0 and 50 then
        kz := kz || jsonb_build_object(k, jsonb_build_object('richtig', (v ->> 'richtig')::int, 'gesamt', (v ->> 'gesamt')::int));
      end if;
    end loop;
  end if;
  if jsonb_typeof(p_grundlagen) = 'object' then
    for k, v in select * from jsonb_each(p_grundlagen) limit 20 loop
      if k ~ '^[a-z0-9_-]{1,60}$' and jsonb_typeof(v) = 'object'
         and jsonb_typeof(v -> 'schritt') = 'number' and jsonb_typeof(v -> 'gesamt') = 'number'
         and jsonb_typeof(v -> 'fertig') = 'boolean'
         and (v ->> 'schritt')::numeric between 0 and 100 and (v ->> 'gesamt')::numeric between 0 and 100 then
        gr := gr || jsonb_build_object(k, jsonb_build_object('schritt', (v ->> 'schritt')::int, 'gesamt', (v ->> 'gesamt')::int, 'fertig', (v ->> 'fertig')::boolean));
      end if;
    end loop;
  end if;

  insert into public.lektion_laeufe (schueler_id, lektion, niveau, checkin, checkin_ergebnis, kontrolle_ergebnis, prozent, erledigt, grundlagen, kontrolle_zahlen, aktualisiert)
  values (ich, p_lektion, p_niveau, p_checkin, ci, ko, p_prozent, coalesce(p_erledigt, false), gr, kz, now())
  on conflict (schueler_id, lektion, niveau) do update
    set checkin = excluded.checkin, checkin_ergebnis = excluded.checkin_ergebnis,
        kontrolle_ergebnis = excluded.kontrolle_ergebnis, prozent = excluded.prozent,
        erledigt = excluded.erledigt, aktualisiert = now(),
        -- Ältere Seiten schicken die neuen Angaben nicht: dann bleibt der letzte Stand stehen
        grundlagen = case when excluded.grundlagen = '{}'::jsonb then public.lektion_laeufe.grundlagen else excluded.grundlagen end,
        kontrolle_zahlen = case when excluded.kontrolle_zahlen = '{}'::jsonb then public.lektion_laeufe.kontrolle_zahlen else excluded.kontrolle_zahlen end;

  update public.schueler set zuletzt_aktiv = now() where id = ich;
end;
$$;

-- Lesen für die Lehrperson: mit den neuen Angaben
drop function public.hub_lektionen_stand(uuid);
create or replace function public.hub_lektionen_stand(p_klasse uuid)
returns table (
  schueler_id uuid, lektion text, niveau text, checkin text,
  checkin_ergebnis jsonb, kontrolle_ergebnis jsonb, prozent int, erledigt boolean, aktualisiert timestamptz,
  grundlagen jsonb, kontrolle_zahlen jsonb
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.klassen k where k.id = p_klasse and k.lehrperson_id = (select auth.uid())) then
    raise exception 'klasse_unbekannt';
  end if;
  return query
    select l.schueler_id, l.lektion, l.niveau, l.checkin, l.checkin_ergebnis, l.kontrolle_ergebnis, l.prozent, l.erledigt, l.aktualisiert,
           l.grundlagen, l.kontrolle_zahlen
    from public.lektion_laeufe l
    join public.klassen_schueler ks on ks.schueler_id = l.schueler_id and ks.klasse_id = p_klasse;
end;
$$;

-- Solo: pro Kind und Thema die Sterne und die letzte Runde (richtig, gesamt, ob es dabei einen Stern gab)
create or replace function public.hub_solo_stand(p_klasse uuid)
returns table (schueler_id uuid, thema text, sterne int, richtig int, gesamt int, stern boolean, zuletzt timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.klassen k where k.id = p_klasse and k.lehrperson_id = (select auth.uid())) then
    raise exception 'klasse_unbekannt';
  end if;
  return query
    select distinct on (r.schueler_id, r.thema)
           r.schueler_id, r.thema, coalesce(t.sterne, 0), r.richtig, r.gesamt, r.stern, r.erstellt_am
    from public.runden r
    join public.klassen_schueler ks on ks.schueler_id = r.schueler_id and ks.klasse_id = p_klasse
    left join public.themen_stand t on t.schueler_id = r.schueler_id and t.thema = r.thema
    -- Bei gleicher Zeit (nur im Test möglich) gilt die zuletzt eingefügte Runde
    order by r.schueler_id, r.thema, r.erstellt_am desc, r.ctid desc;
end;
$$;

revoke execute on function public.hub_lektion_speichern(text, text, text, jsonb, jsonb, int, boolean, jsonb, jsonb) from public, anon;
revoke execute on function public.hub_lektionen_stand(uuid) from public, anon;
revoke execute on function public.hub_solo_stand(uuid) from public, anon;
grant execute on function public.hub_lektion_speichern(text, text, text, jsonb, jsonb, int, boolean, jsonb, jsonb) to authenticated;
grant execute on function public.hub_lektionen_stand(uuid) to authenticated;
grant execute on function public.hub_solo_stand(uuid) to authenticated;
