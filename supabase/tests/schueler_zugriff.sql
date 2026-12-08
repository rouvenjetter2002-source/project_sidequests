-- Prüft Schüler-Tabellen, Benutzernamen und Startpasswörter. Ändert nichts (alles wird zurückgenommen).
-- Jede Zeile im Ergebnis soll in der Spalte «ok» true zeigen.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated, anon;

-- Benutzernamen
insert into ergebnis values
  ('Jürg K. -> juerg.k', public.hub_benutzername_basis('Jürg', 'K') = 'juerg.k'),
  ('Zoë M. -> zoe.m', public.hub_benutzername_basis('Zoë', 'M') = 'zoe.m'),
  ('Ann-Sophie Ö. -> annsophie.o', public.hub_benutzername_basis('Ann-Sophie', 'Ö') = 'annsophie.o');

-- Zwei Lehrpersonen (Anna, Beat), je eine Klasse, und zwei Kinder von Anna
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000b2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Beat","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind2@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values
  ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b'),
  ('00000000-0000-0000-0000-00000000bb01','00000000-0000-0000-0000-0000000000b2','Test 6a');

insert into ergebnis select 'erster Testsimon -> testsimon.p', public.hub_intern_benutzername('Testsimon', 'P') = 'testsimon.p';
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testsimon','P','testsimon.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
insert into ergebnis select 'zweiter Testsimon -> testsimon.p2', public.hub_intern_benutzername('Testsimon', 'P') = 'testsimon.p2';
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000a1','Testsimon','P','testsimon.p2','fghjk567','{00000000-0000-0000-0000-00000000aa01}');
insert into ergebnis select 'Startpasswort verschlüsselt gespeichert', bool_and(position('abcde234' in encode(verschluesselt, 'escape')) = 0) from public.schueler_startpasswoerter;

do $$ begin
  perform public.hub_intern_schueler_speichern(gen_random_uuid(),'00000000-0000-0000-0000-0000000000a1','X','Y','x.y','aaaaa222','{00000000-0000-0000-0000-00000000bb01}');
  insert into ergebnis values ('Kind nicht in fremde Klasse', false);
exception when others then insert into ergebnis values ('Kind nicht in fremde Klasse', true); end $$;

-- Anna (Lehrperson)
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Anna sieht ihre 2 Kinder mit Startpasswort', count(*) = 2 and bool_and(startpasswort in ('abcde234','fghjk567'))
  from public.hub_schueler_liste('00000000-0000-0000-0000-00000000aa01');
do $$ begin perform public.hub_intern_startpasswort_setzen('00000000-0000-0000-0000-0000000000c1','hack'); insert into ergebnis values ('Lehrperson kann interne Funktion nicht aufrufen', false);
  exception when insufficient_privilege then insert into ergebnis values ('Lehrperson kann interne Funktion nicht aufrufen', true); end $$;
do $$ begin perform 1 from public.schueler_startpasswoerter; insert into ergebnis values ('Tabelle Startpasswörter gesperrt', false);
  exception when insufficient_privilege then insert into ergebnis values ('Tabelle Startpasswörter gesperrt', true); end $$;

-- Beat (fremde Lehrperson)
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',true);
insert into ergebnis select 'Beat sieht keine fremden Kinder (Tabelle)', count(*) = 0 from public.schueler;
insert into ergebnis select 'Beat sieht keine fremden Kinder (Liste)', count(*) = 0 from public.hub_schueler_liste(null);
do $$ begin perform 1 from public.hub_schueler_liste('00000000-0000-0000-0000-00000000aa01'); insert into ergebnis values ('Beat bekommt fremde Klassenliste nicht', false);
  exception when others then insert into ergebnis values ('Beat bekommt fremde Klassenliste nicht', true); end $$;
do $$ begin insert into public.klassen_schueler values ('00000000-0000-0000-0000-00000000bb01','00000000-0000-0000-0000-0000000000c1'); insert into ergebnis values ('Beat kann fremdes Kind nicht in seine Klasse holen', false);
  exception when insufficient_privilege then insert into ergebnis values ('Beat kann fremdes Kind nicht in seine Klasse holen', true); end $$;
with g as (delete from public.klassen_schueler returning 1) insert into ergebnis select 'Beat kann keine fremde Zuordnung löschen', count(*) = 0 from g;

-- Das Kind selbst
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind sieht nur sich selbst', count(*) = 1 and bool_and(benutzername = 'testsimon.p') from public.schueler;
do $$ begin perform 1 from public.hub_schueler_liste(null); insert into ergebnis values ('Kind bekommt keine Passwortliste', false);
  exception when others then insert into ergebnis values ('Kind bekommt keine Passwortliste', true); end $$;

-- Ohne Anmeldung
reset role;
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ begin perform 1 from public.schueler; insert into ergebnis values ('ohne Anmeldung gesperrt', false);
  exception when insufficient_privilege then insert into ergebnis values ('ohne Anmeldung gesperrt', true); end $$;
reset role;

-- Passwortwechsel des Kindes löscht das Startpasswort, ein anderes Update (z. B. Anmeldung) nicht
update auth.users set last_sign_in_at = now() where id = '00000000-0000-0000-0000-0000000000c1';
insert into ergebnis select 'Anmelden lässt Startpasswort stehen', exists (select 1 from public.schueler_startpasswoerter where schueler_id = '00000000-0000-0000-0000-0000000000c1');
update auth.users set encrypted_password = 'neu' where id = '00000000-0000-0000-0000-0000000000c1';
insert into ergebnis select 'Passwortwechsel löscht Startpasswort', not exists (select 1 from public.schueler_startpasswoerter where schueler_id = '00000000-0000-0000-0000-0000000000c1');

select * from ergebnis;
rollback;
