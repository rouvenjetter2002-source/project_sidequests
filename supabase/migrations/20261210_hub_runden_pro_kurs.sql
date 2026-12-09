-- Lehrperson: pro Kind und Kurs (Fach) Anzahl Runden, richtige Antworten, letzte Runde und die längste Serie ohne Stern
create or replace function public.hub_runden_stand_kurs(p_klasse uuid)
returns table (schueler_id uuid, fach text, runden bigint, richtig bigint, gesamt bigint, letzte timestamptz, ohne_stern int)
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
    select r.schueler_id, r.fach, count(*), sum(r.richtig)::bigint, sum(r.gesamt)::bigint, max(r.erstellt_am),
           coalesce((select max(t.runden_ohne_stern) from public.themen_stand t where t.schueler_id = r.schueler_id and t.fach = r.fach), 0)::int
    from public.runden r
    join public.klassen_schueler ks on ks.schueler_id = r.schueler_id and ks.klasse_id = p_klasse
    group by r.schueler_id, r.fach;
end;
$$;

revoke execute on function public.hub_runden_stand_kurs(uuid) from public, anon;
grant execute on function public.hub_runden_stand_kurs(uuid) to authenticated;
