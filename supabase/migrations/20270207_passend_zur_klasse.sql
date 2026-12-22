-- Passend zur Klasse: Schulstufe, Sterne pro Thema und was die Klasse im Shop sieht.
-- Ist ein Kind in mehreren Klassen, gilt das Grosszügigere: die höchste Zahl Sterne, und im Shop fehlt nur, was alle seine Klassen ausblenden.
alter table public.klassen add column schulstufe text check (schulstufe in ('primar', 'sek', 'kanti'));
alter table public.klassen add column sterne_max int not null default 7 check (sterne_max between 1 and 7);

-- Einzelne Themen mit einer anderen Zahl als die Klasse
create table public.klassen_sterne (
  klasse_id uuid not null references public.klassen (id) on delete cascade,
  thema text not null check (char_length(thema) between 1 and 100),
  sterne int not null check (sterne between 1 and 7),
  primary key (klasse_id, thema)
);
alter table public.klassen_sterne enable row level security;
revoke all on public.klassen_sterne from anon, authenticated;
grant select on public.klassen_sterne to authenticated;
create policy "klassen_sterne_lesen" on public.klassen_sterne for select to authenticated
  using (exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid())));

-- Shop: Gegenstände ausblenden wie Themen. Das Objekt «gruselig» blendet alles Gruselige aus, auch was später dazukommt.
alter table public.klassen_ausgeblendet drop constraint klassen_ausgeblendet_art_check;
alter table public.klassen_ausgeblendet add constraint klassen_ausgeblendet_art_check check (art in ('thema', 'aufgabe', 'gegenstand'));
alter table public.shop_preise add column gruselig boolean not null default false;
update public.shop_preise set gruselig = true where gegenstand in ('figur-zombie', 'emote-tod');

-- ---------- Intern ----------
create function public.hub_intern_sterne_max(p_kind uuid, p_thema text)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(max(coalesce(e.sterne, k.sterne_max)), 7)
  from public.klassen_schueler ks
  join public.klassen k on k.id = ks.klasse_id
  left join public.klassen_sterne e on e.klasse_id = k.id and e.thema = p_thema
  where ks.schueler_id = p_kind
$$;

create function public.hub_intern_verborgen(p_kind uuid)
returns table (gegenstand text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.gegenstand
  from public.shop_preise p
  join public.klassen_ausgeblendet a on a.art = 'gegenstand' and (a.objekt = p.gegenstand or (a.objekt = 'gruselig' and p.gruselig))
  join public.klassen_schueler ks on ks.klasse_id = a.klasse_id and ks.schueler_id = p_kind
  group by p.gegenstand
  having count(distinct a.klasse_id) = (select count(*) from public.klassen_schueler m where m.schueler_id = p_kind)
$$;

-- Ändert sich die Zahl der Sterne, passt der Stand der Kinder dazu: Alle Sterne da = fertig (Bonusstern nach einer Woche), sonst geht es weiter.
create function public.hub_intern_sterne_angleichen(p_kinder uuid[])
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  with neu as (
    select t.schueler_id, t.thema, g.grenze,
      least(g.grenze, coalesce((select max(a.stufe) from public.aufgaben a where a.thema_id::text = t.thema), 7)) as fertig
    from public.themen_stand t
    cross join lateral (select public.hub_intern_sterne_max(t.schueler_id, t.thema) as grenze) g
    where t.schueler_id = any (p_kinder)
  )
  update public.themen_stand t set
    prozent = case when t.sterne >= neu.fertig then 100 when t.prozent >= 100 then 0 else t.prozent end,
    bonus_ab = case when t.sterne >= neu.grenze then coalesce(t.bonus_ab, (t.zuletzt at time zone 'Europe/Zurich')::date + 7) else t.bonus_ab end
  from neu
  where neu.schueler_id = t.schueler_id and neu.thema = t.thema
    and ((t.sterne >= neu.fertig) <> (t.prozent >= 100) or (t.sterne >= neu.grenze and t.bonus_ab is null))
$$;

create function public.hub_intern_klassenwechsel_sterne()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.hub_intern_sterne_angleichen(array[case when tg_op = 'DELETE' then old.schueler_id else new.schueler_id end]);
  return null;
end;
$$;
create trigger klassenwechsel_sterne after insert or delete on public.klassen_schueler
  for each row execute function public.hub_intern_klassenwechsel_sterne();

revoke all on function public.hub_intern_sterne_max(uuid, text) from public, anon, authenticated;
revoke all on function public.hub_intern_verborgen(uuid) from public, anon, authenticated;
revoke all on function public.hub_intern_sterne_angleichen(uuid[]) from public, anon, authenticated;
revoke all on function public.hub_intern_klassenwechsel_sterne() from public, anon, authenticated;

-- ---------- Einstellen (nur die eigene Lehrperson) ----------
-- Ohne Thema: die Zahl für die ganze Klasse. Mit Thema: nur dieses Thema (leer = wieder wie die Klasse).
create function public.hub_klasse_sterne_setzen(p_klasse uuid, p_thema text, p_sterne int)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.klassen k where k.id = p_klasse and k.lehrperson_id = (select auth.uid())) then
    raise exception 'klasse_unbekannt';
  end if;
  if p_thema is null then
    update public.klassen set sterne_max = p_sterne where id = p_klasse;
  elsif p_sterne is null then
    delete from public.klassen_sterne where klasse_id = p_klasse and thema = p_thema;
  else
    insert into public.klassen_sterne (klasse_id, thema, sterne) values (p_klasse, p_thema, p_sterne)
      on conflict (klasse_id, thema) do update set sterne = excluded.sterne;
  end if;
  perform public.hub_intern_sterne_angleichen(array(select ks.schueler_id from public.klassen_schueler ks where ks.klasse_id = p_klasse));
