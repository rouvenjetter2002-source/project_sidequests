-- Prüft hub_quiz_starten_fragen (Live-Quiz mit Aufgaben der Grundkurse). Ändert nichts (alles wird zurückgenommen).
-- Jede Zeile im Ergebnis soll in der Spalte «ok» true zeigen; die letzte Zeile fasst zusammen.
begin;
create temp table ergebnis(test text, ok boolean) on commit drop;
grant all on ergebnis to authenticated;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
values ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-a@beispiel.invalid','{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}','{}',now(),now(),'x'),
       ('00000000-0000-0000-0000-0000000000a2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','test-b@beispiel.invalid','{"rolle":"lehrperson","vorname":"Bernd","nachname":"Test"}','{}',now(),now(),'x');
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
do $$ begin perform public.hub_quiz_starten_fragen('00000000-0000-0000-0000-00000000aa01','Mathe: Brüche',20,'[{"frage":"Wie viel ist {1|2} + {1|4}?","antworten":["{3|4}","{2|6}"],"richtig":0,"bild":{"svg":"<svg/>","alt":"Kreis"}},{"frage":"Zweite","antworten":["a","b"],"richtig":1,"bild":null}]'); insert into ergebnis values ('Gültige Fragen werden angenommen', true);
 exception when others then insert into ergebnis values ('Gültige Fragen werden angenommen', false); end $$;
do $$ begin perform public.hub_quiz_starten_fragen('00000000-0000-0000-0000-00000000aa01','x',20,'[{"frage":"a","antworten":["a","b"],"richtig":2}]'); insert into ergebnis values ('Richtige Antwort ausserhalb', false);
 exception when others then insert into ergebnis values ('Richtige Antwort ausserhalb', sqlerrm = 'ungueltige_angaben'); end $$;
do $$ begin perform public.hub_quiz_starten_fragen('00000000-0000-0000-0000-00000000aa01','x',20,'[{"frage":"a","antworten":["a"],"richtig":0}]'); insert into ergebnis values ('Nur 1 Antwort', false);
 exception when others then insert into ergebnis values ('Nur 1 Antwort', sqlerrm = 'ungueltige_angaben'); end $$;
do $$ begin perform public.hub_quiz_starten_fragen('00000000-0000-0000-0000-00000000aa01','x',20,'[]'); insert into ergebnis values ('Keine Fragen', false);
 exception when others then insert into ergebnis values ('Keine Fragen', sqlerrm = 'ungueltige_angaben'); end $$;
do $$ begin perform public.hub_quiz_starten_fragen('00000000-0000-0000-0000-00000000aa01','x',20,'[{"frage":"a","antworten":["a","b"],"richtig":0,"bild":{"alt":"x","url":"http://boese"}}]'); insert into ergebnis values ('Fremdes Bild verboten', false);
 exception when others then insert into ergebnis values ('Fremdes Bild verboten', sqlerrm = 'ungueltige_angaben'); end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',true);
do $$ begin perform public.hub_quiz_starten_fragen('00000000-0000-0000-0000-00000000aa01','x',20,'[{"frage":"a","antworten":["a","b"],"richtig":0}]'); insert into ergebnis values ('Fremde Klasse', false);
 exception when others then insert into ergebnis values ('Fremde Klasse', sqlerrm in ('klasse_unbekannt','keine_lehrperson')); end $$;
reset role;
select test, ok from ergebnis where not ok union all select 'GEPRUEFT: ' || count(*), bool_and(ok) from ergebnis;
rollback;
