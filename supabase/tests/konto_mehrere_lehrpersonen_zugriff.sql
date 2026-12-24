-- Prüft ein Schülerkonto bei mehreren Lehrpersonen. Ändert nichts (alles wird zurückgenommen).
-- Letzte Zeile: GEPRUEFT mit true = alles in Ordnung.
-- a1 = erste Lehrperson (Konto), a2 = Musik-Lehrperson, a3 = unbeteiligt. c1 tritt bei a2 bei, c2 nicht.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
select ('00000000-0000-0000-0000-0000000000' || x)::uuid,'00000000-0000-0000-0000-000000000000','authenticated','authenticated',
  case when x like 'a%' then 'test-' || x || '@beispiel.invalid' else 'testkind' || x || '@schueler.sidequests.invalid' end,
  case when x like 'a%' then jsonb_build_object('rolle','lehrperson','vorname','Anna','nachname','Test' || x) else '{}' end,
  case when x like 'a%' then '{}' else '{"rolle":"schueler"}' end::jsonb, now(), now(), 'x'
from unnest(array['a1','a2','a3','c1','c2']) x;
insert into public.klassen (id, lehrperson_id, name, code, erstellt_am) values
  ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Sek 1a','TESTA1', now() - interval '2 days'),
  ('00000000-0000-0000-0000-00000000aa02','00000000-0000-0000-0000-0000000000a2','Musik','TESTA2', now() - interval '1 day'),
  ('00000000-0000-0000-0000-00000000aa03','00000000-0000-0000-0000-0000000000a2','Chor','TESTA3', now());
select public.hub_intern_schueler_speichern(('00000000-0000-0000-0000-0000000000c' || i)::uuid,'00000000-0000-0000-0000-0000000000a1','Testkind','P','testkind' || chr(96 + i) || '.p','abcde234','{00000000-0000-0000-0000-00000000aa01}') from generate_series(1, 2) i;
insert into public.klassen_kurse (klasse_id, grundkurs) values ('00000000-0000-0000-0000-00000000aa01','mathe'),('00000000-0000-0000-0000-00000000aa01','deutsch'),('00000000-0000-0000-0000-00000000aa02','deutsch') on conflict do nothing;
delete from public.klassen_kurse where klasse_id = '00000000-0000-0000-0000-00000000aa02' and grundkurs is distinct from 'deutsch';
delete from public.klassen_kurse where klasse_id = '00000000-0000-0000-0000-00000000aa03';
insert into public.kurse (id, lehrperson_id, name, farbe) values ('00000000-0000-0000-0000-00000000bb02','00000000-0000-0000-0000-0000000000a2','Instrumente','tuerkis');
insert into public.klassen_kurse (klasse_id, kurs_id) values ('00000000-0000-0000-0000-00000000aa02','00000000-0000-0000-0000-00000000bb02');
insert into public.themen (id, kurs_id, name) values ('00000000-0000-0000-0000-00000000cc02','00000000-0000-0000-0000-00000000bb02','Trommeln');
insert into public.aufgaben (id, thema_id, art, stufe, frage, erklaerung, inhalt) values ('00000000-0000-0000-0000-00000000dd02','00000000-0000-0000-0000-00000000cc02','stimmt',1,'Eine Trommel ist ein Instrument.','Das stimmt.','{"stimmt":true}');
insert into public.themen_stand (schueler_id, fach, thema, sterne) select ('00000000-0000-0000-0000-0000000000' || k)::uuid, f, t, 2 from unnest(array['c1','c2']) k, (values ('mathe','m1'),('deutsch','d1')) x(f, t);
insert into public.runden (schueler_id, fach, thema, richtig, gesamt) select ('00000000-0000-0000-0000-0000000000' || k)::uuid, f, t, 5, 10 from unnest(array['c1','c2']) k, (values ('mathe','m1'),('deutsch','d1')) x(f, t);
create function pg_temp.als(wer text) returns void language sql as $f$ select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000' || wer || '","role":"authenticated"}', true) $f$;
create function pg_temp.geht_nicht(name text, befehl text) returns void language plpgsql as $f$ begin execute befehl; insert into ergebnis values (name, false); exception when others then insert into ergebnis values (name, true); end $f$;
set local role authenticated;