end;
$$;

-- Schulstufe wählen: setzt den Vorschlag für Sterne und Shop. Primar: 2 Sterne, nichts Gruseliges. Sek und Kanti: alles.
create function public.hub_klasse_schulstufe_setzen(p_klasse uuid, p_stufe text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if p_stufe is null or p_stufe not in ('primar', 'sek', 'kanti') then
    raise exception 'ungueltige_stufe';
  end if;
  perform public.hub_klasse_sterne_setzen(p_klasse, null, case p_stufe when 'primar' then 2 else 7 end);
  update public.klassen set schulstufe = p_stufe where id = p_klasse;
  if p_stufe = 'primar' then
    insert into public.klassen_ausgeblendet (klasse_id, art, objekt) values (p_klasse, 'gegenstand', 'gruselig') on conflict do nothing;
  else
    delete from public.klassen_ausgeblendet where klasse_id = p_klasse and art = 'gegenstand' and objekt = 'gruselig';
  end if;
end;
$$;
revoke execute on function public.hub_klasse_sterne_setzen(uuid, text, int) from public, anon;
revoke execute on function public.hub_klasse_schulstufe_setzen(uuid, text) from public, anon;
grant execute on function public.hub_klasse_sterne_setzen(uuid, text, int) to authenticated;
grant execute on function public.hub_klasse_schulstufe_setzen(uuid, text) to authenticated;

-- ---------- Für das Kind ----------
-- Dazu kommen: art «gegenstand» (im Shop nicht zu sehen) und art «sterne» (objekt «*» = alle Themen, sonst ein Thema; nur, wenn es nicht 7 sind)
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
  ) x;
$$;

