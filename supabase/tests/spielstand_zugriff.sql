-- Prüft den Spielstand: Coins, Shop, Ausrüstung, Lernstand, Duelle, «Coins geben» und Klassen-Einstellungen.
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

set local role authenticated;

-- Kind 1: Spielstand, Coins für Aufgaben, Hinweise
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'neues Kind beginnt bei 0 Coins', coins = 0 and besitz = '{}' and erklaerung_pflicht = 'erstesMal' from public.hub_kind_spielstand();
insert into ergebnis select 'Aufgabe gibt Coins', public.hub_coins_aufgabe(7) = 7;
insert into ergebnis select 'zu schnelle zweite Gutschrift zählt nicht', public.hub_coins_aufgabe(7) = 7;
do $$ begin perform public.hub_coins_aufgabe(12); insert into ergebnis values ('mehr als 11 Coins pro Aufgabe abgelehnt', false);
  exception when raise_exception then insert into ergebnis values ('mehr als 11 Coins pro Aufgabe abgelehnt', true); end $$;
insert into ergebnis select 'Hinweis kostet Coins', public.hub_coins_hinweis(2) = 5;
insert into ergebnis select 'Hinweis bei zu wenig Coins: null', public.hub_coins_hinweis(4) is not null and public.hub_coins_hinweis(4) is null;
do $$ begin insert into public.kind_spielstand (schueler_id, coins) values ('00000000-0000-0000-0000-0000000000c3', 99999); insert into ergebnis values ('Kind kann Coins nicht selbst schreiben', false);
  exception when insufficient_privilege then insert into ergebnis values ('Kind kann Coins nicht selbst schreiben', true); end $$;
do $$ begin update public.kind_spielstand set coins = 99999; insert into ergebnis values ('Kind kann Coins nicht ändern', false);
  exception when insufficient_privilege then insert into ergebnis values ('Kind kann Coins nicht ändern', true); end $$;

-- Lernstand
select public.hub_lernstand_setzen('zuletzt', '[{"id":"m2"}]');
insert into ergebnis select 'Lernstand gespeichert', lernstand->'zuletzt'->0->>'id' = 'm2' from public.hub_kind_spielstand();
do $$ begin perform public.hub_lernstand_setzen('coins', '1000'); insert into ergebnis values ('unbekannter Teil abgelehnt', false);
  exception when raise_exception then insert into ergebnis values ('unbekannter Teil abgelehnt', true); end $$;

-- Lehrperson gibt Coins
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Lehrperson gibt eigenem Kind 5000 Coins', public.hub_coins_geben('00000000-0000-0000-0000-0000000000c1', 5000) = 5001;
insert into ergebnis select 'Lehrperson sieht Coins ihrer Kinder', count(*) = 2 and max(coins) = 5001 from public.hub_coins_liste();
insert into ergebnis select 'Lehrperson sieht Kontoauszug (Aufgaben, 2 Hinweise, Geschenk)', count(*) = 4 from public.coins_buchungen;
do $$ begin perform public.hub_coins_geben('00000000-0000-0000-0000-0000000000c2', 5000); insert into ergebnis values ('fremdem Kind keine Coins geben', false);
  exception when raise_exception then insert into ergebnis values ('fremdem Kind keine Coins geben', true); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',true);
insert into ergebnis select 'Beat sieht fremden Spielstand nicht', count(*) = 0 from public.kind_spielstand;
insert into ergebnis select 'Beat sieht fremden Kontoauszug nicht', count(*) = 0 from public.coins_buchungen;
do $$ begin perform public.hub_coins_geben('00000000-0000-0000-0000-0000000000c1', 5000); insert into ergebnis values ('Kind kann sich keine Coins geben', false);
  exception when raise_exception then insert into ergebnis values ('Kind kann sich keine Coins geben', true); end $$;