-- Vor dem Beitritt sieht die zweite Lehrperson nichts
select pg_temp.als('a2');
insert into ergebnis select 'Vorher unsichtbar', not exists (select 1 from public.hub_schueler_liste()) and not exists (select 1 from public.schueler) and not exists (select 1 from public.themen_stand);
select pg_temp.geht_nicht('Fremdes Kind nicht direkt in die Klasse nehmen', $$insert into public.klassen_schueler values ('00000000-0000-0000-0000-00000000aa02','00000000-0000-0000-0000-0000000000c1')$$);
select public.hub_anfragen_beantworten('00000000-0000-0000-0000-00000000aa02', '{00000000-0000-0000-0000-0000000000c1}', true);
insert into ergebnis select 'Ohne Anfrage kein Annehmen', not exists (select 1 from public.klassen_schueler);

-- Beitreten
select pg_temp.als('c1');
insert into ergebnis select 'Falscher Code', public.hub_kind_klasse_beitreten('XXXXXX') = 'unbekannt' and public.hub_kind_klasse_beitreten(null) = 'unbekannt';
insert into ergebnis select 'Eigene Klasse', public.hub_kind_klasse_beitreten('TESTA1') = 'dabei';
insert into ergebnis select 'Anfrage gesendet', public.hub_kind_klasse_beitreten(' testa2') = 'gesendet';
insert into ergebnis select 'Zweimal ist egal', public.hub_kind_klasse_beitreten('TESTA2') = 'wartet';
insert into ergebnis select 'Kind sieht seine Klassen', (select array_agg((name, lehrperson, wartet)::text) from public.hub_kind_klassen()) = array['("Sek 1a","A. Testa1",f)','(Musik,"A. Testa2",t)'];
insert into ergebnis select 'Noch keine Kurse der neuen Klasse', public.hub_kind_eigene_kurse() = '[]'::jsonb;
select pg_temp.geht_nicht('Kind nimmt sich nicht selbst an', $$select public.hub_anfragen_beantworten('00000000-0000-0000-0000-00000000aa02', '{00000000-0000-0000-0000-0000000000c1}', true)$$);
select pg_temp.geht_nicht('Lehrperson tritt nicht bei', $$select pg_temp.als('a3'), public.hub_kind_klasse_beitreten('TESTA2')$$);
select pg_temp.als('a3');
insert into ergebnis select 'Unbeteiligte sieht keine Anfrage', not exists (select 1 from public.hub_klassen_anfragen('00000000-0000-0000-0000-00000000aa02'));
select pg_temp.geht_nicht('Unbeteiligte nimmt nicht an', $$select public.hub_anfragen_beantworten('00000000-0000-0000-0000-00000000aa02', '{00000000-0000-0000-0000-0000000000c1}', true)$$);
select pg_temp.als('a2');
insert into ergebnis select 'Lehrperson sieht die Anfrage', (select konto_bei from public.hub_klassen_anfragen('00000000-0000-0000-0000-00000000aa02')) = 'A. Testa1';
select public.hub_anfragen_beantworten('00000000-0000-0000-0000-00000000aa02', '{00000000-0000-0000-0000-0000000000c1,00000000-0000-0000-0000-0000000000c2}', false);
insert into ergebnis select 'Ablehnen', not exists (select 1 from public.klassen_schueler) and not exists (select 1 from public.hub_klassen_anfragen('00000000-0000-0000-0000-00000000aa02'));
select pg_temp.als('c1');
select public.hub_kind_klasse_beitreten('TESTA2');
select pg_temp.als('a2');
select public.hub_anfragen_beantworten('00000000-0000-0000-0000-00000000aa02', '{00000000-0000-0000-0000-0000000000c1,00000000-0000-0000-0000-0000000000c2}', true);
insert into ergebnis select 'Annehmen, nur wer gefragt hat', (select array_agg(schueler_id::text) from public.klassen_schueler) = array['00000000-0000-0000-0000-0000000000c1'];

-- Was das Kind sieht
select pg_temp.als('c1');
insert into ergebnis select 'Kurs der zweiten Lehrperson ist da', public.hub_kind_eigene_kurse() @> '[{"name":"Instrumente"}]'::jsonb and public.hub_meine_grundkurse() @> array['mathe','deutsch'];
insert into ergebnis select 'Rangliste: Klasse wählen', (select count(*) = 2 and min(klasse_name) = 'Sek 1a' from public.hub_kind_rangliste('gesamt'))
  and (select count(*) = 1 and min(klasse_name) = 'Musik' from public.hub_kind_rangliste('gesamt', '00000000-0000-0000-0000-00000000aa02'));
