-- Material als Auftrag geben und sehen, wer es angeschaut hat.
-- Ein Auftrag bei «Lernen» ist entweder eine Lektion oder ein Material: {"bereich":"lernen","material":"<id>","fach":"mathe","thema":"m6","name":"…"}.
-- Fertig ist, wer das Material geöffnet hat. Sieht ein Kind das Material nicht (Entwurf, ausgeblendet, Kurs aus), sieht es auch den Auftrag nicht.

alter table public.klassen_aktuelles drop constraint klassen_aktuelles_auftrag_check;
alter table public.klassen_aktuelles add constraint klassen_aktuelles_auftrag_check check (
  case when art <> 'auftrag' then auftrag is null
  else coalesce(
    pg_column_size(auftrag) <= 1000 and char_length(auftrag ->> 'name') between 1 and 120 and case auftrag ->> 'bereich'
      when 'sidequests' then (auftrag ->> 'fach') ~ '^[a-z0-9_-]{1,40}$' and (auftrag ->> 'thema') ~ '^[a-z0-9_-]{1,40}$' and (auftrag ->> 'stufe') ~ '^[1-7]$'
      when 'lernen' then case when auftrag ? 'material'
        then not auftrag ? 'lektion' and (auftrag ->> 'material') ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
          and (auftrag ->> 'fach') ~ '^[a-z0-9_-]{1,40}$' and (auftrag ->> 'thema') ~ '^[a-z0-9_-]{1,40}$'
        else (auftrag ->> 'lektion') ~ '^[a-z0-9_-]{1,60}$' end
      else false end, false)
  end);
create index klassen_aktuelles_material on public.klassen_aktuelles ((auftrag ->> 'material')) where auftrag ? 'material';

-- In welchen Klassen der Lehrperson ist ein Material zu sehen? (intern, ohne auf «Entwurf» zu achten)
create function public.hub_intern_material_klassen(m public.materialien)
returns setof uuid language sql stable security definer set search_path = '' as $$
  select k.id
  from public.klassen k
  left join public.themen t on t.id = m.thema_id
  left join public.kurse ku on ku.id = t.kurs_id
  where k.lehrperson_id = m.lehrperson_id
    and exists (select 1 from public.klassen_kurse kk where kk.klasse_id = k.id and (kk.grundkurs = coalesce(m.fach, ku.grundkurs) or kk.kurs_id = ku.id))
    and not exists (
      select 1 from public.klassen_ausgeblendet a
      where a.klasse_id = k.id and ((a.art = 'thema' and a.objekt = coalesce(m.thema, m.thema_id::text)) or (a.art = 'material' and a.objekt = m.id::text)));
$$;
create or replace function public.hub_intern_material_sichtbar(p_kind uuid, m public.materialien)
returns boolean language sql stable security definer set search_path = '' as $$
  select m.veroeffentlicht and exists (
    select 1 from public.klassen_schueler ks where ks.schueler_id = p_kind and ks.klasse_id in (select public.hub_intern_material_klassen(m)));
$$;

create or replace function public.hub_intern_auftrag_fertig(p_kind uuid, p_auftrag jsonb)
returns boolean language sql stable security definer set search_path = '' as $$
  select case p_auftrag ->> 'bereich'
    when 'sidequests' then exists (
      select 1 from public.themen_stand t
      where t.schueler_id = p_kind and t.thema = p_auftrag ->> 'thema' and t.sterne >= least((p_auftrag ->> 'stufe')::int, public.hub_intern_sterne_max(p_kind, t.thema)))
    when 'lernen' then
      case when p_auftrag ? 'material'
        then exists (select 1 from public.kind_material_gesehen g where g.schueler_id = p_kind and g.material_id = (p_auftrag ->> 'material')::uuid)
        else exists (select 1 from public.lektion_ereignisse e where e.schueler_id = p_kind and e.lektion = p_auftrag ->> 'lektion' and e.art = 'kontrolle')
          or exists (select 1 from public.lektion_laeufe l where l.schueler_id = p_kind and l.lektion = p_auftrag ->> 'lektion' and l.kontrolle_ergebnis <> '{}'::jsonb) end
    else false end
$$;

-- Kann das Kind den Auftrag machen? Nur bei Material nötig (intern)
create function public.hub_intern_auftrag_gilt(p_kind uuid, p_auftrag jsonb)
returns boolean language sql stable security definer set search_path = '' as $$
  select case when p_auftrag ? 'material'
    then exists (select 1 from public.materialien m where m.id = (p_auftrag ->> 'material')::uuid and public.hub_intern_material_sichtbar(p_kind, m))
    else true end;
$$;

create or replace function public.hub_intern_auftraege(p_kind uuid)
returns table (id uuid, datum date, auftrag jsonb)
language sql stable security definer set search_path = '' as $$
  select b.id, b.datum, b.auftrag from public.hub_intern_beitraege(p_kind) b
  where b.art = 'auftrag' and not public.hub_intern_auftrag_fertig(p_kind, b.auftrag) and public.hub_intern_auftrag_gilt(p_kind, b.auftrag)
  order by b.datum, b.erstellt_am limit 20
