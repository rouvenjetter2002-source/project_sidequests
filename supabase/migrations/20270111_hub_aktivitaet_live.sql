-- Aktivität: Online/Inaktiv/Offline, «was gerade läuft», Level und Lernzeit pro Runde. Diese Datei darf mehrmals laufen.

-- 1. Was die Schülerseite meldet
alter table public.schueler add column if not exists interaktion_am timestamptz;
alter table public.schueler add column if not exists seite_sichtbar boolean;
alter table public.schueler add column if not exists abgemeldet boolean not null default false;
alter table public.schueler add column if not exists tut text check (tut is null or char_length(tut) <= 120);

create or replace function public.kind_status(p_sichtbar boolean, p_ruhe_sekunden int, p_tut text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  update public.schueler set
    online_am = now(),
    interaktion_am = now() - make_interval(secs => least(greatest(coalesce(p_ruhe_sekunden, 0), 0), 86400)),
    seite_sichtbar = coalesce(p_sichtbar, true),
    abgemeldet = false,
    tut = nullif(left(btrim(coalesce(p_tut, '')), 120), '')
  where id = (select auth.uid());
end;
$$;

-- Beim Abmelden sofort offline
create or replace function public.kind_weg()
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.schueler set abgemeldet = true, tut = null where id = (select auth.uid());
$$;

-- 2. Level und Dauer einer Runde: wird gleich nach dem Speichern der Runde ergänzt
alter table public.runden add column if not exists stufe int check (stufe is null or stufe between 1 and 7);
alter table public.runden add column if not exists sekunden int check (sekunden is null or sekunden between 0 and 7200);

create or replace function public.kind_runde_zusatz(p_thema text, p_stufe int, p_sekunden int)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.runden r set
    stufe = case when p_stufe between 1 and 7 then p_stufe end,
    sekunden = least(greatest(p_sekunden, 0), 7200)
  where r.id = (
    select x.id from public.runden x
    where x.schueler_id = (select auth.uid()) and x.thema = p_thema and x.sekunden is null and x.erstellt_am > now() - interval '1 minute'
    order by x.erstellt_am desc limit 1
  );
$$;

-- 3. Alles Geübte einer Klasse in einem Zeitraum (ohne Coins), für die Übersicht
create or replace function public.hub_aktivitaet_zeitraum(p_klasse uuid, p_von timestamptz, p_bis timestamptz)
returns table (
  schueler_id uuid, zeit timestamptz, art text, thema text, lektion text,
  richtig int, gesamt int, stern boolean, stufe int, sekunden int, gegner text, ausgang text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  if not exists (select 1 from public.klassen k where k.id = p_klasse and k.lehrperson_id = (select auth.uid())) then
    raise exception 'klasse_unbekannt';
  end if;
  return query
    with kinder as (select ks.schueler_id from public.klassen_schueler ks where ks.klasse_id = p_klasse)
    select x.* from (
      select r.schueler_id, r.erstellt_am as zeit, 'solo'::text, r.thema, null::text, r.richtig, r.gesamt, r.stern, r.stufe, r.sekunden, null::text, null::text
        from public.runden r
        where r.schueler_id in (select k.schueler_id from kinder k) and r.erstellt_am between p_von and p_bis
      union all
      select a.schueler_id, a.zeit, a.art, a.thema, a.lektion, a.richtig, a.gesamt, a.stern, null::int, null::int, a.gegner, a.ausgang
        from public.aktivitaet_von(p_klasse) a
        where a.art not in ('solo', 'coins') and a.zeit between p_von and p_bis
    ) x
    order by x.zeit desc
    limit 3000;
end;
$$;

revoke execute on function public.kind_status(boolean, int, text) from public, anon;
revoke execute on function public.kind_weg() from public, anon;
revoke execute on function public.kind_runde_zusatz(text, int, int) from public, anon;
revoke execute on function public.hub_aktivitaet_zeitraum(uuid, timestamptz, timestamptz) from public, anon;
grant execute on function public.kind_status(boolean, int, text) to authenticated;
grant execute on function public.kind_weg() to authenticated;
grant execute on function public.kind_runde_zusatz(text, int, int) to authenticated;
grant execute on function public.hub_aktivitaet_zeitraum(uuid, timestamptz, timestamptz) to authenticated;
