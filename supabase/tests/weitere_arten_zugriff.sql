-- Prüft die Inhalte der Aufgabenarten wort, mehrfach, luecken, reihenfolge, gruppen, verbinden, zahlenstrahl, bildstelle.
-- Ändert nichts (alles wird zurückgenommen). Jede Zeile im Ergebnis soll in der Spalte «ok» true zeigen.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;

create temp table fall(test text, art text, inhalt text, soll boolean) on commit drop;
insert into fall values
-- wort
('wort ok', 'wort', '{"loesungen":["Bern","Berne"],"gross":false,"fehler":[{"wert":"Zürich","text":"Das ist die grösste Stadt."}]}', true),
('wort ohne Lösung', 'wort', '{"loesungen":[],"gross":false,"fehler":[]}', false),
('wort 7 Lösungen', 'wort', '{"loesungen":["a","b","c","d","e","f","g"],"gross":false,"fehler":[]}', false),
('wort doppelte Lösung', 'wort', '{"loesungen":["Bern","bern"],"gross":false,"fehler":[]}', false),
('wort Fehler = Lösung', 'wort', '{"loesungen":["Bern"],"gross":false,"fehler":[{"wert":"BERN","text":"x"}]}', false),
('wort Fehler ohne Satz', 'wort', '{"loesungen":["Bern"],"gross":false,"fehler":[{"wert":"Zug","text":" "}]}', false),
('wort 4 Fehler', 'wort', '{"loesungen":["Bern"],"gross":false,"fehler":[{"wert":"a","text":"x"},{"wert":"b","text":"x"},{"wert":"c","text":"x"},{"wert":"d","text":"x"}]}', false),
('wort gross fehlt', 'wort', '{"loesungen":["Bern"],"fehler":[],"extra":1}', false),
-- mehrfach
('mehrfach ok', 'mehrfach', '{"antworten":["4","7","10","13"],"richtig":[0,2],"mischen":true,"verraten":true}', true),
('mehrfach alle richtig', 'mehrfach', '{"antworten":["4","7"],"richtig":[0,1],"mischen":true,"verraten":true}', false),
('mehrfach keine richtig', 'mehrfach', '{"antworten":["4","7"],"richtig":[],"mischen":true,"verraten":true}', false),
('mehrfach Nummer ausserhalb', 'mehrfach', '{"antworten":["4","7","9"],"richtig":[3],"mischen":true,"verraten":true}', false),
('mehrfach doppelte Nummer', 'mehrfach', '{"antworten":["4","7","9"],"richtig":[1,1],"mischen":true,"verraten":true}', false),
('mehrfach doppelte Antwort', 'mehrfach', '{"antworten":["4","4","9"],"richtig":[1],"mischen":true,"verraten":true}', false),
('mehrfach 1 Antwort', 'mehrfach', '{"antworten":["4"],"richtig":[0],"mischen":true,"verraten":true}', false),
-- luecken
('luecken ok tippen', 'luecken', '{"teile":["Der "," fliesst durch ","."],"woerter":["Rhein","Basel"],"modus":"tippen","ablenker":[],"gross":false}', true),
('luecken ok waehlen', 'luecken', '{"teile":["Der "," fliesst."],"woerter":["Rhein"],"modus":"waehlen","ablenker":["Aare","Reuss"],"gross":false}', true),
('luecken Teile passen nicht', 'luecken', '{"teile":["Der "],"woerter":["Rhein","Basel"],"modus":"tippen","ablenker":[],"gross":false}', false),
('luecken ohne Lücke', 'luecken', '{"teile":["Der"],"woerter":[],"modus":"tippen","ablenker":[],"gross":false}', false),
('luecken 5 Lücken', 'luecken', '{"teile":["","","","","",""],"woerter":["a","b","c","d","e"],"modus":"tippen","ablenker":[],"gross":false}', false),
('luecken Ablenker beim Tippen', 'luecken', '{"teile":["Der "," fliesst."],"woerter":["Rhein"],"modus":"tippen","ablenker":["Aare"],"gross":false}', false),
('luecken Ablenker = Wort', 'luecken', '{"teile":["Der "," fliesst."],"woerter":["Rhein"],"modus":"waehlen","ablenker":["rhein"],"gross":false}', false),
('luecken unbekannter Modus', 'luecken', '{"teile":["Der "," fliesst."],"woerter":["Rhein"],"modus":"ziehen","ablenker":[],"gross":false}', false),
('luecken fehlender Schlüssel', 'luecken', '{"teile":["Der "," fliesst."],"woerter":["Rhein"],"modus2":"tippen","ablenker":[],"gross":false}', false),
-- reihenfolge
('reihenfolge ok', 'reihenfolge', '{"eintraege":["3","8","12"],"anfang":"klein","ende":"gross"}', true),
('reihenfolge ok ohne Beschriftung', 'reihenfolge', '{"eintraege":["3","8","12"],"anfang":"","ende":""}', true),
('reihenfolge 2 Einträge', 'reihenfolge', '{"eintraege":["3","8"],"anfang":"","ende":""}', false),
('reihenfolge 7 Einträge', 'reihenfolge', '{"eintraege":["1","2","3","4","5","6","7"],"anfang":"","ende":""}', false),
('reihenfolge doppelt', 'reihenfolge', '{"eintraege":["3","3","12"],"anfang":"","ende":""}', false),
('reihenfolge Beschriftung zu lang', 'reihenfolge', '{"eintraege":["3","8","12"],"anfang":"123456789012345678901","ende":""}', false),
-- gruppen
('gruppen ok', 'gruppen', '{"gruppen":["gerade","ungerade"],"karten":[{"text":"4","gruppe":0},{"text":"7","gruppe":1},{"text":"10","gruppe":0}]}', true),
('gruppen leere Gruppe', 'gruppen', '{"gruppen":["gerade","ungerade"],"karten":[{"text":"4","gruppe":0},{"text":"6","gruppe":0},{"text":"10","gruppe":0}]}', false),
('gruppen Nummer ausserhalb', 'gruppen', '{"gruppen":["gerade","ungerade"],"karten":[{"text":"4","gruppe":0},{"text":"7","gruppe":2},{"text":"10","gruppe":0}]}', false),
('gruppen 2 Karten', 'gruppen', '{"gruppen":["gerade","ungerade"],"karten":[{"text":"4","gruppe":0},{"text":"7","gruppe":1}]}', false),
('gruppen doppelte Karte', 'gruppen', '{"gruppen":["gerade","ungerade"],"karten":[{"text":"4","gruppe":0},{"text":"4","gruppe":1},{"text":"10","gruppe":0}]}', false),
('gruppen 4 Gruppen', 'gruppen', '{"gruppen":["a","b","c","d"],"karten":[{"text":"1","gruppe":0},{"text":"2","gruppe":1},{"text":"3","gruppe":2}]}', false),
-- verbinden
('verbinden ok', 'verbinden', '{"paare":[{"links":"Schweiz","rechts":"Bern"},{"links":"Frankreich","rechts":"Paris"}]}', true),
('verbinden 1 Paar', 'verbinden', '{"paare":[{"links":"Schweiz","rechts":"Bern"}]}', false),
('verbinden doppelt links', 'verbinden', '{"paare":[{"links":"Schweiz","rechts":"Bern"},{"links":"schweiz","rechts":"Paris"}]}', false),
('verbinden doppelt rechts', 'verbinden', '{"paare":[{"links":"Schweiz","rechts":"Bern"},{"links":"Frankreich","rechts":"Bern"}]}', false),
('verbinden leeres Feld', 'verbinden', '{"paare":[{"links":"Schweiz","rechts":" "},{"links":"Frankreich","rechts":"Paris"}]}', false),
-- zahlenstrahl
('strahl ok', 'zahlenstrahl', '{"anfang":0,"ende":1,"abschnitte":10,"wert":0.7}', true),
('strahl ok negativ', 'zahlenstrahl', '{"anfang":-10,"ende":10,"abschnitte":4,"wert":-5}', true),
('strahl Wert zwischen Strichen', 'zahlenstrahl', '{"anfang":0,"ende":1,"abschnitte":10,"wert":0.75}', false),
('strahl Ende vor Anfang', 'zahlenstrahl', '{"anfang":5,"ende":1,"abschnitte":4,"wert":1}', false),
('strahl 1 Abschnitt', 'zahlenstrahl', '{"anfang":0,"ende":1,"abschnitte":1,"wert":1}', false),
('strahl 21 Abschnitte', 'zahlenstrahl', '{"anfang":0,"ende":21,"abschnitte":21,"wert":1}', false),
('strahl Wert ausserhalb', 'zahlenstrahl', '{"anfang":0,"ende":1,"abschnitte":10,"wert":1.1}', false),
('strahl Zahl als Text', 'zahlenstrahl', '{"anfang":"0","ende":1,"abschnitte":10,"wert":0.7}', false),
-- bildstelle
('bildstelle ok', 'bildstelle', '{"x":0.4,"y":0.6,"radius":"mittel"}', true),
('bildstelle x zu gross', 'bildstelle', '{"x":1.2,"y":0.6,"radius":"mittel"}', false),
('bildstelle Radius unbekannt', 'bildstelle', '{"x":0.4,"y":0.6,"radius":"riesig"}', false),
('bildstelle ohne Radius', 'bildstelle', '{"x":0.4,"y":0.6,"z":1}', false),
-- Inhalt ist kein Objekt, unbekannte Art
('Inhalt Text', 'wort', '"Bern"', false),
('Inhalt Liste', 'verbinden', '[1,2]', false),
('unbekannte Art', 'malen', '{}', false);

