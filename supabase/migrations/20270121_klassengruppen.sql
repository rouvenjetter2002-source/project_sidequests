-- Gespeicherte Einteilungen. Beim Klassenaustritt entfällt auch die Zuordnung.
create table public.klassen_plaene (
  id uuid primary key default gen_random_uuid(),
  klasse_id uuid not null references public.klassen(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  erstellt_am timestamptz not null default now(),
  unique (klasse_id, name),
  unique (klasse_id, id)
);
create table public.klassen_planmitglieder (
  klasse_id uuid not null,
  plan_id uuid not null,
  schueler_id uuid not null,
  gruppe integer not null check (gruppe > 0),
  primary key (plan_id, schueler_id),
  foreign key (klasse_id, plan_id) references public.klassen_plaene(klasse_id, id) on delete cascade,
  foreign key (klasse_id, schueler_id) references public.klassen_schueler(klasse_id, schueler_id) on delete cascade
);
create index planmitglieder_klasse_schueler on public.klassen_planmitglieder(klasse_id, schueler_id);
alter table public.klassen_plaene enable row level security;
alter table public.klassen_planmitglieder enable row level security;
revoke all on public.klassen_plaene, public.klassen_planmitglieder from public, anon, authenticated;
grant select, delete on public.klassen_plaene to authenticated;
grant insert (klasse_id, name) on public.klassen_plaene to authenticated;
grant select, insert on public.klassen_planmitglieder to authenticated;

create policy eigene_plaene on public.klassen_plaene for all to authenticated
  using (exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid())));
create policy eigene_planmitglieder on public.klassen_planmitglieder for all to authenticated
  using (exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid())));

-- Gruppen und Mitglieder immer zusammen speichern. Fremdschlüssel sichern die Klassenzugehörigkeit.
create function public.hub_gruppen_speichern(p_klasse uuid, p_name text, p_gruppen jsonb)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  plan uuid;
begin
  if coalesce(jsonb_array_length(p_gruppen), 0) = 0 or exists (
    select 1 from jsonb_array_elements(p_gruppen) g where jsonb_array_length(g) = 0
  ) then raise exception 'Leere Einteilung'; end if;
  insert into public.klassen_plaene (klasse_id, name) values (p_klasse, btrim(p_name)) returning id into plan;
  insert into public.klassen_planmitglieder (klasse_id, plan_id, gruppe, schueler_id)
    select p_klasse, plan, g.nr, s.id::uuid
    from jsonb_array_elements(p_gruppen) with ordinality as g(ids, nr)
    cross join lateral jsonb_array_elements_text(g.ids) as s(id);
  return plan;
end;
$$;
revoke execute on function public.hub_gruppen_speichern(uuid, text, jsonb) from public, anon;
grant execute on function public.hub_gruppen_speichern(uuid, text, jsonb) to authenticated;
