-- Prüft die Hinweise auf der Klassenkarte. Ändert nichts (alles wird zurückgenommen).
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

insert into ergebnis select 'Neue Klasse: kein Hinweis', not exists (select 1 from public.hub_klassen_hinweise());

update public.schueler set erstellt_am = now() - interval '40 days' where id::text like '%0000000000c_';
delete from public.kind_tage where schueler_id::text like '%0000000000c_';
insert into public.runden (schueler_id, fach, thema, richtig, gesamt, erstellt_am) values
  ('00000000-0000-0000-0000-0000000000c1','mathe','m1',5,10,now()),
  ('00000000-0000-0000-0000-0000000000c2','mathe','m1',5,10,now() - interval '6 days'),
  ('00000000-0000-0000-0000-0000000000c3','mathe','m1',5,10,now() - interval '7 days');
insert into ergebnis select 'Pause: ab 7 Tagen, 2 von 4', (select anzahl = 2 and von = 4 and kinder @> '{00000000-0000-0000-0000-0000000000c3,00000000-0000-0000-0000-0000000000c4}' from public.hub_klassen_hinweise() where art = 'pause');
insert into public.ferien (lehrperson_id, name, von, bis) select '00000000-0000-0000-0000-0000000000a1','F', d - 3, d - 2 from (select (now() at time zone 'Europe/Zurich')::date d) x;
insert into ergebnis select 'Ferientage zählen nicht', (select anzahl = 1 from public.hub_klassen_hinweise() where art = 'pause');
update public.ferien set bis = bis + 5 where lehrperson_id = '00000000-0000-0000-0000-0000000000a1';
insert into ergebnis select 'In den Ferien kein Hinweis', not exists (select 1 from public.hub_klassen_hinweise() where art = 'pause');

insert into public.lektion_ereignisse (schueler_id, lektion, niveau, art, richtig, gesamt, zeit) values
  ('00000000-0000-0000-0000-0000000000c1','l1','leicht','kontrolle',3,6,now() - interval '2 hours'),
  ('00000000-0000-0000-0000-0000000000c1','l1','leicht','kontrolle',4,6,now() - interval '1 hour'),
  ('00000000-0000-0000-0000-0000000000c2','l2','leicht','kontrolle',4,6,now() - interval '3 hours'),
  ('00000000-0000-0000-0000-0000000000c3','l2','leicht','kontrolle',4,6,now() - interval '20 days'),
  ('00000000-0000-0000-0000-0000000000c3','l2','leicht','checkin',4,6,now());
insert into ergebnis select 'Kontrollen: Wiederholung zählt einmal, Altes nicht', (select anzahl = 2 and ziel = 'l1' from public.hub_klassen_hinweise() where art = 'kontrolle');

insert into public.aufgaben_protokoll (schueler_id, art, fach, thema, vorlage, aufgabe, versuche, ergebnis)
select ('00000000-0000-0000-0000-0000000000c' || i)::uuid,'solo','mathe','m1',v,'{}','[]',e
from (values (1,'v1','falsch'),(1,'v1','falsch'),(2,'v1','falsch'),(3,'v1','spaeter')) x(i, v, e);
insert into ergebnis select 'Fehler: 2 Kinder sind zu wenig', not exists (select 1 from public.hub_klassen_hinweise() where art = 'fehler');
insert into public.aufgaben_protokoll (schueler_id, art, fach, thema, vorlage, aufgabe, versuche, ergebnis) values ('00000000-0000-0000-0000-0000000000c4','solo','mathe','m1','v1','{}','[]','falsch');
insert into ergebnis select 'Fehler: 3 Kinder reichen', (select anzahl = 3 and ziel = 'v1' from public.hub_klassen_hinweise() where art = 'fehler');

set local role authenticated;
select public.hub_hinweis_gesehen('00000000-0000-0000-0000-00000000aa01','kontrolle');
insert into ergebnis select 'Angeschaut: Kontrollen weg, Fehler bleibt', (select array_agg(art) = '{fehler}' from public.hub_klassen_hinweise());
select public.hub_hinweis_gesehen('00000000-0000-0000-0000-00000000aa01','fehler');
insert into ergebnis select 'Alles angeschaut: kein Hinweis', not exists (select 1 from public.hub_klassen_hinweise());
do $$ begin perform 1 from public.klassen_gesehen; insert into ergebnis values ('Tabelle direkt gesperrt', false);
 exception when insufficient_privilege then insert into ergebnis values ('Tabelle direkt gesperrt', true); end $$;
reset role;
delete from public.klassen_gesehen where klasse_id = '00000000-0000-0000-0000-00000000aa01';
select pg_temp.als('a2');
set local role authenticated;
insert into ergebnis select 'Andere Lehrperson sieht nichts', not exists (select 1 from public.hub_klassen_hinweise());
do $$ begin perform public.hub_hinweis_gesehen('00000000-0000-0000-0000-00000000aa01','kontrolle'); insert into ergebnis values ('Andere Lehrperson ändert nichts', false);
 exception when others then insert into ergebnis values ('Andere Lehrperson ändert nichts', sqlerrm = 'keine_berechtigung'); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind sieht nichts', not exists (select 1 from public.hub_klassen_hinweise());
reset role;
insert into ergebnis select 'Ohne Anmeldung gesperrt', not has_function_privilege('anon','public.hub_klassen_hinweise()','execute');
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
