-- Prüft die Aktivität: online, Verlauf (Solo, Lektionen, Coins) und Übersicht pro Kind.
-- Ändert nichts (alles wird zurückgenommen).
-- Letzte Zeile: GEPRUEFT mit true = alles in Ordnung.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000a2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Bernd","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind2@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000a1','Testzwei','Q','testzwei.q','abcde234','{00000000-0000-0000-0000-00000000aa01}');
-- Ein fertiges Live-Duell: Kind 1 gewinnt 7 zu 5
insert into public.live_duelle (herausforderer_id, gegner_id, fach, thema, einsatz, max_stufe, status, punkte_h, punkte_g, ausgang, coins, beendet)
values ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000c2','mathe','m2',10,1,'fertig',7,5,'herausforderer',20,now());
insert into public.coins_buchungen (schueler_id, betrag, grund) select '00000000-0000-0000-0000-0000000000c1', 10, g from unnest(array['quest','truhe','quiz']) g;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
select public.kind_da();
-- Check-In fertig (3 von 4), dann Grundlage fertig, dann Lernkontrolle 2 von 2
select public.hub_lektion_speichern('m6-1','mittel','fertig','{"tv-a":{"richtig":3,"gesamt":4}}','{}',20,false);
select public.hub_lektion_speichern('m6-1','mittel','fertig','{"tv-a":{"richtig":3,"gesamt":4}}','{}',50,false,'{"tv-a":{"schritt":5,"gesamt":5,"fertig":true}}','{}');
select public.hub_lektion_speichern('m6-1','mittel','fertig','{"tv-a":{"richtig":3,"gesamt":4}}','{}',100,true,'{}','{"tv-a":{"richtig":2,"gesamt":2}}');
-- Nochmals gleich speichern: kein neues Ereignis
select public.hub_lektion_speichern('m6-1','mittel','fertig','{"tv-a":{"richtig":3,"gesamt":4}}','{}',100,true,'{"tv-a":{"schritt":5,"gesamt":5,"fertig":true}}','{"tv-a":{"richtig":2,"gesamt":2}}');
select * from public.hub_runde_speichern('mathe','m2',4,5,0,0);
do $$ begin perform public.hub_aktivitaet('00000000-0000-0000-0000-00000000aa01'); insert into ergebnis values ('Kind kann Aktivität nicht lesen', false);
 exception when others then insert into ergebnis values ('Kind kann Aktivität nicht lesen', true); end $$;
do $$ begin perform public.aktivitaet_von('00000000-0000-0000-0000-00000000aa01'); insert into ergebnis values ('Interne Abfrage gesperrt', false);
 exception when others then insert into ergebnis values ('Interne Abfrage gesperrt', true); end $$;
do $$ begin perform 1 from public.lektion_ereignisse; insert into ergebnis values ('Ereignisse nicht direkt lesbar', false);
 exception when others then insert into ergebnis values ('Ereignisse nicht direkt lesbar', true); end $$;

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into ergebnis select 'Check-In im Verlauf (3/4)', exists (select 1 from public.hub_aktivitaet('00000000-0000-0000-0000-00000000aa01') where art = 'checkin' and richtig = 3 and gesamt = 4);
insert into ergebnis select 'Grundlage genau einmal im Verlauf', (select count(*) = 1 from public.hub_aktivitaet('00000000-0000-0000-0000-00000000aa01') where art = 'grundlage' and lernziel = 'tv-a');
insert into ergebnis select 'Lernkontrolle genau einmal (2/2)', (select count(*) = 1 from public.hub_aktivitaet('00000000-0000-0000-0000-00000000aa01') where art = 'kontrolle' and richtig = 2 and gesamt = 2);
insert into ergebnis select 'Solo-Runde im Verlauf', exists (select 1 from public.hub_aktivitaet('00000000-0000-0000-0000-00000000aa01', '00000000-0000-0000-0000-0000000000c1') where art = 'solo' and thema = 'm2' and richtig = 4);
insert into ergebnis select 'Coins aus Quest, Truhe und Quiz im Verlauf', (select count(*) = 3 from public.hub_aktivitaet('00000000-0000-0000-0000-00000000aa01', '00000000-0000-0000-0000-0000000000c1') where art = 'coins' and grund in ('quest', 'truhe', 'quiz'));
insert into ergebnis select 'Live-Duell: Sieger', exists (select 1 from public.hub_aktivitaet('00000000-0000-0000-0000-00000000aa01', '00000000-0000-0000-0000-0000000000c1') where art = 'duell' and ausgang = 'gewonnen' and richtig = 7 and gegner = 'Testzwei Q.' and betrag = 20);
insert into ergebnis select 'Live-Duell: Verlierer', exists (select 1 from public.hub_aktivitaet('00000000-0000-0000-0000-00000000aa01', '00000000-0000-0000-0000-0000000000c2') where art = 'duell' and ausgang = 'verloren' and gegner = 'Testeins P.');
insert into ergebnis select 'Übersicht: Kind online', (select online_am > now() - interval '1 minute' from public.hub_aktivitaet_uebersicht('00000000-0000-0000-0000-00000000aa01') where schueler_id = '00000000-0000-0000-0000-0000000000c1');
insert into ergebnis select 'Übersicht: eine Runde heute', (select heute_runden = 1 and heute_duelle = 1 from public.hub_aktivitaet_uebersicht('00000000-0000-0000-0000-00000000aa01') where schueler_id = '00000000-0000-0000-0000-0000000000c1');
insert into ergebnis select 'Übersicht: letzte Tätigkeit vorhanden', (select count(*) = 2 and bool_and(art is not null) from public.hub_aktivitaet_uebersicht('00000000-0000-0000-0000-00000000aa01'));
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',true);
do $$ begin perform public.hub_aktivitaet('00000000-0000-0000-0000-00000000aa01'); insert into ergebnis values ('Fremde Lehrperson: kein Verlauf', false);
 exception when others then insert into ergebnis values ('Fremde Lehrperson: kein Verlauf', sqlerrm = 'klasse_unbekannt'); end $$;
do $$ begin perform public.hub_aktivitaet_uebersicht('00000000-0000-0000-0000-00000000aa01'); insert into ergebnis values ('Fremde Lehrperson: keine Übersicht', false);
 exception when others then insert into ergebnis values ('Fremde Lehrperson: keine Übersicht', sqlerrm = 'klasse_unbekannt'); end $$;
reset role;
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
