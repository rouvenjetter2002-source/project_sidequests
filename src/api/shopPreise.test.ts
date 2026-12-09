/* Jeder Gegenstand im Shop braucht einen Preis in der Datenbank (Tabelle shop_preise), sonst kann man ihn nicht kaufen. */
import { describe, expect, it } from 'vitest'
import { KATALOG, preisVon } from './garderobe'

/** Alle Migrationen als Text (Vite liest sie beim Testen ein) */
const migrationen = import.meta.glob<string>('../../supabase/migrations/*.sql', { query: '?raw', import: 'default', eager: true })
/** Alle Preis-Zeilen aus den Migrationen; spätere Dateien überschreiben frühere */
function preiseInDatenbank(): Map<string, { kategorie: string; quelle: string; preis: number }> {
  const preise = new Map<string, { kategorie: string; quelle: string; preis: number }>()
  for (const datei of Object.keys(migrationen).sort()) {
    const text = migrationen[datei]
    for (const m of text.matchAll(/\('([a-z0-9-]+)', '([a-z]+)', '(basis|shop|lootbox)', (\d+)\)/g)) {
      preise.set(m[1], { kategorie: m[2], quelle: m[3], preis: Number(m[4]) })
    }
  }
  return preise
}

describe('Preisliste in der Datenbank', () => {
  it('kennt jeden Gegenstand mit dem richtigen Preis', () => {
    const preise = preiseInDatenbank()
    for (const g of KATALOG) {
      expect(preise.get(g.id), `${g.id} fehlt in shop_preise: neue Migration nötig`).toEqual({ kategorie: g.kategorie, quelle: g.quelle, preis: preisVon(g) })
    }
  })
})
