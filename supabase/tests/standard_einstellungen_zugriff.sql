-- Prüft die Standard-Einstellungen pro Schulstufe. Ändert nichts (alles wird zurückgenommen).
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
create temp table neu(id uuid);
grant all on neu to authenticated;
set local role authenticated;
select pg_temp.als('a1');
insert into ergebnis select 'Ohne Stufe bleibt alles, wie es ist', (select (schulstufe is null, sterne_max, rangliste_an, duelle_an) = (true, 7, true, true) from public.klassen where id = '00000000-0000-0000-0000-00000000aa01');
update public.klassen set sidequests_gesperrt = true, sounds_erlaubt = false, handy_modus = 'sperren' where id = '00000000-0000-0000-0000-00000000aa01';
insert into public.klassen_ausgeblendet (klasse_id, art, objekt) values ('00000000-0000-0000-0000-00000000aa01', 'gegenstand', 'figur-hai');
insert into public.klassen_zeiten values ('00000000-0000-0000-0000-00000000aa01', 'lernen', '10:00', '11:00', '10:00', '11:00');
select public.hub_klasse_sterne_setzen('00000000-0000-0000-0000-00000000aa01', 'm2', 5);
select public.hub_klasse_schulstufe_setzen('00000000-0000-0000-0000-00000000aa01', 'primar');
insert into ergebnis select 'Primar', (select (schulstufe, sterne_max, rangliste_an, duelle_an, handy_modus, sounds_erlaubt) = ('primar', 2, false, false, 'hinweis', true) from public.klassen where id = '00000000-0000-0000-0000-00000000aa01') and (select coalesce(string_agg(concat_ws(' ', bereich, woche_von, woche_bis, frei_von, frei_bis), ','), '-') = 'sidequests 07:00:00 19:00:00 08:00:00 19:00:00' from public.klassen_zeiten where klasse_id = '00000000-0000-0000-0000-00000000aa01') and exists (select 1 from public.klassen_ausgeblendet where klasse_id = '00000000-0000-0000-0000-00000000aa01' and objekt = 'gruselig') = true and not exists (select 1 from public.klassen_sterne where klasse_id = '00000000-0000-0000-0000-00000000aa01');
insert into ergebnis select 'Sperre und einzelner Gegenstand bleiben', (select sidequests_gesperrt from public.klassen where id = '00000000-0000-0000-0000-00000000aa01') and exists (select 1 from public.klassen_ausgeblendet where klasse_id = '00000000-0000-0000-0000-00000000aa01' and objekt = 'figur-hai');
select public.hub_klasse_schulstufe_setzen('00000000-0000-0000-0000-00000000aa01', 'sek');
insert into ergebnis select 'Sek', (select (schulstufe, sterne_max, rangliste_an, duelle_an, handy_modus, sounds_erlaubt) = ('sek', 7, true, true, 'hinweis', true) from public.klassen where id = '00000000-0000-0000-0000-00000000aa01') and (select coalesce(string_agg(concat_ws(' ', bereich, woche_von, woche_bis, frei_von, frei_bis), ','), '-') = 'sidequests 06:00:00 21:00:00 08:00:00 21:00:00' from public.klassen_zeiten where klasse_id = '00000000-0000-0000-0000-00000000aa01') and exists (select 1 from public.klassen_ausgeblendet where klasse_id = '00000000-0000-0000-0000-00000000aa01' and objekt = 'gruselig') = false;
select public.hub_klasse_schulstufe_setzen('00000000-0000-0000-0000-00000000aa01', 'kanti');
insert into ergebnis select 'Kanti', (select (schulstufe, sterne_max, rangliste_an, duelle_an, handy_modus, sounds_erlaubt) = ('kanti', 7, true, true, 'aus', true) from public.klassen where id = '00000000-0000-0000-0000-00000000aa01') and (select coalesce(string_agg(concat_ws(' ', bereich, woche_von, woche_bis, frei_von, frei_bis), ','), '-') = '-' from public.klassen_zeiten where klasse_id = '00000000-0000-0000-0000-00000000aa01') and exists (select 1 from public.klassen_ausgeblendet where klasse_id = '00000000-0000-0000-0000-00000000aa01' and objekt = 'gruselig') = false;
insert into neu select public.hub_klasse_erstellen('4b', 'primar');
insert into ergebnis select 'Neue Klasse mit Primar', (select (schulstufe, sterne_max, rangliste_an, duelle_an, handy_modus, sounds_erlaubt) = ('primar', 2, false, false, 'hinweis', true) from public.klassen where id = (select id from neu)) and (select coalesce(string_agg(concat_ws(' ', bereich, woche_von, woche_bis, frei_von, frei_bis), ','), '-') = 'sidequests 07:00:00 19:00:00 08:00:00 19:00:00' from public.klassen_zeiten where klasse_id = (select id from neu)) and exists (select 1 from public.klassen_ausgeblendet where klasse_id = (select id from neu) and objekt = 'gruselig') = true and (select name = '4b' and lehrperson_id = '00000000-0000-0000-0000-0000000000a1' from public.klassen where id = (select id from neu));
do $$ begin perform public.hub_klasse_erstellen('4b', 'sek'); insert into ergebnis values ('Gleicher Name abgewiesen', false);
 exception when unique_violation then insert into ergebnis values ('Gleicher Name abgewiesen', true); end $$;
