import { describe, expect, it } from 'vitest'
import { eingabeStimmt } from './erklaerungAufgabe'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart } from './grundSpiel'
import type { Aufgabe } from './types'
import { wurzelAufgaben, wurzelAuswahl, WURZEL_NAMEN, WURZEL_VORLAGEN, wurzelWeg } from './wurzelAufgaben'
import { liesGross, nurGross, spielTextP, zeigGross, type WurzelSpiel } from './wurzelSpiel'

const alle = WURZEL_VORLAGEN.filter((v) => v.startsWith('wurzel3-')).map((v): [string, Aufgabe[]] => [v, wurzelAufgaben(v)])
const HOCH = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const rein = (t: string) => t.replace(/['’](?=\d{3})/g, '').replace(/\u00a0/g, ' ')
const zahlen = (t: string) => rein(t).match(/\d+(\.\d+)?/g)?.map(Number) ?? []
const oben = (t: string) => Number([...t].filter((c) => HOCH.includes(c)).map((c) => HOCH.indexOf(c)).join(''))
/** Schreibt «1.32 ⋅ 10⁸» Ziffer um Ziffer aus, ohne zu rechnen */
function aus(k: string): number {
  const m = rein(k).match(/^(?:([\d.]+) ⋅ )?10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/)!, [ganz, rest = ''] = (m[1] ?? '1').split('.')
  expect(rest.length).toBeLessThanOrEqual(oben(m[2]))
  return Number(ganz + rest.padEnd(oben(m[2]), '0'))
}
const KURZ = /[\d.]+ ⋅ 10[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g
const WORT: Record<string, string> = { hundert: '100', tausend: '1000', zehntausend: '10000', hunderttausend: '100000', 'eine Million': '1000000', 'zehn Millionen': '10000000', 'hundert Millionen': '100000000', 'eine Milliarde': '1000000000', 'zehn Milliarden': '10000000000', 'hundert Milliarden': '100000000000', 'eine Billion': '1000000000000' }
const nullen = (t: string) => t.length - 1
/** Rechnet die Lösung unabhängig aus dem Fragetext neu aus */
function nachgerechnet(a: Aufgabe): number[] {
  const f = rein(a.frage), z = zahlen(f), g = a.schwierigkeit ?? 1
  switch (a.vorlage) {
    case 'wurzel3-rakete': {
      if (g === 1) { const ziel = f.match(/bis (.*) (dasteht|hat)\./)![1]; return [/Ziffern/.test(ziel) ? zahlen(ziel)[0] - 1 : WORT[ziel] ? nullen(WORT[ziel]) : oben(ziel)] }
      if (g === 2) { const x = f.match(/^Schreibe (.*) als/)![1]; return [10, x.includes('⋅') ? x.split('⋅').length : nullen(WORT[x] ?? x)] }
      const [links, rechts] = f.split('.')[0].split(' = '), [p, q] = links.split(' ⋅ ')
      return [p.includes('□') ? oben(rechts) - oben(q) : oben(p) + oben(q)]
    }
    case 'wurzel3-zoom': {
      expect(f).toContain('Bild 1 ist 10 m breit. Jedes weitere Bild ist 10-mal so breit')
      const b = [0, 10]; while (b.length < 12) b.push(b.at(-1)! * 10)
      const ende = zahlen(f.split(/(?<=\.) /).at(-1)!)
      if (f.includes('Wie breit')) return [b[ende[0]]]
      if (f.includes('Welches Bild')) return [b.indexOf(ende[0])]
      if (g === 2) return [b[ende[1]] / b[ende[0]]]
      return [b.findIndex((x) => x >= z.at(-1)!)]
    }
    case 'wurzel3-post': {
      if (g < 3) return [aus(f.match(KURZ)![0])]
      const w = z[0]
      if (f.includes('hoch □')) { const h = Math.round(Math.log10(w / z[1])); expect(aus(`${z[1]} ⋅ 10${[...String(h)].map((c) => HOCH[Number(c)]).join('')}`)).toBe(w); return [h] }
      return [Number((w / 10 ** oben(f)).toPrecision(12))]
    }
    default: { const [x, y] = f.match(KURZ)!.map(aus); expect(y % x).toBe(0); return [y / x] }
  }
}

describe('Potenzen und Wurzeln, Level 3', () => {
  it('genug verschiedene Aufgaben', () => {
    const zahl = alle.map(([v, l]) => [v, ...[1, 2, 3].map((g) => l.filter((a) => a.schwierigkeit === g).length)])
    expect(alle).toHaveLength(4)
    for (const [v, l] of alle) {
      expect(WURZEL_NAMEN[v]).toBeTruthy()
      for (const g of [1, 2, 3]) { const m = l.filter((a) => a.schwierigkeit === g); expect(m.length, JSON.stringify(zahl)).toBeGreaterThanOrEqual(12); expect(new Set(m.map((a) => a.frage + JSON.stringify(a.spiel))).size).toBe(m.length) }
    }
    const n = alle.reduce((x, [, l]) => x + l.length, 0)
    expect(n, JSON.stringify(zahl)).toBeGreaterThanOrEqual(400); expect(n).toBeLessThanOrEqual(600)
  })
  it.each(alle)('%s: Lösung nachgerechnet, Rückmeldungen stimmen', (_, l) => {
    for (const a of l) {
      const s = a.spiel!, loesung = spielLoesung(s)
      expect(pruefeSpiel(s, loesung).richtig, a.frage).toBe(true)
      expect(spielBereit(s, loesung), a.frage).toBe(true); expect(spielBereit(s, spielStart(s))).toBe(false)
      expect(JSON.stringify([a.frage, a.hinweise, a.antworten, s])).not.toMatch(/undefined|NaN|Infinity|e\+/)
      if (s.art === 'pOrdnen') { const w = loesung.map(aus); expect(new Set(w).size).toBe(4); expect(w).toEqual([...w].sort((x, y) => x - y)); for (const k of s.karten) expect(k.wert).toBe(aus(k.text)); continue }
      if (s.art === 'pWaage') {
        for (const k of [s.a, s.b]) expect(k.wert).toBe(aus(k.text))
        const soll = s.a.wert > s.b.wert ? 'a' : s.a.wert < s.b.wert ? 'b' : 'gleich'
        for (const x of ['a', 'b', 'gleich']) { const p = pruefeSpiel(s, [x]); expect(p.richtig).toBe(x === soll); if (x !== soll) expect(p.rueck).toBeTruthy() }
        continue
      }
      const soll = nachgerechnet(a)
      expect(loesung.map(Number), a.frage).toEqual(soll)
      const felder = s.art === 'tZahlen' ? s.felder : s.art === 'pGross' ? [s.feld] : []
      for (const f of felder) for (const x of f.fehler) {
        const p = pruefeSpiel(s, [String(x.wert)]), nr = `${a.frage} | ${x.wert} | ${x.text}`
        if (s.art === 'tZahlen') expect(Number.isInteger(x.wert), nr).toBe(true)
        expect(p.richtig, nr).toBe(false); expect(p.rueck, nr).toBe(x.text)
        if (!zahlen(a.frage).includes(soll[0])) expect(zahlen(x.text), nr).not.toContain(soll[0])
      }
      if (s.art === 'pRakete') for (let n = 1; n <= 10; n++) if (n !== s.ziel) expect(zahlen(pruefeSpiel(s, [String(n)]).rueck)).not.toContain(10 ** s.ziel)
      for (const h of a.hinweise) for (const x of soll.filter((q) => q !== 10 && !zahlen(a.frage).includes(q))) expect(zahlen(h), `${a.frage} ${h}`).not.toContain(x)
    }
  })
  it('Grosse Zahlen und Dezimalzahlen eintippen', () => {
    for (const [, l] of alle) for (const a of l) if (a.spiel?.art === 'pGross') { const w = String(a.spiel.feld.wert); expect(nurGross(w)).toBe(w); expect(liesGross(nurGross(zeigGross(w)))).toBe(a.spiel.feld.wert) }
    expect(zeigGross('132000000')).toBe("132'000'000"); expect(zeigGross('4,5')).toBe('4,5'); expect(nurGross("13'2a0")).toBe('1320')
    const s: WurzelSpiel = { art: 'pGross', tipp: 'Tipp', feld: { name: 'Zahl', wert: 4.5, einheit: '', fehler: [] } }
    for (const x of ['4.5', '4,5', '4,50']) expect(pruefeSpiel(s, [x]).richtig).toBe(true)
    expect(spielBereit(s, ['.'])).toBe(false); expect(spielTextP({ ...s, feld: { ...s.feld, einheit: 'm' } }, ['10000'])).toBe("10'000 m")
  })
  it('Zehnerpotenz und Rakete: Tipps passen zum Fehler', () => {
    const k: WurzelSpiel = { art: 'pPotenz', basis: 10, hoch: 6, zehner: true, tipp: 'Zähle.' }
    expect(pruefeSpiel(k, ['100', '3']).rueck).toContain('immer die 10'); expect(pruefeSpiel(k, ['100', '3']).richtig).toBe(false)
    expect(pruefeSpiel(k, ['10', '7']).rueck).toContain('nicht alle Ziffern'); expect(pruefeSpiel(k, ['10', '5']).rueck).toBe('Zähle.')
    expect(pruefeSpiel(k, ['6', '10']).rueck).toContain('nach oben')
    expect(pruefeSpiel({ art: 'pRakete', ziel: 4 }, ['5']).rueck).toContain('startet bei 1, nicht bei 10')
    expect(pruefeSpiel({ art: 'pRakete', ziel: 4 }, ['3']).rueck).toBe('Das ist 10³. Es fehlt noch eine Null.')
  })
  it.each(alle)('%s: Erklärungen', (_, l) => {
    for (const a of l) {
      const karten = wurzelWeg(a)
      expect(karten).toHaveLength(3)
      for (const k of karten.slice(0, -1)) {
        expect(JSON.stringify(k)).not.toMatch(/undefined|NaN/)
        expect(k.richtig, `${a.frage} ${k.auftrag}`).toMatch(/^\d+$/); expect(eingabeStimmt(k, zeigGross(k.richtig))).toBe(true)
        if (k.richtig.length > 1) expect(zahlen(k.tipp).map(String), `${k.auftrag} ${k.tipp}`).not.toContain(k.richtig)
        if (k.bild?.art === 'wurzel' && k.bild.p.art === 'tafel') for (const z of k.bild.p.zeilen) { expect(z.wert).toBe(aus(z.text)); expect(String(z.wert).length).toBeLessThanOrEqual(10) }
        if (k.bild?.art === 'wurzel' && k.bild.p.art === 'punkt') expect(k.bild.p.h).toBeGreaterThanOrEqual(k.bild.p.nach)
      }
    }
  })
  it('Vier Antworten für das Quiz', () => {
    const l = wurzelAuswahl().filter((a) => a.stufe === 3)
    expect(l.length).toBeGreaterThan(50)
    for (const a of l) { expect(new Set(a.antworten.map((x) => x.text)).size).toBe(4); expect(Number(a.antworten[0].text)).toBe(nachgerechnet(a)[0]) }
  })
})
