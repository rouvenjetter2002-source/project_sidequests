-- Aufträge in «Aktuelles»: ein Level bei Sidequests schaffen oder eine Lektion bei Lernen machen (nie beides).
-- Ein Auftrag ist von selbst fertig: Stern für das Level geholt oder Lernkontrolle der Lektion gemacht.
-- Nach dem Datum bleibt er beim Kind stehen, bis er fertig ist oder die Lehrperson ihn ins Archiv legt.
-- Dazu: Hinweis «Morgen fällig» auf der Klassenkarte. Bei Prüfungen steht in «themen» neu, bis zu welchem Level man üben soll («bis»).

alter table public.klassen_aktuelles add column if not exists auftrag jsonb;
alter table public.klassen_aktuelles drop constraint if exists klassen_aktuelles_art_check;
alter table public.klassen_aktuelles add constraint klassen_aktuelles_art_check check (art in ('mitteilung', 'termin', 'pruefung', 'umfrage', 'auftrag'));
alter table public.klassen_aktuelles drop constraint if exists klassen_aktuelles_check;
alter table public.klassen_aktuelles add constraint klassen_aktuelles_check check ((art in ('termin', 'pruefung', 'auftrag')) = (datum is not null));
-- {"bereich":"sidequests","fach":"mathe","thema":"m4","name":"Brüche","stufe":2} oder {"bereich":"lernen","lektion":"…","name":"…"}
alter table public.klassen_aktuelles drop constraint if exists klassen_aktuelles_auftrag_check;
alter table public.klassen_aktuelles add constraint klassen_aktuelles_auftrag_check check (
  case when art <> 'auftrag' then auftrag is null
  else coalesce(
    pg_column_size(auftrag) <= 1000 and char_length(auftrag ->> 'name') between 1 and 120 and case auftrag ->> 'bereich'
      when 'sidequests' then (auftrag ->> 'fach') ~ '^[a-z0-9_-]{1,40}$' and (auftrag ->> 'thema') ~ '^[a-z0-9_-]{1,40}$' and (auftrag ->> 'stufe') ~ '^[1-7]$'
      when 'lernen' then (auftrag ->> 'lektion') ~ '^[a-z0-9_-]{1,60}$'
      else false end, false)
  end);
grant insert (auftrag), update (auftrag) on public.klassen_aktuelles to authenticated;

-- Hat das Kind den Auftrag geschafft? (intern)
create or replace function public.hub_intern_auftrag_fertig(p_kind uuid, p_auftrag jsonb)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case p_auftrag ->> 'bereich'
    when 'sidequests' then exists (
      select 1 from public.themen_stand t
      where t.schueler_id = p_kind and t.thema = p_auftrag ->> 'thema' and t.sterne >= (p_auftrag ->> 'stufe')::int)
    when 'lernen' then
      exists (select 1 from public.lektion_ereignisse e where e.schueler_id = p_kind and e.lektion = p_auftrag ->> 'lektion' and e.art = 'kontrolle')
      or exists (select 1 from public.lektion_laeufe l where l.schueler_id = p_kind and l.lektion = p_auftrag ->> 'lektion' and l.kontrolle_ergebnis <> '{}'::jsonb)
    else false end
$$;
revoke all on function public.hub_intern_auftrag_fertig(uuid, jsonb) from public, anon, authenticated;

-- Was ein Schüler gerade sehen darf (intern): Aufträge auch noch nach dem Datum
create or replace function public.hub_intern_beitraege(p_kind uuid)
returns setof public.klassen_aktuelles
language sql
stable
security definer
set search_path = ''
as $$
  select a.* from public.klassen_aktuelles a
  join public.klassen_schueler ks on ks.klasse_id = a.klasse_id and ks.schueler_id = p_kind
  where (a.empfaenger is null or p_kind = any (a.empfaenger))
    and (a.sichtbar_ab is null or a.sichtbar_ab <= (now() at time zone 'Europe/Zurich')::date)
    and (a.sichtbar_bis is null or a.sichtbar_bis >= (now() at time zone 'Europe/Zurich')::date)
    and (a.datum is null or a.art = 'auftrag' or a.datum >= (now() at time zone 'Europe/Zurich')::date)
