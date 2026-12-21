-- Sound-Pakete «Arcade», «Kristall» und «Arena». Preise nur hier in der Datenbank.
insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('sound-arcade', 'sound', 'shop', 500),
  ('sound-kristall', 'sound', 'shop', 5000),
  ('sound-arena', 'sound', 'shop', 25000)
on conflict (gegenstand) do update set kategorie = excluded.kategorie, quelle = excluded.quelle, preis = excluded.preis;

-- Schalter pro Klasse: Die Lehrperson kann alle Sounds ausschalten.
alter table public.klassen add column if not exists sounds_erlaubt boolean not null default true;
grant update (sounds_erlaubt) on public.klassen to authenticated;

-- Das Kind fragt zusammen mit den Sperren nach. Sind Sounds in einer seiner Klassen aus, sind sie für das Kind aus.
drop function if exists public.hub_kind_sperre();
create function public.hub_kind_sperre()
returns table (sidequests_zu boolean, sidequests_bis timestamptz, lernen_zu boolean, lernen_bis timestamptz, sounds_an boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
begin
  return query
    select
      coalesce(bool_or(kl.sidequests_gesperrt or coalesce(kl.sidequests_bis > now(), false)), false),
      max(case when kl.sidequests_gesperrt then null else kl.sidequests_bis end),
      coalesce(bool_or(kl.lernen_gesperrt or coalesce(kl.lernen_bis > now(), false)), false),
      max(case when kl.lernen_gesperrt then null else kl.lernen_bis end),
      coalesce(bool_and(kl.sounds_erlaubt), true)
    from public.klassen_schueler ks
    join public.klassen kl on kl.id = ks.klasse_id
    where ks.schueler_id = ich;
end;
$$;

revoke execute on function public.hub_kind_sperre() from public, anon;
grant execute on function public.hub_kind_sperre() to authenticated;
