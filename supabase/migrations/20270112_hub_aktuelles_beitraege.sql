-- «Aktuelles» als Beiträge: Mitteilung, Prüfung (mit Übungsthemen), Umfrage, Termin; planen, anheften,
-- Empfänger, Lesebestätigung. Diese Datei darf mehrmals laufen.

alter table public.klassen_aktuelles add column if not exists sichtbar_ab date;
alter table public.klassen_aktuelles add column if not exists sichtbar_bis date;
alter table public.klassen_aktuelles add column if not exists angeheftet boolean not null default false;
alter table public.klassen_aktuelles add column if not exists bestaetigen boolean not null default false;
-- leer (null) = die ganze Klasse
alter table public.klassen_aktuelles add column if not exists empfaenger uuid[] check (empfaenger is null or cardinality(empfaenger) between 1 and 200);
-- Prüfung: [{"fach": "...", "thema": "...", "name": "..."}]
alter table public.klassen_aktuelles add column if not exists themen jsonb
  check (themen is null or (jsonb_typeof(themen) = 'array' and jsonb_array_length(themen) <= 12 and pg_column_size(themen) <= 4000));
-- Umfrage: die Antworten zur Auswahl
alter table public.klassen_aktuelles add column if not exists optionen text[]
  check (optionen is null or (cardinality(optionen) between 2 and 5 and char_length(array_to_string(optionen, '')) <= 400));

alter table public.klassen_aktuelles drop constraint if exists klassen_aktuelles_art_check;
alter table public.klassen_aktuelles add constraint klassen_aktuelles_art_check check (art in ('mitteilung', 'termin', 'pruefung', 'umfrage'));
alter table public.klassen_aktuelles drop constraint if exists klassen_aktuelles_check;
alter table public.klassen_aktuelles add constraint klassen_aktuelles_check check ((art in ('termin', 'pruefung')) = (datum is not null));
alter table public.klassen_aktuelles drop constraint if exists klassen_aktuelles_check1;
alter table public.klassen_aktuelles add constraint klassen_aktuelles_check1 check (art in ('termin', 'pruefung') or (fach_name is null and fach_farbe is null));

grant insert (klasse_id, art, text, datum, fach_name, fach_farbe, sichtbar_ab, sichtbar_bis, angeheftet, bestaetigen, empfaenger, themen, optionen)
  on public.klassen_aktuelles to authenticated;
grant update (text, datum, fach_name, fach_farbe, sichtbar_ab, sichtbar_bis, angeheftet, bestaetigen, empfaenger, themen, optionen)
  on public.klassen_aktuelles to authenticated;

-- Was die Schüler geantwortet haben
create table if not exists public.aktuelles_antworten (
  eintrag_id uuid not null references public.klassen_aktuelles(id) on delete cascade,
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  bestaetigt_am timestamptz,
  wahl int,
  primary key (eintrag_id, schueler_id)
);
alter table public.aktuelles_antworten enable row level security;
revoke all on public.aktuelles_antworten from anon, authenticated;
grant select on public.aktuelles_antworten to authenticated;
drop policy if exists "antworten_lesen" on public.aktuelles_antworten;
create policy "antworten_lesen" on public.aktuelles_antworten
  for select to authenticated using (
    exists (select 1 from public.klassen_aktuelles a join public.klassen k on k.id = a.klasse_id
            where a.id = eintrag_id and k.lehrperson_id = (select auth.uid()))
  );

-- Was ein Schüler gerade sehen darf (intern)
create or replace function public.hub_intern_beitraege(p_kind uuid)
returns setof public.klassen_aktuelles
language sql
stable
security definer
set search_path = ''
as $$
  select a.* from public.klassen_aktuelles a
  join public.klassen_schueler ks on ks.klasse_id = a.klasse_id and ks.schueler_id = p_kind
  where (a.empfaenger is null or p_kind = any (a.empfaenger))
    and (a.sichtbar_ab is null or a.sichtbar_ab <= (now() at time zone 'Europe/Zurich')::date)
    and (a.sichtbar_bis is null or a.sichtbar_bis >= (now() at time zone 'Europe/Zurich')::date)
    and (a.datum is null or a.datum >= (now() at time zone 'Europe/Zurich')::date)
