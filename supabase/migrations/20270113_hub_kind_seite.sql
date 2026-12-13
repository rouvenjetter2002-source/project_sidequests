-- Seite eines Schülers: die Runden mit Level und Dauer (für Kennzahlen, Diagramm und Verlauf). Darf mehrmals laufen.

create or replace function public.hub_kind_runden_voll(p_schueler uuid, p_limit int default 1000)
returns table (fach text, thema text, richtig int, gesamt int, stern boolean, fehler jsonb, zeit timestamptz, stufe int, sekunden int)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  if not exists (select 1 from public.schueler s where s.id = p_schueler and s.lehrperson_id = (select auth.uid())) then
    raise exception 'kein_eigenes_kind';
  end if;
  return query
    select r.fach, r.thema, r.richtig, r.gesamt, r.stern, r.fehler, r.erstellt_am, r.stufe::int, r.sekunden::int
    from public.runden r where r.schueler_id = p_schueler
    order by r.erstellt_am desc limit least(greatest(p_limit, 1), 2000);
end;
$$;
revoke execute on function public.hub_kind_runden_voll(uuid, int) from public, anon;
grant execute on function public.hub_kind_runden_voll(uuid, int) to authenticated;
