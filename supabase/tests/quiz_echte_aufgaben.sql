-- Prüft das Live-Quiz mit echten Aufgaben: eigene Zeit pro Frage, Prüfung, Punkte, Zugriff auf die Aufgabe.
-- Ändert nichts (alles wird zurückgenommen). Jede Zeile im Ergebnis soll in der Spalte «ok» true zeigen.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated, anon;
create temp table merk(k text, v text) on commit drop;
grant all on merk to authenticated, anon;

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000a2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Bernd","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind2@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c3','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind3@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000a1','Testzwei','P','testzwei.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c3','00000000-0000-0000-0000-0000000000a1','Testdrei','P','testdrei.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
create function pg_temp.als(p text) returns void language sql as $$ select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000' || p, 'role', 'authenticated')::text, true) $$;

set local role authenticated;
select pg_temp.als('a1');
insert into merk select 'quiz', public.hub_quiz_starten_aufgaben('00000000-0000-0000-0000-00000000aa01', 'Mathe: Test', 20,
  '[{"aufgabe":{"frage":"Wähle","richtig":2},"wahl":true,"sekunden":20},{"aufgabe":{"frage":"Zeichne","richtig":0},"wahl":false,"sekunden":60}]')::text;
do $$ begin perform public.hub_quiz_starten_aufgaben('00000000-0000-0000-0000-00000000aa01', 'x', 20, '[{"aufgabe":{"frage":"a","richtig":0},"wahl":false}]'); insert into ergebnis values ('Ohne Zeit abgelehnt', false);
  exception when others then insert into ergebnis values ('Ohne Zeit abgelehnt', sqlerrm = 'ungueltige_angaben'); end $$;
do $$ begin perform public.hub_quiz_starten_aufgaben('00000000-0000-0000-0000-00000000aa01', 'x', 20, '[{"aufgabe":{"frage":"a","richtig":0},"wahl":false,"sekunden":900}]'); insert into ergebnis values ('Zu lange Zeit abgelehnt', false);
  exception when others then insert into ergebnis values ('Zu lange Zeit abgelehnt', sqlerrm = 'ungueltige_angaben'); end $$;
select pg_temp.als('c1'); select public.hub_quiz_beitreten(v::uuid) from merk where k = 'quiz';
select pg_temp.als('c2'); select public.hub_quiz_beitreten(v::uuid) from merk where k = 'quiz';
insert into ergebnis select 'In der Lobby gibt es noch keine Aufgabe', public.hub_quiz_aufgabe(v::uuid, 0) is null from merk where k = 'quiz';
select pg_temp.als('a1'); select public.hub_quiz_weiter(v::uuid) from merk where k = 'quiz';
insert into ergebnis select 'Frage 1: 20 Sekunden', (public.hub_quiz_lehrer_stand(v::uuid) ->> 'sekunden')::int = 20 from merk where k = 'quiz';
reset role; update public.quizze set frage_start = now() - interval '5 seconds' where id = (select v::uuid from merk where k = 'quiz'); set local role authenticated;
select pg_temp.als('c1');
insert into ergebnis select 'Kind bekommt die Aufgabe', public.hub_quiz_aufgabe(v::uuid, 0) ->> 'frage' = 'Wähle' from merk where k = 'quiz';
insert into ergebnis select 'Auswahl: Die Aufgabe verrät keine Lösung', public.hub_quiz_aufgabe(v::uuid, 0) -> 'richtig' = '-1' from merk where k = 'quiz';
insert into ergebnis select 'Kein Blick auf die nächste Frage', public.hub_quiz_aufgabe(v::uuid, 1) is null from merk where k = 'quiz';
insert into ergebnis select 'Der Stand verrät keine Lösung', not (public.hub_quiz_kind_stand(v::uuid) -> 'frage' ? 'richtig') from merk where k = 'quiz';
select public.hub_quiz_antworten(v::uuid, '2') from merk where k = 'quiz';
select pg_temp.als('c3');
insert into ergebnis select 'Wer nicht mitmacht, bekommt keine Aufgabe', public.hub_quiz_aufgabe(v::uuid, 0) is null from merk where k = 'quiz';
select pg_temp.als('c2'); select public.hub_quiz_antworten(v::uuid, 'true') from merk where k = 'quiz';
insert into ergebnis select 'Auswahl: «true» allein zählt nicht als richtig', (public.hub_quiz_kind_stand(v::uuid) ->> 'richtig')::boolean = false from merk where k = 'quiz';
insert into ergebnis select 'Alle haben abgegeben: Auswertung', public.hub_quiz_kind_stand(v::uuid) ->> 'status' = 'auswertung' from merk where k = 'quiz';
select pg_temp.als('c1');
insert into ergebnis select 'Nach 5 von 20 Sekunden: 875 Punkte', (public.hub_quiz_kind_stand(v::uuid) ->> 'punkteDiese')::int = 875 from merk where k = 'quiz';
select pg_temp.als('a1');
insert into ergebnis select 'Lösung in der Auswertung', public.hub_quiz_lehrer_stand(v::uuid) -> 'frage' -> 'richtig' = '[2]' from merk where k = 'quiz';
insert into ergebnis select 'Eine Meldung, die keine Nummer ist, stört die Verteilung nicht', public.hub_quiz_lehrer_stand(v::uuid) -> 'verteilung' = '{"2":1,"true":1}' from merk where k = 'quiz';
select public.hub_quiz_weiter(v::uuid) from merk where k = 'quiz';
insert into ergebnis select 'Frage 2: eigene Zeit, 60 Sekunden', (public.hub_quiz_lehrer_stand(v::uuid) ->> 'sekunden')::int = 60 from merk where k = 'quiz';
reset role; update public.quizze set frage_start = now() - interval '61 seconds' where id = (select v::uuid from merk where k = 'quiz'); set local role authenticated;
select pg_temp.als('c1'); select public.hub_quiz_antworten(v::uuid, 'true') from merk where k = 'quiz';
insert into ergebnis select 'Kurz nach Ablauf zählt die Abgabe noch', (public.hub_quiz_kind_stand(v::uuid) ->> 'beantwortet')::boolean from merk where k = 'quiz';
reset role; update public.quizze set frage_start = now() - interval '63 seconds' where id = (select v::uuid from merk where k = 'quiz'); set local role authenticated;
select pg_temp.als('c1');
insert into ergebnis select 'Danach ist Schluss, 500 Punkte', public.hub_quiz_kind_stand(v::uuid) ->> 'status' = 'auswertung' and (public.hub_quiz_kind_stand(v::uuid) ->> 'punkteDiese')::int = 500 from merk where k = 'quiz';
reset role;
select * from ergebnis;
rollback;
