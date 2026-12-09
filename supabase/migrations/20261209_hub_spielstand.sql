-- Spielstand der Kinder: Coins, Shop, Ausrüstung, Duelle, Lernstand und Klassen-Einstellungen.
-- Alles, was bisher nur im Browser lag, steht jetzt hier.
-- Coins und Besitz ändert nur die Datenbank selbst (über die Funktionen unten), nie das Kind direkt.

-- 1) Eine Zeile pro Kind
create table public.kind_spielstand (
  schueler_id uuid primary key references public.schueler(id) on delete cascade,
  coins int not null default 0 check (coins >= 0),
  -- Gekaufte Gegenstände (Nummern aus der Preisliste)
  besitz text[] not null default '{}',
  -- Was das Kind trägt, pro Bereich: {"figur": "figur-katze", ...}
  ausruestung jsonb not null default '{}' check (jsonb_typeof(ausruestung) = 'object'),
  -- Lernstand, den das Programm verwaltet (Lektionen, Lernziele, zuletzt, Erklärungen, Übungstage ...)
  lernstand jsonb not null default '{}' check (jsonb_typeof(lernstand) = 'object'),
  -- Wann zuletzt Coins für eine Aufgabe gutgeschrieben wurden (Schutz vor zu schnellen Gutschriften)
  letzte_aufgabe timestamptz,
  geaendert timestamptz not null default now()
);

alter table public.kind_spielstand enable row level security;

create policy "spielstand_lesen" on public.kind_spielstand
  for select to authenticated using (
    schueler_id = (select auth.uid())
    or exists (select 1 from public.schueler s where s.id = schueler_id and s.lehrperson_id = (select auth.uid()))
  );

revoke all on public.kind_spielstand from anon, authenticated;
grant select on public.kind_spielstand to authenticated;

-- 2) Kontoauszug: jede Änderung der Coins (ausser Aufgaben, die stehen gesammelt pro Tag)
create table public.coins_buchungen (
  id bigint generated always as identity primary key,
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  betrag int not null,
  grund text not null check (grund in ('aufgaben', 'hinweis', 'kauf', 'duell', 'lehrperson')),
  bemerkung text check (char_length(bemerkung) <= 100),
  tag date not null default current_date,
  zeit timestamptz not null default now()
);
create index coins_buchungen_kind on public.coins_buchungen (schueler_id, zeit desc);
-- Gutschriften für Aufgaben: eine Zeile pro Kind und Tag
create unique index coins_buchungen_aufgaben_tag on public.coins_buchungen (schueler_id, tag) where grund = 'aufgaben';

alter table public.coins_buchungen enable row level security;

create policy "buchungen_lesen" on public.coins_buchungen
  for select to authenticated using (
    schueler_id = (select auth.uid())
    or exists (select 1 from public.schueler s where s.id = schueler_id and s.lehrperson_id = (select auth.uid()))
  );

revoke all on public.coins_buchungen from anon, authenticated;
grant select on public.coins_buchungen to authenticated;

-- 3) Preisliste des Shops (gleich wie im Programm, src/api/garderobe.ts)
create table public.shop_preise (
  gegenstand text primary key,
  kategorie text not null,
  quelle text not null check (quelle in ('basis', 'shop', 'lootbox')),
  preis int not null check (preis >= 0)
);

alter table public.shop_preise enable row level security;
create policy "preise_lesen" on public.shop_preise for select to authenticated using (true);
revoke all on public.shop_preise from anon, authenticated;
grant select on public.shop_preise to authenticated;

insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('figur-platzhalter', 'figur', 'basis', 0),
  ('figur-katze', 'figur', 'shop', 250),
  ('figur-roboter', 'figur', 'shop', 250),
  ('figur-steingolem', 'figur', 'shop', 1500),
  ('figur-adler', 'figur', 'shop', 3000),
  ('fortschritt-leiste', 'fortschritt', 'basis', 0),
  ('fortschritt-weg', 'fortschritt', 'shop', 150),
  ('hintergrund-schlicht', 'hintergrund', 'basis', 0),
  ('hintergrund-himmelstor', 'hintergrund', 'shop', 800),
  ('hintergrund-tiefsee', 'hintergrund', 'shop', 400),
  ('hintergrund-uhrwerk', 'hintergrund', 'shop', 800),
  ('hintergrund-sturm', 'hintergrund', 'shop', 1600),
  ('hintergrund-stadt', 'hintergrund', 'shop', 400),
  ('hintergrund-eishoehle', 'hintergrund', 'shop', 400),
  ('hintergrund-duenen', 'hintergrund', 'shop', 400),
  ('hintergrund-wald', 'hintergrund', 'shop', 400),
  ('rahmen-keiner', 'rahmen', 'basis', 0),
  ('rahmen-glas', 'rahmen', 'shop', 400),
  ('rahmen-glow', 'rahmen', 'shop', 800),
  ('rahmen-gold', 'rahmen', 'shop', 800),
  ('rahmen-prisma', 'rahmen', 'shop', 1600),
  ('rahmen-bild', 'rahmen', 'shop', 400),
  ('namen-schlicht', 'namen', 'basis', 0),
  ('effekt-keiner', 'effekt', 'basis', 0),
  ('effekt-konfetti', 'effekt', 'shop', 150),
  ('sound-aus', 'sound', 'basis', 0),
  ('rang-standard', 'rang', 'basis', 0)
;

-- 4) Duelle: Die Datenbank würfelt den Computer-Gegner und rechnet die Coins ab
create table public.duelle (
  id uuid primary key default gen_random_uuid(),
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  gegner_id uuid not null references public.schueler(id) on delete cascade,
  fach text not null,
  thema text not null,
  einsatz int not null check (einsatz in (5, 10, 20, 50)),
  -- Anzahl Aufgaben und Spiel des Computer-Gegners: erst nach dem Würfeln (zweiter Schritt)
  anzahl int check (anzahl between 1 and 20),
  max_stufe int not null check (max_stufe between 1 and 7),
  -- Pro Aufgabe: {"richtig": true, "sekunden": 8.4}
  bot jsonb,
  gestartet timestamptz not null default now(),
  beendet timestamptz,
  meine_punkte int,
  gegner_punkte int,
  -- Coins für das Kind: positiv gewonnen, negativ verloren
  delta int
);
create index duelle_kind on public.duelle (schueler_id, gestartet desc);
create index duelle_gegner on public.duelle (gegner_id, gestartet desc);

alter table public.duelle enable row level security;

create policy "duelle_lesen" on public.duelle
  for select to authenticated using (
    schueler_id = (select auth.uid()) or gegner_id = (select auth.uid())
    or exists (select 1 from public.schueler s where s.id = schueler_id and s.lehrperson_id = (select auth.uid()))
  );

revoke all on public.duelle from anon, authenticated;
grant select on public.duelle to authenticated;

-- 5) Klassen-Einstellungen für Erklärungen
alter table public.klassen
  add column erklaerung_pflicht text not null default 'erstesMal' check (erklaerung_pflicht in ('immer', 'erstesMal', 'freiwillig')),
  add column erklaerung_faktor numeric not null default 1 check (erklaerung_faktor between 0.5 and 3);
grant update (erklaerung_pflicht, erklaerung_faktor) on public.klassen to authenticated;

-- ------------------------------------------------------------------
-- Hilfsfunktionen (nur intern)
-- ------------------------------------------------------------------

-- Das angemeldete Kind, sonst Fehler
create or replace function public.hub_intern_ich_kind()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not exists (select 1 from public.schueler s where s.id = ich) then
    raise exception 'kein_kind';
  end if;
  return ich;
end;
$$;

-- Spielstand-Zeile anlegen (falls noch keine da ist) und gesperrt zurückgeben
create or replace function public.hub_intern_spielstand(p_kind uuid)
returns public.kind_spielstand
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  stand public.kind_spielstand;
begin
  insert into public.kind_spielstand (schueler_id) values (p_kind) on conflict (schueler_id) do nothing;
  select * into stand from public.kind_spielstand where schueler_id = p_kind for update;
  return stand;
end;
$$;

