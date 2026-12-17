-- Prüft das Whiteboard: nur die Lehrperson der Klasse sieht und ändert ihre Blätter, Kinder sehen nichts.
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
  ('00000000-0000-0000-0000-00000000bb01','00000000-0000-0000-0000-0000000000b2','Test 6a');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000b2','Testzwei','K','testzwei.k','abcde234','{00000000-0000-0000-0000-00000000bb01}');

-- Anna legt Blätter in ihrer Klasse an
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into public.klassen_whiteboards (klasse_id, name, hintergrund) values ('00000000-0000-0000-0000-00000000aa01', 'Brüche', 'karo');
insert into public.klassen_whiteboards (klasse_id, name) values ('00000000-0000-0000-0000-00000000aa01', 'Leer');
insert into ergebnis select 'Anna sieht ihre 2 Blätter', count(*) = 2 from public.klassen_whiteboards;
do $$ begin insert into public.klassen_whiteboards (klasse_id, name) values ('00000000-0000-0000-0000-00000000bb01', 'Fremd'); insert into ergebnis values ('nicht in fremder Klasse anlegen', false);
  exception when insufficient_privilege or check_violation then insert into ergebnis values ('nicht in fremder Klasse anlegen', true); end $$;
do $$ begin insert into public.klassen_whiteboards (klasse_id, name, hintergrund) values ('00000000-0000-0000-0000-00000000aa01', 'X', 'bild'); insert into ergebnis values ('nur bekannte Hintergründe', false);
  exception when check_violation then insert into ergebnis values ('nur bekannte Hintergründe', true); end $$;
do $$ begin insert into public.klassen_whiteboards (klasse_id, name, inhalt) values ('00000000-0000-0000-0000-00000000aa01', 'X', '{}'); insert into ergebnis values ('Inhalt ist eine Liste', false);
  exception when check_violation then insert into ergebnis values ('Inhalt ist eine Liste', true); end $$;
do $$ begin insert into public.klassen_whiteboards (klasse_id, name) values ('00000000-0000-0000-0000-00000000aa01', ' '); insert into ergebnis values ('Name nicht leer', false);
  exception when check_violation then insert into ergebnis values ('Name nicht leer', true); end $$;
do $$ begin update public.klassen_whiteboards set klasse_id = '00000000-0000-0000-0000-00000000bb01'; insert into ergebnis values ('Klasse nicht umhängen', false);
  exception when insufficient_privilege then insert into ergebnis values ('Klasse nicht umhängen', true); end $$;
with g as (update public.klassen_whiteboards set inhalt = '[{"art":"text","id":"a","farbe":"blau","dicke":2,"x":10,"y":20,"text":"Hallo"}]' where name = 'Brüche' returning 1)
  insert into ergebnis select 'Anna kann speichern', count(*) = 1 from g;

-- Beat sieht und ändert nichts von Anna
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',true);
insert into ergebnis select 'Beat sieht nichts von Anna', count(*) = 0 from public.klassen_whiteboards;
with g as (update public.klassen_whiteboards set name = 'Weg' returning 1) insert into ergebnis select 'Beat kann nichts ändern', count(*) = 0 from g;
with g as (delete from public.klassen_whiteboards returning 1) insert into ergebnis select 'Beat kann nichts löschen', count(*) = 0 from g;

-- Kind aus Annas Klasse sieht nichts
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind sieht keine Blätter', count(*) = 0 from public.klassen_whiteboards;

-- Ohne Anmeldung
reset role;
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ begin perform 1 from public.klassen_whiteboards; insert into ergebnis values ('ohne Anmeldung gesperrt', false);
  exception when insufficient_privilege then insert into ergebnis values ('ohne Anmeldung gesperrt', true); end $$;
reset role;

-- Anna löscht ein Blatt
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
with g as (delete from public.klassen_whiteboards where name = 'Leer' returning 1) insert into ergebnis select 'Anna kann löschen', count(*) = 1 from g;
reset role;
reset role;

select * from ergebnis;
rollback;
