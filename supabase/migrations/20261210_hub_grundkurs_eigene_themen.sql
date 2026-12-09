-- Eigene Themen und Aufgaben in den Grundkursen (Mathe, Deutsch, Englisch, Französisch).
-- Jede Lehrperson bekommt pro Grundkurs einen unsichtbaren «Begleit-Kurs» (kurse.grundkurs). Seine Themen und Aufgaben
-- verhalten sich wie die eines eigenen Kurses, erscheinen für die Kinder aber im Grundkurs, sobald dieser in ihrer Klasse eingeschaltet ist.

alter table public.kurse add column grundkurs text check (grundkurs in ('mathe', 'deutsch', 'englisch', 'franzoesisch'));
create unique index kurse_grundkurs_pro_lehrperson on public.kurse (lehrperson_id, grundkurs) where grundkurs is not null;

-- Begleit-Kurs holen, oder anlegen, wenn es ihn noch nicht gibt
create or replace function public.hub_begleitkurs(p_grundkurs text)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  gefunden uuid;
  basis text;
begin
  if ich is null or not exists (select 1 from public.lehrpersonen l where l.id = ich) then
    raise exception 'keine_lehrperson';
  end if;
  if p_grundkurs not in ('mathe', 'deutsch', 'englisch', 'franzoesisch') then
    raise exception 'ungueltige_angaben';
  end if;
  select ku.id into gefunden from public.kurse ku where ku.lehrperson_id = ich and ku.grundkurs = p_grundkurs;
  if gefunden is not null then
    return gefunden;
  end if;
  basis := case p_grundkurs when 'mathe' then 'Mathe' when 'deutsch' then 'Deutsch' when 'englisch' then 'Englisch' else 'Französisch' end || ' (eigene Themen)';
  begin
    insert into public.kurse (lehrperson_id, name, farbe, grundkurs) values (ich, basis, 'tuerkis', p_grundkurs) returning id into gefunden;
  exception when unique_violation then
    -- Gleicher Name schon bei einem eigenen Kurs
    insert into public.kurse (lehrperson_id, name, farbe, grundkurs) values (ich, left(basis, 26) || ' (2)', 'tuerkis', p_grundkurs) returning id into gefunden;
  end;
  return gefunden;
end;
$$;

revoke execute on function public.hub_begleitkurs(text) from public, anon;
grant execute on function public.hub_begleitkurs(text) to authenticated;

-- Bilder: auch die von eigenen Themen in Grundkursen dürfen die Kinder sehen
create or replace function public.hub_bild_fuer_kind(p_pfad text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.aufgaben a
    join public.themen t on t.id = a.thema_id
    join public.kurse ku on ku.id = t.kurs_id
    join public.klassen k on k.lehrperson_id = ku.lehrperson_id
    join public.klassen_kurse kk on kk.klasse_id = k.id and (kk.kurs_id = ku.id or (ku.grundkurs is not null and kk.grundkurs = ku.grundkurs))
    join public.klassen_schueler ks on ks.klasse_id = k.id
    where ks.schueler_id = (select auth.uid())
      and split_part(p_pfad, '/', 1) = ku.lehrperson_id::text
      and (a.bild ->> 'pfad' = p_pfad or a.erklaerung_bild ->> 'pfad' = p_pfad)
  );
$$;

-- Kinder: eigene Kurse und eigene Themen der Grundkurse, die für ihre Klasse eingeschaltet sind
create or replace function public.hub_kind_eigene_kurse()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(x.kurs order by lower(x.kurs ->> 'name')), '[]'::jsonb)
  from (
    select jsonb_build_object(
      'id', ku.id, 'name', ku.name, 'farbe', ku.farbe, 'grundkurs', ku.grundkurs,
      'themen', (
        select coalesce(jsonb_agg(jsonb_build_object(
          'id', t.id, 'name', t.name,
          'aufgaben', (
            select coalesce(jsonb_agg(jsonb_build_object(
              'id', a.id, 'art', a.art, 'stufe', a.stufe, 'frage', a.frage, 'inhalt', a.inhalt,
              'hinweise', to_jsonb(a.hinweise), 'erklaerung', a.erklaerung,
              'bild', a.bild, 'erklaerungBild', a.erklaerung_bild
            ) order by a.stufe, a.erstellt_am), '[]'::jsonb)
            from public.aufgaben a where a.thema_id = t.id
          )
        ) order by t.reihenfolge, t.erstellt_am), '[]'::jsonb)
        from public.themen t
        where t.kurs_id = ku.id and exists (select 1 from public.aufgaben a where a.thema_id = t.id)
      )
    ) as kurs
    from public.kurse ku
    where (
        exists (
          select 1 from public.klassen_kurse kk
          join public.klassen_schueler ks on ks.klasse_id = kk.klasse_id
          where kk.kurs_id = ku.id and ks.schueler_id = (select auth.uid()))
        or (ku.grundkurs is not null and exists (
          select 1 from public.klassen_kurse kk
          join public.klassen k on k.id = kk.klasse_id
          join public.klassen_schueler ks on ks.klasse_id = k.id
          where kk.grundkurs = ku.grundkurs and k.lehrperson_id = ku.lehrperson_id and ks.schueler_id = (select auth.uid())))
      )
      and exists (
        select 1 from public.themen t join public.aufgaben a on a.thema_id = t.id where t.kurs_id = ku.id)
  ) x;
