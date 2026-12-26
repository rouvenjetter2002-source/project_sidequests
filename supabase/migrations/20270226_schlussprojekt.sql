-- «Schlussprojekt» in einem eigenen Kurs (Bereich «schlussprojekt»): Blätter der Kinder, Freigaben und Beurteilung.
-- Den Bereich gibt es nur dort, wo diese Migration ihn einschaltet. Andere Lehrpersonen und ihre Klassen sehen nichts davon.
-- Kinder sehen ihn erst, wenn die Lehrperson im Hub «Für die Schüler sichtbar» einschaltet, und nur in Klassen mit diesem Kurs.
-- Die Lehrperson kann alle Blätter selbst ausprobieren: Ihre Einträge stehen unter ihrer eigenen Kennung.
-- Alle Tabellen sind zu. Gelesen und geschrieben wird nur über die Funktionen unten.

alter table public.kurs_bereiche drop constraint kurs_bereiche_bereich_check;
alter table public.kurs_bereiche add constraint kurs_bereiche_bereich_check check (bereich in ('soundcheck', 'schlussprojekt'));

create table public.projekt_einstellungen (
  kurs_id uuid primary key references public.kurse(id) on delete cascade,
  schueler_an boolean not null default false,
  standort1_an boolean not null default false,
  standort2_an boolean not null default false
);

create table public.projekt_blaetter (
  kurs_id uuid not null references public.kurse(id) on delete cascade,
  person_id uuid not null references auth.users(id) on delete cascade,
  art text not null check (art in ('lehrausgang', 'abrechnung', 'anmeldung', 'standort1', 'standort2', 'praesentation', 'ausstellung')),
  daten jsonb not null default '{}'::jsonb check (jsonb_typeof(daten) = 'object'),
  stand text not null default 'entwurf' check (stand in ('entwurf', 'eingereicht', 'genehmigt', 'zurueck')),
  rueckmeldung text not null default '' check (char_length(rueckmeldung) <= 2000),
  kriterium text not null default '' check (char_length(kriterium) <= 500),
  geaendert_am timestamptz not null default now(),
  primary key (kurs_id, person_id, art),
  check (stand = 'entwurf' or art in ('anmeldung', 'standort1', 'standort2'))
);
create index projekt_blaetter_person on public.projekt_blaetter (person_id);

create table public.projekt_beurteilungen (
  kurs_id uuid not null references public.kurse(id) on delete cascade,
  person_id uuid not null references auth.users(id) on delete cascade,
  punkte jsonb not null default '{}'::jsonb check (jsonb_typeof(punkte) = 'object'),
  rueckmeldung text not null default '' check (char_length(rueckmeldung) <= 2000),
  freigegeben boolean not null default false,
  geaendert_am timestamptz not null default now(),
  primary key (kurs_id, person_id)
);
create index projekt_beurteilungen_person on public.projekt_beurteilungen (person_id);

alter table public.projekt_einstellungen enable row level security;
alter table public.projekt_blaetter enable row level security;
alter table public.projekt_beurteilungen enable row level security;
revoke all on public.projekt_einstellungen, public.projekt_blaetter, public.projekt_beurteilungen from anon, authenticated;

-- ---------- Intern: Wer bin ich in diesem Kurs? ----------
create function public.projekt_intern_lehrperson(p_kurs uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.kurse k join public.kurs_bereiche b on b.kurs_id = k.id and b.bereich = 'schlussprojekt'
                 where k.id = p_kurs and k.lehrperson_id = (select auth.uid()));
$$;

-- Gehört dieses Kind zum Kurs (in einer Klasse der Lehrperson, die den Kurs hat)?
create function public.projekt_intern_kind(p_kurs uuid, p_person uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.kurse k
    join public.kurs_bereiche b on b.kurs_id = k.id and b.bereich = 'schlussprojekt'
    join public.klassen_kurse kk on kk.kurs_id = k.id
    join public.klassen kl on kl.id = kk.klasse_id and kl.lehrperson_id = k.lehrperson_id
    join public.klassen_schueler ks on ks.klasse_id = kl.id
    where k.id = p_kurs and ks.schueler_id = p_person);
$$;

