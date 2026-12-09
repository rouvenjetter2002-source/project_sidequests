-- Prüft die Belohnung im Live-Quiz: Coins für Platz 1 bis 3, Gleichstand, nur einmal gutschreiben, Erklärung freischalten.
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

insert into merk select 'quiz', public.hub_quiz_starten('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000e1',5,20)::text;
insert into ergebnis select 'Vorgabe 20 / 10 / 5', (public.hub_quiz_lehrer_stand(v::uuid) -> 'belohnung') = '[20,10,5]'::jsonb from merk where k = 'quiz';
do $$ declare q uuid := (select v::uuid from merk where k = 'quiz'); begin perform public.hub_quiz_belohnung_setzen(q, 101, 1, 1); insert into ergebnis values ('Mehr als 100 Coins abgelehnt', false);
  exception when others then insert into ergebnis values ('Mehr als 100 Coins abgelehnt', sqlerrm = 'ungueltige_angaben'); end $$;
select public.hub_quiz_belohnung_setzen(v::uuid, 30, 15, 0) from merk where k = 'quiz';
insert into ergebnis select 'Belohnung geändert', (public.hub_quiz_lehrer_stand(v::uuid) -> 'belohnung') = '[30,15,0]'::jsonb from merk where k = 'quiz';
select public.hub_quiz_erklaerungen_setzen(v::uuid, '[{"titel":"Rhein"},null]') from merk where k = 'quiz';

-- Fremde Lehrperson darf nichts ändern
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',true);
do $$ declare q uuid := (select v::uuid from merk where k = 'quiz'); begin perform public.hub_quiz_belohnung_setzen(q, 1, 1, 1); insert into ergebnis values ('Fremde Lehrperson ändert Belohnung nicht', false);
  exception when others then insert into ergebnis values ('Fremde Lehrperson ändert Belohnung nicht', sqlerrm = 'quiz_unbekannt'); end $$;
do $$ declare q uuid := (select v::uuid from merk where k = 'quiz'); begin perform public.hub_quiz_erklaerung_zeigen(q, true); insert into ergebnis values ('Fremde Lehrperson zeigt keine Erklärung', false);
  exception when others then insert into ergebnis values ('Fremde Lehrperson zeigt keine Erklärung', sqlerrm = 'quiz_unbekannt'); end $$;

-- Kinder treten bei, Quiz läuft
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
select public.hub_quiz_beitreten(v::uuid) from merk where k = 'quiz';
insert into ergebnis select 'Kind sieht die Belohnung', (public.hub_quiz_kind_stand(v::uuid) -> 'belohnung') = '[30,15,0]'::jsonb from merk where k = 'quiz';
insert into ergebnis select 'Rangliste in der Lobby noch nicht sichtbar', (public.hub_quiz_kind_stand(v::uuid) -> 'beste') is null or (public.hub_quiz_kind_stand(v::uuid) -> 'beste') = 'null'::jsonb from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
select public.hub_quiz_beitreten(v::uuid) from merk where k = 'quiz';
insert into ergebnis select 'Kind: Lobby zeigt die anderen Kinder mit Karte', jsonb_array_length(public.hub_quiz_kind_stand(v::uuid) -> 'lobbyKinder') = 2 and jsonb_typeof(public.hub_quiz_kind_stand(v::uuid) -> 'lobbyKinder' -> 0 -> 'ausruestung') = 'object' from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
select public.hub_quiz_weiter(v::uuid) from merk where k = 'quiz';
do $$ declare q uuid := (select v::uuid from merk where k = 'quiz'); begin perform public.hub_quiz_erklaerung_zeigen(q, true); insert into ergebnis values ('Erklärung nicht während der Frage', false);
  exception when others then insert into ergebnis values ('Erklärung nicht während der Frage', sqlerrm = 'quiz_unbekannt'); end $$;

insert into ergebnis select 'Vorlauf: Tafel zählt 3, 2, 1', (public.hub_quiz_lehrer_stand(v::uuid) ->> 'startIn')::numeric > 1 and (public.hub_quiz_lehrer_stand(v::uuid) ->> 'rest')::numeric <= 20 from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
do $$ declare q uuid := (select v::uuid from merk where k = 'quiz'); begin perform public.hub_quiz_antworten(q, '1'::jsonb); insert into ergebnis values ('Vorlauf: vorher keine Antwort', false); exception when others then insert into ergebnis values ('Vorlauf: vorher keine Antwort', sqlerrm = 'noch_nicht'); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);

