-- Prüft das Speichern von Runden und die Auswertung für die Lehrperson. Ändert nichts (alles wird zurückgenommen).
-- Letzte Zeile: GEPRUEFT mit true = alles in Ordnung.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000a2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Bernd","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind2@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000a1','Testzwei','P','testzwei.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
set local role authenticated;

-- Kind 1: Runde mit zwei Fehlern (gleiche Vorlage), danach eine mit einem Fehler
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
select * from public.hub_runde_speichern('mathe','m2',3,5,0,0,'[{"id":"a1","vorlage":"plus-ueber-10","frage":"8 + 5"},{"id":"a2","vorlage":"plus-ueber-10","frage":"9 + 7"}]');
select * from public.hub_runde_speichern('mathe','m2',4,5,0,0,'[{"id":"a3","vorlage":"plus-ueber-10","frage":"6 + 6"}]');
insert into ergebnis select 'Stern nur bei lauter richtigen', (select not stern from public.hub_runde_speichern('mathe','m3',4,5,0,0));
insert into ergebnis select 'Stern bei 5 von 5', (select stern from public.hub_runde_speichern('mathe','m3',5,5,0,0));
-- Kind 2: ein Fehler der gleichen Vorlage
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
select * from public.hub_runde_speichern('mathe','m2',4,5,0,0,'[{"id":"a9","vorlage":"plus-ueber-10","frage":"7 + 8"}]');
-- Ungültige Fehlerliste bricht die Runde nicht ab
insert into ergebnis select 'Kaputte Fehlerliste wird ignoriert', (select count(*) = 1 from public.hub_runde_speichern('mathe','m4',1,2,0,0,'"kaputt"'));
-- Kind darf die Tabelle nicht lesen, nicht schreiben
do $$ begin perform count(*) from public.runden; insert into ergebnis values ('Kind liest runden nicht direkt', false);
 exception when others then insert into ergebnis values ('Kind liest runden nicht direkt', true); end $$;
do $$ begin insert into public.runden (schueler_id, fach, thema, richtig, gesamt) values ('00000000-0000-0000-0000-0000000000c2','mathe','m2',1,1); insert into ergebnis values ('Kind schreibt runden nicht direkt', false);
 exception when others then insert into ergebnis values ('Kind schreibt runden nicht direkt', true); end $$;
do $$ begin perform public.hub_runden_stand('00000000-0000-0000-0000-00000000aa01'); insert into ergebnis values ('Kind darf Auswertung nicht abrufen', false);
 exception when others then insert into ergebnis values ('Kind darf Auswertung nicht abrufen', sqlerrm = 'klasse_unbekannt'); end $$;

-- Lehrperson A
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Runden pro Kind', (select runden from public.hub_runden_stand('00000000-0000-0000-0000-00000000aa01') where schueler_id = '00000000-0000-0000-0000-0000000000c1') = 4;
insert into ergebnis select 'Kind 2 hat 2 Runden', (select runden from public.hub_runden_stand('00000000-0000-0000-0000-00000000aa01') where schueler_id = '00000000-0000-0000-0000-0000000000c2') = 2;
insert into ergebnis select 'Häufigster Fehler: gleiche Vorlage zusammen', (select anzahl = 4 and kinder = 2 from public.hub_fehler_haeufig('00000000-0000-0000-0000-00000000aa01') where schluessel = 'plus-ueber-10');
-- Lehrperson B (fremde Klasse)
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',true);
do $$ begin perform public.hub_runden_stand('00000000-0000-0000-0000-00000000aa01'); insert into ergebnis values ('Fremde Lehrperson: keine Runden', false);
 exception when others then insert into ergebnis values ('Fremde Lehrperson: keine Runden', sqlerrm = 'klasse_unbekannt'); end $$;
do $$ begin perform public.hub_fehler_haeufig('00000000-0000-0000-0000-00000000aa01'); insert into ergebnis values ('Fremde Lehrperson: keine Fehler', false);
 exception when others then insert into ergebnis values ('Fremde Lehrperson: keine Fehler', sqlerrm = 'klasse_unbekannt'); end $$;
reset role;
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
