/* Jeder Gegenstand im Shop braucht einen Preis in der Datenbank (Tabelle shop_preise), sonst kann man ihn nicht kaufen.
   Die Preise selbst stehen nur in der Datenbank; hier wird nur geprüft, dass keiner fehlt. */
import { describe, expect, it } from 'vitest'
import { KATALOG } from './garderobe'

/** Alle Migrationen als Text (Vite liest sie beim Testen ein) */
const migrationen = import.meta.glob<string>('../../supabase/migrations/*.sql', { query: '?raw', import: 'default', eager: true })
/** Alle Preis-Zeilen aus den Migrationen; spätere Dateien überschreiben frühere */
function preiseInDatenbank(): Map<string, { kategorie: string; quelle: string; preis: number }> {
  const preise = new Map<string, { kategorie: string; quelle: string; preis: number }>()
  for (const datei of Object.keys(migrationen).sort()) {
    for (const m of migrationen[datei].matchAll(/\('([a-z0-9-]+)', '([a-z]+)', '(basis|shop|lootbox)', (\d+)\)/g)) {
      preise.set(m[1], { kategorie: m[2], quelle: m[3], preis: Number(m[4]) })
    }
  }
  return preise
}

describe('Preisliste in der Datenbank', () => {
  it('hat für jeden Gegenstand einen Eintrag mit passendem Bereich', () => {
    const preise = preiseInDatenbank()
    for (const g of KATALOG) {
      const p = preise.get(g.id)
      expect(p, `${g.id} fehlt in shop_preise: neue Datei in supabase/migrations nötig`).toBeDefined()
      expect({ kategorie: p!.kategorie, quelle: p!.quelle }, g.id).toEqual({ kategorie: g.kategorie, quelle: g.quelle })
      if (g.quelle === 'basis') expect(p!.preis, `${g.id} gehört allen und ist gratis`).toBe(0)
      else expect(p!.preis, `${g.id} braucht einen Preis`).toBeGreaterThan(0)
    }
  })
})
