-- Aktivität: wer gerade online ist und was die Kinder zuletzt gemacht haben.
-- 1. schueler.online_am: Die Kinderseite meldet sich jede Minute (kind_da).
-- 2. lektion_ereignisse: Check-In, Grundlage fertig und Lernkontrolle werden automatisch
--    mitgeschrieben, sobald sich lektion_laeufe entsprechend ändert.
-- 3. hub_aktivitaet: ein gemeinsamer Verlauf (Solo, Lektionen, Duelle, Coins) für eine Klasse
--    oder ein Kind. hub_aktivitaet_uebersicht: pro Kind online, letzte Tätigkeit, Zahlen von heute.

alter table public.schueler add column online_am timestamptz;

create or replace function public.kind_da()
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  update public.schueler set online_am = now() where id = (select auth.uid());
end;
$$;

-- Lektionen: was passiert ist (nur für den Verlauf)
create table public.lektion_ereignisse (
  id bigint generated always as identity primary key,
  schueler_id uuid not null references public.schueler (id) on delete cascade,
  lektion text not null,
  niveau text not null,
  art text not null check (art in ('checkin', 'checkin_uebersprungen', 'grundlage', 'kontrolle')),
  lernziel text,
  richtig int,
  gesamt int,
  zeit timestamptz not null default now()
);
create index lektion_ereignisse_kind on public.lektion_ereignisse (schueler_id, zeit desc);
alter table public.lektion_ereignisse enable row level security;
revoke all on public.lektion_ereignisse from anon, authenticated;

create or replace function public.lektion_ereignisse_schreiben()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  alt_checkin text := case when tg_op = 'UPDATE' then old.checkin else 'offen' end;
  alt_grundlagen jsonb := case when tg_op = 'UPDATE' then old.grundlagen else '{}'::jsonb end;
  alt_kontrolle jsonb := case when tg_op = 'UPDATE' then old.kontrolle_zahlen else '{}'::jsonb end;
  k text;
  v jsonb;
  r int;
  g int;
begin
  -- Check-In abgeschlossen oder übersprungen
  if new.checkin <> alt_checkin and new.checkin = 'fertig' then
    select coalesce(sum((e.value ->> 'richtig')::int), 0), coalesce(sum((e.value ->> 'gesamt')::int), 0)
      into r, g from jsonb_each(new.checkin_ergebnis) e;
    insert into public.lektion_ereignisse (schueler_id, lektion, niveau, art, richtig, gesamt)
      values (new.schueler_id, new.lektion, new.niveau, 'checkin', r, g);
  elsif new.checkin <> alt_checkin and new.checkin = 'uebersprungen' then
    insert into public.lektion_ereignisse (schueler_id, lektion, niveau, art)
      values (new.schueler_id, new.lektion, new.niveau, 'checkin_uebersprungen');
  end if;

  -- Grundlagen, die gerade fertig geworden sind
  for k, v in select * from jsonb_each(new.grundlagen) loop
    if (v ->> 'fertig')::boolean is true and (alt_grundlagen -> k ->> 'fertig')::boolean is not true then
      insert into public.lektion_ereignisse (schueler_id, lektion, niveau, art, lernziel)
        values (new.schueler_id, new.lektion, new.niveau, 'grundlage', k);
    end if;
  end loop;

  -- Lernkontrolle mit neuen Zahlen
  if new.kontrolle_zahlen <> '{}'::jsonb and new.kontrolle_zahlen is distinct from alt_kontrolle then
    select coalesce(sum((e.value ->> 'richtig')::int), 0), coalesce(sum((e.value ->> 'gesamt')::int), 0)
      into r, g from jsonb_each(new.kontrolle_zahlen) e;
    insert into public.lektion_ereignisse (schueler_id, lektion, niveau, art, richtig, gesamt)
      values (new.schueler_id, new.lektion, new.niveau, 'kontrolle', r, g);
  end if;
  return null;
end;
$$;
revoke execute on function public.lektion_ereignisse_schreiben() from public, anon, authenticated;

create trigger lektion_ereignisse_schreiben
  after insert or update on public.lektion_laeufe
  for each row execute function public.lektion_ereignisse_schreiben();

