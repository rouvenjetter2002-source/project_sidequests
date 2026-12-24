-- Ein Schülerkonto für mehrere Lehrpersonen.
-- Das Kind tritt mit dem Klassen-Code einer weiteren Klasse bei, die Lehrperson dieser Klasse nimmt es an.
--   Erste Lehrperson (schueler.lehrperson_id): verwaltet das Konto (Name, Passwort, Ausnahmen) und sieht alles.
--   Weitere Lehrpersonen: sehen das Kind in ihrer Klasse, aber nur die Kurse, die sie in einer Klasse des Kindes eingeschaltet haben.

-- ---------- Wer darf was sehen? ----------
-- Gehört das Kind zu mir (eigenes Konto oder in einer meiner Klassen)?
create function public.hub_mein_kind(p_kind uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.schueler s where s.id = p_kind and s.lehrperson_id = (select auth.uid()))
    or exists (select 1 from public.klassen_schueler ks join public.klassen k on k.id = ks.klasse_id
               where ks.schueler_id = p_kind and k.lehrperson_id = (select auth.uid()));
$$;

-- Darf ich den Fortschritt dieses Kindes in diesem Fach sehen? (Fach = Grundkurs oder Kennung eines eigenen Kurses)
create function public.hub_darf_fach(p_kind uuid, p_fach text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.schueler s where s.id = p_kind and s.lehrperson_id = (select auth.uid()))
    or exists (select 1 from public.klassen_schueler ks join public.klassen k on k.id = ks.klasse_id join public.klassen_kurse kk on kk.klasse_id = k.id
               where ks.schueler_id = p_kind and k.lehrperson_id = (select auth.uid()) and coalesce(kk.grundkurs, kk.kurs_id::text) = p_fach);
$$;

-- Intern: Was die Lehrperson dieser Klasse sieht. Eigenes Kind: eine Zeile mit fach = null (alles). Sonst eine Zeile pro erlaubtem Fach.
create function public.hub_intern_sicht(p_klasse uuid)
returns table (schueler_id uuid, fach text)
language sql
stable
security definer
set search_path = ''
as $$
  select ks.schueler_id, null::text
  from public.klassen k join public.klassen_schueler ks on ks.klasse_id = k.id join public.schueler s on s.id = ks.schueler_id
  where k.id = p_klasse and s.lehrperson_id = k.lehrperson_id
  union
  select ks.schueler_id, coalesce(kk.grundkurs, kk.kurs_id::text)
  from public.klassen k join public.klassen_schueler ks on ks.klasse_id = k.id join public.schueler s on s.id = ks.schueler_id
  join public.klassen_schueler alle on alle.schueler_id = ks.schueler_id
  join public.klassen meine on meine.id = alle.klasse_id and meine.lehrperson_id = k.lehrperson_id
  join public.klassen_kurse kk on kk.klasse_id = meine.id
  where k.id = p_klasse and s.lehrperson_id <> k.lehrperson_id;
$$;

