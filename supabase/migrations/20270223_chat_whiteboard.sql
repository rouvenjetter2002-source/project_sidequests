-- Chat: Die Lehrperson schickt ein echtes Whiteboard, kein Bild davon. Die Nachricht zeigt auf das Blatt,
-- darum sieht der Schüler immer den neusten Stand. Zeichnen kann nur die Lehrperson.
-- Eigene Bilder und PDF gehen nicht mehr. Nur das Bild des Lernschritts, das der Chat bei einer Frage selbst macht, bleibt.
-- Kein Fremdschlüssel: Wird das Blatt gelöscht, sagt die Nachricht das, statt leer dazustehen.
alter table public.chat_post add column tafel uuid check (tafel is null or lehrer);

drop function public.chat_dialog(uuid, uuid, text, text, text, bigint, boolean, bigint, jsonb);
create function public.chat_dialog(k uuid, s uuid, nachricht text default null, aufgabe text default null, anhang text default null, gesehen bigint default null, fertig boolean default null, vor bigint default null, p_ansicht jsonb default null, p_tafel uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare lehr boolean;
begin
  select l.lehrperson_id = auth.uid() into lehr from public.klassen l
    join public.klassen_schueler m on m.klasse_id = l.id
    join public.chat_klassen c on c.klasse = l.id and c.aktiv
    where l.id = k and m.schueler_id = s and auth.uid() in (s, l.lehrperson_id);
  if lehr is null then raise exception 'Kein Zugriff'; end if;
  if nachricht is not null then
    if btrim(nachricht) = '' or (anhang is not null and (lehr or aufgabe is null or anhang !~ ('^' || auth.uid()::text || '/' || k::text || '/' || s::text || '/[0-9a-f-]{36}[.]png$'))) then
      raise exception 'Ungültige Nachricht';
    end if;
    -- Nur die Lehrperson, und nur ein Blatt dieser Klasse
    if p_tafel is not null and not (lehr and exists (select from public.klassen_whiteboards w where w.id = p_tafel and w.klasse_id = k)) then
      raise exception 'Ungültiges Whiteboard';
    end if;
    insert into public.chat_post (klasse, kind, lehrer, inhalt, frage, datei, ansicht, tafel) values (k, s, lehr, nachricht, aufgabe, anhang, p_ansicht, p_tafel);
  end if;
  if gesehen is not null then
    update public.chat_post set gelesen = true where klasse = k and kind = s and id <= gesehen and lehrer <> lehr and not gelesen;
    if lehr and fertig is not null then update public.chat_post set erledigt = fertig where klasse = k and kind = s and id = gesehen; end if;
  end if;
  return (select coalesce(jsonb_agg(to_jsonb(t) order by t.id), '[]') from (
    select p.id, p.zeit, p.inhalt, p.frage, p.datei, p.lehrer, p.erledigt, p.ansicht, p.tafel from public.chat_post p
    where p.klasse = k and p.kind = s and (vor is null or p.id < vor) order by p.id desc limit 50
  ) t);
end $$;
revoke execute on function public.chat_dialog(uuid, uuid, text, text, text, bigint, boolean, bigint, jsonb, uuid) from public, anon;
grant execute on function public.chat_dialog(uuid, uuid, text, text, text, bigint, boolean, bigint, jsonb, uuid) to authenticated;

-- Der Inhalt eines geschickten Blattes, nur für die zwei Personen dieses Gesprächs.
-- «seit» ist der Stand, den der Browser schon hat: Hat sich nichts geändert, kommt nur die Zeit zurück.
create function public.chat_tafel(k uuid, s uuid, blatt uuid, seit timestamptz default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select from public.klassen l
    join public.klassen_schueler m on m.klasse_id = l.id and m.schueler_id = s
    join public.chat_klassen c on c.klasse = l.id and c.aktiv
    join public.chat_post p on p.klasse = l.id and p.kind = s and p.tafel = blatt
    where l.id = k and auth.uid() in (s, l.lehrperson_id)) then
    raise exception 'Kein Zugriff';
  end if;
  return (select case when w.geaendert_am = seit then jsonb_build_object('zeit', w.geaendert_am)
    else jsonb_build_object('zeit', w.geaendert_am, 'name', w.name, 'hintergrund', w.hintergrund, 'teile', w.inhalt) end
    from public.klassen_whiteboards w where w.id = blatt and w.klasse_id = k);
end $$;
revoke execute on function public.chat_tafel(uuid, uuid, uuid, timestamptz) from public, anon;
grant execute on function public.chat_tafel(uuid, uuid, uuid, timestamptz) to authenticated;

update storage.buckets set allowed_mime_types = array['image/png'] where id = 'chat-privat';
