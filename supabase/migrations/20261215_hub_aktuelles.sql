-- «Aktuelles» einer Klasse: kurze Mitteilungen und Termine (zum Beispiel Prüfungen) der Lehrperson.
-- Die Lehrperson der Klasse schreibt, ändert und löscht. Die Kinder der Klasse lesen nur, über hub_kind_aktuelles().

create table public.klassen_aktuelles (
  id uuid primary key default gen_random_uuid(),
  klasse_id uuid not null references public.klassen(id) on delete cascade,
  art text not null check (art in ('mitteilung', 'termin')),
  text text not null check (text = btrim(text) and char_length(text) between 1 and 200),
  -- Nur bei Terminen: der Tag
  datum date,
  -- Nur bei Terminen: Fach mit seiner Farbe (frei lassen = ohne Fach)
  fach_name text check (fach_name is null or (fach_name = btrim(fach_name) and char_length(fach_name) between 1 and 30)),
  fach_farbe text check (fach_farbe is null or fach_farbe in ('mathe', 'deutsch', 'englisch', 'franzoesisch', 'tuerkis', 'rosa', 'gold', 'rot', 'indigo', 'oliv')),
  erstellt_am timestamptz not null default now(),
  check ((art = 'termin') = (datum is not null)),
  check (art = 'termin' or (fach_name is null and fach_farbe is null)),
  check ((fach_name is null) = (fach_farbe is null))
);

create index klassen_aktuelles_klasse on public.klassen_aktuelles (klasse_id, erstellt_am desc);

alter table public.klassen_aktuelles enable row level security;

create policy "aktuelles_lesen" on public.klassen_aktuelles
  for select to authenticated using (
    exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
  );
create policy "aktuelles_erstellen" on public.klassen_aktuelles
  for insert to authenticated with check (
    exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
  );
create policy "aktuelles_aendern" on public.klassen_aktuelles
  for update to authenticated
  using (exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid())))
  with check (exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid())));
create policy "aktuelles_loeschen" on public.klassen_aktuelles
  for delete to authenticated using (
    exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
  );

revoke all on public.klassen_aktuelles from anon, authenticated;
grant select, delete on public.klassen_aktuelles to authenticated;
grant insert (klasse_id, art, text, datum, fach_name, fach_farbe) on public.klassen_aktuelles to authenticated;
grant update (text, datum, fach_name, fach_farbe) on public.klassen_aktuelles to authenticated;

-- Für die Kinder: Termine ab heute (nach Datum) und die 5 neuesten Mitteilungen aus allen ihren Klassen
create or replace function public.hub_kind_aktuelles()
returns table (id uuid, klasse text, art text, text text, datum date, fach_name text, fach_farbe text, erstellt_am timestamptz)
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
  select x.id, k.name, x.art, x.text, x.datum, x.fach_name, x.fach_farbe, x.erstellt_am
  from (select * from termine union all select * from mitteilungen) x
  join public.klassen k on k.id = x.klasse_id
  order by (x.art = 'termin') desc, x.datum, x.erstellt_am desc;
$$;

revoke execute on function public.hub_kind_aktuelles() from public, anon;
grant execute on function public.hub_kind_aktuelles() to authenticated;