-- Alles, was die Kinder einer Klasse gemacht haben (nur intern, ohne Prüfung der Lehrperson)
create or replace function public.aktivitaet_von(p_klasse uuid)
returns table (
  schueler_id uuid, zeit timestamptz, art text, thema text, lektion text, lernziel text,
  richtig int, gesamt int, stern boolean, gegner text, ausgang text, betrag int, grund text, bemerkung text
)
language sql
stable
security definer
set search_path = ''
as $$
  with kinder as (select ks.schueler_id from public.klassen_schueler ks where ks.klasse_id = p_klasse),
  namen as (select s.id, s.vorname || ' ' || s.initial || '.' as name from public.schueler s)
  -- Solo-Runden
  select r.schueler_id, r.erstellt_am, 'solo'::text, r.thema, null::text, null::text, r.richtig, r.gesamt, r.stern, null::text, null::text, null::int, null::text, null::text
    from public.runden r where r.schueler_id in (select k.schueler_id from kinder k)
  union all
  -- Lektionen
  select e.schueler_id, e.zeit, e.art, null, e.lektion, e.lernziel, e.richtig, e.gesamt, null, null, null, null, null, null
    from public.lektion_ereignisse e where e.schueler_id in (select k.schueler_id from kinder k)
  union all
  -- Live-Duelle, je eine Zeile pro beteiligtes Kind
  select x.kind, l.beendet, 'duell', l.thema, null, null, x.meine, x.andere, null, n.name,
         case when l.ausgang = 'gleich' then 'gleich' when l.ausgang = x.rolle then 'gewonnen' else 'verloren' end,
         case when l.ausgang = x.rolle then l.coins else null end, null, null
    from public.live_duelle l
    cross join lateral (values
      (l.herausforderer_id, l.gegner_id, 'herausforderer', l.punkte_h, l.punkte_g),
      (l.gegner_id, l.herausforderer_id, 'gegner', l.punkte_g, l.punkte_h)
    ) as x(kind, anderes, rolle, meine, andere)
    left join namen n on n.id = x.anderes
    where l.status = 'fertig' and l.beendet is not null and x.kind in (select k.schueler_id from kinder k)
  union all
  -- Coins (Duell-Coins stehen schon beim Duell)
  select b.schueler_id, b.zeit, 'coins', null, null, null, null, null, null, null, null, b.betrag, b.grund, b.bemerkung
    from public.coins_buchungen b
    where b.grund in ('aufgaben', 'kauf', 'lehrperson', 'hinweis') and b.schueler_id in (select k.schueler_id from kinder k)
$$;
revoke execute on function public.aktivitaet_von(uuid) from public, anon, authenticated;

-- Verlauf einer Klasse oder eines Kindes, neueste zuerst
create or replace function public.hub_aktivitaet(p_klasse uuid, p_schueler uuid default null, p_anzahl int default 200)
returns table (
  schueler_id uuid, zeit timestamptz, art text, thema text, lektion text, lernziel text,
  richtig int, gesamt int, stern boolean, gegner text, ausgang text, betrag int, grund text, bemerkung text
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
    select a.* from public.aktivitaet_von(p_klasse) a
    where p_schueler is null or a.schueler_id = p_schueler
    order by a.zeit desc
    limit least(greatest(coalesce(p_anzahl, 200), 1), 500);
end;
$$;

-- Pro Kind: online, letzte Tätigkeit und was heute (Zeit in der Schweiz) passiert ist
create or replace function public.hub_aktivitaet_uebersicht(p_klasse uuid)
returns table (
  schueler_id uuid, online_am timestamptz, zuletzt_aktiv timestamptz,
  heute_runden int, heute_duelle int, heute_coins int,
  zeit timestamptz, art text, thema text, lektion text, lernziel text,
  richtig int, gesamt int, stern boolean, gegner text, ausgang text, betrag int, grund text, bemerkung text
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
    with a as (select * from public.aktivitaet_von(p_klasse)),
    heute as (
      select a.schueler_id,
             count(*) filter (where a.art = 'solo')::int as runden,
             count(*) filter (where a.art = 'duell')::int as duelle,
             coalesce(sum(a.betrag) filter (where a.art = 'coins' and a.betrag > 0 and a.grund <> 'kauf'), 0)::int
               + coalesce(sum(a.betrag) filter (where a.art = 'duell' and a.betrag > 0), 0)::int as coins
      from a
      where (a.zeit at time zone 'Europe/Zurich')::date = (now() at time zone 'Europe/Zurich')::date
      group by a.schueler_id
    ),
    letzte as (
      select distinct on (a.schueler_id) a.* from a
      -- Kleine Hinweis-Abzüge sind keine eigene Tätigkeit
      where not (a.art = 'coins' and a.grund = 'hinweis')
      order by a.schueler_id, a.zeit desc
    )
    select s.id, s.online_am, s.zuletzt_aktiv,
           coalesce(h.runden, 0), coalesce(h.duelle, 0), coalesce(h.coins, 0),
           l.zeit, l.art, l.thema, l.lektion, l.lernziel, l.richtig, l.gesamt, l.stern, l.gegner, l.ausgang, l.betrag, l.grund, l.bemerkung
    from public.klassen_schueler ks
    join public.schueler s on s.id = ks.schueler_id
    left join heute h on h.schueler_id = s.id
    left join letzte l on l.schueler_id = s.id
    where ks.klasse_id = p_klasse;
end;
$$;

revoke execute on function public.kind_da() from public, anon;
revoke execute on function public.hub_aktivitaet(uuid, uuid, int) from public, anon;
revoke execute on function public.hub_aktivitaet_uebersicht(uuid) from public, anon;
grant execute on function public.kind_da() to authenticated;
grant execute on function public.hub_aktivitaet(uuid, uuid, int) to authenticated;
grant execute on function public.hub_aktivitaet_uebersicht(uuid) to authenticated;
