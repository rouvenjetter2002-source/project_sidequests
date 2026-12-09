-- Klassenkameraden mit Ausrüstung und Stand: für die Spielerkarten bei der Gegnerwahl im Duell.
-- Wie in der Rangliste (hub_kind_rangliste): Figur, Rahmen, Hintergrund und die Sterne pro Thema.
drop function public.hub_kind_klassenkameraden();

create function public.hub_kind_klassenkameraden()
returns table (id uuid, vorname text, initial text, coins int, ich boolean, ausruestung jsonb, stand jsonb)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct on (s.id)
    s.id, s.vorname, s.initial, coalesce(st.coins, 0), (s.id = (select auth.uid())),
    coalesce(st.ausruestung, '{}'::jsonb),
    coalesce((select jsonb_agg(jsonb_build_object('thema', t.thema, 'sterne', t.sterne)) from public.themen_stand t where t.schueler_id = s.id), '[]'::jsonb)
  from public.klassen_schueler ich
  join public.klassen_schueler ks on ks.klasse_id = ich.klasse_id
  join public.schueler s on s.id = ks.schueler_id
  left join public.kind_spielstand st on st.schueler_id = s.id
  where ich.schueler_id = (select auth.uid())
  order by s.id;
$$;

revoke execute on function public.hub_kind_klassenkameraden() from public, anon;
grant execute on function public.hub_kind_klassenkameraden() to authenticated;
