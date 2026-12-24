-- Chat: Die Liste sagt neu, zu welcher Art von Aufgabe (Thema, Level, Vorlage) die offene Frage eines Kindes gehört.
-- So kann die Lehrperson allen antworten, die gerade zur gleichen Aufgabe fragen. Beantwortete Fragen zählen nicht mehr.
create or replace function public.chat_liste() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(t) order by t.zeit desc nulls last, t.name), '[]') from (
    select st.ausruestung ->> 'figur' figur, k.id klasse, k.name kurs, s.id kind,
      case when k.lehrperson_id = auth.uid() then s.vorname || ' ' || s.initial || '.' else l.vorname || ' ' || l.nachname end as name,
      p.zeit, p.erledigt, p.id, left(p.inhalt, 90) vorschau, p.frage is not null zu_aufgabe,
      p.lehrer = (auth.uid() = k.lehrperson_id) von_mir,
      coalesce(not p.lehrer and not p.erledigt, false) wartet,
      auth.uid() = k.lehrperson_id and coalesce(s.online_am > now() - interval '2 minutes', false) and not coalesce(s.abgemeldet, false) online,
      art.aufgabe_art,
      exists (select from public.chat_post n where n.klasse = k.id and n.kind = s.id and not n.gelesen and n.lehrer <> (auth.uid() = k.lehrperson_id)) neu
    from public.klassen k join public.chat_klassen c on c.klasse = k.id and c.aktiv
    join public.lehrpersonen l on l.id = k.lehrperson_id
    join public.klassen_schueler m on m.klasse_id = k.id join public.schueler s on s.id = m.schueler_id
    left join public.kind_spielstand st on st.schueler_id = s.id
    left join lateral (select * from public.chat_post a where a.klasse = k.id and a.kind = s.id order by id desc limit 1) p on true
    left join lateral (
      select concat_ws('|', a.ansicht -> 'aufgabe' ->> 'themaId', a.ansicht ->> 'level', a.ansicht -> 'aufgabe' ->> 'vorlage') aufgabe_art
      from public.chat_post a
      where not p.lehrer and not p.erledigt and a.klasse = k.id and a.kind = s.id and a.ansicht -> 'aufgabe' ->> 'vorlage' is not null
        and a.id > coalesce((select max(b.id) from public.chat_post b where b.klasse = k.id and b.kind = s.id and (b.lehrer or b.erledigt)), 0)
      order by a.id desc limit 1
    ) art on true
    where auth.uid() in (k.lehrperson_id, s.id)
  ) t
$$;
