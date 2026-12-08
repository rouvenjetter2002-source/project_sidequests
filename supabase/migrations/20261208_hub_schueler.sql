-- Neuer Lehrer-Hub: Schüler, ihre Klassen und verschlüsselte Startpasswörter.
-- Passwörter zum Anmelden liegen gehasht in auth.users. Das Startpasswort wird zusätzlich verschlüsselt
-- gespeichert, damit die Lehrperson es sehen kann, bis das Kind es ändert.

-- ---------- Tabellen ----------
create table public.schueler (
  id uuid primary key references auth.users(id) on delete cascade,
  lehrperson_id uuid not null references public.lehrpersonen(id) on delete cascade,
  vorname text not null check (vorname = btrim(vorname) and char_length(vorname) between 1 and 30),
  initial text not null check (char_length(initial) = 1 and initial = upper(initial) and initial ~ '^[[:alpha:]]$'),
  benutzername text not null unique check (benutzername ~ '^[a-z]+\.[a-z][0-9]*$'),
  erstellt_am timestamptz not null default now()
);
create index schueler_lehrperson on public.schueler (lehrperson_id);

create table public.klassen_schueler (
  klasse_id uuid not null references public.klassen(id) on delete cascade,
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  primary key (klasse_id, schueler_id)
);
create index klassen_schueler_schueler on public.klassen_schueler (schueler_id);

create table public.schueler_startpasswoerter (
  schueler_id uuid primary key references public.schueler(id) on delete cascade,
  verschluesselt bytea not null,
  gesetzt_am timestamptz not null default now()
);

-- ---------- Zugriffsschutz ----------
alter table public.schueler enable row level security;
alter table public.klassen_schueler enable row level security;
alter table public.schueler_startpasswoerter enable row level security;

-- Lehrperson sieht ihre Kinder, ein Kind sieht sich selbst
create policy "schueler_lesen" on public.schueler
  for select to authenticated using (lehrperson_id = (select auth.uid()) or id = (select auth.uid()));

-- Zuordnung: Lehrperson sieht und ändert nur bei eigenen Klassen und eigenen Kindern
create policy "zuordnung_lesen" on public.klassen_schueler
  for select to authenticated using (
    schueler_id = (select auth.uid())
    or exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
  );
create policy "zuordnung_erstellen" on public.klassen_schueler
  for insert to authenticated with check (
    exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
    and exists (select 1 from public.schueler s where s.id = schueler_id and s.lehrperson_id = (select auth.uid()))
  );
create policy "zuordnung_loeschen" on public.klassen_schueler
  for delete to authenticated using (
    exists (select 1 from public.klassen k where k.id = klasse_id and k.lehrperson_id = (select auth.uid()))
  );

revoke all on public.schueler, public.klassen_schueler, public.schueler_startpasswoerter from anon, authenticated;
grant select on public.schueler to authenticated;
grant select, insert, delete on public.klassen_schueler to authenticated;
-- schueler_startpasswoerter: kein direkter Zugriff, nur über die Funktionen unten

-- ---------- Schlüssel für die Startpasswörter (liegt im Tresor von Supabase) ----------
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'hub_startpasswort_schluessel',
  'Schlüssel für die Startpasswörter der Kinder (Lehrer-Hub)');

create or replace function public.hub_intern_schluessel()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select decrypted_secret from vault.decrypted_secrets where name = 'hub_startpasswort_schluessel'
$$;

