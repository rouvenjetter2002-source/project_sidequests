-- Eigene Fachfarben als HEX-Code (zum Beispiel #F54927).
-- 1) Kurse und Termine dürfen neben den Farbnamen auch einen HEX-Code als Farbe haben.
alter table public.kurse drop constraint if exists kurse_farbe_check;
alter table public.kurse add constraint kurse_farbe_check
  check (farbe in ('tuerkis', 'rosa', 'gold', 'rot', 'indigo', 'oliv') or farbe ~ '^#[0-9A-F]{6}$');

alter table public.klassen_aktuelles drop constraint if exists klassen_aktuelles_fach_farbe_check;
alter table public.klassen_aktuelles add constraint klassen_aktuelles_fach_farbe_check
  check (fach_farbe is null or fach_farbe in ('mathe', 'deutsch', 'englisch', 'franzoesisch', 'tuerkis', 'rosa', 'gold', 'rot', 'indigo', 'oliv') or fach_farbe ~ '^#[0-9A-F]{6}$');

-- 2) Die Lehrperson stellt die Farbe der Grundkurse für alle ihre Klassen ein.
create table public.lehrer_fachfarben (
  lehrperson_id uuid not null references public.lehrpersonen(id) on delete cascade,
  fach_id text not null check (fach_id in ('mathe', 'deutsch', 'englisch', 'franzoesisch')),
  farbe text not null check (farbe ~ '^#[0-9A-F]{6}$'),
  primary key (lehrperson_id, fach_id)
);
alter table public.lehrer_fachfarben enable row level security;
create policy "fachfarben_eigene" on public.lehrer_fachfarben for all to authenticated
  using (lehrperson_id = (select auth.uid())) with check (lehrperson_id = (select auth.uid()));
grant select, insert, update, delete on public.lehrer_fachfarben to authenticated;

-- 3) Jedes Kind stellt seine eigene Farbe pro Fach ein (nur über die Funktionen unten, nicht direkt).
create table public.kind_fachfarben (
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  fach_id text not null check (fach_id in ('mathe', 'deutsch', 'englisch', 'franzoesisch') or fach_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  farbe text not null check (farbe ~ '^#[0-9A-F]{6}$'),
  primary key (schueler_id, fach_id)
);
alter table public.kind_fachfarben enable row level security;

-- Alle Farben, die für das angemeldete Kind gelten: zuerst seine eigenen, sonst die der Lehrperson (nur Grundkurse)
create or replace function public.hub_kind_fachfarben()
returns table (fach_id text, farbe text, eigen boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select k.fach_id, k.farbe, true
  from public.kind_fachfarben k
  where k.schueler_id = (select auth.uid())
  union all
  select l.fach_id, l.farbe, false
  from public.schueler s
  join public.lehrer_fachfarben l on l.lehrperson_id = s.lehrperson_id
  where s.id = (select auth.uid())
    and not exists (select 1 from public.kind_fachfarben k where k.schueler_id = s.id and k.fach_id = l.fach_id);
$$;

-- Eigene Farbe setzen; ohne Farbe (null) wird sie zurückgesetzt
create or replace function public.hub_kind_fachfarbe_setzen(p_fach text, p_farbe text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := (select auth.uid());
begin
  if not exists (select 1 from public.schueler where id = ich) then
    raise exception 'Nur Kinder können ihre Fachfarbe einstellen';
  end if;
  if p_farbe is null then
    delete from public.kind_fachfarben where schueler_id = ich and fach_id = p_fach;
  else
    insert into public.kind_fachfarben (schueler_id, fach_id, farbe) values (ich, p_fach, upper(p_farbe))
    on conflict (schueler_id, fach_id) do update set farbe = excluded.farbe;
  end if;
end;
$$;

revoke execute on function public.hub_kind_fachfarben() from public, anon;
revoke execute on function public.hub_kind_fachfarbe_setzen(text, text) from public, anon;
grant execute on function public.hub_kind_fachfarben() to authenticated;
grant execute on function public.hub_kind_fachfarbe_setzen(text, text) to authenticated;
