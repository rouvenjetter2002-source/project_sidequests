-- Einstellung pro Klasse: Was sehen Kinder, wenn sie «Lernen» auf einem Handy öffnen?
--   hinweis = Hinweis mit «Trotzdem weitermachen» (Standard), sperren = nur der Hinweis, aus = kein Hinweis
alter table public.klassen add column if not exists handy_modus text not null default 'hinweis'
  check (handy_modus in ('hinweis', 'sperren', 'aus'));
grant update (handy_modus) on public.klassen to authenticated;

-- Der Spielstand des Kindes liefert die Einstellung der Klasse mit
drop function if exists public.hub_kind_spielstand();
create function public.hub_kind_spielstand()
returns table (coins int, besitz text[], ausruestung jsonb, lernstand jsonb, erklaerung_pflicht text, erklaerung_faktor numeric, handy_modus text)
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
      coalesce(k.erklaerung_pflicht, 'erstesMal'), coalesce(k.erklaerung_faktor, 1), coalesce(k.handy_modus, 'hinweis')
    from (select 1) x
    left join lateral (
      select kl.erklaerung_pflicht, kl.erklaerung_faktor, kl.handy_modus
      from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id
      where ks.schueler_id = ich order by kl.erstellt_am limit 1
    ) k on true;
end;
$$;

revoke execute on function public.hub_kind_spielstand() from public, anon;
grant execute on function public.hub_kind_spielstand() to authenticated;
