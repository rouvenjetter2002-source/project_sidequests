-- «Als Schüler ansehen»: Die eigene Lehrperson liest genau das, was ihr Schüler sieht. Diese Datei darf mehrmals laufen.
--
-- Damit nichts auseinanderläuft, werden dieselben Funktionen wie beim Schüler benutzt. Dafür gilt INNERHALB dieser einen
-- Abfrage der Schüler als angemeldet – erst nachdem geprüft ist, dass er zur angemeldeten Lehrperson gehört.
-- Es werden nur Lese-Funktionen aufgerufen (hub_kind_spielstand legt höchstens den leeren Spielstand an, wie beim ersten Login).

create or replace function public.hub_ansicht(p_schueler uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := (select auth.uid());
  claims_vorher text := coalesce(current_setting('request.jwt.claims', true), '');
  sub_vorher text := coalesce(current_setting('request.jwt.claim.sub', true), '');
  ergebnis jsonb;
begin
  /* Nur eine Lehrperson, und nur für ihren eigenen Schüler */
  if ich is null
     or not exists (select 1 from public.lehrpersonen l where l.id = ich)
     or not exists (select 1 from public.schueler s where s.id = p_schueler and s.lehrperson_id = ich) then
    raise exception 'kein_eigenes_kind';
  end if;

  perform set_config('request.jwt.claims', json_build_object('sub', p_schueler, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', p_schueler::text, true);

  select jsonb_build_object(
    'kind', (select jsonb_build_object('id', s.id, 'vorname', s.vorname, 'initial', s.initial) from public.schueler s where s.id = p_schueler),
    'stand', (select coalesce(jsonb_agg(jsonb_build_object('thema', t.thema, 'sterne', t.sterne, 'prozent', t.prozent)), '[]'::jsonb)
              from public.themen_stand t where t.schueler_id = p_schueler),
    'grundkurse', to_jsonb(public.hub_meine_grundkurse()),
    'eigene', public.hub_kind_eigene_kurse(),
    'spielstand', (select to_jsonb(x) from public.hub_kind_spielstand() x limit 1),
    'farben', (select coalesce(jsonb_agg(to_jsonb(f)), '[]'::jsonb) from public.hub_kind_fachfarben() f),
    'ausgeblendet', public.hub_kind_ausgeblendet(),
    'kameraden', (select coalesce(jsonb_agg(to_jsonb(k)), '[]'::jsonb) from public.hub_kind_klassenkameraden() k),
    'rang_gesamt', (select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) from public.hub_kind_rangliste('gesamt') r),
    'rang_letzte30', (select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) from public.hub_kind_rangliste('letzte30') r),
    'beitraege', (select coalesce(jsonb_agg(to_jsonb(b)), '[]'::jsonb) from public.hub_kind_beitraege() b)
  ) into ergebnis;

  perform set_config('request.jwt.claims', claims_vorher, true);
  perform set_config('request.jwt.claim.sub', sub_vorher, true);
  return ergebnis;
end;
$$;

revoke execute on function public.hub_ansicht(uuid) from public, anon;
grant execute on function public.hub_ansicht(uuid) to authenticated;
