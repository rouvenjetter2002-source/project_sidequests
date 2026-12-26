-- Prüft das Schlussprojekt: wer es sieht, was Kinder und Lehrperson dürfen. Ändert nichts (alles wird zurückgenommen).
-- Letzte Zeile: GEPRUEFT mit true = alles in Ordnung.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
select ('00000000-0000-0000-0000-0000000000' || x)::uuid,'00000000-0000-0000-0000-000000000000','authenticated','authenticated',
  case when x like 'a%' then 'test-' || x || '@beispiel.invalid' else 'testkind' || x || '@schueler.sidequests.invalid' end,
  case when x like 'a%' then '{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}' else '{}' end::jsonb,
  case when x like 'a%' then '{}' else '{"rolle":"schueler"}' end::jsonb, now(), now(), 'x'
from unnest(array['a1','a2','c1','c2','c3']) x;
insert into public.klassen (id, lehrperson_id, name) values
  ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 3a'),
  ('00000000-0000-0000-0000-00000000aa02','00000000-0000-0000-0000-0000000000a1','Test ohne Kurs'),
  ('00000000-0000-0000-0000-00000000aa03','00000000-0000-0000-0000-0000000000a2','Fremde Klasse');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testkind','P','testkinda.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000a1','Testkind','Q','testkindb.q','abcde234','{00000000-0000-0000-0000-00000000aa02}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c3','00000000-0000-0000-0000-0000000000a2','Testkind','R','testkindc.r','abcde234','{00000000-0000-0000-0000-00000000aa03}');
insert into public.kurse (id, lehrperson_id, name, farbe) values
  ('00000000-0000-0000-0000-00000000bb01','00000000-0000-0000-0000-0000000000a1','PU','indigo'),
  ('00000000-0000-0000-0000-00000000bb02','00000000-0000-0000-0000-0000000000a2','PU','indigo');
insert into public.klassen_kurse (klasse_id, kurs_id) values
  ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-00000000bb01'),
  ('00000000-0000-0000-0000-00000000aa03','00000000-0000-0000-0000-00000000bb02');
insert into public.kurs_bereiche values ('00000000-0000-0000-0000-00000000bb01','schlussprojekt');

create function pg_temp.als(wer text) returns void language sql as $f$ select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000' || wer || '","role":"authenticated"}', true) $f$;
create function pg_temp.k() returns uuid language sql immutable as $f$ select '00000000-0000-0000-0000-00000000bb01'::uuid $f$;
create function pg_temp.id(wer text) returns uuid language sql immutable as $f$ select ('00000000-0000-0000-0000-0000000000' || wer)::uuid $f$;
-- Muss genau mit dieser Meldung scheitern
create function pg_temp.scheitert(was text, befehl text, meldung text) returns void language plpgsql as $f$
begin
  execute befehl; insert into ergebnis values (was, false);
exception when others then insert into ergebnis values (was, sqlerrm like '%' || meldung || '%'); end $f$;
create function pg_temp.voll() returns jsonb language sql immutable as $f$
  select '{"art":"Möbel","titel":"Sessel","kurz":"Ich baue","ziel":"Er steht fest","schritte":"Plan","risiken":"Keine","einverstanden":true}'::jsonb $f$;
set local role authenticated;

-- 1. Bevor es für die Schüler offen ist
select pg_temp.als('a1');
insert into ergebnis select 'Eigene Lehrperson sieht das Projekt', jsonb_array_length(public.projekt_kurse()) = 1 and public.projekt_meins(pg_temp.k()) is not null and public.projekt_hub(pg_temp.k()) is not null;
insert into ergebnis select 'Hub zeigt nur Kinder mit diesem Kurs', (select array_agg(x ->> 'id') from jsonb_array_elements(public.projekt_hub(pg_temp.k()) -> 'personen') x) = array[pg_temp.id('c1')::text];
select pg_temp.als('a2');
insert into ergebnis select 'Andere Lehrperson sieht nichts', public.projekt_kurse() = '[]' and public.projekt_meins(pg_temp.k()) is null and public.projekt_hub(pg_temp.k()) is null;
insert into ergebnis select 'Andere Lehrperson auch nicht im eigenen Kurs PU', public.projekt_hub('00000000-0000-0000-0000-00000000bb02') is null;
select pg_temp.scheitert('Andere Lehrperson kann nicht schalten', $x$select public.projekt_schalten(pg_temp.k(), 'schueler', true)$x$, 'kein_zugang');
select pg_temp.als('c1');
insert into ergebnis select 'Kind sieht noch nichts', public.projekt_kurse() = '[]' and public.projekt_meins(pg_temp.k()) is null;
select pg_temp.scheitert('Kind kann noch nicht speichern', $x$select public.projekt_speichern(pg_temp.k(), 'anmeldung', '{}')$x$, 'kein_zugang');
select pg_temp.scheitert('Kind kann nicht schalten', $x$select public.projekt_schalten(pg_temp.k(), 'schueler', true)$x$, 'kein_zugang');