$$;

-- Hinweise auf der Klassenkarte: wie bisher, aber ohne Aufträge, deren Material das Kind nicht sieht
create or replace function public.hub_klassen_hinweise()
returns table (klasse_id uuid, art text, anzahl int, von int, ziel text, kinder uuid[], titel text, datum date)
language sql
stable
security definer
set search_path = ''
as $$
  with heute as (select (now() at time zone 'Europe/Zurich')::date as tag),
  mitglied as (
    select ks.klasse_id, ks.schueler_id, s.erstellt_am, count(*) over (partition by ks.klasse_id)::int as gross
    from public.klassen k
    join public.klassen_schueler ks on ks.klasse_id = k.id
    join public.schueler s on s.id = ks.schueler_id
    where k.lehrperson_id = (select auth.uid())
  ),
  seit as (
    select k.id as klasse_id, a.art, greatest(coalesce(g.zeit, '-infinity'::timestamptz), now() - interval '14 days') as ab
    from public.klassen k
    cross join (values ('kontrolle'), ('fehler')) a(art)
    left join public.klassen_gesehen g on g.klasse_id = k.id and g.art = a.art
    where k.lehrperson_id = (select auth.uid())
  ),
  kontrollen as (
    select m.klasse_id, m.gross, e.schueler_id, e.lektion, max(e.zeit) as zeit
    from mitglied m
    join seit on seit.klasse_id = m.klasse_id and seit.art = 'kontrolle'
    join public.lektion_ereignisse e on e.schueler_id = m.schueler_id and e.art = 'kontrolle' and e.zeit > seit.ab
    group by 1, 2, 3, 4
  ),
  fehler as (
    select m.klasse_id, m.gross, p.vorlage, count(distinct p.schueler_id)::int as n, array_agg(distinct p.schueler_id) as kinder
    from mitglied m
    join seit on seit.klasse_id = m.klasse_id and seit.art = 'fehler'
    join public.aufgaben_protokoll p on p.schueler_id = m.schueler_id and p.ergebnis = 'falsch' and p.vorlage <> '' and p.erstellt_am > seit.ab
    group by 1, 2, 3
    having count(distinct p.schueler_id) >= greatest(3, ceil(m.gross / 4.0))
  ),
  geuebt as (
    select m.klasse_id, m.gross, m.schueler_id,
      (greatest(
        m.erstellt_am,
        (select max(r.erstellt_am) from public.runden r where r.schueler_id = m.schueler_id),
        (select max(l.aktualisiert) from public.lektion_laeufe l where l.schueler_id = m.schueler_id),
        (select max(t.zuletzt) from public.kind_tage t where t.schueler_id = m.schueler_id)
      ) at time zone 'Europe/Zurich')::date as zuletzt
    from mitglied m
  ),
  pause as (
    select g.klasse_id, g.gross, g.schueler_id
    from geuebt g, heute
    where g.zuletzt <= heute.tag - 7
      and not exists (select 1 from public.ferien f where f.lehrperson_id = (select auth.uid()) and heute.tag between f.von and f.bis)
      -- Jeder Tag zählt, nur Ferientage nicht. Länger als 120 Tage zurück muss man nicht zählen.
      and (
        select count(*) from generate_series(greatest(g.zuletzt, heute.tag - 120) + 1, heute.tag, interval '1 day') d(tag)
        where not exists (select 1 from public.ferien f where f.lehrperson_id = (select auth.uid()) and d.tag::date between f.von and f.bis)
      ) >= 7
  ),
  -- Heute oder morgen fällige Aufträge: Kinder, die noch nicht fertig sind
  auftraege as (
    select m.klasse_id, m.gross, a.id, a.text, a.datum, count(*)::int as n, array_agg(m.schueler_id) as kinder
    from mitglied m
    join public.klassen_aktuelles a on a.klasse_id = m.klasse_id and a.art = 'auftrag'
    cross join heute
    where a.datum between heute.tag and heute.tag + 1
      and (a.empfaenger is null or m.schueler_id = any (a.empfaenger))
      and (a.sichtbar_ab is null or a.sichtbar_ab <= heute.tag)
      and (a.sichtbar_bis is null or a.sichtbar_bis >= heute.tag)
      and public.hub_intern_auftrag_gilt(m.schueler_id, a.auftrag)
      and not public.hub_intern_auftrag_fertig(m.schueler_id, a.auftrag)
    group by 1, 2, 3, 4, 5
  )
  select k.klasse_id, 'kontrolle', count(*)::int, k.gross, (array_agg(k.lektion order by k.zeit desc))[1], array_agg(distinct k.schueler_id), null::text, null::date
    from kontrollen k group by k.klasse_id, k.gross
  union all
  (select distinct on (f.klasse_id) f.klasse_id, 'fehler', f.n, f.gross, f.vorlage, f.kinder, null, null
    from fehler f order by f.klasse_id, f.n desc, f.vorlage)
  union all
  select p.klasse_id, 'pause', count(*)::int, p.gross, null, array_agg(p.schueler_id), null, null
    from pause p group by p.klasse_id, p.gross
  union all
  (select distinct on (a.klasse_id) a.klasse_id, 'auftrag', a.n, a.gross, a.id::text, a.kinder, a.text, a.datum
    from auftraege a order by a.klasse_id, a.datum, a.n desc, a.id)
