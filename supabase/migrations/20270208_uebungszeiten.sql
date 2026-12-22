-- Übungszeiten pro Klasse: Ausserhalb der Zeiten sind «Sidequests» oder «Lernen» von selbst gesperrt.
-- Keine Zeile = immer offen. In den Ferien der Lehrperson gelten die Zeiten vom Wochenende.
create table public.klassen_zeiten (
  klasse_id uuid not null references public.klassen(id) on delete cascade,
  bereich text not null check (bereich in ('sidequests', 'lernen')),
  woche_von time not null,
  woche_bis time not null,
  frei_von time not null,
  frei_bis time not null,
  primary key (klasse_id, bereich),
  constraint zeiten_reihenfolge check (woche_von < woche_bis and frei_von < frei_bis)
);
alter table public.klassen_zeiten enable row level security;
revoke all on public.klassen_zeiten from anon, authenticated;
grant select, insert, update, delete on public.klassen_zeiten to authenticated;
create policy "zeiten_eigene_klassen" on public.klassen_zeiten for all to authenticated
  using (exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid())))
  with check (exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid())));

-- Intern: Wann ist der Bereich in dieser Klasse ab p_ab das nächste Mal offen? (p_ab selbst = jetzt schon offen)
create function public.hub_intern_zeit_offen(p_klasse uuid, p_bereich text, p_ab timestamptz)
returns timestamptz
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  z public.klassen_zeiten;
  tag date := (p_ab at time zone 'Europe/Zurich')::date;
  frei boolean;
  anfang timestamptz;
  ende timestamptz;
begin
  select * into z from public.klassen_zeiten where klasse_id = p_klasse and bereich = p_bereich;
  if not found then return p_ab; end if;
  loop
    frei := extract(isodow from tag) > 5 or exists (
      select 1 from public.ferien f join public.klassen k on k.lehrperson_id = f.lehrperson_id
      where k.id = p_klasse and tag between f.von and f.bis);
    anfang := (tag + case when frei then z.frei_von else z.woche_von end) at time zone 'Europe/Zurich';
    ende := (tag + case when frei then z.frei_bis else z.woche_bis end) at time zone 'Europe/Zurich';
    if p_ab < ende then return greatest(p_ab, anfang); end if;
    tag := tag + 1;
  end loop;
end;
$$;
revoke all on function public.hub_intern_zeit_offen(uuid, text, timestamptz) from public, anon, authenticated;

-- Intern: Sperre eines Bereichs für ein Kind um p_jetzt. «zeit» = nur wegen der Übungszeiten zu (dann darf es Angefangenes fertig machen).
-- Mehrere Klassen: offen ist nur, was in allen offen ist (wie bisher bei den Sperren).
create function public.hub_intern_sperre(p_kind uuid, p_bereich text, p_jetzt timestamptz, out zu boolean, out bis timestamptz, out zeit boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ausnahme text;
  fest boolean;
  hand timestamptz;
  t timestamptz;
  neu timestamptz;
begin
  zu := false; bis := null; zeit := false;
  select case p_bereich when 'sidequests' then a.sidequests else a.lernen end into ausnahme from public.hub_intern_ausnahme(p_kind) a;
  if ausnahme is not null then zu := ausnahme = 'gesperrt'; return; end if;

  select coalesce(bool_or(case p_bereich when 'sidequests' then kl.sidequests_gesperrt else kl.lernen_gesperrt end), false),
         max(case p_bereich when 'sidequests' then kl.sidequests_bis else kl.lernen_bis end)
    into fest, hand
  from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id where ks.schueler_id = p_kind;
  if fest then zu := true; return; end if;

  /* Von der Handsperre (oder jetzt) an die erste Zeit suchen, in der alle Klassen offen sind */
  t := greatest(p_jetzt, hand);
  for i in 1..20 loop
    select max(public.hub_intern_zeit_offen(ks.klasse_id, p_bereich, t)) into neu from public.klassen_schueler ks where ks.schueler_id = p_kind;
    exit when neu is null or neu = t;
    t := neu;
    if i = 20 then zu := true; zeit := true; return; end if; /* Die Zeiten der Klassen überschneiden sich nie */
  end loop;
  zu := t > p_jetzt;
  if zu then bis := t; zeit := coalesce(hand <= p_jetzt, true); end if;
end;
$$;
revoke all on function public.hub_intern_sperre(uuid, text, timestamptz) from public, anon, authenticated;

drop function public.hub_kind_sperre();
create function public.hub_kind_sperre()
returns table (sidequests_zu boolean, sidequests_bis timestamptz, lernen_zu boolean, lernen_bis timestamptz, sounds_an boolean, sidequests_zeit boolean, lernen_zeit boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
begin
  return query
    select s.zu, s.bis, l.zu, l.bis,
      coalesce((select bool_and(kl.sounds_erlaubt) from public.klassen_schueler ks join public.klassen kl on kl.id = ks.klasse_id where ks.schueler_id = ich), true),
      s.zeit, l.zeit
    from public.hub_intern_sperre(ich, 'sidequests', now()) s, public.hub_intern_sperre(ich, 'lernen', now()) l;
end;
$$;
revoke execute on function public.hub_kind_sperre() from public, anon;
grant execute on function public.hub_kind_sperre() to authenticated;