-- ---------- Benutzername ----------
-- «Jürg», «K» -> «juerg.k». Nur Kleinbuchstaben a–z.
create or replace function public.hub_benutzername_basis(p_vorname text, p_initial text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v text;
  i text;
begin
  v := lower(coalesce(p_vorname, ''));
  v := replace(replace(replace(replace(v, 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss');
  v := translate(v, 'àáâãåèéêëìíîïòóôõùúûñçÿ', 'aaaaaeeeeiiiioooouuuncy');
  v := regexp_replace(v, '[^a-z]', '', 'g');
  if v = '' then v := 'kind'; end if;
  i := lower(coalesce(p_initial, ''));
  i := translate(replace(replace(replace(i, 'ä', 'a'), 'ö', 'o'), 'ü', 'u'), 'àáâãåèéêëìíîïòóôõùúûñçÿ', 'aaaaaeeeeiiiioooouuuncy');
  i := left(regexp_replace(i, '[^a-z]', '', 'g'), 1);
  if i = '' then i := 'x'; end if;
  return v || '.' || i;
end;
$$;

-- Nächster freier Benutzername: simon.p, simon.p2, simon.p3 …
create or replace function public.hub_intern_benutzername(p_vorname text, p_initial text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  basis text := public.hub_benutzername_basis(p_vorname, p_initial);
  kandidat text := basis;
  n int := 1;
begin
  while exists (select 1 from public.schueler s where s.benutzername = kandidat)
     or exists (select 1 from auth.users u where u.email = kandidat || '@schueler.sidequests.invalid') loop
    n := n + 1;
    kandidat := basis || n::text;
  end loop;
  return kandidat;
end;
$$;

-- ---------- Speichern (nur das Server-Programm hub-schueler darf das) ----------
create or replace function public.hub_intern_startpasswort_setzen(p_schueler uuid, p_passwort text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.schueler_startpasswoerter (schueler_id, verschluesselt, gesetzt_am)
  values (p_schueler, extensions.pgp_sym_encrypt(p_passwort, public.hub_intern_schluessel()), now())
  on conflict (schueler_id) do update set verschluesselt = excluded.verschluesselt, gesetzt_am = now();
$$;

create or replace function public.hub_intern_schueler_speichern(
  p_id uuid, p_lehrperson uuid, p_vorname text, p_initial text, p_benutzername text, p_passwort text, p_klassen uuid[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from unnest(coalesce(p_klassen, '{}')) as k(id)
    where not exists (select 1 from public.klassen kl where kl.id = k.id and kl.lehrperson_id = p_lehrperson)
  ) then
    raise exception 'fremde_klasse';
  end if;
  insert into public.schueler (id, lehrperson_id, vorname, initial, benutzername)
  values (p_id, p_lehrperson, p_vorname, p_initial, p_benutzername);
  insert into public.klassen_schueler (klasse_id, schueler_id)
  select distinct k, p_id from unnest(coalesce(p_klassen, '{}')) as k;
  perform public.hub_intern_startpasswort_setzen(p_id, p_passwort);
end;
$$;

-- ---------- Startpasswort weg, sobald das Passwort geändert wird ----------
create or replace function public.hub_startpasswort_entfernen()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.schueler_startpasswoerter where schueler_id = new.id;
  return new;
end;
$$;

create trigger hub_startpasswort_entfernen
  after update of encrypted_password on auth.users
  for each row
  when (old.encrypted_password is distinct from new.encrypted_password)
  execute function public.hub_startpasswort_entfernen();

-- ---------- Liste für die Lehrperson (mit Startpasswort) ----------
-- p_klasse = null: alle eigenen Kinder. Sonst nur die Kinder dieser (eigenen) Klasse.
create or replace function public.hub_schueler_liste(p_klasse uuid default null)
returns table (
  id uuid, vorname text, initial text, benutzername text, startpasswort text, klassen uuid[]
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not exists (select 1 from public.lehrpersonen l where l.id = ich) then
    raise exception 'keine_lehrperson';
  end if;
  if p_klasse is not null and not exists (select 1 from public.klassen k where k.id = p_klasse and k.lehrperson_id = ich) then
    raise exception 'fremde_klasse';
  end if;
  return query
    select s.id, s.vorname, s.initial, s.benutzername,
      case when sp.verschluesselt is null then null
           else extensions.pgp_sym_decrypt(sp.verschluesselt, public.hub_intern_schluessel()) end,
      coalesce(array_agg(ks.klasse_id) filter (where ks.klasse_id is not null), '{}')
    from public.schueler s
    left join public.schueler_startpasswoerter sp on sp.schueler_id = s.id
    left join public.klassen_schueler ks on ks.schueler_id = s.id
    where s.lehrperson_id = ich
      and (p_klasse is null or exists (select 1 from public.klassen_schueler x where x.schueler_id = s.id and x.klasse_id = p_klasse))
    group by s.id, sp.verschluesselt
    order by lower(s.vorname), s.initial, s.benutzername;
end;
$$;

-- ---------- Rechte der Funktionen ----------
revoke execute on function public.hub_intern_schluessel() from public, anon, authenticated;
revoke execute on function public.hub_intern_benutzername(text, text) from public, anon, authenticated;
revoke execute on function public.hub_intern_startpasswort_setzen(uuid, text) from public, anon, authenticated;
revoke execute on function public.hub_intern_schueler_speichern(uuid, uuid, text, text, text, text, uuid[]) from public, anon, authenticated;
revoke execute on function public.hub_startpasswort_entfernen() from public, anon, authenticated;
revoke execute on function public.hub_schueler_liste(uuid) from public, anon;
grant execute on function public.hub_intern_benutzername(text, text) to service_role;
grant execute on function public.hub_intern_startpasswort_setzen(uuid, text) to service_role;
grant execute on function public.hub_intern_schueler_speichern(uuid, uuid, text, text, text, text, uuid[]) to service_role;
grant execute on function public.hub_schueler_liste(uuid) to authenticated;
