-- Prüft Material als Auftrag und «Wer hat es angesehen?». Ändert nichts (alles wird zurückgenommen).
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

create temp table merk(name text, id uuid);
grant all on merk to authenticated;
create function pg_temp.auftrag(n text) returns jsonb language sql as $f$ select jsonb_build_object('bereich','lernen','material',id,'fach','mathe','thema','m6','name',name) from merk where name = n $f$;
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa02','00000000-0000-0000-0000-0000000000a1','Test 6a');
delete from public.klassen_kurse where klasse_id = '00000000-0000-0000-0000-00000000aa02';
set local role authenticated;
insert into public.materialien (fach, thema, art, name, inhalt, veroeffentlicht) values ('mathe', 'm6', 'text', 'Blatt', 'Hallo', true), ('mathe', 'm6', 'text', 'Entwurf', 'Hallo', false);
insert into merk select name, id from public.materialien;
insert into public.klassen_aktuelles (klasse_id, art, text, datum, auftrag) select '00000000-0000-0000-0000-00000000aa01', 'auftrag', name, (now() at time zone 'Europe/Zurich')::date + 1, pg_temp.auftrag(name) from merk;
do $$ begin insert into public.klassen_aktuelles (klasse_id, art, text, datum, auftrag) values ('00000000-0000-0000-0000-00000000aa01','auftrag','x',current_date,'{"bereich":"lernen","material":"x","fach":"mathe","thema":"m6","name":"x"}'); insert into ergebnis values ('Ungültiges Material abgewiesen', false);
 exception when check_violation then insert into ergebnis values ('Ungültiges Material abgewiesen', true); end $$;
do $$ begin insert into public.klassen_aktuelles (klasse_id, art, text, datum, auftrag) select '00000000-0000-0000-0000-00000000aa01','auftrag','x',current_date, pg_temp.auftrag('Blatt') || '{"lektion":"l1"}'; insert into ergebnis values ('Lektion und Material zusammen abgewiesen', false);
 exception when check_violation then insert into ergebnis values ('Lektion und Material zusammen abgewiesen', true); end $$;
insert into ergebnis select 'Auswahl: nur Veröffentlichtes', (select jsonb_array_length(x) = 1 and x @> '[{"name":"Blatt","fach":"mathe","thema":"m6"}]' from public.hub_material_fuer_klasse('00000000-0000-0000-0000-00000000aa01') x);
insert into ergebnis select 'Klasse ohne Kurs sieht nichts', public.hub_material_fuer_klasse('00000000-0000-0000-0000-00000000aa02') = '[]';
insert into ergebnis select 'Hinweis: 4 offen, Entwurf zählt nicht', (select anzahl = 4 and titel = 'Blatt' from public.hub_klassen_hinweise() where art = 'auftrag');
select pg_temp.als('c1');
insert into ergebnis select 'Kind sieht nur den Auftrag mit sichtbarem Material', (select array_agg(auftrag ->> 'name') = '{Blatt}' from public.hub_kind_auftraege());
select public.hub_material_gesehen(id) from merk;
insert into ergebnis select 'Geöffnet: Auftrag weg', not exists (select 1 from public.hub_kind_auftraege());
insert into ergebnis select 'Kind sieht nicht, wer es angesehen hat', public.hub_material_stand((select array_agg(id) from merk)) = '[]' and (select bool_and(public.hub_material_wer(id) = '[]') from merk) and public.hub_material_fuer_klasse('00000000-0000-0000-0000-00000000aa01') = '[]';
select pg_temp.als('a2');
insert into ergebnis select 'Andere Lehrperson sieht nichts', public.hub_material_stand((select array_agg(id) from merk)) = '[]' and (select bool_and(public.hub_material_wer(id) = '[]') from merk) and public.hub_material_fuer_klasse('00000000-0000-0000-0000-00000000aa01') = '[]';
select pg_temp.als('a1');
insert into ergebnis select 'Stand der Klasse', (select count(*) = 1 and bool_and(right(schueler_id::text, 2) = 'c1') from public.hub_auftraege_stand('00000000-0000-0000-0000-00000000aa01'));
insert into ergebnis select 'Liste: 1 von 4, 1 Auftrag', public.hub_material_stand((select array_agg(id) from merk where name = 'Blatt')) @> '[{"von":4,"gesehen":1,"auftraege":1}]';
insert into ergebnis select 'Wer: eine Klasse, ein Kind fertig', (select jsonb_array_length(x) = 1 and jsonb_array_length(x -> 0 -> 'kinder') = 4 and jsonb_array_length(jsonb_path_query_array(x, '$[*].kinder[*] ? (@.gesehen == true)')) = 1 from merk, public.hub_material_wer(id) x where name = 'Blatt');
update public.materialien set name = 'Neues Blatt' where name = 'Blatt';
insert into ergebnis select 'Neuer Name auch beim Auftrag', exists (select 1 from public.klassen_aktuelles where text = 'Neues Blatt' and auftrag ->> 'name' = 'Neues Blatt');
insert into public.klassen_ausgeblendet (klasse_id, art, objekt) select '00000000-0000-0000-0000-00000000aa01', 'material', id::text from merk where name = 'Blatt';
select pg_temp.als('c2');
insert into ergebnis select 'Ausgeblendet: Auftrag beim Kind weg', not exists (select 1 from public.hub_kind_auftraege());
select pg_temp.als('a1');
insert into ergebnis select 'Ausgeblendet: kein Hinweis', not exists (select 1 from public.hub_klassen_hinweise() where art = 'auftrag');
delete from public.materialien where name = 'Neues Blatt';
insert into ergebnis select 'Gelöscht: Auftrag weg, anderer bleibt', (select array_agg(text) = '{Entwurf}' from public.klassen_aktuelles);
reset role;
insert into ergebnis select 'Rechte', not has_function_privilege('anon', 'public.hub_material_stand(uuid[])', 'execute') and not has_function_privilege('authenticated', 'public.hub_intern_auftrag_gilt(uuid, jsonb)', 'execute') and not has_function_privilege('authenticated', 'public.hub_intern_auftraege(uuid)', 'execute');
select test, ok from ergebnis where not coalesce(ok, false) union all select 'GEPRUEFT: ' || count(*), bool_and(coalesce(ok, false)) from ergebnis;
rollback;
