-- Quests: jeden Tag drei Aufträge pro Kind (leicht, mittel, schwer), jede gibt 100 Coins.
-- * Jedes Kind bekommt andere, immer drei verschiedene Arten.
-- * Die Datenbank wählt aus, zählt mit und schreibt die Coins gut (jede Quest nur einmal).
-- Arten: richtig (Aufgaben richtig), sauber (erster Versuch, ohne Hinweis), folge (hintereinander beim ersten Versuch richtig),
--        runden (Runde mit mindestens der Hälfte richtig), themen (in 2 Themen je 5 Aufgaben; nur für Kinder, die schon 2 Themen üben)

alter table public.coins_buchungen drop constraint coins_buchungen_grund_check;
alter table public.coins_buchungen add constraint coins_buchungen_grund_check
  check (grund in ('aufgaben', 'hinweis', 'kauf', 'duell', 'lehrperson', 'quiz', 'quest'));

create table public.kind_quests (
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  tag date not null,
  arten text[] not null check (cardinality(arten) = 3),
  ziele int[] not null check (cardinality(ziele) = 3),
  belohnt boolean[] not null default '{false,false,false}',
  richtig int not null default 0,
  sauber int not null default 0,
  folge int not null default 0,
  folge_max int not null default 0,
  runden int not null default 0,
  -- richtige Aufgaben pro Thema: {"m2": 4}
  themen jsonb not null default '{}',
  primary key (schueler_id, tag)
);
alter table public.kind_quests enable row level security;
revoke all on public.kind_quests from anon, authenticated;

-- Quests von heute holen; beim ersten Mal am Tag werden sie ausgewählt
create function public.hub_intern_quests_zeile(p_kind uuid, p_tag date default (now() at time zone 'Europe/Zurich')::date)
returns public.kind_quests
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  z public.kind_quests;
  zufall text := md5(p_kind::text || p_tag::text);
  a text[] := '{}';
  n int[] := '{}';
  arten text[];
  ziele int[];
  i int;
  s int;
begin
  select * into z from public.kind_quests q where q.schueler_id = p_kind and q.tag = p_tag for update;
  if found then return z; end if;
  for s in 1..3 loop
    select array_agg(p.art order by p.art), array_agg(p.ziel order by p.art) into arten, ziele
    from (values
      (1, 'richtig', 5), (1, 'sauber', 3), (1, 'folge', 3),
      (2, 'richtig', 12), (2, 'sauber', 8), (2, 'folge', 5), (2, 'runden', 1),
      (3, 'richtig', 25), (3, 'sauber', 15), (3, 'folge', 8), (3, 'runden', 2), (3, 'themen', 10)
    ) as p(stufe, art, ziel)
    where p.stufe = s and p.art <> all (a)
      and (p.art <> 'themen' or (select count(distinct r.thema) from public.runden r where r.schueler_id = p_kind and r.erstellt_am > now() - interval '30 days') >= 2);
    i := 1 + ('x' || substr(zufall, s * 7 - 6, 7))::bit(28)::int % cardinality(arten);
    a := a || arten[i];
    n := n || ziele[i];
  end loop;
  insert into public.kind_quests (schueler_id, tag, arten, ziele) values (p_kind, p_tag, a, n) on conflict do nothing;
  select * into z from public.kind_quests q where q.schueler_id = p_kind and q.tag = p_tag for update;
  return z;
end;
$$;

-- So weit ist eine Quest
create function public.hub_intern_quest_stand(z public.kind_quests, p_art text)
returns int
language sql
stable
set search_path = ''
as $$
  select case p_art
    when 'richtig' then z.richtig
    when 'sauber' then z.sauber
    when 'folge' then z.folge_max
    when 'runden' then z.runden
    when 'themen' then (select coalesce(sum(least(5, t.n)), 0)::int from (select e.value::int as n from jsonb_each_text(z.themen) e order by e.value::int desc limit 2) t)
    else 0 end;
$$;

