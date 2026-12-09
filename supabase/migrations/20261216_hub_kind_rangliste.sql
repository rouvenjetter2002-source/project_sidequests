-- Rangliste der eigenen Klasse für Kinder: alle Kinder mit Sternen und dem, was sie tragen.
-- «gesamt» zählt alle Sterne, «letzte30» nur die Sterne aus den letzten 30 Tagen.
-- Ein Kind sieht nur Kinder aus seiner eigenen Klasse. Namen kommen als Vorname und Anfangsbuchstaben (wie bei den Klassenkameraden).
create function public.hub_kind_rangliste(p_zeitraum text)
returns table (id uuid, vorname text, initial text, ausruestung jsonb, stand jsonb, sterne int, ich boolean, klasse_name text)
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
    (select m.name from meine m)
  from meine m
  join public.klassen_schueler ks on ks.klasse_id = m.id
  join public.schueler s on s.id = ks.schueler_id
  left join public.kind_spielstand st on st.schueler_id = s.id;
$$;

revoke execute on function public.hub_kind_rangliste(text) from public, anon;
grant execute on function public.hub_kind_rangliste(text) to authenticated;
