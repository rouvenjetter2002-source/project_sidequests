-- Prüft das Nachsenden von Runden (gleiche Runde zählt nur einmal). Ändert nichts (alles wird zurückgenommen).
-- Letzte Zeile: GEPRUEFT mit true = alles in Ordnung.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);

insert into ergebnis select 'Erste Meldung gibt den Stern', (select r.stern and r.sterne = 1 from public.hub_runde_melden('00000000-0000-0000-0000-00000000f001',0,20,'mathe','m2',10,10,0,0) r);
insert into ergebnis select 'Dieselbe Runde nochmals: gleiche Antwort', (select r.stern and r.sterne = 1 from public.hub_runde_melden('00000000-0000-0000-0000-00000000f001',0,20,'mathe','m2',10,10,0,0) r);
reset role;
insert into ergebnis select 'Nur eine Runde und ein Stern gespeichert', (select count(*) = 1 from public.runden where schueler_id = '00000000-0000-0000-0000-0000000000c1') and (select sterne = 1 from public.themen_stand where thema = 'm2' and schueler_id = '00000000-0000-0000-0000-0000000000c1');
insert into ergebnis select 'Coins nur einmal gutgeschrieben', (select sum(coins) = 20 from public.runden_kennungen where schueler_id = '00000000-0000-0000-0000-0000000000c1');
set local role authenticated;
insert into ergebnis select 'Alte Level-1-Runde gibt keinen zweiten Stern', (select not r.stern and r.sterne = 1 from public.hub_runde_melden('00000000-0000-0000-0000-00000000f002',0,0,'mathe','m2',10,10,0,0) r);
insert into ergebnis select 'Nächstes Level gibt den nächsten Stern', (select r.stern and r.sterne = 2 from public.hub_runde_melden('00000000-0000-0000-0000-00000000f003',1,0,'mathe','m2',10,10,0,0) r);
do $$ begin for i in 1..8 loop perform public.hub_runde_melden(gen_random_uuid(),0,9999,'mathe','m2',5,10,0,0); end loop; end $$;
do $$ begin perform 1 from public.runden_kennungen; insert into ergebnis values ('Kind liest die Kennungen nicht', false); exception when insufficient_privilege then insert into ergebnis values ('Kind liest die Kennungen nicht', true); end $$;
do $$ begin perform public.hub_runde_melden(gen_random_uuid(),0,-5,'mathe','m2',5,10,0,0); insert into ergebnis values ('Minus-Coins abgelehnt', false); exception when others then insert into ergebnis values ('Minus-Coins abgelehnt', true); end $$;
reset role;
insert into ergebnis select 'Höchstens 500 nachgetragene Coins pro Tag', (select sum(coins) = 500 from public.runden_kennungen where schueler_id = '00000000-0000-0000-0000-0000000000c1');
insert into ergebnis select 'Ohne Anmeldung gesperrt', not has_function_privilege('anon','public.hub_runde_melden(uuid,int,int,text,text,int,int,int,int,jsonb)','execute');
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
