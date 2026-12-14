-- Sperren pro Klasse: «Sidequests» und «Lernen» lassen sich einzeln sperren.
--   *_gesperrt = true  → gesperrt, bis die Lehrperson wieder öffnet
--   *_bis              → gesperrt bis zu dieser Zeit (leer = nicht zeitlich gesperrt)
alter table public.klassen add column if not exists sidequests_gesperrt boolean not null default false;
alter table public.klassen add column if not exists sidequests_bis timestamptz;
alter table public.klassen add column if not exists lernen_gesperrt boolean not null default false;
alter table public.klassen add column if not exists lernen_bis timestamptz;
grant update (sidequests_gesperrt, sidequests_bis, lernen_gesperrt, lernen_bis) on public.klassen to authenticated;

-- Das Kind fragt nach seinem Stand. Gilt eine Sperre in einer seiner Klassen, gilt sie für das Kind.
-- «jetzt» ist die Zeit der Datenbank, nicht die der Uhr auf dem Gerät.
drop function if exists public.hub_kind_sperre();
create function public.hub_kind_sperre()
returns table (sidequests_zu boolean, sidequests_bis timestamptz, lernen_zu boolean, lernen_bis timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
begin
  return query
    select
      coalesce(bool_or(kl.sidequests_gesperrt or coalesce(kl.sidequests_bis > now(), false)), false),
      max(case when kl.sidequests_gesperrt then null else kl.sidequests_bis end),
      coalesce(bool_or(kl.lernen_gesperrt or coalesce(kl.lernen_bis > now(), false)), false),
      max(case when kl.lernen_gesperrt then null else kl.lernen_bis end)
    from public.klassen_schueler ks
    join public.klassen kl on kl.id = ks.klasse_id
    where ks.schueler_id = ich;
end;
$$;

revoke execute on function public.hub_kind_sperre() from public, anon;
grant execute on function public.hub_kind_sperre() to authenticated;
