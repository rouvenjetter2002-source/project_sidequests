-- Prüft «Ausblenden pro Klasse». Ändert nichts (alles wird zurückgenommen). Letzte Zeile: GEPRUEFT mit true = alles in Ordnung.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000a2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Bernd","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values
  ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b'),
  ('00000000-0000-0000-0000-00000000aa02','00000000-0000-0000-0000-0000000000a1','Test 6a');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01,00000000-0000-0000-0000-00000000aa02}');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into public.klassen_ausgeblendet (klasse_id, art, objekt) values ('00000000-0000-0000-0000-00000000aa01','sidequests','mathe-bruch');
insert into ergebnis select 'Lehrperson blendet in eigener Klasse aus', count(*) = 1 from public.klassen_ausgeblendet;
do $$ begin insert into public.klassen_ausgeblendet (klasse_id, art, objekt) values ('00000000-0000-0000-0000-00000000aa01','blabla','x'); insert into ergebnis values ('Falsche Art abgelehnt', false);
 exception when others then insert into ergebnis values ('Falsche Art abgelehnt', true); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',true);
insert into ergebnis select 'Fremde Lehrperson sieht nichts', count(*) = 0 from public.klassen_ausgeblendet;
do $$ begin insert into public.klassen_ausgeblendet (klasse_id, art, objekt) values ('00000000-0000-0000-0000-00000000aa01','sidequests','y'); insert into ergebnis values ('Fremde Klasse: Einfügen verboten', false);
 exception when others then insert into ergebnis values ('Fremde Klasse: Einfügen verboten', true); end $$;
delete from public.klassen_ausgeblendet;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Fremdes Löschen wirkungslos', count(*) = 1 from public.klassen_ausgeblendet;
-- Kind in 2 Klassen: nur in einer ausgeblendet -> sichtbar
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind: nur in einer Klasse ausgeblendet = sichtbar', jsonb_array_length(public.hub_kind_ausgeblendet()) = 0;
do $$ begin insert into public.klassen_ausgeblendet (klasse_id, art, objekt) values ('00000000-0000-0000-0000-00000000aa01','sidequests','z'); insert into ergebnis values ('Kind darf nicht ausblenden', false);
 exception when others then insert into ergebnis values ('Kind darf nicht ausblenden', true); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into public.klassen_ausgeblendet (klasse_id, art, objekt) values ('00000000-0000-0000-0000-00000000aa02','sidequests','mathe-bruch');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind: in allen Klassen ausgeblendet = unsichtbar', public.hub_kind_ausgeblendet() = '[{"art":"sidequests","objekt":"mathe-bruch"}]'::jsonb;
-- Getrennt: «Lernen» in beiden Klassen aus, dazu ein Auftrag
reset role;
insert into ergebnis select 'Auftrag bei Sidequests gilt nicht, bei Lernen schon',
  not public.hub_intern_auftrag_gilt('00000000-0000-0000-0000-0000000000c1', '{"bereich":"sidequests","thema":"mathe-bruch"}')
  and public.hub_intern_auftrag_gilt('00000000-0000-0000-0000-0000000000c1', '{"bereich":"lernen","lektion":"x","thema":"mathe-bruch"}')
  and public.hub_intern_auftrag_gilt('00000000-0000-0000-0000-0000000000c1', '{"bereich":"lernen","lektion":"x"}');
insert into public.klassen_ausgeblendet (klasse_id, art, objekt) values ('00000000-0000-0000-0000-00000000aa01','lernen','mathe-bruch'), ('00000000-0000-0000-0000-00000000aa02','lernen','mathe-bruch');
set local role authenticated;
insert into ergebnis select 'In beiden Bereichen aus = auch die alte Meldung', jsonb_array_length(public.hub_kind_ausgeblendet()) = 3 and public.hub_kind_ausgeblendet() @> '[{"art":"thema","objekt":"mathe-bruch"},{"art":"lernen","objekt":"mathe-bruch"}]';
-- Neue Themen und neue Klassen: eigene Themen sind bei «Lernen» zuerst aus, nur bei der eigenen Lehrperson
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',true);
insert into public.klassen (name) values ('Fremd');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
select public.hub_begleitkurs('mathe');
insert into public.themen (kurs_id, name) select id, 'Neues Thema' from public.kurse where grundkurs = 'mathe';
insert into public.klassen (name) values ('Neue Klasse');
reset role;
insert into ergebnis select 'Neues Thema: in allen 3 eigenen Klassen bei Lernen aus', count(*) = 3 and bool_and(a.art = 'lernen' and k.lehrperson_id = '00000000-0000-0000-0000-0000000000a1')
  from public.klassen_ausgeblendet a join public.klassen k on k.id = a.klasse_id join public.themen t on t.id::text = a.objekt where t.name = 'Neues Thema';
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
