-- In Truhen liegen nur noch gewöhnliche Gegenstände (nie selten, episch oder legendär).
-- Coins, Chancen (Silber 15 %, Gold 50 %) und Booster bleiben gleich. Die alten Wertgrenzen fallen weg:
-- Gewöhnliche Gegenstände kosten höchstens 3'000 Coins, in Gold (früher ab 5'000) läge sonst nie einer.
-- Ein neuer gewöhnlicher Gegenstand braucht in seiner Migration auch in_truhen = true (src/api/truhen.test.ts prüft das).

alter table public.shop_preise add column in_truhen boolean not null default false;
update public.shop_preise set in_truhen = true where gegenstand in (
  'figur-katze',
  'figur-roboter',
  'figur-pinguin',
  'fortschritt-weg',
  'hintergrund-strand',
  'hintergrund-wiese',
  'hintergrund-weizenfeld',
  'hintergrund-herbstsee',
  'hintergrund-wintertal',
  'namen-neon',
  'effekt-konfetti',
  'emote-lachen',
  'emote-herz',
  'emote-feuer',
  'sound-arcade'
);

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
          and p.gegenstand not in (select v.gegenstand from public.hub_intern_verborgen(ich) v)
          and p.in_truhen -- nur gewöhnliche Gegenstände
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
