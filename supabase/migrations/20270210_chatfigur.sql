create or replace function public.chat_liste() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(t) order by t.zeit desc nulls last,t.name),'[]') from (
 select st.ausruestung ->> 'figur' figur,k.id klasse, k.name kurs,s.id kind,
 case when k.lehrperson_id=auth.uid() then s.vorname||' '||s.initial||'.' else l.vorname||' '||l.nachname end as name,
 p.zeit,p.erledigt,p.id,left(p.inhalt,90) vorschau,
 exists(select from public.chat_post n where n.klasse=k.id and n.kind=s.id and not n.gelesen and n.lehrer<>(auth.uid()=k.lehrperson_id)) neu
 from public.klassen k join public.chat_klassen c on c.klasse=k.id and c.aktiv
 join public.lehrpersonen l on l.id=k.lehrperson_id
 join public.klassen_schueler m on m.klasse_id=k.id join public.schueler s on s.id=m.schueler_id
 left join public.kind_spielstand st on st.schueler_id=s.id
 left join lateral (select * from public.chat_post a where a.klasse=k.id and a.kind=s.id order by id desc limit 1) p on true
 where auth.uid() in(k.lehrperson_id,s.id)
 ) t
$$;
