-- Prüft die Truhen: Vergabe, Inhalt, einmaliges Öffnen und Zugriff.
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



create temp table k on commit drop as select '00000000-0000-0000-0000-0000000000c1'::uuid as eins, (now() at time zone 'Europe/Zurich')::date as heute;
grant select on k to authenticated;
create function pg_temp.anzahl(p_art text) returns bigint language sql security definer as $$ select count(*) from public.kind_truhen where art = p_art and schueler_id = '00000000-0000-0000-0000-0000000000c1' $$;

-- Holz: erst wenn alle drei Quests fertig sind
insert into public.kind_quests (schueler_id, tag, arten, ziele) select eins, heute, '{richtig,sauber,folge}', '{5,3,3}' from k;
update public.kind_quests set belohnt = '{t,t,f}';
insert into ergebnis select 'zwei Quests: noch keine Truhe', pg_temp.anzahl('holz') = 0;
update public.kind_quests set belohnt = '{t,t,t}';
update public.kind_quests set belohnt = '{t,t,t}';
insert into ergebnis select 'drei Quests: genau eine Holztruhe', pg_temp.anzahl('holz') = 1;

-- Silber und Gold: 11 Wochen mit je 4 Tagen (ab Montag, 1.2.2027)
insert into public.kind_tage (schueler_id, tag, richtig) select eins, '2027-02-01'::date + w * 7 + d, 9 from k, generate_series(0, 1) w, generate_series(0, 3) d;
insert into ergebnis select '9 Aufgaben reichen nicht', pg_temp.anzahl('silber') = 0;
do $$ declare w int; d int; begin
  for w in 0..14 loop for d in 0..3 loop
    insert into public.kind_tage as t (schueler_id, tag, richtig) values ('00000000-0000-0000-0000-0000000000c1', '2027-02-01'::date + w * 7 + d, 10)
      on conflict (schueler_id, tag) do update set richtig = 10;
    if w = 0 and d = 1 then insert into ergebnis select 'zwei Tage: noch keine Silbertruhe', pg_temp.anzahl('silber') = 0; end if;
    if w = 0 and d = 2 then insert into ergebnis select 'dritter Tag: Silber und erste Goldtruhe', pg_temp.anzahl('silber') = 1 and pg_temp.anzahl('gold') = 1; end if;
    if w = 1 and d = 3 then insert into ergebnis select 'zweite Woche: kein Gold', pg_temp.anzahl('silber') = 2 and pg_temp.anzahl('gold') = 1; end if;
  end loop; end loop;
end $$;
insert into ergebnis select 'eine Silbertruhe pro Woche', pg_temp.anzahl('silber') = 15;
insert into ergebnis select 'Gold bei 1, 3, 6, 10 und 15 Wochen', array_agg(anlass order by id) = '{1/2026,3/2026,6/2026,10/2026,15/2026}' from public.kind_truhen where art = 'gold';
-- Zwei Wochen Pause: Die Flamme schrumpft (15 -> 6 -> 3) und wächst wieder auf 6: im selben Schuljahr kein zweites Gold dafür
insert into public.kind_tage (schueler_id, tag, richtig) select eins, '2027-05-31'::date + w * 7 + d, 10 from k, generate_series(0, 2) w, generate_series(0, 2) d order by 2;
insert into ergebnis select 'gleiche Grösse nur einmal pro Schuljahr', pg_temp.anzahl('gold') = 5 and (public.hub_intern_flamme(eins, '2027-06-20') ->> 'wochen')::int = 6 from k;

-- Fremde Truhe
insert into public.kind_truhen (schueler_id, art, anlass) values ('00000000-0000-0000-0000-0000000000c2', 'gold', 'fremd');
create temp table fremd on commit drop as select id from public.kind_truhen where anlass = 'fremd';
grant select on fremd to authenticated;

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',true);
create temp table offen on commit drop as select t.id, t.art from public.hub_truhen() t;
insert into ergebnis select 'das Kind sieht nur seine Truhen', count(*) = 24 from offen;
insert into ergebnis select 'fremde Truhe bleibt zu', public.hub_truhe_oeffnen((select id from fremd)) is null;
create temp table auf on commit drop as select o.id, o.art, public.hub_truhe_oeffnen(o.id) as inhalt from offen o;
insert into ergebnis select 'Coins im richtigen Bereich', bool_and((inhalt ->> 'coins')::int between case art when 'holz' then 100 when 'silber' then 800 else 3000 end and case art when 'holz' then 300 when 'silber' then 1500 else 5000 end) from auf;
insert into ergebnis select 'nochmals öffnen: gleicher Inhalt, keine neuen Coins', bool_and(public.hub_truhe_oeffnen(id) ->> 'coins' = inhalt ->> 'coins') and (select coins from public.hub_kind_spielstand()) = (select sum((inhalt ->> 'coins')::int) from auf) from auf;
insert into ergebnis select 'danach ist keine mehr offen', count(*) = 0 from public.hub_truhen();
do $$ begin perform 1 from public.kind_truhen; insert into ergebnis values ('Tabelle nicht direkt lesbar', false); exception when insufficient_privilege then insert into ergebnis values ('Tabelle nicht direkt lesbar', true); end $$;
reset role;

-- Viele Ziehungen: Gegenstände nie doppelt, richtiger Wert, keine alten; Töne nur, wenn erlaubt
update public.klassen set sounds_erlaubt = false where id = '00000000-0000-0000-0000-00000000aa01';
insert into public.kind_truhen (schueler_id, art, anlass) select eins, case when i % 2 = 0 then 'gold' else 'silber' end, 'probe' || i from k, generate_series(1, 400) i;
set local role authenticated;
create temp table viele on commit drop as select o.art, public.hub_truhe_oeffnen(o.id) as inhalt from (select * from public.hub_truhen()) o;
reset role;
insert into ergebnis select 'kein Gegenstand doppelt', count(*) = count(distinct gegenstand) and count(*) > 10 from public.kind_truhen where gegenstand is not null;
insert into ergebnis select 'Wert passt, nichts Altes, keine Töne', bool_and(p.preis between case v.art when 'gold' then 5000 else 1 end and case v.art when 'gold' then 35000 else 10000 end and p.kategorie <> 'sound' and p.gegenstand not in ('namen-minze', 'namen-feuer', 'namen-regenbogen'))
  from viele v join public.shop_preise p on p.gegenstand = v.inhalt ->> 'gegenstand';
insert into ergebnis select 'Gegenstände gehören dem Kind', bool_and(t.gegenstand = any(s.besitz)) from public.kind_truhen t join public.kind_spielstand s using (schueler_id) where t.gegenstand is not null;
select * from ergebnis;
rollback;
