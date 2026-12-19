-- Hell- oder Dunkelmodus: jedes Kind wählt selbst, die Wahl gilt auf jedem Gerät.
-- null = noch nicht gewählt (dann gilt die Einstellung des Geräts).
alter table public.schueler add column if not exists modus text;
alter table public.schueler drop constraint if exists schueler_modus_check;
alter table public.schueler add constraint schueler_modus_check check (modus is null or modus in ('hell', 'dunkel'));

create or replace function public.hub_kind_modus()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select s.modus from public.schueler s where s.id = (select auth.uid());
$$;

create or replace function public.hub_kind_modus_setzen(p_modus text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := (select auth.uid());
begin
  if p_modus is not null and p_modus not in ('hell', 'dunkel') then
    raise exception 'Unbekannter Modus';
  end if;
  if not exists (select 1 from public.schueler where id = ich) then
    raise exception 'Nur Kinder können ihren Modus einstellen';
  end if;
  update public.schueler set modus = p_modus where id = ich;
end;
$$;

revoke execute on function public.hub_kind_modus() from public, anon;
revoke execute on function public.hub_kind_modus_setzen(text) from public, anon;
grant execute on function public.hub_kind_modus() to authenticated;
grant execute on function public.hub_kind_modus_setzen(text) to authenticated;
