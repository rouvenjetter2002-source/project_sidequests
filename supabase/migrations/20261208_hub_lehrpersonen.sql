-- Neuer Lehrer-Hub: Profile der Lehrpersonen. Passwörter liegen NICHT hier, sondern gehasht in auth.users.
-- (Bereits in Supabase eingespielt am 8.12.2026. Diese Datei ist die Kopie fürs Repo.)
create table public.lehrpersonen (
  id uuid primary key references auth.users(id) on delete cascade,
  vorname text not null check (char_length(vorname) between 1 and 50),
  nachname text not null check (char_length(nachname) between 1 and 50),
  email text not null,
  erstellt_am timestamptz not null default now()
);

alter table public.lehrpersonen enable row level security;

-- Jede Lehrperson sieht nur ihr eigenes Profil
create policy "lehrperson_sieht_sich_selbst" on public.lehrpersonen
  for select to authenticated using (id = (select auth.uid()));

revoke all on public.lehrpersonen from anon;
revoke insert, update, delete on public.lehrpersonen from authenticated;
grant select on public.lehrpersonen to authenticated;

-- Bei der Registrierung einer Lehrperson automatisch das Profil anlegen
create or replace function public.hub_lehrperson_anlegen()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(new.raw_user_meta_data->>'rolle', '') = 'lehrperson'
     and new.raw_app_meta_data->>'rolle' is null then
    insert into public.lehrpersonen (id, vorname, nachname, email)
    values (
      new.id,
      left(btrim(coalesce(new.raw_user_meta_data->>'vorname', '')), 50),
      left(btrim(coalesce(new.raw_user_meta_data->>'nachname', '')), 50),
      coalesce(new.email, '')
    );
  end if;
  return new;
end;
$$;

revoke execute on function public.hub_lehrperson_anlegen() from public, anon, authenticated;

create trigger hub_lehrperson_anlegen
  after insert on auth.users
  for each row execute function public.hub_lehrperson_anlegen();
