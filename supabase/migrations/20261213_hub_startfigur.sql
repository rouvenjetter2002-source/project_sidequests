-- Erste Figur: Beim ersten Anmelden wählt ein Kind gratis eine von zwei gewöhnlichen Figuren
-- (oder bleibt bei der Platzhalter-Figur). Die gewählte Figur gehört dem Kind und ist gleich ausgerüstet.
-- Kinder, die schon einen Spielstand haben, bekommen die Auswahl nicht mehr gezeigt.

alter table public.kind_spielstand add column startfigur_gewaehlt boolean not null default false;
update public.kind_spielstand set startfigur_gewaehlt = true;

-- Muss das angemeldete Kind noch seine erste Figur wählen?
create or replace function public.hub_startfigur_offen()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
begin
  return not coalesce((select s.startfigur_gewaehlt from public.kind_spielstand s where s.schueler_id = ich), false);
end;
$$;

-- Erste Figur wählen: nur Katze, Roboter oder Platzhalter, und nur ein einziges Mal
create or replace function public.hub_startfigur_waehlen(p_figur text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  stand public.kind_spielstand;
  neu jsonb;
begin
  if p_figur not in ('figur-katze', 'figur-roboter', 'figur-platzhalter') then
    return null;
  end if;
  stand := public.hub_intern_spielstand(ich);
  if stand.startfigur_gewaehlt then
    return stand.ausruestung;
  end if;
  update public.kind_spielstand s
    set startfigur_gewaehlt = true,
        besitz = case when p_figur = 'figur-platzhalter' or p_figur = any(s.besitz) then s.besitz else s.besitz || p_figur end,
        ausruestung = jsonb_set(s.ausruestung, array['figur'], to_jsonb(p_figur)),
        geaendert = now()
    where s.schueler_id = ich
    returning s.ausruestung into neu;
  return neu;
end;
$$;

revoke execute on function public.hub_startfigur_offen() from public, anon;
revoke execute on function public.hub_startfigur_waehlen(text) from public, anon;
grant execute on function public.hub_startfigur_offen() to authenticated;
grant execute on function public.hub_startfigur_waehlen(text) to authenticated;
