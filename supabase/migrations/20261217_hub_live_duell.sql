-- Live-Duell: Zwei Kinder aus derselben Klasse spielen gleichzeitig dieselben Aufgaben.
-- Ablauf: einladen → das andere Kind nimmt an (oder lehnt ab / lässt es verfallen) → Countdown → spielen → abrechnen.
-- * Eine Einladung gilt 60 Sekunden. Wer 40 Sekunden nichts meldet, hat aufgegeben und verliert.
-- * Der Gewinner bekommt den Einsatz vom Verlierer (höchstens so viel, wie der Verlierer hat). Bei Gleichstand passiert nichts.
-- * Die Aufgaben sind für beide gleich: Beide Kinder würfeln mit derselben Zahl («seed»).
-- * Die alte Tabelle «duelle» (Computer-Gegner) bleibt vorerst bestehen und wird später entfernt.

create table public.live_duelle (
  id uuid primary key default gen_random_uuid(),
  herausforderer_id uuid not null references public.schueler(id) on delete cascade,
  gegner_id uuid not null references public.schueler(id) on delete cascade,
  fach text not null,
  thema text not null,
  einsatz int not null check (einsatz in (5, 10, 20, 50)),
  -- Das tiefere Level der beiden Kinder in diesem Thema
  max_stufe int not null check (max_stufe between 1 and 7),
  anzahl int not null default 10 check (anzahl between 1 and 20),
  seed int not null default floor(random() * 2147483646)::int,
  status text not null default 'offen' check (status in ('offen', 'laeuft', 'fertig', 'abgelehnt', 'abgelaufen', 'abgebrochen')),
  erstellt timestamptz not null default now(),
  -- Wann es losgeht (nach dem Countdown)
  start_am timestamptz,
  punkte_h int not null default 0,
  punkte_g int not null default 0,
  fertig_h boolean not null default false,
  fertig_g boolean not null default false,
  -- Letztes Lebenszeichen der beiden Kinder
  zeit_h timestamptz,
  zeit_g timestamptz,
  ausgang text check (ausgang in ('herausforderer', 'gegner', 'gleich')),
  -- Coins, die der Gewinner bekommen hat
  coins int not null default 0,
  beendet timestamptz,
  check (herausforderer_id <> gegner_id)
);
create index live_duelle_gegner on public.live_duelle (gegner_id, status);
create index live_duelle_herausforderer on public.live_duelle (herausforderer_id, erstellt desc);

alter table public.live_duelle enable row level security;

-- Lesen dürfen die beiden Kinder (und die Lehrperson des Herausforderers). Geschrieben wird nur über die Funktionen unten.
create policy "live_duelle_lesen" on public.live_duelle
  for select to authenticated using (
    herausforderer_id = (select auth.uid()) or gegner_id = (select auth.uid())
    or exists (select 1 from public.schueler s where s.id = herausforderer_id and s.lehrperson_id = (select auth.uid()))
  );

revoke all on public.live_duelle from anon, authenticated;
grant select on public.live_duelle to authenticated;

-- Live-Meldungen (Realtime) für diese Tabelle einschalten, damit die Kinder Änderungen sofort sehen
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.live_duelle;
  end if;
end $$;

