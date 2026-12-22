-- Prüft die Schalter für Rangliste und Duelle. Ändert nichts (alles wird zurückgenommen).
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
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa02','00000000-0000-0000-0000-0000000000a1','Test 6a');
insert into public.klassen_schueler (klasse_id, schueler_id) values ('00000000-0000-0000-0000-00000000aa02', '00000000-0000-0000-0000-0000000000c4');
select public.hub_intern_spielstand(schueler_id) from public.klassen_schueler where klasse_id = '00000000-0000-0000-0000-00000000aa01';
update public.kind_spielstand set coins = 100 where schueler_id in (select schueler_id from public.klassen_schueler);
create temp table duell(id uuid);
grant all on duell to authenticated;
set local role authenticated;
select pg_temp.als('c1');
insert into ergebnis select 'Am Anfang ist beides an', (select (rangliste_an, duelle_an) = (true, true) from public.hub_kind_sperre()) and (select count(*) = 4 from public.hub_kind_rangliste('gesamt')) and public.hub_kind_ausgeblendet() = '[]'::jsonb;
insert into duell select id from public.hub_live_duell_einladen('00000000-0000-0000-0000-0000000000c2', 'mathe', 'm1', 10);
select pg_temp.als('a1');
update public.klassen set duelle_an = false where id = '00000000-0000-0000-0000-00000000aa02';
select pg_temp.als('c4');
insert into ergebnis select 'Zwei Klassen: aus, sobald in einer aus', (select (rangliste_an, duelle_an) = (true, false) from public.hub_kind_sperre());
select pg_temp.als('c3');
insert into ergebnis select 'Andere Kinder nicht betroffen', (select (rangliste_an, duelle_an) = (true, true) from public.hub_kind_sperre());
do $$ begin perform public.hub_live_duell_einladen('00000000-0000-0000-0000-0000000000c4', 'mathe', 'm1', 10); insert into ergebnis values ('Kind mit Duellen aus wird nicht eingeladen', false);
 exception when others then insert into ergebnis values ('Kind mit Duellen aus wird nicht eingeladen', sqlerrm = 'duelle_aus'); end $$;
select pg_temp.als('a1');
update public.klassen set duelle_an = false, rangliste_an = false where id = '00000000-0000-0000-0000-00000000aa01';
insert into ergebnis select 'Lehrperson sieht die Rangliste weiter', (select count(*) = 4 from public.hub_lehrer_rangliste('00000000-0000-0000-0000-00000000aa01', 'gesamt'));
insert into ergebnis select 'Ansicht der Lehrperson weiss es', (select (public.hub_ansicht('00000000-0000-0000-0000-0000000000c1') -> 'ausgeblendet') @> '[{"art":"aus","objekt":"rangliste"},{"art":"aus","objekt":"duelle"}]'::jsonb);
select pg_temp.als('c2');
insert into ergebnis select 'Beides aus', (select (rangliste_an, duelle_an) = (false, false) from public.hub_kind_sperre()) and not exists (select 1 from public.hub_kind_rangliste('gesamt')) and not exists (select 1 from public.hub_kind_rangliste('letzte30'));
do $$ begin perform public.hub_live_duell_antworten((select id from duell), true); insert into ergebnis values ('Offene Einladung nicht mehr annehmbar', false);
 exception when others then insert into ergebnis values ('Offene Einladung nicht mehr annehmbar', sqlerrm = 'duelle_aus'); end $$;
insert into ergebnis select 'Ablehnen geht', (select status = 'abgelehnt' from public.hub_live_duell_antworten((select id from duell), false));
do $$ begin perform public.hub_live_duell_einladen('00000000-0000-0000-0000-0000000000c3', 'mathe', 'm1', 10); insert into ergebnis values ('Selbst niemanden einladen', false);
 exception when others then insert into ergebnis values ('Selbst niemanden einladen', sqlerrm = 'duelle_aus'); end $$;
select pg_temp.als('a2');
update public.klassen set rangliste_an = true where id = '00000000-0000-0000-0000-00000000aa01';
select pg_temp.als('c2');
insert into ergebnis select 'Andere Lehrperson ändert nichts', (select (rangliste_an, duelle_an) = (false, false) from public.hub_kind_sperre());
update public.klassen set rangliste_an = true where id = '00000000-0000-0000-0000-00000000aa01';
insert into ergebnis select 'Kind ändert nichts', (select (rangliste_an, duelle_an) = (false, false) from public.hub_kind_sperre());
select pg_temp.als('a1');
update public.klassen set duelle_an = true, rangliste_an = true where id in ('00000000-0000-0000-0000-00000000aa01', '00000000-0000-0000-0000-00000000aa02');
select pg_temp.als('c1');
delete from duell;
insert into duell select id from public.hub_live_duell_einladen('00000000-0000-0000-0000-0000000000c2', 'mathe', 'm1', 10);
select pg_temp.als('c2');
insert into ergebnis select 'Wieder an: Duell läuft', (select status = 'laeuft' from public.hub_live_duell_antworten((select id from duell), true));
select pg_temp.als('a1');
update public.klassen set duelle_an = false where id = '00000000-0000-0000-0000-00000000aa01';
select pg_temp.als('c2');
insert into ergebnis select 'Laufendes Duell geht weiter', (select status = 'laeuft' from public.hub_live_duell_stand((select id from duell)));
reset role;
insert into ergebnis select 'Rechte', not has_function_privilege('authenticated', 'public.hub_intern_wettbewerb(uuid)', 'execute') and not has_function_privilege('anon', 'public.hub_kind_sperre()', 'execute') and has_function_privilege('authenticated', 'public.hub_kind_sperre()', 'execute') and not has_function_privilege('anon', 'public.hub_live_duell_antworten(uuid, boolean)', 'execute');
select test, ok from ergebnis where not coalesce(ok, false) union all select 'GEPRUEFT: ' || count(*), bool_and(coalesce(ok, false)) from ergebnis;
rollback;
