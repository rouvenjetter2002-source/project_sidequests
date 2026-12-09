/* Preise des Shops: stehen nur in der Datenbank (Tabelle shop_preise). Einmal pro Besuch geladen. */
import { supabase } from './supabase'
import { preiseSetzen } from './garderobe'

let laden: Promise<void> | null = null

/** Lädt die Preise (nur beim ersten Aufruf wirklich). Ohne Verbindung bleiben die Preise unbekannt. */
export function shopPreiseLaden(): Promise<void> {
  if (!laden) {
    laden = (async () => {
      const { data, error } = await supabase().from('shop_preise').select('gegenstand, preis')
      if (error) throw error
      preiseSetzen((data as { gegenstand: string; preis: number }[] | null) ?? [])
    })().catch(() => {
      /* Beim nächsten Öffnen nochmals versuchen */
      laden = null
    })
  }
  return laden ?? Promise.resolve()
}
