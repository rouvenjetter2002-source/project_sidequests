-- Emotes im Live-Quiz: Kinder schicken ein Emote auf die Tafel (Lobby, nach der Frage, am Ende, nie während der Frage).
-- Die Lehrperson kann sie ausschalten. Preise nur hier in der Datenbank.
insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('emote-daumen', 'emote', 'basis', 0),
  ('emote-weinen', 'emote', 'basis', 0),
  ('emote-lachen', 'emote', 'shop', 1500),
  ('emote-herz', 'emote', 'shop', 1500),
  ('emote-feuer', 'emote', 'shop', 3000),
  ('emote-gruss', 'emote', 'shop', 5000),
  ('emote-rose', 'emote', 'shop', 8000),
  ('emote-tod', 'emote', 'shop', 10000)
on conflict (gegenstand) do update set kategorie = excluded.kategorie, quelle = excluded.quelle, preis = excluded.preis;

alter table public.quizze add column emotes_an boolean not null default true;

-- Nur für die Tafel, alte Zeilen werden gleich wieder gelöscht
create table public.quiz_emotes (
  id bigint generated always as identity primary key,
  quiz_id uuid not null references public.quizze(id) on delete cascade,
  schueler_id uuid not null references public.schueler(id) on delete cascade,
  emote text not null,
  erstellt timestamptz not null default clock_timestamp()
);
create index quiz_emotes_quiz on public.quiz_emotes (quiz_id, id);
alter table public.quiz_emotes enable row level security;
revoke all on public.quiz_emotes from anon, authenticated;