create function public.projekt_intern_zugang(p_kurs uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.projekt_intern_lehrperson(p_kurs)
    or (exists (select 1 from public.projekt_einstellungen e where e.kurs_id = p_kurs and e.schueler_an)
        and public.projekt_intern_kind(p_kurs, (select auth.uid())));
$$;

create function public.projekt_intern_klasse(p_kurs uuid, p_person uuid) returns text
language sql stable security definer set search_path = '' as $$
  select kl.name from public.klassen_kurse kk
  join public.klassen kl on kl.id = kk.klasse_id
  join public.kurse k on k.id = kk.kurs_id and k.lehrperson_id = kl.lehrperson_id
  join public.klassen_schueler ks on ks.klasse_id = kl.id
  where kk.kurs_id = p_kurs and ks.schueler_id = p_person order by lower(kl.name), kl.id limit 1;
$$;

revoke all on function public.projekt_intern_lehrperson(uuid), public.projekt_intern_kind(uuid, uuid), public.projekt_intern_zugang(uuid),
  public.projekt_intern_klasse(uuid, uuid) from public, anon, authenticated;

-- ---------- Für «Lernen» ----------
-- In welchen Kursen sehe ich das Schlussprojekt?
create function public.projekt_kurse() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'name', k.name, 'farbe', k.farbe) order by lower(k.name)), '[]'::jsonb)
  from public.kurs_bereiche b join public.kurse k on k.id = b.kurs_id
  where b.bereich = 'schlussprojekt' and public.projekt_intern_zugang(k.id);
$$;

-- Alles, was ich auf meinen Seiten brauche. null = kein Zugang.
create function public.projekt_meins(p_kurs uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := (select auth.uid());
begin
  if ich is null or not public.projekt_intern_zugang(p_kurs) then return null; end if;
  return (
    select jsonb_build_object(
      'kurs', jsonb_build_object('id', k.id, 'name', k.name, 'farbe', k.farbe),
      'name', coalesce((select s.vorname || ' ' || s.initial || '.' from public.schueler s where s.id = ich), 'Test'),
      'klasse', coalesce(public.projekt_intern_klasse(p_kurs, ich), ''),
      'standort1', coalesce(e.standort1_an, false),
      'standort2', coalesce(e.standort2_an, false),
      'blaetter', coalesce((select jsonb_object_agg(b.art, jsonb_build_object('daten', b.daten, 'stand', b.stand, 'rueckmeldung', b.rueckmeldung,
          'kriterium', case when b.stand = 'genehmigt' then b.kriterium else '' end))
        from public.projekt_blaetter b where b.kurs_id = p_kurs and b.person_id = ich), '{}'::jsonb),
      'beurteilung', (select jsonb_build_object('punkte', u.punkte, 'rueckmeldung', u.rueckmeldung)
        from public.projekt_beurteilungen u where u.kurs_id = p_kurs and u.person_id = ich and u.freigegeben))
    from public.kurse k left join public.projekt_einstellungen e on e.kurs_id = k.id where k.id = p_kurs);
end;
$$;

-- Mein Blatt sichern, bei p_einreichen gleich einreichen.
create function public.projekt_speichern(p_kurs uuid, p_art text, p_daten jsonb, p_einreichen boolean default false) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := (select auth.uid());
  pflicht text[];
begin
  if ich is null or not public.projekt_intern_zugang(p_kurs) then raise exception 'kein_zugang'; end if;
  if jsonb_typeof(p_daten) is distinct from 'object' or octet_length(p_daten::text) > 30000 then raise exception 'ungueltige_angaben'; end if;
  if p_art in ('standort1', 'standort2') and not exists (
    select 1 from public.projekt_einstellungen e where e.kurs_id = p_kurs and case p_art when 'standort1' then e.standort1_an else e.standort2_an end
  ) then raise exception 'gesperrt'; end if;
  if p_einreichen then
    pflicht := case p_art when 'anmeldung' then array['art', 'titel', 'kurz', 'ziel', 'schritte', 'risiken']
                          when 'standort1' then array['getan', 'gut', 'schwer', 'next'] when 'standort2' then array['getan', 'gut', 'schwer', 'next'] end;
    if pflicht is null or exists (select 1 from unnest(pflicht) f where coalesce(btrim(p_daten ->> f), '') = '')
      or (p_art = 'anmeldung' and (p_daten -> 'einverstanden') is distinct from 'true'::jsonb) then raise exception 'unvollstaendig'; end if;
  end if;
  insert into public.projekt_blaetter as b (kurs_id, person_id, art, daten, stand)
  values (p_kurs, ich, p_art, p_daten, case when p_einreichen then 'eingereicht' else 'entwurf' end)
  on conflict (kurs_id, person_id, art) do update set
    daten = excluded.daten, geaendert_am = now(),
    stand = case when p_einreichen then 'eingereicht' else b.stand end
    where b.stand in ('entwurf', 'zurueck');
  if not found then raise exception 'gesperrt'; end if;
end;
$$;

-- ---------- Für die Lehrperson ----------
-- Alle Kinder des Kurses mit ihren Blättern. Entwürfe von Anmeldung und Standortbestimmung bleiben beim Kind, hier steht nur der Stand.
create function public.projekt_hub(p_kurs uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.projekt_intern_lehrperson(p_kurs) then return null; end if;
  return (
    select jsonb_build_object(
      'kurs', jsonb_build_object('id', k.id, 'name', k.name, 'farbe', k.farbe),
      'schuelerAn', coalesce(e.schueler_an, false), 'standort1', coalesce(e.standort1_an, false), 'standort2', coalesce(e.standort2_an, false),
      'personen', coalesce((
        select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'klasse', p.klasse, 'test', p.test,
          'blaetter', coalesce((select jsonb_object_agg(b.art, jsonb_build_object(
              'daten', case when b.art in ('praesentation', 'ausstellung') or b.stand in ('eingereicht', 'genehmigt', 'zurueck') then b.daten else '{}'::jsonb end,
              'stand', b.stand, 'rueckmeldung', b.rueckmeldung, 'kriterium', b.kriterium))
            from public.projekt_blaetter b where b.kurs_id = p_kurs and b.person_id = p.id and b.art not in ('lehrausgang', 'abrechnung')), '{}'::jsonb),
          'beurteilung', (select jsonb_build_object('punkte', u.punkte, 'rueckmeldung', u.rueckmeldung, 'freigegeben', u.freigegeben)
            from public.projekt_beurteilungen u where u.kurs_id = p_kurs and u.person_id = p.id)
        ) order by p.test, lower(p.klasse), lower(p.name), p.id)
        from (
          select s.id, s.vorname || ' ' || s.initial || '.' as name, coalesce(public.projekt_intern_klasse(p_kurs, s.id), '') as klasse, false as test
          from public.schueler s where public.projekt_intern_kind(p_kurs, s.id)
          union all
          select k.lehrperson_id, 'Test (du)', '', true
          where exists (select 1 from public.projekt_blaetter b where b.kurs_id = p_kurs and b.person_id = k.lehrperson_id)
        ) p), '[]'::jsonb))
    from public.kurse k left join public.projekt_einstellungen e on e.kurs_id = k.id where k.id = p_kurs);
