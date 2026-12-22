-- Flamme mit Wochenziel (ersetzt die Serie «Tage in Folge»).
-- * Ein Tag zählt ab 10 richtig gelösten Aufgaben, das Wochenziel sind 3 solche Tage (Montag bis Sonntag, egal welche).
-- * Jede geschaffte Woche lässt die Flamme um 1 wachsen. Grössen: ab 1 klein, ab 3 gross, ab 6 blau, ab 10 violett.
-- * Verpasste Woche: eine Grösse zurück (nie ganz auf null, ausser bei der kleinen Flamme).
-- * Ferien (mindestens 3 freie Tage von Montag bis Freitag): Die Woche zählt nicht, die Flamme bleibt.

-- ---------- Ferien, einmal pro Lehrperson ----------
create table public.ferien (
  id uuid primary key default gen_random_uuid(),
  lehrperson_id uuid not null default auth.uid() references public.lehrpersonen(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  von date not null,
  bis date not null,
  constraint ferien_zeitraum check (bis >= von and bis - von <= 100)
);
create index ferien_lehrperson on public.ferien (lehrperson_id, von);
alter table public.ferien enable row level security;
revoke all on public.ferien from anon, authenticated;
grant select, delete on public.ferien to authenticated;
grant insert (name, von, bis) on public.ferien to authenticated;
create policy "ferien_lesen" on public.ferien for select to authenticated using (lehrperson_id = (select auth.uid()));
create policy "ferien_eintragen" on public.ferien for insert to authenticated with check (lehrperson_id = (select auth.uid()));
create policy "ferien_loeschen" on public.ferien for delete to authenticated using (lehrperson_id = (select auth.uid()));

-- ---------- Richtig gelöste Aufgaben pro Kind und Tag (nur die Datenbank schreibt) ----------
create table public.kind_tage (
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  tag date not null,
  richtig int not null default 0 check (richtig >= 0),
  zuletzt timestamptz not null default now(),
  primary key (schueler_id, tag)
);
alter table public.kind_tage enable row level security;
revoke all on public.kind_tage from anon, authenticated;

-- Bisherige Übungstage zählen als geschaffte Tage, damit niemand seine Flamme verliert
do $$
declare
  z record;
begin
  for z in
    select st.schueler_id as kind, t.wert
    from public.kind_spielstand st
    cross join lateral jsonb_array_elements_text(
      case when jsonb_typeof(st.lernstand -> 'uebungstage') = 'array' then st.lernstand -> 'uebungstage' else '[]'::jsonb end
    ) as t(wert)
    where t.wert ~ '^\d{4}-\d{2}-\d{2}$'
  loop
    begin
      insert into public.kind_tage (schueler_id, tag, richtig)
      select z.kind, z.wert::date, 10
      where z.wert::date between current_date - 400 and current_date + 1
      on conflict do nothing;
    exception when datetime_field_overflow or invalid_datetime_format then
      null; -- ungültiges Datum überspringen
    end;
  end loop;
end $$;

-- ---------- Flamme berechnen ----------
create function public.hub_intern_flamme(p_kind uuid, p_heute date default (now() at time zone 'Europe/Zurich')::date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  diese date := date_trunc('week', p_heute)::date;
  montag date;
  lehrer uuid;
  wochen int := 0;
  geschafft int;
  frei boolean := false;
begin
  select s.lehrperson_id into lehrer from public.schueler s where s.id = p_kind;
  select date_trunc('week', min(t.tag))::date into montag from public.kind_tage t where t.schueler_id = p_kind;
  montag := least(coalesce(montag, diese), diese);
  while montag <= diese loop
    select count(*) into geschafft from public.kind_tage t
      where t.schueler_id = p_kind and t.tag between montag and montag + 6 and t.richtig >= 10;
    select count(*) >= 3 into frei from generate_series(0, 4) d(i)
      where exists (select 1 from public.ferien f where f.lehrperson_id = lehrer and montag + d.i between f.von and f.bis);
    if geschafft >= 3 then
      wochen := wochen + 1;
    elsif montag < diese and not frei then
      wochen := case when wochen >= 10 then 6 when wochen >= 6 then 3 when wochen >= 3 then 1 else 0 end;
    end if;
    montag := montag + 7;
  end loop;
  return jsonb_build_object(
    'wochen', wochen,
    'pause', frei,
    'montag', diese,
    'tage', (select jsonb_agg(coalesce(t.richtig, 0) order by d.i)
             from generate_series(0, 6) d(i)
             left join public.kind_tage t on t.schueler_id = p_kind and t.tag = diese + d.i)
  );
end;
$$;
revoke execute on function public.hub_intern_flamme(uuid, date) from public, anon, authenticated;

-- ---------- Eine Aufgabe richtig gelöst (höchstens eine pro Sekunde zählt) ----------
create function public.hub_aufgabe_geloest()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
begin
  insert into public.kind_tage as t (schueler_id, tag, richtig)
  values (ich, (now() at time zone 'Europe/Zurich')::date, 1)
  on conflict (schueler_id, tag) do update set richtig = t.richtig + 1, zuletzt = now()
    where t.zuletzt <= now() - interval '1 second';
  return public.hub_intern_flamme(ich);
end;
$$;
revoke execute on function public.hub_aufgabe_geloest() from public, anon;
grant execute on function public.hub_aufgabe_geloest() to authenticated;

-- ---------- Der Spielstand liefert die Flamme mit ----------
drop function public.hub_kind_spielstand();
create function public.hub_kind_spielstand()
returns table (coins int, besitz text[], ausruestung jsonb, lernstand jsonb, erklaerung_pflicht text, erklaerung_faktor numeric, handy_modus text, flamme jsonb)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  stand public.kind_spielstand;
begin
  stand := public.hub_intern_spielstand(ich);
  return query
    select stand.coins, stand.besitz, stand.ausruestung, stand.lernstand,
      coalesce(k.erklaerung_pflicht, 'erstesMal'), coalesce(k.erklaerung_faktor, 1), coalesce(k.handy_modus, 'hinweis'),
      public.hub_intern_flamme(ich)
    from (select 1) x
    left join lateral (
      select kl.erklaerung_pflicht, kl.erklaerung_faktor, kl.handy_modus
      from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id
      where ks.schueler_id = ich order by kl.erstellt_am limit 1
    ) k on true;
end;
$$;
revoke execute on function public.hub_kind_spielstand() from public, anon;
grant execute on function public.hub_kind_spielstand() to authenticated;

-- ---------- Ranglisten: «serie» sind jetzt die Wochen der Flamme ----------
create or replace function public.hub_kind_rangliste(p_zeitraum text)
returns table (id uuid, vorname text, initial text, ausruestung jsonb, stand jsonb, sterne int, ich boolean, klasse_name text, coins int, serie int)
language sql
stable
security definer
set search_path = ''
as $$
  with meine as (
    select kl.id, kl.name
    from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id
    where ks.schueler_id = (select auth.uid())
    order by kl.erstellt_am limit 1
  )
  select s.id, s.vorname, s.initial,
    coalesce(st.ausruestung, '{}'::jsonb),
    coalesce((select jsonb_agg(jsonb_build_object('thema', t.thema, 'sterne', t.sterne)) from public.themen_stand t where t.schueler_id = s.id), '[]'::jsonb),
    case when p_zeitraum = 'letzte30'
      then (select count(*)::int from public.runden r where r.schueler_id = s.id and r.stern and r.erstellt_am > now() - interval '30 days')
      else coalesce((select sum(t.sterne + t.bonus)::int from public.themen_stand t where t.schueler_id = s.id), 0)
    end,
    (s.id = (select auth.uid())),
    (select m.name from meine m),
    coalesce(st.coins, 0),
    (public.hub_intern_flamme(s.id) ->> 'wochen')::int
  from meine m
  join public.klassen_schueler ks on ks.klasse_id = m.id
  join public.schueler s on s.id = ks.schueler_id
  left join public.kind_spielstand st on st.schueler_id = s.id;
$$;

revoke execute on function public.hub_kind_rangliste(text) from public, anon;
grant execute on function public.hub_kind_rangliste(text) to authenticated;

create or replace function public.hub_lehrer_rangliste(p_klasse uuid, p_zeitraum text)
returns table (id uuid, vorname text, initial text, ausruestung jsonb, stand jsonb, sterne int, coins int, serie int)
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
    select s.id, s.vorname, s.initial,
      coalesce(st.ausruestung, '{}'::jsonb),
      coalesce((select jsonb_agg(jsonb_build_object('thema', t.thema, 'sterne', t.sterne)) from public.themen_stand t where t.schueler_id = s.id), '[]'::jsonb),
      case when p_zeitraum = 'letzte30'
        then (select count(*)::int from public.runden r where r.schueler_id = s.id and r.stern and r.erstellt_am > now() - interval '30 days')
        else coalesce((select sum(t.sterne + t.bonus)::int from public.themen_stand t where t.schueler_id = s.id), 0)
      end,
      coalesce(st.coins, 0),
      (public.hub_intern_flamme(s.id) ->> 'wochen')::int
    from public.klassen_schueler ks
    join public.schueler s on s.id = ks.schueler_id
    left join public.kind_spielstand st on st.schueler_id = s.id
    where ks.klasse_id = p_klasse;
end;
$$;

revoke execute on function public.hub_lehrer_rangliste(uuid, text) from public, anon;
grant execute on function public.hub_lehrer_rangliste(uuid, text) to authenticated;
