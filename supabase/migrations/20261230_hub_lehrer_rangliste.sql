-- Lehrer-Hub: Rangliste einer eigenen Klasse, so wie die Kinder sie sehen
-- (mit Figur, Rahmen, Hintergrund und Rang). «gesamt» zählt alle Sterne, «letzte30» nur die Sterne der letzten 30 Tage.
create function public.hub_lehrer_rangliste(p_klasse uuid, p_zeitraum text)
returns table (id uuid, vorname text, initial text, ausruestung jsonb, stand jsonb, sterne int)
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
      end
    from public.klassen_schueler ks
    join public.schueler s on s.id = ks.schueler_id
    left join public.kind_spielstand st on st.schueler_id = s.id
    where ks.klasse_id = p_klasse;
end;
$$;

revoke execute on function public.hub_lehrer_rangliste(uuid, text) from public, anon;
grant execute on function public.hub_lehrer_rangliste(uuid, text) to authenticated;
