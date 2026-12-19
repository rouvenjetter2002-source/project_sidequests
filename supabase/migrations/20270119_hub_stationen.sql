-- Lernstand pro Station für die Lehrperson: fertig, schwierig gewesen (Lösung gesehen), wie oft geübt.
alter table public.lektion_laeufe
  -- {"c1": {"fertig": true, "schwer": false, "ueben": 1}}
  add column stationen jsonb not null default '{}'::jsonb check (jsonb_typeof(stationen) = 'object');

drop function public.hub_lektion_speichern(text, text, text, jsonb, jsonb, int, boolean, jsonb, jsonb);
create or replace function public.hub_lektion_speichern(
  p_lektion text, p_niveau text, p_checkin text,
  p_checkin_ergebnis jsonb, p_kontrolle_ergebnis jsonb, p_prozent int, p_erledigt boolean,
  p_grundlagen jsonb default '{}'::jsonb, p_kontrolle_zahlen jsonb default '{}'::jsonb,
  p_stationen jsonb default '{}'::jsonb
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
  st jsonb := '{}'::jsonb;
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

  -- Stationen der Lektion: {"c1": {"fertig": true, "schwer": false, "ueben": 1}}, höchstens 60 Stück
  if jsonb_typeof(p_stationen) = 'object' then
    for k, v in select * from jsonb_each(p_stationen) limit 60 loop
      if k ~ '^[a-z0-9_-]{1,40}$' and jsonb_typeof(v) = 'object'
         and jsonb_typeof(v -> 'fertig') = 'boolean' and jsonb_typeof(v -> 'schwer') = 'boolean'
         and jsonb_typeof(v -> 'ueben') = 'number' and (v ->> 'ueben')::numeric between 0 and 50 then
        st := st || jsonb_build_object(k, jsonb_build_object('fertig', (v ->> 'fertig')::boolean, 'schwer', (v ->> 'schwer')::boolean, 'ueben', (v ->> 'ueben')::int));
      end if;
    end loop;
  end if;

  insert into public.lektion_laeufe (schueler_id, lektion, niveau, checkin, checkin_ergebnis, kontrolle_ergebnis, prozent, erledigt, grundlagen, kontrolle_zahlen, stationen, aktualisiert)
  values (ich, p_lektion, p_niveau, p_checkin, ci, ko, p_prozent, coalesce(p_erledigt, false), gr, kz, st, now())
  on conflict (schueler_id, lektion, niveau) do update
    set checkin = excluded.checkin, checkin_ergebnis = excluded.checkin_ergebnis,
        kontrolle_ergebnis = excluded.kontrolle_ergebnis, prozent = excluded.prozent,
        erledigt = excluded.erledigt, aktualisiert = now(),
        -- Ältere Seiten schicken die neuen Angaben nicht: dann bleibt der letzte Stand stehen
        grundlagen = case when excluded.grundlagen = '{}'::jsonb then public.lektion_laeufe.grundlagen else excluded.grundlagen end,
        kontrolle_zahlen = case when excluded.kontrolle_zahlen = '{}'::jsonb then public.lektion_laeufe.kontrolle_zahlen else excluded.kontrolle_zahlen end,
        stationen = case when excluded.stationen = '{}'::jsonb then public.lektion_laeufe.stationen else excluded.stationen end;

  update public.schueler set zuletzt_aktiv = now() where id = ich;
end;
$$;

drop function public.hub_lektionen_stand(uuid);
create or replace function public.hub_lektionen_stand(p_klasse uuid)
returns table (
  schueler_id uuid, lektion text, niveau text, checkin text,
  checkin_ergebnis jsonb, kontrolle_ergebnis jsonb, prozent int, erledigt boolean, aktualisiert timestamptz,
  grundlagen jsonb, kontrolle_zahlen jsonb, stationen jsonb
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
           l.grundlagen, l.kontrolle_zahlen, l.stationen
    from public.lektion_laeufe l
    join public.klassen_schueler ks on ks.schueler_id = l.schueler_id and ks.klasse_id = p_klasse;
end;
$$;

revoke execute on function public.hub_lektion_speichern(text, text, text, jsonb, jsonb, int, boolean, jsonb, jsonb, jsonb) from public, anon;
revoke execute on function public.hub_lektionen_stand(uuid) from public, anon;
grant execute on function public.hub_lektion_speichern(text, text, text, jsonb, jsonb, int, boolean, jsonb, jsonb, jsonb) to authenticated;
grant execute on function public.hub_lektionen_stand(uuid) to authenticated;
