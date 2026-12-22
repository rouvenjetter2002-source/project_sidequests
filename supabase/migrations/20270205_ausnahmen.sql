-- Ausnahmen für einzelne Schüler: Sidequests, Lernen und das Handy anders einstellen als für die Klasse.
-- leer (null) = wie die Klasse. Die Ausnahme ist stärker als alle Klassen des Kindes. «bis» ist der letzte Tag (leer: ohne Ende).
create table public.kind_ausnahmen (
  schueler_id uuid primary key references public.schueler(id) on delete cascade,
  sidequests text check (sidequests in ('offen', 'gesperrt')),
  lernen text check (lernen in ('offen', 'gesperrt')),
  handy text check (handy in ('aus', 'hinweis', 'sperren')),
  bis date,
  check (coalesce(sidequests, lernen, handy) is not null)
);
alter table public.kind_ausnahmen enable row level security;
revoke all on public.kind_ausnahmen from anon, authenticated;
grant select, insert, update, delete on public.kind_ausnahmen to authenticated;
create policy "ausnahmen_eigene_schueler" on public.kind_ausnahmen for all to authenticated
  using (exists (select 1 from public.schueler s where s.id = schueler_id and s.lehrperson_id = (select auth.uid())))
  with check (exists (select 1 from public.schueler s where s.id = schueler_id and s.lehrperson_id = (select auth.uid())));

-- Die Ausnahme, die heute gilt (intern)
create or replace function public.hub_intern_ausnahme(p_kind uuid)
returns setof public.kind_ausnahmen
language sql
stable
security definer
set search_path = ''
as $$
  select * from public.kind_ausnahmen a
  where a.schueler_id = p_kind and (a.bis is null or a.bis >= (now() at time zone 'Europe/Zurich')::date)
$$;
revoke all on function public.hub_intern_ausnahme(uuid) from public, anon, authenticated;

create or replace function public.hub_kind_sperre()
returns table (sidequests_zu boolean, sidequests_bis timestamptz, lernen_zu boolean, lernen_bis timestamptz, sounds_an boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  a public.kind_ausnahmen;
begin
  select * into a from public.hub_intern_ausnahme(ich);
  return query
    select
      case a.sidequests when 'offen' then false when 'gesperrt' then true else coalesce(bool_or(kl.sidequests_gesperrt or coalesce(kl.sidequests_bis > now(), false)), false) end,
      case when a.sidequests is null then max(case when kl.sidequests_gesperrt then null else kl.sidequests_bis end) end,
      case a.lernen when 'offen' then false when 'gesperrt' then true else coalesce(bool_or(kl.lernen_gesperrt or coalesce(kl.lernen_bis > now(), false)), false) end,
      case when a.lernen is null then max(case when kl.lernen_gesperrt then null else kl.lernen_bis end) end,
      coalesce(bool_and(kl.sounds_erlaubt), true)
    from public.klassen_schueler ks
    join public.klassen kl on kl.id = ks.klasse_id
    where ks.schueler_id = ich;
end;
$$;

create or replace function public.hub_kind_spielstand()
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
      coalesce(k.erklaerung_pflicht, 'erstesMal'), coalesce(k.erklaerung_faktor, 1), coalesce((select a.handy from public.hub_intern_ausnahme(ich) a), k.handy_modus, 'hinweis'),
      public.hub_intern_flamme(ich), public.hub_intern_quests_abrechnen(ich)
    from (select 1) x
    left join lateral (
      select kl.erklaerung_pflicht, kl.erklaerung_faktor, kl.handy_modus
      from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id
      where ks.schueler_id = ich order by kl.erstellt_am limit 1
    ) k on true;
end;
$$;
