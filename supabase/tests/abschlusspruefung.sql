-- Prüft die Abschlussprüfung. In einer leeren lokalen Testdatenbank mit psql aus dem Projektordner ausführen. Ändert nichts (rollback).
begin;
create role anon;
create role authenticated;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.account', true), '')::uuid$$;
grant usage on schema auth to authenticated;
create table public.klassen(id uuid primary key, lehrperson_id uuid, name text);
create table public.schueler(id uuid primary key, vorname text, initial text);
create table public.klassen_schueler(klasse_id uuid, schueler_id uuid, primary key(klasse_id,schueler_id));
create function public.hub_intern_ich_kind() returns uuid language plpgsql stable security definer set search_path = '' as $$
begin if not exists (select 1 from public.schueler s where s.id = auth.uid()) then raise exception 'kein_kind'; end if; return auth.uid(); end $$;
insert into public.klassen values (md5('a')::uuid, md5('leitung')::uuid,'1a'), (md5('b')::uuid, md5('fremd')::uuid,'1b');
insert into public.schueler values (md5('1')::uuid,'Anna','P'), (md5('2')::uuid,'Ben','K'), (md5('3')::uuid,'Cleo','M');
insert into public.klassen_schueler values (md5('a')::uuid,md5('1')::uuid), (md5('a')::uuid,md5('2')::uuid), (md5('b')::uuid,md5('3')::uuid);
\i supabase/migrations/20270225_abschlusspruefung.sql
create function public.als(wer text) returns void language sql as $$select set_config('app.account', md5(wer), true)$$;
/* Führt einen Befehl aus, der abgewiesen werden muss */
create function public.muss_scheitern(befehl text, meldung text) returns void language plpgsql as $$
begin
  execute befehl;
  raise exception 'NICHT ABGEWIESEN: %', befehl;
exception when others then
  if sqlerrm not like '%' || meldung || '%' then raise exception 'Falsche Meldung bei %: %', befehl, sqlerrm; end if;
end $$;
set local role authenticated;
do $$
declare
  p uuid; b jsonb; r record; blaetter jsonb;
