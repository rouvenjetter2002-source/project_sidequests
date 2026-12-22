-- Prüft die Emotes im Live-Quiz: wann man schicken darf, Besitz, Pause, Ausschalten, Zugriffsschutz.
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
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b'),
  ('00000000-0000-0000-0000-00000000aa02','00000000-0000-0000-0000-0000000000a1','Test 6a');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000a1','Testzwei','P','testzwei.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c3','00000000-0000-0000-0000-0000000000a1','Testdrei','P','testdrei.p','abcde234','{00000000-0000-0000-0000-00000000aa02}');
insert into public.kurse (id, lehrperson_id, name, farbe) values ('00000000-0000-0000-0000-0000000000f1','00000000-0000-0000-0000-0000000000a1','Geografie','tuerkis');
insert into public.themen (id, kurs_id, name) values ('00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-0000000000f1','Flüsse'),
  ('00000000-0000-0000-0000-0000000000e2','00000000-0000-0000-0000-0000000000f1','Leer');
insert into public.aufgaben (thema_id, art, stufe, frage, inhalt, erklaerung) values
  ('00000000-0000-0000-0000-0000000000e1','auswahl',1,'Welcher Fluss fliesst durch Basel?','{"antworten":["Aare","Rhein","Reuss"],"richtig":1,"mischen":true}','Der Rhein.'),
  ('00000000-0000-0000-0000-0000000000e1','mehrfach',1,'Welche sind Flüsse?','{"antworten":["Aare","Rhein","Jura","Alpen"],"richtig":[0,1],"mischen":true,"verraten":true}','Aare und Rhein.'),
  ('00000000-0000-0000-0000-0000000000e1','zahl',1,'Wie viele?','{"wert":3,"einheit":"","toleranz":0,"fehler":[]}','x');

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);

do $$ begin perform count(*) from public.quiz_emotes; insert into ergebnis values ('Tabelle nicht direkt lesbar', false);
  exception when insufficient_privilege then insert into ergebnis values ('Tabelle nicht direkt lesbar', true); end $$;
insert into merk select 'quiz', public.hub_quiz_starten('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000e1',2,20)::text;
insert into ergebnis select 'Am Anfang keine Emotes, aber erlaubt', public.hub_quiz_emotes((select v::uuid from merk where k = 'quiz'), null) = '{"an": true, "liste": [], "neuste": 0}'::jsonb;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
do $$ begin perform public.hub_quiz_emote((select v::uuid from merk where k = 'quiz'), 'daumen'); insert into ergebnis values ('Vor dem Beitreten geht nichts', false);
  exception when others then insert into ergebnis values ('Vor dem Beitreten geht nichts', sqlerrm = 'nicht_dabei'); end $$;
select public.hub_quiz_beitreten((select v::uuid from merk where k = 'quiz'));
insert into ergebnis select 'Kind sieht: Emotes erlaubt', (public.hub_quiz_kind_stand((select v::uuid from merk where k = 'quiz')) ->> 'emotes')::boolean;
insert into ergebnis select 'Gratis-Emote geht', public.hub_quiz_emote((select v::uuid from merk where k = 'quiz'), 'daumen');
insert into ergebnis select 'Sofort nochmals geht nicht', not public.hub_quiz_emote((select v::uuid from merk where k = 'quiz'), 'weinen');
reset role;
update public.quiz_emotes set erstellt = erstellt - interval '4 seconds';
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Nicht gekauftes Emote geht nicht', not public.hub_quiz_emote((select v::uuid from merk where k = 'quiz'), 'tod');
insert into ergebnis select 'Unbekanntes Emote geht nicht', not public.hub_quiz_emote((select v::uuid from merk where k = 'quiz'), 'quatsch');
reset role;
select public.hub_intern_spielstand('00000000-0000-0000-0000-0000000000c1');
update public.kind_spielstand set besitz = besitz || 'emote-tod'::text where schueler_id = '00000000-0000-0000-0000-0000000000c1';
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Gekauftes Emote geht', public.hub_quiz_emote((select v::uuid from merk where k = 'quiz'), 'tod');
do $$ begin perform public.hub_quiz_emotes((select v::uuid from merk where k = 'quiz'), 0); insert into ergebnis values ('Kind kann die Tafel nicht abfragen', false);
  exception when others then insert into ergebnis values ('Kind kann die Tafel nicht abfragen', sqlerrm = 'quiz_unbekannt'); end $$;
