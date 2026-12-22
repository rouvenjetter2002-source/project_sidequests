-- Prüft die Übungszeiten. Ändert nichts (alles wird zurückgenommen).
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
insert into public.ferien (lehrperson_id, name, von, bis) values ('00000000-0000-0000-0000-0000000000a1', 'Test', '2027-02-08', '2027-02-12');
select pg_temp.als('a1');
set local role authenticated;
insert into public.klassen_zeiten values ('00000000-0000-0000-0000-00000000aa01', 'sidequests', '7:00', '20:00', '9:00', '18:00');
do $$ begin insert into public.klassen_zeiten values ('00000000-0000-0000-0000-00000000aa01', 'lernen', '20:00', '7:00', '9:00', '18:00'); insert into ergebnis values ('Von nach Bis abgewiesen', false);
 exception when check_violation then insert into ergebnis values ('Von nach Bis abgewiesen', true); end $$;
reset role;
-- Der 1. März 2027 ist ein Montag
insert into ergebnis select 'Montag 12 Uhr offen', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (false, '-', false) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c1', 'sidequests', timestamp '2027-03-01 12:00' at time zone 'Europe/Zurich'));
insert into ergebnis select 'Punkt 7 Uhr offen', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (false, '-', false) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c1', 'sidequests', timestamp '2027-03-01 07:00' at time zone 'Europe/Zurich'));
insert into ergebnis select 'Punkt 20 Uhr zu bis morgen', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (true, '02.03. 07:00', true) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c1', 'sidequests', timestamp '2027-03-01 20:00' at time zone 'Europe/Zurich'));
insert into ergebnis select 'Am frühen Morgen zu', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (true, '01.03. 07:00', true) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c1', 'sidequests', timestamp '2027-03-01 06:00' at time zone 'Europe/Zurich'));
insert into ergebnis select 'Freitagabend zu bis Samstag', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (true, '06.03. 09:00', true) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c1', 'sidequests', timestamp '2027-03-05 21:00' at time zone 'Europe/Zurich'));
insert into ergebnis select 'Sonntagabend zu bis Montag', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (true, '08.03. 07:00', true) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c1', 'sidequests', timestamp '2027-03-07 19:00' at time zone 'Europe/Zurich'));
insert into ergebnis select 'Ferien wie Wochenende', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (true, '09.02. 09:00', true) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c1', 'sidequests', timestamp '2027-02-09 08:00' at time zone 'Europe/Zurich'));
insert into ergebnis select 'Zeitumstellung', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (true, '28.03. 09:00', true) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c1', 'sidequests', timestamp '2027-03-27 19:00' at time zone 'Europe/Zurich'));
insert into ergebnis select 'Lernen ohne Zeiten offen', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (false, '-', false) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c1', 'lernen', timestamp '2027-03-01 23:00' at time zone 'Europe/Zurich'));
insert into public.klassen_zeiten values ('00000000-0000-0000-0000-00000000aa02', 'sidequests', '10:00', '21:00', '9:00', '18:00');
insert into ergebnis select 'Zwei Klassen: erst wenn beide offen sind', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (true, '01.03. 10:00', true) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c4', 'sidequests', timestamp '2027-03-01 06:00' at time zone 'Europe/Zurich'));
insert into ergebnis select 'Zwei Klassen: zu, sobald eine zu ist', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (true, '02.03. 10:00', true) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c4', 'sidequests', timestamp '2027-03-01 20:30' at time zone 'Europe/Zurich'));
update public.klassen_zeiten set woche_von = '20:00', frei_von = '6:00', frei_bis = '9:00' where klasse_id = '00000000-0000-0000-0000-00000000aa02';
insert into ergebnis select 'Zwei Klassen ohne gemeinsame Zeit', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (true, '-', true) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c4', 'sidequests', timestamp '2027-03-01 12:00' at time zone 'Europe/Zurich'));
update public.klassen set sidequests_bis = timestamp '2027-03-01 14:00' at time zone 'Europe/Zurich' where id = '00000000-0000-0000-0000-00000000aa01';
insert into ergebnis select 'Handsperre während der Zeit', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (true, '01.03. 14:00', false) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c1', 'sidequests', timestamp '2027-03-01 12:00' at time zone 'Europe/Zurich'));
insert into ergebnis select 'Vor der Zeit und Handsperre', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (true, '01.03. 14:00', false) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c1', 'sidequests', timestamp '2027-03-01 06:00' at time zone 'Europe/Zurich'));
insert into ergebnis select 'Alte Handsperre stört nicht', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (true, '02.03. 07:00', true) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c1', 'sidequests', timestamp '2027-03-01 21:00' at time zone 'Europe/Zurich'));
update public.klassen set sidequests_gesperrt = true where id = '00000000-0000-0000-0000-00000000aa01';
insert into ergebnis select 'Ganz gesperrt', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (true, '-', false) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c1', 'sidequests', timestamp '2027-03-01 12:00' at time zone 'Europe/Zurich'));
insert into public.kind_ausnahmen (schueler_id, sidequests, lernen) values ('00000000-0000-0000-0000-0000000000c2', 'offen', 'gesperrt');
insert into ergebnis select 'Ausnahme offen gilt immer', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (false, '-', false) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c2', 'sidequests', timestamp '2027-03-01 23:00' at time zone 'Europe/Zurich'));
insert into ergebnis select 'Ausnahme gesperrt', (select (zu, coalesce(to_char(bis at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'), '-'), zeit) = (true, '-', false) from public.hub_intern_sperre('00000000-0000-0000-0000-0000000000c2', 'lernen', timestamp '2027-03-01 12:00' at time zone 'Europe/Zurich'));
update public.klassen set sidequests_gesperrt = false, sidequests_bis = null;
set local role authenticated;
select pg_temp.als('c2');
insert into ergebnis select 'Kind bekommt seinen Stand', (select (sidequests_zu, lernen_zu, lernen_zeit, sounds_an) = (false, true, false, true) from public.hub_kind_sperre());
insert into ergebnis select 'Kind sieht die Tabelle nicht', not exists (select 1 from public.klassen_zeiten);
select pg_temp.als('a2');
insert into ergebnis select 'Andere Lehrperson sieht nichts', not exists (select 1 from public.klassen_zeiten);
do $$ begin insert into public.klassen_zeiten values ('00000000-0000-0000-0000-00000000aa01', 'lernen', '7:00', '20:00', '9:00', '18:00'); insert into ergebnis values ('Andere Lehrperson stellt nichts ein', false);
 exception when insufficient_privilege then insert into ergebnis values ('Andere Lehrperson stellt nichts ein', true); end $$;
reset role;
insert into ergebnis select 'Rechte', not has_table_privilege('anon', 'public.klassen_zeiten', 'select') and not has_function_privilege('authenticated', 'public.hub_intern_sperre(uuid, text, timestamptz)', 'execute') and not has_function_privilege('authenticated', 'public.hub_intern_zeit_offen(uuid, text, timestamptz)', 'execute') and not has_function_privilege('anon', 'public.hub_kind_sperre()', 'execute') and has_function_privilege('authenticated', 'public.hub_kind_sperre()', 'execute');
select test, ok from ergebnis where not coalesce(ok, false) union all select 'GEPRUEFT: ' || count(*), bool_and(coalesce(ok, false)) from ergebnis;
rollback;
