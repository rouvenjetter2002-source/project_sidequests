-- Prüft, wer den Bereich «Soundcheck» sieht. Ändert nichts (alles wird zurückgenommen).
-- Letzte Zeile: GEPRUEFT mit true = alles in Ordnung.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
select ('00000000-0000-0000-0000-0000000000' || x)::uuid,'00000000-0000-0000-0000-000000000000','authenticated','authenticated',
  case when x like 'a%' then 'test-' || x || '@beispiel.invalid' else 'testkind' || x || '@schueler.sidequests.invalid' end,
  case when x like 'a%' then '{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}' else '{}' end::jsonb,
  case when x like 'a%' then '{}' else '{"rolle":"schueler"}' end::jsonb, now(), now(), 'x'
from unnest(array['a1','a2','c1']) x;
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testkind','P','testkinda.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
insert into public.kurse (id, lehrperson_id, name, farbe) values
  ('00000000-0000-0000-0000-00000000bb01','00000000-0000-0000-0000-0000000000a1','Musik','rosa'),
  ('00000000-0000-0000-0000-00000000bb02','00000000-0000-0000-0000-0000000000a2','Musik','rosa');
insert into public.klassen_kurse (klasse_id, kurs_id) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-00000000bb01');
insert into public.kurs_bereiche values ('00000000-0000-0000-0000-00000000bb01','soundcheck');
create function pg_temp.als(wer text) returns void language sql as $f$ select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000' || wer || '","role":"authenticated"}', true) $f$;
set local role authenticated;
select pg_temp.als('a1');
insert into ergebnis select 'Eigene Lehrperson sieht ihn', (select array_agg(kurs_id::text) from public.kurs_bereiche) = array['00000000-0000-0000-0000-00000000bb01'];
do $$ begin insert into public.kurs_bereiche values ('00000000-0000-0000-0000-00000000bb01','soundcheck'); insert into ergebnis values ('Niemand schaltet selbst ein', false);
 exception when insufficient_privilege then insert into ergebnis values ('Niemand schaltet selbst ein', true); end $$;
select pg_temp.als('a2');
insert into ergebnis select 'Andere Lehrperson mit Kurs Musik sieht nichts', not exists (select 1 from public.kurs_bereiche);
select pg_temp.als('c1');
insert into ergebnis select 'Kind sieht noch nichts', not exists (select 1 from public.kurs_bereiche);
reset role;
insert into ergebnis select 'Ohne Anmeldung kein Zugriff', not has_table_privilege('anon', 'public.kurs_bereiche', 'select');
select test, ok from ergebnis where not coalesce(ok, false) union all select 'GEPRUEFT: ' || count(*), bool_and(coalesce(ok, false)) from ergebnis;
rollback;
