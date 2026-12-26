import { describe, expect, it } from 'vitest'
import { dezimalAufgaben, dezimalAuswahl, DEZIMAL_NAMEN, DEZIMAL_VORLAGEN, dezimalWeg } from './dezimalAufgaben'
import { besteVerteilung, dez, liesT, nurDezimal, pruefeSpielD, spielBereitD, spielLoesungD, spielStartD, verteilungen, type DezimalSpiel } from './dezimalSpiel'
import { eingabeStimmt } from './erklaerungAufgabe'
import type { Aufgabe } from './types'

const alle = DEZIMAL_VORLAGEN.map((v): [string, Aufgabe[]] => [v, dezimalAufgaben(v)])
const spielVon = (a: Aufgabe) => a.spiel as DezimalSpiel
const WERT: Record<string, number> = { Einer: 1000, Einern: 1000, Zehntel: 100, Zehnteln: 100, Hundertstel: 10, Hundertsteln: 10, Tausendstel: 1 }
const SCHOKO: Record<string, number> = { Tafel: 1000, Tafeln: 1000, Reihe: 100, Reihen: 100, Stückchen: 10 }
/** Rechnet die Lösung unabhängig aus dem Fragetext (oder dem Bild) neu aus, in Tausendsteln */
function nachgerechnet(a: Aufgabe): number {
  const s = spielVon(a), f = a.frage
  if (s.art === 'dZahl' && s.schoko) return s.schoko.t * 1000 + s.schoko.r * 100 + s.schoko.s * 10
  if (s.art === 'dZahl' && s.skala) { const { von, gross, teile, wert } = s.skala, strich = gross / teile; expect((wert - von) % strich).toBe(0); expect(wert).toBeGreaterThan(von); expect(wert).toBeLessThan(von + 2 * gross); return wert }
  if (s.art === 'dZahl' && s.ziffer) { const [, z, zahl] = f.match(/Ziffer (\d) in ([\d.]+) wert/)!, nach = zahl.split('.')[1].indexOf(z); expect(s.ziffer.text[s.ziffer.stelle]).toBe(z); return Number(z) * [100, 10][nach] }
  if (s.art === 'dLegen') return Math.round(Number(f.match(/Lege ([\d.]+)\./)![1]) * 1000)
  if (s.art === 'dSchieben') { const [, zahl, k, von, zu] = f.match(/liegt ([\d.]+)\. Schiebe (ein|zwei) Plättchen von den (\w+) zu den (\w+)\./)!; return Math.round(Number(zahl) * 1000) + (k === 'ein' ? 1 : 2) * (WERT[zu] - WERT[von]) }
  if (s.art === 'dVerteilen') {
    const [, k, art, , g] = f.match(/alle (\d) Plättchen .* Lege die (kleinste|grösste) Zahl, die (grösser|kleiner) als ([\d.]+) ist/)!, werte: number[] = []
    for (let e = 0; e <= +k; e++) for (let z = 0; z <= +k - e; z++) werte.push(e * 1000 + z * 100 + (+k - e - z) * 10)
    return art === 'kleinste' ? Math.min(...werte.filter((w) => w > +g * 1000)) : Math.max(...werte.filter((w) => w < +g * 1000))
  }
  if (f.includes('Funkspruch')) return [...f.matchAll(/(\d+) (Einer|Zehntel|Hundertstel|Tausendstel)/g)].reduce((x, m) => x + Number(m[1]) * WERT[m[2]], 0)
  return [...f.split('Du hast')[1].matchAll(/(\d+) (Reihen?|Stückchen)/g)].reduce((x, m) => x + Number(m[1]) * SCHOKO[m[2]], 0)
}
const erreicht = (a: Aufgabe): number => {
  const s = spielVon(a), l = spielLoesungD(s)
  return s.art === 'dZahl' ? liesT(l[0]) : s.art === 'dSchieben' ? liesT(l[3]) : Number(l[0]) * 1000 + Number(l[1]) * 100 + Number(l[2]) * 10
}

