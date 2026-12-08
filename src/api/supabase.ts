/*
  Verbindung zu Supabase. Nur Dateien in src/api benutzen sie, nie die Seiten direkt.
  Die Adresse und der öffentliche Schlüssel stehen in .env.local (nicht im Repo).
*/
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let verbindung: SupabaseClient | null = null

export function supabase(): SupabaseClient {
  if (verbindung) return verbindung
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
  const schluessel = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
  if (!url || !schluessel) {
    throw new Error('Die Verbindung zur Datenbank ist nicht eingerichtet (.env.local fehlt).')
  }
  verbindung = createClient(url, schluessel)
  return verbindung
}
