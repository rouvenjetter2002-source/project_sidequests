-- Pro Blatt eine bewusst veröffentlichte Kopie. Keine Leserechte auf das Arbeitsblatt.
create table public.tafel_freigaben (
  blatt uuid primary key references public.klassen_whiteboards(id) on delete cascade,
  leitung uuid not null,
  titel text not null,
  bild jsonb not null,
  geteilt timestamptz not null default now()
);
alter table public.tafel_freigaben enable row level security;
revoke all on public.tafel_freigaben from public, anon, authenticated;

create function public.tafel_freigeben(p_blatt uuid, p_kamera jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  b public.klassen_whiteboards;
begin
  select w.* into b from public.klassen_whiteboards w join public.klassen k on k.id=w.klasse_id
    where w.id=p_blatt and k.lehrperson_id=auth.uid() for update of w;
  if not found then raise exception 'Keine Berechtigung'; end if;
  if p_kamera is null then
    delete from public.tafel_freigaben where blatt=p_blatt;
    return;
  end if;
  if jsonb_array_length(b.inhalt)=0 or octet_length(p_kamera::text)>512 then
    raise exception 'Ungültiges Blatt';
  end if;
  insert into public.tafel_freigaben(blatt,leitung,titel,bild)
    values(b.id,auth.uid(),b.name,jsonb_build_object('teile',b.inhalt,'hintergrund',b.hintergrund,'kamera',p_kamera))
    on conflict(blatt) do update set titel=excluded.titel,bild=excluded.bild,leitung=excluded.leitung,geteilt=now();
end $$;

-- Die Liste enthält keine Zeichnungen. Das Bild kommt erst beim Öffnen.
create function public.tafel_nachlesen(p_klasse uuid, p_blatt uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',f.blatt,'titel',f.titel,'klasse',k.name,
    'zeit',f.geteilt,'bild',case when p_blatt=f.blatt then f.bild end) order by f.geteilt desc),'[]')
  from public.tafel_freigaben f join public.klassen_whiteboards w on w.id=f.blatt
  join public.klassen k on k.id=w.klasse_id and k.lehrperson_id=f.leitung
  where (p_blatt is null or f.blatt=p_blatt) and (
    (p_klasse=k.id and k.lehrperson_id=auth.uid()) or
    (p_klasse is null and exists(select from public.klassen_schueler s where s.klasse_id=k.id and s.schueler_id=auth.uid()))
  )
$$;
revoke all on function public.tafel_freigeben, public.tafel_nachlesen from public, anon;
grant execute on function public.tafel_freigeben, public.tafel_nachlesen to authenticated;
