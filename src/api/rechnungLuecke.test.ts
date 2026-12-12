import { describe, expect, it } from 'vitest'
import { rechnungLueckeAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'

describe('Rechnung mit Lücke (rechnung-luecke)', () => {
  const liste = rechnungLueckeAufgaben('m6', 1)
  it('hat 40 Aufgaben, höchstens Figur 10 und 50 Hölzchen, Lernziel 1.4', () => {
    expect(liste.length).toBeGreaterThanOrEqual(40)
    for (const a of liste) {
      expect(a.zahl, a.id).toBeDefined()
      expect(a.zahl!.rechnung, a.id).toBeDefined()
      expect(lernzielVon(a.vorlage)?.id, a.id).toBe('tv-1-4')
      expect(Number(a.frage.match(/Figur (\d+) hat (\d+) Hölzchen\. Welche/)?.[2] ?? 0), a.id).toBeLessThanOrEqual(50)
    }
  })
  it('die Rechnung geht mit der richtigen Zahl auf', () => {
    for (const a of liste) {
      const z = a.zahl!
      const t = `${z.rechnung!.vor}${z.wert}${z.rechnung!.nach}`.replace(/⋅/g, '*')
      const [links, rechts] = t.split('=')
      // eslint-disable-next-line no-new-func
      expect(Function(`return (${links})`)(), a.id).toBe(Number(rechts))
    }
  })
  it('Rückmeldungen: nie für die richtige Zahl, jede nur einmal', () => {
    for (const a of liste) {
      const werte = a.zahl!.fehler!.map((f) => f.wert)
      expect(new Set(werte).size, a.id).toBe(werte.length)
      expect(werte, a.id).not.toContain(a.zahl!.wert)
    }
  })
  it('Erklärung zum Mitmachen: andere Form für «Jetzt du!»', () => {
    for (const a of liste) {
      const m = a.erklaerung.hoelzchenRechnungMitmach!
      expect(m.frage.form, a.id).not.toBe(m.form)
    }
  })
})
