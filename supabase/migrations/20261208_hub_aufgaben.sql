-- Neuer Lehrer-Hub, Schritt 7: Themen und Aufgaben in eigenen Kursen (zuerst Aufgabenart «Auswahl»).
-- Kinder bekommen die Aufgaben ihrer eingeschalteten eigenen Kurse über hub_kind_eigene_kurse
-- (mit Lösung, wie bei den Grundkursen; so entschieden am 8.12.2026).

-- ---------- Themen ----------
create table public.themen (
  id uuid primary key default gen_random_uuid(),
  kurs_id uuid not null references public.kurse(id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 40),
  reihenfolge int not null default 0,
  erstellt_am timestamptz not null default now()
);
create unique index themen_name_pro_kurs on public.themen (kurs_id, lower(name));

alter table public.themen enable row level security;

create policy "themen_lesen" on public.themen for select to authenticated using (
  exists (select 1 from public.kurse k where k.id = kurs_id and k.lehrperson_id = (select auth.uid())));
create policy "themen_erstellen" on public.themen for insert to authenticated with check (
  exists (select 1 from public.kurse k where k.id = kurs_id and k.lehrperson_id = (select auth.uid())));
create policy "themen_aendern" on public.themen for update to authenticated
  using (exists (select 1 from public.kurse k where k.id = kurs_id and k.lehrperson_id = (select auth.uid())))
  with check (exists (select 1 from public.kurse k where k.id = kurs_id and k.lehrperson_id = (select auth.uid())));
create policy "themen_loeschen" on public.themen for delete to authenticated using (
  exists (select 1 from public.kurse k where k.id = kurs_id and k.lehrperson_id = (select auth.uid())));

revoke all on public.themen from anon, authenticated;
grant select, delete on public.themen to authenticated;
grant insert (kurs_id, name, reihenfolge) on public.themen to authenticated;
grant update (name, reihenfolge) on public.themen to authenticated;