insert into ergebnis select test, public.hub_aufgabe_inhalt_gueltig(art, inhalt::jsonb) = soll from fall;

-- Bildstelle braucht ein Bild
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x');
insert into public.kurse (id, lehrperson_id, name, farbe) values ('00000000-0000-0000-0000-0000000000f1','00000000-0000-0000-0000-0000000000a1','Geografie','tuerkis');
insert into public.themen (id, kurs_id, name) values ('00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-0000000000f1','Karte');
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','bildstelle','Tippe auf Basel.','{"x":0.4,"y":0.6,"radius":"mittel"}','Basel liegt im Nordwesten.'); insert into ergebnis values ('bildstelle ohne Bild verboten', false);
  exception when check_violation then insert into ergebnis values ('bildstelle ohne Bild verboten', true); end $$;
insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung, bild) values ('00000000-0000-0000-0000-0000000000e1','bildstelle','Tippe auf Basel.','{"x":0.4,"y":0.6,"radius":"mittel"}','Basel liegt im Nordwesten.','{"pfad":"00000000-0000-0000-0000-0000000000a1/11111111-1111-4111-8111-111111111111.webp","alt":"Karte der Schweiz"}');
insert into ergebnis select 'bildstelle mit Bild gespeichert', count(*) = 1 from public.aufgaben where art = 'bildstelle';

select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
