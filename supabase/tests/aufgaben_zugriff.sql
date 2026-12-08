-- Prüft Themen, Aufgaben (Auswahl), was Kinder bekommen und Sterne in eigenen Kursen.
-- Ändert nichts (alles wird zurückgenommen). Jede Zeile im Ergebnis soll in der Spalte «ok» true zeigen.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated, anon;

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000b2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Beat","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind2@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values
  ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b'),
  ('00000000-0000-0000-0000-00000000aa02','00000000-0000-0000-0000-0000000000a1','Test 6c');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000a1','Testzwei','K','testzwei.k','abcde234','{00000000-0000-0000-0000-00000000aa02}');
insert into public.kurse (id, lehrperson_id, name, farbe) values ('00000000-0000-0000-0000-0000000000f1','00000000-0000-0000-0000-0000000000a1','Geografie','tuerkis');
-- Kurs nur in Klasse 5b eingeschaltet
insert into public.klassen_kurse (klasse_id, kurs_id) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000f1');
-- Thema mit fester Kennung (für die Tests weiter unten)
insert into public.themen (id, kurs_id, name) values ('00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-0000000000f1','Flüsse');

-- Anna erstellt Thema und Aufgaben
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into public.themen (kurs_id, name) values ('00000000-0000-0000-0000-0000000000f1','Leeres Thema');
insert into public.aufgaben (thema_id, art, stufe, frage, inhalt, hinweise, erklaerung) values
  ('00000000-0000-0000-0000-0000000000e1','auswahl',1,'Welcher Fluss fliesst durch Basel?','{"antworten":["Rhein","Aare","Reuss"],"richtig":0,"mischen":true}','{"Nordsee"}','Der Rhein fliesst durch Basel.'),
  ('00000000-0000-0000-0000-0000000000e1','auswahl',2,'Wo entspringt der Rhein?','{"antworten":["Graubünden","Wallis"],"richtig":0,"mischen":true}','{}','Im Kanton Graubünden.');
insert into ergebnis select 'Anna sieht 2 Aufgaben', count(*) = 2 from public.aufgaben;
insert into ergebnis select 'Anna sieht 2 Themen', count(*) = 2 from public.themen;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','auswahl','x','{"antworten":["A"],"richtig":0,"mischen":true}','x'); insert into ergebnis values ('nur 1 Antwort verboten', false);
  exception when check_violation then insert into ergebnis values ('nur 1 Antwort verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','auswahl','x','{"antworten":["A","B"],"richtig":2,"mischen":true}','x'); insert into ergebnis values ('richtige Antwort muss es geben', false);
  exception when check_violation then insert into ergebnis values ('richtige Antwort muss es geben', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','auswahl','x','{"antworten":["Rhein","rhein "],"richtig":0,"mischen":true}','x'); insert into ergebnis values ('doppelte Antworten verboten', false);
  exception when check_violation then insert into ergebnis values ('doppelte Antworten verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','auswahl','x','{"antworten":["A","B"],"richtig":0,"mischen":true}','   '); insert into ergebnis values ('Erklärung ist Pflicht', false);
  exception when check_violation then insert into ergebnis values ('Erklärung ist Pflicht', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, hinweise, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','auswahl','x','{"antworten":["A","B"],"richtig":0,"mischen":true}','{"1","2","3","4"}','x'); insert into ergebnis values ('höchstens 3 Hinweise', false);
  exception when check_violation then insert into ergebnis values ('höchstens 3 Hinweise', true); end $$;

-- Beat sieht und ändert nichts
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',true);
insert into ergebnis select 'Beat sieht keine fremden Themen', count(*) = 0 from public.themen;
insert into ergebnis select 'Beat sieht keine fremden Aufgaben', count(*) = 0 from public.aufgaben;
with g as (update public.aufgaben set frage = 'gehackt' returning 1) insert into ergebnis select 'Beat kann nichts ändern', count(*) = 0 from g;
do $$ begin insert into public.themen (kurs_id, name) values ('00000000-0000-0000-0000-0000000000f1','Fremd'); insert into ergebnis values ('Beat erstellt kein Thema in fremdem Kurs', false);
  exception when insufficient_privilege then insert into ergebnis values ('Beat erstellt kein Thema in fremdem Kurs', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','auswahl','x','{"antworten":["A","B"],"richtig":0,"mischen":true}','x'); insert into ergebnis values ('Beat erstellt keine Aufgabe in fremdem Thema', false);
  exception when insufficient_privilege then insert into ergebnis values ('Beat erstellt keine Aufgabe in fremdem Thema', true); end $$;

-- Kind 1 (Klasse 5b, Kurs eingeschaltet)
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind liest Tabelle aufgaben nicht direkt', count(*) = 0 from public.aufgaben;
insert into ergebnis select 'Kind bekommt den Kurs mit 1 Thema (leeres fehlt)', jsonb_array_length(public.hub_kind_eigene_kurse()) = 1
  and jsonb_array_length(public.hub_kind_eigene_kurse() -> 0 -> 'themen') = 1
  and jsonb_array_length(public.hub_kind_eigene_kurse() -> 0 -> 'themen' -> 0 -> 'aufgaben') = 2;
insert into ergebnis select 'eigener Kurs: Stern 1', stern and sterne = 1 from public.hub_runde_speichern('00000000-0000-0000-0000-0000000000f1','00000000-0000-0000-0000-0000000000e1',2,2,0,0);
insert into ergebnis select 'eigener Kurs: Stern 2 = höchste Stufe, 100 %', stern and sterne = 2 and prozent = 100 from public.hub_runde_speichern('00000000-0000-0000-0000-0000000000f1','00000000-0000-0000-0000-0000000000e1',2,2,0,0);
insert into ergebnis select 'eigener Kurs: nicht mehr Sterne als Stufen', not stern and sterne = 2 from public.hub_runde_speichern('00000000-0000-0000-0000-0000000000f1','00000000-0000-0000-0000-0000000000e1',2,2,0,0);

-- Kind 2 (Klasse 6c, Kurs nicht eingeschaltet)
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
insert into ergebnis select 'Kind ohne eingeschalteten Kurs bekommt nichts', jsonb_array_length(public.hub_kind_eigene_kurse()) = 0;
do $$ begin perform public.hub_runde_speichern('00000000-0000-0000-0000-0000000000f1','00000000-0000-0000-0000-0000000000e1',2,2,0,0); insert into ergebnis values ('keine Runde in fremdem Kurs', false);
  exception when raise_exception then insert into ergebnis values ('keine Runde in fremdem Kurs', true); end $$;

-- Ohne Anmeldung
reset role;
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ begin perform 1 from public.aufgaben; insert into ergebnis values ('ohne Anmeldung gesperrt (aufgaben)', false);
  exception when insufficient_privilege then insert into ergebnis values ('ohne Anmeldung gesperrt (aufgaben)', true); end $$;
do $$ begin perform public.hub_kind_eigene_kurse(); insert into ergebnis values ('ohne Anmeldung keine Kurse', false);
  exception when insufficient_privilege then insert into ergebnis values ('ohne Anmeldung keine Kurse', true); end $$;
reset role;

-- Thema löschen löscht seine Aufgaben
delete from public.themen where id = '00000000-0000-0000-0000-0000000000e1';
insert into ergebnis select 'Thema löschen löscht Aufgaben', count(*) = 0 from public.aufgaben where thema_id = '00000000-0000-0000-0000-0000000000e1';
select * from ergebnis;
rollback;
