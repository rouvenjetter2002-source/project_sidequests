-- Prüft Bilder in eigenen Aufgaben: Speicher «aufgaben-bilder», Bild-Feld der Aufgabe, wer welches Bild sieht.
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


set local role authenticated;

-- Anna lädt Bilder in ihren Ordner
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into storage.objects (bucket_id, name) values ('aufgaben-bilder','00000000-0000-0000-0000-0000000000a1/11111111-1111-4111-8111-111111111111.webp'), ('aufgaben-bilder','00000000-0000-0000-0000-0000000000a1/22222222-2222-4222-8222-222222222222.jpg'), ('aufgaben-bilder','00000000-0000-0000-0000-0000000000a1/33333333-3333-4333-8333-333333333333.webp');
insert into ergebnis select 'Anna sieht ihre 3 Bilder', count(*) = 3 from storage.objects where bucket_id = 'aufgaben-bilder';
do $$ begin insert into storage.objects (bucket_id, name) values ('aufgaben-bilder','00000000-0000-0000-0000-0000000000b2/44444444-4444-4444-8444-444444444444.webp'); insert into ergebnis values ('Anna lädt nicht in fremden Ordner', false);
  exception when others then insert into ergebnis values ('Anna lädt nicht in fremden Ordner', true); end $$;
insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung, bild, erklaerung_bild) values
  ('00000000-0000-0000-0000-0000000000e1','auswahl','Welcher Fluss ist auf dem Bild?','{"antworten":["Rhein","Aare"],"richtig":0,"mischen":true}','Das ist der Rhein.',
   '{"pfad":"00000000-0000-0000-0000-0000000000a1/11111111-1111-4111-8111-111111111111.webp","alt":"Ein breiter Fluss"}','{"pfad":"00000000-0000-0000-0000-0000000000a1/22222222-2222-4222-8222-222222222222.jpg","alt":"Karte mit dem Rhein"}');
insert into ergebnis select 'Aufgabe mit 2 Bildern gespeichert', count(*) = 1 from public.aufgaben where bild is not null and erklaerung_bild is not null;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung, bild) values ('00000000-0000-0000-0000-0000000000e1','auswahl','x','{"antworten":["A","B"],"richtig":0,"mischen":true}','x','{"pfad":"00000000-0000-0000-0000-0000000000a1/33333333-3333-4333-8333-333333333333.webp","alt":"  "}'); insert into ergebnis values ('Bild ohne Beschreibung verboten', false);
  exception when check_violation then insert into ergebnis values ('Bild ohne Beschreibung verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung, bild) values ('00000000-0000-0000-0000-0000000000e1','auswahl','x','{"antworten":["A","B"],"richtig":0,"mischen":true}','x','{"pfad":"../geheim.webp","alt":"x"}'); insert into ergebnis values ('fremder Pfad (..) verboten', false);
  exception when check_violation then insert into ergebnis values ('fremder Pfad (..) verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung, bild) values ('00000000-0000-0000-0000-0000000000e1','auswahl','x','{"antworten":["A","B"],"richtig":0,"mischen":true}','x','{"pfad":"00000000-0000-0000-0000-0000000000a1/33333333-3333-4333-8333-333333333333.webp","alt":"x","url":"http://x"}'); insert into ergebnis values ('zusätzliche Angaben im Bild verboten', false);
  exception when check_violation then insert into ergebnis values ('zusätzliche Angaben im Bild verboten', true); end $$;

-- Beat sieht Annas Bilder nicht
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',true);
insert into ergebnis select 'Beat sieht keine fremden Bilder', count(*) = 0 from storage.objects where bucket_id = 'aufgaben-bilder';
do $$ declare n int; begin with g as (delete from storage.objects where bucket_id = 'aufgaben-bilder' returning 1) select count(*) into n from g; insert into ergebnis values ('Beat löscht keine fremden Bilder', n = 0);
  exception when others then insert into ergebnis values ('Beat löscht keine fremden Bilder', true); end $$;

-- Kind 1 (Kurs eingeschaltet): sieht nur die Bilder seiner Aufgaben
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind 1 sieht die 2 Bilder seiner Aufgabe', count(*) = 2 from storage.objects where bucket_id = 'aufgaben-bilder';
insert into ergebnis select 'Kind 1 sieht unbenutztes Bild nicht', count(*) = 0 from storage.objects where name = '00000000-0000-0000-0000-0000000000a1/33333333-3333-4333-8333-333333333333.webp';
insert into ergebnis select 'Kind 1 bekommt Bild und Beschreibung mit', public.hub_kind_eigene_kurse() -> 0 -> 'themen' -> 0 -> 'aufgaben' -> 0 -> 'bild' ->> 'alt' = 'Ein breiter Fluss';
do $$ begin insert into storage.objects (bucket_id, name) values ('aufgaben-bilder','00000000-0000-0000-0000-0000000000c1/55555555-5555-4555-8555-555555555555.webp'); insert into ergebnis values ('Kind lädt keine Bilder hoch', false);
  exception when others then insert into ergebnis values ('Kind lädt keine Bilder hoch', true); end $$;
do $$ declare n int; begin with g as (delete from storage.objects where bucket_id = 'aufgaben-bilder' returning 1) select count(*) into n from g; insert into ergebnis values ('Kind löscht keine Bilder', n = 0);
  exception when others then insert into ergebnis values ('Kind löscht keine Bilder', true); end $$;

-- Kind 2 (Kurs in seiner Klasse ausgeschaltet)
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
insert into ergebnis select 'Kind 2 sieht keine Bilder', count(*) = 0 from storage.objects where bucket_id = 'aufgaben-bilder';

reset role;
select * from ergebnis;
rollback;