end;
$$;

-- Schalter: 'schueler' (Seiten sichtbar), 'standort1', 'standort2'
create function public.projekt_schalten(p_kurs uuid, p_was text, p_an boolean) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.projekt_intern_lehrperson(p_kurs) then raise exception 'kein_zugang'; end if;
  if p_was not in ('schueler', 'standort1', 'standort2') or p_an is null then raise exception 'ungueltige_angaben'; end if;
  insert into public.projekt_einstellungen (kurs_id) values (p_kurs) on conflict do nothing;
  update public.projekt_einstellungen set
    schueler_an = case when p_was = 'schueler' then p_an else schueler_an end,
    standort1_an = case when p_was = 'standort1' then p_an else standort1_an end,
    standort2_an = case when p_was = 'standort2' then p_an else standort2_an end
  where kurs_id = p_kurs;
end;
$$;

-- Eingereichtes genehmigen oder zurückgeben. 'eingereicht' nimmt einen Entscheid zurück.
create function public.projekt_entscheiden(p_kurs uuid, p_person uuid, p_art text, p_stand text, p_rueckmeldung text default '', p_kriterium text default '') returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.projekt_intern_lehrperson(p_kurs) then raise exception 'kein_zugang'; end if;
  if p_stand not in ('eingereicht', 'genehmigt', 'zurueck')
    or (p_stand = 'zurueck' and coalesce(btrim(p_rueckmeldung), '') = '')
    or (p_stand = 'genehmigt' and p_art = 'anmeldung' and coalesce(btrim(p_kriterium), '') = '') then raise exception 'ungueltige_angaben'; end if;
  update public.projekt_blaetter b set stand = p_stand, geaendert_am = now(),
    rueckmeldung = case when p_stand = 'eingereicht' then b.rueckmeldung else coalesce(btrim(p_rueckmeldung), '') end,
    kriterium = case when p_art = 'anmeldung' and p_stand <> 'eingereicht' then coalesce(btrim(p_kriterium), '') else b.kriterium end
  where b.kurs_id = p_kurs and b.person_id = p_person and b.art = p_art
    and b.stand = any (case when p_stand = 'eingereicht' then array['genehmigt', 'zurueck'] else array['eingereicht'] end);
  if not found then raise exception 'veraltet'; end if;
