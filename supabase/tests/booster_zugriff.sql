-- Prüft den Coin-Booster: Vergabe, Starten, Vervielfachen, Grenzen und Zugriff.
-- Ändert nichts (alles wird zurückgenommen). Jede Zeile im Ergebnis soll in der Spalte «ok» true zeigen.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated, anon;

-- Anna (Lehrperson) mit Kind 1 und Kind 3 in Klasse 5b, Beat (Lehrperson) mit Kind 2
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000b2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Beat","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind2@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c3','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind3@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values
  ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b'),
  ('00000000-0000-0000-0000-00000000bb01','00000000-0000-0000-0000-0000000000b2','Test 6a');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000b2','Testzwei','K','testzwei.k','abcde234','{00000000-0000-0000-0000-00000000bb01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c3','00000000-0000-0000-0000-0000000000a1','Testdrei','M','testdrei.m','abcde234','{00000000-0000-0000-0000-00000000aa01}');



create temp table k on commit drop as select '00000000-0000-0000-0000-0000000000c1'::uuid as eins, (now() at time zone 'Europe/Zurich')::date as heute;
grant select on k to authenticated;
create function pg_temp.pause() returns void language sql security definer as $$ update public.kind_spielstand set letzte_aufgabe = now() - interval '5 seconds' $$;
create function pg_temp.quests(p_tag date, p_neu boolean[]) returns void language sql security definer as $$
  insert into public.kind_quests (schueler_id, tag, arten, ziele) values ('00000000-0000-0000-0000-0000000000c1', p_tag, '{richtig,sauber,folge}', '{5,3,3}') on conflict do nothing;
  update public.kind_quests set belohnt = p_neu where tag = p_tag $$;

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'am Anfang kein Booster', public.hub_booster() = '{"aktiv": null, "bereit": []}';
insert into ergebnis select 'ohne Booster kann man keinen starten', public.hub_booster_starten(2) ->> 'aktiv' is null;
insert into ergebnis select 'ohne Booster normale Coins', public.hub_coins_aufgabe(4) = 4;

select pg_temp.quests('2027-02-01', '{t,t,f}');
insert into ergebnis select 'leichte und mittlere Quest: kein Booster', public.hub_booster() -> 'bereit' = '[]';
select pg_temp.quests('2027-02-01', '{t,t,t}');
select pg_temp.quests('2027-02-01', '{t,t,t}');
insert into ergebnis select 'schwere Quest: genau ein ×2', public.hub_booster() -> 'bereit' = '[2]';
select pg_temp.pause();
insert into ergebnis select 'nicht gestartet: normale Coins', public.hub_coins_aufgabe(4) = 8;
insert into ergebnis select '×3 ist nicht da und startet nicht', public.hub_booster_starten(3) = '{"aktiv": null, "bereit": [2]}';
insert into ergebnis select '×2 starten', public.hub_booster_starten(2) = '{"aktiv": {"rest": 30, "faktor": 2}, "bereit": []}';
select pg_temp.pause();
insert into ergebnis select 'doppelte Coins', public.hub_coins_aufgabe(4) = 16;
insert into ergebnis select 'zu schnelle Antwort: keine Coins, kein Verbrauch', public.hub_coins_aufgabe(4) = 16 and (public.hub_booster() #>> '{aktiv,rest}')::int = 29;
select pg_temp.quests('2027-02-02', '{f,f,t}');
insert into ergebnis select 'es läuft nur einer', public.hub_booster_starten(2) = '{"aktiv": {"rest": 29, "faktor": 2}, "bereit": [2]}';
do $$ begin for i in 1..29 loop perform pg_temp.pause(); perform public.hub_coins_aufgabe(1); end loop; end $$;
insert into ergebnis select 'nach 30 Aufgaben ist er fertig', (public.hub_booster() ->> 'aktiv') is null and (select coins from public.hub_kind_spielstand()) = 16 + 58;
select pg_temp.pause();
insert into ergebnis select 'danach wieder normale Coins', public.hub_coins_aufgabe(1) = 75;
select pg_temp.quests(('2027-02-0' || i)::date, '{f,f,t}') from generate_series(3, 6) i;
insert into ergebnis select 'höchstens 3 liegen bereit', public.hub_booster() -> 'bereit' = '[2, 2, 2]';
do $$ begin perform 1 from public.kind_booster; insert into ergebnis values ('Tabelle nicht direkt lesbar', false); exception when insufficient_privilege then insert into ergebnis values ('Tabelle nicht direkt lesbar', true); end $$;
do $$ begin perform public.hub_intern_booster_geben('00000000-0000-0000-0000-0000000000c1', 3, 'x'); insert into ergebnis values ('niemand gibt sich selbst einen Booster', false); exception when insufficient_privilege then insert into ergebnis values ('niemand gibt sich selbst einen Booster', true); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c3","role":"authenticated"}',true);
insert into ergebnis select 'ein anderes Kind sieht sie nicht', public.hub_booster() -> 'bereit' = '[]';
reset role;

-- Goldtruhen: etwa jede vierte hat ×3, und nur solange Platz ist
insert into public.kind_truhen (schueler_id, art, anlass) select '00000000-0000-0000-0000-0000000000c3', 'gold', 'probe' || i from generate_series(1, 400) i;
insert into public.kind_truhen (schueler_id, art, anlass) select '00000000-0000-0000-0000-0000000000c3', 'silber', 'probe' || i from generate_series(1, 100) i;
do $$ declare t record; begin
  perform set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c3","role":"authenticated"}',true);
  for t in select id from public.kind_truhen where art = 'gold' loop
    perform public.hub_truhe_oeffnen(t.id);
    update public.kind_booster set gestartet = now(), rest = 0 where gestartet is null and schueler_id = '00000000-0000-0000-0000-0000000000c3';
  end loop;
  for t in select id from public.kind_truhen where art = 'silber' loop perform public.hub_truhe_oeffnen(t.id); end loop;
end $$;
insert into ergebnis select 'etwa jede vierte Goldtruhe hat ×3', count(*) filter (where art = 'gold') between 60 and 140 and count(*) filter (where art <> 'gold') = 0 from public.kind_truhen where booster = 3;
insert into ergebnis select 'nochmals öffnen: gleicher Booster, kein neuer', bool_and((public.hub_truhe_oeffnen(id) ->> 'booster')::int is not distinct from booster) and (select count(*) from public.kind_booster where faktor = 3) = count(booster) from public.kind_truhen where art = 'gold';
set local role anon;
do $$ begin perform public.hub_booster(); insert into ergebnis values ('ohne Anmeldung kein Zugriff', false); exception when others then insert into ergebnis values ('ohne Anmeldung kein Zugriff', true); end $$;
reset role;
select * from ergebnis;
rollback;