begin
  blaetter := jsonb_build_array(
    jsonb_build_object('schueler_id', md5('1')::uuid, 'niveau', 'leicht', 'fragen', '[{"titel":"X"}]'::jsonb, 'loesungen', '[[{"richtig":"GEHEIM"}]]'::jsonb),
    jsonb_build_object('schueler_id', md5('2')::uuid, 'niveau', 'schwer', 'fragen', '[{"titel":"Y"}]'::jsonb, 'loesungen', '[[{"richtig":"GEHEIM"}]]'::jsonb));

  -- Starten: nur die eigene Klasse, nur eigene Kinder, nicht als Kind
  perform als('fremd');
  perform muss_scheitern(format('select public.hub_pruefung_starten(%L,''m6-1'',''T'',45,true,%L)', md5('a')::uuid, blaetter), 'klasse_unbekannt');
  perform als('1');
  perform muss_scheitern(format('select public.hub_pruefung_starten(%L,''m6-1'',''T'',45,true,%L)', md5('a')::uuid, blaetter), 'klasse_unbekannt');
  perform als('leitung');
  perform muss_scheitern(format('select public.hub_pruefung_starten(%L,''m6-1'',''T'',45,true,%L)', md5('a')::uuid, jsonb_build_array(jsonb_set(blaetter -> 0, '{schueler_id}', to_jsonb(md5('3')::uuid)))), 'kind_unbekannt');
  p := public.hub_pruefung_starten(md5('a')::uuid, 'm6-1', 'Terme', 45, true, blaetter);

  -- Tabellen sind direkt nie lesbar
  perform muss_scheitern('select * from public.pruefungen', 'permission denied');
  perform als('1');
  perform muss_scheitern('select * from public.pruefung_blaetter', 'permission denied');

  -- Kind vor dem Beginn: sieht die Prüfung, aber keine Fragen
  assert (select stand = 'neu' from public.pruefung_meine());
  b := public.pruefung_blatt(p);
  assert b ->> 'stand' = 'neu' and b ->> 'anzahl' = '1' and not b ? 'fragen' and b::text not like '%GEHEIM%';
  assert not public.pruefung_sichern(p, '{"0-0":"5"}', 0, 0, false), 'Schreiben vor dem Beginn';

  -- Am Schreiben: Fragen ja, Lösungen nein
  perform public.pruefung_beginnen(p);
  b := public.pruefung_blatt(p);
  assert b ->> 'stand' = 'offen' and b -> 'fragen' -> 0 ->> 'titel' = 'X' and not b ? 'loesungen' and not b ? 'punkte' and b::text not like '%GEHEIM%';
  assert (b ->> 'rest_sekunden')::int between 2690 and 2700;
  assert public.pruefung_sichern(p, '{"0-0":"5"}', 2, 30, false);
  assert public.pruefung_sichern(p, '{"0-0":"6"}', 1, 10, false);
  assert public.pruefung_blatt(p) -> 'antworten' ->> '0-0' = '6';
  perform muss_scheitern(format('select public.pruefung_sichern(%L, ''[]'', 0, 0, false)', p), 'antworten_falsch');

  -- Kinder erreichen die Funktionen der Lehrperson nicht
  perform muss_scheitern(format('select * from public.hub_pruefung_blaetter(%L)', p), 'pruefung_unbekannt');
  perform muss_scheitern(format('select public.hub_pruefung_aktion(%L, ''zurueck'')', p), 'pruefung_unbekannt');
  perform muss_scheitern(format('select public.hub_pruefung_korrigieren(%L, %L, ''{}'', ''{}'')', p, md5('1')::uuid), 'pruefung_unbekannt');
  perform muss_scheitern('select * from public.hub_intern_pruefung_meine(gen_random_uuid())', 'permission denied');

  -- Ein Kind einer anderen Klasse und eine fremde Lehrperson sehen nichts
  perform als('3');
  assert public.pruefung_blatt(p) is null and not exists (select 1 from public.pruefung_meine());
  assert not public.pruefung_sichern(p, '{"0-0":"9"}', 0, 0, true);
  perform als('fremd');
  perform muss_scheitern(format('select * from public.hub_pruefung_blaetter(%L)', p), 'pruefung_unbekannt');
  perform muss_scheitern(format('select public.hub_pruefung_aktion(%L, ''loeschen'')', p), 'pruefung_unbekannt');
  perform muss_scheitern(format('select * from public.hub_pruefungen(%L)', md5('a')::uuid), 'klasse_unbekannt');

  -- Lehrperson schaut zu: Zahl der Wechsel ist die höchste gemeldete
  perform als('leitung');
  select * into r from public.hub_pruefung_blaetter(p) where vorname = 'Anna';
  assert r.weg_anzahl = 2 and r.weg_sekunden = 30 and r.antworten ->> '0-0' = '6' and r.abgegeben is null;
  perform public.hub_pruefung_aktion(p, 'mehrzeit');
  perform muss_scheitern(format('select public.hub_pruefung_aktion(%L, ''zurueck'')', p), 'pruefung_laeuft');

  -- Abgeben: danach ist Schluss, bis die Lehrperson wieder öffnet
  perform als('1');
  assert (public.pruefung_blatt(p) ->> 'rest_sekunden')::int between 2985 and 3000;
  assert public.pruefung_sichern(p, '{"0-0":"7"}', 2, 30, true);
  assert not public.pruefung_sichern(p, '{"0-0":"8"}', 2, 30, false), 'Schreiben nach dem Abgeben';
  b := public.pruefung_blatt(p);
  assert b ->> 'stand' = 'abgegeben' and not b ? 'fragen' and b::text not like '%GEHEIM%';
  perform als('leitung');
  assert (select abgegeben = 1 and kinder = 2 from public.hub_pruefungen(md5('a')::uuid));
  perform public.hub_pruefung_oeffnen(p, md5('1')::uuid);
  perform als('1');
  assert public.pruefung_blatt(p) ->> 'stand' = 'offen' and public.pruefung_sichern(p, '{"0-0":"8"}', 2, 30, false);

  -- Beenden sperrt alle
  perform als('leitung');
  perform public.hub_pruefung_aktion(p, 'beenden');
  perform public.hub_pruefung_korrigieren(p, md5('1')::uuid, '{"0-0":1.5}', '{"0-0":"Gut!"}');
  perform als('1');
  assert not public.pruefung_sichern(p, '{"0-0":"9"}', 2, 30, false), 'Schreiben nach dem Ende';
  b := public.pruefung_blatt(p);
  assert b ->> 'stand' = 'abgegeben' and not b ? 'punkte' and not b ? 'kommentare';
  assert not exists (select 1 from public.pruefung_meine());
  perform als('2');
  perform public.pruefung_beginnen(p);
  assert public.pruefung_blatt(p) ->> 'stand' = 'abgegeben', 'Beginnen nach dem Ende';

  -- Zurückgeben: jetzt sieht das Kind alles von sich
  perform als('leitung');
  perform public.hub_pruefung_aktion(p, 'zurueck');
  perform als('1');
  b := public.pruefung_blatt(p);
  assert b ->> 'stand' = 'zurueck' and b -> 'punkte' ->> '0-0' = '1.5' and b -> 'kommentare' ->> '0-0' = 'Gut!' and b -> 'antworten' ->> '0-0' = '8' and b::text like '%GEHEIM%';
  assert (select stand = 'zurueck' from public.pruefung_meine());
  -- Wer nicht dabei war, sieht auch danach keine Fragen
  perform als('2');
  assert not public.pruefung_blatt(p) ? 'fragen' and not exists (select 1 from public.pruefung_meine());
  perform als('leitung');
  perform public.hub_pruefung_aktion(p, 'verstecken');
  perform als('1');
  assert not public.pruefung_blatt(p) ? 'punkte';
  perform set_config('p.id', p::text, true);
