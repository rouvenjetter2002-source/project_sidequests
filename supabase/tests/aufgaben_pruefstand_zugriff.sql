-- Prüft den Aufgaben-Prüfer: jede Lehrperson sieht und ändert nur ihren eigenen Prüfstand, Kinder nichts.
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

-- Anna prüft zwei Aufgaben
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into public.aufgaben_pruefstand (aufgabe_id, vorlage, schwierigkeit, passt) values ('a-1', 'a', 1, true);
insert into public.aufgaben_pruefstand (aufgabe_id, vorlage, schwierigkeit, passt, notiz, ansicht) values ('a-2', 'a', 3, false, 'Tipp falsch', 'handy');
insert into ergebnis select 'Anna sieht ihre 2 Einträge', count(*) = 2 from public.aufgaben_pruefstand;
insert into public.aufgaben_pruefstand (aufgabe_id, vorlage, schwierigkeit, passt, notiz, ansicht) values ('a-1', 'a', 1, false, 'Doch nicht', 'computer')
  on conflict (lehrperson_id, aufgabe_id) do update set aufgabe_id = excluded.aufgabe_id, vorlage = excluded.vorlage, schwierigkeit = excluded.schwierigkeit, passt = excluded.passt, notiz = excluded.notiz, ansicht = excluded.ansicht;
insert into ergebnis select 'Anna kann ihre Meinung ändern', notiz = 'Doch nicht' from public.aufgaben_pruefstand where aufgabe_id = 'a-1';
do $$ begin insert into public.aufgaben_pruefstand (aufgabe_id, vorlage, schwierigkeit, passt) values ('a-3', 'a', 1, false); insert into ergebnis values ('«Stimmt nicht» braucht eine Notiz', false);
  exception when check_violation then insert into ergebnis values ('«Stimmt nicht» braucht eine Notiz', true); end $$;
do $$ begin insert into public.aufgaben_pruefstand (lehrperson_id, aufgabe_id, vorlage, schwierigkeit, passt) values ('00000000-0000-0000-0000-0000000000b2', 'a-3', 'a', 1, true); insert into ergebnis values ('nicht für andere eintragen', false);
  exception when insufficient_privilege then insert into ergebnis values ('nicht für andere eintragen', true); end $$;

-- Beat sieht nichts von Anna
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',true);
insert into ergebnis select 'Beat sieht nichts von Anna', count(*) = 0 from public.aufgaben_pruefstand;
with g as (update public.aufgaben_pruefstand set notiz = 'x', passt = false returning 1) insert into ergebnis select 'Beat kann nichts ändern', count(*) = 0 from g;
with g as (delete from public.aufgaben_pruefstand returning 1) insert into ergebnis select 'Beat kann nichts löschen', count(*) = 0 from g;

-- Ein Kind sieht nichts und kann nichts eintragen
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind sieht nichts', count(*) = 0 from public.aufgaben_pruefstand;
do $$ begin insert into public.aufgaben_pruefstand (aufgabe_id, vorlage, schwierigkeit, passt) values ('k-1', 'a', 1, true); insert into ergebnis values ('Kind kann nichts eintragen', false);
  exception when foreign_key_violation or insufficient_privilege then insert into ergebnis values ('Kind kann nichts eintragen', true); end $$;

-- Ohne Anmeldung
reset role;
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ begin perform 1 from public.aufgaben_pruefstand; insert into ergebnis values ('ohne Anmeldung gesperrt', false);
  exception when insufficient_privilege then insert into ergebnis values ('ohne Anmeldung gesperrt', true); end $$;
reset role;

-- Anna erledigt eine Notiz
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
with g as (delete from public.aufgaben_pruefstand where aufgabe_id = 'a-2' returning 1) insert into ergebnis select 'Anna kann erledigen', count(*) = 1 from g;
reset role;

select * from ergebnis;
rollback;
