-- Prüft Schulstufe, Sterne pro Thema und Shop einer Klasse. Ändert nichts (alles wird zurückgenommen).
-- Letzte Zeile: GEPRUEFT mit true = alles in Ordnung.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
select ('00000000-0000-0000-0000-0000000000' || x)::uuid,'00000000-0000-0000-0000-000000000000','authenticated','authenticated',
  case when x like 'a%' then 'test-' || x || '@beispiel.invalid' else 'testkind' || x || '@schueler.sidequests.invalid' end,
  case when x like 'a%' then '{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}' else '{}' end::jsonb,
  case when x like 'a%' then '{}' else '{"rolle":"schueler"}' end::jsonb, now(), now(), 'x'
from unnest(array['a1','a2','c1','c2','c3','c4']) x;
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b');
select public.hub_intern_schueler_speichern(('00000000-0000-0000-0000-0000000000c' || i)::uuid,'00000000-0000-0000-0000-0000000000a1','Testkind','P','testkind' || chr(96 + i) || '.p','abcde234','{00000000-0000-0000-0000-00000000aa01}') from generate_series(1, 4) i;
create function pg_temp.als(wer text) returns void language sql as $f$ select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000' || wer || '","role":"authenticated"}', true) $f$;
select pg_temp.als('a1');

create temp table tag on commit drop as select (now() at time zone 'Europe/Zurich')::date as heute;
grant select on tag to authenticated;
insert into public.themen_stand (schueler_id, fach, thema, sterne, prozent) values ('00000000-0000-0000-0000-0000000000c1','mathe','m2',1,40), ('00000000-0000-0000-0000-0000000000c1','mathe','m3',5,20), ('00000000-0000-0000-0000-0000000000c1','mathe','m4',3,0);
set local role authenticated;
select pg_temp.als('c1');
insert into ergebnis select 'Ohne Einstellung: nichts Besonderes', public.hub_kind_ausgeblendet() = '[]';
select pg_temp.als('a1');
select public.hub_klasse_schulstufe_setzen('00000000-0000-0000-0000-00000000aa01', 'primar');
select public.hub_klasse_sterne_setzen('00000000-0000-0000-0000-00000000aa01', 'm4', 4);
insert into ergebnis select 'Primar: 2 Sterne, nichts Gruseliges', (select schulstufe = 'primar' and sterne_max = 2 from public.klassen where id = '00000000-0000-0000-0000-00000000aa01') and exists (select 1 from public.klassen_ausgeblendet where objekt = 'gruselig');
do $$ begin perform public.hub_klasse_sterne_setzen('00000000-0000-0000-0000-00000000aa01', null, 9); insert into ergebnis values ('9 Sterne abgewiesen', false);
 exception when check_violation then insert into ergebnis values ('9 Sterne abgewiesen', true); end $$;
