-- Abschlussprüfung am Gerät: Die Lehrperson startet sie für eine Klasse, jedes Kind löst seine eigenen 10 Aufgaben.
-- Das Kind sieht vor dem Start nichts, nie die Lösungen, und Punkte und Kommentare erst, wenn die Lehrperson die Prüfung zurückgibt.
-- Es werden keine Noten gespeichert. Jede Prüfung löscht sich mit allen Antworten nach 90 Tagen von selbst.
-- Beide Tabellen sind nur über die Funktionen unten erreichbar.
create table public.pruefungen (
  id uuid primary key default gen_random_uuid(),
  klasse_id uuid not null references public.klassen(id) on delete cascade,
  vorlage text not null check (char_length(vorlage) between 1 and 40),
  titel text not null check (char_length(titel) between 1 and 80),
  minuten int not null check (minuten between 5 and 240),
  tab_hinweis boolean not null default true,
  gestartet timestamptz not null default now(),
  beendet timestamptz,
  zurueck timestamptz,
  loeschen_ab timestamptz not null default now() + interval '90 days'
);
create index pruefungen_klasse on public.pruefungen (klasse_id);
create index pruefungen_loeschen on public.pruefungen (loeschen_ab);

create table public.pruefung_blaetter (
  pruefung_id uuid not null references public.pruefungen(id) on delete cascade,
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  niveau text not null check (niveau in ('leicht', 'mittel', 'schwer')),
  fragen jsonb not null check (jsonb_typeof(fragen) = 'array'),
  loesungen jsonb not null check (jsonb_typeof(loesungen) = 'array'),
  antworten jsonb not null default '{}' check (jsonb_typeof(antworten) = 'object'),
  angefangen timestamptz,
  ende timestamptz,
  abgegeben timestamptz,
  weg_anzahl int not null default 0,
  weg_sekunden int not null default 0,
  punkte jsonb not null default '{}' check (jsonb_typeof(punkte) = 'object'),
  kommentare jsonb not null default '{}' check (jsonb_typeof(kommentare) = 'object'),
  primary key (pruefung_id, schueler_id)
);
create index pruefung_blaetter_kind on public.pruefung_blaetter (schueler_id);

alter table public.pruefungen enable row level security;
alter table public.pruefung_blaetter enable row level security;
revoke all on public.pruefungen from anon, authenticated;
revoke all on public.pruefung_blaetter from anon, authenticated;

-- Intern: Abgelaufene Prüfungen löschen (läuft bei jedem Laden mit)
create function public.hub_intern_pruefungen_aufraeumen() returns void
language sql security definer set search_path = '' as $$
  delete from public.pruefungen where loeschen_ab < now();
$$;
revoke all on function public.hub_intern_pruefungen_aufraeumen() from public, anon, authenticated;

-- Intern: Gehört die Prüfung der angemeldeten Lehrperson? Sonst Fehler.
create function public.hub_intern_pruefung_meine(p_pruefung uuid) returns public.pruefungen
language plpgsql stable security definer set search_path = '' as $$
declare p public.pruefungen;
begin
  select x.* into p from public.pruefungen x join public.klassen k on k.id = x.klasse_id
    where x.id = p_pruefung and k.lehrperson_id = (select auth.uid());
  if not found then raise exception 'pruefung_unbekannt'; end if;
  return p;
end;
$$;
revoke all on function public.hub_intern_pruefung_meine(uuid) from public, anon, authenticated;

-- ---------- Lehrperson ----------

-- p_blaetter: [{schueler_id, niveau, fragen, loesungen}]
create function public.hub_pruefung_starten(p_klasse uuid, p_vorlage text, p_titel text, p_minuten int, p_tab_hinweis boolean, p_blaetter jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare neu uuid; n int;
begin
  if not exists (select 1 from public.klassen k where k.id = p_klasse and k.lehrperson_id = (select auth.uid())) then raise exception 'klasse_unbekannt'; end if;
  if jsonb_typeof(p_blaetter) is distinct from 'array' or jsonb_array_length(p_blaetter) not between 1 and 60 or pg_column_size(p_blaetter) > 4000000 then raise exception 'blaetter_falsch'; end if;
  if exists (select 1 from jsonb_array_elements(p_blaetter) b
    where not exists (select 1 from public.klassen_schueler ks where ks.klasse_id = p_klasse and ks.schueler_id = (b ->> 'schueler_id')::uuid)) then raise exception 'kind_unbekannt'; end if;
  insert into public.pruefungen (klasse_id, vorlage, titel, minuten, tab_hinweis) values (p_klasse, p_vorlage, p_titel, p_minuten, p_tab_hinweis) returning id into neu;
  insert into public.pruefung_blaetter (pruefung_id, schueler_id, niveau, fragen, loesungen)
    select neu, (b ->> 'schueler_id')::uuid, b ->> 'niveau', b -> 'fragen', b -> 'loesungen' from jsonb_array_elements(p_blaetter) b;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'blaetter_falsch'; end if;
  return neu;
end;
$$;

create function public.hub_pruefungen(p_klasse uuid) returns table (id uuid, vorlage text, titel text, minuten int, tab_hinweis boolean, gestartet timestamptz, beendet timestamptz, zurueck timestamptz, loeschen_ab timestamptz, kinder int, abgegeben int)
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.klassen k where k.id = p_klasse and k.lehrperson_id = (select auth.uid())) then raise exception 'klasse_unbekannt'; end if;
  perform public.hub_intern_pruefungen_aufraeumen();
  return query select p.id, p.vorlage, p.titel, p.minuten, p.tab_hinweis, p.gestartet, p.beendet, p.zurueck, p.loeschen_ab,
      (select count(*)::int from public.pruefung_blaetter b where b.pruefung_id = p.id),
      (select count(*)::int from public.pruefung_blaetter b where b.pruefung_id = p.id and (b.abgegeben is not null or b.ende < now()))
    from public.pruefungen p where p.klasse_id = p_klasse order by p.gestartet desc;