-- Intern: «Anna Keller» -> «A. Keller»
create function public.hub_intern_lehrername(p_lehrperson uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select left(l.vorname, 1) || '. ' || l.nachname from public.lehrpersonen l where l.id = p_lehrperson;
$$;

revoke all on function public.hub_mein_kind(uuid), public.hub_darf_fach(uuid, text) from public, anon;
grant execute on function public.hub_mein_kind(uuid), public.hub_darf_fach(uuid, text) to authenticated;
revoke all on function public.hub_intern_sicht(uuid), public.hub_intern_lehrername(uuid) from public, anon, authenticated;

-- ---------- Leserechte auf den Tabellen ----------
drop policy "schueler_lesen" on public.schueler;
create policy "schueler_lesen" on public.schueler
  for select to authenticated using (id = (select auth.uid()) or lehrperson_id = (select auth.uid()) or public.hub_mein_kind(id));

-- Ein Kind, das schon in einer meiner Klassen ist, darf ich auch in eine andere meiner Klassen nehmen
drop policy "zuordnung_erstellen" on public.klassen_schueler;
create policy "zuordnung_erstellen" on public.klassen_schueler
  for insert to authenticated with check (
    exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
    and public.hub_mein_kind(schueler_id)
  );

drop policy "themen_stand_lesen" on public.themen_stand;
create policy "themen_stand_lesen" on public.themen_stand
  for select to authenticated using (schueler_id = (select auth.uid()) or public.hub_darf_fach(schueler_id, fach));

drop policy "protokoll_lesen" on public.aufgaben_protokoll;
create policy "protokoll_lesen" on public.aufgaben_protokoll
  for select to authenticated using (public.hub_darf_fach(schueler_id, fach));

-- Coins-Verlauf: weitere Lehrpersonen sehen nur, was Lehrpersonen gegeben oder abgezogen haben
drop policy "buchungen_lesen" on public.coins_buchungen;
create policy "buchungen_lesen" on public.coins_buchungen
  for select to authenticated using (
    schueler_id = (select auth.uid())
    or exists (select 1 from public.schueler s where s.id = schueler_id and s.lehrperson_id = (select auth.uid()))
    or (grund = 'lehrperson' and public.hub_mein_kind(schueler_id))
  );

-- Statistik zu eigenen Aufgaben: alle Kinder in meinen Klassen
drop policy "statistik_lesen" on public.aufgaben_statistik;
create policy "statistik_lesen" on public.aufgaben_statistik
  for select to authenticated using (
    public.hub_mein_kind(schueler_id)
    and exists (select 1 from public.aufgaben a join public.themen t on t.id = a.thema_id join public.kurse k on k.id = t.kurs_id
                where a.id = aufgabe_id and k.lehrperson_id = (select auth.uid()))
  );
create or replace function public.hub_aufgabe_statistik(p_aufgabe uuid, p_richtig boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  /* Nur Aufgaben der eigenen Lehrpersonen zählen; alles andere wird still übergangen */
  if p_richtig is null or not exists (
    select 1 from public.schueler s
    join public.kurse k on k.lehrperson_id = s.lehrperson_id
      or k.lehrperson_id in (select kl.lehrperson_id from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id where ks.schueler_id = s.id)
    join public.themen t on t.kurs_id = k.id
    join public.aufgaben a on a.thema_id = t.id
    where s.id = ich and a.id = p_aufgabe) then
    return;
  end if;
  insert into public.aufgaben_statistik as x (aufgabe_id, schueler_id, richtig, falsch, zuletzt_richtig)
  values (p_aufgabe, ich, case when p_richtig then 1 else 0 end, case when p_richtig then 0 else 1 end, p_richtig)
  on conflict (aufgabe_id, schueler_id) do update
    set richtig = x.richtig + excluded.richtig, falsch = x.falsch + excluded.falsch,
        zuletzt_richtig = excluded.zuletzt_richtig, zuletzt = now();
end;
$$;


-- ---------- Listen der Lehrperson ----------
-- Neu: konto_bei = Lehrperson, die das Konto verwaltet (leer = ich). Fremde Startpasswörter und fremde Klassen bleiben verborgen.
drop function public.hub_schueler_liste(uuid);
create function public.hub_schueler_liste(p_klasse uuid default null)
returns table (id uuid, vorname text, initial text, benutzername text, startpasswort text, klassen uuid[], konto_bei text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not exists (select 1 from public.lehrpersonen l where l.id = ich) then
    raise exception 'keine_lehrperson';
  end if;
  if p_klasse is not null and not exists (select 1 from public.klassen k where k.id = p_klasse and k.lehrperson_id = ich) then
    raise exception 'fremde_klasse';
  end if;
  return query
    with zuteilung as (
      select ks.schueler_id, array_agg(ks.klasse_id) as ids
      from public.klassen_schueler ks join public.klassen k on k.id = ks.klasse_id
      where k.lehrperson_id = ich group by ks.schueler_id
    )
    select s.id, s.vorname, s.initial, s.benutzername,
      case when sp.verschluesselt is null or s.lehrperson_id <> ich then null
           else extensions.pgp_sym_decrypt(sp.verschluesselt, public.hub_intern_schluessel()) end,
      coalesce(z.ids, '{}'),
      case when s.lehrperson_id <> ich then public.hub_intern_lehrername(s.lehrperson_id) end
    from public.schueler s
    left join zuteilung z on z.schueler_id = s.id
    left join public.schueler_startpasswoerter sp on sp.schueler_id = s.id
    where (s.lehrperson_id = ich or z.ids is not null)
      and (p_klasse is null or p_klasse = any (z.ids))
    order by lower(s.vorname), s.initial, s.benutzername;
end;
$$;
revoke execute on function public.hub_schueler_liste(uuid) from public, anon;
grant execute on function public.hub_schueler_liste(uuid) to authenticated;
create or replace function public.hub_coins_liste()
returns table (schueler_id uuid, coins int)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, coalesce(st.coins, 0)
  from public.schueler s
  left join public.kind_spielstand st on st.schueler_id = s.id
  where public.hub_mein_kind(s.id);
$$;

create or replace function public.hub_coins_geben(p_schueler uuid, p_betrag int)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not public.hub_mein_kind(p_schueler) then
    raise exception 'kein_eigenes_kind';
  end if;
  if p_betrag is null or p_betrag = 0 or p_betrag < -100000 or p_betrag > 100000 then
    raise exception 'ungueltiger_betrag';
  end if;
  return public.hub_intern_coins_buchen(p_schueler, p_betrag, 'lehrperson', case when p_betrag > 0 then 'Von der Lehrperson' else 'Abzug der Lehrperson' end);
end;
$$;

create or replace function public.hub_kind_runden(p_schueler uuid, p_limit int default 20)
returns table (fach text, thema text, richtig int, gesamt int, stern boolean, fehler jsonb, zeit timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.hub_mein_kind(p_schueler) then
    raise exception 'kein_eigenes_kind';
  end if;
  return query
    select r.fach, r.thema, r.richtig, r.gesamt, r.stern, r.fehler, r.erstellt_am
    from public.runden r where r.schueler_id = p_schueler and public.hub_darf_fach(p_schueler, r.fach)
    order by r.erstellt_am desc limit least(greatest(p_limit, 1), 100);
end;
$$;

create or replace function public.hub_kind_runden_voll(p_schueler uuid, p_limit int default 1000)
returns table (fach text, thema text, richtig int, gesamt int, stern boolean, fehler jsonb, zeit timestamptz, stufe int, sekunden int)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  if not public.hub_mein_kind(p_schueler) then
    raise exception 'kein_eigenes_kind';
  end if;
  return query
    select r.fach, r.thema, r.richtig, r.gesamt, r.stern, r.fehler, r.erstellt_am, r.stufe::int, r.sekunden::int
    from public.runden r where r.schueler_id = p_schueler and public.hub_darf_fach(p_schueler, r.fach)
    order by r.erstellt_am desc limit least(greatest(p_limit, 1), 2000);
end;
$$;

create or replace function public.hub_hilfe_liste()
returns table (klasse_id uuid, schueler_id uuid, gruende text[])
language sql
stable
security definer
set search_path = ''
as $$
  select x.klasse_id, x.schueler_id, array_remove(array[case when x.runden then 'runden' end, case when x.inaktiv then 'inaktiv' end], null)
  from (
    select ks.klasse_id, ks.schueler_id, s.zuletzt_aktiv < now() - interval '5 days' as inaktiv,
      exists (select 1 from public.themen_stand t where t.schueler_id = ks.schueler_id and t.runden_ohne_stern >= 3 and public.hub_darf_fach(ks.schueler_id, t.fach)) as runden
    from public.klassen k
    join public.klassen_schueler ks on ks.klasse_id = k.id
    join public.schueler s on s.id = ks.schueler_id
    where k.lehrperson_id = (select auth.uid())
  ) x
  where x.runden or x.inaktiv;
$$;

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
    left join public.runden r on r.schueler_id = ks.schueler_id and public.hub_darf_fach(r.schueler_id, r.fach)
    where ks.klasse_id = p_klasse
    group by ks.schueler_id;
end;
$$;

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
    join public.hub_intern_sicht(p_klasse) v on v.schueler_id = r.schueler_id and (v.fach is null or v.fach = r.fach)
    cross join lateral jsonb_array_elements(r.fehler) f(e)
    where coalesce(nullif(f.e ->> 'vorlage', ''), f.e ->> 'id') is not null
    group by 1
    order by count(*) desc, 1
    limit least(greatest(p_limit, 1), 50);
end;
$$;

create or replace function public.hub_runden_stand_kurs(p_klasse uuid)
returns table (schueler_id uuid, fach text, runden bigint, richtig bigint, gesamt bigint, letzte timestamptz, ohne_stern int)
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
    select r.schueler_id, r.fach, count(*), sum(r.richtig)::bigint, sum(r.gesamt)::bigint, max(r.erstellt_am),
           coalesce((select max(t.runden_ohne_stern) from public.themen_stand t where t.schueler_id = r.schueler_id and t.fach = r.fach), 0)::int
    from public.runden r
    join public.hub_intern_sicht(p_klasse) v on v.schueler_id = r.schueler_id and (v.fach is null or v.fach = r.fach)
    group by r.schueler_id, r.fach;
end;
$$;

create or replace function public.hub_solo_stand(p_klasse uuid)
returns table (schueler_id uuid, thema text, sterne int, richtig int, gesamt int, stern boolean, zuletzt timestamptz)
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
    select distinct on (r.schueler_id, r.thema)
           r.schueler_id, r.thema, coalesce(t.sterne, 0), r.richtig, r.gesamt, r.stern, r.erstellt_am
    from public.runden r
    join public.hub_intern_sicht(p_klasse) v on v.schueler_id = r.schueler_id and (v.fach is null or v.fach = r.fach)
    left join public.themen_stand t on t.schueler_id = r.schueler_id and t.thema = r.thema
    -- Bei gleicher Zeit (nur im Test möglich) gilt die zuletzt eingefügte Runde
    order by r.schueler_id, r.thema, r.erstellt_am desc, r.ctid desc;
end;
$$;

-- Alle Lektionen gehören heute zu Mathe. Kommt ein anderes Fach dazu, muss hier das Fach der Lektion stehen.
create or replace function public.hub_lektionen_stand(p_klasse uuid)
returns table (
  schueler_id uuid, lektion text, niveau text, checkin text,
  checkin_ergebnis jsonb, kontrolle_ergebnis jsonb, prozent int, erledigt boolean, aktualisiert timestamptz,
  grundlagen jsonb, kontrolle_zahlen jsonb, stationen jsonb
)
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
    select l.schueler_id, l.lektion, l.niveau, l.checkin, l.checkin_ergebnis, l.kontrolle_ergebnis, l.prozent, l.erledigt, l.aktualisiert,
           l.grundlagen, l.kontrolle_zahlen, l.stationen
    from public.lektion_laeufe l
    join public.hub_intern_sicht(p_klasse) v on v.schueler_id = l.schueler_id and (v.fach is null or v.fach = 'mathe');
end;
$$;

create or replace function public.aktivitaet_von(p_klasse uuid)
 RETURNS TABLE(schueler_id uuid, zeit timestamp with time zone, art text, thema text, lektion text, lernziel text, richtig integer, gesamt integer, stern boolean, gegner text, ausgang text, betrag integer, grund text, bemerkung text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with kinder as (select ks.schueler_id from public.klassen_schueler ks where ks.klasse_id = p_klasse),
  namen as (select s.id, s.vorname || ' ' || s.initial || '.' as name from public.schueler s)
  -- Solo-Runden
  select r.schueler_id, r.erstellt_am, 'solo'::text, r.thema, null::text, null::text, r.richtig, r.gesamt, r.stern, null::text, null::text, null::int, null::text, null::text
    from public.runden r join public.hub_intern_sicht(p_klasse) v on v.schueler_id = r.schueler_id and (v.fach is null or v.fach = r.fach)
  union all
  -- Lektionen
  select e.schueler_id, e.zeit, e.art, null, e.lektion, e.lernziel, e.richtig, e.gesamt, null, null, null, null, null, null
    from public.lektion_ereignisse e join public.hub_intern_sicht(p_klasse) v on v.schueler_id = e.schueler_id and (v.fach is null or v.fach = 'mathe')
  union all
  -- Live-Duelle, je eine Zeile pro beteiligtes Kind
  select x.kind, l.beendet, 'duell', l.thema, null, null, x.meine, x.andere, null, n.name,
         case when l.ausgang = 'gleich' then 'gleich' when l.ausgang = x.rolle then 'gewonnen' else 'verloren' end,
         case when l.ausgang = x.rolle then l.coins else null end, null, null
    from public.live_duelle l
    cross join lateral (values
      (l.herausforderer_id, l.gegner_id, 'herausforderer', l.punkte_h, l.punkte_g),
      (l.gegner_id, l.herausforderer_id, 'gegner', l.punkte_g, l.punkte_h)
    ) as x(kind, anderes, rolle, meine, andere)
    left join namen n on n.id = x.anderes
    join public.hub_intern_sicht(p_klasse) v on v.schueler_id = x.kind and (v.fach is null or v.fach = l.fach)
    where l.status = 'fertig' and l.beendet is not null
  union all
  -- Coins (Duell-Coins stehen schon beim Duell)
  select b.schueler_id, b.zeit, 'coins', null, null, null, null, null, null, null, null, b.betrag, b.grund, b.bemerkung
    from public.coins_buchungen b
    where (b.grund in ('lehrperson', 'quiz') or b.schueler_id in (select v.schueler_id from public.hub_intern_sicht(p_klasse) v where v.fach is null)) and b.grund in ('aufgaben', 'kauf', 'lehrperson', 'hinweis', 'quiz', 'quest', 'truhe') and b.schueler_id in (select k.schueler_id from kinder k)
$function$;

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
        where r.schueler_id in (select k.schueler_id from kinder k) and public.hub_darf_fach(r.schueler_id, r.fach) and r.erstellt_am between p_von and p_bis
      union all
      select a.schueler_id, a.zeit, a.art, a.thema, a.lektion, a.richtig, a.gesamt, a.stern, null::int, null::int, a.gegner, a.ausgang
        from public.aktivitaet_von(p_klasse) a
        where a.art not in ('solo', 'coins') and a.zeit between p_von and p_bis
    ) x
    order by x.zeit desc
    limit 3000;
end;
$$;

create or replace function public.hub_klassen_hinweise()
returns table (klasse_id uuid, art text, anzahl int, von int, ziel text, kinder uuid[], titel text, datum date)
language sql
stable
security definer
set search_path = ''
as $$
  with heute as (select (now() at time zone 'Europe/Zurich')::date as tag),
  mitglied as (
    select ks.klasse_id, ks.schueler_id, s.erstellt_am, count(*) over (partition by ks.klasse_id)::int as gross
    from public.klassen k
    join public.klassen_schueler ks on ks.klasse_id = k.id
    join public.schueler s on s.id = ks.schueler_id
    where k.lehrperson_id = (select auth.uid())
  ),
  seit as (
    select k.id as klasse_id, a.art, greatest(coalesce(g.zeit, '-infinity'::timestamptz), now() - interval '14 days') as ab
    from public.klassen k
    cross join (values ('kontrolle'), ('fehler')) a(art)
    left join public.klassen_gesehen g on g.klasse_id = k.id and g.art = a.art
    where k.lehrperson_id = (select auth.uid())
  ),
  kontrollen as (
    select m.klasse_id, m.gross, e.schueler_id, e.lektion, max(e.zeit) as zeit
    from mitglied m
    join seit on seit.klasse_id = m.klasse_id and seit.art = 'kontrolle'
    join public.lektion_ereignisse e on e.schueler_id = m.schueler_id and e.art = 'kontrolle' and e.zeit > seit.ab and public.hub_darf_fach(e.schueler_id, 'mathe')
    group by 1, 2, 3, 4
  ),
  fehler as (
    select m.klasse_id, m.gross, p.vorlage, count(distinct p.schueler_id)::int as n, array_agg(distinct p.schueler_id) as kinder
    from mitglied m
    join seit on seit.klasse_id = m.klasse_id and seit.art = 'fehler'
    join public.aufgaben_protokoll p on p.schueler_id = m.schueler_id and p.ergebnis = 'falsch' and p.vorlage <> '' and p.erstellt_am > seit.ab and public.hub_darf_fach(p.schueler_id, p.fach)
    group by 1, 2, 3
    having count(distinct p.schueler_id) >= greatest(3, ceil(m.gross / 4.0))
  ),
  geuebt as (
    select m.klasse_id, m.gross, m.schueler_id,
      (greatest(
        m.erstellt_am,
        (select max(r.erstellt_am) from public.runden r where r.schueler_id = m.schueler_id),
        (select max(l.aktualisiert) from public.lektion_laeufe l where l.schueler_id = m.schueler_id),
        (select max(t.zuletzt) from public.kind_tage t where t.schueler_id = m.schueler_id)
      ) at time zone 'Europe/Zurich')::date as zuletzt
    from mitglied m
  ),
  pause as (
    select g.klasse_id, g.gross, g.schueler_id
    from geuebt g, heute
    where g.zuletzt <= heute.tag - 7
      and not exists (select 1 from public.ferien f where f.lehrperson_id = (select auth.uid()) and heute.tag between f.von and f.bis)
      -- Jeder Tag zählt, nur Ferientage nicht. Länger als 120 Tage zurück muss man nicht zählen.
      and (
        select count(*) from generate_series(greatest(g.zuletzt, heute.tag - 120) + 1, heute.tag, interval '1 day') d(tag)
        where not exists (select 1 from public.ferien f where f.lehrperson_id = (select auth.uid()) and d.tag::date between f.von and f.bis)
      ) >= 7
  ),
  -- Heute oder morgen fällige Aufträge: Kinder, die noch nicht fertig sind
  auftraege as (
    select m.klasse_id, m.gross, a.id, a.text, a.datum, count(*)::int as n, array_agg(m.schueler_id) as kinder
    from mitglied m
    join public.klassen_aktuelles a on a.klasse_id = m.klasse_id and a.art = 'auftrag'
    cross join heute
    where a.datum between heute.tag and heute.tag + 1
      and (a.empfaenger is null or m.schueler_id = any (a.empfaenger))
      and (a.sichtbar_ab is null or a.sichtbar_ab <= heute.tag)
      and (a.sichtbar_bis is null or a.sichtbar_bis >= heute.tag)
      and public.hub_intern_auftrag_gilt(m.schueler_id, a.auftrag)
      and not public.hub_intern_auftrag_fertig(m.schueler_id, a.auftrag)
    group by 1, 2, 3, 4, 5
  )
  select k.klasse_id, 'kontrolle', count(*)::int, k.gross, (array_agg(k.lektion order by k.zeit desc))[1], array_agg(distinct k.schueler_id), null::text, null::date
    from kontrollen k group by k.klasse_id, k.gross
  union all
  (select distinct on (f.klasse_id) f.klasse_id, 'fehler', f.n, f.gross, f.vorlage, f.kinder, null, null
    from fehler f order by f.klasse_id, f.n desc, f.vorlage)
  union all
  select p.klasse_id, 'pause', count(*)::int, p.gross, null, array_agg(p.schueler_id), null, null
    from pause p group by p.klasse_id, p.gross
  union all
  (select distinct on (a.klasse_id) a.klasse_id, 'auftrag', a.n, a.gross, a.id::text, a.kinder, a.text, a.datum
    from auftraege a order by a.klasse_id, a.datum, a.n desc, a.id)
$$;


-- ---------- Rangliste: Das Kind wählt die Klasse ----------
-- Rangliste: an, sobald sie in einer Klasse an ist (gezeigt werden nur Klassen, in denen sie an ist). Duelle: aus, sobald in einer Klasse aus.
create or replace function public.hub_intern_wettbewerb(p_kind uuid, out rangliste boolean, out duelle boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(bool_or(kl.rangliste_an), true), coalesce(bool_and(kl.duelle_an), true)
  from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id where ks.schueler_id = p_kind;
$$;


drop function public.hub_kind_rangliste(text);
create function public.hub_kind_rangliste(p_zeitraum text, p_klasse uuid default null)
returns table (id uuid, vorname text, initial text, ausruestung jsonb, stand jsonb, sterne int, ich boolean, klasse_name text, coins int, serie int, klasse_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  with meine as (
    select kl.id, kl.name
    from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id
    where ks.schueler_id = (select auth.uid()) and kl.rangliste_an and (p_klasse is null or kl.id = p_klasse)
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
    (public.hub_intern_flamme(s.id) ->> 'wochen')::int,
    m.id
  from meine m
  join public.klassen_schueler ks on ks.klasse_id = m.id
  join public.schueler s on s.id = ks.schueler_id
  left join public.kind_spielstand st on st.schueler_id = s.id;
$$;
revoke execute on function public.hub_kind_rangliste(text, uuid) from public, anon;
grant execute on function public.hub_kind_rangliste(text, uuid) to authenticated;

-- ---------- «Als Schüler ansehen»: nur die erste Lehrperson, und ohne Inhalte aus Klassen anderer Lehrpersonen ----------
create or replace function public.hub_ansicht(p_schueler uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  lehrer uuid := (select auth.uid());
  claims_vorher text := coalesce(current_setting('request.jwt.claims', true), '');
  sub_vorher text := coalesce(current_setting('request.jwt.claim.sub', true), '');
  ergebnis jsonb;
  klasse uuid;
begin
  /* Nur eine Lehrperson, und nur für ihren eigenen Schüler */
  if lehrer is null
     or not exists (select 1 from public.lehrpersonen l where l.id = lehrer)
     or not exists (select 1 from public.schueler s where s.id = p_schueler and s.lehrperson_id = lehrer) then
    raise exception 'kein_eigenes_kind';
  end if;

  select k.id into klasse from public.klassen_schueler ks join public.klassen k on k.id = ks.klasse_id
    where ks.schueler_id = p_schueler and k.lehrperson_id = lehrer and k.rangliste_an order by k.erstellt_am limit 1;

  perform set_config('request.jwt.claims', json_build_object('sub', p_schueler, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', p_schueler::text, true);

  select jsonb_build_object(
    'kind', (select jsonb_build_object('id', s.id, 'vorname', s.vorname, 'initial', s.initial) from public.schueler s where s.id = p_schueler),
    'stand', (select coalesce(jsonb_agg(jsonb_build_object('thema', t.thema, 'sterne', t.sterne, 'prozent', t.prozent, 'bonus', t.bonus, 'bonus_ab', t.bonus_ab)), '[]'::jsonb)
              from public.themen_stand t where t.schueler_id = p_schueler),
    'grundkurse', to_jsonb(public.hub_meine_grundkurse()),
    'eigene', (select coalesce(jsonb_agg(e.kurs order by e.nr), '[]'::jsonb) from jsonb_array_elements(public.hub_kind_eigene_kurse()) with ordinality e(kurs, nr)
               where exists (select 1 from public.kurse ku where ku.id::text = e.kurs ->> 'id' and ku.lehrperson_id = lehrer)),
    'spielstand', (select to_jsonb(x) from public.hub_kind_spielstand() x limit 1),
    'farben', (select coalesce(jsonb_agg(to_jsonb(f)), '[]'::jsonb) from public.hub_kind_fachfarben() f),
    'ausgeblendet', public.hub_kind_ausgeblendet(),
    'kameraden', (select coalesce(jsonb_agg(to_jsonb(k)), '[]'::jsonb) from public.hub_kind_klassenkameraden() k
                  where exists (select 1 from public.klassen_schueler a join public.klassen_schueler b on b.klasse_id = a.klasse_id join public.klassen kl on kl.id = a.klasse_id
                                where a.schueler_id = p_schueler and b.schueler_id = k.id and kl.lehrperson_id = lehrer)),
    'rang_gesamt', (select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) from public.hub_kind_rangliste('gesamt', klasse) r where klasse is not null),
    'rang_letzte30', (select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) from public.hub_kind_rangliste('letzte30', klasse) r where klasse is not null),
    'beitraege', (select coalesce(jsonb_agg(to_jsonb(b)), '[]'::jsonb) from public.hub_kind_beitraege() b
                  where exists (select 1 from public.klassen_aktuelles a join public.klassen kl on kl.id = a.klasse_id where a.id = b.id and kl.lehrperson_id = lehrer))
  ) into ergebnis;

  perform set_config('request.jwt.claims', claims_vorher, true);
  perform set_config('request.jwt.claim.sub', sub_vorher, true);
  return ergebnis;
end;
$$;

create or replace function public.hub_ansicht_auftraege(p_schueler uuid)
returns table (id uuid, datum date, auftrag jsonb)
language sql
stable
security definer
set search_path = ''
as $$
  select a.* from public.hub_intern_auftraege(p_schueler) a
  where exists (select 1 from public.schueler s where s.id = p_schueler and s.lehrperson_id = (select auth.uid()))
    and exists (select 1 from public.klassen_aktuelles e join public.klassen kl on kl.id = e.klasse_id where e.id = a.id and kl.lehrperson_id = (select auth.uid()))
$$;


-- ---------- Beitreten: Anfragen ----------
create table public.klassen_anfragen (
  klasse_id uuid not null references public.klassen(id) on delete cascade,
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  erstellt_am timestamptz not null default now(),
  primary key (klasse_id, schueler_id)
);
create index klassen_anfragen_schueler on public.klassen_anfragen (schueler_id);
-- Kein direkter Zugriff, nur über die Funktionen unten
alter table public.klassen_anfragen enable row level security;
revoke all on public.klassen_anfragen from public, anon, authenticated;

-- Kind: eigene Klassen und offene Anfragen
create function public.hub_kind_klassen()
returns table (id uuid, name text, lehrperson text, wartet boolean, rangliste boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select k.id, k.name, public.hub_intern_lehrername(k.lehrperson_id), x.wartet, k.rangliste_an and not x.wartet
  from (
    select ks.klasse_id, false as wartet from public.klassen_schueler ks where ks.schueler_id = (select auth.uid())
    union all
    select a.klasse_id, true from public.klassen_anfragen a where a.schueler_id = (select auth.uid())
  ) x
  join public.klassen k on k.id = x.klasse_id
  order by x.wartet, k.erstellt_am;
$$;

-- Kind: mit dem Klassen-Code anfragen. Antwort: gesendet, wartet (schon angefragt), dabei (schon in der Klasse), unbekannt oder zu_viele
create function public.hub_kind_klasse_beitreten(p_code text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  klasse uuid;
begin
  select k.id into klasse from public.klassen k where k.code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  if klasse is null then return 'unbekannt'; end if;
  if exists (select 1 from public.klassen_schueler ks where ks.klasse_id = klasse and ks.schueler_id = ich) then return 'dabei'; end if;
  if exists (select 1 from public.klassen_anfragen a where a.klasse_id = klasse and a.schueler_id = ich) then return 'wartet'; end if;
  if (select count(*) from public.klassen_anfragen a where a.schueler_id = ich) >= 5 then return 'zu_viele'; end if;
  insert into public.klassen_anfragen (klasse_id, schueler_id) values (klasse, ich) on conflict do nothing;
  return 'gesendet';
end;
$$;

-- Lehrperson: offene Anfragen einer eigenen Klasse
create function public.hub_klassen_anfragen(p_klasse uuid)
returns table (id uuid, vorname text, initial text, konto_bei text)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, s.vorname, s.initial, case when s.lehrperson_id <> k.lehrperson_id then public.hub_intern_lehrername(s.lehrperson_id) end
  from public.klassen k
  join public.klassen_anfragen a on a.klasse_id = k.id
  join public.schueler s on s.id = a.schueler_id
  where k.id = p_klasse and k.lehrperson_id = (select auth.uid())
  order by a.erstellt_am, lower(s.vorname);
$$;

-- Lehrperson: Anfragen annehmen oder ablehnen. Nur wer wirklich angefragt hat, kommt in die Klasse.
create function public.hub_anfragen_beantworten(p_klasse uuid, p_schueler uuid[], p_annehmen boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if p_annehmen is null or not exists (select 1 from public.klassen k where k.id = p_klasse and k.lehrperson_id = (select auth.uid())) then
    raise exception 'klasse_unbekannt';
  end if;
  with weg as (
    delete from public.klassen_anfragen a where a.klasse_id = p_klasse and a.schueler_id = any (p_schueler) returning a.schueler_id
  )
  insert into public.klassen_schueler (klasse_id, schueler_id)
  select p_klasse, weg.schueler_id from weg where p_annehmen
  on conflict do nothing;
end;
$$;

-- Lehrperson: Kinder dieser Klasse, bei denen gerade eine andere Lehrperson «Sidequests» oder «Lernen» gesperrt hat
create function public.hub_sperren_anderswo(p_klasse uuid)
returns table (schueler_id uuid, bereich text, lehrperson text)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct ks.schueler_id, b.bereich, public.hub_intern_lehrername(kl.lehrperson_id)
  from public.klassen k
  join public.klassen_schueler ks on ks.klasse_id = k.id
  join public.klassen_schueler andere on andere.schueler_id = ks.schueler_id
  join public.klassen kl on kl.id = andere.klasse_id and kl.lehrperson_id <> k.lehrperson_id
  cross join (values ('sidequests'), ('lernen')) b(bereich)
  where k.id = p_klasse and k.lehrperson_id = (select auth.uid())
    and (case b.bereich when 'sidequests' then kl.sidequests_gesperrt or coalesce(kl.sidequests_bis > now(), false)
                        else kl.lernen_gesperrt or coalesce(kl.lernen_bis > now(), false) end
         or public.hub_intern_zeit_offen(kl.id, b.bereich, now()) > now())
    -- Eine Ausnahme für das Kind geht vor
    and not exists (select 1 from public.hub_intern_ausnahme(ks.schueler_id) a where case b.bereich when 'sidequests' then a.sidequests else a.lernen end is not null);
$$;

-- ---------- Löschen: Das Konto bleibt, solange das Kind bei einer anderen Lehrperson in einer Klasse ist ----------
-- Intern: Konto an die Lehrperson der ältesten anderen Klasse übergeben. false = niemand sonst hat das Kind.
create function public.hub_intern_konto_uebergeben(p_kind uuid, p_von uuid)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  neu uuid;
begin
  select k.lehrperson_id into neu from public.klassen_schueler ks join public.klassen k on k.id = ks.klasse_id
    where ks.schueler_id = p_kind and k.lehrperson_id <> p_von order by k.erstellt_am limit 1;
  if neu is null then return false; end if;
  update public.schueler set lehrperson_id = neu where id = p_kind and lehrperson_id = p_von;
  return true;
end;
$$;

-- Lehrperson nimmt ein Kind ganz bei sich heraus. true = erledigt, das Konto bleibt bestehen.
-- false = das Kind ist nur bei mir: Dann löscht das Server-Programm hub-schueler das Konto.
create function public.hub_schueler_austragen(p_schueler uuid)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := (select auth.uid());
  verwaltet uuid;
begin
  if not public.hub_mein_kind(p_schueler) then
    raise exception 'kein_eigenes_kind';
  end if;
  select s.lehrperson_id into verwaltet from public.schueler s where s.id = p_schueler for update;
  if verwaltet = ich and not public.hub_intern_konto_uebergeben(p_schueler, ich) then return false; end if;
  delete from public.klassen_schueler ks using public.klassen k where k.id = ks.klasse_id and k.lehrperson_id = ich and ks.schueler_id = p_schueler;
  return true;
end;
$$;

-- Sicherung: Ein Konto, das noch eine andere Lehrperson braucht, lässt sich nicht löschen
create function public.hub_schueler_loeschen_pruefen()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.klassen_schueler ks join public.klassen k on k.id = ks.klasse_id where ks.schueler_id = old.id and k.lehrperson_id <> old.lehrperson_id) then
    raise exception 'konto_bei_anderer_lehrperson';
  end if;
  return old;
end;
$$;
create trigger hub_schueler_loeschen_pruefen before delete on public.schueler
  for each row execute function public.hub_schueler_loeschen_pruefen();

-- Löscht eine Lehrperson ihr eigenes Konto, bleiben gemeinsame Schüler bei den anderen Lehrpersonen
create function public.hub_lehrperson_schueler_uebergeben()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.hub_intern_konto_uebergeben(s.id, old.id) from public.schueler s where s.lehrperson_id = old.id;
  return old;
end;
$$;
create trigger hub_lehrperson_schueler_uebergeben before delete on public.lehrpersonen
  for each row execute function public.hub_lehrperson_schueler_uebergeben();

revoke all on function public.hub_intern_konto_uebergeben(uuid, uuid), public.hub_schueler_loeschen_pruefen(), public.hub_lehrperson_schueler_uebergeben() from public, anon, authenticated;
revoke all on function public.hub_kind_klassen(), public.hub_kind_klasse_beitreten(text), public.hub_klassen_anfragen(uuid),
  public.hub_anfragen_beantworten(uuid, uuid[], boolean), public.hub_sperren_anderswo(uuid), public.hub_schueler_austragen(uuid) from public, anon;
grant execute on function public.hub_kind_klassen(), public.hub_kind_klasse_beitreten(text), public.hub_klassen_anfragen(uuid),
  public.hub_anfragen_beantworten(uuid, uuid[], boolean), public.hub_sperren_anderswo(uuid), public.hub_schueler_austragen(uuid) to authenticated;
