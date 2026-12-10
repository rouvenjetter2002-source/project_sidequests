-- Sterne live: Sobald ein Kind einen Stern bekommt, setzt die Datenbank für jede seiner Klassen ein Signal «Sterne geändert».
-- Das Signal wird live verschickt (Supabase Realtime). Ranglisten und Fortschritt laden sich dann sofort neu.
-- Es enthält keine Namen und keine Zahlen. Lesen dürfen es nur die Kinder der Klasse und ihre Lehrperson.

create table public.klassen_signal (
  klasse_id uuid primary key references public.klassen(id) on delete cascade,
  geaendert timestamptz not null default now()
);

alter table public.klassen_signal enable row level security;

create policy "signal_lesen" on public.klassen_signal
  for select to authenticated using (
    exists (select 1 from public.klassen_schueler ks where ks.klasse_id = klassen_signal.klasse_id and ks.schueler_id = (select auth.uid()))
    or exists (select 1 from public.klassen k where k.id = klassen_signal.klasse_id and k.lehrperson_id = (select auth.uid()))
  );

revoke all on public.klassen_signal from anon, authenticated;
grant select on public.klassen_signal to authenticated;

-- Wird nach jeder Änderung der Sterne aufgerufen (nur wenn sich die Zahl der Sterne wirklich ändert)
create function public.hub_intern_sterne_signal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or new.sterne is distinct from old.sterne then
    insert into public.klassen_signal (klasse_id, geaendert)
      select ks.klasse_id, now() from public.klassen_schueler ks where ks.schueler_id = new.schueler_id
    on conflict (klasse_id) do update set geaendert = excluded.geaendert;
  end if;
  return null;
end;
$$;

revoke execute on function public.hub_intern_sterne_signal() from public, anon, authenticated;

create trigger sterne_signal
  after insert or update on public.themen_stand
  for each row execute function public.hub_intern_sterne_signal();

-- Live verschicken
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'klassen_signal') then
    alter publication supabase_realtime add table public.klassen_signal;
  end if;
  raise warning 'STERNE-LIVE: Signal live eingeschaltet: %',
    exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'klassen_signal');
end $$;