-- 2. Offen
select pg_temp.als('a1');
select public.projekt_schalten(pg_temp.k(), 'schueler', true);
select pg_temp.als('c2');
insert into ergebnis select 'Kind ohne Kurs sieht nichts', public.projekt_kurse() = '[]' and public.projekt_meins(pg_temp.k()) is null;
select pg_temp.als('c3');
insert into ergebnis select 'Kind einer anderen Lehrperson sieht nichts', public.projekt_kurse() = '[]' and public.projekt_meins(pg_temp.k()) is null;
select pg_temp.als('c1');
insert into ergebnis select 'Kind sieht jetzt das Projekt', public.projekt_kurse() -> 0 ->> 'name' = 'PU' and public.projekt_meins(pg_temp.k()) ->> 'name' = 'Testkind P.' and public.projekt_meins(pg_temp.k()) ->> 'klasse' = 'Test 3a';
insert into ergebnis select 'Kind sieht den Hub nicht', public.projekt_hub(pg_temp.k()) is null;
select public.projekt_speichern(pg_temp.k(), 'anmeldung', '{"titel":"Geheimer Entwurf"}');
select pg_temp.scheitert('Unvollständig geht nicht', $x$select public.projekt_speichern(pg_temp.k(), 'anmeldung', '{"titel":"Sessel"}', true)$x$, 'unvollstaendig');
select pg_temp.scheitert('Ohne Häkchen geht nicht', $x$select public.projekt_speichern(pg_temp.k(), 'anmeldung', pg_temp.voll() - 'einverstanden', true)$x$, 'unvollstaendig');
select pg_temp.scheitert('Unbekanntes Blatt geht nicht', $x$select public.projekt_speichern(pg_temp.k(), 'noten', '{}')$x$, 'check');
select pg_temp.scheitert('Abrechnung kann man nicht einreichen', $x$select public.projekt_speichern(pg_temp.k(), 'abrechnung', '{}', true)$x$, 'unvollstaendig');
select pg_temp.scheitert('Standortbestimmung ist gesperrt', $x$select public.projekt_speichern(pg_temp.k(), 'standort1', '{}')$x$, 'gesperrt');
select pg_temp.scheitert('Zu viel Text geht nicht', $x$select public.projekt_speichern(pg_temp.k(), 'anmeldung', jsonb_build_object('kurz', repeat('a', 40000)))$x$, 'ungueltige_angaben');
select pg_temp.als('a1');
insert into ergebnis select 'Lehrperson sieht beim Entwurf nur den Stand', public.projekt_hub(pg_temp.k()) #> '{personen,0,blaetter,anmeldung}' @> '{"daten":{},"stand":"entwurf"}' and public.projekt_hub(pg_temp.k())::text not like '%Geheimer%';
select pg_temp.scheitert('Entwurf kann man nicht genehmigen', $x$select public.projekt_entscheiden(pg_temp.k(), pg_temp.id('c1'), 'anmeldung', 'genehmigt', '', 'Sauber')$x$, 'veraltet');

-- 3. Einreichen und entscheiden
select pg_temp.als('c1');
select public.projekt_speichern(pg_temp.k(), 'anmeldung', pg_temp.voll(), true);
select pg_temp.scheitert('Eingereichtes ist zu', $x$select public.projekt_speichern(pg_temp.k(), 'anmeldung', '{}')$x$, 'gesperrt');
select pg_temp.scheitert('Kind kann nicht selbst genehmigen', $x$select public.projekt_entscheiden(pg_temp.k(), pg_temp.id('c1'), 'anmeldung', 'genehmigt', '', 'Sauber')$x$, 'kein_zugang');
select pg_temp.als('a1');
select pg_temp.scheitert('Genehmigen braucht das Kriterium', $x$select public.projekt_entscheiden(pg_temp.k(), pg_temp.id('c1'), 'anmeldung', 'genehmigt', '', ' ')$x$, 'ungueltige_angaben');
select pg_temp.scheitert('Zurückgeben braucht eine Rückmeldung', $x$select public.projekt_entscheiden(pg_temp.k(), pg_temp.id('c1'), 'anmeldung', 'zurueck')$x$, 'ungueltige_angaben');
select public.projekt_entscheiden(pg_temp.k(), pg_temp.id('c1'), 'anmeldung', 'zurueck', 'Ziel genauer', 'Sauber');
select pg_temp.als('c1');
insert into ergebnis select 'Kind sieht Rückmeldung, aber noch kein Kriterium', public.projekt_meins(pg_temp.k()) #> '{blaetter,anmeldung}' @> '{"stand":"zurueck","rueckmeldung":"Ziel genauer","kriterium":""}';
select public.projekt_speichern(pg_temp.k(), 'anmeldung', pg_temp.voll(), true);
select pg_temp.als('a1');
select public.projekt_entscheiden(pg_temp.k(), pg_temp.id('c1'), 'anmeldung', 'genehmigt', '', 'Sauber');
select pg_temp.als('c1');
insert into ergebnis select 'Kind sieht das Kriterium nach dem Genehmigen', public.projekt_meins(pg_temp.k()) #> '{blaetter,anmeldung}' @> '{"stand":"genehmigt","kriterium":"Sauber"}';
select pg_temp.scheitert('Genehmigtes ist zu', $x$select public.projekt_speichern(pg_temp.k(), 'anmeldung', '{}')$x$, 'gesperrt');

