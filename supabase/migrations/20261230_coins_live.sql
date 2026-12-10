-- Coins live: Änderungen am Spielstand (Coins) werden sofort gemeldet, damit Kind und Lehrperson sie ohne Neuladen sehen.
-- Wer eine Zeile sehen darf, bestimmt weiterhin die Regel «spielstand_lesen» (das Kind selbst und seine Lehrperson).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'kind_spielstand') then
    alter publication supabase_realtime add table public.kind_spielstand;
  end if;
end $$;
