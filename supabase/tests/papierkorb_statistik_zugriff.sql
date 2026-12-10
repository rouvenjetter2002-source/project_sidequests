-- Prüft Papierkorb, Kind-Runden und Aufgaben-Statistik. Ändert nichts (alles wird zurückgenommen).
-- Letzte Zeile: GEPRUEFT mit true = alles in Ordnung.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated;
create temp table merk(k text, v uuid) on commit drop;
grant all on merk to authenticated;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000a2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Bernd","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into merk select 'k', public.hub_begleitkurs('mathe');
insert into public.themen (kurs_id, name, reihenfolge) select v, 'Korbthema', 1 from merk where k='k';
insert into public.aufgaben (thema_id, art, stufe, frage, inhalt, hinweise, erklaerung) select t.id, 'auswahl', 2, 'Frage?', '{"mischen":true,"richtig":0,"antworten":["a","b"]}', '{}', 'Weil.' from public.themen t where t.name='Korbthema';
insert into merk select 't', id from public.themen where name='Korbthema';
insert into merk select 'a', id from public.aufgaben where thema_id = (select v from merk where k='t');

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
select public.hub_aufgabe_statistik((select v from merk where k='a'), false);
select public.hub_aufgabe_statistik((select v from merk where k='a'), true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Statistik: eine Zeile, 1 richtig, 1 falsch', (select richtig = 1 and falsch = 1 and zuletzt_richtig from public.aufgaben_statistik where aufgabe_id = (select v from merk where k='a'));
insert into ergebnis select 'Kind-Runden: eigene Lehrperson darf lesen', (select count(*) >= 0 from public.hub_kind_runden('00000000-0000-0000-0000-0000000000c1'));

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',true);
insert into ergebnis select 'Fremde Lehrperson sieht keine Statistik', (select count(*) = 0 from public.aufgaben_statistik);
do $$ begin perform * from public.hub_kind_runden('00000000-0000-0000-0000-0000000000c1'); insert into ergebnis values ('Fremde Lehrperson: Runden abgelehnt', false);
 exception when others then insert into ergebnis values ('Fremde Lehrperson: Runden abgelehnt', sqlerrm='kein_eigenes_kind'); end $$;
do $$ begin perform public.hub_in_papierkorb('thema', (select v from merk where k='t')); insert into ergebnis values ('Fremde Lehrperson: Löschen abgelehnt', false);
 exception when others then insert into ergebnis values ('Fremde Lehrperson: Löschen abgelehnt', sqlerrm='nicht_gefunden'); end $$;

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
select public.hub_in_papierkorb('aufgabe', (select v from merk where k='a'));
insert into ergebnis select 'Aufgabe ist weg und im Papierkorb', (select count(*) = 0 from public.aufgaben where id = (select v from merk where k='a')) and (select count(*) = 1 from public.papierkorb);
select public.hub_wiederherstellen((select id from public.papierkorb limit 1));
insert into ergebnis select 'Aufgabe zurück', (select count(*) = 1 from public.aufgaben where id = (select v from merk where k='a'));
select public.hub_in_papierkorb('thema', (select v from merk where k='t'));
select public.hub_wiederherstellen((select id from public.papierkorb limit 1));
insert into ergebnis select 'Thema mit Aufgabe zurück', (select count(*) = 1 from public.aufgaben where thema_id = (select v from merk where k='t'));
reset role;
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
