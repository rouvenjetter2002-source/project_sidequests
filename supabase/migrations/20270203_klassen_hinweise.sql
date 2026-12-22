-- Hinweise auf der Klassenkarte («Meine Klassen»):
-- * kontrolle: neue Lernkontrollen, seit die Lehrperson den Reiter «Fortschritt» zuletzt offen hatte (höchstens 14 Tage zurück).
-- * fehler: mindestens ein Viertel der Klasse (und mindestens 3 Kinder) löste dieselbe Aufgabenart nicht,
--   seit der Reiter «Aufgaben» zuletzt offen war (höchstens 14 Tage zurück).
-- * pause: Kinder, die 7 Tage nicht geübt haben. Tage in den Ferien zählen nicht, in den Ferien kommt kein Hinweis.

create table public.klassen_gesehen (
  klasse_id uuid not null references public.klassen(id) on delete cascade,
  art text not null check (art in ('kontrolle', 'fehler')),
  zeit timestamptz not null default now(),
  primary key (klasse_id, art)
);
alter table public.klassen_gesehen enable row level security;
revoke all on public.klassen_gesehen from anon, authenticated;

create or replace function public.hub_klassen_hinweise()
returns table (klasse_id uuid, art text, anzahl int, von int, ziel text, kinder uuid[])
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
  )
  select k.klasse_id, 'kontrolle', count(*)::int, k.gross, (array_agg(k.lektion order by k.zeit desc))[1], array_agg(distinct k.schueler_id)
    from kontrollen k group by k.klasse_id, k.gross
  union all
  (select distinct on (f.klasse_id) f.klasse_id, 'fehler', f.n, f.gross, f.vorlage, f.kinder
    from fehler f order by f.klasse_id, f.n desc, f.vorlage)
  union all
  select p.klasse_id, 'pause', count(*)::int, p.gross, null, array_agg(p.schueler_id)
    from pause p group by p.klasse_id, p.gross
$$;
revoke all on function public.hub_klassen_hinweise() from public, anon;
grant execute on function public.hub_klassen_hinweise() to authenticated;

-- Die Lehrperson hat den Reiter geöffnet: Ab jetzt zählt nur Neues
create or replace function public.hub_hinweis_gesehen(p_klasse uuid, p_art text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.klassen k where k.id = p_klasse and k.lehrperson_id = auth.uid()) then
    raise exception 'keine_berechtigung';
  end if;
  insert into public.klassen_gesehen (klasse_id, art) values (p_klasse, p_art)
  on conflict (klasse_id, art) do update set zeit = now();
end;
$$;
revoke all on function public.hub_hinweis_gesehen(uuid, text) from public, anon;
grant execute on function public.hub_hinweis_gesehen(uuid, text) to authenticated;
