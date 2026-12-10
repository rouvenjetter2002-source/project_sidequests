-- Prüfung (ändert nichts): Sind die Live-Meldungen für Coins und Live-Duell eingeschaltet?
-- Das Ergebnis steht im Protokoll der GitHub-Aktion «Datenbank aktualisieren».
do $$
begin
  raise warning 'LIVE-PRUEFUNG: Kanal supabase_realtime vorhanden: %, Coins (kind_spielstand) live: %, Live-Duell live: %',
    exists (select 1 from pg_publication where pubname = 'supabase_realtime'),
    exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'kind_spielstand'),
    exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'live_duelle');
end $$;
