-- Coin-Booster: Die nächsten 30 richtigen Aufgaben geben doppelte (×2) oder dreifache (×3) Coins.
-- ×2: die schwere Quest des Tages geschafft. ×3: in jeder vierten Goldtruhe.
-- * Das Kind startet ihn selbst. Es läuft immer nur einer, höchstens 3 liegen bereit (sonst kommt kein neuer dazu).
-- * Nur Aufgaben zählen: Truhen, Quests, Duelle und Live-Quiz werden nicht vervielfacht.

create table public.kind_booster (
  id bigint generated always as identity primary key,
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  faktor int not null check (faktor in (2, 3)),
  -- wofür: jeden Booster gibt es nur einmal
  anlass text not null,
  rest int not null default 30 check (rest between 0 and 30),
  erhalten timestamptz not null default now(),
  gestartet timestamptz,
  unique (schueler_id, anlass)
);
create unique index kind_booster_einer_laeuft on public.kind_booster (schueler_id) where gestartet is not null and rest > 0;
alter table public.kind_booster enable row level security;
revoke all on public.kind_booster from anon, authenticated;
alter table public.kind_truhen add column booster int;

-- ---------- Vergeben ----------
create function public.hub_intern_booster_geben(p_kind uuid, p_faktor int, p_anlass text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.kind_booster b where b.schueler_id = p_kind and b.gestartet is null) >= 3 then return false; end if;
  insert into public.kind_booster (schueler_id, faktor, anlass) values (p_kind, p_faktor, p_anlass) on conflict do nothing;
  return found;
end;
$$;

create function public.hub_intern_booster_quest()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.belohnt[3] and not old.belohnt[3] then
    perform public.hub_intern_booster_geben(new.schueler_id, 2, 'quest/' || new.tag);
  end if;
  return null;
end;
$$;
create trigger quests_booster after update of belohnt on public.kind_quests for each row execute function public.hub_intern_booster_quest();

create or replace function public.hub_truhe_oeffnen(p_id bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  truhe public.kind_truhen;
  stand public.kind_spielstand;
  ton boolean;
begin
  select * into truhe from public.kind_truhen t where t.id = p_id and t.schueler_id = ich for update;
  if not found then return null; end if;
  if truhe.geoeffnet is null then
    perform public.hub_intern_spielstand(ich);
    select * into stand from public.kind_spielstand s where s.schueler_id = ich for update;
    truhe.coins := case truhe.art
      when 'holz' then 100 + 10 * floor(random() * 21)::int
      when 'silber' then 800 + 50 * floor(random() * 15)::int
      else 3000 + 100 * floor(random() * 21)::int end;
    if random() < (case truhe.art when 'silber' then 0.15 when 'gold' then 0.5 else 0 end) then
      -- Sind Töne in der Klasse ausgeschaltet, gibt es keine Sound-Pakete
      select coalesce(bool_and(k.sounds_erlaubt), true) into ton
        from public.klassen_schueler ks join public.klassen k on k.id = ks.klasse_id where ks.schueler_id = ich;
      select p.gegenstand into truhe.gegenstand from public.shop_preise p
        where p.quelle = 'shop' and p.gegenstand <> all (stand.besitz)
          and p.gegenstand not in ('namen-minze', 'namen-feuer', 'namen-regenbogen') -- alte Einträge, die es im Shop nicht mehr gibt
          and (ton or p.kategorie <> 'sound')
          and p.preis between case truhe.art when 'gold' then 5000 else 1 end and case truhe.art when 'gold' then 35000 else 10000 end
        order by random() limit 1;
    end if;
    if truhe.art = 'gold' and random() < 0.25 and public.hub_intern_booster_geben(ich, 3, 'truhe/' || truhe.id) then
      truhe.booster := 3;
    end if;
    update public.kind_truhen t set geoeffnet = now(), coins = truhe.coins, gegenstand = truhe.gegenstand, booster = truhe.booster where t.id = p_id;
    if truhe.gegenstand is not null then
      update public.kind_spielstand s set besitz = s.besitz || truhe.gegenstand where s.schueler_id = ich;
    end if;
    perform public.hub_intern_coins_buchen(ich, truhe.coins, 'truhe', truhe.art);
  end if;
  select * into stand from public.kind_spielstand s where s.schueler_id = ich;
  return jsonb_build_object('coins', truhe.coins, 'gegenstand', truhe.gegenstand, 'booster', truhe.booster, 'kontostand', stand.coins, 'besitz', to_jsonb(stand.besitz));
end;
$$;

-- ---------- Ansehen und starten ----------
create function public.hub_booster()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'aktiv', (select jsonb_build_object('faktor', b.faktor, 'rest', b.rest) from public.kind_booster b
      where b.schueler_id = ich.id and b.gestartet is not null and b.rest > 0),
    'bereit', coalesce((select jsonb_agg(b.faktor order by b.faktor, b.id) from public.kind_booster b
      where b.schueler_id = ich.id and b.gestartet is null), '[]'))
  from (select public.hub_intern_ich_kind() as id) ich;
$$;

-- Den ältesten Booster dieser Art starten. Läuft schon einer oder ist keiner da, ändert sich nichts.
create function public.hub_booster_starten(p_faktor int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
begin
  perform public.hub_intern_spielstand(ich);
  perform 1 from public.kind_spielstand s where s.schueler_id = ich for update;
  if not exists (select 1 from public.kind_booster b where b.schueler_id = ich and b.gestartet is not null and b.rest > 0) then
    update public.kind_booster set gestartet = now()
      where id = (select b.id from public.kind_booster b where b.schueler_id = ich and b.gestartet is null and b.faktor = p_faktor order by b.id limit 1);
  end if;
  return public.hub_booster();
end;
$$;

-- ---------- Coins für eine Aufgabe: Läuft ein Booster, zählt er mit und verbraucht eine Aufgabe ----------
create or replace function public.hub_coins_aufgabe(p_coins int)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  stand public.kind_spielstand;
  mal int;
begin
  if p_coins is null or p_coins < 0 or p_coins > 11 then
    raise exception 'ungueltige_coins';
  end if;
  stand := public.hub_intern_spielstand(ich);
  if p_coins = 0 or (stand.letzte_aufgabe is not null and stand.letzte_aufgabe > now() - interval '1 second') then
    return stand.coins;
  end if;
  update public.kind_spielstand set letzte_aufgabe = now() where schueler_id = ich;
  update public.kind_booster b set rest = b.rest - 1
    where b.schueler_id = ich and b.gestartet is not null and b.rest > 0 returning b.faktor into mal;
  return public.hub_intern_coins_buchen(ich, p_coins * coalesce(mal, 1), 'aufgaben', null);
end;
$$;

revoke execute on function public.hub_intern_booster_geben(uuid, int, text) from public, anon, authenticated;
revoke execute on function public.hub_intern_booster_quest() from public, anon, authenticated;
revoke execute on function public.hub_booster() from public, anon;
grant execute on function public.hub_booster() to authenticated;
revoke execute on function public.hub_booster_starten(int) from public, anon;
grant execute on function public.hub_booster_starten(int) to authenticated;
