-- Prüft den Schalter «Lernen» pro Klasse. Ändert nichts (alles wird zurückgenommen).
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
set local role authenticated;
select pg_temp.als('c1');
insert into ergebnis select 'Am Anfang ist «Lernen» an', (select lernen_an from public.hub_kind_sperre()) and public.hub_kind_ausgeblendet() = '[]'::jsonb;
select pg_temp.als('a1');
update public.klassen set lernen_an = false where id = '00000000-0000-0000-0000-00000000aa01';
insert into ergebnis select 'Ansicht der Lehrperson weiss es', (public.hub_ansicht('00000000-0000-0000-0000-0000000000c1') -> 'ausgeblendet') @> '[{"art":"aus","objekt":"lernen"}]'::jsonb;
select pg_temp.als('c1');
insert into ergebnis select 'Aus', (select not lernen_an from public.hub_kind_sperre());
select pg_temp.als('c4');
insert into ergebnis select 'Zwei Klassen: an, sobald in einer an', (select lernen_an from public.hub_kind_sperre()) and public.hub_kind_ausgeblendet() = '[]'::jsonb;
select pg_temp.als('a2');
update public.klassen set lernen_an = true where id = '00000000-0000-0000-0000-00000000aa01';
select pg_temp.als('c1');
update public.klassen set lernen_an = true where id = '00000000-0000-0000-0000-00000000aa01';
insert into ergebnis select 'Andere Lehrperson und Kind ändern nichts', (select not lernen_an from public.hub_kind_sperre());
do $$ begin perform public.hub_intern_lernen_an('00000000-0000-0000-0000-0000000000c1'); insert into ergebnis values ('Interne Funktion ist gesperrt', false);
 exception when insufficient_privilege then insert into ergebnis values ('Interne Funktion ist gesperrt', true); end $$;
reset role;
insert into ergebnis select 'Rechte', not has_function_privilege('anon', 'public.hub_kind_sperre()', 'execute') and has_function_privilege('authenticated', 'public.hub_kind_sperre()', 'execute') and not has_function_privilege('anon', 'public.hub_intern_lernen_an(uuid)', 'execute');
select test, ok from ergebnis where not coalesce(ok, false) union all select 'GEPRUEFT: ' || count(*), bool_and(coalesce(ok, false)) from ergebnis;
rollback;
