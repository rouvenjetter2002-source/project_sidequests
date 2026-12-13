-- Prüft «Aktivität»: Status melden, Level/Dauer nachtragen, Übersicht nur für die Lehrperson. Ändert nichts (rollback).
begin;
create temp table pruef(name text, ok boolean) on commit drop;
grant all on pruef to authenticated;
select set_config('p.kind', s.id::text, true), set_config('p.lp', s.lehrperson_id::text, true), set_config('p.kl', ks.klasse_id::text, true)
  from public.schueler s join public.klassen_schueler ks on ks.schueler_id = s.id limit 1;
insert into public.runden (schueler_id, fach, thema, richtig, gesamt, hinweise, stern, fehler) values (current_setting('p.kind')::uuid, 'mathe', 'pruef-thema', 3, 4, 0, false, '[]');
set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', current_setting('p.kind'), 'role', 'authenticated')::text, true);
select public.kind_status(false, 240, 'Brüche – Level 3 – Aufgabe 5/10');
select public.kind_runde_zusatz('pruef-thema', 3, 95);
do $$ begin
  perform * from public.hub_aktivitaet_zeitraum(current_setting('p.kl')::uuid, now() - interval '1 hour', now() + interval '1 hour');
  insert into pruef values ('Kind darf Übersicht nicht laden', false);
exception when others then insert into pruef values ('Kind darf Übersicht nicht laden', true); end $$;
select set_config('request.jwt.claims', json_build_object('sub', current_setting('p.lp'), 'role', 'authenticated')::text, true);
insert into pruef select 'Lehrperson sieht Runde mit Level und Dauer', exists(select 1 from public.hub_aktivitaet_zeitraum(current_setting('p.kl')::uuid, now() - interval '1 hour', now() + interval '1 hour') where thema = 'pruef-thema' and stufe = 3 and sekunden = 95);
insert into pruef select 'Status gemeldet', exists(select 1 from public.schueler where id = current_setting('p.kind')::uuid and seite_sichtbar = false and tut like 'Brüche%' and interaktion_am < now() - interval '3 minutes');
select * from pruef;
rollback;