-- ---------- Bestehende Funktionen, neu mit der Zahl der Sterne und dem Shop der Klasse ----------
create or replace function public.hub_runde_speichern(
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
  grenze int;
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

  -- So viele Sterne gibt es für dieses Kind in diesem Thema (Einstellung der Klasse)
  grenze := public.hub_intern_sterne_max(ich, p_thema);
  hoechste := least(hoechste, grenze);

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
  -- Bonusstern: alle Sterne sind da und die Woche ist vorbei
  gibt_bonus := makellos and alt.sterne >= grenze and alt.bonus_ab is not null and heute >= alt.bonus_ab;

  if gibt_stern then
    alt.sterne := alt.sterne + 1;
    alt.prozent := case when alt.sterne >= hoechste then 100 else 0 end;
    alt.runden_ohne_stern := 0;
    if alt.sterne >= grenze then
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

create or replace function public.hub_truhe_oeffnen(p_id bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  truhe public.kind_truhen;
  stand public.kind_spielstand;
  ton boolean;
begin
  select * into truhe from public.kind_truhen t where t.id = p_id and t.schueler_id = ich for update;
  if not found then return null; end if;
  if truhe.geoeffnet is null then
    perform public.hub_intern_spielstand(ich);
    select * into stand from public.kind_spielstand s where s.schueler_id = ich for update;
    truhe.coins := case truhe.art
      when 'holz' then 100 + 10 * floor(random() * 21)::int
      when 'silber' then 800 + 50 * floor(random() * 15)::int
      else 3000 + 100 * floor(random() * 21)::int end;
    if random() < (case truhe.art when 'silber' then 0.15 when 'gold' then 0.5 else 0 end) then
      -- Sind Töne in der Klasse ausgeschaltet, gibt es keine Sound-Pakete
      select coalesce(bool_and(k.sounds_erlaubt), true) into ton
        from public.klassen_schueler ks join public.klassen k on k.id = ks.klasse_id where ks.schueler_id = ich;
      select p.gegenstand into truhe.gegenstand from public.shop_preise p
        where p.quelle = 'shop' and p.gegenstand <> all (stand.besitz)
          and p.gegenstand not in ('namen-minze', 'namen-feuer', 'namen-regenbogen') -- alte Einträge, die es im Shop nicht mehr gibt
          and (ton or p.kategorie <> 'sound')
          and p.gegenstand not in (select v.gegenstand from public.hub_intern_verborgen(ich) v)
          and p.preis between case truhe.art when 'gold' then 5000 else 1 end and case truhe.art when 'gold' then 35000 else 10000 end
        order by random() limit 1;
    end if;
    if truhe.art = 'gold' and random() < 0.25 and public.hub_intern_booster_geben(ich, 3, 'truhe/' || truhe.id) then
      truhe.booster := 3;
    end if;
    update public.kind_truhen t set geoeffnet = now(), coins = truhe.coins, gegenstand = truhe.gegenstand, booster = truhe.booster where t.id = p_id;
    if truhe.gegenstand is not null then
      update public.kind_spielstand s set besitz = s.besitz || truhe.gegenstand where s.schueler_id = ich;
    end if;
    perform public.hub_intern_coins_buchen(ich, truhe.coins, 'truhe', truhe.art);
  end if;
  select * into stand from public.kind_spielstand s where s.schueler_id = ich;
  return jsonb_build_object('coins', truhe.coins, 'gegenstand', truhe.gegenstand, 'booster', truhe.booster, 'kontostand', stand.coins, 'besitz', to_jsonb(stand.besitz));
end;
$$;

create or replace function public.hub_shop_kaufen(p_gegenstand text)
returns table (coins int, besitz text[])
language plpgsql
volatile
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  ich uuid := public.hub_intern_ich_kind();
  stand public.kind_spielstand;
  ware public.shop_preise;
begin
  select * into ware from public.shop_preise p where p.gegenstand = p_gegenstand;
  if not found or ware.quelle = 'basis' then
    return;
  end if;
  stand := public.hub_intern_spielstand(ich);
  if exists (select 1 from public.hub_intern_verborgen(ich) v where v.gegenstand = p_gegenstand) then
    return;
  end if;
  if p_gegenstand = any(stand.besitz) or stand.coins < ware.preis then
    return;
  end if;
  update public.kind_spielstand s set besitz = s.besitz || p_gegenstand where s.schueler_id = ich;
  perform public.hub_intern_coins_buchen(ich, -ware.preis, 'kauf', p_gegenstand);
  return query select s.coins, s.besitz from public.kind_spielstand s where s.schueler_id = ich;
end;
$$;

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

create or replace function public.hub_intern_auftrag_fertig(p_kind uuid, p_auftrag jsonb)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case p_auftrag ->> 'bereich'
    when 'sidequests' then exists (
      select 1 from public.themen_stand t
      where t.schueler_id = p_kind and t.thema = p_auftrag ->> 'thema' and t.sterne >= least((p_auftrag ->> 'stufe')::int, public.hub_intern_sterne_max(p_kind, t.thema)))
    when 'lernen' then
      exists (select 1 from public.lektion_ereignisse e where e.schueler_id = p_kind and e.lektion = p_auftrag ->> 'lektion' and e.art = 'kontrolle')
      or exists (select 1 from public.lektion_laeufe l where l.schueler_id = p_kind and l.lektion = p_auftrag ->> 'lektion' and l.kontrolle_ergebnis <> '{}'::jsonb)
    else false end
$$;
