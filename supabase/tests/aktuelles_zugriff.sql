-- Prüft «Aktuelles» der Klassen: nur die Lehrperson der Klasse schreibt, die Kinder lesen über hub_kind_aktuelles().
-- Ändert nichts (alles wird zurückgenommen). Jede Zeile im Ergebnis soll in der Spalte «ok» true zeigen.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated, anon;

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000b2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Beat","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind1@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','testkind2@schueler.sidequests.invalid','{}','{"rolle":"schueler"}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values
  ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b'),
  ('00000000-0000-0000-0000-00000000bb01','00000000-0000-0000-0000-0000000000b2','Test 6a');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1','Testeins','P','testeins.p','abcde234','{00000000-0000-0000-0000-00000000aa01}');
select public.hub_intern_schueler_speichern('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000b2','Testzwei','K','testzwei.k','abcde234','{00000000-0000-0000-0000-00000000bb01}');

-- Anna schreibt in ihrer Klasse
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
insert into public.klassen_aktuelles (klasse_id, art, text) values ('00000000-0000-0000-0000-00000000aa01', 'mitteilung', 'Morgen bitte das Heft mitbringen.');
insert into public.klassen_aktuelles (klasse_id, art, text, datum, fach_name, fach_farbe)
  values ('00000000-0000-0000-0000-00000000aa01', 'termin', 'Prüfung Brüche', current_date + 3, 'Mathe', 'mathe'),
         ('00000000-0000-0000-0000-00000000aa01', 'termin', 'Altes', current_date - 3, null, null);
insert into ergebnis select 'Anna sieht ihre 3 Einträge', count(*) = 3 from public.klassen_aktuelles;
do $$ begin insert into public.klassen_aktuelles (klasse_id, art, text) values ('00000000-0000-0000-0000-00000000bb01', 'mitteilung', 'Fremd'); insert into ergebnis values ('nicht in fremder Klasse schreiben', false);
  exception when insufficient_privilege or check_violation then insert into ergebnis values ('nicht in fremder Klasse schreiben', true); end $$;
do $$ begin insert into public.klassen_aktuelles (klasse_id, art, text) values ('00000000-0000-0000-0000-00000000aa01', 'termin', 'Ohne Datum'); insert into ergebnis values ('Termin braucht ein Datum', false);
  exception when check_violation then insert into ergebnis values ('Termin braucht ein Datum', true); end $$;
do $$ begin insert into public.klassen_aktuelles (klasse_id, art, text) values ('00000000-0000-0000-0000-00000000aa01', 'mitteilung', repeat('x', 201)); insert into ergebnis values ('Text höchstens 200 Zeichen', false);
  exception when check_violation then insert into ergebnis values ('Text höchstens 200 Zeichen', true); end $$;
do $$ begin insert into public.klassen_aktuelles (klasse_id, art, text, datum, fach_name, fach_farbe) values ('00000000-0000-0000-0000-00000000aa01', 'termin', 'Farbe', current_date, 'Mathe', 'pink'); insert into ergebnis values ('nur bekannte Farben', false);
  exception when check_violation then insert into ergebnis values ('nur bekannte Farben', true); end $$;
with g as (update public.klassen_aktuelles set text = 'Geändert' where text = 'Morgen bitte das Heft mitbringen.' returning 1) insert into ergebnis select 'Anna kann ändern', count(*) = 1 from g;

-- Beat sieht und ändert nichts von Anna
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',true);
insert into ergebnis select 'Beat sieht nichts von Anna', count(*) = 0 from public.klassen_aktuelles;
with g as (delete from public.klassen_aktuelles returning 1) insert into ergebnis select 'Beat kann nichts löschen', count(*) = 0 from g;

-- Kind 1 (Annas Klasse): Termin ab heute und Mitteilung, nicht den alten Termin
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
insert into ergebnis select 'Kind sieht Termin und Mitteilung, nicht den alten Termin',
  count(*) = 2 and bool_or(art = 'termin' and text = 'Prüfung Brüche' and fach_farbe = 'mathe' and klasse = 'Test 5b') and bool_or(art = 'mitteilung')
  from public.hub_kind_aktuelles();
insert into ergebnis select 'Termine stehen zuerst', (select art from public.hub_kind_aktuelles() limit 1) = 'termin';
do $$ begin perform 1 from public.klassen_aktuelles; insert into ergebnis values ('Kind liest die Tabelle nicht direkt', false);
  exception when insufficient_privilege then insert into ergebnis values ('Kind liest die Tabelle nicht direkt', true); end $$;

-- Kind 2 (andere Klasse) sieht nichts
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}',true);
insert into ergebnis select 'Kind aus anderer Klasse sieht nichts', count(*) = 0 from public.hub_kind_aktuelles();

-- Ohne Anmeldung
reset role;
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ begin perform public.hub_kind_aktuelles(); insert into ergebnis values ('ohne Anmeldung gesperrt', false);
  exception when insufficient_privilege then insert into ergebnis values ('ohne Anmeldung gesperrt', true); end $$;
reset role;

select * from ergebnis;
rollback;
