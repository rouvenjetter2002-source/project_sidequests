-- Prüft den wöchentlichen Bonusstern. Ändert nichts (alles wird zurückgenommen).
-- Letzte Zeile: GEPRUEFT mit true = alles in Ordnung.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
create temp table tag on commit drop as select (now() at time zone 'Europe/Zurich')::date as heute;
grant select on tag to authenticated;
insert into public.themen_stand (schueler_id, fach, thema, sterne) values ('00000000-0000-0000-0000-0000000000c1','mathe','m2',6);
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);

insert into ergebnis select 'Siebter Stern: Bonus in 7 Tagen', (select r.sterne = 7 and r.stern and r.bonus = 0 and r.bonus_ab = tag.heute + 7 from public.hub_runde_speichern('mathe','m2',10,10,0,0) r, tag);
insert into ergebnis select 'In der Wartezeit kein Bonus', (select not r.stern and r.bonus = 0 and r.sterne = 7 and r.bonus_ab = tag.heute + 7 from public.hub_runde_speichern('mathe','m2',10,10,0,0) r, tag);
do $$ begin update public.themen_stand set bonus = 50; insert into ergebnis select 'Kind ändert Bonus nicht selbst', not exists (select 1 from public.themen_stand where bonus = 50);
 exception when others then insert into ergebnis values ('Kind ändert Bonus nicht selbst', true); end $$;

reset role;
update public.themen_stand set bonus_ab = (select heute + 1 from tag) where thema = 'm2';
set local role authenticated;
insert into ergebnis select 'Einen Tag zu früh: kein Bonus', (select not r.stern and r.bonus = 0 from public.hub_runde_speichern('mathe','m2',10,10,0,0) r);
reset role;
update public.themen_stand set bonus_ab = (select heute from tag) where thema = 'm2';
set local role authenticated;
insert into ergebnis select 'Ein Fehler: nichts verloren, bleibt bereit', (select not r.stern and r.sterne = 7 and r.prozent = 100 and r.bonus_ab = tag.heute from public.hub_runde_speichern('mathe','m2',9,10,0,0) r, tag);
insert into ergebnis select 'Zweiter Versuch: kein Bonus', (select not r.stern from public.hub_runde_speichern('mathe','m2',10,10,0,1) r);
insert into ergebnis select 'Zwei Hinweise: kein Bonus', (select not r.stern from public.hub_runde_speichern('mathe','m2',10,10,2,0) r);
insert into ergebnis select 'Bonusstern geholt, neue Woche', (select r.stern and r.sterne = 7 and r.bonus = 1 and r.bonus_ab = tag.heute + 7 from public.hub_runde_speichern('mathe','m2',10,10,1,0) r, tag);
insert into ergebnis select 'Nicht zweimal am selben Tag', (select not r.stern and r.bonus = 1 from public.hub_runde_speichern('mathe','m2',10,10,0,0) r);
reset role;
update public.themen_stand set bonus_ab = (select heute - 30 from tag) where thema = 'm2';
set local role authenticated;
insert into ergebnis select 'Lange Pause: ein Bonus, Woche ab heute', (select r.stern and r.bonus = 2 and r.bonus_ab = tag.heute + 7 from public.hub_runde_speichern('mathe','m2',10,10,0,0) r, tag);
insert into ergebnis select 'Neues Thema: kein Bonus', (select r.sterne = 1 and r.bonus = 0 and r.bonus_ab is null from public.hub_runde_speichern('mathe','m3',10,10,0,0) r);

insert into ergebnis select 'Rangliste Kind zählt Bonus mit', (select sterne = 10 and stand @> '[{"thema":"m2","sterne":7}]' from public.hub_kind_rangliste('gesamt') where ich);
insert into ergebnis select 'Letzte 30 Tage zählt Bonus mit', (select sterne = 4 from public.hub_kind_rangliste('letzte30') where ich);
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Rangliste Lehrperson zählt Bonus mit', (select sterne = 10 from public.hub_lehrer_rangliste('00000000-0000-0000-0000-00000000aa01','gesamt'));
insert into ergebnis select 'Als Schüler ansehen: mit Bonus', (select public.hub_ansicht('00000000-0000-0000-0000-0000000000c1') -> 'stand' @> '[{"thema":"m2","bonus":2}]');
reset role;
insert into ergebnis select 'Ohne Anmeldung gesperrt', not has_function_privilege('anon','public.hub_runde_speichern(text,text,int,int,int,int,jsonb)','execute');
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
