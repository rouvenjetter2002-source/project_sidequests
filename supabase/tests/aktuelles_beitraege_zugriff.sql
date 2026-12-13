-- Prüft «Aktuelles»: Empfänger, geplanter Zeitraum, Prüfungsthemen, Bestätigen und Umfrage. Ändert nichts (rollback).
begin;
create temp table pruef(name text, ok boolean) on commit drop;
grant all on pruef to authenticated;
select set_config('p.kind', s.id::text, true), set_config('p.lp', s.lehrperson_id::text, true), set_config('p.kl', ks.klasse_id::text, true)
  from public.schueler s join public.klassen_schueler ks on ks.schueler_id = s.id limit 1;
set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', current_setting('p.lp'), 'role', 'authenticated')::text, true);
insert into public.klassen_aktuelles (klasse_id, art, text, datum, themen) values (current_setting('p.kl')::uuid, 'pruefung', 'P-Pruefung', current_date + 5, '[{"fach":"mathe","thema":"p-thema","name":"Brüche"}]');
insert into public.klassen_aktuelles (klasse_id, art, text, optionen) values (current_setting('p.kl')::uuid, 'umfrage', 'P-Umfrage', array['Ja', 'Nein']);
insert into public.klassen_aktuelles (klasse_id, art, text, sichtbar_ab) values (current_setting('p.kl')::uuid, 'mitteilung', 'P-Geplant', current_date + 3);
insert into public.klassen_aktuelles (klasse_id, art, text, empfaenger) values (current_setting('p.kl')::uuid, 'mitteilung', 'P-Andere', array[gen_random_uuid()]);
insert into public.klassen_aktuelles (klasse_id, art, text, bestaetigen) values (current_setting('p.kl')::uuid, 'mitteilung', 'P-Bestaetigen', true);
select set_config('request.jwt.claims', json_build_object('sub', current_setting('p.kind'), 'role', 'authenticated')::text, true);
insert into pruef select 'Prüfung mit Stand pro Thema', exists(select 1 from public.hub_kind_beitraege() where text = 'P-Pruefung' and themen -> 0 ->> 'sterne' = '0' and themen -> 0 ->> 'max' = '7');
insert into pruef select 'Geplantes noch unsichtbar', not exists(select 1 from public.hub_kind_beitraege() where text = 'P-Geplant');
insert into pruef select 'Fremde Empfänger unsichtbar', not exists(select 1 from public.hub_kind_beitraege() where text = 'P-Andere');
insert into pruef select 'Alte Funktion zeigt keine Umfrage und nichts Fremdes', not exists(select 1 from public.hub_kind_aktuelles() where text in ('P-Umfrage', 'P-Andere', 'P-Geplant'));
select public.hub_kind_antworten(id, 1) from public.hub_kind_beitraege() where text = 'P-Umfrage';
select public.hub_kind_antworten(id) from public.hub_kind_beitraege() where text = 'P-Bestaetigen';
insert into pruef select 'Wahl und Bestätigung gemerkt', (select wahl from public.hub_kind_beitraege() where text = 'P-Umfrage') = 1 and (select bestaetigt from public.hub_kind_beitraege() where text = 'P-Bestaetigen');
do $$ begin
  perform public.hub_kind_antworten(id, 7) from public.hub_kind_beitraege() where text = 'P-Umfrage';
  insert into pruef values ('Ungültige Wahl abgewiesen', false);
exception when others then insert into pruef values ('Ungültige Wahl abgewiesen', true); end $$;
insert into pruef select 'Schüler liest keine Antworten anderer', (select count(*) from public.aktuelles_antworten) = 0;
select set_config('request.jwt.claims', json_build_object('sub', current_setting('p.lp'), 'role', 'authenticated')::text, true);
insert into pruef select 'Lehrperson sieht die Antworten', (select count(*) from public.aktuelles_antworten a join public.klassen_aktuelles k on k.id = a.eintrag_id where k.text like 'P-%') = 2;
select * from pruef;
rollback;
