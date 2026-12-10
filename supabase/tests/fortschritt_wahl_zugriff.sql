-- Prüft das Speichern der Wahl im Fortschritt (Fach und Themen pro Klasse). Ändert nichts (alles wird zurückgenommen).
-- Letzte Zeile: GEPRUEFT mit true = alles in Ordnung.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000b2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Beat","nachname":"Test"}','{}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b');
set local role authenticated;

-- Anna speichert ihre Wahl
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Neue Klasse: leere Wahl', fortschritt_wahl = '{}'::jsonb from public.klassen where id = '00000000-0000-0000-0000-00000000aa01';
update public.klassen set fortschritt_wahl = '{"fach":"mathe","themen":["m6","m2"]}' where id = '00000000-0000-0000-0000-00000000aa01';
insert into ergebnis select 'Wahl gespeichert', fortschritt_wahl ->> 'fach' = 'mathe' and jsonb_array_length(fortschritt_wahl -> 'themen') = 2 from public.klassen where id = '00000000-0000-0000-0000-00000000aa01';
do $$ begin update public.klassen set fortschritt_wahl = '[1,2]' where id = '00000000-0000-0000-0000-00000000aa01'; insert into ergebnis values ('Keine Liste statt Objekt', false);
 exception when check_violation then insert into ergebnis values ('Keine Liste statt Objekt', true); end $$;
do $$ begin update public.klassen set fortschritt_wahl = jsonb_build_object('x', repeat('a', 20000)) where id = '00000000-0000-0000-0000-00000000aa01'; insert into ergebnis values ('Zu grosse Wahl abgelehnt', false);
 exception when check_violation then insert into ergebnis values ('Zu grosse Wahl abgelehnt', true); end $$;
do $$ begin update public.klassen set code = 'AAAAAA'; insert into ergebnis values ('Code bleibt gesperrt', false);
 exception when insufficient_privilege then insert into ergebnis values ('Code bleibt gesperrt', true); end $$;

-- Beat kann Annas Wahl weder sehen noch ändern
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',true);
update public.klassen set fortschritt_wahl = '{"fach":"deutsch"}' where id = '00000000-0000-0000-0000-00000000aa01';
reset role;
insert into ergebnis select 'Fremde Lehrperson ändert nichts', fortschritt_wahl ->> 'fach' = 'mathe' from public.klassen where id = '00000000-0000-0000-0000-00000000aa01';
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
