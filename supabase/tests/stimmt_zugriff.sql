-- Prüft die Aufgabenart «stimmt» (Stimmt / Stimmt nicht) und das Ändern einer bestehenden Aufgabe.
-- Ändert nichts (alles wird zurückgenommen). Jede Zeile im Ergebnis soll in der Spalte «ok» true zeigen.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated, anon;

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
insert into public.kurse (id, lehrperson_id, name, farbe) values ('00000000-0000-0000-0000-0000000000f1','00000000-0000-0000-0000-0000000000a1','Geografie','tuerkis');
insert into public.klassen_kurse (klasse_id, kurs_id) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000f1');
insert into public.themen (id, kurs_id, name) values ('00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-0000000000f1','Flüsse');

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);

insert into public.aufgaben (thema_id, art, stufe, frage, inhalt, erklaerung) values
  ('00000000-0000-0000-0000-0000000000e1','stimmt',1,'Der Rhein fliesst durch Basel.','{"stimmt":true}','Der Rhein fliesst durch Basel.');
insert into ergebnis select 'Aussage gespeichert', count(*) = 1 from public.aufgaben where art = 'stimmt';

do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','stimmt','x','{}','x'); insert into ergebnis values ('ohne «stimmt» verboten', false);
  exception when check_violation then insert into ergebnis values ('ohne «stimmt» verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','stimmt','x','{"stimmt":"ja"}','x'); insert into ergebnis values ('«stimmt» muss ja/nein sein', false);
  exception when check_violation then insert into ergebnis values ('«stimmt» muss ja/nein sein', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','stimmt','x','{"stimmt":true,"richtig":0}','x'); insert into ergebnis values ('keine zusätzlichen Angaben', false);
  exception when check_violation then insert into ergebnis values ('keine zusätzlichen Angaben', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','stimmt','x','{"antworten":["A","B"],"richtig":0,"mischen":true}','x'); insert into ergebnis values ('Auswahl-Inhalt passt nicht zu «stimmt»', false);
  exception when check_violation then insert into ergebnis values ('Auswahl-Inhalt passt nicht zu «stimmt»', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','auswahl','x','{"stimmt":true}','x'); insert into ergebnis values ('«stimmt»-Inhalt passt nicht zu Auswahl', false);
  exception when check_violation then insert into ergebnis values ('«stimmt»-Inhalt passt nicht zu Auswahl', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','zahl','x','{"stimmt":true}','x'); insert into ergebnis values ('unbekannte Art verboten', false);
  exception when check_violation then insert into ergebnis values ('unbekannte Art verboten', true); end $$;

-- Bestehende Aufgabe ändern (ohne die Art, so wie die Webseite es macht)
with g as (update public.aufgaben set frage = 'Der Rhein fliesst durch Bern.', inhalt = '{"stimmt":false}', stufe = 2, bild = null, erklaerung_bild = null where art = 'stimmt' returning 1)
  insert into ergebnis select 'Aussage ändern klappt', count(*) = 1 from g;
do $$ begin update public.aufgaben set art = 'auswahl' where art = 'stimmt'; insert into ergebnis values ('Art ändern verboten', false);
  exception when insufficient_privilege then insert into ergebnis values ('Art ändern verboten', true); end $$;

-- Kind bekommt die Aufgabe mit dem Inhalt
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind bekommt «stimmt: false»',
  public.hub_kind_eigene_kurse() -> 0 -> 'themen' -> 0 -> 'aufgaben' -> 0 ->> 'art' = 'stimmt'
  and (public.hub_kind_eigene_kurse() -> 0 -> 'themen' -> 0 -> 'aufgaben' -> 0 -> 'inhalt' ->> 'stimmt') = 'false';

reset role;
select * from ergebnis;
rollback;
