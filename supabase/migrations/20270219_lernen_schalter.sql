-- «Lernen» pro Klasse ein- oder ausschalten. Aus: Die Kinder sehen den Bereich nicht und starten direkt bei «Sidequests».
alter table public.klassen add column lernen_an boolean not null default true;
grant update (lernen_an) on public.klassen to authenticated;

-- Intern: Hat dieses Kind «Lernen»? Mehrere Klassen: an, sobald es in einer an ist.
create function public.hub_intern_lernen_an(p_kind uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(bool_or(kl.lernen_an), true)
  from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id where ks.schueler_id = p_kind;
$$;
revoke all on function public.hub_intern_lernen_an(uuid) from public, anon, authenticated;

-- Neu: lernen_an
drop function public.hub_kind_sperre();
create function public.hub_kind_sperre()
returns table (sidequests_zu boolean, sidequests_bis timestamptz, lernen_zu boolean, lernen_bis timestamptz, sounds_an boolean, sidequests_zeit boolean, lernen_zeit boolean, rangliste_an boolean, duelle_an boolean, lernen_an boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
begin
  return query
    select s.zu, s.bis, l.zu, l.bis,
      coalesce((select bool_and(kl.sounds_erlaubt) from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id where ks.schueler_id = ich), true),
      s.zeit, l.zeit, w.rangliste, w.duelle, public.hub_intern_lernen_an(ich)
    from public.hub_intern_sperre(ich, 'sidequests', now()) s, public.hub_intern_sperre(ich, 'lernen', now()) l, public.hub_intern_wettbewerb(ich) w;
end;
$$;
revoke execute on function public.hub_kind_sperre() from public, anon;
grant execute on function public.hub_kind_sperre() to authenticated;

-- Neu: art «aus» auch für «lernen», damit die Ansicht der Lehrperson stimmt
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
    union all
    select jsonb_build_object('art', 'aus', 'objekt', 'lernen') where not public.hub_intern_lernen_an((select auth.uid()))
  ) x;
$$;
