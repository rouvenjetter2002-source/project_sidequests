-- Prüft das Fortschritt-Raster: Grundlagen und Zahlen der Lernkontrolle pro Lektion, letzte Solo-Runde pro Thema.
-- Ändert nichts (alles wird zurückgenommen).
-- Letzte Zeile: GEPRUEFT mit true = alles in Ordnung.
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
-- Lektion mit Grundlagen und Zahlen der Lernkontrolle (ungültige Einträge fallen weg)
select public.hub_lektion_speichern('m6-1','mittel','fertig','{}','{}',50,false,
  '{"tv-a":{"schritt":2,"gesamt":5,"fertig":false},"tv-b":{"schritt":5,"gesamt":5,"fertig":true},"BOESE":{"schritt":1,"gesamt":2,"fertig":false},"tv-c":{"schritt":"x","gesamt":2,"fertig":false}}',
  '{"tv-a":{"richtig":1,"gesamt":2},"tv-z":{"richtig":99,"gesamt":2}}');
-- Ältere Seite (ohne die neuen Angaben): der letzte Stand bleibt stehen
select public.hub_lektion_speichern('m6-1','mittel','fertig','{}','{}',60,false);
-- Solo-Runden: zuerst 3 von 5, dann 5 von 5 (gibt einen Stern) in m2; in m3 nur 2 von 5
select * from public.hub_runde_speichern('mathe','m2',3,5,0,0);
select * from public.hub_runde_speichern('mathe','m2',5,5,0,0);
select * from public.hub_runde_speichern('mathe','m3',2,5,0,0);
do $$ begin perform public.hub_solo_stand('00000000-0000-0000-0000-00000000aa01'); insert into ergebnis values ('Kind kann Solo-Stand der Klasse nicht lesen', false);
 exception when others then insert into ergebnis values ('Kind kann Solo-Stand der Klasse nicht lesen', true); end $$;

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Grundlagen gespeichert (nur gültige)', (select grundlagen = '{"tv-a":{"schritt":2,"gesamt":5,"fertig":false},"tv-b":{"schritt":5,"gesamt":5,"fertig":true}}'::jsonb from public.hub_lektionen_stand('00000000-0000-0000-0000-00000000aa01'));
insert into ergebnis select 'Zahlen der Lernkontrolle gespeichert (nur gültige)', (select kontrolle_zahlen = '{"tv-a":{"richtig":1,"gesamt":2}}'::jsonb from public.hub_lektionen_stand('00000000-0000-0000-0000-00000000aa01'));
insert into ergebnis select 'Ältere Seite überschreibt nichts, Prozent neu', (select prozent = 60 and grundlagen <> '{}'::jsonb from public.hub_lektionen_stand('00000000-0000-0000-0000-00000000aa01'));
insert into ergebnis select 'Solo: eine Zeile pro Thema', count(*) = 2 from public.hub_solo_stand('00000000-0000-0000-0000-00000000aa01');
insert into ergebnis select 'Solo: letzte Runde mit Stern', (select richtig = 5 and gesamt = 5 and stern and sterne = 1 from public.hub_solo_stand('00000000-0000-0000-0000-00000000aa01') where thema = 'm2');
insert into ergebnis select 'Solo: letzte Runde ohne Stern', (select richtig = 2 and gesamt = 5 and not stern and sterne = 0 from public.hub_solo_stand('00000000-0000-0000-0000-00000000aa01') where thema = 'm3');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',true);
do $$ begin perform public.hub_solo_stand('00000000-0000-0000-0000-00000000aa01'); insert into ergebnis values ('Fremde Lehrperson: kein Solo-Stand', false);
 exception when others then insert into ergebnis values ('Fremde Lehrperson: kein Solo-Stand', sqlerrm = 'klasse_unbekannt'); end $$;
reset role;
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
