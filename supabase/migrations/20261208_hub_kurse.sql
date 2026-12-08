-- Neuer Lehrer-Hub: eigene Kurse der Lehrperson und welche Kurse eine Klasse sieht.
-- Die 4 Grundkurse (mathe, deutsch, englisch, franzoesisch) stehen fest im Programm, nicht in einer Tabelle.

create table public.kurse (
  id uuid primary key default gen_random_uuid(),
  lehrperson_id uuid not null default auth.uid() references public.lehrpersonen(id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 30),
  farbe text not null check (farbe in ('tuerkis', 'rosa', 'gold', 'rot', 'indigo', 'oliv')),
  erstellt_am timestamptz not null default now()
);

-- Keine zwei eigenen Kurse mit gleichem Namen
create unique index kurse_name_pro_lehrperson on public.kurse (lehrperson_id, lower(name));

alter table public.kurse enable row level security;

create policy "kurse_lesen" on public.kurse
  for select to authenticated using (lehrperson_id = (select auth.uid()));
create policy "kurse_erstellen" on public.kurse
  for insert to authenticated with check (lehrperson_id = (select auth.uid()));
create policy "kurse_aendern" on public.kurse
  for update to authenticated using (lehrperson_id = (select auth.uid())) with check (lehrperson_id = (select auth.uid()));
create policy "kurse_loeschen" on public.kurse
  for delete to authenticated using (lehrperson_id = (select auth.uid()));

revoke all on public.kurse from anon, authenticated;
grant select, delete on public.kurse to authenticated;
grant insert (name, farbe) on public.kurse to authenticated;
grant update (name, farbe) on public.kurse to authenticated;

-- Welche Kurse eine Klasse sieht: eine Zeile = Kurs eingeschaltet.
-- Entweder ein Grundkurs (Text) oder ein eigener Kurs (kurs_id), nie beides.
create table public.klassen_kurse (
  id uuid primary key default gen_random_uuid(),
  klasse_id uuid not null references public.klassen(id) on delete cascade,
  grundkurs text check (grundkurs in ('mathe', 'deutsch', 'englisch', 'franzoesisch')),
  kurs_id uuid references public.kurse(id) on delete cascade,
  check (num_nonnulls(grundkurs, kurs_id) = 1)
);

create unique index klassen_kurse_grundkurs on public.klassen_kurse (klasse_id, grundkurs) where grundkurs is not null;
create unique index klassen_kurse_eigen on public.klassen_kurse (klasse_id, kurs_id) where kurs_id is not null;
create index klassen_kurse_kurs on public.klassen_kurse (kurs_id);

alter table public.klassen_kurse enable row level security;

-- Nur eigene Klassen, und nur eigene Kurse
create policy "klassen_kurse_lesen" on public.klassen_kurse
  for select to authenticated using (
    exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
  );
create policy "klassen_kurse_einschalten" on public.klassen_kurse
  for insert to authenticated with check (
    exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
    and (kurs_id is null or exists (select 1 from public.kurse ku where ku.id = kurs_id and ku.lehrperson_id = (select auth.uid())))
  );
create policy "klassen_kurse_ausschalten" on public.klassen_kurse
  for delete to authenticated using (
    exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
  );

revoke all on public.klassen_kurse from anon, authenticated;
grant select, delete on public.klassen_kurse to authenticated;
grant insert (klasse_id, grundkurs, kurs_id) on public.klassen_kurse to authenticated;

-- Neue Klassen: die 4 Grundkurse sind eingeschaltet
create or replace function public.hub_grundkurse_einschalten()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.klassen_kurse (klasse_id, grundkurs)
  select new.id, g from unnest(array['mathe', 'deutsch', 'englisch', 'franzoesisch']) as g;
  return new;
end;
$$;

revoke execute on function public.hub_grundkurse_einschalten() from public, anon, authenticated;

create trigger hub_grundkurse_einschalten
  after insert on public.klassen
  for each row execute function public.hub_grundkurse_einschalten();

-- Bestehende Klassen bekommen ebenfalls die 4 Grundkurse
insert into public.klassen_kurse (klasse_id, grundkurs)
select k.id, g
from public.klassen k
cross join unnest(array['mathe', 'deutsch', 'englisch', 'franzoesisch']) as g;
