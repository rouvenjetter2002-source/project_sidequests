-- Prüft die Rangliste im Lehrer-Hub (hub_lehrer_rangliste): nur eigene Klassen, Sterne gesamt und letzte 30 Tage.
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

-- Kind 1 holt zwei Sterne, einer davon ist alt
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
select public.hub_runde_speichern('mathe', 'm2', 10, 10, 0, 0);
select public.hub_runde_speichern('mathe', 'm2', 10, 10, 0, 0);
reset role;
update public.runden set erstellt_am = now() - interval '40 days' where id = (select min(id::text)::uuid from public.runden where schueler_id = '00000000-0000-0000-0000-0000000000c1');
insert into public.kind_spielstand (schueler_id, ausruestung) values ('00000000-0000-0000-0000-0000000000c1', '{"figur":"test"}')
  on conflict (schueler_id) do update set ausruestung = excluded.ausruestung;

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Anna: gesamt 2 Sterne, Figur dabei', count(*) = 1 and min(sterne) = 2 and min(vorname) = 'Testeins' and min(ausruestung ->> 'figur') = 'test'
  from public.hub_lehrer_rangliste('00000000-0000-0000-0000-00000000aa01', 'gesamt');
insert into ergebnis select 'Anna: letzte 30 Tage 1 Stern', min(sterne) = 1 from public.hub_lehrer_rangliste('00000000-0000-0000-0000-00000000aa01', 'letzte30');
do $$ begin perform public.hub_lehrer_rangliste('00000000-0000-0000-0000-00000000bb01', 'gesamt'); insert into ergebnis values ('Anna sieht fremde Klasse nicht', false);
  exception when raise_exception then insert into ergebnis values ('Anna sieht fremde Klasse nicht', true); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
do $$ begin perform public.hub_lehrer_rangliste('00000000-0000-0000-0000-00000000aa01', 'gesamt'); insert into ergebnis values ('Kind kann die Lehrer-Rangliste nicht abrufen', false);
  exception when raise_exception then insert into ergebnis values ('Kind kann die Lehrer-Rangliste nicht abrufen', true); end $$;
reset role;

select * from ergebnis;
rollback;