-- Coins ändern und im Kontoauszug festhalten
create or replace function public.hub_intern_coins_buchen(p_kind uuid, p_betrag int, p_grund text, p_bemerkung text)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  neu int;
begin
  perform public.hub_intern_spielstand(p_kind);
  update public.kind_spielstand set coins = greatest(0, coins + p_betrag), geaendert = now()
    where schueler_id = p_kind returning coins into neu;
  if p_betrag <> 0 then
    if p_grund = 'aufgaben' then
      insert into public.coins_buchungen as b (schueler_id, betrag, grund, bemerkung)
      values (p_kind, p_betrag, 'aufgaben', 'Aufgaben an diesem Tag')
      on conflict (schueler_id, tag) where grund = 'aufgaben' do update set betrag = b.betrag + excluded.betrag, zeit = now();
    else
      insert into public.coins_buchungen (schueler_id, betrag, grund, bemerkung) values (p_kind, p_betrag, p_grund, p_bemerkung);
    end if;
  end if;
  return neu;
end;
$$;

-- ------------------------------------------------------------------
-- Für das Kind
-- ------------------------------------------------------------------

-- Ganzer Spielstand des angemeldeten Kindes (beim Öffnen)
create or replace function public.hub_kind_spielstand()
returns table (coins int, besitz text[], ausruestung jsonb, lernstand jsonb, erklaerung_pflicht text, erklaerung_faktor numeric)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  stand public.kind_spielstand;
begin
  stand := public.hub_intern_spielstand(ich);
  return query
    select stand.coins, stand.besitz, stand.ausruestung, stand.lernstand,
      coalesce(k.erklaerung_pflicht, 'erstesMal'), coalesce(k.erklaerung_faktor, 1)
    from (select 1) x
    left join lateral (
      select kl.erklaerung_pflicht, kl.erklaerung_faktor
      from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id
      where ks.schueler_id = ich order by kl.erstellt_am limit 1
    ) k on true;
end;
$$;

-- Einen Teil des Lernstands speichern (das Programm schickt den ganzen Teil)
create or replace function public.hub_lernstand_setzen(p_teil text, p_wert jsonb)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
begin
  if p_teil not in ('zuletzt', 'lektionen', 'lernziele', 'antworten', 'verwendet', 'gesehen', 'uebungstage') then
    raise exception 'unbekannter_teil';
  end if;
  if p_wert is null or octet_length(p_wert::text) > 200000 then
    raise exception 'zu_gross';
  end if;
  perform public.hub_intern_spielstand(ich);
  update public.kind_spielstand set lernstand = jsonb_set(lernstand, array[p_teil], p_wert), geaendert = now()
    where schueler_id = ich;
end;
$$;

-- Coins für eine Aufgabe: höchstens 11 (Level 7 + Serien-Bonus 4), höchstens eine Gutschrift pro Sekunde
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
begin
  if p_coins is null or p_coins < 0 or p_coins > 11 then
    raise exception 'ungueltige_coins';
  end if;
  stand := public.hub_intern_spielstand(ich);
  if p_coins = 0 or (stand.letzte_aufgabe is not null and stand.letzte_aufgabe > now() - interval '1 second') then
    return stand.coins;
  end if;
  update public.kind_spielstand set letzte_aufgabe = now() where schueler_id = ich;
  return public.hub_intern_coins_buchen(ich, p_coins, 'aufgaben', null);
end;
$$;

-- Hinweis kaufen (1 bis 4 Coins). Zu wenig Coins: null
create or replace function public.hub_coins_hinweis(p_preis int)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  stand public.kind_spielstand;
begin
  if p_preis is null or p_preis < 1 or p_preis > 4 then
    raise exception 'ungueltiger_preis';
  end if;
  stand := public.hub_intern_spielstand(ich);
  if stand.coins < p_preis then
    return null;
  end if;
  return public.hub_intern_coins_buchen(ich, -p_preis, 'hinweis', null);
end;
$$;

-- Gegenstand im Shop kaufen. Der Preis kommt aus der Preisliste. Geht es nicht: keine Zeile
create or replace function public.hub_shop_kaufen(p_gegenstand text)
returns table (coins int, besitz text[])
language plpgsql
volatile
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  ich uuid := public.hub_intern_ich_kind();
  stand public.kind_spielstand;
  ware public.shop_preise;
