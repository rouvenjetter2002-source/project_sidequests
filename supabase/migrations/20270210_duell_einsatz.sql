-- Duell: Das Kind wählt den Einsatz selbst, von 10 bis 1'000 Coins.
-- Die Tabelle erlaubt weiterhin 5, damit alte Duelle gültig bleiben; neue Einladungen beginnen bei 10.
alter table public.live_duelle drop constraint live_duelle_einsatz_check;
alter table public.live_duelle add constraint live_duelle_einsatz_check check (einsatz between 5 and 1000);

create or replace function public.hub_live_duell_einladen(p_gegner uuid, p_fach text, p_thema text, p_einsatz int)
returns setof public.live_duelle
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  mein public.kind_spielstand;
  sein public.kind_spielstand;
  stufe int;
  neu public.live_duelle;
  r record;
begin
  if p_gegner is null or p_gegner = ich or not exists (
    select 1 from public.klassen_schueler a join public.klassen_schueler b on b.klasse_id = a.klasse_id
    where a.schueler_id = ich and b.schueler_id = p_gegner
  ) then
    raise exception 'kein_gegner';
  end if;
  if not (select w.duelle from public.hub_intern_wettbewerb(ich) w) or not (select w.duelle from public.hub_intern_wettbewerb(p_gegner) w) then
    raise exception 'duelle_aus';
  end if;
  if p_einsatz is null or p_einsatz not between 10 and 1000
     or p_thema is null or p_thema !~ '^[a-z0-9_-]{1,30}$' or p_fach is null or char_length(p_fach) > 60 then
    raise exception 'ungueltiges_duell';
  end if;
  -- Alte Einladungen und aufgegebene Duelle zuerst aufräumen
  for r in select x.id from public.live_duelle x
    where x.status in ('offen', 'laeuft')
      and (x.herausforderer_id in (ich, p_gegner) or x.gegner_id in (ich, p_gegner)) loop
    perform public.hub_intern_live_pflege(r.id);
  end loop;
  if exists (
    select 1 from public.live_duelle x
    where x.status in ('offen', 'laeuft')
      and (x.herausforderer_id in (ich, p_gegner) or x.gegner_id in (ich, p_gegner))
  ) then
    raise exception 'schon_im_duell';
  end if;
  if (select count(*) from public.live_duelle x where x.herausforderer_id = ich and x.erstellt > now() - interval '1 day') >= 30 then
    raise exception 'zu_viele_duelle';
  end if;
  mein := public.hub_intern_spielstand(ich);
  sein := public.hub_intern_spielstand(p_gegner);
  if mein.coins < p_einsatz or sein.coins < p_einsatz then
    raise exception 'zu_wenig_coins';
  end if;
  -- Das tiefere Level der beiden Kinder in diesem Thema (Level = Sterne + 1)
  select least(
    coalesce((select least(t.sterne + 1, greatest(t.sterne, public.hub_intern_sterne_max(ich, p_thema))) from public.themen_stand t where t.schueler_id = ich and t.thema = p_thema), 1),
    coalesce((select least(t.sterne + 1, greatest(t.sterne, public.hub_intern_sterne_max(p_gegner, p_thema))) from public.themen_stand t where t.schueler_id = p_gegner and t.thema = p_thema), 1)
  ) into stufe;
  insert into public.live_duelle (herausforderer_id, gegner_id, fach, thema, einsatz, max_stufe)
    values (ich, p_gegner, p_fach, p_thema, p_einsatz, stufe) returning * into neu;
  return next neu;
end;
$$;
