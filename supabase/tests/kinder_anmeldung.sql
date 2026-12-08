-- Prüft die Namensliste per Klassen-Code. Ändert nichts (alles wird zurückgenommen).
-- Jede Zeile im Ergebnis soll in der Spalte «ok» true zeigen.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to anon;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name, code) values
  ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b','TQ7XZ9');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testsimon','P','testsimon.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');

set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
insert into ergebnis select 'Code findet Klasse und Kind', (public.hub_klasse_per_code('TQ7XZ9')->>'name') = 'Test 5b'
  and (public.hub_klasse_per_code('TQ7XZ9')->'kinder'->0->>'benutzername') = 'testsimon.p';
insert into ergebnis select 'Kleinschreibung und Leerzeichen egal', public.hub_klasse_per_code(' tq7 xz9 ') is not null;
insert into ergebnis select 'Falscher Code liefert nichts', public.hub_klasse_per_code('AAAAAA') is null;
insert into ergebnis select 'Keine Passwörter in der Antwort', position('abcde234' in public.hub_klasse_per_code('TQ7XZ9')::text) = 0
  and position('passwort' in public.hub_klasse_per_code('TQ7XZ9')::text) = 0;
do $$ begin perform 1 from public.klassen; insert into ergebnis values ('Klassen-Tabelle bleibt gesperrt', false);
  exception when insufficient_privilege then insert into ergebnis values ('Klassen-Tabelle bleibt gesperrt', true); end $$;
reset role;
select * from ergebnis;
rollback;
