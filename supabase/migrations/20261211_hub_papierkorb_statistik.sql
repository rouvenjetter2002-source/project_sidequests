-- Papierkorb für Themen und Aufgaben, Reihenfolge der Aufgaben, Runden eines Kindes, Aufgaben-Statistik.

-- Diese Datei darf mehrmals laufen.

-- 1) Reihenfolge der Aufgaben (innerhalb einer Stufe), nur für die Liste der Lehrperson
alter table public.aufgaben add column if not exists reihenfolge int not null default 0;
grant update (reihenfolge) on public.aufgaben to authenticated;

-- 2) Papierkorb: gelöschte Themen (mit ihren Aufgaben) und Aufgaben als Abschrift
create table if not exists public.papierkorb (
  id uuid primary key default gen_random_uuid(),
  lehrperson_id uuid not null references public.lehrpersonen(id) on delete cascade,
  kurs_id uuid not null references public.kurse(id) on delete cascade,
  art text not null check (art in ('thema', 'aufgabe')),
  titel text not null,
  daten jsonb not null,
  geloescht_am timestamptz not null default now()
);
create index if not exists papierkorb_kurs on public.papierkorb (kurs_id, geloescht_am desc);
alter table public.papierkorb enable row level security;
drop policy if exists "papierkorb_lesen" on public.papierkorb;
create policy "papierkorb_lesen" on public.papierkorb for select to authenticated using (lehrperson_id = (select auth.uid()));
drop policy if exists "papierkorb_loeschen" on public.papierkorb;
create policy "papierkorb_loeschen" on public.papierkorb for delete to authenticated using (lehrperson_id = (select auth.uid()));
revoke all on public.papierkorb from anon, authenticated;
grant select, delete on public.papierkorb to authenticated;

