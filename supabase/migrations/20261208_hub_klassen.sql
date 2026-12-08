-- Neuer Lehrer-Hub: Klassen einer Lehrperson, mit Klassen-Code für die Anmeldung der Kinder.
-- (Bereits in Supabase eingespielt am 8.12.2026. Diese Datei ist die Kopie fürs Repo.)

-- Erzeugt einen freien Klassen-Code mit 6 Zeichen, ohne verwechselbare Zeichen (0/O, 1/I/L)
create or replace function public.hub_neuer_klassencode()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  zeichen constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  neuer_code text;
begin
  loop
    neuer_code := '';
    for i in 1..6 loop
      neuer_code := neuer_code || substr(zeichen, 1 + floor(random() * length(zeichen))::int, 1);
    end loop;
    exit when not exists (select 1 from public.klassen k where k.code = neuer_code);
  end loop;
  return neuer_code;
end;
$$;

create table public.klassen (
  id uuid primary key default gen_random_uuid(),
  lehrperson_id uuid not null default auth.uid() references public.lehrpersonen(id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 20),
  code text not null unique default public.hub_neuer_klassencode(),
  erstellt_am timestamptz not null default now()
);

-- Eine Lehrperson soll nicht zwei Klassen mit gleichem Namen haben
create unique index klassen_name_pro_lehrperson on public.klassen (lehrperson_id, lower(name));

alter table public.klassen enable row level security;

create policy "klassen_lesen" on public.klassen
  for select to authenticated using (lehrperson_id = (select auth.uid()));
create policy "klassen_erstellen" on public.klassen
  for insert to authenticated with check (lehrperson_id = (select auth.uid()));
create policy "klassen_aendern" on public.klassen
  for update to authenticated using (lehrperson_id = (select auth.uid())) with check (lehrperson_id = (select auth.uid()));
create policy "klassen_loeschen" on public.klassen
  for delete to authenticated using (lehrperson_id = (select auth.uid()));

-- Nur der Name darf selbst gesetzt werden. Lehrperson und Code setzt die Datenbank.
revoke all on public.klassen from anon, authenticated;
grant select, delete on public.klassen to authenticated;
grant insert (name) on public.klassen to authenticated;
grant update (name) on public.klassen to authenticated;

revoke execute on function public.hub_neuer_klassencode() from public, anon;
grant execute on function public.hub_neuer_klassencode() to authenticated;