-- ------------------------------------------------------------------
-- Intern: abrechnen (die Zeile ist schon gesperrt)
-- ------------------------------------------------------------------
create function public.hub_intern_live_abrechnen(p_id uuid, p_ausgang text, p_status text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  d public.live_duelle;
  gewinner uuid;
  verlierer uuid;
  betrag int := 0;
  stand_verlierer int;
begin
  select * into d from public.live_duelle x where x.id = p_id;
  if p_ausgang in ('herausforderer', 'gegner') then
    gewinner := case when p_ausgang = 'herausforderer' then d.herausforderer_id else d.gegner_id end;
    verlierer := case when p_ausgang = 'herausforderer' then d.gegner_id else d.herausforderer_id end;
    -- Beide Spielstände sperren, immer in derselben Reihenfolge
    perform public.hub_intern_spielstand(least(d.herausforderer_id, d.gegner_id));
    perform public.hub_intern_spielstand(greatest(d.herausforderer_id, d.gegner_id));
    select s.coins into stand_verlierer from public.kind_spielstand s where s.schueler_id = verlierer;
    betrag := least(d.einsatz, coalesce(stand_verlierer, 0));
    if betrag > 0 then
      perform public.hub_intern_coins_buchen(verlierer, -betrag, 'duell', 'Duell verloren');
      perform public.hub_intern_coins_buchen(gewinner, betrag, 'duell', 'Duell gewonnen');
    end if;
  end if;
  update public.live_duelle
    set status = p_status, ausgang = p_ausgang, coins = betrag, beendet = now()
    where id = p_id;
end;
$$;

-- ------------------------------------------------------------------
-- Intern: aufräumen. Eine Einladung verfällt nach 60 Sekunden; wer 40 Sekunden nichts meldet, hat aufgegeben.
-- Sperrt die Zeile und gibt sie danach zurück (id ist leer, wenn es sie nicht gibt).
-- ------------------------------------------------------------------
create function public.hub_intern_live_pflege(p_id uuid)
returns public.live_duelle
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  d public.live_duelle;
  weg_h boolean;
  weg_g boolean;
begin
  select * into d from public.live_duelle x where x.id = p_id for update;
  if not found then
    return d;
  end if;
  if d.status = 'offen' and d.erstellt < now() - interval '60 seconds' then
    update public.live_duelle set status = 'abgelaufen', beendet = now() where id = d.id;
  elsif d.status = 'laeuft' then
    weg_h := not d.fertig_h and coalesce(d.zeit_h, d.start_am) < now() - interval '40 seconds';
    weg_g := not d.fertig_g and coalesce(d.zeit_g, d.start_am) < now() - interval '40 seconds';
    if d.start_am < now() - interval '30 minutes' then
      weg_h := not d.fertig_h;
      weg_g := not d.fertig_g;
    end if;
    if weg_h and weg_g then
      update public.live_duelle set status = 'abgebrochen', beendet = now() where id = d.id;
    elsif weg_h then
      perform public.hub_intern_live_abrechnen(d.id, 'gegner', 'abgebrochen');
    elsif weg_g then
      perform public.hub_intern_live_abrechnen(d.id, 'herausforderer', 'abgebrochen');
    end if;
  end if;
  select * into d from public.live_duelle x where x.id = p_id;
  return d;
end;
$$;

-- ------------------------------------------------------------------
-- 1) Einladen
-- * Gegner ist in einer gemeinsamen Klasse, Einsatz 5, 10, 20 oder 50, beide haben genug Coins.
-- * Beide dürfen nicht schon in einem Duell sein. Höchstens 30 Einladungen pro Tag.
-- ------------------------------------------------------------------
create function public.hub_live_duell_einladen(p_gegner uuid, p_fach text, p_thema text, p_einsatz int)
returns setof public.live_duelle
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  mein public.kind_spielstand;
  sein public.kind_spielstand;
  stufe int;
  neu public.live_duelle;
  r record;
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
  -- Alte Einladungen und aufgegebene Duelle zuerst aufräumen
  for r in select x.id from public.live_duelle x
    where x.status in ('offen', 'laeuft')
      and (x.herausforderer_id in (ich, p_gegner) or x.gegner_id in (ich, p_gegner)) loop
    perform public.hub_intern_live_pflege(r.id);
  end loop;
  if exists (
    select 1 from public.live_duelle x
    where x.status in ('offen', 'laeuft')
      and (x.herausforderer_id in (ich, p_gegner) or x.gegner_id in (ich, p_gegner))
  ) then
    raise exception 'schon_im_duell';
  end if;
  if (select count(*) from public.live_duelle x where x.herausforderer_id = ich and x.erstellt > now() - interval '1 day') >= 30 then
    raise exception 'zu_viele_duelle';
  end if;
  mein := public.hub_intern_spielstand(ich);
  sein := public.hub_intern_spielstand(p_gegner);
  if mein.coins < p_einsatz or sein.coins < p_einsatz then
    raise exception 'zu_wenig_coins';
  end if;
  -- Das tiefere Level der beiden Kinder in diesem Thema (Level = Sterne + 1)
  select least(
    coalesce((select least(t.sterne + 1, 7) from public.themen_stand t where t.schueler_id = ich and t.thema = p_thema), 1),
    coalesce((select least(t.sterne + 1, 7) from public.themen_stand t where t.schueler_id = p_gegner and t.thema = p_thema), 1)
  ) into stufe;
  insert into public.live_duelle (herausforderer_id, gegner_id, fach, thema, einsatz, max_stufe)
    values (ich, p_gegner, p_fach, p_thema, p_einsatz, stufe) returning * into neu;
  return next neu;