insert into public.klassen_ausgeblendet (klasse_id, art, objekt) values ('00000000-0000-0000-0000-00000000aa01', 'gegenstand', 'figur-hai');
select pg_temp.als('c1');
insert into ergebnis select 'Kind erfährt Shop und Sterne', public.hub_kind_ausgeblendet() @> '[{"art":"gegenstand","objekt":"figur-zombie"},{"art":"gegenstand","objekt":"emote-tod"},{"art":"gegenstand","objekt":"figur-hai"},{"art":"sterne","objekt":"*","zahl":2},{"art":"sterne","objekt":"m4","zahl":4}]' and (select count(*) = 5 from jsonb_array_elements(public.hub_kind_ausgeblendet()) e where e ->> 'art' <> 'aus');
insert into ergebnis select 'Mehr Sterne als erlaubt bleiben, Thema ist fertig', (select sterne = 5 and prozent = 100 and bonus_ab is not null from public.themen_stand where thema = 'm3');
insert into ergebnis select 'Zweiter Stern macht fertig, Bonus in 7 Tagen', (select r.sterne = 2 and r.stern and r.prozent = 100 and r.bonus_ab = tag.heute + 7 from public.hub_runde_speichern('mathe','m2',10,10,0,0) r, tag);
insert into ergebnis select 'Kein dritter Stern', (select r.sterne = 2 and not r.stern and r.prozent = 100 from public.hub_runde_speichern('mathe','m2',10,10,0,0) r);
insert into ergebnis select 'Thema mit eigener Zahl: vierter Stern', (select r.sterne = 4 and r.prozent = 100 from public.hub_runde_speichern('mathe','m4',10,10,0,0) r);
reset role;
update public.themen_stand set bonus_ab = (select heute from tag) where thema = 'm2';
update public.kind_spielstand set coins = 900000 where schueler_id = '00000000-0000-0000-0000-0000000000c1';
insert into public.kind_spielstand (schueler_id, coins) values ('00000000-0000-0000-0000-0000000000c1', 900000) on conflict (schueler_id) do update set coins = 900000;
set local role authenticated;
insert into ergebnis select 'Bonusstern mit 2 Sternen', (select r.stern and r.sterne = 2 and r.bonus = 1 from public.hub_runde_speichern('mathe','m2',10,10,0,0) r);
insert into ergebnis select 'Ausgeblendetes nicht kaufen', not exists (select 1 from public.hub_shop_kaufen('figur-zombie')) and not exists (select 1 from public.hub_shop_kaufen('figur-hai'));
insert into ergebnis select 'Anderes kaufen geht', exists (select 1 from public.hub_shop_kaufen('figur-adler'));
do $$ begin perform public.hub_klasse_sterne_setzen('00000000-0000-0000-0000-00000000aa01', null, 7); insert into ergebnis values ('Kind stellt nichts ein', false);
 exception when others then insert into ergebnis values ('Kind stellt nichts ein', true); end $$;
select pg_temp.als('a2');
do $$ begin perform public.hub_klasse_schulstufe_setzen('00000000-0000-0000-0000-00000000aa01', 'sek'); insert into ergebnis values ('Andere Lehrperson stellt nichts ein', false);
 exception when others then insert into ergebnis values ('Andere Lehrperson stellt nichts ein', sqlerrm = 'klasse_unbekannt'); end $$;
insert into ergebnis select 'Andere Lehrperson sieht nichts', not exists (select 1 from public.klassen_sterne);
reset role;
-- Zweite Klasse ohne Einstellung: das Grosszügigere gilt
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa77','00000000-0000-0000-0000-0000000000a1','Zweite');
insert into public.klassen_schueler (klasse_id, schueler_id) values ('00000000-0000-0000-0000-00000000aa77','00000000-0000-0000-0000-0000000000c1');
set local role authenticated;
select pg_temp.als('c1');
insert into ergebnis select 'Zwei Klassen: das Grosszügigere gilt', not exists (select 1 from jsonb_array_elements(public.hub_kind_ausgeblendet()) e where e ->> 'art' <> 'aus') and (select prozent = 0 from public.themen_stand where thema = 'm2');
insert into ergebnis select 'Es geht weiter mit dem dritten Stern', (select r.sterne = 3 and r.stern and r.prozent = 0 from public.hub_runde_speichern('mathe','m2',10,10,0,0) r);
reset role;
delete from public.klassen_schueler where klasse_id = '00000000-0000-0000-0000-00000000aa77';
insert into ergebnis select 'Zweite Klasse verlassen: wieder fertig, Stern bleibt', (select sterne = 3 and prozent = 100 from public.themen_stand where thema = 'm2');
set local role authenticated;
select pg_temp.als('a1');
select public.hub_klasse_schulstufe_setzen('00000000-0000-0000-0000-00000000aa01', 'sek');
insert into ergebnis select 'Sek: 7 Sterne, Gruseliges sichtbar, Hai bleibt weg', (select sterne_max = 7 from public.klassen where id = '00000000-0000-0000-0000-00000000aa01') and (select array_agg(objekt) = '{figur-hai}' from public.klassen_ausgeblendet where klasse_id = '00000000-0000-0000-0000-00000000aa01');
reset role;
insert into ergebnis select 'Ohne Anmeldung gesperrt', not has_table_privilege('anon','public.klassen_sterne','select') and not has_function_privilege('anon','public.hub_klasse_sterne_setzen(uuid,text,int)','execute')
  and not has_function_privilege('authenticated','public.hub_intern_verborgen(uuid)','execute') and not has_table_privilege('authenticated','public.klassen_sterne','insert');
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
