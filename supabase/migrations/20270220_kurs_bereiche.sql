-- Besondere Bereiche in einem eigenen Kurs (zum Beispiel «soundcheck»).
-- Eine Zeile = dieser Kurs hat den Bereich. Sehen kann das nur die Lehrperson, der der Kurs gehört.
-- Ein- und ausschalten geht nur über eine Migration: In der Oberfläche gibt es dafür nichts, und schreiben darf niemand.

create table public.kurs_bereiche (
  kurs_id uuid not null references public.kurse(id) on delete cascade,
  bereich text not null check (bereich in ('soundcheck')),
  primary key (kurs_id, bereich)
);

alter table public.kurs_bereiche enable row level security;

create policy "kurs_bereiche_lesen" on public.kurs_bereiche
  for select to authenticated using (
    exists (select 1 from public.kurse k where k.id = kurs_id and k.lehrperson_id = (select auth.uid()))
  );

revoke all on public.kurs_bereiche from anon, authenticated;
grant select on public.kurs_bereiche to authenticated;

-- Soundcheck im Kurs «Musik» der Lehrperson, die daneben auch «PU» oder «Lebenskunde» als eigenen Kurs hat.
-- Passt das nicht auf genau einen Kurs, wird nichts eingeschaltet (der Lauf meldet es).
do $$
declare
  treffer uuid[];
begin
  select array_agg(m.id) into treffer
  from public.kurse m
  where m.grundkurs is null
    and lower(m.name) = 'musik'
    and exists (
      select 1 from public.kurse a
      where a.lehrperson_id = m.lehrperson_id and a.grundkurs is null
        and (lower(a.name) in ('pu', 'projektunterricht') or lower(a.name) like 'lebenskunde%')
    );
  if coalesce(cardinality(treffer), 0) = 1 then
    insert into public.kurs_bereiche (kurs_id, bereich) values (treffer[1], 'soundcheck');
    raise warning 'Soundcheck: in genau einem Kurs eingeschaltet.';
  else
    raise warning 'Soundcheck: nicht eingeschaltet, passende Kurse: %', coalesce(cardinality(treffer), 0);
  end if;
end $$;
