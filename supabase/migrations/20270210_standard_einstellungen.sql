-- Standard-Einstellungen pro Schulstufe: Primar, Sek oder Kanti setzt alle passenden Einstellungen einer Klasse auf einmal.
-- Die Werte stehen nur hier (Tabelle). Leere Übungszeiten = immer offen. «Lernen» ist im Standard immer offen.
create table public.schulstufen_standard (
  schulstufe text primary key check (schulstufe in ('primar', 'sek', 'kanti')),
  sterne int not null check (sterne between 1 and 7),
  gruselig_weg boolean not null,
  rangliste boolean not null,
  duelle boolean not null,
  woche_von time,
  woche_bis time,
  frei_von time,
  frei_bis time,
  handy text not null check (handy in ('aus', 'hinweis', 'sperren')),
  sounds boolean not null,
  check (num_nulls(woche_von, woche_bis, frei_von, frei_bis) in (0, 4))
);
alter table public.schulstufen_standard enable row level security;
revoke all on public.schulstufen_standard from anon, authenticated;
grant select on public.schulstufen_standard to authenticated;
create policy "standard_lesen" on public.schulstufen_standard for select to authenticated using (true);
insert into public.schulstufen_standard values
  ('primar', 2, true, false, false, '7:00', '19:00', '8:00', '19:00', 'hinweis', true),
  ('sek', 7, false, true, true, '6:00', '21:00', '8:00', '21:00', 'hinweis', true),
  ('kanti', 7, false, true, true, null, null, null, null, 'aus', true);

-- Neu: setzt alles auf den Standard der Stufe (vorher nur Sterne und Gruseliges). Sperren, Ausnahmen, Ferien und einzeln ausgeblendete Gegenstände bleiben.
create or replace function public.hub_klasse_schulstufe_setzen(p_klasse uuid, p_stufe text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  s public.schulstufen_standard;
begin
  select * into s from public.schulstufen_standard where schulstufe = p_stufe;
  if not found then
    raise exception 'ungueltige_stufe';
  end if;
  if not exists (select 1 from public.klassen k where k.id = p_klasse and k.lehrperson_id = (select auth.uid())) then
    raise exception 'klasse_unbekannt';
  end if;
  delete from public.klassen_sterne where klasse_id = p_klasse;
  perform public.hub_klasse_sterne_setzen(p_klasse, null, s.sterne);
  update public.klassen set schulstufe = p_stufe, rangliste_an = s.rangliste, duelle_an = s.duelle, handy_modus = s.handy, sounds_erlaubt = s.sounds
    where id = p_klasse;
  if s.gruselig_weg then
    insert into public.klassen_ausgeblendet (klasse_id, art, objekt) values (p_klasse, 'gegenstand', 'gruselig') on conflict do nothing;
  else
    delete from public.klassen_ausgeblendet where klasse_id = p_klasse and art = 'gegenstand' and objekt = 'gruselig';
  end if;
  delete from public.klassen_zeiten where klasse_id = p_klasse;
  if s.woche_von is not null then
    insert into public.klassen_zeiten (klasse_id, bereich, woche_von, woche_bis, frei_von, frei_bis)
      values (p_klasse, 'sidequests', s.woche_von, s.woche_bis, s.frei_von, s.frei_bis);
  end if;
end;
$$;

-- Neue Klasse gleich mit Schulstufe (beides oder nichts). Läuft mit den Rechten der Lehrperson.
create function public.hub_klasse_erstellen(p_name text, p_stufe text)
returns uuid
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  neu uuid;
begin
  insert into public.klassen (name) values (p_name) returning id into neu;
  perform public.hub_klasse_schulstufe_setzen(neu, p_stufe);
  return neu;
end;
$$;
revoke execute on function public.hub_klasse_erstellen(text, text) from public, anon;
grant execute on function public.hub_klasse_erstellen(text, text) to authenticated;
