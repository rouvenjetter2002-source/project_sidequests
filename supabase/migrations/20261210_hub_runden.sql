-- Jede Runde eines Kindes wird gespeichert (Anzahl Runden, häufige Fehler der Klasse für die Lehrperson).
-- Die Tabelle ist nur über Funktionen erreichbar: Kinder schreiben über hub_runde_speichern,
-- Lehrpersonen lesen über hub_runden_stand und hub_fehler_haeufig (nur für ihre Klassen).

create table public.runden (
  id uuid primary key default gen_random_uuid(),
  schueler_id uuid not null references public.schueler (id) on delete cascade,
  fach text not null,
  thema text not null,
  richtig int not null check (richtig >= 0),
  gesamt int not null check (gesamt between 1 and 50),
  hinweise int not null default 0 check (hinweise >= 0),
  stern boolean not null default false,
  -- Falsch beantwortete Aufgaben: [{id, vorlage, frage}]
  fehler jsonb not null default '[]'::jsonb check (jsonb_typeof(fehler) = 'array' and jsonb_array_length(fehler) <= 50),
  erstellt_am timestamptz not null default now(),
  check (richtig <= gesamt)
);
create index runden_schueler on public.runden (schueler_id, erstellt_am desc);

alter table public.runden enable row level security;
revoke all on public.runden from anon, authenticated;

-- Runde speichern (neu: mit den falschen Aufgaben). Die alte Form wird ersetzt.
drop function public.hub_runde_speichern(text, text, int, int, int, int);

create or replace function public.hub_runde_speichern(
  p_fach text, p_thema text, p_richtig int, p_gesamt int, p_hinweise int, p_nachtraeglich int,
  p_fehler jsonb default '[]'::jsonb
)
returns table (sterne int, prozent int, stern boolean)
language plpgsql
volatile
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  ich uuid := auth.uid();
  alt public.themen_stand;
  p int;
  gibt_stern boolean;
  hoechste int := 7;
  sauber jsonb;
begin
  if ich is null or not exists (select 1 from public.schueler s where s.id = ich) then
    raise exception 'kein_kind';
  end if;
  if p_gesamt is null or p_gesamt < 1 or p_gesamt > 50 or p_richtig < 0 or p_richtig > p_gesamt
     or p_hinweise < 0 or p_nachtraeglich < 0 then
    raise exception 'ungueltige_runde';
  end if;

  if p_fach not in ('mathe', 'deutsch', 'englisch', 'franzoesisch') then
    select max(a.stufe) into hoechste
    from public.themen t
    join public.aufgaben a on a.thema_id = t.id
    where t.id::text = p_thema and t.kurs_id::text = p_fach
      and exists (
        select 1 from public.klassen_kurse kk
        join public.klassen_schueler ks on ks.klasse_id = kk.klasse_id
        where kk.kurs_id = t.kurs_id and ks.schueler_id = ich);
    if hoechste is null then
      raise exception 'fremdes_thema';
    end if;
  end if;

  -- Fehlerliste säubern: höchstens 50, nur Text, gekürzt. Alles Ungültige wird weggelassen (die Runde zählt trotzdem).
  if p_fehler is null or jsonb_typeof(p_fehler) <> 'array' then
    sauber := '[]'::jsonb;
  else
    select coalesce(jsonb_agg(jsonb_build_object(
             'id', left(e ->> 'id', 100), 'vorlage', left(e ->> 'vorlage', 100), 'frage', left(e ->> 'frage', 200)
           )), '[]'::jsonb)
    into sauber
    from (select e from jsonb_array_elements(p_fehler) e where jsonb_typeof(e) = 'object' limit 50) x;
  end if;

  update public.schueler set zuletzt_aktiv = now() where id = ich;

  select * into alt from public.themen_stand t where t.schueler_id = ich and t.thema = p_thema for update;
  if not found then
    alt.sterne := 0;
    alt.prozent := 0;
    alt.runden_ohne_stern := 0;
  end if;

  p := round(p_richtig * 100.0 / p_gesamt);
  gibt_stern := p >= 100 and p_nachtraeglich = 0 and p_hinweise <= 1 and alt.sterne < hoechste;

  if gibt_stern then
    alt.sterne := alt.sterne + 1;
    alt.prozent := case when alt.sterne >= hoechste then 100 else 0 end;
    alt.runden_ohne_stern := 0;
  elsif alt.sterne < hoechste then
    alt.prozent := greatest(alt.prozent, least(p, 99));
    alt.runden_ohne_stern := alt.runden_ohne_stern + 1;
  end if;

  insert into public.themen_stand as t (schueler_id, fach, thema, sterne, prozent, runden_ohne_stern, zuletzt)
  values (ich, p_fach, p_thema, alt.sterne, alt.prozent, alt.runden_ohne_stern, now())
  on conflict (schueler_id, thema) do update
    set sterne = excluded.sterne, prozent = excluded.prozent,
        runden_ohne_stern = excluded.runden_ohne_stern, zuletzt = excluded.zuletzt;

  insert into public.runden (schueler_id, fach, thema, richtig, gesamt, hinweise, stern, fehler)
  values (ich, p_fach, p_thema, p_richtig, p_gesamt, p_hinweise, gibt_stern, sauber);

  return query select alt.sterne, alt.prozent, gibt_stern;
end;
$$;

revoke execute on function public.hub_runde_speichern(text, text, int, int, int, int, jsonb) from public, anon;
grant execute on function public.hub_runde_speichern(text, text, int, int, int, int, jsonb) to authenticated;

-- Lehrperson: pro Kind der Klasse Anzahl Runden, richtige Antworten und letzte Runde
create or replace function public.hub_runden_stand(p_klasse uuid)
returns table (schueler_id uuid, runden bigint, richtig bigint, gesamt bigint, letzte timestamptz)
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
    select ks.schueler_id, count(r.id), coalesce(sum(r.richtig), 0)::bigint, coalesce(sum(r.gesamt), 0)::bigint, max(r.erstellt_am)
    from public.klassen_schueler ks
    left join public.runden r on r.schueler_id = ks.schueler_id
    where ks.klasse_id = p_klasse
    group by ks.schueler_id;
end;
$$;

-- Lehrperson: häufigste Fehler der Klasse. Gleiche Vorlage (oder gleiche Aufgabe) zählt zusammen.
create or replace function public.hub_fehler_haeufig(p_klasse uuid, p_limit int default 10)
returns table (schluessel text, frage text, fach text, thema text, anzahl bigint, kinder bigint)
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
    select coalesce(nullif(f.e ->> 'vorlage', ''), f.e ->> 'id') as schluessel,
           max(f.e ->> 'frage') as frage,
           max(r.fach), max(r.thema),
           count(*) as anzahl,
           count(distinct r.schueler_id) as kinder
    from public.runden r
    join public.klassen_schueler ks on ks.schueler_id = r.schueler_id and ks.klasse_id = p_klasse
    cross join lateral jsonb_array_elements(r.fehler) f(e)
    where coalesce(nullif(f.e ->> 'vorlage', ''), f.e ->> 'id') is not null
    group by 1
    order by count(*) desc, 1
    limit least(greatest(p_limit, 1), 50);
end;
$$;

revoke execute on function public.hub_runden_stand(uuid) from public, anon;
revoke execute on function public.hub_fehler_haeufig(uuid, int) from public, anon;
grant execute on function public.hub_runden_stand(uuid) to authenticated;
grant execute on function public.hub_fehler_haeufig(uuid, int) to authenticated;