$$;

revoke execute on function public.hub_kind_eigene_kurse() from public, anon;
grant execute on function public.hub_kind_eigene_kurse() to authenticated;

-- Runde speichern: jetzt auch für eigene Themen in Grundkursen
drop function public.hub_runde_speichern(text, text, int, int, int, int, jsonb);

create or replace function public.hub_runde_speichern(
  p_fach text, p_thema text, p_richtig int, p_gesamt int, p_hinweise int, p_nachtraeglich int,
  p_fehler jsonb default '[]'::jsonb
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
  hoechste int := 7;
  sauber jsonb;
begin
  if ich is null or not exists (select 1 from public.schueler s where s.id = ich) then
    raise exception 'kein_kind';
  end if;
  if p_gesamt is null or p_gesamt < 1 or p_gesamt > 50 or p_richtig < 0 or p_richtig > p_gesamt
     or p_hinweise < 0 or p_nachtraeglich < 0 then
    raise exception 'ungueltige_runde';
  end if;

  if p_fach in ('mathe', 'deutsch', 'englisch', 'franzoesisch')
     and p_thema ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    -- Eigenes Thema der Lehrperson in einem Grundkurs: der Grundkurs muss in einer Klasse des Kindes (bei dieser Lehrperson) eingeschaltet sein
    select max(a.stufe) into hoechste
    from public.themen t
    join public.kurse ku on ku.id = t.kurs_id
    join public.aufgaben a on a.thema_id = t.id
    where t.id::text = p_thema and ku.grundkurs = p_fach
      and exists (
        select 1 from public.klassen_kurse kk
        join public.klassen k on k.id = kk.klasse_id
        join public.klassen_schueler ks on ks.klasse_id = k.id
        where kk.grundkurs = p_fach and k.lehrperson_id = ku.lehrperson_id and ks.schueler_id = ich);
    if hoechste is null then
      raise exception 'fremdes_thema';
    end if;
  elsif p_fach not in ('mathe', 'deutsch', 'englisch', 'franzoesisch') then
    select max(a.stufe) into hoechste
    from public.themen t
    join public.aufgaben a on a.thema_id = t.id
    where t.id::text = p_thema and t.kurs_id::text = p_fach
      and exists (
        select 1 from public.klassen_kurse kk
        join public.klassen_schueler ks on ks.klasse_id = kk.klasse_id
        where kk.kurs_id = t.kurs_id and ks.schueler_id = ich);
    if hoechste is null then
      raise exception 'fremdes_thema';
    end if;
  end if;

  -- Fehlerliste säubern: höchstens 50, nur Text, gekürzt. Alles Ungültige wird weggelassen (die Runde zählt trotzdem).
  if p_fehler is null or jsonb_typeof(p_fehler) <> 'array' then
    sauber := '[]'::jsonb;
  else
    select coalesce(jsonb_agg(jsonb_build_object(
             'id', left(e ->> 'id', 100), 'vorlage', left(e ->> 'vorlage', 100), 'frage', left(e ->> 'frage', 200)
           )), '[]'::jsonb)
    into sauber
    from (select e from jsonb_array_elements(p_fehler) e where jsonb_typeof(e) = 'object' limit 50) x;
  end if;

  update public.schueler set zuletzt_aktiv = now() where id = ich;

  select * into alt from public.themen_stand t where t.schueler_id = ich and t.thema = p_thema for update;
  if not found then
    alt.sterne := 0;
    alt.prozent := 0;
    alt.runden_ohne_stern := 0;
  end if;

  p := round(p_richtig * 100.0 / p_gesamt);
  gibt_stern := p >= 100 and p_nachtraeglich = 0 and p_hinweise <= 1 and alt.sterne < hoechste;

  if gibt_stern then
    alt.sterne := alt.sterne + 1;
    alt.prozent := case when alt.sterne >= hoechste then 100 else 0 end;
    alt.runden_ohne_stern := 0;
  elsif alt.sterne < hoechste then
    alt.prozent := greatest(alt.prozent, least(p, 99));
    alt.runden_ohne_stern := alt.runden_ohne_stern + 1;
  end if;

  insert into public.themen_stand as t (schueler_id, fach, thema, sterne, prozent, runden_ohne_stern, zuletzt)
  values (ich, p_fach, p_thema, alt.sterne, alt.prozent, alt.runden_ohne_stern, now())
  on conflict (schueler_id, thema) do update
    set sterne = excluded.sterne, prozent = excluded.prozent,
        runden_ohne_stern = excluded.runden_ohne_stern, zuletzt = excluded.zuletzt;

  insert into public.runden (schueler_id, fach, thema, richtig, gesamt, hinweise, stern, fehler)
  values (ich, p_fach, p_thema, p_richtig, p_gesamt, p_hinweise, gibt_stern, sauber);

  return query select alt.sterne, alt.prozent, gibt_stern;
end;
$$;

revoke execute on function public.hub_runde_speichern(text, text, int, int, int, int, jsonb) from public, anon;
grant execute on function public.hub_runde_speichern(text, text, int, int, int, int, jsonb) to authenticated;
