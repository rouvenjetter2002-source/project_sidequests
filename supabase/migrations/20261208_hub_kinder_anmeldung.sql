-- Anmeldung der Kinder: Zu einem Klassen-Code die Namen der Klasse holen (ohne Anmeldung erlaubt).
-- Liefert NUR Klassenname, Vorname, Nachnamen-Anfang und Benutzername. Nie Passwörter oder Fortschritte.
-- (Bereits in Supabase eingespielt am 8.12.2026. Diese Datei ist die Kopie fürs Repo.)
create or replace function public.hub_klasse_per_code(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  code_sauber text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  klasse record;
begin
  if char_length(code_sauber) <> 6 then
    return null;
  end if;
  select k.id, k.name into klasse from public.klassen k where k.code = code_sauber;
  if not found then
    return null;
  end if;
  return jsonb_build_object(
    'name', klasse.name,
    'kinder', coalesce((
      select jsonb_agg(jsonb_build_object('vorname', s.vorname, 'initial', s.initial, 'benutzername', s.benutzername)
                       order by lower(s.vorname), s.initial, s.benutzername)
      from public.klassen_schueler ks
      join public.schueler s on s.id = ks.schueler_id
      where ks.klasse_id = klasse.id
    ), '[]'::jsonb)
  );
end;
$$;

revoke execute on function public.hub_klasse_per_code(text) from public;
grant execute on function public.hub_klasse_per_code(text) to anon, authenticated;