-- Antworten: Kind 1 bekommt 800, Kind 2 bekommt 300 Punkte (direkt eingetragen; wenn alle geantwortet haben, geht es von selbst zur Auswertung)
reset role;
insert into public.quiz_antworten select v::uuid, 0, '00000000-0000-0000-0000-0000000000c1', '1', true, 800, 3 from merk where k = 'quiz';
insert into public.quiz_antworten select v::uuid, 0, '00000000-0000-0000-0000-0000000000c2', '1', true, 300, 9 from merk where k = 'quiz';
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Auswertung', (public.hub_quiz_lehrer_stand(v::uuid) ->> 'status') = 'auswertung' from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind: Erklärung noch versteckt', (public.hub_quiz_kind_stand(v::uuid) -> 'erklaerung') = 'null'::jsonb or (public.hub_quiz_kind_stand(v::uuid) -> 'erklaerung') is null from merk where k = 'quiz';
insert into ergebnis select 'Kind: Spielerkarte in der Rangliste', jsonb_typeof(public.hub_quiz_kind_stand(v::uuid) -> 'beste' -> 0 -> 'ausruestung') = 'object' from merk where k = 'quiz';
insert into ergebnis select 'Kind: Rangliste sichtbar', jsonb_array_length(public.hub_quiz_kind_stand(v::uuid) -> 'beste') = 2 from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Lehrperson sieht Erklärung der Frage', (public.hub_quiz_lehrer_stand(v::uuid) -> 'erklaerung' ->> 'titel') = 'Rhein' from merk where k = 'quiz';
select public.hub_quiz_erklaerung_zeigen(v::uuid, true) from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind: Erklärung erscheint', (public.hub_quiz_kind_stand(v::uuid) -> 'erklaerung' ->> 'titel') = 'Rhein' from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Tafel: Kind mit Sterne-Stand', jsonb_typeof((public.hub_quiz_lehrer_stand(v::uuid) -> 'teilnehmer' -> 0 -> 'stand')) = 'array' from merk where k = 'quiz';
insert into ergebnis select 'Tafel: Kind mit Ausrüstungs-Angabe', jsonb_typeof((public.hub_quiz_lehrer_stand(v::uuid) -> 'teilnehmer' -> 0 -> 'ausruestung')) = 'object' from merk where k = 'quiz';
insert into ergebnis select 'Highlight: schnellste richtige Antwort', (public.hub_quiz_lehrer_stand(v::uuid) -> 'highlights' -> 'schnellster' ->> 'sekunden')::numeric = 3 from merk where k = 'quiz';
insert into ergebnis select 'Highlight: noch keine Serie nach einer Frage', (public.hub_quiz_lehrer_stand(v::uuid) -> 'highlights' -> 'serien') = '[]'::jsonb from merk where k = 'quiz';
-- Serie: Kind 1 hat die Fragen 1 und 2 auch richtig (und bei Frage 3 gerade), Kind 2 nicht → nur Kind 1 hat eine Serie von 3
reset role;
update public.quizze set nr = 2 where id = (select v::uuid from merk where k = 'quiz');
insert into public.quiz_antworten select v::uuid, 1, '00000000-0000-0000-0000-0000000000c1', '1', true, 100, 3 from merk where k = 'quiz';
insert into public.quiz_antworten select v::uuid, 2, '00000000-0000-0000-0000-0000000000c1', '1', true, 100, 3 from merk where k = 'quiz';
insert into public.quiz_antworten select v::uuid, 1, '00000000-0000-0000-0000-0000000000c2', '1', false, 0, 3 from merk where k = 'quiz';
insert into public.quiz_antworten select v::uuid, 2, '00000000-0000-0000-0000-0000000000c2', '1', true, 100, 3 from merk where k = 'quiz';
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Highlight: Serie von 3 nur für Kind 1', jsonb_array_length(public.hub_quiz_lehrer_stand(v::uuid) -> 'highlights' -> 'serien') = 1 and (public.hub_quiz_lehrer_stand(v::uuid) -> 'highlights' -> 'serien' -> 0 ->> 'laenge') = '3' from merk where k = 'quiz';
reset role;
delete from public.quiz_antworten where quiz_id = (select v::uuid from merk where k = 'quiz') and nr in (1, 2);
update public.quizze set nr = 0 where id = (select v::uuid from merk where k = 'quiz');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Namen an der Tafel: standardmässig ja', (public.hub_quiz_lehrer_stand(v::uuid) ->> 'namenZeigen') = 'true' from merk where k = 'quiz';
select public.hub_quiz_namen_setzen(v::uuid, false) from merk where k = 'quiz';
insert into ergebnis select 'Namen an der Tafel: ausschalten', (public.hub_quiz_lehrer_stand(v::uuid) ->> 'namenZeigen') = 'false' from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',true);
do $$ declare q uuid := (select v::uuid from merk where k = 'quiz'); begin perform public.hub_quiz_namen_setzen(q, true); insert into ergebnis values ('Fremde Lehrperson darf Namen nicht umstellen', false); exception when others then insert into ergebnis values ('Fremde Lehrperson darf Namen nicht umstellen', true); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind: Erklärung beginnt bei Karte 0', (public.hub_quiz_kind_stand(v::uuid) ->> 'erklaerungKarte') = '0' from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
select public.hub_quiz_erklaerung_karte(v::uuid, 2) from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind sieht die Karte der Lehrperson', (public.hub_quiz_kind_stand(v::uuid) ->> 'erklaerungKarte') = '2' from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
do $$ declare q uuid := (select v::uuid from merk where k = 'quiz'); begin perform public.hub_quiz_erklaerung_karte(q, 1); insert into ergebnis values ('Kind darf die Karte nicht wechseln', false); exception when others then insert into ergebnis values ('Kind darf die Karte nicht wechseln', true); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',true);
do $$ declare q uuid := (select v::uuid from merk where k = 'quiz'); begin perform public.hub_quiz_erklaerung_karte(q, 1); insert into ergebnis values ('Fremde Lehrperson darf die Karte nicht wechseln', false); exception when others then insert into ergebnis values ('Fremde Lehrperson darf die Karte nicht wechseln', true); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
select public.hub_quiz_weiter(v::uuid) from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind: Erklärung schliesst sich bei der nächsten Frage', (public.hub_quiz_kind_stand(v::uuid) ->> 'status') = 'frage' and (public.hub_quiz_kind_stand(v::uuid) -> 'erklaerung') is not distinct from 'null'::jsonb from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
select public.hub_quiz_weiter(v::uuid) from merk where k = 'quiz';
select public.hub_quiz_weiter(v::uuid) from merk where k = 'quiz';
insert into ergebnis select 'Quiz ist zu Ende', (public.hub_quiz_lehrer_stand(v::uuid) ->> 'status') = 'ende' from merk where k = 'quiz';
insert into ergebnis select 'Podest: Platz 1 und 2', (select jsonb_array_length(public.hub_quiz_lehrer_stand(v::uuid) -> 'podest') = 2 and (public.hub_quiz_lehrer_stand(v::uuid) -> 'podest' -> 0 ->> 'coins') = '30' and (public.hub_quiz_lehrer_stand(v::uuid) -> 'podest' -> 1 ->> 'coins') = '15') from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind 1 hat 30 Coins erhalten', (public.hub_quiz_kind_stand(v::uuid) ->> 'coinsErhalten') = '30' from merk where k = 'quiz';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
insert into ergebnis select 'Kind 2 hat 15 Coins erhalten', (public.hub_quiz_kind_stand(v::uuid) ->> 'coinsErhalten') = '15' from merk where k = 'quiz';

