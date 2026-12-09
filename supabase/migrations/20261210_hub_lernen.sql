-- Modus «Lernen»: wo ein Kind in einer Lektion steht (Check-In, Lektion, Lernkontrolle), pro Niveau.
-- Gespeichert wird nur die Zusammenfassung für die Lehrperson, nicht jede einzelne Antwort.
-- Kinder schreiben über hub_lektion_speichern, Lehrpersonen lesen über hub_lektionen_stand (nur ihre Klassen).

create table public.lektion_laeufe (
  schueler_id uuid not null references public.schueler (id) on delete cascade,
  lektion text not null check (lektion ~ '^[a-z0-9_-]{1,60}$'),
  niveau text not null check (niveau in ('leicht', 'mittel', 'schwer')),
  checkin text not null check (checkin in ('offen', 'uebersprungen', 'fertig')),
  -- Check-In pro Lernziel: {"tv-terme-x": {"richtig": 1, "gesamt": 2}}
  checkin_ergebnis jsonb not null default '{}'::jsonb check (jsonb_typeof(checkin_ergebnis) = 'object'),
  -- Lernkontrolle pro Lernziel: {"tv-terme-x": "gut"} (gut, fast oder noch)
  kontrolle_ergebnis jsonb not null default '{}'::jsonb check (jsonb_typeof(kontrolle_ergebnis) = 'object'),
  prozent int not null default 0 check (prozent between 0 and 100),
  erledigt boolean not null default false,
  aktualisiert timestamptz not null default now(),
  primary key (schueler_id, lektion, niveau)
);

alter table public.lektion_laeufe enable row level security;
revoke all on public.lektion_laeufe from anon, authenticated;

create or replace function public.hub_lektion_speichern(
  p_lektion text, p_niveau text, p_checkin text,
  p_checkin_ergebnis jsonb, p_kontrolle_ergebnis jsonb, p_prozent int, p_erledigt boolean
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

  insert into public.lektion_laeufe (schueler_id, lektion, niveau, checkin, checkin_ergebnis, kontrolle_ergebnis, prozent, erledigt, aktualisiert)
  values (ich, p_lektion, p_niveau, p_checkin, ci, ko, p_prozent, coalesce(p_erledigt, false), now())
  on conflict (schueler_id, lektion, niveau) do update
    set checkin = excluded.checkin, checkin_ergebnis = excluded.checkin_ergebnis,
        kontrolle_ergebnis = excluded.kontrolle_ergebnis, prozent = excluded.prozent,
        erledigt = excluded.erledigt, aktualisiert = now();

  update public.schueler set zuletzt_aktiv = now() where id = ich;
end;
$$;

create or replace function public.hub_lektionen_stand(p_klasse uuid)
returns table (
  schueler_id uuid, lektion text, niveau text, checkin text,
  checkin_ergebnis jsonb, kontrolle_ergebnis jsonb, prozent int, erledigt boolean, aktualisiert timestamptz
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
    select l.schueler_id, l.lektion, l.niveau, l.checkin, l.checkin_ergebnis, l.kontrolle_ergebnis, l.prozent, l.erledigt, l.aktualisiert
    from public.lektion_laeufe l
    join public.klassen_schueler ks on ks.schueler_id = l.schueler_id and ks.klasse_id = p_klasse;
end;
$$;

revoke execute on function public.hub_lektion_speichern(text, text, text, jsonb, jsonb, int, boolean) from public, anon;
revoke execute on function public.hub_lektionen_stand(uuid) from public, anon;
grant execute on function public.hub_lektion_speichern(text, text, text, jsonb, jsonb, int, boolean) to authenticated;
grant execute on function public.hub_lektionen_stand(uuid) to authenticated;
