-- Prüft eigene Themen in Grundkursen (Begleit-Kurs). Ändert nichts (alles wird zurückgenommen).
-- Letzte Zeile: GEPRUEFT mit true = alles in Ordnung.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated;
create temp table merk(k text, v text) on commit drop;
grant all on merk to authenticated;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000a2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Bernd","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind2@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b'),('00000000-0000-0000-0000-00000000aa02','00000000-0000-0000-0000-0000000000a2','Test 6a');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000a2','Testzwei','P','testzwei.p','abcde234','{00000000-0000-0000-0000-00000000aa02}');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into merk select 'k', public.hub_begleitkurs('mathe')::text;
insert into ergebnis select 'Begleit-Kurs: gleiche Kennung beim zweiten Mal', public.hub_begleitkurs('mathe')::text = (select v from merk where k='k');
do $$ begin perform public.hub_begleitkurs('physik'); insert into ergebnis values ('Falscher Grundkurs abgelehnt', false);
 exception when others then insert into ergebnis values ('Falscher Grundkurs abgelehnt', sqlerrm='ungueltige_angaben'); end $$;
insert into public.themen (kurs_id, name, reihenfolge) select v::uuid, 'Meine Brüche', 1 from merk where k='k';
insert into public.aufgaben (thema_id, art, stufe, frage, inhalt, hinweise, erklaerung) select t.id, 'auswahl', 2, 'Frage?', '{"mischen":true,"richtig":0,"antworten":["a","b"]}', '{}', 'Weil.' from public.themen t where t.name='Meine Brüche';
insert into merk select 'th', t.id::text from public.themen t where t.name='Meine Brüche';
delete from public.klassen_kurse where klasse_id='00000000-0000-0000-0000-00000000aa01' and grundkurs='mathe';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Grundkurs nicht eingeschaltet = nichts', (select count(*) from jsonb_array_elements(public.hub_kind_eigene_kurse())) = 0;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into public.klassen_kurse (klasse_id, grundkurs) values ('00000000-0000-0000-0000-00000000aa01','mathe');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind bekommt eigenes Thema im Grundkurs', (select (e ->> 'grundkurs') = 'mathe' and jsonb_array_length(e -> 'themen') = 1 from jsonb_array_elements(public.hub_kind_eigene_kurse()) e limit 1);
insert into ergebnis select 'Runde in eigenem Grundkurs-Thema', (select count(*) = 1 from public.hub_runde_speichern('mathe', (select v from merk where k='th'), 3, 3, 0, 0));
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
insert into ergebnis select 'Kind einer anderen Lehrperson sieht nichts', (select count(*) from jsonb_array_elements(public.hub_kind_eigene_kurse())) = 0;
do $$ begin perform * from public.hub_runde_speichern('mathe', (select v from merk where k='th'), 1, 1, 0, 0); insert into ergebnis values ('Fremdes Kind: Runde abgelehnt', false);
 exception when others then insert into ergebnis values ('Fremdes Kind: Runde abgelehnt', sqlerrm='fremdes_thema'); end $$;
reset role;
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