-- Shop und Ausrüstung
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
do $$ begin perform public.hub_coins_geben('00000000-0000-0000-0000-0000000000c1', 5000); insert into ergebnis values ('Kind kann sich selbst keine Coins geben', false);
  exception when raise_exception then insert into ergebnis values ('Kind kann sich selbst keine Coins geben', true); end $$;
insert into ergebnis select 'Kauf zieht echten Preis ab', coins = 5001 - 500 and besitz = '{figur-katze}' from public.hub_shop_kaufen('figur-katze');
insert into ergebnis select 'zweimal kaufen geht nicht', count(*) = 0 from public.hub_shop_kaufen('figur-katze');
insert into ergebnis select 'Basis kann man nicht kaufen', count(*) = 0 from public.hub_shop_kaufen('figur-platzhalter');
insert into ergebnis select 'Unbekanntes kann man nicht kaufen', count(*) = 0 from public.hub_shop_kaufen('figur-gibtesnicht');
insert into ergebnis select 'Gekauftes ausrüsten', public.hub_ausruesten('figur', 'figur-katze')->>'figur' = 'figur-katze';
insert into ergebnis select 'Nicht Gekauftes nicht ausrüsten', public.hub_ausruesten('figur', 'figur-adler') is null;
insert into ergebnis select 'Falscher Bereich nicht ausrüsten', public.hub_ausruesten('rahmen', 'figur-katze') is null;
insert into ergebnis select 'Rang-Schild ausrüsten', public.hub_ausruesten('rang', 'rang-mathe-3')->>'rang' = 'rang-mathe-3';
select public.hub_ausruestung_zuruecksetzen();
insert into ergebnis select 'Ausrüstung zurückgesetzt', ausruestung = '{}' from public.hub_kind_spielstand();

-- Duell: Kind 1 gegen Kind 3 (gleiche Klasse)
insert into ergebnis select 'Mitschüler sichtbar, fremde Klasse nicht', count(*) = 1 and bool_and(vorname = 'Testdrei' and initial = 'M') from public.hub_kind_klassenkameraden() where not ich;
do $$ begin perform public.hub_duell_starten('00000000-0000-0000-0000-0000000000c2', 'mathe', 'm2', 10); insert into ergebnis values ('kein Duell gegen fremde Klasse', false);
  exception when raise_exception then insert into ergebnis values ('kein Duell gegen fremde Klasse', true); end $$;
do $$ begin perform public.hub_duell_starten('00000000-0000-0000-0000-0000000000c3', 'mathe', 'm2', 7); insert into ergebnis values ('nur erlaubte Einsätze', false);
  exception when raise_exception then insert into ergebnis values ('nur erlaubte Einsätze', true); end $$;
reset role;
-- Kind 3 bekommt 30 Coins
update public.kind_spielstand set coins = 30 where schueler_id = '00000000-0000-0000-0000-0000000000c3';
insert into public.kind_spielstand (schueler_id, coins) values ('00000000-0000-0000-0000-0000000000c3', 30) on conflict do nothing;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
create temp table d1 as select * from public.hub_duell_starten('00000000-0000-0000-0000-0000000000c3', 'mathe', 'm2', 50);
insert into ergebnis select 'Duell gestartet, höchstes Level 1', max_stufe = 1 from d1;
do $$ begin perform public.hub_duell_beenden((select duell_id from d1), 0); insert into ergebnis values ('ohne Würfeln kein Ende', false);
  exception when raise_exception then insert into ergebnis values ('ohne Würfeln kein Ende', true); end $$;
insert into ergebnis select 'Computer-Gegner gewürfelt', jsonb_array_length(public.hub_duell_wuerfeln((select duell_id from d1), 5)) = 5;
do $$ begin perform public.hub_duell_wuerfeln((select duell_id from d1), 1); insert into ergebnis values ('nur einmal würfeln', false);
  exception when raise_exception then insert into ergebnis values ('nur einmal würfeln', true); end $$;
do $$ begin perform public.hub_duell_beenden((select duell_id from d1), 1000); insert into ergebnis values ('zu schnell beendet abgelehnt', false);
  exception when raise_exception then insert into ergebnis values ('zu schnell beendet abgelehnt', true); end $$;