-- Kind schickt ein Emote. true: ist auf dem Weg. false: gerade nicht möglich (ausgeschaltet, Frage läuft, Pause, gehört ihm nicht).
create function public.hub_quiz_emote(p_quiz uuid, p_emote text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.hub_intern_ich_kind();
  q public.quizze;
  ware public.shop_preise;
begin
  -- Die Zeile sperren: Zweimal gleichzeitig tippen umgeht die Pause nicht
  perform 1 from public.quiz_teilnehmer t where t.quiz_id = p_quiz and t.schueler_id = ich for update;
  if not found then raise exception 'nicht_dabei'; end if;
  select x.* into q from public.quizze x join public.klassen_schueler ks on ks.klasse_id = x.klasse_id
    where x.id = p_quiz and ks.schueler_id = ich;
  if not found then raise exception 'quiz_unbekannt'; end if;
  if not q.emotes_an or q.status = 'frage' or (q.status = 'auswertung' and q.erklaerung_offen) then return false; end if;
  select * into ware from public.shop_preise p where p.gegenstand = 'emote-' || p_emote and p.kategorie = 'emote';
  if not found then return false; end if;
  if ware.quelle <> 'basis' and not exists (select 1 from public.kind_spielstand s where s.schueler_id = ich and ware.gegenstand = any(s.besitz)) then return false; end if;
  if exists (select 1 from public.quiz_emotes e where e.quiz_id = p_quiz and e.schueler_id = ich and e.erstellt > clock_timestamp() - interval '2.5 seconds') then return false; end if;
  delete from public.quiz_emotes e where e.quiz_id = p_quiz and e.erstellt < clock_timestamp() - interval '1 minute';
  insert into public.quiz_emotes (quiz_id, schueler_id, emote) values (p_quiz, ich, p_emote);
  return true;
end;
$$;

-- Tafel: neue Emotes seit der letzten Nummer. p_nach null: nur die neuste Nummer (nichts Altes zeigen).
create function public.hub_quiz_emotes(p_quiz uuid, p_nach bigint)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  an boolean;
begin
  select q.emotes_an into an from public.quizze q where q.id = p_quiz and q.lehrperson_id = auth.uid();
  if not found then raise exception 'quiz_unbekannt'; end if;
  return jsonb_build_object(
    'an', an,
    'neuste', greatest(coalesce(p_nach, 0), coalesce((select max(e.id) from public.quiz_emotes e where e.quiz_id = p_quiz), 0)),
    'liste', case when p_nach is null or not an then '[]'::jsonb else (
      select coalesce(jsonb_agg(jsonb_build_object('id', e.id, 'emote', e.emote, 'name', s.vorname || ' ' || s.initial || '.') order by e.id), '[]'::jsonb)
      from public.quiz_emotes e join public.schueler s on s.id = e.schueler_id
      where e.quiz_id = p_quiz and e.id > p_nach and e.erstellt > now() - interval '8 seconds'
    ) end
  );
end;
$$;

create function public.hub_quiz_emotes_setzen(p_quiz uuid, p_an boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  update public.quizze q set emotes_an = coalesce(p_an, true) where q.id = p_quiz and q.lehrperson_id = auth.uid();
  if not found then raise exception 'quiz_unbekannt'; end if;
end;
$$;

revoke execute on function public.hub_quiz_emote(uuid, text) from public, anon;
revoke execute on function public.hub_quiz_emotes(uuid, bigint) from public, anon;
revoke execute on function public.hub_quiz_emotes_setzen(uuid, boolean) from public, anon;
grant execute on function public.hub_quiz_emote(uuid, text) to authenticated;
grant execute on function public.hub_quiz_emotes(uuid, bigint) to authenticated;
grant execute on function public.hub_quiz_emotes_setzen(uuid, boolean) to authenticated;

-- Das Kinder-Gerät erfährt, ob Emotes erlaubt sind (sonst unverändert)
create or replace function public.hub_quiz_kind_stand(p_quiz uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  q public.quizze;
  meine public.quiz_antworten;
  liste jsonb;
  total int;
  rang int;
  erkl jsonb;
begin
  select q2.* into q from public.quizze q2
    join public.klassen_schueler ks on ks.klasse_id = q2.klasse_id
    where q2.id = p_quiz and ks.schueler_id = ich;
  if not found then raise exception 'quiz_unbekannt'; end if;
  perform public.hub_quiz_zeit_pruefen(p_quiz);
  select * into q from public.quizze x where x.id = p_quiz;

  select * into meine from public.quiz_antworten a where a.quiz_id = p_quiz and a.nr = q.nr and a.schueler_id = ich;
  liste := public.hub_quiz_rangliste(p_quiz);
  select coalesce(sum(a.punkte), 0)::int into total from public.quiz_antworten a where a.quiz_id = p_quiz and a.schueler_id = ich;
  select 1 + count(*) into rang from jsonb_array_elements(liste) e where (e ->> 'punkte')::int > total;
  if q.status = 'auswertung' and q.erklaerung_offen then
    select f.erklaerung into erkl from public.quiz_fragen f where f.quiz_id = p_quiz and f.nr = q.nr;
  end if;

  return jsonb_build_object(
    'status', q.status, 'nr', q.nr, 'anzahl', q.anzahl, 'sekunden', q.sekunden, 'thema', q.thema_name,
    'dabei', exists (select 1 from public.quiz_teilnehmer t where t.quiz_id = p_quiz and t.schueler_id = ich),
    'rest', case when q.status = 'frage' then least(q.sekunden, greatest(0, extract(epoch from (q.frage_start + make_interval(secs => q.sekunden) - now())))) end,
    'startIn', case when q.status = 'frage' then greatest(0, extract(epoch from (q.frage_start - now()))) end,
    'frage', case when q.status in ('frage', 'auswertung') then public.hub_quiz_frage_json(p_quiz, q.nr, q.status = 'auswertung') end,
    'meineAntwort', case when meine.schueler_id is not null then meine.antwort end,
    'beantwortet', meine.schueler_id is not null,
    'richtig', case when q.status = 'auswertung' and meine.schueler_id is not null then meine.richtig end,
    'punkteDiese', case when q.status = 'auswertung' then coalesce(meine.punkte, 0) end,
    'punkte', total,
    'rang', rang,
    'teilnehmerZahl', jsonb_array_length(liste),
    -- Die Besten sind während des ganzen Quiz sichtbar (nicht in der Lobby)
    'beste', case when q.status <> 'lobby' then (select coalesce(jsonb_agg(jsonb_build_object('name', b.e ->> 'name', 'punkte', (b.e ->> 'punkte')::int, 'ausruestung', b.e -> 'ausruestung', 'stand', b.e -> 'stand')), '[]'::jsonb) from (select e from jsonb_array_elements(liste) e limit 5) b) end,
    'belohnung', jsonb_build_array(q.coins_platz1, q.coins_platz2, q.coins_platz3),
    -- Wer ist schon dabei? (nur in der Lobby: Name, Ausrüstung und Stand für die Spielerkarten)
    'lobbyKinder', case when q.status = 'lobby' then (select coalesce(jsonb_agg(jsonb_build_object('name', k.e ->> 'name', 'ausruestung', k.e -> 'ausruestung', 'stand', k.e -> 'stand')), '[]'::jsonb) from jsonb_array_elements(liste) k(e)) end,
    'erklaerung', erkl,
    'emotes', q.emotes_an,
    'erklaerungKarte', q.erklaerung_karte,
    'podest', case when q.status = 'ende' then public.hub_intern_quiz_podest(p_quiz) end,
    'coinsErhalten', case when q.status = 'ende' then coalesce((select w.coins from public.hub_intern_quiz_wertung(p_quiz) w where w.schueler_id = ich), 0) end
  );
end;
$$;
