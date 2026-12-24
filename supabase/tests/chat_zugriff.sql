begin;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, encrypted_password)
select ('00000000-0000-0000-0000-0000000000' || x)::uuid,'00000000-0000-0000-0000-000000000000','authenticated','authenticated',
  case when x like 'a%' then 'test-' || x || '@beispiel.invalid' else 'testkind' || x || '@schueler.sidequests.invalid' end,
  case when x like 'a%' then '{"rolle":"lehrperson","vorname":"Anna","nachname":"Test"}' else '{}' end::jsonb,
  case when x like 'a%' then '{}' else '{"rolle":"schueler"}' end::jsonb, now(), now(), 'x'
from unnest(array['a1','a2','c1','c2','c3','c4']) x;
insert into public.klassen (id, lehrperson_id, name) values ('00000000-0000-0000-0000-00000000aa01','00000000-0000-0000-0000-0000000000a1','Test 5b');
select public.hub_intern_schueler_speichern(('00000000-0000-0000-0000-0000000000c' || i)::uuid,'00000000-0000-0000-0000-0000000000a1','Testkind','P','testkind' || chr(96 + i) || '.p','abcde234','{00000000-0000-0000-0000-00000000aa01}') from generate_series(1, 4) i;
create function pg_temp.als(wer text) returns void language sql as $f$ select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000' || wer || '","role":"authenticated"}', true) $f$;
set local role authenticated;
do $$
declare
 k uuid:='00000000-0000-0000-0000-00000000aa01';
 a uuid:='00000000-0000-0000-0000-0000000000c1';
 d text:=a||'/'||k||'/'||a||'/'||gen_random_uuid()||'.png';
 n bigint;
 w uuid;
begin
 perform pg_temp.als('a1');
 assert not public.chat_schalter(k);
 assert public.chat_schalter(k,true);
 perform pg_temp.als('c1');
 assert public.chat_datei(d,true);
 n:=(public.chat_dialog(k,a,'Frage','1+2',d)->0->>'id')::bigint;
 /* Die Aufgabe mit dem Stand des Kindes kommt mit; Unsinn wird abgelehnt */
 n:=(public.chat_dialog(k,a,'Warum?','1+2',p_ansicht=>'{"level":2,"aufgabe":{"frage":"1+2","themaId":"m2","vorlage":"plus"},"stand":{"eingabeZahl":"4"}}')->1->>'id')::bigint;
 assert public.chat_dialog(k,a)->1->'ansicht'->'stand'->>'eingabeZahl'='4';
 begin
   perform public.chat_dialog(k,a,'Unsinn','x',p_ansicht=>'[1]');
   raise exception 'Unsinn möglich';
 exception when check_violation then null; end;
 perform pg_temp.als('c2');
 assert not public.chat_datei(d,false);
 begin
   perform public.chat_dialog(k,a,'Fremdzugriff');
   raise exception 'Fremdzugriff möglich';
 exception when others then assert sqlerrm='Kein Zugriff'; end;
 perform pg_temp.als('a2');
 assert not public.chat_datei(d,false);
 assert public.chat_liste()='[]';
 perform pg_temp.als('a1');
 assert public.chat_datei(d,false);
 assert public.chat_liste()->0->>'neu'='true';
 assert public.chat_liste()->0->>'wartet'='true';
 assert public.chat_liste()->0->>'online'='false';
 assert public.chat_liste()->0->>'aufgabe_art'='m2|2|plus';
 perform public.chat_dialog(k,a,gesehen=>n,fertig=>true);
 assert public.chat_liste()->0->>'neu'='false';
 assert public.chat_liste()->0->>'erledigt'='true';
 assert public.chat_liste()->0->>'wartet'='false';
 assert public.chat_liste()->0->>'aufgabe_art' is null;
 perform public.chat_dialog(k,a,'Antwort');
 assert public.chat_liste()->0->>'von_mir'='true';
 /* Nach der Antwort zählt die alte Aufgabe nicht mehr, auch wenn das Kind weiterschreibt */
 perform pg_temp.als('c1');
 perform public.chat_dialog(k,a,'Danke');
 perform pg_temp.als('a1');
 assert public.chat_liste()->0->>'wartet'='true';
 assert public.chat_liste()->0->>'aufgabe_art' is null;
 /* Eigene Bilder und PDF gehen nicht mehr */
 begin
   perform public.chat_dialog(k,a,'Bild',anhang=>'00000000-0000-0000-0000-0000000000a1/'||k||'/'||a||'/'||gen_random_uuid()||'.png');
   raise exception 'Lehrperson konnte ein Bild schicken';
 exception when others then assert sqlerrm='Ungültige Nachricht'; end;
 perform pg_temp.als('c1');
 begin
   perform public.chat_dialog(k,a,'Bild',null,a||'/'||k||'/'||a||'/'||gen_random_uuid()||'.png');
   raise exception 'Kind konnte ein eigenes Bild schicken';
 exception when others then assert sqlerrm='Ungültige Nachricht'; end;
 begin
   perform public.chat_dialog(k,a,'PDF','1+2',a||'/'||k||'/'||a||'/'||gen_random_uuid()||'.pdf');
   raise exception 'PDF möglich';
 exception when others then assert sqlerrm='Ungültige Nachricht'; end;
 perform pg_temp.als('a1');
 /* Whiteboard: nur die Lehrperson schickt es, nur dieses Kind liest es, immer der neuste Stand */
 insert into public.klassen_whiteboards(klasse_id,name) values(k,'Für Testkind') returning id into w;
 perform pg_temp.als('c1');
 begin
   perform public.chat_dialog(k,a,'Tafel',p_tafel=>w);
   raise exception 'Kind konnte ein Whiteboard schicken';
 exception when others then assert sqlerrm='Ungültiges Whiteboard'; end;
 begin
   perform public.chat_tafel(k,a,w);
   raise exception 'Nicht geschicktes Blatt lesbar';
 exception when others then assert sqlerrm='Kein Zugriff'; end;
 perform pg_temp.als('a1');
 begin
   perform public.chat_dialog(k,a,'Tafel',p_tafel=>gen_random_uuid());
   raise exception 'Fremdes Blatt möglich';
 exception when others then assert sqlerrm='Ungültiges Whiteboard'; end;
 assert public.chat_dialog(k,a,'Tafel',p_tafel=>w)->-1->>'tafel'=w::text;
 update public.klassen_whiteboards set inhalt='[2]' where id=w;
 perform pg_temp.als('c1');
 assert public.chat_tafel(k,a,w)->'teile'='[2]';
 assert not public.chat_tafel(k,a,w,(public.chat_tafel(k,a,w)->>'zeit')::timestamptz) ? 'teile';
 assert not exists(select from public.klassen_whiteboards where id=w);
 perform pg_temp.als('c2');
 begin
   perform public.chat_tafel(k,a,w);
   raise exception 'Anderes Kind liest mit';
 exception when others then assert sqlerrm='Kein Zugriff'; end;
 begin
   perform public.chat_tafel(k,'00000000-0000-0000-0000-0000000000c2',w);
   raise exception 'Anderes Kind liest über das eigene Gespräch';
 exception when others then assert sqlerrm='Kein Zugriff'; end;
 perform pg_temp.als('a1');
 delete from public.klassen_whiteboards where id=w;
 assert public.chat_tafel(k,a,w) is null;
 perform public.chat_schalter(k,false);
 assert not public.chat_datei(d,false);
 assert public.chat_liste()='[]';
end $$;
select 'GEPRUEFT: chat';
rollback;