end;
$$;

-- ------------------------------------------------------------------
-- 2) Antworten: das eingeladene Kind nimmt an oder lehnt ab. Beim Annehmen startet der Countdown (5 Sekunden).
-- ------------------------------------------------------------------
create function public.hub_live_duell_antworten(p_duell uuid, p_annehmen boolean)
returns setof public.live_duelle
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  d public.live_duelle;
  mein public.kind_spielstand;
  sein public.kind_spielstand;
begin
  d := public.hub_intern_live_pflege(p_duell);
  if d.id is null or d.gegner_id <> ich or d.status <> 'offen' then
    raise exception 'kein_duell';
  end if;
  if not coalesce(p_annehmen, false) then
    update public.live_duelle set status = 'abgelehnt', beendet = now() where id = d.id;
  else
    mein := public.hub_intern_spielstand(ich);
    sein := public.hub_intern_spielstand(d.herausforderer_id);
    if mein.coins < d.einsatz or sein.coins < d.einsatz then
      raise exception 'zu_wenig_coins';
    end if;
    update public.live_duelle set status = 'laeuft', start_am = now() + interval '5 seconds' where id = d.id;
  end if;
  return query select * from public.live_duelle x where x.id = d.id;
end;
$$;

-- ------------------------------------------------------------------
-- 3) Punkte melden (nach jeder Aufgabe und alle paar Sekunden als Lebenszeichen).
-- p_aufgaben = wie viele Aufgaben schon gespielt sind. Pro Aufgabe sind höchstens 200 Punkte möglich.
-- ------------------------------------------------------------------
create function public.hub_live_duell_punkte(p_duell uuid, p_punkte int, p_aufgaben int)
returns setof public.live_duelle
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  d public.live_duelle;
begin
  d := public.hub_intern_live_pflege(p_duell);
  if d.id is null or ich not in (d.herausforderer_id, d.gegner_id) then
    raise exception 'kein_duell';
  end if;
  if d.status = 'laeuft' and now() >= d.start_am - interval '1 second' then
    if p_aufgaben is null or p_aufgaben < 0 or p_aufgaben > d.anzahl
       or p_punkte is null or p_punkte < 0 or p_punkte > p_aufgaben * 200 then
      raise exception 'ungueltige_punkte';
    end if;
    -- Pro Aufgabe braucht man mindestens 2 Sekunden
    if now() < d.start_am + make_interval(secs => p_aufgaben * 2) then
      raise exception 'ungueltige_zeit';
    end if;
    if ich = d.herausforderer_id then
      update public.live_duelle set punkte_h = greatest(punkte_h, p_punkte), zeit_h = now() where id = d.id and not fertig_h;
    else
      update public.live_duelle set punkte_g = greatest(punkte_g, p_punkte), zeit_g = now() where id = d.id and not fertig_g;
    end if;
  end if;
  return query select * from public.live_duelle x where x.id = d.id;
end;
$$;

-- ------------------------------------------------------------------
-- 4) Fertig: alle Aufgaben gespielt. Sind beide fertig, rechnet die Datenbank die Coins ab.
-- ------------------------------------------------------------------
create function public.hub_live_duell_fertig(p_duell uuid, p_punkte int)
returns setof public.live_duelle
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  d public.live_duelle;
  ausgang text;
begin
  d := public.hub_intern_live_pflege(p_duell);
  if d.id is null or ich not in (d.herausforderer_id, d.gegner_id) then
    raise exception 'kein_duell';
  end if;
  if d.status = 'laeuft' then
    if now() < d.start_am + make_interval(secs => d.anzahl * 2) then
      raise exception 'ungueltige_zeit';
    end if;
    if p_punkte is null or p_punkte < 0 or p_punkte > d.anzahl * 200 then
      raise exception 'ungueltige_punkte';
    end if;
    if ich = d.herausforderer_id then
      update public.live_duelle set punkte_h = p_punkte, fertig_h = true, zeit_h = now() where id = d.id and not fertig_h;
    else
      update public.live_duelle set punkte_g = p_punkte, fertig_g = true, zeit_g = now() where id = d.id and not fertig_g;
    end if;
    select * into d from public.live_duelle x where x.id = d.id;
    if d.fertig_h and d.fertig_g then
      ausgang := case when d.punkte_h > d.punkte_g then 'herausforderer' when d.punkte_h < d.punkte_g then 'gegner' else 'gleich' end;
      perform public.hub_intern_live_abrechnen(d.id, ausgang, 'fertig');
    end if;
  end if;
  return query select * from public.live_duelle x where x.id = d.id;