$$;

-- Wird ein Material gelöscht, gehen seine Aufträge mit. Bekommt es einen neuen Namen, heisst auch der Auftrag so.
create function public.hub_intern_material_auftraege()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    delete from public.klassen_aktuelles a using public.klassen k
    where a.auftrag ? 'material' and a.auftrag ->> 'material' = old.id::text and k.id = a.klasse_id and k.lehrperson_id = old.lehrperson_id;
  else
    update public.klassen_aktuelles a set text = new.name, auftrag = jsonb_set(a.auftrag, '{name}', to_jsonb(new.name)) from public.klassen k
    where a.auftrag ? 'material' and a.auftrag ->> 'material' = new.id::text and k.id = a.klasse_id and k.lehrperson_id = new.lehrperson_id;
  end if;
  return null;
end;
$$;
create trigger material_auftraege_loeschen after delete on public.materialien for each row execute function public.hub_intern_material_auftraege();
create trigger material_auftraege_name after update of name on public.materialien for each row when (old.name is distinct from new.name) execute function public.hub_intern_material_auftraege();

-- Für die Materialliste: wie viele Kinder haben es angesehen, und gibt es laufende Aufträge dazu?
create function public.hub_material_stand(p_ids uuid[])
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'von', x.von, 'gesehen', x.gesehen, 'auftraege', (
      select count(*) from public.klassen_aktuelles a join public.klassen k on k.id = a.klasse_id and k.lehrperson_id = m.lehrperson_id
      where a.auftrag ? 'material' and a.auftrag ->> 'material' = m.id::text
        and (a.sichtbar_bis is null or a.sichtbar_bis >= (now() at time zone 'Europe/Zurich')::date)))), '[]'::jsonb)
  from public.materialien m
  cross join lateral (
    select count(distinct ks.schueler_id) as von, count(distinct g.schueler_id) as gesehen
    from public.klassen_schueler ks
    left join public.kind_material_gesehen g on g.schueler_id = ks.schueler_id and g.material_id = m.id
    where ks.klasse_id in (select public.hub_intern_material_klassen(m))) x
  where m.id = any (p_ids) and m.lehrperson_id = (select auth.uid());
$$;

-- Die Klassen, die ein Material sehen, mit ihren Kindern
create function public.hub_material_wer(p_material uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'name', k.name, 'kinder', (
      select coalesce(jsonb_agg(jsonb_build_object('vorname', s.vorname, 'initial', s.initial, 'gesehen',
        exists (select 1 from public.kind_material_gesehen g where g.schueler_id = s.id and g.material_id = m.id)) order by lower(s.vorname), s.initial), '[]'::jsonb)
      from public.klassen_schueler ks join public.schueler s on s.id = ks.schueler_id where ks.klasse_id = k.id)) order by lower(k.name)), '[]'::jsonb)
  from public.materialien m
  join public.klassen k on k.id in (select public.hub_intern_material_klassen(m))
  where m.id = p_material and m.lehrperson_id = (select auth.uid());
$$;

-- Auswahl beim Auftrag: alles Veröffentlichte, das diese Klasse sieht
create function public.hub_material_fuer_klasse(p_klasse uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', m.id, 'art', m.art, 'name', m.name, 'fach', coalesce(m.fach, ku.grundkurs, ku.id::text), 'thema', coalesce(m.thema, t.id::text), 'themaName', t.name
    ) order by lower(ku.name) nulls first, t.reihenfolge, m.thema, m.reihenfolge, m.erstellt_am), '[]'::jsonb)
  from public.materialien m
  left join public.themen t on t.id = m.thema_id
  left join public.kurse ku on ku.id = t.kurs_id
  where m.lehrperson_id = (select auth.uid()) and m.veroeffentlicht and p_klasse in (select public.hub_intern_material_klassen(m));
$$;

revoke execute on function public.hub_intern_material_klassen(public.materialien), public.hub_intern_auftrag_gilt(uuid, jsonb), public.hub_intern_material_auftraege() from public, anon, authenticated;
revoke execute on function public.hub_material_stand(uuid[]), public.hub_material_wer(uuid), public.hub_material_fuer_klasse(uuid) from public, anon;
grant execute on function public.hub_material_stand(uuid[]), public.hub_material_wer(uuid), public.hub_material_fuer_klasse(uuid) to authenticated;
