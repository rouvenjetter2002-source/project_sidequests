-- Prüft die Quests: Auswahl, Zählen, einmalige Belohnung, Runden und Zugriff.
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


-- Auswahl über 200 Tage
create temp table wahl on commit drop as
  select (public.hub_intern_quests_zeile('00000000-0000-0000-0000-0000000000c1', '2026-01-01'::date + i)).arten as a1,
         (public.hub_intern_quests_zeile('00000000-0000-0000-0000-0000000000c3', '2026-01-01'::date + i)).arten as a3 from generate_series(0, 199) i;
insert into ergebnis select 'immer 3 verschiedene Arten', bool_and(a1[1] <> a1[2] and a1[2] <> a1[3] and a1[1] <> a1[3]) from wahl;
insert into ergebnis select 'zwei Kinder haben meist andere Quests', count(*) filter (where a1 = a3) < 40 from wahl;
insert into ergebnis select 'alle Arten kommen vor, ohne zweites Thema keine Themen-Quest', array_agg(distinct x order by x) = '{folge,richtig,runden,sauber}' from wahl, unnest(a1) x;
delete from public.kind_quests;
create function pg_temp.setze(p_arten text[], p_ziele int[]) returns void language sql security definer as $$
  delete from public.kind_quests;
  insert into public.kind_quests (schueler_id, tag, arten, ziele) values ('00000000-0000-0000-0000-0000000000c1', (now() at time zone 'Europe/Zurich')::date, p_arten, p_ziele) $$;
-- Die Bremse «eine Aufgabe pro Sekunde» für den Test zurückstellen
create function pg_temp.los(p_richtig boolean, p_erster boolean, p_hilfe boolean, p_thema text) returns jsonb language plpgsql as $$
begin
  perform pg_temp.bremse(); return public.hub_aufgabe_fertig(p_richtig, p_erster, p_hilfe, p_thema, true); end $$;
create function pg_temp.bremse() returns void language sql security definer as $$ update public.kind_tage set zuletzt = now() - interval '5 seconds' $$;
create function pg_temp.stand(p jsonb) returns int[] language sql as $$ select array_agg((x ->> 'stand')::int) from jsonb_array_elements(p -> 'quests' -> 'liste') x $$;
select pg_temp.setze('{richtig,sauber,folge}', '{5,3,3}');

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'erste Aufgabe zählt überall', pg_temp.stand(pg_temp.los(true, true, false, 'm1')) = '{1,1,1}';
insert into ergebnis select 'zu schnell zählt nicht', pg_temp.stand(public.hub_aufgabe_fertig(true, true, false, 'm1', true)) = '{1,1,1}';
insert into ergebnis select 'mit Hinweis: nicht sauber', pg_temp.stand(pg_temp.los(true, true, true, 'm1')) = '{2,1,2}';
insert into ergebnis select 'falsch zählt nicht', pg_temp.stand(pg_temp.los(false, true, false, 'm1')) = '{2,1,2}';
insert into ergebnis select 'nach dem Fehler beginnt die Folge neu', pg_temp.stand(pg_temp.los(true, true, false, 'm1')) = '{3,2,2}';
insert into ergebnis select 'zweiter Versuch zählt nur als richtig', pg_temp.stand(pg_temp.los(true, false, true, 'm1')) = '{4,2,2}';
insert into ergebnis select 'Vertiefen zählt nicht für Quests', public.hub_aufgabe_fertig(true, true, false, 'm1', false) -> 'quests' = 'null'::jsonb;
insert into ergebnis select 'noch keine Coins', coins = 0 from public.hub_kind_spielstand();
insert into ergebnis select 'zwei Quests fertig: 200 Coins', (pg_temp.los(true, true, false, 'm1') ->> 'coins')::int = 200;
insert into ergebnis select 'jede Quest zahlt nur einmal', (pg_temp.los(true, true, false, 'm1') ->> 'coins')::int = 200;
insert into ergebnis select 'dritte Quest', (pg_temp.los(true, true, false, 'm1') ->> 'coins')::int = 300;
insert into ergebnis select 'Buchung als Quest', sum(betrag) = 300 from public.coins_buchungen where grund = 'quest';

select pg_temp.setze('{runden,themen,richtig}', '{1,10,25}');
do $$ declare i int; begin for i in 1..7 loop perform pg_temp.los(true, true, false, 'm1'); end loop; for i in 1..4 loop perform pg_temp.los(true, true, false, 'm2'); end loop; end $$;
insert into ergebnis select 'Themen: höchstens 5 pro Thema', (quests -> 'liste' -> 1 ->> 'stand')::int = 9 from public.hub_kind_spielstand();
reset role;
insert into public.runden (schueler_id, fach, thema, richtig, gesamt) values ('00000000-0000-0000-0000-0000000000c1', 'mathe', 'm1', 4, 10);
insert into ergebnis select 'Runde unter der Hälfte zählt nicht', runden = 0 from public.kind_quests;
insert into public.runden (schueler_id, fach, thema, richtig, gesamt) values ('00000000-0000-0000-0000-0000000000c1', 'mathe', 'm1', 5, 10);
insert into ergebnis select 'gute Runde zählt und zahlt', q.runden = 1 and q.belohnt[1] and s.coins = 400 from public.kind_quests q join public.kind_spielstand s using (schueler_id);
set local role authenticated;
do $$ begin update public.kind_quests set richtig = 99; insert into ergebnis values ('Kind kann Quests nicht ändern', false);
  exception when insufficient_privilege then insert into ergebnis values ('Kind kann Quests nicht ändern', true); end $$;
do $$ begin perform public.hub_intern_quests_abrechnen('00000000-0000-0000-0000-0000000000c1'); insert into ergebnis values ('interne Funktion gesperrt', false);
  exception when insufficient_privilege then insert into ergebnis values ('interne Funktion gesperrt', true); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Ansicht der Lehrperson enthält die Quests', jsonb_array_length(public.hub_ansicht('00000000-0000-0000-0000-0000000000c1') -> 'spielstand' -> 'quests' -> 'liste') = 3;
select * from ergebnis;
rollback;
