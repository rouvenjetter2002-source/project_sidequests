-- Prüft den Zugriffsschutz der Tabellen kurse und klassen_kurse. Ändert nichts (alles wird am Ende zurückgenommen).
-- Jede Zeile im Ergebnis soll in der Spalte «ok» true zeigen.
begin;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now()),
       ('00000000-0000-0000-0000-0000000000b2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Beat","nachname":"Test"}','{}',now(),now());
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated, anon;

-- Anna: eine Klasse und ein eigener Kurs
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into public.klassen (name) values ('5b');
insert into ergebnis select 'neue Klasse hat die 4 Grundkurse', count(*) = 4 from public.klassen_kurse;
insert into public.kurse (name, farbe) values ('Geografie', 'tuerkis');
insert into ergebnis select 'Anna sieht ihren Kurs', count(*) = 1 from public.kurse;
do $$ begin insert into public.kurse (name, farbe) values ('geografie', 'rosa'); insert into ergebnis values ('gleicher Kursname verboten', false);
  exception when unique_violation then insert into ergebnis values ('gleicher Kursname verboten', true); end $$;
do $$ begin insert into public.kurse (name, farbe) values ('Musik', 'mathe'); insert into ergebnis values ('nur erlaubte Farben', false);
  exception when check_violation then insert into ergebnis values ('nur erlaubte Farben', true); end $$;
insert into public.klassen_kurse (klasse_id, kurs_id) select k.id, ku.id from public.klassen k, public.kurse ku;
insert into ergebnis select 'eigener Kurs eingeschaltet', count(*) = 5 from public.klassen_kurse;
do $$ begin insert into public.klassen_kurse (klasse_id, grundkurs) select id, 'mathe' from public.klassen; insert into ergebnis values ('Grundkurs nicht doppelt', false);
  exception when unique_violation then insert into ergebnis values ('Grundkurs nicht doppelt', true); end $$;
do $$ begin insert into public.klassen_kurse (klasse_id, grundkurs) select id, 'chemie' from public.klassen; insert into ergebnis values ('nur die 4 Grundkurse', false);
  exception when check_violation then insert into ergebnis values ('nur die 4 Grundkurse', true); end $$;

-- Beat: sieht und ändert nichts von Anna, kann seine Kurse nicht in Annas Klasse schalten
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',true);
insert into public.kurse (name, farbe) values ('Beats Kurs', 'rot');
insert into ergebnis select 'Beat sieht nur seinen Kurs', count(*) = 1 from public.kurse;
insert into ergebnis select 'Beat sieht keine fremden Schalter', count(*) = 0 from public.klassen_kurse;
with g as (update public.kurse set name = 'gehackt' where name = 'Geografie' returning 1) insert into ergebnis select 'Beat kann nicht umbenennen', count(*) = 0 from g;
with g as (delete from public.kurse where name = 'Geografie' returning 1) insert into ergebnis select 'Beat kann Kurs nicht löschen', count(*) = 0 from g;
with g as (delete from public.klassen_kurse returning 1) insert into ergebnis select 'Beat kann nichts ausschalten', count(*) = 0 from g;
reset role;
create temp table annas_klasse on commit drop as select id from public.klassen where lehrperson_id = '00000000-0000-0000-0000-0000000000a1';
create temp table annas_kurs on commit drop as select id from public.kurse where lehrperson_id = '00000000-0000-0000-0000-0000000000a1';
grant select on annas_klasse, annas_kurs to authenticated;
set local role authenticated;
do $$ begin insert into public.klassen_kurse (klasse_id, grundkurs) select id, 'mathe' from annas_klasse; insert into ergebnis values ('Beat schaltet nichts in fremder Klasse', false);
  exception when insufficient_privilege then insert into ergebnis values ('Beat schaltet nichts in fremder Klasse', true);
  when unique_violation then insert into ergebnis values ('Beat schaltet nichts in fremder Klasse', false); end $$;
insert into public.klassen (name) values ('7c');
do $$ begin insert into public.klassen_kurse (klasse_id, kurs_id) select k.id, a.id from public.klassen k, annas_kurs a; insert into ergebnis values ('Beat nutzt keine fremden Kurse', false);
  exception when insufficient_privilege then insert into ergebnis values ('Beat nutzt keine fremden Kurse', true); end $$;
do $$ begin update public.kurse set lehrperson_id = '00000000-0000-0000-0000-0000000000a1'; insert into ergebnis values ('Besitzer nicht änderbar', false);
  exception when insufficient_privilege then insert into ergebnis values ('Besitzer nicht änderbar', true); end $$;

-- Ohne Anmeldung: kein Zugriff
reset role;
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ begin perform 1 from public.kurse; insert into ergebnis values ('ohne Anmeldung gesperrt (kurse)', false);
  exception when insufficient_privilege then insert into ergebnis values ('ohne Anmeldung gesperrt (kurse)', true); end $$;
do $$ begin perform 1 from public.klassen_kurse; insert into ergebnis values ('ohne Anmeldung gesperrt (Schalter)', false);
  exception when insufficient_privilege then insert into ergebnis values ('ohne Anmeldung gesperrt (Schalter)', true); end $$;
reset role;

-- Kurs löschen nimmt ihn auch aus den Klassen
delete from public.kurse where name = 'Geografie';
insert into ergebnis select 'gelöschter Kurs verschwindet aus Klasse', count(*) = 4 from public.klassen_kurse k join annas_klasse a on a.id = k.klasse_id;
select * from ergebnis;
rollback;
