import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { eingabeStimmt, erklaerungFuer, hatMitmachErklaerung } from './erklaerungAufgabe'
import { QUADRAT_VORLAGEN } from './erklaerungQuadrat'

const alle = aufgabenPool.filter((a) => QUADRAT_VORLAGEN.includes(a.vorlage ?? ''))
const ohneText = (s: string) => s.replace(/\d+n/g, '')

describe('Mitmach-Erklärungen zu Lektion «Quadratische Muster»', () => {
  it('jede Aufgabe hat eine Erklärung mit mindestens 3 Karten, die letzte ist eine neue Aufgabe', () => {
    expect(alle.length).toBeGreaterThan(150)
    for (const a of alle) {
      expect(hatMitmachErklaerung(a), a.id).toBe(true)
      const k = erklaerungFuer(a)!.karten
      expect(k.length, a.id).toBeGreaterThanOrEqual(3)
      expect(k[k.length - 1].neu, a.id).toBe(true)
      expect(k.slice(0, -1).some((x) => x.neu), a.id).toBeFalsy()
    }
  })
  it('jede Karte: richtige Antwort wird angenommen, keine Lücken, keine Malzeichen bei Buchstaben, Tipp verrät die Lösung nicht', () => {
    for (const a of alle) for (const k of erklaerungFuer(a)!.karten) {
      const texte = [k.titel, k.auftrag, k.tipp, k.loesung, k.lob, ...(k.wahl ?? [])]
      for (const t of texte) {
        expect(t, `${a.id} ${k.titel}`).not.toMatch(/NaN|undefined|Infinity/)
        expect(t, `${a.id} «${t}»`).not.toMatch(/\d\s*[·*⋅]\s*n\b|\bn\s*[·*⋅]\s*\d/)
      }
      expect(eingabeStimmt(k, k.richtig), `${a.id} ${k.titel} ${k.richtig}`).toBe(true)
      expect(Number.isFinite(k.art === 'zahl' ? Number(k.richtig) : 0), a.id).toBe(true)
      if (k.art === 'wahl') { expect(k.wahl!.length, a.id).toBe(4); expect(new Set(k.wahl).size).toBe(4); expect(k.wahl).toContain(k.richtig) }
      if (k.art === 'zahl' && Math.abs(Number(k.richtig)) > 20) expect(ohneText(k.tipp), `${a.id} Tipp «${k.tipp}» verrät ${k.richtig}`).not.toMatch(new RegExp(`(?<!\\d)${Math.abs(Number(k.richtig))}(?!\\d)`))
    }
  })
  it('die erste Karte nimmt die Zahlen der gelösten Aufgabe', () => {
    for (const a of alle) {
      const zahlenFrage = new Set((`${a.frage} ${a.bild?.alt ?? ''}`.match(/\d+/g) ?? []))
      const zahlenKarten = (erklaerungFuer(a)!.karten.filter((k) => !k.neu).map((k) => `${k.auftrag} ${k.richtig} ${k.bild?.art === 'quadrat' ? k.bild.seiten.join(' ') : ''}`).join(' ').match(/\d+/g) ?? [])
      expect(zahlenFrage.size === 0 || zahlenKarten.some((z) => zahlenFrage.has(z)), a.id).toBe(true)
    }
  })
})
