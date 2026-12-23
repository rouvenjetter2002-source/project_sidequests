import { describe, expect, it } from 'vitest'
import { naechsteOffene, notizenText, probeStart, stichprobe, typStand, type PruefEintrag } from './aufgabenPruefen'
import { termLesenAufgaben } from './vorlagen'
import type { Schwierigkeit } from './types'

const pool = termLesenAufgaben('m6', 2)
const eintrag = (id: string, s: Schwierigkeit, notiz = ''): PruefEintrag => ({ aufgabeId: id, vorlage: 'term-lesen', schwierigkeit: s, passt: !notiz, notiz, ansicht: 'computer' })
const typ = { vorlage: 'term-lesen', proSchwierigkeit: [80, 80, 2] as [number, number, number] }

describe('Aufgaben prüfen', () => {
  it('Stichprobe: 3 leichte, 3 mittlere, 3 schwere, ohne Doppelte', () => {
    const p = stichprobe(pool, [])
    expect(p.map((a) => a.schwierigkeit ?? 2)).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 3])
    expect(new Set(p.map((a) => a.id)).size).toBe(9)
  })
  it('geprüfte Aufgaben kommen wieder, bei «Andere Aufgaben» nicht', () => {
    const leicht = pool.filter((a) => a.schwierigkeit === 1).slice(0, 2)
    const stand = [eintrag(leicht[0].id, 1), eintrag(leicht[1].id, 1, 'Fehler')]
    expect(stichprobe(pool, stand).slice(0, 2).map((a) => a.id)).toEqual([leicht[1].id, leicht[0].id])
    expect(stichprobe(pool, stand, { neu: true }).some((a) => leicht.includes(a))).toBe(false)
    const mit = pool[50].id
    expect(stichprobe(pool, stand, { mit }).some((a) => a.id === mit)).toBe(true)
  })
  it('die gewählte Schwierigkeit bleibt bei einer neuen Stichprobe', () => {
    const p = stichprobe(pool, [])
    const nichts = () => false
    expect(probeStart(p, nichts)).toBe(0)
    expect(probeStart(p, nichts, 2)).toBe(3)
    expect(probeStart(p, nichts, 3)).toBe(6)
    expect(probeStart(p, (a) => a === p[6], 3)).toBe(7)
    expect(probeStart(p, () => true, 3)).toBe(6)
    expect(probeStart(p.slice(0, 6), nichts, 3)).toBe(0)
    expect(probeStart([], nichts, 3)).toBe(0)
  })
  it('nach «Passt» geht es nie von selbst zurück zu leichteren Aufgaben', () => {
    const p = stichprobe(pool, [])
    const geprueft = (...nr: number[]) => (a: (typeof p)[number]) => nr.includes(p.indexOf(a))
    expect(naechsteOffene(p, 6, geprueft(6))).toBe(7)
    expect(naechsteOffene(p, 8, geprueft(8))).toBe(6)
    expect(naechsteOffene(p, 8, geprueft(6, 7, 8))).toBe(8)
    expect(naechsteOffene(p, 5, geprueft(3, 4, 5))).toBe(6)
  })
  it('fertig ist ein Typ erst mit der ganzen Stichprobe und ohne offene Notiz', () => {
    const drei = (s: Schwierigkeit, n: number) => Array.from({ length: n }, (_, i) => eintrag(`${s}-${i}`, s))
    expect(typStand(typ, drei(1, 9))).toEqual({ geprueft: 3, gesamt: 8, notizen: 0, fertig: false })
    const alles = [...drei(1, 3), ...drei(2, 3), ...drei(3, 2)]
    expect(typStand(typ, alles).fertig).toBe(true)
    expect(typStand(typ, [...alles, eintrag('x', 1, 'Fehler')])).toMatchObject({ notizen: 1, fertig: false })
  })
  it('Notizen zum Kopieren nennen Typ, Kennung, Frage und Notiz', () => {
    const t = notizenText([{ eintrag: { ...eintrag('k-1', 3, 'Tipp falsch'), ansicht: 'handy' }, typName: 'Zerlege', frage: 'Was?' }])
    expect(t).toBe('Notizen aus «Aufgaben prüfen»:\n\n1. Zerlege (schwer, Handy)\nKennung: k-1\nFrage: Was?\nNotiz: Tipp falsch')
  })
})
