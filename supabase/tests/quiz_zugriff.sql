-- Prüft das Live-Quiz: Start, Beitreten, Antworten, Punkte, Auswertung, Zugriffsschutz.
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

-- Direkter Zugriff auf die Tabellen ist verboten
do $$ begin perform count(*) from public.quiz_fragen; insert into ergebnis values ('Tabelle quiz_fragen nicht direkt lesbar', false);
  exception when insufficient_privilege then insert into ergebnis values ('Tabelle quiz_fragen nicht direkt lesbar', true); end $$;
do $$ begin perform public.hub_quiz_korrekt('auswahl','{}','1'); insert into ergebnis values ('Prüffunktion nicht aufrufbar', false);
  exception when insufficient_privilege then insert into ergebnis values ('Prüffunktion nicht aufrufbar', true); end $$;

-- Starten
do $$ begin perform public.hub_quiz_starten('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000e2',5,20); insert into ergebnis values ('Thema ohne passende Aufgaben', false);
  exception when others then insert into ergebnis values ('Thema ohne passende Aufgaben', sqlerrm = 'keine_aufgaben'); end $$;
do $$ begin perform public.hub_quiz_starten('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000e1',5,2); insert into ergebnis values ('Zeit zu kurz', false);
  exception when others then insert into ergebnis values ('Zeit zu kurz', sqlerrm = 'ungueltige_angaben'); end $$;
insert into merk select 'quiz', public.hub_quiz_starten('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000e1',5,20)::text;
insert into ergebnis select 'Quiz hat nur die 2 passenden Aufgaben (nicht «zahl»)', (public.hub_quiz_lehrer_stand(v::uuid) ->> 'anzahl') = '2' from merk where k = 'quiz';
insert into ergebnis select 'Lobby', (public.hub_quiz_lehrer_stand(v::uuid) ->> 'status') = 'lobby' from merk where k = 'quiz';

-- Andere Lehrperson hat keinen Zugriff
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',true);
do $$ declare q uuid := (select v::uuid from merk where k = 'quiz'); begin perform public.hub_quiz_lehrer_stand(q); insert into ergebnis values ('Fremde Lehrperson sieht Quiz nicht', false);
  exception when others then insert into ergebnis values ('Fremde Lehrperson sieht Quiz nicht', sqlerrm = 'quiz_unbekannt'); end $$;
do $$ declare q uuid := (select v::uuid from merk where k = 'quiz'); begin perform public.hub_quiz_weiter(q); insert into ergebnis values ('Fremde Lehrperson kann nicht weiter', false);
  exception when others then insert into ergebnis values ('Fremde Lehrperson kann nicht weiter', sqlerrm = 'quiz_unbekannt'); end $$;
do $$ begin perform public.hub_quiz_starten('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000e1',5,20); insert into ergebnis values ('Fremde Klasse nicht startbar', false);
  exception when others then insert into ergebnis values ('Fremde Klasse nicht startbar', sqlerrm in ('klasse_unbekannt','keine_lehrperson')); end $$;

-- Kind 3 (andere Klasse) sieht nichts; Kind 1 sieht das Quiz
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c3","role":"authenticated"}',true);
insert into ergebnis select 'Kind aus anderer Klasse: kein Quiz', public.hub_quiz_aktiv() is null;
do $$ declare q uuid := (select v::uuid from merk where k = 'quiz'); begin perform public.hub_quiz_beitreten(q); insert into ergebnis values ('Kind aus anderer Klasse kann nicht beitreten', false);
  exception when others then insert into ergebnis values ('Kind aus anderer Klasse kann nicht beitreten', sqlerrm = 'quiz_unbekannt'); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind sieht Quiz seiner Klasse', (public.hub_quiz_aktiv() ->> 'thema') = 'Flüsse';
do $$ declare q uuid := (select v::uuid from merk where k = 'quiz'); begin perform public.hub_quiz_antworten(q, '1'); insert into ergebnis values ('Ohne Beitritt nicht antworten', false);
  exception when others then insert into ergebnis values ('Ohne Beitritt nicht antworten', sqlerrm = 'nicht_dabei'); end $$;
select public.hub_quiz_beitreten(v::uuid) from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
select public.hub_quiz_beitreten(v::uuid) from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Lehrperson sieht 2 Kinder in der Lobby', jsonb_array_length(public.hub_quiz_lehrer_stand(v::uuid) -> 'teilnehmer') = 2 from merk where k = 'quiz';
select public.hub_quiz_weiter(v::uuid) from merk where k = 'quiz';
insert into ergebnis select 'Erste Frage läuft', (public.hub_quiz_lehrer_stand(v::uuid) ->> 'status') = 'frage' and (public.hub_quiz_lehrer_stand(v::uuid) ->> 'nr') = '0' from merk where k = 'quiz';
insert into ergebnis select 'Lehrperson sieht die Lösung erst in der Auswertung', (public.hub_quiz_lehrer_stand(v::uuid) -> 'frage') ? 'richtig' = false from merk where k = 'quiz';

-- Kind sieht die Lösung nicht, solange die Frage läuft
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind sieht keine Lösung während der Frage', not ((public.hub_quiz_kind_stand(v::uuid) -> 'frage') ? 'richtig') and (public.hub_quiz_kind_stand(v::uuid) -> 'frage') ? 'frage' from merk where k = 'quiz';