-- 4. Standortbestimmung und Planungsblatt
select pg_temp.als('a1');
select public.projekt_schalten(pg_temp.k(), 'standort1', true);
select pg_temp.als('c1');
select public.projekt_speichern(pg_temp.k(), 'standort1', '{"getan":"a","gut":"b","schwer":"c","next":"d"}', true);
select pg_temp.scheitert('Die zweite bleibt gesperrt', $x$select public.projekt_speichern(pg_temp.k(), 'standort2', '{}')$x$, 'gesperrt');
select public.projekt_speichern(pg_temp.k(), 'ausstellung', '{"wahl":["1 Tisch"]}');
select public.projekt_speichern(pg_temp.k(), 'abrechnung', '{"name":"Geheime Abrechnung"}');
select pg_temp.als('a1');
insert into ergebnis select 'Lehrperson sieht Standortbestimmung und Planungsblatt', public.projekt_hub(pg_temp.k()) #> '{personen,0,blaetter}' @> '{"standort1":{"daten":{"getan":"a"},"stand":"eingereicht"},"ausstellung":{"daten":{"wahl":["1 Tisch"]}}}';
insert into ergebnis select 'Abrechnung bleibt beim Kind', public.projekt_hub(pg_temp.k())::text not like '%Geheime%';

-- 5. Beurteilung
select public.projekt_beurteilen(pg_temp.k(), pg_temp.id('c1'), '{"ziel":3}', 'Notiz', false);
select pg_temp.scheitert('Freigeben braucht alle Punkte', $x$select public.projekt_beurteilen(pg_temp.k(), pg_temp.id('c1'), '{"ziel":3}', '', true)$x$, 'ungueltige_angaben');
select pg_temp.scheitert('Fünf Punkte gibt es nicht', $x$select public.projekt_beurteilen(pg_temp.k(), pg_temp.id('c1'), '{"ziel":5}', '', false)$x$, 'ungueltige_angaben');
select pg_temp.scheitert('Fremdes Kind geht nicht', $x$select public.projekt_beurteilen(pg_temp.k(), pg_temp.id('c3'), '{"ziel":3}', '', false)$x$, 'nicht_gefunden');
select pg_temp.als('c1');
insert into ergebnis select 'Kind sieht die Punkte noch nicht', public.projekt_meins(pg_temp.k()) -> 'beurteilung' = 'null'::jsonb;
select pg_temp.scheitert('Kind kann sich nicht beurteilen', $x$select public.projekt_beurteilen(pg_temp.k(), pg_temp.id('c1'), '{}', '', false)$x$, 'kein_zugang');
select pg_temp.als('a1');
select public.projekt_beurteilen(pg_temp.k(), pg_temp.id('c1'), '{"ziel":3,"lehrperson":3,"aufwand":3,"dokumentation":3,"journal":3,"auswertung":3,"projektweg":3,"praesentation":3,"ausstellung":0}', 'Gut', true);
select pg_temp.als('c1');
insert into ergebnis select 'Kind sieht die freigegebene Beurteilung', public.projekt_meins(pg_temp.k()) #>> '{beurteilung,punkte,ziel}' = '3';

-- 6. Lehrperson probiert selbst, und wieder ausschalten
select pg_temp.als('a1');
select public.projekt_speichern(pg_temp.k(), 'anmeldung', pg_temp.voll(), true);
insert into ergebnis select 'Eigener Test steht im Hub am Schluss', (public.projekt_hub(pg_temp.k()) #>> '{personen,1,test}')::boolean;
select public.projekt_schalten(pg_temp.k(), 'schueler', false);
select pg_temp.als('c1');
insert into ergebnis select 'Ausgeschaltet: Kind sieht nichts mehr', public.projekt_meins(pg_temp.k()) is null;
select pg_temp.scheitert('Tabellen sind zu', 'select * from public.projekt_blaetter', 'permission denied');
select pg_temp.scheitert('Beurteilungen sind zu', 'select * from public.projekt_beurteilungen', 'permission denied');
reset role;
insert into ergebnis select 'Ohne Anmeldung kein Zugriff', not has_function_privilege('anon', 'public.projekt_meins(uuid)', 'execute') and not has_function_privilege('anon', 'public.projekt_hub(uuid)', 'execute')
  and not has_table_privilege('anon', 'public.projekt_blaetter', 'select');
select test, ok from ergebnis where not coalesce(ok, false) union all select 'GEPRUEFT: ' || count(*), bool_and(coalesce(ok, false)) from ergebnis;
rollback;
