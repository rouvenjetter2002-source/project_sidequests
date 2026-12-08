-- Neuer Lehrer-Hub, Schritt 6: Fortschritt der Kinder pro Thema, zuletzt aktiv, «braucht Hilfe».
-- Fach und Thema sind die Kennungen aus dem Programm (z. B. 'mathe' und 'm2').

alter table public.schueler add column zuletzt_aktiv timestamptz;

create table public.themen_stand (
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  fach text not null check (fach in ('mathe', 'deutsch', 'englisch', 'franzoesisch')),
  thema text not null check (thema ~ '^[a-z0-9_-]{1,30}$'),
  -- 0 bis 7 Sterne; die Stufe ist Sterne + 1 (höchstens 7)
  sterne int not null default 0 check (sterne between 0 and 7),
  -- Bestes Ergebnis ohne Stern (0 bis 100)
  prozent int not null default 0 check (prozent between 0 and 100),
  -- Runden hintereinander ohne Stern (für «braucht Hilfe»)
  runden_ohne_stern int not null default 0 check (runden_ohne_stern >= 0),
  zuletzt timestamptz not null default now(),
  primary key (schueler_id, thema)
);

alter table public.themen_stand enable row level security;

-- Lesen: das Kind sich selbst, die Lehrperson ihre Kinder. Schreiben nur über hub_runde_speichern.
create policy "themen_stand_lesen" on public.themen_stand
  for select to authenticated using (
    schueler_id = (select auth.uid())
    or exists (select 1 from public.schueler s where s.id = schueler_id and s.lehrperson_id = (select auth.uid()))
  );

revoke all on public.themen_stand from anon, authenticated;
grant select on public.themen_stand to authenticated;

-- Ein Kind beendet eine Runde. Die Datenbank entscheidet über den Stern (gleiche Regeln wie im Programm):
-- Stern nur, wenn alles gleich beim ersten Versuch richtig war und höchstens 1 Hinweis gekauft wurde.
create or replace function public.hub_runde_speichern(
  p_fach text, p_thema text, p_richtig int, p_gesamt int, p_hinweise int, p_nachtraeglich int
)
returns table (sterne int, prozent int, stern boolean)
language plpgsql
volatile
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  ich uuid := auth.uid();
  alt public.themen_stand;
  p int;
  gibt_stern boolean;
begin
  if ich is null or not exists (select 1 from public.schueler s where s.id = ich) then
    raise exception 'kein_kind';
  end if;
  if p_gesamt is null or p_gesamt < 1 or p_gesamt > 50 or p_richtig < 0 or p_richtig > p_gesamt
     or p_hinweise < 0 or p_nachtraeglich < 0 then
    raise exception 'ungueltige_runde';
  end if;

  update public.schueler set zuletzt_aktiv = now() where id = ich;

  select * into alt from public.themen_stand t where t.schueler_id = ich and t.thema = p_thema for update;
  if not found then
    alt.sterne := 0;
    alt.prozent := 0;
    alt.runden_ohne_stern := 0;
  end if;

  p := round(p_richtig * 100.0 / p_gesamt);
  gibt_stern := p >= 100 and p_nachtraeglich = 0 and p_hinweise <= 1 and alt.sterne < 7;

  if gibt_stern then
    alt.sterne := alt.sterne + 1;
    alt.prozent := case when alt.sterne >= 7 then 100 else 0 end;
    alt.runden_ohne_stern := 0;
  elsif alt.sterne < 7 then
    alt.prozent := greatest(alt.prozent, least(p, 99));
    alt.runden_ohne_stern := alt.runden_ohne_stern + 1;
  end if;

  insert into public.themen_stand as t (schueler_id, fach, thema, sterne, prozent, runden_ohne_stern, zuletzt)
  values (ich, p_fach, p_thema, alt.sterne, alt.prozent, alt.runden_ohne_stern, now())
  on conflict (schueler_id, thema) do update
    set sterne = excluded.sterne, prozent = excluded.prozent,
        runden_ohne_stern = excluded.runden_ohne_stern, zuletzt = excluded.zuletzt;

  return query select alt.sterne, alt.prozent, gibt_stern;
end;
$$;

-- Ein Kind meldet sich an oder öffnet den Kinderbereich: zuletzt aktiv merken
create or replace function public.hub_kind_aktiv()
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.schueler set zuletzt_aktiv = now() where id = (select auth.uid());
$$;

-- Welche Grundkurse das angemeldete Kind sieht (eingeschaltet in mindestens einer seiner Klassen)
create or replace function public.hub_meine_grundkurse()
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(array_agg(distinct kk.grundkurs), '{}')
  from public.klassen_schueler ks
  join public.klassen_kurse kk on kk.klasse_id = ks.klasse_id
  where ks.schueler_id = (select auth.uid()) and kk.grundkurs is not null;
$$;

-- Für die Lehrperson: welche ihrer Kinder Hilfe brauchen, pro Klasse.
-- Grund 'runden': in einem Thema 3 Runden hintereinander ohne Stern.
-- Grund 'inaktiv': schon einmal aktiv, aber seit 7 Tagen nicht mehr.
create or replace function public.hub_hilfe_liste()
returns table (klasse_id uuid, schueler_id uuid, gruende text[])
language sql
stable
security definer
set search_path = ''
as $$
  select ks.klasse_id, s.id,
    array_remove(array[
      case when exists (select 1 from public.themen_stand t where t.schueler_id = s.id and t.runden_ohne_stern >= 3) then 'runden' end,
      case when s.zuletzt_aktiv < now() - interval '7 days' then 'inaktiv' end
    ], null)
  from public.schueler s
  join public.klassen_schueler ks on ks.schueler_id = s.id
  where s.lehrperson_id = (select auth.uid())
    and (
      exists (select 1 from public.themen_stand t where t.schueler_id = s.id and t.runden_ohne_stern >= 3)
      or s.zuletzt_aktiv < now() - interval '7 days'
    );
$$;

revoke execute on function public.hub_runde_speichern(text, text, int, int, int, int) from public, anon;
revoke execute on function public.hub_kind_aktiv() from public, anon;
revoke execute on function public.hub_meine_grundkurse() from public, anon;
revoke execute on function public.hub_hilfe_liste() from public, anon;
grant execute on function public.hub_runde_speichern(text, text, int, int, int, int) to authenticated;
grant execute on function public.hub_kind_aktiv() to authenticated;
grant execute on function public.hub_meine_grundkurse() to authenticated;
grant execute on function public.hub_hilfe_liste() to authenticated;