end;
$$;

create function public.projekt_beurteilen(p_kurs uuid, p_person uuid, p_punkte jsonb, p_rueckmeldung text, p_freigeben boolean) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  kriterien constant text[] := array['ziel', 'lehrperson', 'aufwand', 'dokumentation', 'journal', 'auswertung', 'projektweg', 'praesentation', 'ausstellung'];
begin
  if not public.projekt_intern_lehrperson(p_kurs) then raise exception 'kein_zugang'; end if;
  if not exists (select 1 from public.projekt_blaetter b where b.kurs_id = p_kurs and b.person_id = p_person and b.art = 'anmeldung')
    or (p_person <> (select auth.uid()) and not public.projekt_intern_kind(p_kurs, p_person)) then raise exception 'nicht_gefunden'; end if;
  if jsonb_typeof(p_punkte) is distinct from 'object'
    or exists (select 1 from jsonb_each(p_punkte) x where x.key <> all (kriterien) or x.value not in ('0'::jsonb, '1'::jsonb, '2'::jsonb, '3'::jsonb, '4'::jsonb))
    or (coalesce(p_freigeben, false) and not p_punkte ?& kriterien) then raise exception 'ungueltige_angaben'; end if;
  insert into public.projekt_beurteilungen (kurs_id, person_id, punkte, rueckmeldung, freigegeben)
  values (p_kurs, p_person, p_punkte, coalesce(btrim(p_rueckmeldung), ''), coalesce(p_freigeben, false))
  on conflict (kurs_id, person_id) do update set punkte = excluded.punkte, rueckmeldung = excluded.rueckmeldung, freigegeben = excluded.freigegeben, geaendert_am = now();
end;
$$;

revoke all on function public.projekt_kurse(), public.projekt_meins(uuid), public.projekt_speichern(uuid, text, jsonb, boolean), public.projekt_hub(uuid),
  public.projekt_schalten(uuid, text, boolean), public.projekt_entscheiden(uuid, uuid, text, text, text, text), public.projekt_beurteilen(uuid, uuid, jsonb, text, boolean) from public, anon;
grant execute on function public.projekt_kurse(), public.projekt_meins(uuid), public.projekt_speichern(uuid, text, jsonb, boolean), public.projekt_hub(uuid),
  public.projekt_schalten(uuid, text, boolean), public.projekt_entscheiden(uuid, uuid, text, text, text, text), public.projekt_beurteilen(uuid, uuid, jsonb, text, boolean) to authenticated;

-- ---------- Einschalten: im Kurs «PU» der Lehrperson, die schon den Soundcheck hat ----------
-- Passt das nicht auf genau einen Kurs, wird nichts eingeschaltet (der Lauf meldet es).
do $$
declare
  treffer uuid[];
begin
  select array_agg(p.id) into treffer from public.kurse p
  where p.grundkurs is null and lower(p.name) = 'pu'
    and exists (select 1 from public.kurse m join public.kurs_bereiche b on b.kurs_id = m.id and b.bereich = 'soundcheck' where m.lehrperson_id = p.lehrperson_id);
  if coalesce(cardinality(treffer), 0) = 1 then
    insert into public.kurs_bereiche (kurs_id, bereich) values (treffer[1], 'schlussprojekt');
    insert into public.projekt_einstellungen (kurs_id) values (treffer[1]);
    raise warning 'Schlussprojekt: in genau einem Kurs eingeschaltet.';
  else
    raise warning 'Schlussprojekt: nicht eingeschaltet, passende Kurse: %', coalesce(cardinality(treffer), 0);
  end if;
end $$;
