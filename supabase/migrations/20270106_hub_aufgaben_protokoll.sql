-- «Aufgaben anschauen»: Aufgaben, die ein Kind nicht auf Anhieb ohne Hinweis lösen konnte, so wie es sie gesehen hat.
-- Nach 6 Monaten wird gelöscht. Diese Datei darf mehrmals laufen.

create table if not exists public.aufgaben_protokoll (
  id uuid primary key default gen_random_uuid(),
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  art text not null check (art in ('solo', 'checkin', 'kontrolle')),
  fach text not null check (char_length(fach) <= 80),
  thema text not null check (char_length(thema) <= 80),
  vorlage text not null default '' check (char_length(vorlage) <= 80),
  aufgabe jsonb not null check (octet_length(aufgabe::text) <= 60000),
  versuche jsonb not null check (jsonb_typeof(versuche) = 'array' and jsonb_array_length(versuche) <= 6 and octet_length(versuche::text) <= 20000),
  hinweise int not null default 0 check (hinweise between 0 and 10),
  sekunden int not null default 0 check (sekunden between 0 and 3600),
  ergebnis text not null check (ergebnis in ('falsch', 'spaeter', 'hinweis')),
  erstellt_am timestamptz not null default now()
);
create index if not exists aufgaben_protokoll_kind on public.aufgaben_protokoll (schueler_id, erstellt_am desc);
create index if not exists aufgaben_protokoll_alt on public.aufgaben_protokoll (erstellt_am);
alter table public.aufgaben_protokoll enable row level security;
drop policy if exists "protokoll_lesen" on public.aufgaben_protokoll;
create policy "protokoll_lesen" on public.aufgaben_protokoll for select to authenticated using (
  exists (select 1 from public.schueler s where s.id = schueler_id and s.lehrperson_id = (select auth.uid())));
revoke all on public.aufgaben_protokoll from anon, authenticated;
grant select on public.aufgaben_protokoll to authenticated;

create or replace function public.hub_protokoll_speichern(
  p_art text, p_fach text, p_thema text, p_vorlage text, p_aufgabe jsonb, p_versuche jsonb,
  p_hinweise int, p_sekunden int, p_ergebnis text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if not exists (select 1 from public.schueler s where s.id = ich) then
    return;
  end if;
  /* Schutz vor Überfüllen: höchstens 400 Einträge pro Kind und Tag */
  if (select count(*) from public.aufgaben_protokoll p where p.schueler_id = ich and p.erstellt_am > now() - interval '1 day') >= 400 then
    return;
  end if;
  delete from public.aufgaben_protokoll where erstellt_am < now() - interval '6 months';
  insert into public.aufgaben_protokoll (schueler_id, art, fach, thema, vorlage, aufgabe, versuche, hinweise, sekunden, ergebnis)
  values (ich, p_art, p_fach, p_thema, coalesce(p_vorlage, ''), p_aufgabe, p_versuche,
          least(greatest(coalesce(p_hinweise, 0), 0), 10), least(greatest(coalesce(p_sekunden, 0), 0), 3600), p_ergebnis);
end;
$$;
revoke execute on function public.hub_protokoll_speichern(text, text, text, text, jsonb, jsonb, int, int, text) from public, anon;
grant execute on function public.hub_protokoll_speichern(text, text, text, text, jsonb, jsonb, int, int, text) to authenticated;
