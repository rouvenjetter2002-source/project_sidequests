import { describe, it, expect } from 'vitest'
import { termLesenAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'

describe('Term lesen', () => {
  const liste = termLesenAufgaben('m6', 2)
  it('gehört zu Lernziel tv-2-2 und hat genug Aufgaben in allen drei Stufen', () => {
    expect(lernzielVon('term-lesen')?.id).toBe('tv-2-2')
    for (const s of [1, 2, 3]) expect(liste.filter((a) => a.schwierigkeit === s).length).toBeGreaterThanOrEqual(24)
  })
  it('eindeutige Nummern, 3 Hinweise, Erklärung, Fragen höchstens 90 Zeichen', () => {
    expect(new Set(liste.map((a) => a.id)).size).toBe(liste.length)
    for (const a of liste) {
      expect(a.hinweise.length, a.id).toBe(3)
      expect(a.erklaerung?.termMitmach, a.id).toBeTruthy()
      expect(a.frage.length, a.id).toBeLessThanOrEqual(90)
      expect(/Hier |siehst du/.test(a.frage), a.id).toBe(false)
    }
  })
  it('Auswahl: 5 verschiedene Antworten mit Rückmeldung; Eingabe: Fehlerwerte verschieden und falsch', () => {
    for (const a of liste) {
      if (a.zahl) {
        const f = a.zahl.fehler!.map((x) => x.wert)
        expect(new Set(f).size, a.id).toBe(f.length)
        expect(f.includes(a.zahl.wert), a.id).toBe(false)
        expect(a.zahl.wert, a.id).toBeLessThanOrEqual(99)
      } else {
        const bilder = a.antworten.every((x) => x.svg)
        expect(a.antworten.length, a.id).toBe(bilder ? 4 : 5)
        expect(new Set(a.antworten.map((x) => x.svg ?? x.text)).size, a.id).toBe(a.antworten.length)
        for (const x of a.antworten) expect(x.feedback.length, a.id).toBeGreaterThan(5)
      }
    }
  })
  it('keine Malzeichen in Termen mit Buchstaben', () => {
    for (const a of liste) for (const x of [...a.antworten, ...(a.zahl?.fehler ?? [])]) expect(/[·*]|n ⋅|⋅ n/.test((x as { text: string }).text), a.id).toBe(false)
  })
  it('nur Stufe 1 hat ein Bild; es passt zur richtigen Antwort', () => {
    for (const a of liste) {
      expect(!!a.schachtelBild, a.id).toBe(a.schwierigkeit === 1)
      if (a.schwierigkeit === 1) expect(a.antworten[a.richtig].text, a.id).toBe(`${a.schachtelBild!.anzahl}n+${a.schachtelBild!.lose}`)
    }
  })
  it('Stufe 2 hat auch Aufgaben mit Zeichnungen als Antworten, ohne Text', () => {
    const z = liste.filter((a) => a.schwierigkeit === 2 && a.antworten.every((x) => x.svg))
    expect(z.length).toBeGreaterThanOrEqual(8)
    for (const a of z) for (const x of a.antworten) { expect(x.alt, a.id).toBeTruthy(); expect(x.svg, a.id).toContain('<svg') }
  })
  it('Stufe 2 und 3 mischen Eingabe und Auswahl, Termzahlen stimmen mit der Antwort überein', () => {
    expect(liste.some((a) => a.schwierigkeit === 2 && a.zahl)).toBe(true)
    expect(liste.some((a) => a.schwierigkeit === 2 && !a.zahl)).toBe(true)
    for (const a of liste.filter((x) => x.zahl)) {
      const [, k, r] = a.frage.match(/Term (\d+)n\+(\d+)/)!.map(Number)
      expect(a.zahl!.wert, a.id).toBe(a.zahl!.etikett === 'Schachteln:' ? k : r)
    }
  })
})
