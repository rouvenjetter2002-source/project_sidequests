-- Rangliste mit Flammen-Serie (Tage in Folge) und Coins.
-- Die Serie wird aus den Übungstagen im Lernstand gezählt: heute geübt oder gestern geübt = Serie läuft weiter.
create function public.hub_serie_von(p_lernstand jsonb)
returns int
language sql
stable
set search_path = ''
as $$
  with tage as (
    select distinct (t.value)::date as tag
    from jsonb_array_elements_text(
      case when jsonb_typeof(p_lernstand -> 'uebungstage') = 'array' then p_lernstand -> 'uebungstage' else '[]'::jsonb end
    ) as t(value)
    where t.value ~ '^\d{4}-\d{2}-\d{2}$'
  ),
  heute as (select (now() at time zone 'Europe/Zurich')::date as tag),
  start as (
    select case when exists (select 1 from tage, heute where tage.tag = heute.tag) then heute.tag else heute.tag - 1 end as tag from heute
  )
  select coalesce(count(*), 0)::int
  from generate_series(0, 399) g(i), start
  where not exists (
    select 1 from generate_series(0, g.i) h(j) where not exists (select 1 from tage where tage.tag = start.tag - h.j)
  )
  and exists (select 1 from tage where tage.tag = start.tag - g.i);
$$;

drop function public.hub_kind_rangliste(text);
create function public.hub_kind_rangliste(p_zeitraum text)
returns table (id uuid, vorname text, initial text, ausruestung jsonb, stand jsonb, sterne int, ich boolean, klasse_name text, coins int, serie int)
language sql
stable
security definer
set search_path = ''
as $$
  with meine as (
    select kl.id, kl.name
    from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id
    where ks.schueler_id = (select auth.uid())
    order by kl.erstellt_am limit 1
  )
  select s.id, s.vorname, s.initial,
    coalesce(st.ausruestung, '{}'::jsonb),
    coalesce((select jsonb_agg(jsonb_build_object('thema', t.thema, 'sterne', t.sterne)) from public.themen_stand t where t.schueler_id = s.id), '[]'::jsonb),
    case when p_zeitraum = 'letzte30'
      then (select count(*)::int from public.runden r where r.schueler_id = s.id and r.stern and r.erstellt_am > now() - interval '30 days')
      else coalesce((select sum(t.sterne)::int from public.themen_stand t where t.schueler_id = s.id), 0)
    end,
    (s.id = (select auth.uid())),
    (select m.name from meine m),
    coalesce(st.coins, 0),
    public.hub_serie_von(coalesce(st.lernstand, '{}'::jsonb))
  from meine m
  join public.klassen_schueler ks on ks.klasse_id = m.id
  join public.schueler s on s.id = ks.schueler_id
  left join public.kind_spielstand st on st.schueler_id = s.id;
$$;

revoke execute on function public.hub_kind_rangliste(text) from public, anon;
grant execute on function public.hub_kind_rangliste(text) to authenticated;

drop function public.hub_lehrer_rangliste(uuid, text);
create function public.hub_lehrer_rangliste(p_klasse uuid, p_zeitraum text)
returns table (id uuid, vorname text, initial text, ausruestung jsonb, stand jsonb, sterne int, coins int, serie int)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.klassen k where k.id = p_klasse and k.lehrperson_id = (select auth.uid())) then
    raise exception 'klasse_unbekannt';
  end if;
  return query
    select s.id, s.vorname, s.initial,
      coalesce(st.ausruestung, '{}'::jsonb),
      coalesce((select jsonb_agg(jsonb_build_object('thema', t.thema, 'sterne', t.sterne)) from public.themen_stand t where t.schueler_id = s.id), '[]'::jsonb),
      case when p_zeitraum = 'letzte30'
        then (select count(*)::int from public.runden r where r.schueler_id = s.id and r.stern and r.erstellt_am > now() - interval '30 days')
        else coalesce((select sum(t.sterne)::int from public.themen_stand t where t.schueler_id = s.id), 0)
      end,
      coalesce(st.coins, 0),
      public.hub_serie_von(coalesce(st.lernstand, '{}'::jsonb))
    from public.klassen_schueler ks
    join public.schueler s on s.id = ks.schueler_id
    left join public.kind_spielstand st on st.schueler_id = s.id
    where ks.klasse_id = p_klasse;
end;
$$;

revoke execute on function public.hub_lehrer_rangliste(uuid, text) from public, anon;
grant execute on function public.hub_lehrer_rangliste(uuid, text) to authenticated;
