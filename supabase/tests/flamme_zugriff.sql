-- Prüft die Flamme mit Wochenziel: Zählen, Wachsen, Zurückfallen, Ferien und Zugriff.
-- Ändert nichts (alles wird zurückgenommen). Jede Zeile im Ergebnis soll in der Spalte «ok» true zeigen.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated, anon;

-- Anna (Lehrperson) mit Kind 1 und Kind 3 in Klasse 5b, Beat (Lehrperson) mit Kind 2
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000b2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Beat","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind2@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c3','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind3@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values
  ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b'),
  ('00000000-0000-0000-0000-00000000bb01','00000000-0000-0000-0000-0000000000b2','Test 6a');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000b2','Testzwei','K','testzwei.k','abcde234','{00000000-0000-0000-0000-00000000bb01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c3','00000000-0000-0000-0000-0000000000a1','Testdrei','M','testdrei.m','abcde234','{00000000-0000-0000-0000-00000000aa01}');


-- p_tage geschaffte Tage in der Woche ab p_montag (Kind 1)
create function pg_temp.woche(p_montag date, p_tage int, p_richtig int default 10) returns void language sql as $$
  insert into public.kind_tage (schueler_id, tag, richtig)
  select '00000000-0000-0000-0000-0000000000c1', p_montag + i, p_richtig from generate_series(0, p_tage - 1) i
  on conflict (schueler_id, tag) do update set richtig = excluded.richtig $$;
create function pg_temp.wochen(p_heute date) returns int language sql as $$
  select (public.hub_intern_flamme('00000000-0000-0000-0000-0000000000c1', p_heute) ->> 'wochen')::int $$;

insert into ergebnis select 'ohne Aufgaben keine Flamme', pg_temp.wochen('2026-03-04') = 0;
select pg_temp.woche('2026-03-02', 2);
insert into ergebnis select '2 Tage genügen nicht', pg_temp.wochen('2026-03-04') = 0;
select pg_temp.woche('2026-03-02', 3, 9);
insert into ergebnis select '9 Aufgaben genügen nicht', pg_temp.wochen('2026-03-04') = 0;
select pg_temp.woche('2026-03-02', 3);
insert into ergebnis select '3 Tage: sofort 1 Woche', pg_temp.wochen('2026-03-04') = 1;
insert into ergebnis select 'laufende Woche schadet nicht', pg_temp.wochen('2026-03-15') = 1;
insert into ergebnis select 'kleine Flamme geht nach verpasster Woche aus', pg_temp.wochen('2026-03-16') = 0;
select pg_temp.woche(('2026-03-02'::date + 7 * i), 3) from generate_series(0, 9) i;
insert into ergebnis select '10 Wochen', pg_temp.wochen('2026-05-10') = 10;
insert into ergebnis select 'verpasst: violett wird blau', pg_temp.wochen('2026-05-18') = 6;
insert into ergebnis select 'zweimal verpasst: gross', pg_temp.wochen('2026-05-25') = 3;
insert into public.ferien (lehrperson_id, name, von, bis) values ('00000000-0000-0000-0000-0000000000b2', 'Fremde', '2026-05-11', '2026-05-15');
insert into ergebnis select 'Ferien einer anderen Lehrperson zählen nicht', pg_temp.wochen('2026-05-18') = 6;
insert into public.ferien (lehrperson_id, name, von, bis) values ('00000000-0000-0000-0000-0000000000a1', 'Kurz', '2026-05-14', '2026-05-15');
insert into ergebnis select '2 freie Tage sind keine Ferienwoche', pg_temp.wochen('2026-05-18') = 6;
insert into public.ferien (lehrperson_id, name, von, bis) values ('00000000-0000-0000-0000-0000000000a1', 'Ferien', '2026-05-09', '2026-05-24');
insert into ergebnis select 'in den Ferien bleibt die Flamme', pg_temp.wochen('2026-05-25') = 10;
insert into ergebnis select 'Pause wird gemeldet', (public.hub_intern_flamme('00000000-0000-0000-0000-0000000000c1', '2026-05-12') ->> 'pause')::boolean;
select pg_temp.woche('2026-05-11', 3);
insert into ergebnis select 'Üben in den Ferien zählt trotzdem', pg_temp.wochen('2026-05-25') = 11;
delete from public.kind_tage;

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'gelöste Aufgabe zählt', (select sum(x::int) from jsonb_array_elements_text(public.hub_aufgabe_fertig(true, true, false, 'm1', false) -> 'flamme' -> 'tage') x) = 1;
insert into ergebnis select 'zu schnell zählt nicht', (select sum(x::int) from jsonb_array_elements_text(public.hub_aufgabe_fertig(true, true, false, 'm1', false) -> 'flamme' -> 'tage') x) = 1;
insert into ergebnis select 'Spielstand liefert die Flamme', (flamme ->> 'wochen')::int = 0 and jsonb_array_length(flamme -> 'tage') = 7 from public.hub_kind_spielstand();
insert into ergebnis select 'Rangliste liefert Wochen', bool_and(serie = 0) and count(*) = 2 from public.hub_kind_rangliste('gesamt');
insert into ergebnis select 'Kind sieht keine Ferien', count(*) = 0 from public.ferien;
do $$ begin insert into public.kind_tage (schueler_id, tag, richtig) values ('00000000-0000-0000-0000-0000000000c1', '2026-01-01', 50); insert into ergebnis values ('Kind kann sich keine Tage schreiben', false);
  exception when insufficient_privilege then insert into ergebnis values ('Kind kann sich keine Tage schreiben', true); end $$;
do $$ begin insert into public.ferien (name, von, bis) values ('Immer', '2026-01-01', '2026-02-01'); insert into ergebnis values ('Kind kann keine Ferien eintragen', false);
  exception when others then insert into ergebnis values ('Kind kann keine Ferien eintragen', true); end $$;
do $$ begin perform public.hub_intern_flamme('00000000-0000-0000-0000-0000000000c3'); insert into ergebnis values ('interne Funktion gesperrt', false);
  exception when insufficient_privilege then insert into ergebnis values ('interne Funktion gesperrt', true); end $$;

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into public.ferien (name, von, bis) values ('Sportferien', '2027-02-08', '2027-02-14');
insert into ergebnis select 'Lehrperson sieht nur eigene Ferien', count(*) = 3 from public.ferien;
insert into ergebnis select 'Lehrer-Rangliste liefert Wochen', bool_and(serie = 0) from public.hub_lehrer_rangliste('00000000-0000-0000-0000-00000000aa01', 'gesamt');
insert into ergebnis select 'Ansicht der Lehrperson enthält die Flamme', public.hub_ansicht('00000000-0000-0000-0000-0000000000c1') -> 'spielstand' -> 'flamme' ? 'wochen';
delete from public.ferien where name = 'Fremde';
reset role;
insert into ergebnis select 'fremde Ferien nicht löschbar', count(*) = 1 from public.ferien where name = 'Fremde';

select * from ergebnis;
rollback;
