-- «Als Schüler ansehen»: nur die eigene Lehrperson darf. Ändert nichts (rollback).
begin;
create temp table pruef(name text, ok boolean) on commit drop;
grant all on pruef to authenticated, anon;
select set_config('p.kind', s.id::text, true), set_config('p.lp', s.lehrperson_id::text, true)
  from public.schueler s join public.klassen_schueler ks on ks.schueler_id = s.id limit 1;
select set_config('p.anderes', coalesce((select id::text from public.schueler where id::text <> current_setting('p.kind') limit 1), current_setting('p.kind')), true);
set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', current_setting('p.lp'), 'role', 'authenticated')::text, true);
insert into pruef select 'Eigene Lehrperson sieht Stand, Spielstand und Name',
  a -> 'kind' ->> 'id' = current_setting('p.kind') and a -> 'spielstand' ? 'coins' and jsonb_typeof(a -> 'beitraege') = 'array'
  from (select public.hub_ansicht(current_setting('p.kind')::uuid) a) x;
insert into pruef select 'Danach ist wieder die Lehrperson angemeldet', auth.uid()::text = current_setting('p.lp');
select set_config('request.jwt.claims', json_build_object('sub', current_setting('p.anderes'), 'role', 'authenticated')::text, true);
do $$ begin
  perform public.hub_ansicht(current_setting('p.kind')::uuid);
  insert into pruef values ('Ein anderer Schüler wird abgewiesen', false);
exception when others then insert into pruef values ('Ein anderer Schüler wird abgewiesen', true); end $$;
select set_config('request.jwt.claims', json_build_object('sub', current_setting('p.kind'), 'role', 'authenticated')::text, true);
do $$ begin
  perform public.hub_ansicht(current_setting('p.kind')::uuid);
  insert into pruef values ('Der Schüler selbst wird abgewiesen', false);
exception when others then insert into pruef values ('Der Schüler selbst wird abgewiesen', true); end $$;
select set_config('request.jwt.claims', json_build_object('sub', gen_random_uuid(), 'role', 'authenticated')::text, true);
do $$ begin
  perform public.hub_ansicht(current_setting('p.kind')::uuid);
  insert into pruef values ('Eine fremde Person wird abgewiesen', false);
exception when others then insert into pruef values ('Eine fremde Person wird abgewiesen', true); end $$;
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
do $$ begin
  perform public.hub_ansicht(current_setting('p.kind')::uuid);
  insert into pruef values ('Ohne Anmeldung abgewiesen', false);
exception when others then insert into pruef values ('Ohne Anmeldung abgewiesen', true); end $$;
reset role;
select * from pruef;
rollback;
