-- Runden sicher speichern: Fällt das Internet am Ende einer Runde aus, schickt der Browser das Ergebnis später nochmals.
-- Jede Runde hat eine eigene Kennung. Kommt dieselbe Runde zweimal an, zählt sie nur einmal (sonst gäbe es zwei Sterne).

create table public.runden_kennungen (
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  kennung uuid not null,
  ergebnis jsonb not null,
  coins int not null default 0,
  erstellt_am timestamptz not null default now(),
  primary key (schueler_id, kennung)
);
alter table public.runden_kennungen enable row level security;
revoke all on public.runden_kennungen from public, anon, authenticated;
comment on table public.runden_kennungen is 'Schon gespeicherte Runden (Kennung vom Browser), damit nichts doppelt zählt. Zugriff nur über hub_runde_melden.';

-- p_sterne_vorher: so viele Sterne hatte das Kind im Thema, als es die Runde spielte. Hat es inzwischen mehr, gibt diese Runde keinen Stern mehr.
-- p_coins: Coins aus Aufgaben dieser Runde, die ohne Internet nicht gutgeschrieben wurden (höchstens 11 pro Aufgabe und 500 pro Tag).
create function public.hub_runde_melden(
  p_kennung uuid, p_sterne_vorher int, p_coins int,
  p_fach text, p_thema text, p_richtig int, p_gesamt int, p_hinweise int, p_nachtraeglich int,
  p_fehler jsonb default '[]'::jsonb
)
returns table (sterne int, prozent int, stern boolean, bonus int, bonus_ab date)
language plpgsql
volatile
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  ich uuid := public.hub_intern_ich_kind();
  schon jsonb;
  jetzt int;
  gutschrift int;
  r record;
begin
  if p_kennung is null or p_sterne_vorher is null or p_coins is null or p_coins < 0 then
    raise exception 'ungueltige_runde';
  end if;
  -- Ein Kind nach dem anderen: Zwei gleiche Meldungen zur selben Zeit können sich nicht überholen
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(ich::text, 20270217));

  select k.ergebnis into schon from public.runden_kennungen k where k.schueler_id = ich and k.kennung = p_kennung;
  if found then
    return query select (schon ->> 'sterne')::int, (schon ->> 'prozent')::int, (schon ->> 'stern')::boolean, (schon ->> 'bonus')::int, (schon ->> 'bonus_ab')::date;
    return;
  end if;

  select t.sterne into jetzt from public.themen_stand t where t.schueler_id = ich and t.thema = p_thema;
  select * into r from public.hub_runde_speichern(p_fach, p_thema, p_richtig, p_gesamt, p_hinweise,
    case when coalesce(jetzt, 0) > p_sterne_vorher then greatest(p_nachtraeglich, 1) else p_nachtraeglich end, p_fehler);

  select least(p_coins, 11 * p_gesamt, greatest(0, 500 - coalesce(sum(k.coins), 0)::int)) into gutschrift
    from public.runden_kennungen k where k.schueler_id = ich and k.erstellt_am > now() - interval '1 day';
  if gutschrift > 0 then
    perform public.hub_intern_spielstand(ich);
    perform public.hub_intern_coins_buchen(ich, gutschrift, 'aufgaben', null);
  end if;

  insert into public.runden_kennungen (schueler_id, kennung, ergebnis, coins) values (ich, p_kennung, to_jsonb(r), gutschrift);
  -- Alte Kennungen braucht es nicht mehr (der Browser hebt Runden höchstens 14 Tage auf)
  delete from public.runden_kennungen k where k.schueler_id = ich and k.erstellt_am < now() - interval '30 days';

  return query select r.sterne, r.prozent, r.stern, r.bonus, r.bonus_ab;
end;
$$;
revoke execute on function public.hub_runde_melden(uuid, int, int, text, text, int, int, int, int, jsonb) from public, anon;
grant execute on function public.hub_runde_melden(uuid, int, int, text, text, int, int, int, int, jsonb) to authenticated;
