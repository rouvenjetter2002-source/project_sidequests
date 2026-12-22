-- Wettbewerb pro Klasse: Rangliste und Duelle lassen sich für die Kinder ausschalten. Die Lehrperson sieht die Rangliste immer.
alter table public.klassen add column rangliste_an boolean not null default true;
alter table public.klassen add column duelle_an boolean not null default true;
grant update (rangliste_an, duelle_an) on public.klassen to authenticated;

-- Intern: Was gilt für dieses Kind? Mehrere Klassen: aus, sobald es in einer aus ist.
create function public.hub_intern_wettbewerb(p_kind uuid, out rangliste boolean, out duelle boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(bool_and(kl.rangliste_an), true), coalesce(bool_and(kl.duelle_an), true)
  from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id where ks.schueler_id = p_kind;
$$;
revoke all on function public.hub_intern_wettbewerb(uuid) from public, anon, authenticated;

drop function public.hub_kind_sperre();
create function public.hub_kind_sperre()
returns table (sidequests_zu boolean, sidequests_bis timestamptz, lernen_zu boolean, lernen_bis timestamptz, sounds_an boolean, sidequests_zeit boolean, lernen_zeit boolean, rangliste_an boolean, duelle_an boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
begin
  return query
    select s.zu, s.bis, l.zu, l.bis,
      coalesce((select bool_and(kl.sounds_erlaubt) from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id where ks.schueler_id = ich), true),
      s.zeit, l.zeit, w.rangliste, w.duelle
    from public.hub_intern_sperre(ich, 'sidequests', now()) s, public.hub_intern_sperre(ich, 'lernen', now()) l, public.hub_intern_wettbewerb(ich) w;
end;
$$;
revoke execute on function public.hub_kind_sperre() from public, anon;
grant execute on function public.hub_kind_sperre() to authenticated;

-- Aus = leere Liste
create or replace function public.hub_kind_rangliste(p_zeitraum text)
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
      else coalesce((select sum(t.sterne + t.bonus)::int from public.themen_stand t where t.schueler_id = s.id), 0)
    end,
    (s.id = (select auth.uid())),
    (select m.name from meine m),
    coalesce(st.coins, 0),
    (public.hub_intern_flamme(s.id) ->> 'wochen')::int
  from meine m
  join public.klassen_schueler ks on ks.klasse_id = m.id
  join public.schueler s on s.id = ks.schueler_id
  left join public.kind_spielstand st on st.schueler_id = s.id
  where (select w.rangliste from public.hub_intern_wettbewerb((select auth.uid())) w);
$$;

-- Neu: keine Einladung, wenn Duelle für eines der beiden Kinder aus sind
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
  if p_einsatz is null or p_einsatz not in (5, 10, 20, 50)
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

-- Neu: keine Einladung mehr annehmen, wenn Duelle inzwischen aus sind (ablehnen geht immer, Laufendes geht zu Ende)
create or replace function public.hub_live_duell_antworten(p_duell uuid, p_annehmen boolean)
returns setof public.live_duelle
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  d public.live_duelle;
  mein public.kind_spielstand;
  sein public.kind_spielstand;
begin
  d := public.hub_intern_live_pflege(p_duell);
  if d.id is null or d.gegner_id <> ich or d.status <> 'offen' then
    raise exception 'kein_duell';
  end if;
  if not coalesce(p_annehmen, false) then
    update public.live_duelle set status = 'abgelehnt', beendet = now() where id = d.id;
  else
    if not (select w.duelle from public.hub_intern_wettbewerb(ich) w) or not (select w.duelle from public.hub_intern_wettbewerb(d.herausforderer_id) w) then
      raise exception 'duelle_aus';
    end if;
    mein := public.hub_intern_spielstand(ich);
    sein := public.hub_intern_spielstand(d.herausforderer_id);
    if mein.coins < d.einsatz or sein.coins < d.einsatz then
      raise exception 'zu_wenig_coins';
    end if;
    update public.live_duelle set status = 'laeuft', start_am = now() + interval '5 seconds' where id = d.id;
  end if;
  return query select * from public.live_duelle x where x.id = d.id;
end;
$$;

-- Neu: art «aus» (rangliste, duelle), damit auch die Ansicht der Lehrperson stimmt
create or replace function public.hub_kind_ausgeblendet()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with meine as (
    select ks.klasse_id from public.klassen_schueler ks where ks.schueler_id = (select auth.uid())
  ),
  alle as (select public.hub_intern_sterne_max((select auth.uid()), '') as zahl)
  select coalesce(jsonb_agg(x.zeile), '[]'::jsonb)
  from (
    select jsonb_build_object('art', a.art, 'objekt', a.objekt) as zeile
    from public.klassen_ausgeblendet a
    where a.klasse_id in (select klasse_id from meine) and a.art <> 'gegenstand'
    group by a.art, a.objekt
    having count(*) = (select count(*) from meine)
    union all
    select jsonb_build_object('art', 'gegenstand', 'objekt', v.gegenstand) from public.hub_intern_verborgen((select auth.uid())) v
    union all
    select jsonb_build_object('art', 'sterne', 'objekt', '*', 'zahl', alle.zahl) from alle where alle.zahl < 7
    union all
    select jsonb_build_object('art', 'sterne', 'objekt', t.thema, 'zahl', t.zahl)
    from (select d.thema, public.hub_intern_sterne_max((select auth.uid()), d.thema) as zahl
          from (select distinct e.thema from public.klassen_sterne e where e.klasse_id in (select klasse_id from meine)) d) t, alle
    where t.zahl <> alle.zahl
    union all
    select jsonb_build_object('art', 'aus', 'objekt', o.name)
    from public.hub_intern_wettbewerb((select auth.uid())) w, lateral (values ('rangliste', w.rangliste), ('duelle', w.duelle)) o(name, an)
    where not o.an
  ) x;
$$;