do $$ begin perform public.hub_quiz_emotes_setzen((select v::uuid from merk where k = 'quiz'), false); insert into ergebnis values ('Kind kann nicht ausschalten', false);
  exception when others then insert into ergebnis values ('Kind kann nicht ausschalten', sqlerrm = 'quiz_unbekannt'); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c3","role":"authenticated"}',true);
do $$ begin perform public.hub_quiz_emote((select v::uuid from merk where k = 'quiz'), 'daumen'); insert into ergebnis values ('Kind einer anderen Klasse', false);
  exception when others then insert into ergebnis values ('Kind einer anderen Klasse', sqlerrm = 'nicht_dabei'); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',true);
do $$ begin perform public.hub_quiz_emotes((select v::uuid from merk where k = 'quiz'), 0); insert into ergebnis values ('Fremde Lehrperson', false);
  exception when others then insert into ergebnis values ('Fremde Lehrperson', sqlerrm = 'quiz_unbekannt'); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Tafel bekommt beide mit Namen', jsonb_array_length(public.hub_quiz_emotes((select v::uuid from merk where k = 'quiz'), 0) -> 'liste') = 2 and (public.hub_quiz_emotes((select v::uuid from merk where k = 'quiz'), 0) -> 'liste' -> 1 ->> 'emote') = 'tod' and (public.hub_quiz_emotes((select v::uuid from merk where k = 'quiz'), 0) -> 'liste' -> 1 ->> 'name') = 'Testeins P.';
insert into ergebnis select 'Nach der neusten Nummer kommt nichts mehr', jsonb_array_length(public.hub_quiz_emotes((select v::uuid from merk where k = 'quiz'), (public.hub_quiz_emotes((select v::uuid from merk where k = 'quiz'), 0) ->> 'neuste')::bigint) -> 'liste') = 0;
select public.hub_quiz_emotes_setzen((select v::uuid from merk where k = 'quiz'), false);
insert into ergebnis select 'Ausgeschaltet: Tafel zeigt nichts', not (public.hub_quiz_emotes((select v::uuid from merk where k = 'quiz'), 0) ->> 'an')::boolean and jsonb_array_length(public.hub_quiz_emotes((select v::uuid from merk where k = 'quiz'), 0) -> 'liste') = 0;
reset role;
update public.quiz_emotes set erstellt = erstellt - interval '4 seconds';
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Ausgeschaltet: Kind kann nicht schicken', not public.hub_quiz_emote((select v::uuid from merk where k = 'quiz'), 'daumen') and not (public.hub_quiz_kind_stand((select v::uuid from merk where k = 'quiz')) ->> 'emotes')::boolean;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
select public.hub_quiz_emotes_setzen((select v::uuid from merk where k = 'quiz'), true);
select public.hub_quiz_weiter((select v::uuid from merk where k = 'quiz'));
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Während der Frage geht nichts', not public.hub_quiz_emote((select v::uuid from merk where k = 'quiz'), 'daumen');
reset role;
update public.quizze set status = 'auswertung' where id = (select v::uuid from merk where k = 'quiz');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Nach der Frage geht es wieder', public.hub_quiz_emote((select v::uuid from merk where k = 'quiz'), 'daumen');
reset role;
update public.quiz_emotes set erstellt = erstellt - interval '4 seconds';
set local role authenticated;
reset role;
update public.quizze set erklaerung_offen = true where id = (select v::uuid from merk where k = 'quiz');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Bei der Erklärung geht nichts', not public.hub_quiz_emote((select v::uuid from merk where k = 'quiz'), 'daumen');

reset role;
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
