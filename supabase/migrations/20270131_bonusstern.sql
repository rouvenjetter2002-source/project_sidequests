-- Wöchentlicher Bonusstern: Hat ein Kind in einem Thema alle 7 Sterne, kann es dort jede Woche einen Bonusstern holen.
-- Die 7 Sterne bleiben immer. Bonussterne zählen in der Gesamtzahl und in der Rangliste, aber nicht für den Rang im Fach.
-- Gerechnet wird in ganzen Tagen (Schweizer Zeit): am Dienstag geholt = am nächsten Dienstag ab Mitternacht wieder bereit.

alter table public.themen_stand
  add column bonus int not null default 0 check (bonus >= 0),
  -- Ab diesem Tag gibt es den nächsten Bonusstern. Leer = noch nicht alle 7 Sterne
  add column bonus_ab date;

-- Schon geschaffte Themen: Die Woche zählt ab der letzten Runde
update public.themen_stand set bonus_ab = (zuletzt at time zone 'Europe/Zurich')::date + 7 where sterne >= 7;

drop function public.hub_runde_speichern(text, text, int, int, int, int, jsonb);
create function public.hub_runde_speichern(
  p_fach text, p_thema text, p_richtig int, p_gesamt int, p_hinweise int, p_nachtraeglich int,
  p_fehler jsonb default '[]'::jsonb
)
returns table (sterne int, prozent int, stern boolean, bonus int, bonus_ab date)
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
  heute date := (now() at time zone 'Europe/Zurich')::date;
  makellos boolean;
  gibt_bonus boolean;
begin
  if ich is null or not exists (select 1 from public.schueler s where s.id = ich) then
    raise exception 'kein_kind';
  end if;
  if p_gesamt is null or p_gesamt < 1 or p_gesamt > 50 or p_richtig < 0 or p_richtig > p_gesamt
     or p_hinweise < 0 or p_nachtraeglich < 0 then
    raise exception 'ungueltige_runde';
  end if;

  if p_fach in ('mathe', 'deutsch', 'englisch', 'franzoesisch')
     and p_thema ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    -- Eigenes Thema der Lehrperson in einem Grundkurs: der Grundkurs muss in einer Klasse des Kindes (bei dieser Lehrperson) eingeschaltet sein
    select max(a.stufe) into hoechste
    from public.themen t
    join public.kurse ku on ku.id = t.kurs_id
    join public.aufgaben a on a.thema_id = t.id
    where t.id::text = p_thema and ku.grundkurs = p_fach
      and exists (
        select 1 from public.klassen_kurse kk
        join public.klassen k on k.id = kk.klasse_id
        join public.klassen_schueler ks on ks.klasse_id = k.id
        where kk.grundkurs = p_fach and k.lehrperson_id = ku.lehrperson_id and ks.schueler_id = ich);
    if hoechste is null then
      raise exception 'fremdes_thema';
    end if;
  elsif p_fach not in ('mathe', 'deutsch', 'englisch', 'franzoesisch') then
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
    alt.bonus := 0;
  end if;

  p := round(p_richtig * 100.0 / p_gesamt);
  makellos := p >= 100 and p_richtig = p_gesamt and p_nachtraeglich = 0 and p_hinweise <= 1;
  gibt_stern := makellos and alt.sterne < hoechste;
  -- Bonusstern: alle 7 Sterne sind da und die Woche ist vorbei
  gibt_bonus := makellos and alt.sterne >= 7 and alt.bonus_ab is not null and heute >= alt.bonus_ab;

  if gibt_stern then
    alt.sterne := alt.sterne + 1;
    alt.prozent := case when alt.sterne >= hoechste then 100 else 0 end;
    alt.runden_ohne_stern := 0;
    if alt.sterne >= 7 then
      alt.bonus_ab := heute + 7;
    end if;
  elsif gibt_bonus then
    alt.bonus := alt.bonus + 1;
    alt.bonus_ab := heute + 7;
  elsif alt.sterne < hoechste then
    alt.prozent := greatest(alt.prozent, least(p, 99));
    alt.runden_ohne_stern := alt.runden_ohne_stern + 1;
  end if;

  insert into public.themen_stand as t (schueler_id, fach, thema, sterne, prozent, runden_ohne_stern, zuletzt, bonus, bonus_ab)
  values (ich, p_fach, p_thema, alt.sterne, alt.prozent, alt.runden_ohne_stern, now(), alt.bonus, alt.bonus_ab)
  on conflict (schueler_id, thema) do update
    set sterne = excluded.sterne, prozent = excluded.prozent,
        runden_ohne_stern = excluded.runden_ohne_stern, zuletzt = excluded.zuletzt,
        bonus = excluded.bonus, bonus_ab = excluded.bonus_ab;

  insert into public.runden (schueler_id, fach, thema, richtig, gesamt, hinweise, stern, fehler)
  values (ich, p_fach, p_thema, p_richtig, p_gesamt, p_hinweise, gibt_stern or gibt_bonus, sauber);

  return query select alt.sterne, alt.prozent, gibt_stern or gibt_bonus, alt.bonus, alt.bonus_ab;
