-- Prüft die Aufträge in «Aktuelles». Ändert nichts (alles wird zurückgenommen).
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

create temp view heute as select (now() at time zone 'Europe/Zurich')::date as tag;
grant select on heute to authenticated;
set local role authenticated;
insert into public.klassen_aktuelles (klasse_id, art, text, datum, auftrag, empfaenger) select '00000000-0000-0000-0000-00000000aa01','auftrag',t,tag + n,a::jsonb,e::uuid[] from heute, (values
  ('Brüche, Level 2', 1, '{"bereich":"sidequests","fach":"mathe","thema":"m4","name":"Brüche","stufe":2}', null),
  ('Muster', 5, '{"bereich":"lernen","lektion":"l1","name":"Muster"}', null),
  ('Zu spät', -3, '{"bereich":"sidequests","fach":"mathe","thema":"m1","name":"Plus","stufe":1}', '{00000000-0000-0000-0000-0000000000c1}')) x(t, n, a, e);
do $$ begin insert into public.klassen_aktuelles (klasse_id, art, text, datum, auftrag) values ('00000000-0000-0000-0000-00000000aa01','auftrag','x',current_date,'{"bereich":"beides","name":"x"}'); insert into ergebnis values ('Unbekannter Bereich abgewiesen', false);
 exception when check_violation then insert into ergebnis values ('Unbekannter Bereich abgewiesen', true); end $$;
do $$ begin insert into public.klassen_aktuelles (klasse_id, art, text, datum, auftrag) values ('00000000-0000-0000-0000-00000000aa01','auftrag','x',current_date,'{"bereich":"sidequests","fach":"mathe","thema":"m4","name":"x","stufe":8}'); insert into ergebnis values ('Level 8 abgewiesen', false);
 exception when check_violation then insert into ergebnis values ('Level 8 abgewiesen', true); end $$;
do $$ begin insert into public.klassen_aktuelles (klasse_id, art, text, datum) values ('00000000-0000-0000-0000-00000000aa01','auftrag','x',current_date); insert into ergebnis values ('Auftrag ohne Angaben abgewiesen', false);
 exception when check_violation then insert into ergebnis values ('Auftrag ohne Angaben abgewiesen', true); end $$;
insert into ergebnis select 'Noch niemand fertig', not exists (select 1 from public.hub_auftraege_stand('00000000-0000-0000-0000-00000000aa01'));
insert into ergebnis select 'Hinweis: morgen fällig, 4 offen', (select anzahl = 4 and titel = 'Brüche, Level 2' and datum = tag + 1 from public.hub_klassen_hinweise(), heute where art = 'auftrag');
insert into ergebnis select 'Ansicht der Lehrperson', (select count(*) = 3 from public.hub_ansicht_auftraege('00000000-0000-0000-0000-0000000000c1'));
reset role;
insert into public.themen_stand (schueler_id, fach, thema, sterne) values ('00000000-0000-0000-0000-0000000000c1','mathe','m4',2), ('00000000-0000-0000-0000-0000000000c2','mathe','m4',1);
insert into public.lektion_ereignisse (schueler_id, lektion, niveau, art, richtig, gesamt) values ('00000000-0000-0000-0000-0000000000c1','l1','leicht','checkin',1,2), ('00000000-0000-0000-0000-0000000000c2','l1','leicht','kontrolle',1,6);
set local role authenticated;
insert into ergebnis select 'Fertig: Stern für Level 2 und Lernkontrolle', (select array_agg(text || right(schueler_id::text, 2) order by text) = '{"Brüche, Level 2c1",Musterc2}' from public.hub_auftraege_stand('00000000-0000-0000-0000-00000000aa01') s join public.klassen_aktuelles a on a.id = s.eintrag_id);
insert into ergebnis select 'Hinweis zählt nur offene', (select anzahl = 3 from public.hub_klassen_hinweise() where art = 'auftrag');
select pg_temp.als('c1');
insert into ergebnis select 'Kind: Fertiges weg, zu Spätes bleibt', (select array_agg(auftrag ->> 'name' order by datum) = '{Plus,Muster}' from public.hub_kind_auftraege());
insert into ergebnis select 'Aufträge stehen nicht bei den Nachrichten', not exists (select 1 from public.hub_kind_beitraege());
insert into ergebnis select 'Kind sieht keinen Stand der Klasse', not exists (select 1 from public.hub_auftraege_stand('00000000-0000-0000-0000-00000000aa01'));
select pg_temp.als('c3');
insert into ergebnis select 'Nur Empfänger sehen den Auftrag', (select count(*) = 2 from public.hub_kind_auftraege());
select pg_temp.als('a2');
insert into ergebnis select 'Andere Lehrperson sieht nichts', not exists (select 1 from public.hub_auftraege_stand('00000000-0000-0000-0000-00000000aa01')) and not exists (select 1 from public.hub_ansicht_auftraege('00000000-0000-0000-0000-0000000000c1')) and not exists (select 1 from public.hub_klassen_hinweise());
select pg_temp.als('a1');
update public.klassen_aktuelles set sichtbar_bis = tag - 1 from heute where klasse_id = '00000000-0000-0000-0000-00000000aa01';
insert into ergebnis select 'Im Archiv: kein Hinweis', not exists (select 1 from public.hub_klassen_hinweise() where art = 'auftrag');
select pg_temp.als('c1');
insert into ergebnis select 'Im Archiv: beim Kind weg', not exists (select 1 from public.hub_kind_auftraege());
reset role;
insert into ergebnis select 'Ohne Anmeldung gesperrt', not has_function_privilege('anon','public.hub_kind_auftraege()','execute') and not has_function_privilege('authenticated','public.hub_intern_auftraege(uuid)','execute');
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
