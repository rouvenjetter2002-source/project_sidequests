import { describe, expect, it } from 'vitest'
import { graphWaehlenAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'
import { graphOptionen, graphWert } from './graph'

describe('Welcher Graph passt? (tv-3-4)', () => {
  const liste = graphWaehlenAufgaben('m6', 3)
  it('gehört zum Lernziel 3.4, genug Aufgaben, Fragen kurz', () => {
    expect(lernzielVon('graph-waehlen')?.id).toBe('tv-3-4')
    expect(liste.length).toBeGreaterThanOrEqual(30)
    expect(new Set(liste.map((a) => a.id)).size).toBe(liste.length)
    for (const a of liste) expect(a.frage.length, a.id).toBeLessThanOrEqual(90)
    expect(liste.filter((a) => a.frage.includes('n+')).every((a) => !/\d\s?[·*⋅]\s?n/.test(a.frage))).toBe(true)
  })
  it('vier verschiedene Graphen, nur Bilder, die richtige steht drin', () => {
    for (const a of liste) {
      expect(a.antworten.length, a.id).toBe(4)
      expect(a.antworten.every((x) => !!x.svg && !!x.alt), a.id).toBe(true)
      expect(new Set(a.antworten.map((x) => x.svg)).size, a.id).toBe(4)
      expect(a.richtig).toBeGreaterThanOrEqual(0)
      expect(a.antworten[a.richtig].feedback.length).toBeGreaterThan(0)
    }
  })
  it('Optionen: genau eine Folge ist die richtige, alle anderen unterscheiden sich', () => {
    for (const a of [2, 3, 4]) for (const b of [1, 2, 3, 4]) for (let v = 0; v < 6; v++) {
      const o = graphOptionen(a, b, v, true)
      expect(o.length).toBe(4)
      const werte = o.map((x) => [1, 2, 3, 4, 5].map((n) => graphWert(x.folge, n)).join(','))
      expect(new Set(werte).size).toBe(4)
    }
  })
})

import { angabePasstNichtAufgaben } from './vorlagen'
describe('Welche Angabe passt nicht? (tv-3-4)', () => {
  const liste = angabePasstNichtAufgaben('m6', 3)
  it('genug Aufgaben, vier verschiedene Bild-Antworten, Frage kurz', () => {
    expect(lernzielVon('angabe-passt-nicht')?.id).toBe('tv-3-4')
    expect(liste.length).toBeGreaterThanOrEqual(30)
    expect(new Set(liste.map((a) => a.id)).size).toBe(liste.length)
    for (const a of liste) {
      expect(a.frage.length, a.id).toBeLessThanOrEqual(90)
      expect(a.antworten.length, a.id).toBe(4)
      expect(a.antworten.every((x) => !!x.svg && !!x.alt), a.id).toBe(true)
      expect(new Set(a.antworten.map((x) => x.svg)).size, a.id).toBe(4)
      expect(a.richtig).toBeGreaterThanOrEqual(0)
    }
  })
})

import { graphWeiterAufgaben } from './vorlagen'
describe('Graph weiterdenken (tv-3-4)', () => {
  const liste = graphWeiterAufgaben('m6', 3)
  it('Lernziel, genug Aufgaben, Bild mit 3 Punkten, Werte stimmen', () => {
    expect(lernzielVon('graph-weiter')?.id).toBe('tv-3-4')
    expect(liste.length).toBeGreaterThanOrEqual(30)
    expect(new Set(liste.map((a) => a.id)).size).toBe(liste.length)
    for (const a of liste) {
      expect(a.frage.length, a.id).toBeLessThanOrEqual(90)
      expect(a.bild?.svg?.match(/<circle/g)?.length, a.id).toBe(a.schwierigkeit === 1 ? 4 : 3)
      expect(a.zahl!.wert, a.id).toBeLessThanOrEqual(99)
      expect((a.zahl!.fehler ?? []).every((f) => f.wert !== a.zahl!.wert && f.wert > 0), a.id).toBe(true)
    }
  })
})
