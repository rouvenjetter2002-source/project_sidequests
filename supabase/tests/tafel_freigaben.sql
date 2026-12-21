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
grant select on public.klassen to authenticated; grant usage on schema auth to authenticated;
\i supabase/migrations/20270117_hub_whiteboard.sql
\i supabase/migrations/20270123_tafel_freigaben.sql
insert into public.klassen_whiteboards(id,klasse_id,name,inhalt) values(md5('blatt')::uuid,md5('a')::uuid,'Brüche','[1]');
set role authenticated;
do $$
declare
  b uuid:=md5('blatt')::uuid;
begin
  perform set_config('app.account',md5('1'),true);
  assert tafel_nachlesen(null,b)='[]'::jsonb;
  begin
    perform tafel_freigeben(b,'{}');
    raise exception 'Schüler konnte freigeben';
  exception when raise_exception then assert sqlerrm='Keine Berechtigung'; end;
  perform set_config('app.account',md5('leitung'),true);
  perform tafel_freigeben(b,'{}');
  update public.klassen_whiteboards set inhalt='[2]' where id=b;
  assert tafel_nachlesen(md5('a')::uuid,null)->0->'bild'='null'::jsonb;
  perform set_config('app.account',md5('2'),true);
  assert tafel_nachlesen(null,b)='[]'::jsonb;
  perform set_config('app.account',md5('1'),true);
  assert tafel_nachlesen(null,b)->0->'bild'->'teile'='[1]'::jsonb;
  perform set_config('app.account',md5('leitung'),true);
  perform tafel_freigeben(b,'{}');
  assert tafel_nachlesen(md5('a')::uuid,b)->0->'bild'->'teile'='[2]'::jsonb;
  perform tafel_freigeben(b,null);
  perform set_config('app.account',md5('1'),true);
  assert tafel_nachlesen(null,b)='[]'::jsonb;
end $$;
rollback;
