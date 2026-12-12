-- Prüft das Aufgaben-Protokoll. Ändert nichts (alles wird zurückgenommen). Letzte Zeile: GEPRUEFT mit true = alles in Ordnung.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000a2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Bernd","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
select public.hub_protokoll_speichern('solo','mathe','m2','bruchSchreiben','{"frage":"x"}','[{"text":"3/4"}]',1,20,'falsch');
insert into ergebnis select 'Kind liest das Protokoll nicht', (select count(*) = 0 from public.aufgaben_protokoll);
do $$ begin insert into public.aufgaben_protokoll (schueler_id, art, fach, thema, aufgabe, versuche, ergebnis) values ('00000000-0000-0000-0000-0000000000c1','solo','a','b','{}','[]','falsch');
 insert into ergebnis values ('Kind schreibt nicht direkt', false); exception when insufficient_privilege then insert into ergebnis values ('Kind schreibt nicht direkt', true); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Eigene Lehrperson sieht den Eintrag', (select count(*) = 1 from public.aufgaben_protokoll);
select public.hub_protokoll_speichern('solo','mathe','m2','x','{}','[]',0,1,'falsch');
insert into ergebnis select 'Lehrperson selbst legt nichts an', (select count(*) = 1 from public.aufgaben_protokoll);
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',true);
insert into ergebnis select 'Fremde Lehrperson sieht nichts', (select count(*) = 0 from public.aufgaben_protokoll);
reset role;
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
