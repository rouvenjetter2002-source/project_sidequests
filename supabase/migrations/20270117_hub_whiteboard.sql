-- Whiteboard im Lehrer-Hub: Blätter pro Klasse zum Zeichnen am Beamer (zum Beispiel Fehler besprechen).
-- Nur die Lehrperson der Klasse sieht, ändert und löscht ihre Blätter. Die Kinder sehen nichts davon.

create table public.klassen_whiteboards (
  id uuid primary key default gen_random_uuid(),
  klasse_id uuid not null references public.klassen(id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  hintergrund text not null default 'leer' check (hintergrund in ('leer', 'karo', 'koordinaten', 'zahlenstrahl')),
  -- Striche und Texte als Liste (so wie das Whiteboard sie zeichnet)
  inhalt jsonb not null default '[]'::jsonb check (jsonb_typeof(inhalt) = 'array' and octet_length(inhalt::text) <= 4000000),
  erstellt_am timestamptz not null default now(),
  geaendert_am timestamptz not null default now()
);

create index klassen_whiteboards_klasse on public.klassen_whiteboards (klasse_id, geaendert_am desc);

create or replace function public.klassen_whiteboards_zeit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.geaendert_am := now();
  return new;
end;
$$;

create trigger klassen_whiteboards_zeit
  before update on public.klassen_whiteboards
  for each row execute function public.klassen_whiteboards_zeit();

alter table public.klassen_whiteboards enable row level security;

create policy "whiteboard_lesen" on public.klassen_whiteboards
  for select to authenticated using (
    exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
  );
create policy "whiteboard_erstellen" on public.klassen_whiteboards
  for insert to authenticated with check (
    exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
  );
create policy "whiteboard_aendern" on public.klassen_whiteboards
  for update to authenticated
  using (exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid())))
  with check (exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid())));
create policy "whiteboard_loeschen" on public.klassen_whiteboards
  for delete to authenticated using (
    exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
  );

revoke all on public.klassen_whiteboards from anon, authenticated;
grant select, delete on public.klassen_whiteboards to authenticated;
grant insert (klasse_id, name, hintergrund, inhalt) on public.klassen_whiteboards to authenticated;
grant update (name, hintergrund, inhalt) on public.klassen_whiteboards to authenticated;