end;
$$;
revoke execute on function public.hub_runde_speichern(text, text, int, int, int, int, jsonb) from public, anon;
grant execute on function public.hub_runde_speichern(text, text, int, int, int, int, jsonb) to authenticated;

-- Ranglisten: Gesamtzahl mit Bonussternen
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
    public.hub_serie_von(coalesce(st.lernstand, '{}'::jsonb))
  from meine m
  join public.klassen_schueler ks on ks.klasse_id = m.id
  join public.schueler s on s.id = ks.schueler_id
  left join public.kind_spielstand st on st.schueler_id = s.id;
$$;

create or replace function public.hub_lehrer_rangliste(p_klasse uuid, p_zeitraum text)
returns table (id uuid, vorname text, initial text, ausruestung jsonb, stand jsonb, sterne int, coins int, serie int)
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
        else coalesce((select sum(t.sterne + t.bonus)::int from public.themen_stand t where t.schueler_id = s.id), 0)
      end,
      coalesce(st.coins, 0),
      public.hub_serie_von(coalesce(st.lernstand, '{}'::jsonb))
    from public.klassen_schueler ks
    join public.schueler s on s.id = ks.schueler_id
    left join public.kind_spielstand st on st.schueler_id = s.id
    where ks.klasse_id = p_klasse;
end;
$$;

-- «Als Schüler ansehen»: auch die Bonussterne
create or replace function public.hub_ansicht(p_schueler uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := (select auth.uid());
  claims_vorher text := coalesce(current_setting('request.jwt.claims', true), '');
  sub_vorher text := coalesce(current_setting('request.jwt.claim.sub', true), '');
  ergebnis jsonb;
begin
  /* Nur eine Lehrperson, und nur für ihren eigenen Schüler */
  if ich is null
     or not exists (select 1 from public.lehrpersonen l where l.id = ich)
     or not exists (select 1 from public.schueler s where s.id = p_schueler and s.lehrperson_id = ich) then
    raise exception 'kein_eigenes_kind';
  end if;

  perform set_config('request.jwt.claims', json_build_object('sub', p_schueler, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', p_schueler::text, true);

  select jsonb_build_object(
    'kind', (select jsonb_build_object('id', s.id, 'vorname', s.vorname, 'initial', s.initial) from public.schueler s where s.id = p_schueler),
    'stand', (select coalesce(jsonb_agg(jsonb_build_object('thema', t.thema, 'sterne', t.sterne, 'prozent', t.prozent, 'bonus', t.bonus, 'bonus_ab', t.bonus_ab)), '[]'::jsonb)
              from public.themen_stand t where t.schueler_id = p_schueler),
    'grundkurse', to_jsonb(public.hub_meine_grundkurse()),
    'eigene', public.hub_kind_eigene_kurse(),
    'spielstand', (select to_jsonb(x) from public.hub_kind_spielstand() x limit 1),
    'farben', (select coalesce(jsonb_agg(to_jsonb(f)), '[]'::jsonb) from public.hub_kind_fachfarben() f),
    'ausgeblendet', public.hub_kind_ausgeblendet(),
    'kameraden', (select coalesce(jsonb_agg(to_jsonb(k)), '[]'::jsonb) from public.hub_kind_klassenkameraden() k),
    'rang_gesamt', (select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) from public.hub_kind_rangliste('gesamt') r),
    'rang_letzte30', (select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) from public.hub_kind_rangliste('letzte30') r),
    'beitraege', (select coalesce(jsonb_agg(to_jsonb(b)), '[]'::jsonb) from public.hub_kind_beitraege() b)
  ) into ergebnis;

  perform set_config('request.jwt.claims', claims_vorher, true);
  perform set_config('request.jwt.claim.sub', sub_vorher, true);
  return ergebnis;
end;
$$;

-- Live-Signal: auch bei einem Bonusstern
create or replace function public.hub_intern_sterne_signal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or new.sterne is distinct from old.sterne or new.bonus is distinct from old.bonus then
    insert into public.klassen_signal (klasse_id, geaendert)
      select ks.klasse_id, now() from public.klassen_schueler ks where ks.schueler_id = new.schueler_id
    on conflict (klasse_id) do update set geaendert = excluded.geaendert;
  end if;
  return null;
end;
$$;