reset role;
update public.duelle set gestartet = now() - interval '2 minutes';
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
do $$ begin perform public.hub_duell_beenden((select duell_id from d1), 1001); insert into ergebnis values ('unmögliche Punkte abgelehnt', false);
  exception when raise_exception then insert into ergebnis values ('unmögliche Punkte abgelehnt', true); end $$;
insert into ergebnis select 'Sieg: Gewinner bekommt, was der Gegner hat (30 statt 50)', ausgang = 'gewonnen' and coins_delta = 30 and neuer_kontostand = 4501 + 30
  from public.hub_duell_beenden((select duell_id from d1), 1000);
do $$ begin perform public.hub_duell_beenden((select duell_id from d1), 1000); insert into ergebnis values ('Duell nur einmal abrechnen', false);
  exception when raise_exception then insert into ergebnis values ('Duell nur einmal abrechnen', true); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c3","role":"authenticated"}',true);
insert into ergebnis select 'Gegner hat die Coins verloren (gespeichert)', coins = 0 from public.hub_kind_spielstand();
insert into ergebnis select 'Gegner sieht das Duell und die Buchung', (select count(*) from public.duelle) = 1 and (select sum(betrag) from public.coins_buchungen where grund = 'duell') = -30;
do $$ begin perform public.hub_duell_starten('00000000-0000-0000-0000-0000000000c1', 'mathe', 'm2', 5); insert into ergebnis values ('ohne Coins kein Duell', false);
  exception when raise_exception then insert into ergebnis values ('ohne Coins kein Duell', true); end $$;

-- Klassen-Einstellung: Lehrperson ändert, Kind bekommt sie
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
update public.klassen set erklaerung_pflicht = 'immer', erklaerung_faktor = 1.5 where id = '00000000-0000-0000-0000-00000000aa01';
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind bekommt Klassen-Einstellung', erklaerung_pflicht = 'immer' and erklaerung_faktor = 1.5 from public.hub_kind_spielstand();
update public.klassen set erklaerung_pflicht = 'freiwillig';
insert into ergebnis select 'Kind kann Klassen-Einstellung nicht ändern', erklaerung_pflicht = 'immer' from public.hub_kind_spielstand();

-- Erste Figur (Kind 3 hat schon eine Spielstand-Zeile, aber noch keine Figur gewählt)
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c3","role":"authenticated"}',true);
insert into ergebnis select 'Startfigur: zuerst offen', public.hub_startfigur_offen();
insert into ergebnis select 'Startfigur: fremde Figur abgelehnt', public.hub_startfigur_waehlen('figur-adler') is null;
insert into ergebnis select 'Startfigur: Roboter gewählt und ausgerüstet', public.hub_startfigur_waehlen('figur-roboter')->>'figur' = 'figur-roboter';
insert into ergebnis select 'Startfigur: Roboter gehört dem Kind, Coins unverändert', besitz = '{figur-roboter}' and coins = 0 from public.hub_kind_spielstand();
insert into ergebnis select 'Startfigur: danach nicht mehr offen', not public.hub_startfigur_offen();
insert into ergebnis select 'Startfigur: zweite Wahl ändert nichts', public.hub_startfigur_waehlen('figur-katze')->>'figur' = 'figur-roboter';

-- Ohne Anmeldung
reset role;
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ begin perform 1 from public.kind_spielstand; insert into ergebnis values ('ohne Anmeldung gesperrt', false);
  exception when insufficient_privilege then insert into ergebnis values ('ohne Anmeldung gesperrt', true); end $$;
do $$ begin perform public.hub_coins_aufgabe(5); insert into ergebnis values ('ohne Anmeldung keine Coins', false);
  exception when insufficient_privilege then insert into ergebnis values ('ohne Anmeldung keine Coins', true); end $$;
reset role;

select * from ergebnis;
rollback;