$$;
revoke execute on function public.hub_intern_beitraege(uuid) from public, anon, authenticated;

-- Die offenen Aufträge eines Kindes (intern)
create or replace function public.hub_intern_auftraege(p_kind uuid)
returns table (id uuid, datum date, auftrag jsonb)
language sql
stable
security definer
set search_path = ''
as $$
  select b.id, b.datum, b.auftrag from public.hub_intern_beitraege(p_kind) b
  where b.art = 'auftrag' and not public.hub_intern_auftrag_fertig(p_kind, b.auftrag)
  order by b.datum, b.erstellt_am limit 20
$$;
revoke all on function public.hub_intern_auftraege(uuid) from public, anon, authenticated;

create or replace function public.hub_kind_auftraege()
returns table (id uuid, datum date, auftrag jsonb)
language sql
stable
security definer
set search_path = ''
as $$ select * from public.hub_intern_auftraege((select auth.uid())) $$;
revoke all on function public.hub_kind_auftraege() from public, anon;
grant execute on function public.hub_kind_auftraege() to authenticated;

-- «Als Schüler ansehen»: dieselben Aufträge für die Lehrperson dieses Kindes
create or replace function public.hub_ansicht_auftraege(p_schueler uuid)
returns table (id uuid, datum date, auftrag jsonb)
language sql
stable
security definer
set search_path = ''
as $$
  select a.* from public.hub_intern_auftraege(p_schueler) a
  where exists (select 1 from public.schueler s where s.id = p_schueler and s.lehrperson_id = (select auth.uid()))
$$;
revoke all on function public.hub_ansicht_auftraege(uuid) from public, anon;
grant execute on function public.hub_ansicht_auftraege(uuid) to authenticated;

