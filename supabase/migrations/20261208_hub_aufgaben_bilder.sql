-- Bilder in eigenen Aufgaben: ein Bild zur Frage und eines zur Erklärung.
-- Die Dateien liegen im privaten Speicher «aufgaben-bilder» unter <Lehrperson>/<Zufallsname>.webp (oder .jpg).
-- Lehrpersonen verwalten nur ihren eigenen Ordner. Kinder sehen nur Bilder aus Aufgaben
-- in Kursen, die in einer ihrer Klassen eingeschaltet sind.

-- ---------- Bild in der Aufgabe: { pfad, alt } ----------
create or replace function public.hub_bild_gueltig(p_bild jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_bild is null or (
    jsonb_typeof(p_bild) = 'object'
    and (select count(*) from jsonb_object_keys(p_bild)) = 2
    and jsonb_typeof(p_bild -> 'pfad') = 'string'
    and jsonb_typeof(p_bild -> 'alt') = 'string'
    and (p_bild ->> 'pfad') ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg)$'
    and (p_bild ->> 'alt') = btrim(p_bild ->> 'alt')
    and char_length(p_bild ->> 'alt') between 1 and 150
  );
$$;

alter table public.aufgaben
  add column bild jsonb check (public.hub_bild_gueltig(bild)),
  add column erklaerung_bild jsonb check (public.hub_bild_gueltig(erklaerung_bild));

grant insert (bild, erklaerung_bild) on public.aufgaben to authenticated;
grant update (bild, erklaerung_bild) on public.aufgaben to authenticated;

-- ---------- Speicher ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('aufgaben-bilder', 'aufgaben-bilder', false, 1048576, array['image/webp', 'image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = 1048576, allowed_mime_types = array['image/webp', 'image/jpeg'];

-- Darf das angemeldete Kind dieses Bild sehen? (Bild steckt in einer Aufgabe eines Kurses seiner Klasse,
-- und der Ordner gehört der Lehrperson dieses Kurses.)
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
    join public.klassen_kurse kk on kk.kurs_id = ku.id
    join public.klassen_schueler ks on ks.klasse_id = kk.klasse_id
    where ks.schueler_id = (select auth.uid())
      and split_part(p_pfad, '/', 1) = ku.lehrperson_id::text
      and (a.bild ->> 'pfad' = p_pfad or a.erklaerung_bild ->> 'pfad' = p_pfad)
  );
$$;

revoke execute on function public.hub_bild_fuer_kind(text) from public, anon;
grant execute on function public.hub_bild_fuer_kind(text) to authenticated;

-- Lehrperson: nur im eigenen Ordner, und nur wer wirklich Lehrperson ist
create policy "aufgaben_bilder_lehrperson_lesen" on storage.objects for select to authenticated using (
  bucket_id = 'aufgaben-bilder'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (select 1 from public.lehrpersonen l where l.id = (select auth.uid())));
create policy "aufgaben_bilder_lehrperson_hochladen" on storage.objects for insert to authenticated with check (
  bucket_id = 'aufgaben-bilder'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (select 1 from public.lehrpersonen l where l.id = (select auth.uid())));
create policy "aufgaben_bilder_lehrperson_loeschen" on storage.objects for delete to authenticated using (
  bucket_id = 'aufgaben-bilder'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (select 1 from public.lehrpersonen l where l.id = (select auth.uid())));

-- Kind: nur Bilder aus seinen Aufgaben
create policy "aufgaben_bilder_kind_lesen" on storage.objects for select to authenticated using (
  bucket_id = 'aufgaben-bilder' and public.hub_bild_fuer_kind(name));

-- ---------- Kinder bekommen die Bilder mit ----------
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
      'id', ku.id, 'name', ku.name, 'farbe', ku.farbe,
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
    where exists (
        select 1 from public.klassen_kurse kk
        join public.klassen_schueler ks on ks.klasse_id = kk.klasse_id
        where kk.kurs_id = ku.id and ks.schueler_id = (select auth.uid()))
      and exists (
        select 1 from public.themen t join public.aufgaben a on a.thema_id = t.id where t.kurs_id = ku.id)
  ) x;
$$;

revoke execute on function public.hub_kind_eigene_kurse() from public, anon;
grant execute on function public.hub_kind_eigene_kurse() to authenticated;