-- ---------- Aufgaben ----------
-- Prüft den Inhalt je nach Aufgabenart.
-- «auswahl»: { antworten: [2 bis 6 Texte], richtig: Nummer der richtigen Antwort (0 beginnend), mischen: true/false }
create or replace function public.hub_aufgabe_inhalt_gueltig(p_art text, p_inhalt jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  anzahl int;
begin
  if p_art = 'auswahl' then
    if jsonb_typeof(p_inhalt -> 'antworten') <> 'array'
       or jsonb_typeof(p_inhalt -> 'richtig') <> 'number'
       or jsonb_typeof(p_inhalt -> 'mischen') <> 'boolean' then
      return false;
    end if;
    anzahl := jsonb_array_length(p_inhalt -> 'antworten');
    if anzahl < 2 or anzahl > 6 then return false; end if;
    if (p_inhalt ->> 'richtig')::numeric not in (select generate_series(0, anzahl - 1)) then return false; end if;
    if exists (
      select 1 from jsonb_array_elements(p_inhalt -> 'antworten') a
      where jsonb_typeof(a) <> 'string' or char_length(btrim(a #>> '{}')) not between 1 and 150
    ) then return false; end if;
    -- keine doppelten Antworten
    if (select count(distinct lower(btrim(a #>> '{}'))) from jsonb_array_elements(p_inhalt -> 'antworten') a) <> anzahl then
      return false;
    end if;
    return true;
  end if;
  return false;
end;
$$;

-- Höchstens 3 Hinweise, jeder 1 bis 200 Zeichen
create or replace function public.hub_hinweise_gueltig(p_hinweise text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(cardinality(p_hinweise), 0) <= 3
     and not exists (select 1 from unnest(p_hinweise) h where h is null or char_length(btrim(h)) not between 1 and 200);
$$;

create table public.aufgaben (
  id uuid primary key default gen_random_uuid(),
  thema_id uuid not null references public.themen(id) on delete cascade,
  art text not null check (art in ('auswahl')),
  stufe int not null default 1 check (stufe between 1 and 7),
  frage text not null check (char_length(btrim(frage)) between 1 and 300),
  inhalt jsonb not null,
  hinweise text[] not null default '{}' check (public.hub_hinweise_gueltig(hinweise)),
  erklaerung text not null check (char_length(btrim(erklaerung)) between 1 and 600),
  erstellt_am timestamptz not null default now(),
  check (public.hub_aufgabe_inhalt_gueltig(art, inhalt))
);
create index aufgaben_thema on public.aufgaben (thema_id);

alter table public.aufgaben enable row level security;

create policy "aufgaben_lesen" on public.aufgaben for select to authenticated using (
  exists (select 1 from public.themen t join public.kurse k on k.id = t.kurs_id
          where t.id = thema_id and k.lehrperson_id = (select auth.uid())));
create policy "aufgaben_erstellen" on public.aufgaben for insert to authenticated with check (
  exists (select 1 from public.themen t join public.kurse k on k.id = t.kurs_id
          where t.id = thema_id and k.lehrperson_id = (select auth.uid())));
create policy "aufgaben_aendern" on public.aufgaben for update to authenticated
  using (exists (select 1 from public.themen t join public.kurse k on k.id = t.kurs_id
                 where t.id = thema_id and k.lehrperson_id = (select auth.uid())))
  with check (exists (select 1 from public.themen t join public.kurse k on k.id = t.kurs_id
                      where t.id = thema_id and k.lehrperson_id = (select auth.uid())));
create policy "aufgaben_loeschen" on public.aufgaben for delete to authenticated using (
  exists (select 1 from public.themen t join public.kurse k on k.id = t.kurs_id
          where t.id = thema_id and k.lehrperson_id = (select auth.uid())));

revoke all on public.aufgaben from anon, authenticated;
grant select, delete on public.aufgaben to authenticated;
grant insert (thema_id, art, stufe, frage, inhalt, hinweise, erklaerung) on public.aufgaben to authenticated;
grant update (stufe, frage, inhalt, hinweise, erklaerung) on public.aufgaben to authenticated;

-- ---------- Für die Kinder ----------
-- Eingeschaltete eigene Kurse der Klassen des Kindes, nur Themen mit Aufgaben, mit allen Aufgaben.
create or replace function public.hub_kind_eigene_kurse()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(x.kurs order by lower(x.kurs ->> 'name')), '[]'::jsonb)
  from (
    select jsonb_build_object(
      'id', ku.id, 'name', ku.name, 'farbe', ku.farbe,
      'themen', (
        select coalesce(jsonb_agg(jsonb_build_object(
          'id', t.id, 'name', t.name,
          'aufgaben', (
            select coalesce(jsonb_agg(jsonb_build_object(
              'id', a.id, 'art', a.art, 'stufe', a.stufe, 'frage', a.frage, 'inhalt', a.inhalt,
              'hinweise', to_jsonb(a.hinweise), 'erklaerung', a.erklaerung
            ) order by a.stufe, a.erstellt_am), '[]'::jsonb)
            from public.aufgaben a where a.thema_id = t.id
          )
        ) order by t.reihenfolge, t.erstellt_am), '[]'::jsonb)
        from public.themen t
        where t.kurs_id = ku.id and exists (select 1 from public.aufgaben a where a.thema_id = t.id)
      )
    ) as kurs
    from public.kurse ku
    where exists (
        select 1 from public.klassen_kurse kk
        join public.klassen_schueler ks on ks.klasse_id = kk.klasse_id
        where kk.kurs_id = ku.id and ks.schueler_id = (select auth.uid()))
      and exists (
        select 1 from public.themen t join public.aufgaben a on a.thema_id = t.id where t.kurs_id = ku.id)
  ) x;
$$;

revoke execute on function public.hub_kind_eigene_kurse() from public, anon;
grant execute on function public.hub_kind_eigene_kurse() to authenticated;

-- ---------- Fortschritt auch für eigene Kurse ----------
-- Fach ist bei eigenen Kursen die Kennung des Kurses, Thema die Kennung des Themas.
alter table public.themen_stand drop constraint themen_stand_fach_check;
alter table public.themen_stand drop constraint themen_stand_thema_check;
alter table public.themen_stand add constraint themen_stand_fach_check check (
  fach in ('mathe', 'deutsch', 'englisch', 'franzoesisch')
  or fach ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$');
alter table public.themen_stand add constraint themen_stand_thema_check check (thema ~ '^[a-z0-9_-]{1,40}$');

-- Runde speichern: bei eigenen Kursen gibt es höchstens so viele Sterne, wie das Thema Stufen hat
-- (höchste Stufe einer Aufgabe), und das Kind muss den Kurs in einer seiner Klassen haben.
create or replace function public.hub_runde_speichern(
  p_fach text, p_thema text, p_richtig int, p_gesamt int, p_hinweise int, p_nachtraeglich int
)
returns table (sterne int, prozent int, stern boolean)
language plpgsql
volatile
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  ich uuid := auth.uid();
  alt public.themen_stand;
  p int;
  gibt_stern boolean;
  hoechste int := 7;
begin
  if ich is null or not exists (select 1 from public.schueler s where s.id = ich) then
    raise exception 'kein_kind';
  end if;
  if p_gesamt is null or p_gesamt < 1 or p_gesamt > 50 or p_richtig < 0 or p_richtig > p_gesamt
     or p_hinweise < 0 or p_nachtraeglich < 0 then
    raise exception 'ungueltige_runde';
  end if;

  if p_fach not in ('mathe', 'deutsch', 'englisch', 'franzoesisch') then
    -- Eigener Kurs: Thema muss zum Kurs gehören, Kurs muss für das Kind eingeschaltet sein
    select max(a.stufe) into hoechste
    from public.themen t
    join public.aufgaben a on a.thema_id = t.id
    where t.id::text = p_thema and t.kurs_id::text = p_fach
      and exists (
        select 1 from public.klassen_kurse kk
        join public.klassen_schueler ks on ks.klasse_id = kk.klasse_id
        where kk.kurs_id = t.kurs_id and ks.schueler_id = ich);
    if hoechste is null then
      raise exception 'fremdes_thema';
    end if;
  end if;

  update public.schueler set zuletzt_aktiv = now() where id = ich;

  select * into alt from public.themen_stand t where t.schueler_id = ich and t.thema = p_thema for update;
  if not found then
    alt.sterne := 0;
    alt.prozent := 0;
    alt.runden_ohne_stern := 0;
  end if;

  p := round(p_richtig * 100.0 / p_gesamt);
  gibt_stern := p >= 100 and p_nachtraeglich = 0 and p_hinweise <= 1 and alt.sterne < hoechste;

  if gibt_stern then
    alt.sterne := alt.sterne + 1;
    alt.prozent := case when alt.sterne >= hoechste then 100 else 0 end;
    alt.runden_ohne_stern := 0;
  elsif alt.sterne < hoechste then
    alt.prozent := greatest(alt.prozent, least(p, 99));
    alt.runden_ohne_stern := alt.runden_ohne_stern + 1;
  end if;

  insert into public.themen_stand as t (schueler_id, fach, thema, sterne, prozent, runden_ohne_stern, zuletzt)
  values (ich, p_fach, p_thema, alt.sterne, alt.prozent, alt.runden_ohne_stern, now())
  on conflict (schueler_id, thema) do update
    set sterne = excluded.sterne, prozent = excluded.prozent,
        runden_ohne_stern = excluded.runden_ohne_stern, zuletzt = excluded.zuletzt;

  return query select alt.sterne, alt.prozent, gibt_stern;
end;
$$;