end;
$$;

-- ------------------------------------------------------------------
-- 5) Abbrechen. Die eigene Einladung zurückziehen: nichts passiert.
-- Während des Countdowns abbrechen: nichts passiert. Mitten im Spiel aufgeben: das andere Kind gewinnt.
-- ------------------------------------------------------------------
create function public.hub_live_duell_abbrechen(p_duell uuid)
returns setof public.live_duelle
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  d public.live_duelle;
begin
  d := public.hub_intern_live_pflege(p_duell);
  if d.id is null or ich not in (d.herausforderer_id, d.gegner_id) then
    raise exception 'kein_duell';
  end if;
  if d.status = 'offen' then
    update public.live_duelle set status = 'abgebrochen', beendet = now() where id = d.id;
  elsif d.status = 'laeuft' then
    if now() < d.start_am then
      update public.live_duelle set status = 'abgebrochen', beendet = now() where id = d.id;
    elsif (ich = d.herausforderer_id and not d.fertig_h) or (ich = d.gegner_id and not d.fertig_g) then
      perform public.hub_intern_live_abrechnen(d.id, case when ich = d.herausforderer_id then 'gegner' else 'herausforderer' end, 'abgebrochen');
    end if;
  end if;
  return query select * from public.live_duelle x where x.id = d.id;
end;
$$;

-- ------------------------------------------------------------------
-- 6) Stand eines Duells lesen (auch als Ersatz, falls eine Live-Meldung ausfällt)
-- ------------------------------------------------------------------
create function public.hub_live_duell_stand(p_duell uuid)
returns setof public.live_duelle
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  d public.live_duelle;
begin
  d := public.hub_intern_live_pflege(p_duell);
  if d.id is null or ich not in (d.herausforderer_id, d.gegner_id) then
    raise exception 'kein_duell';
  end if;
  return next d;
end;
$$;

-- ------------------------------------------------------------------
-- 7) Gibt es für mich gerade eine Einladung oder ein laufendes Duell? (beim Öffnen der Seite)
-- ------------------------------------------------------------------
create function public.hub_live_duell_offen()
returns setof public.live_duelle
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  r record;
begin
  for r in select x.id from public.live_duelle x
    where x.status in ('offen', 'laeuft') and ich in (x.herausforderer_id, x.gegner_id) loop
    perform public.hub_intern_live_pflege(r.id);
  end loop;
  return query
    select * from public.live_duelle x
    where x.status in ('offen', 'laeuft') and ich in (x.herausforderer_id, x.gegner_id)
    order by x.erstellt desc limit 1;
end;
$$;

revoke execute on function public.hub_intern_live_abrechnen(uuid, text, text) from public, anon, authenticated;
revoke execute on function public.hub_intern_live_pflege(uuid) from public, anon, authenticated;
revoke execute on function public.hub_live_duell_einladen(uuid, text, text, int) from public, anon;
revoke execute on function public.hub_live_duell_antworten(uuid, boolean) from public, anon;
revoke execute on function public.hub_live_duell_punkte(uuid, int, int) from public, anon;
revoke execute on function public.hub_live_duell_fertig(uuid, int) from public, anon;
revoke execute on function public.hub_live_duell_abbrechen(uuid) from public, anon;
revoke execute on function public.hub_live_duell_stand(uuid) from public, anon;
revoke execute on function public.hub_live_duell_offen() from public, anon;
grant execute on function public.hub_live_duell_einladen(uuid, text, text, int) to authenticated;
grant execute on function public.hub_live_duell_antworten(uuid, boolean) to authenticated;
grant execute on function public.hub_live_duell_punkte(uuid, int, int) to authenticated;
grant execute on function public.hub_live_duell_fertig(uuid, int) to authenticated;
grant execute on function public.hub_live_duell_abbrechen(uuid) to authenticated;
grant execute on function public.hub_live_duell_stand(uuid) to authenticated;
grant execute on function public.hub_live_duell_offen() to authenticated;