end $$;

-- Zeit abgelaufen, Tab-Hinweis aus, Selbstlöschung
reset role;
update public.pruefungen set beendet = null, tab_hinweis = false;
update public.pruefung_blaetter set angefangen = now(), abgegeben = null, ende = now() - interval '1 minute', weg_anzahl = 0, weg_sekunden = 0;
set local role authenticated;
do $$
declare p uuid := current_setting('p.id')::uuid;
begin
  perform als('1');
  assert not public.pruefung_sichern(p, '{"0-0":"1"}', 5, 50, false), 'Schreiben nach Ablauf';
  assert public.pruefung_blatt(p) ->> 'stand' = 'abgegeben';
end $$;
reset role;
update public.pruefung_blaetter set ende = now() + interval '1 minute';
set local role authenticated;
do $$
declare p uuid := current_setting('p.id')::uuid;
begin
  perform als('1');
  assert public.pruefung_sichern(p, '{"0-0":"1"}', 5, 50, false);
  perform als('leitung');
  assert (select bool_and(weg_anzahl = 0 and weg_sekunden = 0) from public.hub_pruefung_blaetter(p)), 'Tab-Hinweis ist aus, es darf nichts gespeichert werden';
end $$;
reset role;
update public.pruefungen set loeschen_ab = now() - interval '1 second';
set local role authenticated;
do $$ begin perform als('2'); perform public.pruefung_meine(); end $$;
reset role;
do $$ begin assert (select count(*) from public.pruefungen) = 0 and (select count(*) from public.pruefung_blaetter) = 0, 'Selbstlöschung'; end $$;
select 'GEPRUEFT' as abschlusspruefung, true as ok;
rollback;
