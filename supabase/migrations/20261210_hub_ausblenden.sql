-- Themen und einzelne Aufgaben pro Klasse ausblenden (für die Kinder ganz unsichtbar).
-- «objekt» ist bei eigenen Kursen die Kennung aus der Datenbank, bei Grundkursen die Kennung aus dem Programm.

create table public.klassen_ausgeblendet (
  klasse_id uuid not null references public.klassen (id) on delete cascade,
  art text not null check (art in ('thema', 'aufgabe')),
  objekt text not null check (char_length(objekt) between 1 and 100),
  primary key (klasse_id, art, objekt)
);

alter table public.klassen_ausgeblendet enable row level security;

create policy "ausgeblendet_lesen" on public.klassen_ausgeblendet
  for select to authenticated using (
    exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
  );
create policy "ausgeblendet_einfuegen" on public.klassen_ausgeblendet
  for insert to authenticated with check (
    exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
  );
create policy "ausgeblendet_loeschen" on public.klassen_ausgeblendet
  for delete to authenticated using (
    exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
  );

revoke all on public.klassen_ausgeblendet from anon, authenticated;
grant select, delete on public.klassen_ausgeblendet to authenticated;
grant insert (klasse_id, art, objekt) on public.klassen_ausgeblendet to authenticated;

-- Für das Kind: was ist in allen seinen Klassen ausgeblendet? (Ist es in einer Klasse sichtbar, bleibt es sichtbar.)
create or replace function public.hub_kind_ausgeblendet()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with meine as (
    select ks.klasse_id from public.klassen_schueler ks where ks.schueler_id = (select auth.uid())
  )
  select coalesce(jsonb_agg(jsonb_build_object('art', x.art, 'objekt', x.objekt)), '[]'::jsonb)
  from (
    select a.art, a.objekt
    from public.klassen_ausgeblendet a
    where a.klasse_id in (select klasse_id from meine)
    group by a.art, a.objekt
    having count(*) = (select count(*) from meine)
  ) x;
$$;

revoke execute on function public.hub_kind_ausgeblendet() from public, anon;
grant execute on function public.hub_kind_ausgeblendet() to authenticated;
