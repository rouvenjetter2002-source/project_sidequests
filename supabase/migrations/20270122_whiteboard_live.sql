-- Nur das aktiv geteilte Bild. Kein Zugriff der Klasse auf die privaten Originale.
create table public.tafel_live (
  klasse uuid primary key references public.klassen on delete cascade,
  sitzung uuid unique not null,
  leitung uuid not null,
  bis timestamptz not null,
  stifte uuid[] not null default '{}',
  bild jsonb not null check (octet_length(bild::text) <= 4100000),
  version bigint not null default 1,
  eingang jsonb not null default '[]'
);
alter table public.tafel_live enable row level security;
revoke all on public.tafel_live from anon, authenticated, public;

-- Die Lehrperson führt das Original. Nur bereits übernommene Striche quittieren.
create function public.tafel_senden(p_klasse uuid, p_id uuid, p_aktion text, p_bild jsonb,
  p_stifte uuid[], p_erhalten text[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  t public.tafel_live;
  u uuid := auth.uid();
begin
  if not exists (select from public.klassen where id=p_klasse and lehrperson_id=u)
    then raise exception 'Keine Berechtigung'; end if;
  if p_aktion='start' then
    insert into public.tafel_live(klasse,sitzung,leitung,bis,bild)
      values(p_klasse,p_id,u,now()+interval '15 seconds',p_bild)
      on conflict (klasse) do update set sitzung=p_id, leitung=u, bis=excluded.bis,
        stifte='{}', bild=p_bild, version=1, eingang='[]';
    return '[]';
  elsif p_aktion='ende' then
    delete from public.tafel_live where klasse=p_klasse and sitzung=p_id;
    return '[]';
  end if;
  select * into t from public.tafel_live where klasse=p_klasse and sitzung=p_id
    and leitung=u and bis>now() for update;
  if not found then return null; end if;
  select coalesce(jsonb_agg(e),'[]') into t.eingang from jsonb_array_elements(t.eingang) e
    where not ((e->>'id')=any(p_erhalten));
  update public.tafel_live set bis=now()+interval '15 seconds', eingang=t.eingang,
    stifte=array(select schueler_id from public.klassen_schueler where klasse_id=p_klasse and schueler_id=any(p_stifte)),
    bild=coalesce(p_bild,bild), version=version+case when p_bild is null then 0 else 1 end
    where klasse=p_klasse;
  return t.eingang;
end $$;

-- Ohne geöffnete Ansicht nur die Liste, danach nur geänderte Bilder übertragen.
create function public.tafel_sehen(p_id uuid, p_version bigint) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',sitzung,'name',k.name,
    'stift',auth.uid()=any(stifte),'version',version,
    'bild',case when p_id=sitzung and version<>p_version then bild end)), '[]')
  from public.tafel_live l join public.klassen k on k.id=l.klasse and k.lehrperson_id=l.leitung
  join public.klassen_schueler s on s.klasse_id=l.klasse and s.schueler_id=auth.uid()
  where bis>now()
$$;

-- Schüler dürfen ausschliesslich einen neuen, begrenzten Freihandstrich abgeben.
create function public.tafel_zeichnen(p_id uuid, p_punkte jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare
  nr text := left(replace(gen_random_uuid()::text,'-',''),20);
begin
  if p_punkte is null or jsonb_typeof(p_punkte)<>'array' or octet_length(p_punkte::text)>72000
    or jsonb_array_length(p_punkte) not between 2 and 8000 or jsonb_array_length(p_punkte)%2<>0
    or exists(select from jsonb_array_elements(p_punkte) p where jsonb_typeof(p)<>'number' or p::text !~ '^-?[0-9]{1,6}$' or abs(p::text::numeric)>100000)
    then raise exception 'Ungültiger Strich'; end if;
  update public.tafel_live l set eingang=eingang || jsonb_build_array(jsonb_build_object(
    'id',nr,'art','strich','farbe','violett','dicke',2,'punkte',p_punkte))
    where sitzung=p_id and bis>now() and auth.uid()=any(stifte)
      and jsonb_array_length(eingang)<100 and octet_length(eingang::text)<500000
      and jsonb_array_length(bild->'teile')+jsonb_array_length(eingang)<3000
      and exists(select from public.klassen_schueler s join public.klassen k on k.id=s.klasse_id
        where s.klasse_id=l.klasse and k.lehrperson_id=l.leitung and s.schueler_id=auth.uid());
  if not found then raise exception 'Zeichnen nicht möglich'; end if;
  return nr;
end $$;
revoke all on function public.tafel_senden, public.tafel_sehen, public.tafel_zeichnen from public, anon;
grant execute on function public.tafel_senden, public.tafel_sehen, public.tafel_zeichnen to authenticated;