-- Die richtige Antwort je nach Frage bestimmen (die Reihenfolge der Fragen ist zufällig)
create temp table art_jetzt(art text) on commit drop;
grant all on art_jetzt to authenticated;
insert into art_jetzt select (public.hub_quiz_kind_stand(v::uuid) -> 'frage' ->> 'art') from merk where k = 'quiz';
-- Der Vorlauf «3, 2, 1» ist vorbei
reset role;
update public.quizze set frage_start = now() - interval '1 second' where id = (select v::uuid from merk where k = 'quiz');
set local role authenticated;
-- Kind 1 antwortet richtig, Kind 2 falsch
select public.hub_quiz_antworten(v::uuid, case when (select art from art_jetzt) = 'auswahl' then '1'::jsonb else '[0,1]'::jsonb end) from merk where k = 'quiz';
do $$ declare q uuid := (select v::uuid from merk where k = 'quiz'); begin perform public.hub_quiz_antworten(q, '0'); insert into ergebnis values ('Zweite Antwort zählt nicht', true);
  exception when others then insert into ergebnis values ('Zweite Antwort zählt nicht', false); end $$;
insert into ergebnis select 'Kind 1 hat noch keine Auswertung (Kind 2 fehlt)', (public.hub_quiz_kind_stand(v::uuid) ->> 'status') = 'frage' from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
select public.hub_quiz_antworten(v::uuid, case when (select art from art_jetzt) = 'auswahl' then '0'::jsonb else '[2]'::jsonb end) from merk where k = 'quiz';
-- Alle haben geantwortet: die Frage ist beendet
insert into ergebnis select 'Alle haben geantwortet: Auswertung', (public.hub_quiz_kind_stand(v::uuid) ->> 'status') = 'auswertung' from merk where k = 'quiz';
insert into ergebnis select 'Kind 2 war falsch, 0 Punkte', (public.hub_quiz_kind_stand(v::uuid) ->> 'richtig') = 'false' and (public.hub_quiz_kind_stand(v::uuid) ->> 'punkte') = '0' from merk where k = 'quiz';
insert into ergebnis select 'Lösung jetzt sichtbar', (public.hub_quiz_kind_stand(v::uuid) -> 'frage') ? 'richtig' from merk where k = 'quiz';
do $$ declare q uuid := (select v::uuid from merk where k = 'quiz'); begin perform public.hub_quiz_antworten(q, '1'); insert into ergebnis values ('Nach der Frage nicht mehr antworten', false);
  exception when others then insert into ergebnis values ('Nach der Frage nicht mehr antworten', sqlerrm = 'frage_vorbei'); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind 1 richtig mit 500 bis 1000 Punkten, Rang 1', (public.hub_quiz_kind_stand(v::uuid) ->> 'richtig') = 'true' and (public.hub_quiz_kind_stand(v::uuid) ->> 'punkte')::int between 500 and 1000 and (public.hub_quiz_kind_stand(v::uuid) ->> 'rang') = '1' from merk where k = 'quiz';

-- Lehrperson: Auswertung, zweite Frage, Zeit läuft ab, Ende
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Verteilung zählt die Antworten', (select sum(value::int) from jsonb_each_text(public.hub_quiz_lehrer_stand(v::uuid) -> 'verteilung')) >= 2 from merk where k = 'quiz';
select public.hub_quiz_weiter(v::uuid) from merk where k = 'quiz';
insert into ergebnis select 'Zweite Frage', (public.hub_quiz_lehrer_stand(v::uuid) ->> 'nr') = '1' and (public.hub_quiz_lehrer_stand(v::uuid) ->> 'status') = 'frage' from merk where k = 'quiz';
reset role;
update public.quizze set frage_start = now() - interval '30 seconds' where id = (select v::uuid from merk where k = 'quiz');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Zeit abgelaufen: Auswertung', (public.hub_quiz_lehrer_stand(v::uuid) ->> 'status') = 'auswertung' from merk where k = 'quiz';
select public.hub_quiz_weiter(v::uuid) from merk where k = 'quiz';
insert into ergebnis select 'Nach der letzten Frage: Ende', (public.hub_quiz_lehrer_stand(v::uuid) ->> 'status') = 'ende' from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind sieht nach dem Ende kein Quiz mehr', public.hub_quiz_aktiv() is null;
insert into ergebnis select 'Rangliste am Ende hat 2 Kinder', jsonb_array_length(public.hub_quiz_kind_stand(v::uuid) -> 'beste') = 2 from merk where k = 'quiz';

-- Neues Quiz beendet ein altes
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into merk select 'quiz2', public.hub_quiz_starten('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000e1',1,10)::text;
insert into ergebnis select 'Mit Anzahl 1 gibt es 1 Frage', (public.hub_quiz_lehrer_stand(v::uuid) ->> 'anzahl') = '1' from merk where k = 'quiz2';
select public.hub_quiz_beenden(v::uuid) from merk where k = 'quiz2';
insert into ergebnis select 'Beenden klappt', (public.hub_quiz_lehrer_stand(v::uuid) ->> 'status') = 'ende' from merk where k = 'quiz2';

reset role;
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