-- Fertige Quests einmal belohnen und den Stand für die Anzeige zurückgeben
create function public.hub_intern_quests_abrechnen(p_kind uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  z public.kind_quests := public.hub_intern_quests_zeile(p_kind);
  neu int := 0;
  i int;
begin
  for i in 1..3 loop
    if not z.belohnt[i] and public.hub_intern_quest_stand(z, z.arten[i]) >= z.ziele[i] then
      z.belohnt[i] := true;
      neu := neu + 1;
    end if;
  end loop;
  if neu > 0 then
    update public.kind_quests q set belohnt = z.belohnt where q.schueler_id = p_kind and q.tag = z.tag;
    perform public.hub_intern_coins_buchen(p_kind, 100 * neu, 'quest', null);
  end if;
  return jsonb_build_object('tag', z.tag, 'liste', (
    select jsonb_agg(jsonb_build_object('art', z.arten[k], 'ziel', z.ziele[k],
      'stand', case when z.belohnt[k] then z.ziele[k] else least(z.ziele[k], public.hub_intern_quest_stand(z, z.arten[k])) end,
      'fertig', z.belohnt[k]) order by k)
    from generate_series(1, 3) k));
end;
$$;

-- ---------- Eine Aufgabe ist beantwortet: zählt für Flamme und Quests (höchstens eine richtige pro Sekunde) ----------
-- p_quests = false beim Vertiefen: Dort gibt es keine Coins, also auch keine Quests; für die Flamme zählt es.
drop function public.hub_aufgabe_geloest();
create function public.hub_aufgabe_fertig(p_richtig boolean, p_erster boolean, p_hilfe boolean, p_thema text, p_quests boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  heute date := (now() at time zone 'Europe/Zurich')::date;
  thema text := left(coalesce(p_thema, ''), 80);
  gezaehlt int := 1;
  quests jsonb;
begin
  if p_richtig then
    insert into public.kind_tage as t (schueler_id, tag, richtig) values (ich, heute, 1)
    on conflict (schueler_id, tag) do update set richtig = t.richtig + 1, zuletzt = now()
      where t.zuletzt <= now() - interval '1 second';
    get diagnostics gezaehlt = row_count;
  end if;
  if p_quests then
    perform public.hub_intern_quests_zeile(ich, heute);
    if p_richtig and gezaehlt > 0 then
      update public.kind_quests q set
        richtig = q.richtig + 1,
        sauber = q.sauber + (p_erster and not p_hilfe)::int,
        folge = case when p_erster then q.folge + 1 else 0 end,
        folge_max = greatest(q.folge_max, case when p_erster then q.folge + 1 else 0 end),
        themen = case when thema = '' or (not q.themen ? thema and (select count(*) from jsonb_object_keys(q.themen)) >= 50) then q.themen
          else jsonb_set(q.themen, array[thema], to_jsonb(coalesce((q.themen ->> thema)::int, 0) + 1)) end
      where q.schueler_id = ich and q.tag = heute;
    elsif not p_richtig then
      update public.kind_quests q set folge = 0 where q.schueler_id = ich and q.tag = heute;
    end if;
    quests := public.hub_intern_quests_abrechnen(ich);
  end if;
  return jsonb_build_object('flamme', public.hub_intern_flamme(ich), 'quests', quests,
    'coins', (select st.coins from public.kind_spielstand st where st.schueler_id = ich));
end;
$$;

-- ---------- Eine Runde ist gespeichert ----------
create function public.hub_intern_quests_runde()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.gesamt >= 5 and new.richtig * 2 >= new.gesamt then
    perform public.hub_intern_quests_zeile(new.schueler_id);
    update public.kind_quests q set runden = q.runden + 1
      where q.schueler_id = new.schueler_id and q.tag = (now() at time zone 'Europe/Zurich')::date;
    perform public.hub_intern_quests_abrechnen(new.schueler_id);
  end if;
  return null;
end;
$$;
create trigger runden_quests after insert on public.runden for each row execute function public.hub_intern_quests_runde();

-- ---------- Der Spielstand liefert die Quests mit ----------
drop function public.hub_kind_spielstand();
create function public.hub_kind_spielstand()
returns table (coins int, besitz text[], ausruestung jsonb, lernstand jsonb, erklaerung_pflicht text, erklaerung_faktor numeric, handy_modus text, flamme jsonb, quests jsonb)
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
      coalesce(k.erklaerung_pflicht, 'erstesMal'), coalesce(k.erklaerung_faktor, 1), coalesce(k.handy_modus, 'hinweis'),
      public.hub_intern_flamme(ich), public.hub_intern_quests_abrechnen(ich)
    from (select 1) x
    left join lateral (
      select kl.erklaerung_pflicht, kl.erklaerung_faktor, kl.handy_modus
      from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id
      where ks.schueler_id = ich order by kl.erstellt_am limit 1
    ) k on true;
end;
$$;

revoke execute on function public.hub_intern_quests_zeile(uuid, date) from public, anon, authenticated;
revoke execute on function public.hub_intern_quest_stand(public.kind_quests, text) from public, anon, authenticated;
revoke execute on function public.hub_intern_quests_abrechnen(uuid) from public, anon, authenticated;
revoke execute on function public.hub_intern_quests_runde() from public, anon, authenticated;
revoke execute on function public.hub_aufgabe_fertig(boolean, boolean, boolean, text, boolean) from public, anon;
grant execute on function public.hub_aufgabe_fertig(boolean, boolean, boolean, text, boolean) to authenticated;
revoke execute on function public.hub_kind_spielstand() from public, anon;
grant execute on function public.hub_kind_spielstand() to authenticated;
