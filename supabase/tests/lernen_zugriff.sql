-- Prüft das Speichern des Lernstands (Lektionen) und die Auswertung für die Lehrperson. Ändert nichts (alles wird zurückgenommen).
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
select public.hub_lektion_speichern('m6-1-figurenfolgen-terme','mittel','fertig','{"tv-terme-x":{"richtig":1,"gesamt":2},"boese":"x","TV":{"richtig":1,"gesamt":1}}','{"tv-terme-x":"gut","tv-proportional":"schlecht"}',60,false);
select public.hub_lektion_speichern('m6-1-figurenfolgen-terme','mittel','fertig','{"tv-terme-x":{"richtig":2,"gesamt":2}}','{"tv-terme-x":"gut"}',80,false);
do $$ begin perform public.hub_lektion_speichern('m6-1','extrem','fertig','{}','{}',0,false); insert into ergebnis values ('Falsches Niveau abgelehnt', false);
 exception when others then insert into ergebnis values ('Falsches Niveau abgelehnt', true); end $$;
do $$ begin perform public.hub_lektion_speichern('m6-1','leicht','fertig','{}','{}',150,false); insert into ergebnis values ('Prozent über 100 abgelehnt', false);
 exception when others then insert into ergebnis values ('Prozent über 100 abgelehnt', true); end $$;
do $$ begin perform count(*) from public.lektion_laeufe; insert into ergebnis values ('Kind liest Tabelle nicht', false);
 exception when others then insert into ergebnis values ('Kind liest Tabelle nicht', true); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Eine Zeile pro Niveau (Update statt neu)', count(*) = 1 from public.hub_lektionen_stand('00000000-0000-0000-0000-00000000aa01');
insert into ergebnis select 'Neuester Stand gilt', (select prozent = 80 and checkin_ergebnis = '{"tv-terme-x":{"richtig":2,"gesamt":2}}'::jsonb from public.hub_lektionen_stand('00000000-0000-0000-0000-00000000aa01'));
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
select public.hub_lektion_speichern('m6-2','leicht','offen','{"BOESE":{"richtig":1,"gesamt":2},"tv-a":{"richtig":9,"gesamt":2}}','{"tv-p":"nix"}',0,false);
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Ungültige Einträge werden weggelassen', (select checkin_ergebnis = '{"tv-a":{"richtig":9,"gesamt":2}}'::jsonb and kontrolle_ergebnis = '{}'::jsonb from public.hub_lektionen_stand('00000000-0000-0000-0000-00000000aa01') where lektion = 'm6-2');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',true);
do $$ begin perform public.hub_lektionen_stand('00000000-0000-0000-0000-00000000aa01'); insert into ergebnis values ('Fremde Lehrperson: kein Zugriff', false);
 exception when others then insert into ergebnis values ('Fremde Lehrperson: kein Zugriff', sqlerrm = 'klasse_unbekannt'); end $$;
reset role;
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