begin
  select * into ware from public.shop_preise p where p.gegenstand = p_gegenstand;
  if not found or ware.quelle = 'basis' then
    return;
  end if;
  stand := public.hub_intern_spielstand(ich);
  if p_gegenstand = any(stand.besitz) or stand.coins < ware.preis then
    return;
  end if;
  update public.kind_spielstand s set besitz = s.besitz || p_gegenstand where s.schueler_id = ich;
  perform public.hub_intern_coins_buchen(ich, -ware.preis, 'kauf', p_gegenstand);
  return query select s.coins, s.besitz from public.kind_spielstand s where s.schueler_id = ich;
end;
$$;

-- Ausrüsten: nur Gegenstände, die es gibt, die zum Bereich passen und die das Kind besitzt (oder Basis).
-- Rang-Schilder («rang-mathe-3») gehören zur Sammlung und werden vom Programm geprüft.
create or replace function public.hub_ausruesten(p_kategorie text, p_gegenstand text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  stand public.kind_spielstand;
  ware public.shop_preise;
  neu jsonb;
begin
  stand := public.hub_intern_spielstand(ich);
  if p_kategorie = 'rang' and p_gegenstand ~ '^rang-[a-z]+-[1-7]$' then
    null;
  else
    select * into ware from public.shop_preise p where p.gegenstand = p_gegenstand;
    if not found or ware.kategorie <> p_kategorie or (ware.quelle <> 'basis' and not (p_gegenstand = any(stand.besitz))) then
      return null;
    end if;
  end if;
  update public.kind_spielstand s
    set ausruestung = jsonb_set(s.ausruestung, array[p_kategorie], to_jsonb(p_gegenstand)), geaendert = now()
    where s.schueler_id = ich returning s.ausruestung into neu;
  return neu;
end;
$$;

create or replace function public.hub_ausruestung_zuruecksetzen()
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
begin
  perform public.hub_intern_spielstand(ich);
  update public.kind_spielstand set ausruestung = '{}', geaendert = now() where schueler_id = ich;
end;
$$;

-- Mitschüler für ein Duell: alle Kinder aus den eigenen Klassen
create or replace function public.hub_kind_klassenkameraden()
returns table (id uuid, name text, coins int)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct s.id, s.vorname || ' ' || s.initial || '.', coalesce(st.coins, 0)
  from public.klassen_schueler ich
  join public.klassen_schueler ks on ks.klasse_id = ich.klasse_id
  join public.schueler s on s.id = ks.schueler_id
  left join public.kind_spielstand st on st.schueler_id = s.id
  where ich.schueler_id = (select auth.uid()) and s.id <> (select auth.uid());
$$;

-- Duell starten. Regeln:
-- * Gegner ist in einer gemeinsamen Klasse, Einsatz 5, 10, 20 oder 50, das Kind hat genug Coins.
-- * Höchstens 5 Duelle pro Tag gegen dasselbe Kind und 30 Duelle pro Tag insgesamt.
-- * Gibt das höchste Level zurück (das tiefere der beiden Kinder). Danach: hub_duell_wuerfeln.
create or replace function public.hub_duell_starten(p_gegner uuid, p_fach text, p_thema text, p_einsatz int)
returns table (duell_id uuid, max_stufe int)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  stand public.kind_spielstand;
  stufe int;
  neu uuid;
begin
  if p_gegner is null or p_gegner = ich or not exists (
    select 1 from public.klassen_schueler a join public.klassen_schueler b on b.klasse_id = a.klasse_id
    where a.schueler_id = ich and b.schueler_id = p_gegner
  ) then
    raise exception 'kein_gegner';
  end if;
  if p_einsatz is null or p_einsatz not in (5, 10, 20, 50)
     or p_thema is null or p_thema !~ '^[a-z0-9_-]{1,30}$' or p_fach is null or char_length(p_fach) > 60 then
    raise exception 'ungueltiges_duell';
  end if;
  stand := public.hub_intern_spielstand(ich);
  if stand.coins < p_einsatz then
    raise exception 'zu_wenig_coins';
  end if;
  if (select count(*) from public.duelle d where d.schueler_id = ich and d.gegner_id = p_gegner and d.gestartet > now() - interval '1 day') >= 5
     or (select count(*) from public.duelle d where d.schueler_id = ich and d.gestartet > now() - interval '1 day') >= 30 then
    raise exception 'zu_viele_duelle';
  end if;
  -- Das tiefere Level der beiden Kinder in diesem Thema (Level = Sterne + 1)
  select least(
    coalesce((select least(t.sterne + 1, 7) from public.themen_stand t where t.schueler_id = ich and t.thema = p_thema), 1),
    coalesce((select least(t.sterne + 1, 7) from public.themen_stand t where t.schueler_id = p_gegner and t.thema = p_thema), 1)
  ) into stufe;
  insert into public.duelle (schueler_id, gegner_id, fach, thema, einsatz, max_stufe)
    values (ich, p_gegner, p_fach, p_thema, p_einsatz, stufe) returning id into neu;
  return query select neu, stufe;
end;
$$;

-- Zweiter Schritt: Die Aufgaben stehen fest. Die Datenbank würfelt, wie der Computer-Gegner spielt
-- (trifft meistens, braucht 4 bis 20 Sekunden, je höher das Level, desto länger). Nur einmal pro Duell.
create or replace function public.hub_duell_wuerfeln(p_duell uuid, p_anzahl int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  d public.duelle;
  wuerfel jsonb;
begin
  select * into d from public.duelle x where x.id = p_duell and x.schueler_id = ich for update;
  if not found or d.bot is not null or d.gestartet < now() - interval '10 minutes' then
    raise exception 'kein_duell';
  end if;
  if p_anzahl is null or p_anzahl < 1 or p_anzahl > 20 then
    raise exception 'ungueltiges_duell';
  end if;
  select jsonb_agg(jsonb_build_object('richtig', random() < 0.7, 'sekunden', round((40 + random() * 120 + d.max_stufe * 5)::numeric) / 10))
    into wuerfel from generate_series(1, p_anzahl);
  update public.duelle set anzahl = p_anzahl, bot = wuerfel, gestartet = now() where id = d.id;
  return wuerfel;
end;
$$;

-- Duell beenden. Die Punkte des Gegners rechnet die Datenbank selbst aus.
-- Der Gewinner bekommt den Einsatz vom Verlierer (höchstens so viel, wie der Verlierer hat).
create or replace function public.hub_duell_beenden(p_duell uuid, p_meine int)
returns table (meine int, gegner int, ausgang text, coins_delta int, neuer_kontostand int)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  d public.duelle;
  punkte_gegner int;
  ergebnis text;
  verlierer uuid;
  betrag int := 0;
  stand_verlierer int;
  kontostand int;
begin
  select * into d from public.duelle x where x.id = p_duell and x.schueler_id = ich for update;
  if not found or d.beendet is not null or d.bot is null then
    raise exception 'kein_duell';
  end if;
  -- Pro Aufgabe braucht man mindestens 2 Sekunden; nach einer Stunde gilt das Duell nicht mehr
  if now() < d.gestartet + make_interval(secs => d.anzahl * 2) or now() > d.gestartet + interval '1 hour' then
    raise exception 'ungueltige_zeit';
  end if;
  if p_meine is null or p_meine < 0 or p_meine > d.anzahl * 200 then
    raise exception 'ungueltige_punkte';
  end if;

  select coalesce(sum(case when (b->>'richtig')::boolean
      then 100 + round(100 * greatest(0, 1 - (b->>'sekunden')::numeric / 30)) else 0 end), 0)::int
    into punkte_gegner from jsonb_array_elements(d.bot) b;
  ergebnis := case when p_meine > punkte_gegner then 'gewonnen' when p_meine < punkte_gegner then 'verloren' else 'unentschieden' end;

  if ergebnis <> 'unentschieden' then
    verlierer := case when ergebnis = 'gewonnen' then d.gegner_id else ich end;
    -- Beide Spielstände sperren, immer in derselben Reihenfolge
    perform public.hub_intern_spielstand(least(ich, d.gegner_id));
    perform public.hub_intern_spielstand(greatest(ich, d.gegner_id));
    select s.coins into stand_verlierer from public.kind_spielstand s where s.schueler_id = verlierer;
    betrag := least(d.einsatz, stand_verlierer);
    if betrag > 0 then
      perform public.hub_intern_coins_buchen(verlierer, -betrag, 'duell', 'Duell verloren');
      perform public.hub_intern_coins_buchen(case when verlierer = ich then d.gegner_id else ich end, betrag, 'duell', 'Duell gewonnen');
    end if;
    if ergebnis = 'verloren' then betrag := -betrag; end if;
  end if;

  update public.duelle set beendet = now(), meine_punkte = p_meine, gegner_punkte = punkte_gegner, delta = betrag where id = d.id;
  select s.coins into kontostand from public.kind_spielstand s where s.schueler_id = ich;
  return query select p_meine, punkte_gegner, ergebnis, betrag, coalesce(kontostand, 0);
end;
$$;

-- ------------------------------------------------------------------
-- Für die Lehrperson
-- ------------------------------------------------------------------

-- Einem eigenen Kind Coins geben (oder abziehen, mit negativem Betrag). Gibt den neuen Kontostand zurück.
create or replace function public.hub_coins_geben(p_schueler uuid, p_betrag int)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.schueler s where s.id = p_schueler and s.lehrperson_id = (select auth.uid())) then
    raise exception 'kein_eigenes_kind';
  end if;
  if p_betrag is null or p_betrag = 0 or p_betrag < -100000 or p_betrag > 100000 then
    raise exception 'ungueltiger_betrag';
  end if;
  return public.hub_intern_coins_buchen(p_schueler, p_betrag, 'lehrperson', case when p_betrag > 0 then 'Von der Lehrperson' else 'Abzug der Lehrperson' end);
end;
$$;

-- Coins aller eigenen Kinder (für die Schülerliste)
create or replace function public.hub_coins_liste()
returns table (schueler_id uuid, coins int)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, coalesce(st.coins, 0)
  from public.schueler s
  left join public.kind_spielstand st on st.schueler_id = s.id
  where s.lehrperson_id = (select auth.uid());
$$;

-- ------------------------------------------------------------------
-- Rechte
-- ------------------------------------------------------------------
revoke execute on function public.hub_intern_ich_kind() from public, anon, authenticated;
revoke execute on function public.hub_intern_spielstand(uuid) from public, anon, authenticated;
revoke execute on function public.hub_intern_coins_buchen(uuid, int, text, text) from public, anon, authenticated;

revoke execute on function public.hub_kind_spielstand() from public, anon;
revoke execute on function public.hub_lernstand_setzen(text, jsonb) from public, anon;
revoke execute on function public.hub_coins_aufgabe(int) from public, anon;
revoke execute on function public.hub_coins_hinweis(int) from public, anon;
revoke execute on function public.hub_shop_kaufen(text) from public, anon;
revoke execute on function public.hub_ausruesten(text, text) from public, anon;
revoke execute on function public.hub_ausruestung_zuruecksetzen() from public, anon;
revoke execute on function public.hub_kind_klassenkameraden() from public, anon;
revoke execute on function public.hub_duell_starten(uuid, text, text, int) from public, anon;
revoke execute on function public.hub_duell_wuerfeln(uuid, int) from public, anon;
revoke execute on function public.hub_duell_beenden(uuid, int) from public, anon;
revoke execute on function public.hub_coins_geben(uuid, int) from public, anon;
revoke execute on function public.hub_coins_liste() from public, anon;

grant execute on function public.hub_kind_spielstand() to authenticated;
grant execute on function public.hub_lernstand_setzen(text, jsonb) to authenticated;
grant execute on function public.hub_coins_aufgabe(int) to authenticated;
grant execute on function public.hub_coins_hinweis(int) to authenticated;
grant execute on function public.hub_shop_kaufen(text) to authenticated;
grant execute on function public.hub_ausruesten(text, text) to authenticated;
grant execute on function public.hub_ausruestung_zuruecksetzen() to authenticated;
grant execute on function public.hub_kind_klassenkameraden() to authenticated;
grant execute on function public.hub_duell_starten(uuid, text, text, int) to authenticated;
grant execute on function public.hub_duell_wuerfeln(uuid, int) to authenticated;
grant execute on function public.hub_duell_beenden(uuid, int) to authenticated;
grant execute on function public.hub_coins_geben(uuid, int) to authenticated;
grant execute on function public.hub_coins_liste() to authenticated;
