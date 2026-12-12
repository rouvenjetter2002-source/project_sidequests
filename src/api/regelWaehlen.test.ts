import { describe, expect, it } from 'vitest'
import { regelWaehlenAufgaben } from './vorlagen'

describe('Regel auswählen (regel-waehlen)', () => {
  const liste = regelWaehlenAufgaben('m6', 1)
  it('hat 40 Aufgaben mit 5 verschiedenen Antworten und genau einer richtigen', () => {
    expect(liste.length).toBeGreaterThanOrEqual(40)
    for (const a of liste) {
      expect(a.antworten, a.id).toHaveLength(5)
      expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(5)
      expect(a.antworten[a.richtig].text, a.id).toMatch(/kommen \d+ Hölzchen dazu/)
      expect(a.ohneLevel, a.id).toBeUndefined()
    }
  })
  it('Erklärung zum Mitmachen: andere Form für «Jetzt du!», keine Auswahlkarten', () => {
    for (const a of liste) {
      const m = a.erklaerung.hoelzchenRegelMitmach!
      expect(m.frage.form, a.id).not.toBe(m.form)
      expect(a.erklaerung.wahlMitmach, a.id).toBeUndefined()
    }
  })
})
