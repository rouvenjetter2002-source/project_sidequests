-- Truhen: nur verdient, nie gekauft. Die Datenbank vergibt sie und zieht den Inhalt.
-- holz:   alle 3 Quests eines Tages geschafft                 100 bis 300 Coins
-- silber: Wochenziel geschafft (3 Tage)                       800 bis 1'500 Coins, in 15 % auch ein Gegenstand (Wert bis 10'000)
-- gold:   Flamme wird grösser (1, 3, 6, 10 Wochen, danach alle 5; jede Grösse einmal pro Schuljahr)
--                                                             3'000 bis 5'000 Coins, in 50 % auch ein Gegenstand (Wert 5'000 bis 35'000)
-- Gegenstände: nur solche, die das Kind noch nicht hat. Hat es alle, bleibt es bei den Coins.

alter table public.coins_buchungen drop constraint coins_buchungen_grund_check;
alter table public.coins_buchungen add constraint coins_buchungen_grund_check
  check (grund in ('aufgaben', 'hinweis', 'kauf', 'duell', 'lehrperson', 'quiz', 'quest', 'truhe'));

create table public.kind_truhen (
  id bigint generated always as identity primary key,
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  art text not null check (art in ('holz', 'silber', 'gold')),
  -- wofür: jede Truhe gibt es nur einmal
  anlass text not null,
  erhalten timestamptz not null default now(),
  geoeffnet timestamptz,
  coins int,
  gegenstand text,
  unique (schueler_id, art, anlass)
);
alter table public.kind_truhen enable row level security;
revoke all on public.kind_truhen from anon, authenticated;

-- ---------- Vergeben ----------
create function public.hub_intern_truhe_quests()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.belohnt = '{t,t,t}' then
    insert into public.kind_truhen (schueler_id, art, anlass) values (new.schueler_id, 'holz', new.tag::text) on conflict do nothing;
  end if;
  return null;
end;
$$;
create trigger quests_truhe after update of belohnt on public.kind_quests for each row execute function public.hub_intern_truhe_quests();

create function public.hub_intern_truhe_flamme()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  flamme jsonb;
  wochen int;
begin
  if new.richtig <> 10 then return null; end if;
  flamme := public.hub_intern_flamme(new.schueler_id, new.tag);
  if (select count(*) from jsonb_array_elements_text(flamme -> 'tage') t where t::int >= 10) < 3 then return null; end if;
  insert into public.kind_truhen (schueler_id, art, anlass) values (new.schueler_id, 'silber', flamme ->> 'montag') on conflict do nothing;
  if not found then return null; end if;
  wochen := (flamme ->> 'wochen')::int;
  if wochen in (1, 3, 6, 10) or (wochen > 10 and wochen % 5 = 0) then
    -- Schuljahr beginnt im August
    insert into public.kind_truhen (schueler_id, art, anlass)
      values (new.schueler_id, 'gold', wochen || '/' || extract(year from new.tag - interval '7 months')::int) on conflict do nothing;
  end if;
  return null;
end;
$$;
create trigger tage_truhe after insert or update of richtig on public.kind_tage for each row execute function public.hub_intern_truhe_flamme();

-- ---------- Ansehen und öffnen ----------
create function public.hub_truhen()
returns table (id bigint, art text)
language sql
stable
security definer
set search_path = ''
as $$
  select t.id, t.art from public.kind_truhen t
  where t.schueler_id = public.hub_intern_ich_kind() and t.geoeffnet is null
  order by t.erhalten, t.id;
$$;

-- Nochmals öffnen (zum Beispiel nach einem Netzfehler) zeigt denselben Inhalt und zahlt nicht noch einmal
create function public.hub_truhe_oeffnen(p_id bigint)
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
    update public.kind_truhen t set geoeffnet = now(), coins = truhe.coins, gegenstand = truhe.gegenstand where t.id = p_id;
    if truhe.gegenstand is not null then
      update public.kind_spielstand s set besitz = s.besitz || truhe.gegenstand where s.schueler_id = ich;
    end if;
    perform public.hub_intern_coins_buchen(ich, truhe.coins, 'truhe', truhe.art);
  end if;
  select * into stand from public.kind_spielstand s where s.schueler_id = ich;
  return jsonb_build_object('coins', truhe.coins, 'gegenstand', truhe.gegenstand, 'kontostand', stand.coins, 'besitz', to_jsonb(stand.besitz));
end;
$$;

revoke execute on function public.hub_intern_truhe_quests() from public, anon, authenticated;
revoke execute on function public.hub_intern_truhe_flamme() from public, anon, authenticated;
revoke execute on function public.hub_truhen() from public, anon;
grant execute on function public.hub_truhen() to authenticated;
revoke execute on function public.hub_truhe_oeffnen(bigint) from public, anon;
grant execute on function public.hub_truhe_oeffnen(bigint) to authenticated;
