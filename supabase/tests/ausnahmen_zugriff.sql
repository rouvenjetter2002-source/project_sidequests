-- Prüft die Ausnahmen für einzelne Schüler (Sperren und Handy). Ändert nichts (alles wird zurückgenommen).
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

update public.klassen set sidequests_bis = now() + interval '1 hour', handy_modus = 'hinweis' where id = '00000000-0000-0000-0000-00000000aa01';
set local role authenticated;
insert into public.kind_ausnahmen (schueler_id, sidequests, lernen, handy, bis) select x.k::uuid, x.s, x.l, x.h, (now() at time zone 'Europe/Zurich')::date + x.b from (values
  ('00000000-0000-0000-0000-0000000000c1', 'offen', null, 'sperren', 0), ('00000000-0000-0000-0000-0000000000c2', null, 'gesperrt', null, null), ('00000000-0000-0000-0000-0000000000c3', 'offen', 'gesperrt', 'sperren', -1)) x(k, s, l, h, b);
do $$ begin insert into public.kind_ausnahmen (schueler_id) values ('00000000-0000-0000-0000-0000000000c4'); insert into ergebnis values ('Leere Ausnahme abgewiesen', false);
 exception when check_violation then insert into ergebnis values ('Leere Ausnahme abgewiesen', true); end $$;
select pg_temp.als('c1');
insert into ergebnis select 'Offen trotz gesperrter Klasse, gilt am letzten Tag noch', (select (sidequests_zu, lernen_zu, sidequests_bis is null) = (false, false, true) from public.hub_kind_sperre());
insert into ergebnis select 'Nur Handy gesperrt', (select handy_modus = 'sperren' from public.hub_kind_spielstand());
insert into ergebnis select 'Kind sieht die Tabelle nicht', not exists (select 1 from public.kind_ausnahmen);
do $$ begin insert into public.kind_ausnahmen (schueler_id, sidequests) values ('00000000-0000-0000-0000-0000000000c1', 'offen'); insert into ergebnis values ('Kind ändert nichts', false);
 exception when others then insert into ergebnis values ('Kind ändert nichts', true); end $$;
select pg_temp.als('c2');
insert into ergebnis select 'Lernen gesperrt, Sidequests wie Klasse', (select (sidequests_zu, lernen_zu, sidequests_bis is null) = (true, true, false) from public.hub_kind_sperre());
insert into ergebnis select 'Handy wie Klasse', (select handy_modus = 'hinweis' from public.hub_kind_spielstand());
select pg_temp.als('c3');
insert into ergebnis select 'Abgelaufen: wie Klasse', (select (sidequests_zu, lernen_zu, sidequests_bis is null) = (true, false, false) from public.hub_kind_sperre()) and (select handy_modus = 'hinweis' from public.hub_kind_spielstand());
select pg_temp.als('c4');
insert into ergebnis select 'Ohne Ausnahme: wie Klasse', (select (sidequests_zu, lernen_zu, sidequests_bis is null) = (true, false, false) from public.hub_kind_sperre());
select pg_temp.als('a2');
insert into ergebnis select 'Andere Lehrperson sieht nichts', not exists (select 1 from public.kind_ausnahmen);
do $$ begin insert into public.kind_ausnahmen (schueler_id, lernen) values ('00000000-0000-0000-0000-0000000000c4', 'gesperrt'); insert into ergebnis values ('Andere Lehrperson sperrt niemanden', false);
 exception when insufficient_privilege then insert into ergebnis values ('Andere Lehrperson sperrt niemanden', true); end $$;
reset role;
insert into ergebnis select 'Ohne Anmeldung gesperrt', not has_table_privilege('anon', 'public.kind_ausnahmen', 'select') and not has_function_privilege('authenticated', 'public.hub_intern_ausnahme(uuid)', 'execute') and not has_function_privilege('anon', 'public.hub_kind_sperre()', 'execute');
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