describe('Dezimalzahlen, Level 1', () => {
  it('genug verschiedene Aufgaben', () => {
    for (const [v, l] of alle) {
      expect(DEZIMAL_NAMEN[v]).toBeTruthy()
      for (const g of [1, 2, 3]) { const m = l.filter((a) => a.schwierigkeit === g); expect(m.length, `${v} ${g}`).toBeGreaterThanOrEqual(30); expect(new Set(m.map((a) => a.frage + JSON.stringify(a.spiel))).size).toBe(m.length) }
    }
    const n = alle.reduce((x, [, l]) => x + l.length, 0)
    expect(n).toBeGreaterThanOrEqual(400); expect(n).toBeLessThanOrEqual(600)
  })
  it.each(alle)('%s: Lösung nachgerechnet, Rückmeldungen stimmen', (_, l) => {
    for (const a of l) {
      const s = spielVon(a), wert = nachgerechnet(a), start = spielStartD(s)
      expect(erreicht(a), a.frage).toBe(wert)
      expect(pruefeSpielD(s, spielLoesungD(s)).richtig, a.frage).toBe(true)
      expect(spielBereitD(s, start)).toBe(false); expect(pruefeSpielD(s, start).richtig).toBe(false)
      if (s.art === 'dZahl' || s.art === 'dSchieben') {
        const mit = (x: string) => pruefeSpielD(s, s.art === 'dZahl' ? [x] : [...start.slice(0, 3), x])
        expect(mit(dez(wert).replace('.', ',')).richtig).toBe(true)
        if (dez(wert).includes('.')) expect(mit(`${dez(wert)}0`).richtig).toBe(true)
        expect(new Set(s.fehler.map((f) => f.wert)).size).toBe(s.fehler.length)
        for (const f of s.fehler) { const p = mit(dez(f.wert)); expect(p.richtig, a.frage).toBe(false); expect(p.rueck).toBe(f.text) }
        for (const t of [s.tipp, ...s.fehler.map((f) => f.text), ...a.hinweise]) expect(t.match(/\d+(\.\d+)?/g)?.map(Number) ?? [], `${a.frage} ${t}`).not.toContain(wert / 1000)
      }
    }
  })
  it('Schokolade: Jede Art, die Zahl zu legen, zählt', () => {
    const s: DezimalSpiel = { art: 'dLegen', wert: 1200 }
    for (const ein of [['1', '2', ''], ['', '12', ''], ['1', '1', '10']]) expect(pruefeSpielD(s, ein).richtig).toBe(true)
    expect(pruefeSpielD(s, ['1', '', '2']).rueck).toContain('Eine Reihe ist 0.1')
  })
  it('Verteilen: Alle Plättchen müssen liegen', () => {
    const s = { art: 'dVerteilen', k: 4, ziel: 'kleinste', grenze: 1000 } as const
    expect(besteVerteilung(s)).toEqual([1, 0, 3]); expect(verteilungen(4)).toHaveLength(15)
    expect(pruefeSpielD(s, ['1', '', '1']).rueck).toContain('alle 4 Plättchen')
    expect(pruefeSpielD(s, ['', '4', '']).rueck).toContain('kleiner als 1')
    expect(pruefeSpielD(s, ['1', '3', '']).rueck).toContain('kleinere')
  })
  it('Eingabe', () => { expect(nurDezimal('1,3a.4')).toBe('1,34'); expect(nurDezimal('.5')).toBe('.5'); expect(liesT('0.70')).toBe(700); expect(liesT('.')).toBeNaN(); expect(liesT('')).toBeNaN() })
  it.each(alle)('%s: Erklärungen', (_, l) => {
    for (const a of l) {
      const karten = dezimalWeg(a)
      expect(karten.length).toBeGreaterThanOrEqual(2); expect(karten.length).toBeLessThanOrEqual(3)
      for (const k of karten.slice(0, -1)) {
        if (k.art === 'wahl') { expect(k.wahl).toContain(k.richtig); expect(new Set(k.wahl).size).toBe(k.wahl!.length) }
        else { expect(k.richtig, `${a.frage} ${k.auftrag}`).toMatch(/^\d+(\.\d+)?$/); expect(eingabeStimmt(k, k.richtig.replace('.', ','))).toBe(true) }
        expect(k.tipp.match(/\d+(\.\d+)?/g) ?? [], `${k.auftrag} ${k.tipp}`).not.toContain(k.richtig)
      }
    }
  })
  it('Vier Antworten für das Quiz', () => {
    const l = dezimalAuswahl()
    expect(l.length).toBeGreaterThan(100)
    for (const a of l) { expect(new Set(a.antworten.map((x) => liesT(x.text))).size).toBe(4); expect(a.antworten[0].text).toBe(dez(nachgerechnet({ ...a, spiel: { art: 'dZahl', wert: 0, einheit: '', fehler: [], tipp: '', ...(a.frage.includes('Ziffer') ? { ziffer: { text: a.frage.match(/Ziffer (\d)/)![1], stelle: 0 } } : {}) } }))) }
  })
})
