-- Eigene Materialien in «Lernen»: PDF, Bild, Link oder Text. Sie gehören zu einem eigenen Thema (thema_id) oder zu einem festen Thema eines Grundkurses (fach + thema).
-- Kinder sehen nur Veröffentlichtes aus Kursen, die in ihrer Klasse eingeschaltet und dort nicht ausgeblendet sind.

create table public.materialien (
  id uuid primary key default gen_random_uuid(),
  lehrperson_id uuid not null default auth.uid() references public.lehrpersonen(id) on delete cascade,
  thema_id uuid references public.themen(id) on delete cascade,
  fach text check (fach in ('mathe', 'deutsch', 'englisch', 'franzoesisch')),
  thema text check (char_length(thema) between 1 and 100),
  abschnitt text not null default '' check (abschnitt = btrim(abschnitt) and char_length(abschnitt) <= 40),
  art text not null check (art in ('pdf', 'bild', 'video', 'link', 'text')),
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  pfad text check (pfad ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(pdf|webp|jpg)$'),
  groesse int check (groesse > 0),
  url text check (url ~ '^https://[^[:space:]]+$' and char_length(url) <= 500),
  inhalt text check (char_length(btrim(inhalt)) between 1 and 5000),
  veroeffentlicht boolean not null default false,
  reihenfolge int not null default 0,
  erstellt_am timestamptz not null default now(),
  check ((thema_id is null) = (fach is not null) and (fach is null) = (thema is null)),
  check (case when art in ('pdf', 'bild') then pfad is not null and groesse is not null and url is null and inhalt is null
              when art = 'text' then inhalt is not null and pfad is null and url is null
              else url is not null and pfad is null and inhalt is null end),
  check (pfad is null or split_part(pfad, '/', 1) = lehrperson_id::text)
);
create index materialien_thema on public.materialien (thema_id);
create index materialien_lehrperson on public.materialien (lehrperson_id, fach, thema);
create index materialien_pfad on public.materialien (pfad) where pfad is not null;

alter table public.materialien enable row level security;
create policy "materialien_lesen" on public.materialien for select to authenticated using (lehrperson_id = (select auth.uid()));
create policy "materialien_loeschen" on public.materialien for delete to authenticated using (lehrperson_id = (select auth.uid()));
create policy "materialien_aendern" on public.materialien for update to authenticated
  using (lehrperson_id = (select auth.uid())) with check (lehrperson_id = (select auth.uid()));
create policy "materialien_erstellen" on public.materialien for insert to authenticated with check (
  lehrperson_id = (select auth.uid())
  and (thema_id is null or exists (
    select 1 from public.themen t join public.kurse ku on ku.id = t.kurs_id where t.id = thema_id and ku.lehrperson_id = (select auth.uid()))));
revoke all on public.materialien from anon, authenticated;
grant select, delete on public.materialien to authenticated;
grant insert (thema_id, fach, thema, abschnitt, art, name, pfad, groesse, url, inhalt, veroeffentlicht, reihenfolge) on public.materialien to authenticated;
grant update (abschnitt, art, name, url, inhalt, veroeffentlicht) on public.materialien to authenticated;

-- Reihenfolge und Abschnitt nach dem Verschieben (alles oder nichts)
create function public.hub_material_ordnen(p_ids uuid[], p_abschnitte text[])
returns void language sql volatile security definer set search_path = '' as $$
  update public.materialien m set reihenfolge = x.nr, abschnitt = btrim(x.abschnitt)
  from unnest(p_ids, p_abschnitte) with ordinality as x(id, abschnitt, nr)
  where m.id = x.id and m.lehrperson_id = (select auth.uid());
$$;

-- Einzelne Materialien pro Klasse ausblenden
alter table public.klassen_ausgeblendet drop constraint klassen_ausgeblendet_art_check;
alter table public.klassen_ausgeblendet add constraint klassen_ausgeblendet_art_check check (art in ('thema', 'aufgabe', 'gegenstand', 'material'));

-- ---------- Was sieht ein Kind? ----------
create function public.hub_intern_material_sichtbar(p_kind uuid, m public.materialien)
returns boolean language sql stable security definer set search_path = '' as $$
  select m.veroeffentlicht and exists (
    select 1
    from public.klassen_schueler ks
    join public.klassen k on k.id = ks.klasse_id and k.lehrperson_id = m.lehrperson_id
    join public.klassen_kurse kk on kk.klasse_id = k.id
    left join public.themen t on t.id = m.thema_id
    left join public.kurse ku on ku.id = t.kurs_id
    where ks.schueler_id = p_kind
      and (kk.grundkurs = coalesce(m.fach, ku.grundkurs) or kk.kurs_id = ku.id)
      and not exists (
        select 1 from public.klassen_ausgeblendet a
        where a.klasse_id = k.id and ((a.art = 'thema' and a.objekt = coalesce(m.thema, m.thema_id::text)) or (a.art = 'material' and a.objekt = m.id::text))));
$$;

create table public.kind_material_gesehen (
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  material_id uuid not null references public.materialien(id) on delete cascade,
  gesehen_am timestamptz not null default now(),
  primary key (schueler_id, material_id)
);
create index kind_material_gesehen_material on public.kind_material_gesehen (material_id);
alter table public.kind_material_gesehen enable row level security;
revoke all on public.kind_material_gesehen from anon, authenticated;

-- Für «Lernen»: Ein Kind bekommt, was es sehen darf. Eine Lehrperson (Seite testen) bekommt alles eigene Veröffentlichte.
create function public.hub_lernen_materialien()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', m.id, 'fachId', coalesce(m.fach, ku.grundkurs, ku.id::text), 'fachName', ku.name, 'fachFarbe', ku.farbe,
      'themaId', coalesce(m.thema, t.id::text), 'themaName', t.name, 'abschnitt', m.abschnitt, 'art', m.art, 'name', m.name,
      'pfad', m.pfad, 'url', m.url, 'inhalt', m.inhalt,
      'gesehen', exists (select 1 from public.kind_material_gesehen g where g.material_id = m.id and g.schueler_id = (select auth.uid()))
    ) order by lower(ku.name) nulls first, t.reihenfolge, t.erstellt_am, m.reihenfolge, m.erstellt_am), '[]'::jsonb)
  from public.materialien m
  left join public.themen t on t.id = m.thema_id
  left join public.kurse ku on ku.id = t.kurs_id
  where (m.lehrperson_id = (select auth.uid()) and m.veroeffentlicht)
    or (m.lehrperson_id in (select k.lehrperson_id from public.klassen_schueler ks join public.klassen k on k.id = ks.klasse_id where ks.schueler_id = (select auth.uid()))
        and public.hub_intern_material_sichtbar((select auth.uid()), m));
