import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { eingabeStimmt, erklaerungFuer, hatMitmachErklaerung } from './erklaerungAufgabe'
import { lernzielVon } from './lernziele'

const mit = aufgabenPool.filter((a) => a.themaId === 'm6' && hatMitmachErklaerung(a))

describe('Mitmach-Erklärung (Terme und Variablen)', () => {
  it('jede Aufgabe der vier Lernziele hat Zahlen für die Erklärung', () => {
    const alle = aufgabenPool.filter((a) => a.themaId === 'm6' && ['figur-dazu', 'figur-legen', 'figur-zahl', 'figur-rueckwaerts', 'regel-waehlen', 'zwei-angaben', 'zahlenreihe', 'einsetzen', 'term-entwickeln'].includes(a.vorlage ?? ''))
    expect(alle.length).toBeGreaterThan(500)
    expect(alle.filter((a) => !hatMitmachErklaerung(a)).map((a) => a.id)).toEqual([])
  })
  it('die Erklärung gehört zum Lernziel der Aufgabe', () => {
    for (const a of mit) expect(erklaerungFuer(a)?.lernziel, a.id).toBe(lernzielVon(a.vorlage ?? '')?.id)
  })
  it('jede Erklärung hat 3 bis 4 Karten, die letzte ist eine neue Aufgabe, alle Zahlen sind sinnvoll', () => {
    for (const a of mit) {
      const e = erklaerungFuer(a)!
      expect(e.karten.length, a.id).toBeGreaterThanOrEqual(3)
      expect(e.karten.at(-1)?.neu, a.id).toBe(true)
      for (const k of e.karten) {
        expect(k.richtig, a.id + k.titel).not.toMatch(/NaN|undefined/)
        expect(`${k.auftrag}${k.tipp}${k.loesung}${k.lob}`, a.id + k.titel).not.toMatch(/NaN|undefined/)
        if (k.art === 'zahl') expect(Number(k.richtig), a.id + k.titel).toBeGreaterThanOrEqual(0)
      }
    }
  })
  it('die Lösungen stimmen mit der Aufgabe überein (neu nachgerechnet)', () => {
    let geprueft = 0
    for (const a of mit) {
      const k = erklaerungFuer(a)!.karten
      const v = a.vorlage
      if (v === 'figur-dazu' && a.zahl) { expect(k[0].richtig, a.id).toBe(String(a.zahl.wert)); geprueft++ }
      if (v === 'figur-zahl' && a.zahl && a.mitmachen?.art === 'folge') {
        const t = a.mitmachen.ziel
        if (t > a.mitmachen.von + 1 && a.mitmachen.von <= 4) { expect(k[2].richtig, a.id).toBe(String(a.zahl.wert)); geprueft++ }
      }
      if (v === 'zahlenreihe' && a.zahl?.reihe) { expect(k[0].richtig, a.id).toBe(String(a.zahl.reihe.sprung)); geprueft++ }
      if (v === 'einsetzen' && a.zahl && a.mitmachen?.art === 'einsetzen') {
        expect(k[a.mitmachen.r === 0 ? 0 : 1].richtig, a.id).toBe(String(a.zahl.wert)); geprueft++
      }
      if (v === 'term-entwickeln' && a.zahl?.term) { expect(k[2].richtig, a.id).toBe(a.zahl.term.richtig); geprueft++ }
    }
    expect(geprueft).toBeGreaterThan(200)
  })
  it('der Tipp verrät die Lösung nicht', () => {
    for (const a of mit) for (const k of erklaerungFuer(a)!.karten) {
      if (k.art !== 'zahl' || k.richtig.length < 2) continue
      const zahlen = k.tipp.match(/\d+/g) ?? []
      expect(zahlen, `${a.id} ${k.titel}: ${k.tipp}`).not.toContain(k.richtig)
    }
  })
  it('Eingaben werden richtig erkannt', () => {
    const k = erklaerungFuer(mit.find((a) => a.vorlage === 'term-entwickeln' && a.mitmachen?.art === 'term')!)!.karten[2]
    expect(eingabeStimmt(k, k.richtig)).toBe(true)
    expect(eingabeStimmt(k, k.richtig.replace('+', ' + '))).toBe(true)
    expect(eingabeStimmt(k, '7')).toBe(false)
    const z = erklaerungFuer(mit.find((a) => a.vorlage === 'figur-dazu')!)!.karten[0]
    expect(eingabeStimmt(z, ` ${z.richtig} `)).toBe(true)
  })
  it('die neue Aufgabe hat andere Zahlen als die Aufgabe', () => {
    for (const a of mit) {
      const k = erklaerungFuer(a)!.karten
      const neu = k.at(-1)!
      const wichtig = a.mitmachen?.art === 'folge' || a.mitmachen?.art === 'reihe' ? k[0] : k[2]
      if (neu.art === 'zahl' && !(a.mitmachen?.art === 'einsetzen')) expect(neu.richtig, a.id).not.toBe(wichtig.richtig)
      if (neu.art === 'term') expect(neu.richtig, a.id).not.toBe(wichtig.richtig)
    }
  })
})