do $$ begin perform public.hub_klasse_erstellen('4c', null); insert into ergebnis values ('Ohne Stufe keine neue Klasse', false);
 exception when raise_exception then insert into ergebnis values ('Ohne Stufe keine neue Klasse', true); end $$;
insert into ergebnis select 'Dann bleibt auch keine halbe Klasse', not exists (select 1 from public.klassen where name = '4c');
insert into ergebnis select 'Lehrperson liest den Standard', (select count(*) = 3 from public.schulstufen_standard);
do $$ begin perform 1 from public.schulstufen_standard for update; insert into ergebnis values ('Standard lässt sich nicht ändern', false);
 exception when insufficient_privilege then insert into ergebnis values ('Standard lässt sich nicht ändern', true); end $$;
select pg_temp.als('a2');
do $$ begin perform public.hub_klasse_schulstufe_setzen('00000000-0000-0000-0000-00000000aa01', 'primar'); insert into ergebnis values ('Andere Lehrperson stellt nichts ein', false);
 exception when raise_exception then insert into ergebnis values ('Andere Lehrperson stellt nichts ein', true); end $$;
select pg_temp.als('c1');
do $$ begin perform public.hub_klasse_erstellen('9z', 'sek'); insert into ergebnis values ('Kind erstellt keine Klasse', false);
 exception when others then insert into ergebnis values ('Kind erstellt keine Klasse', true); end $$;
reset role;
insert into ergebnis select 'Nichts verändert', (select (schulstufe, sterne_max, rangliste_an, duelle_an, handy_modus, sounds_erlaubt) = ('kanti', 7, true, true, 'aus', true) from public.klassen where id = '00000000-0000-0000-0000-00000000aa01') and (select coalesce(string_agg(concat_ws(' ', bereich, woche_von, woche_bis, frei_von, frei_bis), ','), '-') = '-' from public.klassen_zeiten where klasse_id = '00000000-0000-0000-0000-00000000aa01') and exists (select 1 from public.klassen_ausgeblendet where klasse_id = '00000000-0000-0000-0000-00000000aa01' and objekt = 'gruselig') = false;
insert into ergebnis select 'Rechte', not has_function_privilege('anon', 'public.hub_klasse_erstellen(text, text)', 'execute') and not has_table_privilege('anon', 'public.schulstufen_standard', 'select') and not has_function_privilege('anon', 'public.hub_klasse_schulstufe_setzen(uuid, text)', 'execute');
select test, ok from ergebnis where not coalesce(ok, false) union all select 'GEPRUEFT: ' || count(*), bool_and(coalesce(ok, false)) from ergebnis;
rollback;
