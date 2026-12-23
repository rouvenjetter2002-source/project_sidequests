-- Chat: Eine Frage zu einer Aufgabe schickt die Aufgabe mit dem Stand des Kindes mit (dieselben Angaben wie bei «Aufgaben anschauen»).
-- Damit zeigt der Chat die echte Aufgabenseite und kein Foto. Die Liste sagt neu, wer auf eine Antwort wartet und wer online ist.
alter table public.chat_post add column ansicht jsonb
  check (ansicht is null or (jsonb_typeof(ansicht) = 'object' and jsonb_typeof(ansicht -> 'aufgabe') = 'object' and octet_length(ansicht::text) <= 200000));

drop function public.chat_dialog(uuid, uuid, text, text, text, bigint, boolean, bigint);
create function public.chat_dialog(k uuid, s uuid, nachricht text default null, aufgabe text default null, anhang text default null, gesehen bigint default null, fertig boolean default null, vor bigint default null, p_ansicht jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare lehr boolean;
begin
  select l.lehrperson_id = auth.uid() into lehr from public.klassen l
    join public.klassen_schueler m on m.klasse_id = l.id
    join public.chat_klassen c on c.klasse = l.id and c.aktiv
    where l.id = k and m.schueler_id = s and auth.uid() in (s, l.lehrperson_id);
  if lehr is null then raise exception 'Kein Zugriff'; end if;
  if nachricht is not null then
    if btrim(nachricht) = '' or (anhang is not null and anhang !~ ('^' || auth.uid()::text || '/' || k::text || '/' || s::text || '/[0-9a-f-]{36}[.](png|jpg|webp|pdf)$')) then
      raise exception 'Ungültige Nachricht';
    end if;
    insert into public.chat_post (klasse, kind, lehrer, inhalt, frage, datei, ansicht) values (k, s, lehr, nachricht, aufgabe, anhang, p_ansicht);
  end if;
  if gesehen is not null then
    update public.chat_post set gelesen = true where klasse = k and kind = s and id <= gesehen and lehrer <> lehr and not gelesen;
    if lehr and fertig is not null then update public.chat_post set erledigt = fertig where klasse = k and kind = s and id = gesehen; end if;
  end if;
  return (select coalesce(jsonb_agg(to_jsonb(t) order by t.id), '[]') from (
    select p.id, p.zeit, p.inhalt, p.frage, p.datei, p.lehrer, p.erledigt, p.ansicht from public.chat_post p
    where p.klasse = k and p.kind = s and (vor is null or p.id < vor) order by p.id desc limit 50
  ) t);
end $$;
revoke execute on function public.chat_dialog(uuid, uuid, text, text, text, bigint, boolean, bigint, jsonb) from public, anon;
grant execute on function public.chat_dialog(uuid, uuid, text, text, text, bigint, boolean, bigint, jsonb) to authenticated;

create or replace function public.chat_liste() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(t) order by t.zeit desc nulls last, t.name), '[]') from (
    select st.ausruestung ->> 'figur' figur, k.id klasse, k.name kurs, s.id kind,
      case when k.lehrperson_id = auth.uid() then s.vorname || ' ' || s.initial || '.' else l.vorname || ' ' || l.nachname end as name,
      p.zeit, p.erledigt, p.id, left(p.inhalt, 90) vorschau, p.frage is not null zu_aufgabe,
      p.lehrer = (auth.uid() = k.lehrperson_id) von_mir,
      coalesce(not p.lehrer and not p.erledigt, false) wartet,
      auth.uid() = k.lehrperson_id and coalesce(s.online_am > now() - interval '2 minutes', false) and not coalesce(s.abgemeldet, false) online,
      exists (select from public.chat_post n where n.klasse = k.id and n.kind = s.id and not n.gelesen and n.lehrer <> (auth.uid() = k.lehrperson_id)) neu
    from public.klassen k join public.chat_klassen c on c.klasse = k.id and c.aktiv
    join public.lehrpersonen l on l.id = k.lehrperson_id
    join public.klassen_schueler m on m.klasse_id = k.id join public.schueler s on s.id = m.schueler_id
    left join public.kind_spielstand st on st.schueler_id = s.id
    left join lateral (select * from public.chat_post a where a.klasse = k.id and a.kind = s.id order by id desc limit 1) p on true
    where auth.uid() in (k.lehrperson_id, s.id)
  ) t
$$;
