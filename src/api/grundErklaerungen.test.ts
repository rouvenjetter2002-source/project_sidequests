/* Rechenhilfen der Erklärungen zu den Grundoperationen */
import { describe, expect, it } from 'vitest'
import { ausgleichsSchritte } from './grundAusgleich'
import { gegenSchritt, maschinenWerte, rechneSchritt } from './grundRueckwaerts'
import { umformung } from './grundUmformen'
import { zerlegungsAuswahl, zerlegungsRechnung } from './grundZerlegung'

describe('Rechenhilfen der Erklärungen', () => {
  it('Ausgleich: runde Zahl und Korrektur ergeben das richtige Ergebnis', () => {
    for (const art of ['plus', 'minus'] as const) for (let b = 11; b <= 49; b++) for (const rund of [Math.floor(b / 10) * 10, Math.ceil(b / 10) * 10]) {
      const s = ausgleichsSchritte({ art, a: 85, b, rund, einheit: 10 } as Parameters<typeof ausgleichsSchritte>[0])
      expect(s.ergebnis, `${art} ${b} ${rund}`).toBe(art === 'plus' ? 85 + b : 85 - b)
    }
  })
  it('Zerlegung: beide Teile zusammen ergeben die ganze Rechnung, und der Tipp passt', () => {
    for (let zahl = 12; zahl <= 98; zahl++) {
      if (zahl % 10 === 0) continue
      const ersterTeil = Math.floor(zahl / 10) * 10
      const d = { art: 'mal', zahl, ersterTeil, faktor: 7 } as const
      expect(zerlegungsRechnung(d).ergebnis).toBe(zahl * 7)
      for (const x of zerlegungsAuswahl(d).slice(1)) {
        expect(x.feedback, x.text).toBe(Number(x.text.split(' ')[0]) > ersterTeil ? 'Der erste Teil soll nur aus Zehnern bestehen.' : 'Prüfe, ob der erste Teil alle Zehner enthält.')
      }
    }
    expect(zerlegungsRechnung({ art: 'geteilt', zahl: 156, ersterTeil: 120, faktor: 12 }).ergebnis).toBe(13)
  })
  it('Rechenmaschine: jeder Gegenschritt führt zurück', () => {
    const d = { start: 11, schritte: [{ zeichen: '·', zahl: 4 }, { zeichen: '+', zahl: 7 }, { zeichen: ':', zahl: 3 }] } as Parameters<typeof maschinenWerte>[0]
    const werte = maschinenWerte(d)
    expect(werte).toEqual([11, 44, 51, 17])
    d.schritte.forEach((s, i) => expect(rechneSchritt(werte[i + 1], gegenSchritt(s))).toBe(werte[i]))
  })
  it('Umformen: Klammer, Verteilen und Faktoren behalten den Wert', () => {
    expect(umformung({ art: 'klammer', a: 37, b: 63, faktor: 6, minus: false } as Parameters<typeof umformung>[0])).toMatchObject({ original: '37 · 6 + 63 · 6', neu: '(37 + 63) · 6', wert: 600 })
    expect(umformung({ art: 'verteilen', a: 50, b: 2, faktor: 25, minus: true } as unknown as Parameters<typeof umformung>[0])).toMatchObject({ original: '48 · 25', neu: '50 · 25 − 2 · 25', wert: 1200 })
    expect(umformung({ art: 'faktoren', a: 16, b: 25, teiler: 4 } as Parameters<typeof umformung>[0])).toMatchObject({ neu: '4 · 100', wert: 400 })
  })
})
