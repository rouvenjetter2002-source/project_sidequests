-- Prüft das Live-Duell: Einladen, Annehmen, Punkte, Abrechnen, Aufgeben, Verfallen und wer was sehen darf.
-- Ändert nichts (alles wird zurückgenommen). Jede Zeile im Ergebnis soll in der Spalte «ok» true zeigen.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated, anon;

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
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000a1','Testzwei','K','testzwei.k','abcde234','{00000000-0000-0000-0000-00000000aa01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c3','00000000-0000-0000-0000-0000000000b2','Testdrei','M','testdrei.m','abcde234','{00000000-0000-0000-0000-00000000bb01}');
-- Kind 1 hat 100 Coins, Kind 2 hat 80, Kind 3 hat 100
select public.hub_intern_spielstand('00000000-0000-0000-0000-0000000000c1');
select public.hub_intern_spielstand('00000000-0000-0000-0000-0000000000c2');
select public.hub_intern_spielstand('00000000-0000-0000-0000-0000000000c3');
update public.kind_spielstand set coins = 100 where schueler_id in ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000c3');
update public.kind_spielstand set coins = 80 where schueler_id = '00000000-0000-0000-0000-0000000000c2';

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);

-- Einladen: nicht an sich selbst, nicht in fremde Klasse, nicht mit falschem Einsatz, nicht wenn der Gegner zu wenig Coins hat
do $$ begin perform public.hub_live_duell_einladen('00000000-0000-0000-0000-0000000000c1','mathe','m1',57); insert into ergebnis values ('nicht sich selbst einladen', false);
  exception when others then insert into ergebnis values ('nicht sich selbst einladen', sqlerrm = 'kein_gegner'); end $$;
do $$ begin perform public.hub_live_duell_einladen('00000000-0000-0000-0000-0000000000c3','mathe','m1',57); insert into ergebnis values ('nicht Kind aus anderer Klasse', false);
  exception when others then insert into ergebnis values ('nicht Kind aus anderer Klasse', sqlerrm = 'kein_gegner'); end $$;
do $$ begin perform public.hub_live_duell_einladen('00000000-0000-0000-0000-0000000000c2','mathe','m1',9); insert into ergebnis values ('mindestens 10 Coins', false);
  exception when others then insert into ergebnis values ('mindestens 10 Coins', sqlerrm = 'ungueltiges_duell'); end $$;
do $$ begin perform public.hub_live_duell_einladen('00000000-0000-0000-0000-0000000000c2','mathe','m1',1001); insert into ergebnis values ('höchstens 1000 Coins', false);
  exception when others then insert into ergebnis values ('höchstens 1000 Coins', sqlerrm = 'ungueltiges_duell'); end $$;
do $$ begin perform public.hub_live_duell_einladen('00000000-0000-0000-0000-0000000000c2','mathe','m1',90); insert into ergebnis values ('Gegner mit zu wenig Coins', false);
  exception when others then insert into ergebnis values ('Gegner mit zu wenig Coins', sqlerrm = 'zu_wenig_coins'); end $$;

-- Gültige Einladung (Einsatz 57)
create temp table duell(id uuid);
grant all on duell to authenticated;
insert into duell select id from public.hub_live_duell_einladen('00000000-0000-0000-0000-0000000000c2','mathe','m1',57);
insert into ergebnis select 'Einladung ist offen', status = 'offen' and anzahl = 10 and max_stufe = 1 and seed is not null
  from public.live_duelle where id = (select id from duell);
do $$ begin perform public.hub_live_duell_einladen('00000000-0000-0000-0000-0000000000c2','mathe','m1',57); insert into ergebnis values ('nicht zwei Duelle gleichzeitig', false);
  exception when others then insert into ergebnis values ('nicht zwei Duelle gleichzeitig', sqlerrm = 'schon_im_duell'); end $$;

-- Einladendes Kind darf nicht selbst annehmen
do $$ begin perform public.hub_live_duell_antworten((select id from duell), true); insert into ergebnis values ('Herausforderer kann nicht selbst annehmen', false);
  exception when others then insert into ergebnis values ('Herausforderer kann nicht selbst annehmen', sqlerrm = 'kein_duell'); end $$;
-- Kind 3 (fremde Klasse) sieht nichts und kann nichts lesen
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c3","role":"authenticated"}',true);
insert into ergebnis select 'Fremdes Kind sieht das Duell nicht', count(*) = 0 from public.live_duelle;
do $$ begin perform public.hub_live_duell_stand((select id from duell)); insert into ergebnis values ('Fremdes Kind liest den Stand nicht', false);
  exception when others then insert into ergebnis values ('Fremdes Kind liest den Stand nicht', sqlerrm = 'kein_duell'); end $$;

-- Kind 2 sieht die Einladung und nimmt an
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
insert into ergebnis select 'Kind 2 sieht die Einladung', count(*) = 1 and bool_and(status = 'offen' and herausforderer_id = '00000000-0000-0000-0000-0000000000c1') from public.hub_live_duell_offen();
insert into ergebnis select 'Annehmen startet den Countdown', status = 'laeuft' and start_am > now() from public.hub_live_duell_antworten((select id from duell), true);
-- Punkte vor dem Start sind noch nicht möglich
insert into ergebnis select 'vor dem Start zählen keine Punkte', punkte_g = 0 and status = 'laeuft' from public.hub_live_duell_punkte((select id from duell), 100, 1);

-- Zeit vorspulen (nur im Test): das Spiel hat vor 30 Sekunden begonnen
reset role;
update public.live_duelle set start_am = now() - interval '30 seconds' where id = (select id from duell);
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
do $$ begin perform public.hub_live_duell_punkte((select id from duell), 5000, 2); insert into ergebnis values ('nicht mehr als 200 Punkte pro Aufgabe', false);
  exception when others then insert into ergebnis values ('nicht mehr als 200 Punkte pro Aufgabe', sqlerrm = 'ungueltige_punkte'); end $$;