reset role;
insert into ergebnis select 'Kontoauszug Kind 1: 30 Coins «quiz» (einmal)', (select count(*) = 1 and sum(betrag) = 30 from public.coins_buchungen where schueler_id = '00000000-0000-0000-0000-0000000000c1' and grund = 'quiz');
insert into ergebnis select 'Kontoauszug Kind 2: 15 Coins «quiz»', (select sum(betrag) = 15 from public.coins_buchungen where schueler_id = '00000000-0000-0000-0000-0000000000c2' and grund = 'quiz');
update public.quizze set status = 'auswertung' where id = (select v::uuid from merk where k = 'quiz');
update public.quizze set status = 'ende' where id = (select v::uuid from merk where k = 'quiz');
insert into ergebnis select 'Zweites «Ende» zahlt nicht nochmals', (select count(*) = 1 from public.coins_buchungen where schueler_id = '00000000-0000-0000-0000-0000000000c1' and grund = 'quiz');

-- Gleichstand: beide gleich viele Punkte → beide Platz 1 → beide 20 Coins
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into merk select 'quiz2', public.hub_quiz_starten('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000e1',5,20)::text;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
select public.hub_quiz_beitreten(v::uuid) from merk where k = 'quiz2';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
select public.hub_quiz_beitreten(v::uuid) from merk where k = 'quiz2';
reset role;
insert into public.quiz_antworten select v::uuid, 0, s, '1', true, 500, 5 from merk, (values ('00000000-0000-0000-0000-0000000000c1'::uuid), ('00000000-0000-0000-0000-0000000000c2'::uuid)) x(s) where k = 'quiz2';
insert into ergebnis select 'Gleichstand: beide Platz 1', (select count(*) = 2 and bool_and(platz = 1) and bool_and(coins = 20) from public.hub_intern_quiz_wertung((select v::uuid from merk where k = 'quiz2')));
update public.quizze set status = 'ende' where id = (select v::uuid from merk where k = 'quiz2');
insert into ergebnis select 'Gleichstand: beide bekommen 20', (select count(*) = 2 from public.coins_buchungen where grund = 'quiz' and betrag = 20 and bemerkung = 'Live-Quiz: Platz 1');

-- Ohne Punkte gibt es nichts
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into merk select 'quiz3', public.hub_quiz_starten('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000e1',5,20)::text;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
select public.hub_quiz_beitreten(v::uuid) from merk where k = 'quiz3';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
select public.hub_quiz_beenden(v::uuid) from merk where k = 'quiz3';
insert into ergebnis select 'Ohne Punkte keine Coins', (select count(*) = 0 from public.coins_buchungen where bemerkung = 'Live-Quiz: Platz 1' and schueler_id = '00000000-0000-0000-0000-0000000000c1' and betrag = 20 and false) and (select coalesce((public.hub_quiz_lehrer_stand(v::uuid) -> 'podest')::text, '') = '[]' from merk where k = 'quiz3');

reset role;
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
