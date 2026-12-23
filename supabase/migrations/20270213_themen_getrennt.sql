-- Themen pro Klasse getrennt ein- und ausschalten: «Lernen» und «Sidequests» sind unabhängig.
-- Bisher blendete die Art «thema» beides aus. Neu gibt es dafür zwei Zeilen: «lernen» und «sidequests». Es bleibt alles, wie es war.

alter table public.klassen_ausgeblendet drop constraint klassen_ausgeblendet_art_check;
insert into public.klassen_ausgeblendet (klasse_id, art, objekt)
  select a.klasse_id, b.art, a.objekt from public.klassen_ausgeblendet a cross join (values ('lernen'), ('sidequests')) b(art)
  where a.art = 'thema';
delete from public.klassen_ausgeblendet where art = 'thema';
alter table public.klassen_ausgeblendet add constraint klassen_ausgeblendet_art_check check (art in ('lernen', 'sidequests', 'aufgabe', 'gegenstand', 'material'));

-- Material gehört zu «Lernen»
create or replace function public.hub_intern_material_klassen(m public.materialien)
returns setof uuid language sql stable security definer set search_path = '' as $$
  select k.id
  from public.klassen k
  left join public.themen t on t.id = m.thema_id
  left join public.kurse ku on ku.id = t.kurs_id
  where k.lehrperson_id = m.lehrperson_id
    and exists (select 1 from public.klassen_kurse kk where kk.klasse_id = k.id and (kk.grundkurs = coalesce(m.fach, ku.grundkurs) or kk.kurs_id = ku.id))
    and not exists (
      select 1 from public.klassen_ausgeblendet a
      where a.klasse_id = k.id and ((a.art = 'lernen' and a.objekt = coalesce(m.thema, m.thema_id::text)) or (a.art = 'material' and a.objekt = m.id::text)));
$$;

create or replace function public.hub_kind_ausgeblendet()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with meine as (
    select ks.klasse_id from public.klassen_schueler ks where ks.schueler_id = (select auth.uid())
  ),
  alle as (select public.hub_intern_sterne_max((select auth.uid()), '') as zahl)
  select coalesce(jsonb_agg(x.zeile), '[]'::jsonb)
  from (
    select jsonb_build_object('art', a.art, 'objekt', a.objekt) as zeile
    from public.klassen_ausgeblendet a
    where a.klasse_id in (select klasse_id from meine) and a.art <> 'gegenstand'
    group by a.art, a.objekt
    having count(*) = (select count(*) from meine)
    union all
    -- Für Seiten, die noch vor dieser Änderung geöffnet wurden: in beiden Bereichen aus = das ganze Thema aus
    select jsonb_build_object('art', 'thema', 'objekt', a.objekt)
    from public.klassen_ausgeblendet a
    where a.klasse_id in (select klasse_id from meine) and a.art in ('lernen', 'sidequests')
    group by a.objekt
    having count(*) = 2 * (select count(*) from meine)
    union all
    select jsonb_build_object('art', 'gegenstand', 'objekt', v.gegenstand) from public.hub_intern_verborgen((select auth.uid())) v
    union all
    select jsonb_build_object('art', 'sterne', 'objekt', '*', 'zahl', alle.zahl) from alle where alle.zahl < 7
    union all
    select jsonb_build_object('art', 'sterne', 'objekt', t.thema, 'zahl', t.zahl)
    from (select d.thema, public.hub_intern_sterne_max((select auth.uid()), d.thema) as zahl
          from (select distinct e.thema from public.klassen_sterne e where e.klasse_id in (select klasse_id from meine)) d) t, alle
    where t.zahl <> alle.zahl
    union all
    select jsonb_build_object('art', 'aus', 'objekt', o.name)
    from public.hub_intern_wettbewerb((select auth.uid())) w, lateral (values ('rangliste', w.rangliste), ('duelle', w.duelle)) o(name, an)
    where not o.an
  ) x;
$$;

-- Ein neues eigenes Thema ist bei «Lernen» zuerst in allen Klassen ausgeblendet. Die Lehrperson schaltet es ein, wenn es so weit ist.
-- Ein Thema aus dem Papierkorb (behält sein altes Datum) bleibt, wie es war.
create function public.hub_intern_thema_neu()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.klassen_ausgeblendet (klasse_id, art, objekt)
    select k.id, 'lernen', new.id::text from public.kurse ku join public.klassen k on k.lehrperson_id = ku.lehrperson_id where ku.id = new.kurs_id
    on conflict do nothing;
  return null;
end;
$$;
create trigger thema_neu_ausgeblendet after insert on public.themen for each row when (new.erstellt_am = now()) execute function public.hub_intern_thema_neu();

-- Dasselbe für eine neue Klasse: Sie sieht die eigenen Themen bei «Lernen» erst, wenn die Lehrperson sie einschaltet
create function public.hub_intern_klasse_neu()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.klassen_ausgeblendet (klasse_id, art, objekt)
    select new.id, 'lernen', t.id::text from public.themen t join public.kurse ku on ku.id = t.kurs_id where ku.lehrperson_id = new.lehrperson_id
    on conflict do nothing;
  return null;
end;
$$;
create trigger klasse_neu_ausgeblendet after insert on public.klassen for each row execute function public.hub_intern_klasse_neu();

-- Ist ein Thema für das Kind in diesem Bereich aus? (nur, wenn es in allen seinen Klassen aus ist)
create function public.hub_intern_thema_aus(p_kind uuid, p_bereich text, p_thema text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(bool_and(exists (
    select 1 from public.klassen_ausgeblendet a where a.klasse_id = ks.klasse_id and a.art = p_bereich and a.objekt = p_thema)), false)
  from public.klassen_schueler ks where ks.schueler_id = p_kind;
$$;

-- Ein Auftrag zu einem ausgeschalteten Thema erscheint beim Kind nicht (sonst käme es auf eine leere Seite).
-- Aufträge zu Lektionen kennen darum neu ihr Thema. Bis jetzt gehören alle Lektionen zu «Terme und Variablen».
update public.klassen_aktuelles set auftrag = auftrag || '{"thema":"m6"}'::jsonb
  where art = 'auftrag' and auftrag ? 'lektion' and not auftrag ? 'thema';
create or replace function public.hub_intern_auftrag_gilt(p_kind uuid, p_auftrag jsonb)
returns boolean language sql stable security definer set search_path = '' as $$
  select case when p_auftrag ? 'material'
    then exists (select 1 from public.materialien m where m.id = (p_auftrag ->> 'material')::uuid and public.hub_intern_material_sichtbar(p_kind, m))
    else not (p_auftrag ? 'thema' and public.hub_intern_thema_aus(p_kind, p_auftrag ->> 'bereich', p_auftrag ->> 'thema')) end;
$$;

revoke execute on function public.hub_intern_thema_neu(), public.hub_intern_klasse_neu(), public.hub_intern_thema_aus(uuid, text, text) from public, anon, authenticated;
