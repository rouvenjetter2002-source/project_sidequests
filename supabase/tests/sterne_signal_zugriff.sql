-- Prüft das Signal «Sterne geändert» (klassen_signal): kommt bei einem Stern, nur für eigene Klassen lesbar.
-- Ändert nichts (alles wird zurückgenommen). Jede Zeile im Ergebnis soll in der Spalte «ok» true zeigen.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated, anon;

-- Anna (Lehrperson) mit Kind 1 in Klasse 5b, Beat (Lehrperson) mit Kind 2
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000b2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Beat","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind2@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values
  ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b'),
  ('00000000-0000-0000-0000-00000000bb01','00000000-0000-0000-0000-0000000000b2','Test 6a');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');

-- Kind 1 rechnet eine Runde ohne Stern, dann eine mit Stern
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
select public.hub_runde_speichern('mathe', 'm2', 5, 10, 0, 0);
reset role;
update public.klassen_signal set geaendert = '2000-01-01' where klasse_id = '00000000-0000-0000-0000-00000000aa01';
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
select public.hub_runde_speichern('mathe', 'm2', 9, 10, 0, 0);
insert into ergebnis select 'Runde ohne Stern: kein neues Signal', count(*) = 1 and min(geaendert) = '2000-01-01' from public.klassen_signal;
select public.hub_runde_speichern('mathe', 'm2', 10, 10, 0, 0);
insert into ergebnis select 'Stern: Signal für die Klasse, Kind sieht es', count(*) = 1 and min(geaendert) > now() - interval '1 minute' from public.klassen_signal;

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
insert into ergebnis select 'Kind aus anderer Klasse sieht das Signal nicht', count(*) = 0 from public.klassen_signal;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Lehrperson sieht das Signal ihrer Klasse', count(*) = 1 from public.klassen_signal;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',true);
insert into ergebnis select 'Fremde Lehrperson sieht es nicht', count(*) = 0 from public.klassen_signal;
do $$ begin insert into public.klassen_signal (klasse_id) values ('00000000-0000-0000-0000-00000000bb01'); insert into ergebnis values ('Niemand kann selbst ein Signal schreiben', false);
  exception when insufficient_privilege then insert into ergebnis values ('Niemand kann selbst ein Signal schreiben', true); end $$;
reset role;

select * from ergebnis;
rollback;
