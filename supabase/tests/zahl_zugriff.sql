-- Prüft die Aufgabenart «zahl» (Zahl eingeben) und dass die älteren Arten weiter geprüft werden.
-- Ändert nichts (alles wird zurückgenommen). Jede Zeile im Ergebnis soll in der Spalte «ok» true zeigen.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated, anon;

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x');
insert into public.kurse (id, lehrperson_id, name, farbe) values ('00000000-0000-0000-0000-0000000000f1','00000000-0000-0000-0000-0000000000a1','Mathe','tuerkis');
insert into public.themen (id, kurs_id, name) values ('00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-0000000000f1','Plus');

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);

-- Gültige Aufgaben
insert into public.aufgaben (thema_id, art, stufe, frage, inhalt, erklaerung) values
  ('00000000-0000-0000-0000-0000000000e1','zahl',1,'Wie viel ist 7 + 5?','{"wert":12,"einheit":"","toleranz":0,"fehler":[{"wert":2,"text":"Du hast minus gerechnet."}]}','7 und 5 sind 12.'),
  ('00000000-0000-0000-0000-0000000000e1','zahl',2,'Wie lang ist der Stift?','{"wert":0.75,"einheit":"cm","toleranz":0.05,"fehler":[]}','Messen.'),
  ('00000000-0000-0000-0000-0000000000e1','zahl',3,'Was ist 3 - 8?','{"wert":-5,"einheit":"","toleranz":0,"fehler":[{"wert":5,"text":"Das Vorzeichen fehlt."},{"wert":11,"text":"Du hast plus gerechnet."},{"wert":-11,"text":"x"}]}','Minus.');
insert into ergebnis select '3 Zahl-Aufgaben gespeichert', count(*) = 3 from public.aufgaben where art = 'zahl';

-- Ungültige Inhalte
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','zahl','x','{}','x'); insert into ergebnis values ('leerer Inhalt verboten', false);
  exception when check_violation then insert into ergebnis values ('leerer Inhalt verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','zahl','x','{"wert":"12","einheit":"","toleranz":0,"fehler":[]}','x'); insert into ergebnis values ('Zahl als Text verboten', false);
  exception when check_violation then insert into ergebnis values ('Zahl als Text verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','zahl','x','{"wert":1000001,"einheit":"","toleranz":0,"fehler":[]}','x'); insert into ergebnis values ('Zahl zu gross verboten', false);
  exception when check_violation then insert into ergebnis values ('Zahl zu gross verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','zahl','x','{"wert":0.1234,"einheit":"","toleranz":0,"fehler":[]}','x'); insert into ergebnis values ('4 Stellen nach dem Punkt verboten', false);
  exception when check_violation then insert into ergebnis values ('4 Stellen nach dem Punkt verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','zahl','x','{"wert":1,"einheit":"","toleranz":-1,"fehler":[]}','x'); insert into ergebnis values ('negative Toleranz verboten', false);
  exception when check_violation then insert into ergebnis values ('negative Toleranz verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','zahl','x','{"wert":1,"einheit":"Kilometer!!","toleranz":0,"fehler":[]}','x'); insert into ergebnis values ('Einheit über 10 Zeichen verboten', false);
  exception when check_violation then insert into ergebnis values ('Einheit über 10 Zeichen verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','zahl','x','{"wert":1,"einheit":"","toleranz":0,"fehler":[{"wert":1,"text":"x"}]}','x'); insert into ergebnis values ('falsche Zahl = richtige Zahl verboten', false);
  exception when check_violation then insert into ergebnis values ('falsche Zahl = richtige Zahl verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','zahl','x','{"wert":1,"einheit":"","toleranz":0,"fehler":[{"wert":2,"text":"a"},{"wert":2.0,"text":"b"}]}','x'); insert into ergebnis values ('doppelte falsche Zahl verboten', false);
  exception when check_violation then insert into ergebnis values ('doppelte falsche Zahl verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','zahl','x','{"wert":1,"einheit":"","toleranz":0,"fehler":[{"wert":2,"text":"a"},{"wert":3,"text":"b"},{"wert":4,"text":"c"},{"wert":5,"text":"d"}]}','x'); insert into ergebnis values ('mehr als 3 Fehler verboten', false);
  exception when check_violation then insert into ergebnis values ('mehr als 3 Fehler verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','zahl','x','{"wert":1,"einheit":"","toleranz":0,"fehler":[{"wert":2,"text":"  "}]}','x'); insert into ergebnis values ('leerer Satz verboten', false);
  exception when check_violation then insert into ergebnis values ('leerer Satz verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','zahl','x','{"wert":1,"einheit":"","toleranz":0,"fehler":["abc"]}','x'); insert into ergebnis values ('Fehler-Eintrag ohne Form verboten', false);
  exception when check_violation then insert into ergebnis values ('Fehler-Eintrag ohne Form verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','zahl','x','{"wert":1,"einheit":"","toleranz":0,"fehler":[],"extra":1}','x'); insert into ergebnis values ('zusätzliche Angaben verboten', false);
  exception when check_violation then insert into ergebnis values ('zusätzliche Angaben verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','zahl','x','5','x'); insert into ergebnis values ('Inhalt ohne Objekt verboten', false);
  exception when check_violation then insert into ergebnis values ('Inhalt ohne Objekt verboten', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','auswahl','x','{"wert":1,"einheit":"","toleranz":0,"fehler":[]}','x'); insert into ergebnis values ('Zahl-Inhalt passt nicht zu Auswahl', false);
  exception when check_violation then insert into ergebnis values ('Zahl-Inhalt passt nicht zu Auswahl', true); end $$;
do $$ begin insert into public.aufgaben (thema_id, art, frage, inhalt, erklaerung) values ('00000000-0000-0000-0000-0000000000e1','stimmt','x','"ja"','x'); insert into ergebnis values ('stimmt mit Text als Inhalt verboten', false);
  exception when check_violation then insert into ergebnis values ('stimmt mit Text als Inhalt verboten', true); end $$;

-- Ändern ohne die Art
with g as (update public.aufgaben set inhalt = '{"wert":13,"einheit":"","toleranz":0,"fehler":[]}', stufe = 4 where frage = 'Wie viel ist 7 + 5?' returning 1)
  insert into ergebnis select 'Zahl-Aufgabe ändern klappt', count(*) = 1 from g;

reset role;
select * from ergebnis;
rollback;
