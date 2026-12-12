import { describe, expect, it } from 'vitest'
import { tabelleFehlerAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'

describe('Fehler in der Tabelle finden (tabelle-fehler)', () => {
  const liste = tabelleFehlerAufgaben('m6', 1)
  it('hat 40 Aufgaben, höchstens Figur 10 und 50 Hölzchen, Lernziel 1.3', () => {
    expect(liste.length).toBeGreaterThanOrEqual(40)
    for (const a of liste) {
      const t = a.tabelleFehler!
      expect(Math.max(...t.figuren), a.id).toBeLessThanOrEqual(10)
      expect(Math.max(...t.werte, ...t.angezeigt), a.id).toBeLessThanOrEqual(50)
      expect(lernzielVon(a.vorlage)?.id, a.id).toBe('tv-1-3')
    }
  })
  it('genau eine falsche Zahl (oder bei Folgefehler ab der ersten bis zum Ende), die erste liegt bei «fehler»', () => {
    for (const a of liste) {
      const t = a.tabelleFehler!
      const falsch = t.angezeigt.map((x, i) => x !== t.werte[i])
      expect(falsch.indexOf(true), a.id).toBe(t.fehler)
      expect(falsch.filter(Boolean).length, a.id).toBe(t.folge ? t.figuren.length - t.fehler : 1)
      expect(t.angezeigt[t.fehler], a.id).toBeGreaterThan(0)
    }
  })
  it('Erklärung zum Mitmachen: andere Form für «Jetzt du!»', () => {
    for (const a of liste) {
      const m = a.erklaerung.hoelzchenFehlerMitmach!
      expect(m.frage.form, a.id).not.toBe(m.form)
    }
  })
})
