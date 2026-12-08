-- Prüft Fortschritt (themen_stand), Stern-Regeln, eingeschaltete Kurse und «braucht Hilfe».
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
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000b2','Testzwei','K','testzwei.k','abcde234','{00000000-0000-0000-0000-00000000bb01}');
-- In Annas Klasse ist Französisch ausgeschaltet
delete from public.klassen_kurse where klasse_id = '00000000-0000-0000-0000-00000000aa01' and grundkurs = 'franzoesisch';

-- Kind 1 übt
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind sieht nur eingeschaltete Grundkurse', public.hub_meine_grundkurse() @> array['mathe','deutsch','englisch'] and not ('franzoesisch' = any(public.hub_meine_grundkurse()));
insert into ergebnis select 'alles richtig: Stern', stern and sterne = 1 from public.hub_runde_speichern('mathe', 'm2', 10, 10, 0, 0);
insert into ergebnis select '1 Hinweis: trotzdem Stern', stern and sterne = 2 from public.hub_runde_speichern('mathe', 'm2', 10, 10, 1, 0);
insert into ergebnis select '2 Hinweise: kein Stern', not stern and sterne = 2 from public.hub_runde_speichern('mathe', 'm2', 10, 10, 2, 0);
insert into ergebnis select 'zweiter Versuch: kein Stern', not stern from public.hub_runde_speichern('mathe', 'm2', 10, 10, 0, 1);
insert into ergebnis select '8 von 10: kein Stern, bestes Ergebnis bleibt (99 Prozent)', not stern and prozent = 99 from public.hub_runde_speichern('mathe', 'm2', 8, 10, 0, 0);
insert into ergebnis select 'Kind sieht seinen Stand', count(*) = 1 and min(runden_ohne_stern) = 3 from public.themen_stand;
do $$ begin perform public.hub_runde_speichern('mathe', 'm2', 11, 10, 0, 0); insert into ergebnis values ('unmögliche Runde abgelehnt', false);
  exception when raise_exception then insert into ergebnis values ('unmögliche Runde abgelehnt', true); end $$;
do $$ begin insert into public.themen_stand (schueler_id, fach, thema, sterne) values ('00000000-0000-0000-0000-0000000000c1', 'mathe', 'm3', 7); insert into ergebnis values ('Kind kann Sterne nicht selbst schreiben', false);
  exception when insufficient_privilege then insert into ergebnis values ('Kind kann Sterne nicht selbst schreiben', true); end $$;
do $$ begin perform public.hub_hilfe_liste(); insert into ergebnis values ('Kind sieht keine Hilfe-Liste', (select count(*) = 0 from public.hub_hilfe_liste()));
  exception when others then insert into ergebnis values ('Kind sieht keine Hilfe-Liste', true); end $$;

-- Kind 2 sieht nichts von Kind 1
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
insert into ergebnis select 'anderes Kind sieht fremden Stand nicht', count(*) = 0 from public.themen_stand;

-- Lehrpersonen
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Anna sieht den Stand ihres Kindes', count(*) = 1 from public.themen_stand;
do $$ begin perform public.hub_runde_speichern('mathe', 'm2', 10, 10, 0, 0); insert into ergebnis values ('Lehrperson kann keine Runde speichern', false);
  exception when raise_exception then insert into ergebnis values ('Lehrperson kann keine Runde speichern', true); end $$;
insert into ergebnis select 'Hilfe: 3 Runden ohne Stern', count(*) = 1 and bool_and(gruende = array['runden']) from public.hub_hilfe_liste();
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',true);
insert into ergebnis select 'Beat sieht fremden Stand nicht', count(*) = 0 from public.themen_stand;
insert into ergebnis select 'Beat sieht keine fremde Hilfe', count(*) = 0 from public.hub_hilfe_liste();
reset role;

-- 7 Tage nicht aktiv
update public.schueler set zuletzt_aktiv = now() - interval '8 days' where id = '00000000-0000-0000-0000-0000000000c2';
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',true);
insert into ergebnis select 'Hilfe: 7 Tage nicht aktiv', count(*) = 1 and bool_and(gruende = array['inaktiv']) from public.hub_hilfe_liste();
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
select public.hub_kind_aktiv();
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',true);
insert into ergebnis select 'nach Anmeldung keine Hilfe mehr', count(*) = 0 from public.hub_hilfe_liste();

-- Ohne Anmeldung
reset role;
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ begin perform 1 from public.themen_stand; insert into ergebnis values ('ohne Anmeldung gesperrt', false);
  exception when insufficient_privilege then insert into ergebnis values ('ohne Anmeldung gesperrt', true); end $$;
do $$ begin perform public.hub_runde_speichern('mathe', 'm2', 10, 10, 0, 0); insert into ergebnis values ('ohne Anmeldung keine Runde', false);
  exception when insufficient_privilege then insert into ergebnis values ('ohne Anmeldung keine Runde', true); end $$;
reset role;

select * from ergebnis;
rollback;
