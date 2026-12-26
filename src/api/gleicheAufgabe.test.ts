import { afterEach, describe, expect, it } from 'vitest'
import { api } from './index'
import { aufgabenPool } from './dummyAufgaben'
import { aufgabenFuerDuell } from './dummy'
import { bonusAufgaben } from './bonus'
import { geschwister } from './erklaerungAufgabe'
import { genauGleich, ohneGleiche, rundeMerken, wirktGleich } from './gleicheAufgabe'
import { WINKEL_VORLAGEN } from './winkelAufgaben'
import type { Aufgabe, Stufe } from './types'

const doppelt = (l: Aufgabe[], k: (a: Aufgabe) => string) => l.filter((a, i) => l.findIndex((b) => k(b) === k(a)) !== i).map((a) => `${a.id}: ${a.frage}`)
afterEach(() => rundeMerken([], true))

describe('Nie zweimal die gleiche Aufgabe in einer Runde', () => {
  for (const thema of ['m1', 'm2', 'm6', 'm9']) for (const stufe of [1, 2, 3, 4, 5, 6, 7] as Stufe[]) {
    it(`${thema}, Level ${stufe}`, async () => {
      for (let r = 0; r < 12; r++) {
        const runde = await api.startRunde('1', 'mathe', thema, undefined, stufe)
        expect(runde!.aufgaben).toHaveLength(10)
        expect(doppelt(runde!.aufgaben, wirktGleich)).toEqual([])
        expect(doppelt(runde!.aufgaben, genauGleich)).toEqual([])
      }
    })
  }
  for (const stufe of [1, 2, 3, 4, 5, 6, 7] as Stufe[]) it(`m7, Level ${stufe}`, async () => {
    for (let r = 0; r < 12; r++) { const runde = await api.startRunde('1', 'mathe', 'm7', undefined, stufe); expect(runde!.aufgaben).toHaveLength(10); expect(doppelt(runde!.aufgaben, wirktGleich)).toEqual([]); expect(doppelt(runde!.aufgaben, genauGleich)).toEqual([]) }
  })
  it.each([1, 2, 3] as const)('m15, Level %i', async (stufe) => {
    for (let r = 0; r < 12; r++) { const runde = await api.startRunde('1', 'mathe', 'm15', undefined, stufe); expect(runde!.aufgaben).toHaveLength(10); expect(doppelt(runde!.aufgaben, wirktGleich)).toEqual([]); expect(doppelt(runde!.aufgaben, genauGleich)).toEqual([]) }
  })
  for (const stufe of [1, 2, 3] as Stufe[]) it(`m12, Level ${stufe}`, async () => {
    for (let r = 0; r < 12; r++) { const runde = await api.startRunde('1', 'mathe', 'm12', undefined, stufe); expect(runde!.aufgaben).toHaveLength(10); expect(doppelt(runde!.aufgaben, wirktGleich)).toEqual([]); expect(doppelt(runde!.aufgaben, genauGleich)).toEqual([]) }
  })
  for (const stufe of [1, 2, 3] as Stufe[]) it(`m3, Level ${stufe}`, async () => {
    for (let r = 0; r < 12; r++) { const runde = await api.startRunde('1', 'mathe', 'm3', undefined, stufe); expect(runde!.aufgaben).toHaveLength(10); expect(doppelt(runde!.aufgaben, wirktGleich)).toEqual([]); expect(doppelt(runde!.aufgaben, genauGleich)).toEqual([]) }
  })
  for (const stufe of [1, 2, 3, 4, 5, 6, 7] as Stufe[]) it(`m14, Level ${stufe}`, async () => {
    for (let r = 0; r < 12; r++) { const runde = await api.startRunde('1', 'mathe', 'm14', undefined, stufe); expect(runde!.aufgaben).toHaveLength(10); expect(doppelt(runde!.aufgaben, wirktGleich)).toEqual([]); expect(doppelt(runde!.aufgaben, genauGleich)).toEqual([]) }
  })
  for (const stufe of [1, 2, 3, 4, 5, 6, 7] as Stufe[]) it(`m13, Level ${stufe}`, async () => {
    for (let r = 0; r < 12; r++) { const runde = await api.startRunde('1', 'mathe', 'm13', undefined, stufe); expect(runde!.aufgaben).toHaveLength(10); expect(doppelt(runde!.aufgaben, wirktGleich)).toEqual([]); expect(doppelt(runde!.aufgaben, genauGleich)).toEqual([]) }
  })
  for (const stufe of [1, 2, 3, 4, 5, 6, 7] as Stufe[]) it(`Wortarten, Level ${stufe}`, async () => {
    for (let r = 0; r < 12; r++) { const runde = await api.startRunde('1', 'deutsch', 'd1', undefined, stufe); expect(runde!.aufgaben).toHaveLength(10); expect(doppelt(runde!.aufgaben, wirktGleich)).toEqual([]) }
  })
  it('fehlt ein Level noch, gibt es keine Aufgaben von einem tieferen Level (sonst gäbe es dafür einen Stern)', async () => {
    /* Alle Themen haben im Moment alle Level: Für den Test fehlt Level 7 von d5 kurz */
    const ganz = [...aufgabenPool]
    aufgabenPool.splice(0, aufgabenPool.length, ...ganz.filter((a) => a.themaId !== 'd5' || a.stufe !== 7))
    try {
    const r = await api.startRunde('1', 'deutsch', 'd5', undefined, 7)
    expect(r!.kommtBald).toBe(true); expect(r!.aufgaben).toEqual([])
    /* Auch ohne gewünschtes Level: Kinder mit mehr Sternen bekommen keine Runde aus den fertigen tieferen Levels */
    const runden = await Promise.all(Array.from({ length: 12 }, (_, i) => api.startRunde(String(i + 1), 'deutsch', 'd5')))
    const weiter = runden.filter((x) => x && !aufgabenPool.some((a) => a.themaId === 'd5' && a.stufe === x.stufe))
    expect(weiter.length).toBeGreaterThan(0)
    for (const x of weiter) expect(x!.istBonus || x!.bonusIn !== undefined || x!.aufgaben.length === 0).toBe(true) // Wer schon alle Sterne hat, übt nur noch
    } finally { aufgabenPool.splice(0, aufgabenPool.length, ...ganz) }
  })
  it('auch nicht im Duell und in der Bonusrunde', () => {
    for (const thema of ['m1', 'm2', 'm6', 'm9', 'd1']) {
      const pool = aufgabenPool.filter((a) => a.themaId === thema && !a.ohneLevel)
      for (let s = 0; s < 4; s++) {
        for (const l of [aufgabenFuerDuell(pool, 10, s), bonusAufgaben(pool, new Set(), 10)]) { expect(l).toHaveLength(10); expect(doppelt(l, wirktGleich)).toEqual([]) }
      }
    }
  })
  it('auch wenn die Lehrperson nur einen Winkel-Aufgabentyp löst, ist der Inhalt nie gleich', async () => {
    for (const v of WINKEL_VORLAGEN) { const r = await api.startRunde('1', 'mathe', 'm9', v); expect(r!.aufgaben, v).toHaveLength(10); expect(doppelt(r!.aufgaben, genauGleich), v).toEqual([]) }
  })
  it('auch die neue Aufgabe in der Erklärung kommt in der Runde nicht vor', async () => {
    for (const stufe of [1, 2, 3, 4, 5, 6, 7] as Stufe[]) for (let k = 0; k < 3; k++) {
      const r = await api.startRunde('1', 'mathe', 'm9', undefined, stufe)
      rundeMerken(r!.aufgaben, true)
      for (const a of r!.aufgaben) { const g = geschwister(a); if (g) expect(r!.aufgaben.map(genauGleich), a.id).not.toContain(genauGleich(g)) }
    }
  })
  it('erkennt gedrehte Zeichnungen als gleich', () => {
    const l = aufgabenPool.filter((a) => a.vorlage === 'winkel1-drehen' && a.frage.includes('einen rechten Winkel ein'))
    expect(l.length).toBeGreaterThan(1)
    expect(ohneGleiche(l, [l[0]])).toEqual([])
  })
})
it('Winkel: jeder Aufgabentyp hat pro Schwierigkeit genug wirklich verschiedene Aufgaben', () => {
  const zahl = WINKEL_VORLAGEN.flatMap((v) => [1, 2, 3].map((g) => [`${v}-${g}`, new Set(aufgabenPool.filter((a) => a.vorlage === v && a.schwierigkeit === g).map(genauGleich)).size] as const))
  expect(zahl.filter(([, n]) => n < 12).map(([v, n]) => `${v}: ${n}`)).toEqual([])
})
