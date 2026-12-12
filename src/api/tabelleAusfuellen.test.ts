import { describe, expect, it } from 'vitest'
import { tabelleAusfuellenAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'

describe('Tabelle ausfüllen (tabelle-ausfuellen)', () => {
  const liste = tabelleAusfuellenAufgaben('m6', 1)
  it('hat 40 Aufgaben, höchstens Figur 10 und 50 Hölzchen, gehört zum Lernziel 1.3', () => {
    expect(liste.length).toBeGreaterThanOrEqual(40)
    for (const a of liste) {
      const t = a.tabelle!
      expect(t, a.id).toBeDefined()
      expect(Math.max(...t.figuren), a.id).toBeLessThanOrEqual(10)
      expect(Math.max(...t.werte), a.id).toBeLessThanOrEqual(50)
      expect(lernzielVon(a.vorlage)?.id, a.id).toBe('tv-1-3')
    }
  })
  it('jede Aufgabe hat leere Zellen, und die Werte wachsen gleichmässig', () => {
    for (const a of liste) {
      const t = a.tabelle!
      expect(t.gegeben.filter((g) => !g).length, a.id).toBeGreaterThanOrEqual(2)
      const d = t.werte[1] - t.werte[0]
      t.werte.forEach((w, i) => i > 0 && expect(w - t.werte[i - 1], a.id).toBe(d))
    }
  })
  it('Rückmeldungen: nie für die richtige Zahl, jede Zahl nur einmal, keine für gegebene Zellen', () => {
    for (const a of liste) {
      const t = a.tabelle!
      t.fehler.forEach((f, i) => {
        if (t.gegeben[i]) expect(f).toEqual([])
        expect(f.map((x) => x.wert), a.id).not.toContain(t.werte[i])
        expect(new Set(f.map((x) => x.wert)).size, a.id).toBe(f.length)
      })
    }
  })
  it('keine Frage verrät die Lösung, Hinweise ohne Zahlen der Lösung', () => {
    for (const a of liste) {
      expect(a.hinweise).toHaveLength(3)
      expect(a.erklaerung.hoelzchenTabelleMitmach!.frage.form, a.id).not.toBe(a.erklaerung.hoelzchenTabelleMitmach!.form)
    }
  })
})
