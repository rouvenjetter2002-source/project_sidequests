import { describe, expect, it } from 'vitest'
import { ausgleichsSchritte, grundDenkfehler, grundHilfsrechnung } from './grundAusgleich'
import { api } from './index'
import { lernzielVon } from './lernziele'
import { rechnungStimmt } from './termEingabe'

function wert(rechnung: string): number {
  const [ersteZahl, ...teile] = rechnung.split(' ')
  let summe = Number(ersteZahl)
  for (let i = 0; i < teile.length; i += 2) {
    summe += (teile[i] === '−' ? -1 : 1) * Number(teile[i + 1])
  }
  return summe
}

describe('Grundoperationen Level 2', () => {
  const vorlagen = ['grund-hilfsrechnung', 'grund-denkfehler']
  const pool = [...grundHilfsrechnung(), ...grundDenkfehler()]

  it('hat auf der Prüfseite 480 verschiedene Aufgaben mit vier gleich grossen Gruppen je Schwierigkeit', async () => {
    const pruefPool = (await Promise.all(vorlagen.map(v => api.getAufgabenZurPruefung(v)))).flat()
    expect(pruefPool).toHaveLength(480)
    expect(new Set(pruefPool.map(a => a.id)).size).toBe(480)
    expect(new Set(pruefPool.map(a => a.frage)).size).toBe(480)
    for (const vorlage of vorlagen) {
      expect(lernzielVon(vorlage)).toMatchObject({ themaId: 'm1', stufe: 2, id: 'grund-l2-ausgleich' })
      for (const schwierigkeit of [1, 2, 3]) {
        const liste = pruefPool.filter(a => a.vorlage === vorlage && a.schwierigkeit === schwierigkeit)
        for (const art of ['plus', 'minus']) {
          for (const aufrunden of [true, false]) {
            expect(liste.filter(a => {
              const d = a.erklaerung.ausgleichMitmach!
              return d.art === art && (d.rund > d.b) === aufrunden
            })).toHaveLength(20)
          }
        }
      }
    }
  })

  it('gleicht in allen Aufgaben die richtige Menge aus und hat eindeutige Antworten', () => {
    for (const a of pool) {
      const d = a.erklaerung.ausgleichMitmach!
      const original = d.art === 'plus' ? d.a + d.b : d.a - d.b
      const schritte = ausgleichsSchritte(d)
      expect(schritte.ergebnis, a.id).toBe(original)
      expect(d.rund).toBe(Math.round(d.b / d.einheit) * d.einheit)
      expect(d.rund).not.toBe(d.b)
      expect(schritte.zwischenwert).toBeGreaterThan(0)
      expect(wert(schritte.hilfsrechnung), a.id).toBe(original)
      expect(a.antworten[0].feedback).toContain(`= ${original}.`)
      if (a.schwierigkeit === 3) {
        const term = a.zahl!.term!
        expect(term.richtig.length).toBeLessThanOrEqual(term.maxLaenge!)
        expect(rechnungStimmt(term.richtig.replaceAll('−', '-'), term.richtig)).toBe(true)
        expect(rechnungStimmt(String(original), term.richtig)).toBe(false)
        for (const f of term.fehler) expect(wert(f.term)).not.toBe(original)
      } else {
        expect(new Set(a.antworten.map(o => o.text)).size).toBe(4)
        if (a.schwierigkeit === 2) {
          const korrekt = a.antworten.filter(o => wert(`${schritte.ersterSchritt} ${o.text === 'Kein Ausgleich' ? '+ 0' : o.text}`) === original)
          expect(korrekt).toEqual([a.antworten[a.richtig]])
        } else if (a.vorlage === 'grund-hilfsrechnung') {
          expect(a.antworten.filter(o => wert(o.text) === original)).toEqual([a.antworten[a.richtig]])
        }
      }
    }
  })

  it('startet eine Level-2-Runde mit beiden Rechenarten und Aufgaben zum Eintippen', async () => {
    const r = await api.startRunde('1', 'mathe', 'm1', undefined, 2)
    expect(r?.stufe).toBe(2)
    expect(r?.aufgaben).toHaveLength(10)
    expect(new Set(r?.aufgaben.map(a => a.rechenart))).toEqual(new Set(['plus', 'minus']))
    expect(r?.aufgaben.every(a => vorlagen.includes(a.vorlage ?? ''))).toBe(true)
    expect(r?.aufgaben.some(a => a.schwierigkeit === 3 && a.zahl?.term)).toBe(true)
  })
})
