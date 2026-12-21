-- Aufgaben-Prüfer im Lehrer-Hub: Was die Lehrperson schon geprüft hat («Passt») und ihre Notizen («Stimmt nicht»).
-- Jede Lehrperson sieht und ändert nur ihren eigenen Stand. Kinder haben keinen Zugriff.

create table public.aufgaben_pruefstand (
  lehrperson_id uuid not null default auth.uid() references public.lehrpersonen(id) on delete cascade,
  aufgabe_id text not null check (char_length(aufgabe_id) between 1 and 200),
  vorlage text not null check (char_length(vorlage) between 1 and 100),
  schwierigkeit smallint not null check (schwierigkeit between 1 and 3),
  passt boolean not null,
  notiz text not null default '' check (char_length(notiz) <= 1000),
  ansicht text not null default 'computer' check (ansicht in ('computer', 'handy')),
  geaendert_am timestamptz not null default now(),
  primary key (lehrperson_id, aufgabe_id),
  -- Eine Notiz gibt es genau dann, wenn etwas nicht stimmt
  check (passt = (notiz = ''))
);

create or replace function public.aufgaben_pruefstand_zeit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.geaendert_am := now();
  return new;
end;
$$;

create trigger aufgaben_pruefstand_zeit
  before update on public.aufgaben_pruefstand
  for each row execute function public.aufgaben_pruefstand_zeit();

alter table public.aufgaben_pruefstand enable row level security;

create policy "pruefstand_eigener" on public.aufgaben_pruefstand
  for all to authenticated
  using (lehrperson_id = (select auth.uid()))
  with check (lehrperson_id = (select auth.uid()));

revoke all on public.aufgaben_pruefstand from anon, authenticated;
grant select, delete on public.aufgaben_pruefstand to authenticated;
grant insert (aufgabe_id, vorlage, schwierigkeit, passt, notiz, ansicht) on public.aufgaben_pruefstand to authenticated;
grant update (aufgabe_id, vorlage, schwierigkeit, passt, notiz, ansicht) on public.aufgaben_pruefstand to authenticated;
