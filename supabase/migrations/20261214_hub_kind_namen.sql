-- Klassenkameraden mit Vorname und Anfangsbuchstaben des Nachnamens (statt einem fertigen Namen).
-- Das Programm macht daraus den kürzesten eindeutigen Namen: «Mia», oder bei gleichen Vornamen «Julian G.», «Julian We.», «Julian Wi.».
-- Dazu gehört auch das Kind selbst (ich = true), sonst würde ein gleicher Vorname nicht auffallen.
drop function public.hub_kind_klassenkameraden();

create function public.hub_kind_klassenkameraden()
returns table (id uuid, vorname text, initial text, coins int, ich boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct s.id, s.vorname, s.initial, coalesce(st.coins, 0), (s.id = (select auth.uid()))
  from public.klassen_schueler ich
  join public.klassen_schueler ks on ks.klasse_id = ich.klasse_id
  join public.schueler s on s.id = ks.schueler_id
  left join public.kind_spielstand st on st.schueler_id = s.id
  where ich.schueler_id = (select auth.uid());
$$;

revoke execute on function public.hub_kind_klassenkameraden() from public, anon;
grant execute on function public.hub_kind_klassenkameraden() to authenticated;
