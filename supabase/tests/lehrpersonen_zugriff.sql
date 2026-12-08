-- Prüft den Zugriffsschutz der Tabelle lehrpersonen. Ändert nichts (alles wird am Ende zurückgenommen).
-- Erwartet: «2», «Anna», «gesperrt».
begin;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now()),
       ('00000000-0000-0000-0000-0000000000b2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Beat","nachname":"Test"}','{}',now(),now()),
       ('00000000-0000-0000-0000-0000000000c3','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-c@beispiel.invalid','{"rolle":"lehrperson","vorname":"Kind"}','{"rolle":"schueler"}',now(),now());
create temp table ergebnis(test text, wert text) on commit drop;
grant all on ergebnis to authenticated, anon;
insert into ergebnis select 'profile angelegt (soll 2)', count(*)::text from public.lehrpersonen where email like 'test-%@beispiel.invalid';
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'A sieht (soll nur Anna)', coalesce(string_agg(vorname, ','),'nichts') from public.lehrpersonen;
reset role;
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ begin perform 1 from public.lehrpersonen; insert into ergebnis values ('anon liest', 'MÖGLICH - FEHLER'); exception when insufficient_privilege then insert into ergebnis values ('anon liest (soll gesperrt)', 'gesperrt'); end $$;
reset role;
select * from ergebnis;
rollback;
