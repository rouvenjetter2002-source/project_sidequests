-- In einer leeren lokalen Testdatenbank mit psql aus dem Projektordner ausführen.
begin;
create role anon;
create role authenticated;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$select current_setting('app.account')::uuid$$;
create table public.klassen(id uuid primary key, lehrperson_id uuid, name text);
create table public.klassen_schueler(klasse_id uuid, schueler_id uuid, primary key(klasse_id,schueler_id));
insert into public.klassen values (md5('a')::uuid, md5('leitung')::uuid,'Mathe');
insert into public.klassen_schueler values(md5('a')::uuid,md5('1')::uuid);
\i supabase/migrations/20270122_whiteboard_live.sql
set role authenticated;
do $$
declare
  k uuid:=md5('a')::uuid;
  s uuid:=gen_random_uuid();
  rechte uuid[]:=array[md5('1')::uuid,md5('2')::uuid];
  nr text;
begin
  perform set_config('app.account',md5('leitung'),true);
  perform tafel_senden(k,s,'start','{"teile":[]}', '{}','{}');
  perform set_config('app.account',md5('1'),true);
  assert tafel_sehen(s,0)->0->'bild'='{"teile":[]}'::jsonb;
  assert tafel_sehen(s,1)->0->'bild'='null'::jsonb;
  begin
    perform tafel_zeichnen(s,'[1,2]');
    raise exception 'Ohne Stift gezeichnet';
  exception when raise_exception then assert sqlerrm='Zeichnen nicht möglich'; end;
  perform set_config('app.account',md5('leitung'),true);
  perform tafel_senden(k,s,'sync',null,rechte,'{}');
  perform set_config('app.account',md5('2'),true);
  assert tafel_sehen(s,0)='[]'::jsonb;
  perform set_config('app.account',md5('1'),true);
  nr:=tafel_zeichnen(s,'[1,2]');
  perform tafel_zeichnen(s,'[3,4]');
  perform set_config('app.account',md5('leitung'),true);
  assert jsonb_array_length(tafel_senden(k,s,'sync',null,'{}',array[nr]))=1;
  perform set_config('app.account',md5('1'),true);
  assert tafel_sehen(s,0)->0->>'stift'='false';
  perform set_config('app.account',md5('leitung'),true);
  perform tafel_senden(k,s,'ende',null,'{}','{}');
  perform set_config('app.account',md5('1'),true);
  assert tafel_sehen(s,0)='[]'::jsonb;
end $$;
rollback;