$$;
revoke execute on function public.hub_intern_beitraege(uuid) from public, anon, authenticated;

create or replace function public.hub_kind_beitraege()
returns table (
  id uuid, klasse text, art text, text text, datum date, fach_name text, fach_farbe text, erstellt_am timestamptz,
  gesehen boolean, angeheftet boolean, bestaetigen boolean, bestaetigt boolean, optionen text[], wahl int, themen jsonb
)
language sql
stable
security definer
set search_path = ''
as $$
  with alle as (select * from public.hub_intern_beitraege((select auth.uid()))),
  wahl as (
    (select * from alle a where a.art in ('termin', 'pruefung') order by a.angeheftet desc, a.datum limit 20)
    union all
    (select * from alle a where a.art in ('mitteilung', 'umfrage') order by a.angeheftet desc, coalesce(a.sichtbar_ab::timestamptz, a.erstellt_am) desc limit 8)
  )
  select x.id, k.name, x.art, x.text, x.datum, x.fach_name, x.fach_farbe, x.erstellt_am,
    exists (select 1 from public.kind_aktuelles_gesehen g where g.schueler_id = (select auth.uid()) and g.eintrag_id = x.id),
    x.angeheftet, x.bestaetigen,
    r.bestaetigt_am is not null, x.optionen, r.wahl,
    -- zu jedem Übungsthema der eigene Stand: erreichte Sterne und höchstes Level
    (select jsonb_agg(t.e || jsonb_build_object(
        'sterne', coalesce((select s.sterne from public.themen_stand s where s.schueler_id = (select auth.uid()) and s.thema = t.e ->> 'thema'), 0),
        'max', coalesce((select max(a.stufe) from public.aufgaben a where a.thema_id::text = t.e ->> 'thema'), 7)
      ) order by t.n)
      from jsonb_array_elements(x.themen) with ordinality as t(e, n))
  from wahl x
  join public.klassen k on k.id = x.klasse_id
  left join public.aktuelles_antworten r on r.eintrag_id = x.id and r.schueler_id = (select auth.uid())
  order by x.angeheftet desc, (x.datum is null), x.datum, x.erstellt_am desc;
$$;
revoke execute on function public.hub_kind_beitraege() from public, anon;
grant execute on function public.hub_kind_beitraege() to authenticated;

-- Die bisherige Funktion zeigt nur noch, was der Schüler auch sehen darf (Empfänger, Zeitraum)
create or replace function public.hub_kind_aktuelles()
returns table (id uuid, klasse text, art text, text text, datum date, fach_name text, fach_farbe text, erstellt_am timestamptz, gesehen boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select b.id, b.klasse, b.art, b.text, b.datum, b.fach_name, b.fach_farbe, b.erstellt_am, b.gesehen
  from public.hub_kind_beitraege() b
  where b.art in ('termin', 'mitteilung');
$$;

-- Bestätigen («gelesen») oder bei einer Umfrage wählen
create or replace function public.hub_kind_antworten(p_eintrag uuid, p_wahl int default null)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  e public.klassen_aktuelles;
begin
  select * into e from public.hub_intern_beitraege((select auth.uid())) b where b.id = p_eintrag;
  if not found then
    raise exception 'beitrag_unbekannt';
  end if;
  if e.art = 'umfrage' then
    if p_wahl is null or p_wahl < 0 or p_wahl >= cardinality(e.optionen) then
      raise exception 'wahl_ungueltig';
    end if;
  elsif not e.bestaetigen then
    raise exception 'keine_bestaetigung';
  end if;
  insert into public.aktuelles_antworten as r (eintrag_id, schueler_id, bestaetigt_am, wahl)
  values (p_eintrag, (select auth.uid()), now(), case when e.art = 'umfrage' then p_wahl end)
  on conflict (eintrag_id, schueler_id) do update set bestaetigt_am = now(), wahl = excluded.wahl;
end;
$$;
revoke execute on function public.hub_kind_antworten(uuid, int) from public, anon;
grant execute on function public.hub_kind_antworten(uuid, int) to authenticated;