insert into ergebnis select 'Kind 2 meldet Punkte', punkte_g = 150 and punkte_h = 0 from public.hub_live_duell_punkte((select id from duell), 150, 2);
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind 1 sieht die Punkte von Kind 2', punkte_g = 150 from public.hub_live_duell_stand((select id from duell));
insert into ergebnis select 'Punkte können nicht sinken', punkte_g = 150 and punkte_h = 100 from public.hub_live_duell_punkte((select id from duell), 100, 1);

-- Beide fertig (nach Zeit für 10 Aufgaben vorspulen): Kind 1 gewinnt mit 900 zu 800
reset role;
update public.live_duelle set start_am = now() - interval '60 seconds' where id = (select id from duell);
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind 1 fertig, Duell läuft noch', status = 'laeuft' and fertig_h and not fertig_g from public.hub_live_duell_fertig((select id from duell), 900);
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
insert into ergebnis select 'Beide fertig: Kind 1 gewinnt', status = 'fertig' and ausgang = 'herausforderer' and coins = 57 and punkte_h = 900 and punkte_g = 800
  from public.hub_live_duell_fertig((select id from duell), 800);
reset role;
insert into ergebnis select 'Coins wurden verschoben', (select coins from public.kind_spielstand where schueler_id = '00000000-0000-0000-0000-0000000000c1') = 157
  and (select coins from public.kind_spielstand where schueler_id = '00000000-0000-0000-0000-0000000000c2') = 23;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Fertiges Duell zählt nicht nochmal', coins = 57 from public.hub_live_duell_fertig((select id from duell), 900);
insert into ergebnis select 'Nach dem Duell keine offene Einladung mehr', count(*) = 0 from public.hub_live_duell_offen();

-- Kind 2 bekommt wieder Coins
reset role;
update public.kind_spielstand set coins = 200 where schueler_id = '00000000-0000-0000-0000-0000000000c2';
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);

-- Einladung verfällt nach 60 Sekunden
create temp table duell2(id uuid);
grant all on duell2 to authenticated;
insert into duell2 select id from public.hub_live_duell_einladen('00000000-0000-0000-0000-0000000000c2','mathe','m1',57);
reset role;
update public.live_duelle set erstellt = now() - interval '2 minutes' where id = (select id from duell2);
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
do $$ begin perform public.hub_live_duell_antworten((select id from duell2), true); insert into ergebnis values ('verfallene Einladung nicht annehmbar', false);
  exception when others then insert into ergebnis values ('verfallene Einladung nicht annehmbar', sqlerrm = 'kein_duell'); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Einladung ist abgelaufen', status = 'abgelaufen' from public.hub_live_duell_stand((select id from duell2));

-- Ablehnen
create temp table duell3(id uuid);
grant all on duell3 to authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into duell3 select id from public.hub_live_duell_einladen('00000000-0000-0000-0000-0000000000c2','mathe','m1',57);
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
insert into ergebnis select 'Ablehnen beendet die Einladung', status = 'abgelehnt' and coins = 0 from public.hub_live_duell_antworten((select id from duell3), false);

-- Aufgeben mitten im Spiel: das andere Kind gewinnt
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
create temp table duell4(id uuid);
grant all on duell4 to authenticated;
insert into duell4 select id from public.hub_live_duell_einladen('00000000-0000-0000-0000-0000000000c2','mathe','m1',57);
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
select status from public.hub_live_duell_antworten((select id from duell4), true);
reset role;
update public.live_duelle set start_am = now() - interval '10 seconds' where id = (select id from duell4);
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
insert into ergebnis select 'Aufgeben: Herausforderer gewinnt', status = 'abgebrochen' and ausgang = 'herausforderer' and coins = 57 from public.hub_live_duell_abbrechen((select id from duell4));

-- Wer 40 Sekunden nichts meldet, verliert
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
create temp table duell5(id uuid);
grant all on duell5 to authenticated;
insert into duell5 select id from public.hub_live_duell_einladen('00000000-0000-0000-0000-0000000000c2','mathe','m1',57);
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
select status from public.hub_live_duell_antworten((select id from duell5), true);
reset role;
update public.live_duelle set start_am = now() - interval '100 seconds', zeit_h = now() - interval '5 seconds' where id = (select id from duell5);
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Stilles Kind verliert nach 40 Sekunden', status = 'abgebrochen' and ausgang = 'herausforderer' and coins = 57 from public.hub_live_duell_stand((select id from duell5));

-- Wer sieht was: die Lehrperson des Herausforderers sieht die Duelle, eine fremde Lehrperson nicht
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Lehrperson sieht die Duelle ihrer Klasse', count(*) >= 4 from public.live_duelle;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',true);
insert into ergebnis select 'Fremde Lehrperson sieht keine Duelle', count(*) = 0 from public.live_duelle;
do $$ begin insert into public.live_duelle (herausforderer_id, gegner_id, fach, thema, einsatz, max_stufe) values ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000c2','mathe','m1',5,1); insert into ergebnis values ('direktes Schreiben gesperrt', false);
  exception when insufficient_privilege then insert into ergebnis values ('direktes Schreiben gesperrt', true); end $$;
reset role;
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ begin perform public.hub_live_duell_offen(); insert into ergebnis values ('ohne Anmeldung gesperrt', false);
  exception when insufficient_privilege then insert into ergebnis values ('ohne Anmeldung gesperrt', true); end $$;
reset role;

select * from ergebnis;
rollback;