insert into ergebnis select 'Rangliste: keine fremde Klasse', not exists (select 1 from public.hub_kind_rangliste('gesamt', '00000000-0000-0000-0000-00000000aa03'));
select public.hub_aufgabe_statistik('00000000-0000-0000-0000-00000000dd02', false);

-- Was die zweite Lehrperson sieht: nur Deutsch und den eigenen Kurs
select pg_temp.als('a2');
insert into ergebnis select 'Liste', (select (count(*), min(konto_bei), min(startpasswort), min(klassen::text))::text from public.hub_schueler_liste()) = '(1,"A. Testa1",,{00000000-0000-0000-0000-00000000aa02})';
insert into ergebnis select 'Nur eingeschaltete Fächer', (select array_agg(fach) from public.themen_stand) = array['deutsch'] and (select array_agg(fach) from public.hub_kind_runden('00000000-0000-0000-0000-0000000000c1')) = array['deutsch']
  and (select array_agg(fach) from public.hub_kind_runden_voll('00000000-0000-0000-0000-0000000000c1')) = array['deutsch'];
insert into ergebnis select 'Klassenansichten ebenso', (select array_agg(thema) from public.hub_solo_stand('00000000-0000-0000-0000-00000000aa02')) = array['d1'] and (select array_agg(fach) from public.hub_runden_stand_kurs('00000000-0000-0000-0000-00000000aa02')) = array['deutsch']
  and (select runden from public.hub_runden_stand('00000000-0000-0000-0000-00000000aa02')) = 1 and (select array_agg(thema) from public.hub_aktivitaet('00000000-0000-0000-0000-00000000aa02') where art = 'solo') = array['d1']
  and (select array_agg(thema) from public.hub_aktivitaet_zeitraum('00000000-0000-0000-0000-00000000aa02', now() - interval '1 day', now() + interval '1 day')) = array['d1'];
insert into ergebnis select 'Statistik zur eigenen Aufgabe', (select falsch from public.aufgaben_statistik) = 1;
insert into ergebnis select 'Coins geben', public.hub_coins_geben('00000000-0000-0000-0000-0000000000c1', 10) >= 10;
insert into ergebnis select 'Coins sehen', (select count(*) = 1 from public.hub_coins_liste()) and (select bool_and(grund = 'lehrperson') from public.coins_buchungen);
insert into public.klassen_schueler values ('00000000-0000-0000-0000-00000000aa03','00000000-0000-0000-0000-0000000000c1');
insert into ergebnis select 'In eine zweite eigene Klasse nehmen', (select count(*) = 2 from public.klassen_schueler);
select pg_temp.geht_nicht('Nicht umbenennen', $$select public.hub_schueler_umbenennen('00000000-0000-0000-0000-0000000000c1','Neu','N')$$);
select pg_temp.geht_nicht('Nicht als Schüler ansehen', $$select public.hub_ansicht('00000000-0000-0000-0000-0000000000c1')$$);
select pg_temp.geht_nicht('Keine Ausnahme setzen', $$insert into public.kind_ausnahmen (schueler_id, lernen) values ('00000000-0000-0000-0000-0000000000c1','gesperrt')$$);
select pg_temp.geht_nicht('Anderes Kind bleibt fremd', $$select * from public.hub_kind_runden('00000000-0000-0000-0000-0000000000c2')$$);

-- Die erste Lehrperson sieht weiter alles, aber nichts aus der fremden Klasse
select pg_temp.als('a1');
insert into ergebnis select 'Erste Lehrperson: alles', (select count(*) = 4 from public.themen_stand) and (select bool_and(konto_bei is null and startpasswort is not null and klassen = '{00000000-0000-0000-0000-00000000aa01}') and count(*) = 2 from public.hub_schueler_liste())
  and (select count(*) = 4 from public.hub_solo_stand('00000000-0000-0000-0000-00000000aa01'));
insert into ergebnis select 'Ansicht ohne fremde Kurse', public.hub_ansicht('00000000-0000-0000-0000-0000000000c1') -> 'eigene' = '[]'::jsonb and jsonb_array_length(public.hub_ansicht('00000000-0000-0000-0000-0000000000c1') -> 'rang_gesamt') = 2;

