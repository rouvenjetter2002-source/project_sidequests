-- Persönliche Ordner, unabhängig vom Namen des bisherigen Quizkurses.
create table public.quiz_ordner (
  id uuid primary key default gen_random_uuid(),
  lehrperson_id uuid not null default auth.uid() references public.lehrpersonen(id) on delete cascade,
  name text not null check (name=btrim(name) and char_length(name) between 1 and 40)
);
create unique index quiz_ordner_name on public.quiz_ordner(lehrperson_id, lower(name));
alter table public.quiz_ordner enable row level security;
create policy eigene_quiz_ordner on public.quiz_ordner for all to authenticated
  using (lehrperson_id=(select auth.uid())) with check (lehrperson_id=(select auth.uid()));
revoke all on public.quiz_ordner from anon, authenticated;
grant select, insert(name), update(name), delete on public.quiz_ordner to authenticated;

create table public.quiz_ablage (
  thema_id uuid primary key references public.themen(id) on delete cascade,
  ordner_id uuid not null references public.quiz_ordner(id) on delete cascade
);
create index quiz_ablage_ordner on public.quiz_ablage(ordner_id);
alter table public.quiz_ablage enable row level security;
create policy eigene_quiz_ablage on public.quiz_ablage for all to authenticated
  using (exists (select 1 from public.quiz_ordner o where o.id=ordner_id and o.lehrperson_id=(select auth.uid()))
    and exists (select 1 from public.themen t join public.kurse k on k.id=t.kurs_id
      where t.id=thema_id and k.lehrperson_id=(select auth.uid())));
revoke all on public.quiz_ablage from anon, authenticated;
grant select, insert, update, delete on public.quiz_ablage to authenticated;

-- Datum der letzten Änderung. Ältere Einträge behalten als Rückfall ihr Erstellungsdatum.
alter table public.themen add column quiz_bearbeitet timestamptz;
alter table public.aufgaben add column quiz_bearbeitet timestamptz;
create function public.quiz_zeit_setzen() returns trigger language plpgsql security invoker set search_path='' as $$
begin
  new.quiz_bearbeitet := now();
  return new;
end $$;
create trigger quiz_titel_zeit before update of name on public.themen for each row execute function public.quiz_zeit_setzen();
create trigger quiz_frage_zeit before update of frage,inhalt,bild,erklaerung on public.aufgaben for each row execute function public.quiz_zeit_setzen();

create function public.quiz_sammlung(p_kurs uuid)
returns table(id uuid,name text,anzahl bigint,zeit timestamptz,pfad text,ordner uuid)
language sql stable security invoker set search_path='' as $$
  select t.id,t.name,count(a.id),greatest(t.erstellt_am,t.quiz_bearbeitet,max(a.erstellt_am),max(a.quiz_bearbeitet)),
    (array_agg(a.bild->>'pfad' order by a.stufe,a.reihenfolge,a.erstellt_am) filter(where a.bild->>'pfad' is not null))[1],z.ordner_id
  from public.themen t join public.kurse k on k.id=t.kurs_id
  left join public.quiz_ablage z on z.thema_id=t.id
  left join public.aufgaben a on a.thema_id=t.id and a.art in ('auswahl','stimmt','mehrfach')
  where k.id=p_kurs and k.lehrperson_id=auth.uid()
  group by t.id,z.ordner_id
$$;

-- Kopie samt Fragen in derselben Transaktion, mit neuen Kennungen.
create function public.quiz_kopieren(p_thema uuid,p_name text)
returns uuid language plpgsql security invoker set search_path='' as $$
declare neu uuid;
begin
  insert into public.themen(kurs_id,name,reihenfolge)
    select t.kurs_id,btrim(p_name),t.reihenfolge from public.themen t join public.kurse k on k.id=t.kurs_id
    where t.id=p_thema and k.lehrperson_id=auth.uid() returning id into neu;
  if neu is null then raise exception 'Quiz fehlt'; end if;
  insert into public.aufgaben(thema_id,art,stufe,frage,inhalt,hinweise,erklaerung,bild,erklaerung_bild)
    select neu,art,stufe,frage,inhalt,hinweise,erklaerung,bild,erklaerung_bild
    from public.aufgaben where thema_id=p_thema order by stufe,reihenfolge,erstellt_am;
  insert into public.quiz_ablage(thema_id,ordner_id) select neu,ordner_id from public.quiz_ablage where thema_id=p_thema;
  return neu;
end $$;
revoke execute on function public.quiz_sammlung(uuid), public.quiz_kopieren(uuid,text) from public,anon;
grant execute on function public.quiz_sammlung(uuid), public.quiz_kopieren(uuid,text) to authenticated;
