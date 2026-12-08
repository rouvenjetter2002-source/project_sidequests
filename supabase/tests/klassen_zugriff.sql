-- Prüft den Zugriffsschutz der Tabelle klassen. Ändert nichts (alles wird am Ende zurückgenommen).
-- Jede Zeile im Ergebnis soll in der Spalte «ok» true zeigen.
begin;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now()),
       ('00000000-0000-0000-0000-0000000000b2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Beat","nachname":"Test"}','{}',now(),now());
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated, anon;

-- Anna erstellt zwei Klassen
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into public.klassen (name) values ('5b'), ('6a');
insert into ergebnis select 'Anna sieht ihre 2 Klassen', count(*) = 2 from public.klassen;
insert into ergebnis select 'Code hat 6 erlaubte Zeichen', bool_and(code ~ '^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$') from public.klassen;
do $$ begin insert into public.klassen (name) values ('5B'); insert into ergebnis values ('gleicher Name verboten', false);
  exception when unique_violation then insert into ergebnis values ('gleicher Name verboten', true); end $$;
do $$ begin update public.klassen set code = 'AAAAAA'; insert into ergebnis values ('Code nicht änderbar', false);
  exception when insufficient_privilege then insert into ergebnis values ('Code nicht änderbar', true); end $$;
do $$ begin insert into public.klassen (name, lehrperson_id) values ('Fremd', '00000000-0000-0000-0000-0000000000b2'); insert into ergebnis values ('nicht für andere erstellen', false);
  exception when insufficient_privilege then insert into ergebnis values ('nicht für andere erstellen', true); end $$;

-- Beat sieht und ändert nichts von Anna
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',true);
insert into ergebnis select 'Beat sieht keine fremden Klassen', count(*) = 0 from public.klassen;
with g as (update public.klassen set name = 'gehackt' returning 1) insert into ergebnis select 'Beat kann nicht umbenennen', count(*) = 0 from g;
with g as (delete from public.klassen returning 1) insert into ergebnis select 'Beat kann nicht löschen', count(*) = 0 from g;

-- Ohne Anmeldung: kein Zugriff
reset role;
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ begin perform 1 from public.klassen; insert into ergebnis values ('ohne Anmeldung gesperrt', false);
  exception when insufficient_privilege then insert into ergebnis values ('ohne Anmeldung gesperrt', true); end $$;
reset role;

insert into ergebnis select 'Annas Klassen unverändert', count(*) = 2 and bool_and(name in ('5b','6a')) from public.klassen where lehrperson_id = '00000000-0000-0000-0000-0000000000a1';
select * from ergebnis;
rollback;