-- Sperren
insert into ergebnis select 'Keine Sperre anderswo', not exists (select 1 from public.hub_sperren_anderswo('00000000-0000-0000-0000-00000000aa01'));
select pg_temp.als('a2');
update public.klassen set sidequests_gesperrt = true where id = '00000000-0000-0000-0000-00000000aa02';
insert into ergebnis select 'Eigene Sperre ist kein Hinweis', not exists (select 1 from public.hub_sperren_anderswo('00000000-0000-0000-0000-00000000aa02'));
select pg_temp.als('a1');
insert into ergebnis select 'Hinweis bei der anderen Lehrperson', (select (schueler_id, bereich, lehrperson)::text from public.hub_sperren_anderswo('00000000-0000-0000-0000-00000000aa01')) = '(00000000-0000-0000-0000-0000000000c1,sidequests,"A. Testa2")';
select pg_temp.als('a3');
insert into ergebnis select 'Unbeteiligte sieht nichts', not exists (select 1 from public.hub_sperren_anderswo('00000000-0000-0000-0000-00000000aa01')) and not exists (select 1 from public.schueler);
select pg_temp.geht_nicht('Unbeteiligte trägt niemanden aus', $$select public.hub_schueler_austragen('00000000-0000-0000-0000-0000000000c1')$$);

-- Löschen
reset role;
select pg_temp.geht_nicht('Gemeinsames Konto lässt sich nicht löschen', $$delete from auth.users where id = '00000000-0000-0000-0000-0000000000c1'$$);
set local role authenticated;
select pg_temp.als('a2');
insert into ergebnis select 'Zweite Lehrperson trägt aus', public.hub_schueler_austragen('00000000-0000-0000-0000-0000000000c1');
insert into ergebnis select 'Danach sieht sie nichts mehr', not exists (select 1 from public.hub_schueler_liste()) and not exists (select 1 from public.themen_stand);
reset role;
insert into ergebnis select 'Konto bleibt bei der ersten', (select lehrperson_id = '00000000-0000-0000-0000-0000000000a1' from public.schueler where id = '00000000-0000-0000-0000-0000000000c1')
  and (select array_agg(klasse_id::text) = array['00000000-0000-0000-0000-00000000aa01'] from public.klassen_schueler where schueler_id = '00000000-0000-0000-0000-0000000000c1');
insert into public.klassen_schueler values ('00000000-0000-0000-0000-00000000aa02','00000000-0000-0000-0000-0000000000c1');
set local role authenticated;
select pg_temp.als('a1');
insert into ergebnis select 'Nur bei mir: das Server-Programm löscht', not public.hub_schueler_austragen('00000000-0000-0000-0000-0000000000c2');
insert into ergebnis select 'Erste Lehrperson trägt aus', public.hub_schueler_austragen('00000000-0000-0000-0000-0000000000c1');
insert into ergebnis select 'Danach nur noch das andere Kind', (select count(*) = 1 from public.hub_schueler_liste());
select pg_temp.als('a2');
insert into ergebnis select 'Konto ging an die zweite', (select bool_and(konto_bei is null) and count(*) = 1 from public.hub_schueler_liste()) and (select count(*) = 2 from public.themen_stand);
reset role;
delete from auth.users where id = '00000000-0000-0000-0000-0000000000c2';
insert into ergebnis select 'Einzelnes Konto lässt sich löschen', not exists (select 1 from public.schueler where id = '00000000-0000-0000-0000-0000000000c2');

-- Lehrperson löscht ihr eigenes Konto: gemeinsame Kinder bleiben
insert into public.klassen_schueler values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000c1');
delete from auth.users where id = '00000000-0000-0000-0000-0000000000a2';
insert into ergebnis select 'Kind bleibt, wenn die Lehrperson geht', (select lehrperson_id = '00000000-0000-0000-0000-0000000000a1' from public.schueler where id = '00000000-0000-0000-0000-0000000000c1');

insert into ergebnis select 'Rechte', not has_table_privilege('authenticated', 'public.klassen_anfragen', 'select') and not has_function_privilege('anon', 'public.hub_kind_klasse_beitreten(text)', 'execute')
  and not has_function_privilege('anon', 'public.hub_schueler_liste(uuid)', 'execute') and not has_function_privilege('authenticated', 'public.hub_intern_sicht(uuid)', 'execute')
  and not has_function_privilege('authenticated', 'public.aktivitaet_von(uuid)', 'execute') and not has_function_privilege('authenticated', 'public.hub_intern_konto_uebergeben(uuid, uuid)', 'execute')
  and not has_function_privilege('anon', 'public.hub_kind_rangliste(text, uuid)', 'execute') and not has_function_privilege('anon', 'public.hub_mein_kind(uuid)', 'execute');
select test, ok from ergebnis where not coalesce(ok, false) union all select 'GEPRUEFT: ' || count(*), bool_and(coalesce(ok, false)) from ergebnis;
rollback;
