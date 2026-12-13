-- Schüler-Liste: gemerkte Sortierung, Name ändern, «inaktiv» neu ab 5 Tagen. Diese Datei darf mehrmals laufen.

-- Die zuletzt gewählte Sortierung pro Klasse
alter table public.klassen add column if not exists schueler_sortierung text not null default 'name-auf'
  check (schueler_sortierung in ('name-auf', 'name-ab', 'aktiv-auf', 'aktiv-ab', 'status-auf', 'status-ab', 'coins-auf', 'coins-ab'));
grant update (schueler_sortierung) on public.klassen to authenticated;

-- Name eines eigenen Schülers ändern (der Benutzername zum Anmelden bleibt)
create or replace function public.hub_schueler_umbenennen(p_schueler uuid, p_vorname text, p_initial text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_vorname !~ '^[[:alpha:]][[:alpha:] ''-]*$' or p_initial !~ '^[[:alpha:]]{1,3}$' then
    raise exception 'Dieser Name geht nicht.';
  end if;
  update public.schueler set vorname = btrim(p_vorname), initial = p_initial
    where id = p_schueler and lehrperson_id = (select auth.uid());
  if not found then
    raise exception 'Diesen Schüler gibt es nicht.';
  end if;
end;
$$;
revoke execute on function public.hub_schueler_umbenennen(uuid, text, text) from public, anon;
grant execute on function public.hub_schueler_umbenennen(uuid, text, text) to authenticated;

create or replace function public.hub_hilfe_liste()
returns table (klasse_id uuid, schueler_id uuid, gruende text[])
language sql
stable
security definer
set search_path = ''
as $$
  select ks.klasse_id, s.id,
    array_remove(array[
      case when exists (select 1 from public.themen_stand t where t.schueler_id = s.id and t.runden_ohne_stern >= 3) then 'runden' end,
      case when s.zuletzt_aktiv < now() - interval '5 days' then 'inaktiv' end
    ], null)
  from public.schueler s
  join public.klassen_schueler ks on ks.schueler_id = s.id
  where s.lehrperson_id = (select auth.uid())
    and (
      exists (select 1 from public.themen_stand t where t.schueler_id = s.id and t.runden_ohne_stern >= 3)
      or s.zuletzt_aktiv < now() - interval '5 days'
    );
$$;