end;
$$;

create function public.hub_pruefung_blaetter(p_pruefung uuid) returns table (schueler_id uuid, vorname text, initial text, niveau text, fragen jsonb, loesungen jsonb, antworten jsonb, angefangen timestamptz, ende timestamptz, abgegeben timestamptz, rest_sekunden int, weg_anzahl int, weg_sekunden int, punkte jsonb, kommentare jsonb)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.hub_intern_pruefung_meine(p_pruefung);
  return query select b.schueler_id, s.vorname, s.initial, b.niveau, b.fragen, b.loesungen, b.antworten, b.angefangen, b.ende, b.abgegeben,
      greatest(0, extract(epoch from b.ende - now()))::int, b.weg_anzahl, b.weg_sekunden, b.punkte, b.kommentare
    from public.pruefung_blaetter b join public.schueler s on s.id = b.schueler_id
    where b.pruefung_id = p_pruefung order by s.vorname, s.initial;
end;
$$;

-- Korrektur eines Kindes speichern. Punkte und Kommentare pro Aufgabe, Schlüssel ist ihre Nummer ab 0, zum Beispiel {"3": 1.5}
create function public.hub_pruefung_korrigieren(p_pruefung uuid, p_kind uuid, p_punkte jsonb, p_kommentare jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.hub_intern_pruefung_meine(p_pruefung);
  if jsonb_typeof(p_punkte) is distinct from 'object' or jsonb_typeof(p_kommentare) is distinct from 'object' or pg_column_size(p_punkte) + pg_column_size(p_kommentare) > 40000 then raise exception 'korrektur_falsch'; end if;
  update public.pruefung_blaetter b set punkte = p_punkte, kommentare = p_kommentare where b.pruefung_id = p_pruefung and b.schueler_id = p_kind;
end;
$$;

-- «beenden»: niemand kann mehr schreiben. «mehrzeit»: 5 Minuten mehr für alle. «zurueck»: Kinder sehen Punkte und Kommentare. «verstecken»: Rückgabe zurücknehmen. «loeschen»: alles weg.
create function public.hub_pruefung_aktion(p_pruefung uuid, p_aktion text) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.pruefungen;
begin
  p := public.hub_intern_pruefung_meine(p_pruefung);
  if p_aktion = 'beenden' then
    update public.pruefungen set beendet = coalesce(beendet, now()) where id = p.id;
    update public.pruefung_blaetter set abgegeben = now() where pruefung_id = p.id and angefangen is not null and abgegeben is null;
  elsif p_aktion = 'mehrzeit' then
    if p.beendet is not null then raise exception 'pruefung_beendet'; end if;
    update public.pruefungen set minuten = least(240, minuten + 5) where id = p.id;
    update public.pruefung_blaetter set ende = greatest(ende, now()) + interval '5 minutes' where pruefung_id = p.id and abgegeben is null and ende is not null;
  elsif p_aktion = 'zurueck' then
    if p.beendet is null then raise exception 'pruefung_laeuft'; end if;
    update public.pruefungen set zurueck = now() where id = p.id;
  elsif p_aktion = 'verstecken' then
    update public.pruefungen set zurueck = null where id = p.id;
  elsif p_aktion = 'loeschen' then
    delete from public.pruefungen where id = p.id;
  else raise exception 'aktion_unbekannt';
  end if;
end;
$$;

-- Ein Kind hat zu früh abgegeben: Es darf weiterschreiben, mit der restlichen Zeit, aber mindestens 10 Minuten
create function public.hub_pruefung_oeffnen(p_pruefung uuid, p_kind uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.pruefungen;
begin
  p := public.hub_intern_pruefung_meine(p_pruefung);
  if p.beendet is not null then raise exception 'pruefung_beendet'; end if;
  update public.pruefung_blaetter set abgegeben = null, ende = greatest(ende, now() + interval '10 minutes')
    where pruefung_id = p.id and schueler_id = p_kind and angefangen is not null;
end;
$$;

-- ---------- Kind ----------

-- Was gerade ansteht: laufende Prüfungen und zurückgegebene (30 Tage lang). stand: neu, offen, abgegeben, zurueck
create function public.pruefung_meine() returns table (id uuid, titel text, stand text)
language plpgsql security definer set search_path = '' as $$
declare ich uuid := public.hub_intern_ich_kind();
begin
  perform public.hub_intern_pruefungen_aufraeumen();
  return query select p.id, p.titel,
      case when p.zurueck is not null then 'zurueck' when b.abgegeben is not null or b.ende < now() then 'abgegeben' when b.angefangen is null then 'neu' else 'offen' end
    from public.pruefung_blaetter b join public.pruefungen p on p.id = b.pruefung_id
    where b.schueler_id = ich and ((p.zurueck is not null and p.zurueck > now() - interval '30 days' and b.angefangen is not null) or (p.zurueck is null and p.beendet is null))
    order by p.gestartet desc;
end;
$$;

-- Das eigene Blatt. Fragen erst nach «Prüfung starten», Punkte, Kommentare und Lösungen erst nach der Rückgabe.
create function public.pruefung_blatt(p_pruefung uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare ich uuid := public.hub_intern_ich_kind(); p public.pruefungen; b public.pruefung_blaetter; stand text;
begin
  select * into p from public.pruefungen where id = p_pruefung;
  select * into b from public.pruefung_blaetter where pruefung_id = p_pruefung and schueler_id = ich;
  if p.id is null or b.schueler_id is null then return null; end if;
  stand := case when p.zurueck is not null then 'zurueck' when b.abgegeben is not null or b.ende < now() or p.beendet is not null then 'abgegeben' when b.angefangen is null then 'neu' else 'offen' end;
  return jsonb_build_object('id', p.id, 'titel', p.titel, 'minuten', p.minuten, 'tab_hinweis', p.tab_hinweis, 'stand', stand, 'anzahl', jsonb_array_length(b.fragen))
    || case when stand = 'offen' then jsonb_build_object('fragen', b.fragen, 'antworten', b.antworten, 'rest_sekunden', greatest(0, extract(epoch from b.ende - now()))::int, 'weg_anzahl', b.weg_anzahl, 'weg_sekunden', b.weg_sekunden)
            when stand = 'zurueck' and b.angefangen is not null then jsonb_build_object('fragen', b.fragen, 'antworten', b.antworten, 'loesungen', b.loesungen, 'punkte', b.punkte, 'kommentare', b.kommentare)
            else '{}'::jsonb end;
end;
$$;

create function public.pruefung_beginnen(p_pruefung uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare ich uuid := public.hub_intern_ich_kind();
begin
  update public.pruefung_blaetter b set angefangen = now(), ende = now() + make_interval(mins => p.minuten)
    from public.pruefungen p where p.id = b.pruefung_id and p.id = p_pruefung and p.beendet is null and b.schueler_id = ich and b.angefangen is null;
end;
$$;

-- Antworten sichern, bei p_abgeben gleich abgeben. false = zu spät, es wurde nichts mehr gespeichert. 20 Sekunden Reserve für langsames Internet.
create function public.pruefung_sichern(p_pruefung uuid, p_antworten jsonb, p_weg_anzahl int, p_weg_sekunden int, p_abgeben boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare ich uuid := public.hub_intern_ich_kind();
begin
  if jsonb_typeof(p_antworten) is distinct from 'object' or pg_column_size(p_antworten) > 20000 then raise exception 'antworten_falsch'; end if;
  update public.pruefung_blaetter b set
      antworten = p_antworten,
      weg_anzahl = case when p.tab_hinweis then least(999, greatest(b.weg_anzahl, coalesce(p_weg_anzahl, 0))) else 0 end,
      weg_sekunden = case when p.tab_hinweis then least(99999, greatest(b.weg_sekunden, coalesce(p_weg_sekunden, 0))) else 0 end,
      abgegeben = case when p_abgeben then now() end
    from public.pruefungen p where p.id = b.pruefung_id and p.id = p_pruefung and p.beendet is null and p.zurueck is null
      and b.schueler_id = ich and b.angefangen is not null and b.abgegeben is null and now() < b.ende + interval '20 seconds';
  return found;
end;
$$;

revoke execute on function public.hub_pruefung_starten(uuid, text, text, int, boolean, jsonb), public.hub_pruefungen(uuid), public.hub_pruefung_blaetter(uuid), public.hub_pruefung_korrigieren(uuid, uuid, jsonb, jsonb),
  public.hub_pruefung_aktion(uuid, text), public.hub_pruefung_oeffnen(uuid, uuid), public.pruefung_meine(), public.pruefung_blatt(uuid), public.pruefung_beginnen(uuid), public.pruefung_sichern(uuid, jsonb, int, int, boolean) from public, anon;
grant execute on function public.hub_pruefung_starten(uuid, text, text, int, boolean, jsonb), public.hub_pruefungen(uuid), public.hub_pruefung_blaetter(uuid), public.hub_pruefung_korrigieren(uuid, uuid, jsonb, jsonb),
  public.hub_pruefung_aktion(uuid, text), public.hub_pruefung_oeffnen(uuid, uuid), public.pruefung_meine(), public.pruefung_blatt(uuid), public.pruefung_beginnen(uuid), public.pruefung_sichern(uuid, jsonb, int, int, boolean) to authenticated;
