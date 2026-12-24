-- Live-Quiz: «Zuletzt gespielt» auf jedem Gerät. Die Auswahl (Klasse, Thema, Zeit …) steht jetzt beim Quiz statt nur im Browser.
alter table public.quizze add column auswahl jsonb;

create function public.hub_quiz_auswahl_setzen(p_quiz uuid, p_auswahl jsonb)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if p_auswahl is null or jsonb_typeof(p_auswahl) <> 'object' or octet_length(p_auswahl::text) > 4000 then
    raise exception 'ungueltige_angaben';
  end if;
  update public.quizze set auswahl = p_auswahl
    where id = p_quiz and lehrperson_id = auth.uid() and status <> 'ende';
  if not found then raise exception 'quiz_unbekannt'; end if;
end;
$$;
revoke execute on function public.hub_quiz_auswahl_setzen(uuid, jsonb) from public, anon;
grant execute on function public.hub_quiz_auswahl_setzen(uuid, jsonb) to authenticated;

-- Die letzten fünf gespielten Quiz der Lehrperson, jedes Quiz pro Klasse nur einmal
create function public.hub_quiz_zuletzt()
returns table (titel text, klasse text, anzahl int, zeit timestamptz, auswahl jsonb)
language sql
stable
security definer
set search_path = ''
as $$
  select x.thema_name, x.name, x.anzahl, x.erstellt_am, x.auswahl
  from (
    select distinct on (q.klasse_id, q.thema_name) q.thema_name, k.name, q.anzahl, q.erstellt_am, q.auswahl
    from public.quizze q join public.klassen k on k.id = q.klasse_id
    where q.lehrperson_id = (select auth.uid()) and k.lehrperson_id = q.lehrperson_id and q.nr >= 0 and q.auswahl is not null
    order by q.klasse_id, q.thema_name, q.erstellt_am desc
  ) x
  order by x.erstellt_am desc
  limit 5;
$$;
revoke execute on function public.hub_quiz_zuletzt() from public, anon;
grant execute on function public.hub_quiz_zuletzt() to authenticated;