create or replace function public.hub_in_papierkorb(p_art text, p_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  th public.themen;
  au public.aufgaben;
  kurs uuid;
begin
  if p_art = 'thema' then
    select t.* into th from public.themen t join public.kurse k on k.id = t.kurs_id where t.id = p_id and k.lehrperson_id = ich;
    if th.id is null then raise exception 'nicht_gefunden'; end if;
    insert into public.papierkorb (lehrperson_id, kurs_id, art, titel, daten)
    values (ich, th.kurs_id, 'thema', th.name, jsonb_build_object(
      'thema', to_jsonb(th),
      'aufgaben', coalesce((select jsonb_agg(to_jsonb(a)) from public.aufgaben a where a.thema_id = th.id), '[]'::jsonb)));
    delete from public.themen where id = th.id;
  elsif p_art = 'aufgabe' then
    select a.* into au from public.aufgaben a join public.themen t on t.id = a.thema_id join public.kurse k on k.id = t.kurs_id
      where a.id = p_id and k.lehrperson_id = ich;
    if au.id is null then raise exception 'nicht_gefunden'; end if;
    select t.kurs_id into kurs from public.themen t where t.id = au.thema_id;
    insert into public.papierkorb (lehrperson_id, kurs_id, art, titel, daten)
    values (ich, kurs, 'aufgabe', left(au.frage, 300), jsonb_build_object('aufgabe', to_jsonb(au)));
    delete from public.aufgaben where id = au.id;
  else
    raise exception 'ungueltige_angaben';
  end if;
end;
$$;

create or replace function public.hub_wiederherstellen(p_eintrag uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  e public.papierkorb;
begin
  select * into e from public.papierkorb p where p.id = p_eintrag and p.lehrperson_id = ich for update;
  if e.id is null then raise exception 'nicht_gefunden'; end if;
  if e.art = 'thema' then
    begin
      insert into public.themen select * from jsonb_populate_record(null::public.themen, e.daten -> 'thema');
    exception when unique_violation then
      raise exception 'name_vergeben';
    end;
    insert into public.aufgaben
      select r.* from jsonb_array_elements(e.daten -> 'aufgaben') x cross join lateral jsonb_populate_record(null::public.aufgaben, x) r;
  else
    if not exists (select 1 from public.themen t where t.id = (e.daten -> 'aufgabe' ->> 'thema_id')::uuid) then
      raise exception 'thema_fehlt';
    end if;
    insert into public.aufgaben select * from jsonb_populate_record(null::public.aufgaben, e.daten -> 'aufgabe');
  end if;
  delete from public.papierkorb where id = e.id;
end;
$$;

revoke execute on function public.hub_in_papierkorb(text, uuid) from public, anon;
revoke execute on function public.hub_wiederherstellen(uuid) from public, anon;
grant execute on function public.hub_in_papierkorb(text, uuid) to authenticated;
grant execute on function public.hub_wiederherstellen(uuid) to authenticated;

-- 3) Kind-Detailseite: die letzten Runden eines eigenen Kindes
create or replace function public.hub_kind_runden(p_schueler uuid, p_limit int default 20)
returns table (fach text, thema text, richtig int, gesamt int, stern boolean, fehler jsonb, zeit timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.schueler s where s.id = p_schueler and s.lehrperson_id = (select auth.uid())) then
    raise exception 'kein_eigenes_kind';
  end if;
  return query
    select r.fach, r.thema, r.richtig, r.gesamt, r.stern, r.fehler, r.erstellt_am
    from public.runden r where r.schueler_id = p_schueler
    order by r.erstellt_am desc limit least(greatest(p_limit, 1), 100);
end;
$$;
revoke execute on function public.hub_kind_runden(uuid, int) from public, anon;
grant execute on function public.hub_kind_runden(uuid, int) to authenticated;

-- 4) Aufgaben-Statistik: pro Kind und eigener Aufgabe, ob die letzte Antwort richtig war
create table if not exists public.aufgaben_statistik (
  aufgabe_id uuid not null references public.aufgaben(id) on delete cascade,
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  richtig int not null default 0,
  falsch int not null default 0,
  zuletzt_richtig boolean not null,
  zuletzt timestamptz not null default now(),
  primary key (aufgabe_id, schueler_id)
);
create index if not exists aufgaben_statistik_kind on public.aufgaben_statistik (schueler_id);
alter table public.aufgaben_statistik enable row level security;
drop policy if exists "statistik_lesen" on public.aufgaben_statistik;
create policy "statistik_lesen" on public.aufgaben_statistik for select to authenticated using (
  exists (select 1 from public.schueler s where s.id = schueler_id and s.lehrperson_id = (select auth.uid())));
revoke all on public.aufgaben_statistik from anon, authenticated;
grant select on public.aufgaben_statistik to authenticated;

create or replace function public.hub_aufgabe_statistik(p_aufgabe uuid, p_richtig boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  /* Nur Aufgaben der eigenen Lehrperson zählen; alles andere wird still übergangen */
  if p_richtig is null or not exists (
    select 1 from public.schueler s
    join public.kurse k on k.lehrperson_id = s.lehrperson_id
    join public.themen t on t.kurs_id = k.id
    join public.aufgaben a on a.thema_id = t.id
    where s.id = ich and a.id = p_aufgabe) then
    return;
  end if;
  insert into public.aufgaben_statistik as x (aufgabe_id, schueler_id, richtig, falsch, zuletzt_richtig)
  values (p_aufgabe, ich, case when p_richtig then 1 else 0 end, case when p_richtig then 0 else 1 end, p_richtig)
  on conflict (aufgabe_id, schueler_id) do update
    set richtig = x.richtig + excluded.richtig, falsch = x.falsch + excluded.falsch,
        zuletzt_richtig = excluded.zuletzt_richtig, zuletzt = now();
end;
$$;
revoke execute on function public.hub_aufgabe_statistik(uuid, boolean) from public, anon;
grant execute on function public.hub_aufgabe_statistik(uuid, boolean) to authenticated;
