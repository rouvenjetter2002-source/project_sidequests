-- Aktuelles: Das Kind sieht bei neuen Einträgen ein «Neu». Die Datenbank merkt sich pro Kind, was es schon gesehen hat
-- (damit der Punkt auf jedem Gerät stimmt).
create table public.kind_aktuelles_gesehen (
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  eintrag_id uuid not null references public.klassen_aktuelles(id) on delete cascade,
  gesehen_am timestamptz not null default now(),
  primary key (schueler_id, eintrag_id)
);

alter table public.kind_aktuelles_gesehen enable row level security;
revoke all on public.kind_aktuelles_gesehen from anon, authenticated;

-- Wie bisher, mit der Angabe «gesehen» pro Eintrag
drop function public.hub_kind_aktuelles();

create function public.hub_kind_aktuelles()
returns table (id uuid, klasse text, art text, text text, datum date, fach_name text, fach_farbe text, erstellt_am timestamptz, gesehen boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with meine as (
    select ks.klasse_id from public.klassen_schueler ks where ks.schueler_id = (select auth.uid())
  ),
  termine as (
    select a.* from public.klassen_aktuelles a
    where a.klasse_id in (select klasse_id from meine)
      and a.art = 'termin'
      and a.datum >= (now() at time zone 'Europe/Zurich')::date
    order by a.datum, a.erstellt_am
    limit 20
  ),
  mitteilungen as (
    select a.* from public.klassen_aktuelles a
    where a.klasse_id in (select klasse_id from meine)
      and a.art = 'mitteilung'
    order by a.erstellt_am desc
    limit 5
  )
  select x.id, k.name, x.art, x.text, x.datum, x.fach_name, x.fach_farbe, x.erstellt_am,
    exists (select 1 from public.kind_aktuelles_gesehen g where g.schueler_id = (select auth.uid()) and g.eintrag_id = x.id)
  from (select * from termine union all select * from mitteilungen) x
  join public.klassen k on k.id = x.klasse_id
  order by (x.art = 'termin') desc, x.datum, x.erstellt_am desc;
$$;

revoke execute on function public.hub_kind_aktuelles() from public, anon;
grant execute on function public.hub_kind_aktuelles() to authenticated;

-- Das Kind hat diese Einträge gesehen (nur Einträge aus den eigenen Klassen zählen)
create function public.hub_kind_aktuelles_gesehen(p_ids uuid[])
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  insert into public.kind_aktuelles_gesehen (schueler_id, eintrag_id)
  select (select auth.uid()), a.id
  from public.klassen_aktuelles a
  join public.klassen_schueler ks on ks.klasse_id = a.klasse_id and ks.schueler_id = (select auth.uid())
  where a.id = any (p_ids)
  on conflict do nothing;
$$;

revoke execute on function public.hub_kind_aktuelles_gesehen(uuid[]) from public, anon;
grant execute on function public.hub_kind_aktuelles_gesehen(uuid[]) to authenticated;