$$;

create function public.hub_material_gesehen(p_material uuid)
returns void language sql volatile security definer set search_path = '' as $$
  insert into public.kind_material_gesehen (schueler_id, material_id)
  select s.id, m.id from public.schueler s, public.materialien m
  where s.id = (select auth.uid()) and m.id = p_material and public.hub_intern_material_sichtbar(s.id, m)
  on conflict do nothing;
$$;

-- ---------- Speicher: höchstens 5 MB pro Datei und eine Grenze pro Lehrperson ----------
-- Die Grenze steht nur hier. Mit einem grösseren Abo: neue Datei mit «update public.material_grenze set mb = …».
create table public.material_grenze (nur_eine boolean primary key default true check (nur_eine), mb int not null check (mb > 0));
insert into public.material_grenze (mb) values (20);
alter table public.material_grenze enable row level security;
revoke all on public.material_grenze from anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('materialien', 'materialien', false, 5242880, array['application/pdf', 'image/webp', 'image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create function public.hub_intern_material_belegt(p_lehrperson uuid)
returns bigint language sql stable security definer set search_path = '' as $$
  select coalesce(sum((o.metadata ->> 'size')::bigint), 0)::bigint from storage.objects o
  where o.bucket_id = 'materialien' and split_part(o.name, '/', 1) = p_lehrperson::text;
$$;

create function public.hub_material_platz(p_name text, p_metadata jsonb)
returns boolean language sql stable security definer set search_path = '' as $$
  select split_part(p_name, '/', 1) = (select auth.uid())::text
    and exists (select 1 from public.lehrpersonen l where l.id = (select auth.uid()))
    and public.hub_intern_material_belegt((select auth.uid())) + coalesce((p_metadata ->> 'size')::bigint, 1) <= (select g.mb * 1048576::bigint from public.material_grenze g);
$$;

create function public.hub_material_datei_fuer_kind(p_pfad text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.materialien m where m.pfad = p_pfad and public.hub_intern_material_sichtbar((select auth.uid()), m));
$$;

-- Wie viel Platz ist belegt? Dazu Dateien, die niemand mehr braucht (auch nicht im Papierkorb, älter als eine Stunde): Der Browser räumt sie weg.
create function public.hub_material_speicher()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'belegt', public.hub_intern_material_belegt((select auth.uid())),
    'grenze', (select g.mb * 1048576::bigint from public.material_grenze g),
    'ungebraucht', (
      select coalesce(jsonb_agg(o.name), '[]'::jsonb) from storage.objects o
      where o.bucket_id = 'materialien' and split_part(o.name, '/', 1) = (select auth.uid())::text and o.created_at < now() - interval '1 hour'
        and not exists (select 1 from public.materialien m where m.pfad = o.name)
        and not exists (
          select 1 from public.papierkorb p, jsonb_array_elements(coalesce(p.daten -> 'materialien', '[]'::jsonb)) x
          where p.lehrperson_id = (select auth.uid()) and x ->> 'pfad' = o.name)));
$$;

create policy "materialien_datei_lesen" on storage.objects for select to authenticated using (
  bucket_id = 'materialien' and ((storage.foldername(name))[1] = (select auth.uid())::text or public.hub_material_datei_fuer_kind(name)));
create policy "materialien_datei_hochladen" on storage.objects for insert to authenticated with check (
  bucket_id = 'materialien' and public.hub_material_platz(name, metadata));
create policy "materialien_datei_loeschen" on storage.objects for delete to authenticated using (
  bucket_id = 'materialien' and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (select 1 from public.lehrpersonen l where l.id = (select auth.uid())));

-- ---------- Papierkorb: Ein Thema nimmt seine Materialien mit und bringt sie zurück ----------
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
      'materialien', coalesce((select jsonb_agg(to_jsonb(m)) from public.materialien m where m.thema_id = th.id), '[]'::jsonb),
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
    insert into public.materialien
      select r.* from jsonb_array_elements(coalesce(e.daten -> 'materialien', '[]'::jsonb)) x cross join lateral jsonb_populate_record(null::public.materialien, x) r;
  else
    if not exists (select 1 from public.themen t where t.id = (e.daten -> 'aufgabe' ->> 'thema_id')::uuid) then
      raise exception 'thema_fehlt';
    end if;
    insert into public.aufgaben select * from jsonb_populate_record(null::public.aufgaben, e.daten -> 'aufgabe');
  end if;
  delete from public.papierkorb where id = e.id;
end;
$$;

revoke execute on function public.hub_intern_material_sichtbar(uuid, public.materialien), public.hub_intern_material_belegt(uuid) from public, anon, authenticated;
revoke execute on function public.hub_material_ordnen(uuid[], text[]), public.hub_lernen_materialien(), public.hub_material_gesehen(uuid),
  public.hub_material_platz(text, jsonb), public.hub_material_datei_fuer_kind(text), public.hub_material_speicher() from public, anon;
grant execute on function public.hub_material_ordnen(uuid[], text[]), public.hub_lernen_materialien(), public.hub_material_gesehen(uuid),
  public.hub_material_platz(text, jsonb), public.hub_material_datei_fuer_kind(text), public.hub_material_speicher() to authenticated;
