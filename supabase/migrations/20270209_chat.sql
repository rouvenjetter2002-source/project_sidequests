create table public.chat_klassen (
 klasse uuid primary key references public.klassen on delete cascade,
 aktiv boolean not null
);
create table public.chat_post (
 id bigint generated always as identity primary key,
 klasse uuid not null, kind uuid not null,
 lehrer boolean not null, zeit timestamptz not null default now(),
 inhalt text not null check(char_length(inhalt)<=2000),
 frage text check(char_length(frage)<=1500),
 datei text unique,
 gelesen boolean not null default false,
 erledigt boolean not null default false,
 foreign key(klasse,kind) references public.klassen_schueler(klasse_id,schueler_id) on delete cascade
);
create index chat_faden on public.chat_post(klasse,kind,id desc);
alter table public.chat_post enable row level security;
alter table public.chat_klassen enable row level security;
revoke all on public.chat_post, public.chat_klassen from anon,authenticated;

create function public.chat_schalter(k uuid, wert boolean default null) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select from public.klassen where id=k and lehrperson_id=auth.uid()) then raise exception 'Keine Berechtigung'; end if;
 if wert is not null then
 insert into public.chat_klassen values(k,wert) on conflict(klasse) do update set aktiv=excluded.aktiv;
 end if;
 return coalesce((select aktiv from public.chat_klassen where klasse=k),false);
end $$;

create function public.chat_liste() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(t) order by t.zeit desc nulls last,t.name),'[]') from (
 select k.id klasse, k.name kurs,s.id kind,
 case when k.lehrperson_id=auth.uid() then s.vorname||' '||s.initial||'.' else l.vorname||' '||l.nachname end as name,
 p.zeit,p.erledigt,p.id,left(p.inhalt,90) vorschau,
 exists(select from public.chat_post n where n.klasse=k.id and n.kind=s.id and not n.gelesen and n.lehrer<>(auth.uid()=k.lehrperson_id)) neu
 from public.klassen k join public.chat_klassen c on c.klasse=k.id and c.aktiv
 join public.lehrpersonen l on l.id=k.lehrperson_id
 join public.klassen_schueler m on m.klasse_id=k.id join public.schueler s on s.id=m.schueler_id
 left join lateral (select * from public.chat_post a where a.klasse=k.id and a.kind=s.id order by id desc limit 1) p on true
 where auth.uid() in(k.lehrperson_id,s.id)
 ) t
$$;

create function public.chat_dialog(k uuid,s uuid, nachricht text default null, aufgabe text default null, anhang text default null, gesehen bigint default null, fertig boolean default null, vor bigint default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare lehr boolean;
begin
 select l.lehrperson_id=auth.uid() into lehr from public.klassen l
 join public.klassen_schueler m on m.klasse_id=l.id
 join public.chat_klassen c on c.klasse=l.id and c.aktiv
 where l.id=k and m.schueler_id=s and auth.uid() in(s,l.lehrperson_id);
 if lehr is null then raise exception 'Kein Zugriff'; end if;
 if nachricht is not null then
 if btrim(nachricht)='' or (anhang is not null and anhang !~ ('^'||auth.uid()::text||'/'||k::text||'/'||s::text||'/[0-9a-f-]{36}[.](png|jpg|webp|pdf)$')) then raise exception 'Ungültige Nachricht'; end if;
 insert into public.chat_post(klasse,kind,lehrer,inhalt,frage,datei) values(k,s,lehr,nachricht,aufgabe,anhang);
 end if;
 if gesehen is not null then
 update public.chat_post set gelesen=true where klasse=k and kind=s and id<=gesehen and lehrer<>lehr and not gelesen;
 if lehr and fertig is not null then update public.chat_post set erledigt=fertig where klasse=k and kind=s and id=gesehen; end if;
 end if;
 return (select coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from (
 select id,zeit,inhalt,frage,datei,lehrer,erledigt from public.chat_post where klasse=k and kind=s and (vor is null or id<vor) order by id desc limit 50
 ) t);
end $$;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('chat-privat','chat-privat',false,5242880,array['image/png','image/jpeg','image/webp','application/pdf']);
create function public.chat_datei(pfad text, schreiben boolean) returns boolean language sql stable security definer set search_path='' as $$
select exists(select from public.klassen k join public.chat_klassen c on c.klasse=k.id and c.aktiv
 join public.klassen_schueler m on m.klasse_id=k.id
 where k.id::text=split_part(pfad,'/',2) and m.schueler_id::text=split_part(pfad,'/',3)
 and auth.uid() in(k.lehrperson_id,m.schueler_id)
 and case when schreiben then split_part(pfad,'/',1)=auth.uid()::text and not exists(select from public.chat_post where datei=pfad)
 else exists(select from public.chat_post where datei=pfad and klasse=k.id and kind=m.schueler_id) end)
$$;
revoke execute on function public.chat_datei(text,boolean),public.chat_schalter(uuid,boolean),public.chat_liste(),public.chat_dialog(uuid,uuid,text,text,text,bigint,boolean,bigint) from public,anon;
grant execute on function public.chat_datei(text,boolean),public.chat_schalter(uuid,boolean),public.chat_liste(),public.chat_dialog(uuid,uuid,text,text,text,bigint,boolean,bigint) to authenticated;
create policy chat_hochladen on storage.objects for insert to authenticated with check(bucket_id='chat-privat' and public.chat_datei(name,true));
create policy chat_lesen on storage.objects for select to authenticated using(bucket_id='chat-privat' and public.chat_datei(name,false));