-- Für die Lehrperson: wer welchen Auftrag geschafft hat
create or replace function public.hub_auftraege_stand(p_klasse uuid)
returns table (eintrag_id uuid, schueler_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  select a.id, ks.schueler_id
  from public.klassen k
  join public.klassen_aktuelles a on a.klasse_id = k.id and a.art = 'auftrag'
  join public.klassen_schueler ks on ks.klasse_id = k.id and (a.empfaenger is null or ks.schueler_id = any (a.empfaenger))
  where k.id = p_klasse and k.lehrperson_id = (select auth.uid()) and public.hub_intern_auftrag_fertig(ks.schueler_id, a.auftrag)
$$;
revoke all on function public.hub_auftraege_stand(uuid) from public, anon;
grant execute on function public.hub_auftraege_stand(uuid) to authenticated;

-- Hinweise auf der Klassenkarte, neu mit «auftrag» (zwei Spalten mehr, darum zuerst löschen)
drop function public.hub_klassen_hinweise();
create or replace function public.hub_klassen_hinweise()
returns table (klasse_id uuid, art text, anzahl int, von int, ziel text, kinder uuid[], titel text, datum date)
language sql
stable
security definer
set search_path = ''
as $$
  with heute as (select (now() at time zone 'Europe/Zurich')::date as tag),
  mitglied as (
    select ks.klasse_id, ks.schueler_id, s.erstellt_am, count(*) over (partition by ks.klasse_id)::int as gross
    from public.klassen k
    join public.klassen_schueler ks on ks.klasse_id = k.id
    join public.schueler s on s.id = ks.schueler_id
    where k.lehrperson_id = (select auth.uid())
  ),
  seit as (
    select k.id as klasse_id, a.art, greatest(coalesce(g.zeit, '-infinity'::timestamptz), now() - interval '14 days') as ab
    from public.klassen k
    cross join (values ('kontrolle'), ('fehler')) a(art)
    left join public.klassen_gesehen g on g.klasse_id = k.id and g.art = a.art
    where k.lehrperson_id = (select auth.uid())
  ),
  kontrollen as (
    select m.klasse_id, m.gross, e.schueler_id, e.lektion, max(e.zeit) as zeit
    from mitglied m
    join seit on seit.klasse_id = m.klasse_id and seit.art = 'kontrolle'
    join public.lektion_ereignisse e on e.schueler_id = m.schueler_id and e.art = 'kontrolle' and e.zeit > seit.ab
    group by 1, 2, 3, 4
  ),
  fehler as (
    select m.klasse_id, m.gross, p.vorlage, count(distinct p.schueler_id)::int as n, array_agg(distinct p.schueler_id) as kinder
    from mitglied m
    join seit on seit.klasse_id = m.klasse_id and seit.art = 'fehler'
    join public.aufgaben_protokoll p on p.schueler_id = m.schueler_id and p.ergebnis = 'falsch' and p.vorlage <> '' and p.erstellt_am > seit.ab
    group by 1, 2, 3
    having count(distinct p.schueler_id) >= greatest(3, ceil(m.gross / 4.0))
  ),
  geuebt as (
    select m.klasse_id, m.gross, m.schueler_id,
      (greatest(
        m.erstellt_am,
        (select max(r.erstellt_am) from public.runden r where r.schueler_id = m.schueler_id),
        (select max(l.aktualisiert) from public.lektion_laeufe l where l.schueler_id = m.schueler_id),
        (select max(t.zuletzt) from public.kind_tage t where t.schueler_id = m.schueler_id)
      ) at time zone 'Europe/Zurich')::date as zuletzt
    from mitglied m
  ),
  pause as (
    select g.klasse_id, g.gross, g.schueler_id
    from geuebt g, heute
    where g.zuletzt <= heute.tag - 7
      and not exists (select 1 from public.ferien f where f.lehrperson_id = (select auth.uid()) and heute.tag between f.von and f.bis)
      -- Jeder Tag zählt, nur Ferientage nicht. Länger als 120 Tage zurück muss man nicht zählen.
      and (
        select count(*) from generate_series(greatest(g.zuletzt, heute.tag - 120) + 1, heute.tag, interval '1 day') d(tag)
        where not exists (select 1 from public.ferien f where f.lehrperson_id = (select auth.uid()) and d.tag::date between f.von and f.bis)
      ) >= 7
  ),
  -- Heute oder morgen fällige Aufträge: Kinder, die noch nicht fertig sind
  auftraege as (
    select m.klasse_id, m.gross, a.id, a.text, a.datum, count(*)::int as n, array_agg(m.schueler_id) as kinder
    from mitglied m
    join public.klassen_aktuelles a on a.klasse_id = m.klasse_id and a.art = 'auftrag'
    cross join heute
    where a.datum between heute.tag and heute.tag + 1
      and (a.empfaenger is null or m.schueler_id = any (a.empfaenger))
      and (a.sichtbar_ab is null or a.sichtbar_ab <= heute.tag)
      and (a.sichtbar_bis is null or a.sichtbar_bis >= heute.tag)
      and not public.hub_intern_auftrag_fertig(m.schueler_id, a.auftrag)
    group by 1, 2, 3, 4, 5
  )
  select k.klasse_id, 'kontrolle', count(*)::int, k.gross, (array_agg(k.lektion order by k.zeit desc))[1], array_agg(distinct k.schueler_id), null::text, null::date
    from kontrollen k group by k.klasse_id, k.gross
  union all
  (select distinct on (f.klasse_id) f.klasse_id, 'fehler', f.n, f.gross, f.vorlage, f.kinder, null, null
    from fehler f order by f.klasse_id, f.n desc, f.vorlage)
  union all
  select p.klasse_id, 'pause', count(*)::int, p.gross, null, array_agg(p.schueler_id), null, null
    from pause p group by p.klasse_id, p.gross
  union all
  (select distinct on (a.klasse_id) a.klasse_id, 'auftrag', a.n, a.gross, a.id::text, a.kinder, a.text, a.datum
    from auftraege a order by a.klasse_id, a.datum, a.n desc, a.id)
$$;
revoke all on function public.hub_klassen_hinweise() from public, anon;
grant execute on function public.hub_klassen_hinweise() to authenticated;
