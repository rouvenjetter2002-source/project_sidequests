import { describe, expect, it } from 'vitest'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart } from './grundSpiel'
import { nurZiffern, ziffernMax } from './teilerSpiel'
import type { Aufgabe } from './types'
import { wurzelAufgaben, wurzelAuswahl, WURZEL_NAMEN, WURZEL_VORLAGEN, wurzelWeg } from './wurzelAufgaben'
import { pruefeSpielP, type WurzelSpiel } from './wurzelSpiel'

const alle = WURZEL_VORLAGEN.filter((v) => v.startsWith('wurzel2-')).map((v): [string, Aufgabe[]] => [v, wurzelAufgaben(v)])
const HOCH = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const rein = (t: string) => t.replace(/['’](?=\d{3})/g, '')
const zahlen = (t: string) => rein(t).match(/\d+/g)?.map(Number) ?? []
const oben = (t: string) => Number([...t].filter((c) => HOCH.includes(c)).map((c) => HOCH.indexOf(c)).join(''))
/** Wert einer Karte: «2⁵», «2 ⋅ 5» */
const wert = (k: string) => (k.includes('⋅') ? zahlen(k).reduce((a, b) => a * b) : Array(oben(k)).fill(zahlen(k)[0]).reduce((a: number, b: number) => a * b, 1))
/** Folge einer Geschichte: Wert beim Feld, beim Falten oder in der Runde i, Schritt für Schritt */
function reisWert(f: string, i: number) {
  if (f.includes('Reiskorn')) { let w = 1; for (let j = 1; j < i; j++) w += w; return w }
  if (f.includes('faltest')) { let w = 1; for (let j = 0; j < i; j++) w += w; return w }
  const n = zahlen(f)[0]; let w = n; for (let j = 1; j < i; j++) w *= n; return w
}
/** Rechnet die Lösung unabhängig aus dem Fragetext neu aus */
function nachgerechnet(a: Aufgabe): number[] {
  const f = rein(a.frage), z = zahlen(f), g = a.schwierigkeit ?? 1
  switch (a.vorlage) {
    case 'wurzel2-schachteln': {
      if (g < 3) return [z.reduce((x, y) => x * y)]
      const stufen = f.split('.')[0].match(/Regale|Strassen/) ? 4 : 3
      return [Array.from({ length: 12 }, (_, i) => i + 1).find((x) => x ** stufen === z[0])!]
    }
    case 'wurzel2-kette': {
      if (g === 1) return [z[0], z.length]
      if (g === 2) return [wert(f.match(/\d+[⁰¹²³⁴⁵⁶⁷⁸⁹]+/)![0])]
      if (f.includes('hoch')) { let w = z[0], h = 1; while (w < z[1]) { w *= z[0]; h++ } expect(w).toBe(z[1]); return [h] }
      const h = oben(f.split('=')[0]); return [Array.from({ length: 12 }, (_, i) => i + 1).find((x) => x ** h === z[0])!]
    }
    default: {
      const teil = f.split(/(?<=\.) /).at(-1)!
      if (f.includes('Auf welchem Feld') || f.includes('In welcher Runde')) { let i = 1; while (reisWert(f, i) < zahlen(teil)[0]) i++; expect(reisWert(f, i)).toBe(zahlen(teil)[0]); return [i] }
      const w = reisWert(f, zahlen(teil)[0])
      if (g === 3) { const d = zahlen(f.split(/(?<=\.) /).at(-2)!); expect(d).toContain(reisWert(f, d.find((x) => x < 20)!)) }
      if (g !== 2) return [w]
      const s = a.spiel!; if (s.art !== 'pPotenz') throw new Error('Potenz erwartet')
      expect(s.basis ** s.hoch).toBe(w); return [w, s.basis, s.hoch]
    }
  }
}

describe('Potenzen und Wurzeln, Level 2', () => {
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
      const s = a.spiel!, loesung = spielLoesung(s), start = spielStart(s)
      expect(pruefeSpiel(s, loesung).richtig, a.frage).toBe(true)
      expect(spielBereit(s, loesung)).toBe(true); expect(spielBereit(s, start)).toBe(false)
      if (s.art === 'tWaehlen') {
        const ziel = zahlen(a.frage)[0]
        for (const k of s.karten) { expect(k.gut, `${a.frage} ${k.text}`).toBe(wert(k.text) === ziel); if (!k.gut) expect(k.tipp).toBeTruthy() }
        expect(new Set(s.karten.map((k) => k.text)).size).toBe(5); expect(s.karten.filter((k) => k.gut).length).toBeGreaterThan(1); continue
      }
      if (s.art === 'pOrdnen') { const w = loesung.map(wert); expect(new Set(w).size).toBe(4); expect(w).toEqual([...w].sort((x, y) => x - y)); continue }
      if (s.art === 'pWaage') {
        for (const k of [s.a, s.b]) expect(k.wert).toBe(wert(k.text))
        const soll = wert(s.a.text) > wert(s.b.text) ? 'a' : wert(s.a.text) < wert(s.b.text) ? 'b' : 'gleich'
        for (const x of ['a', 'b', 'gleich']) { const p = pruefeSpiel(s, [x]); expect(p.richtig).toBe(x === soll); if (x !== soll) { expect(p.rueck).toBeTruthy(); expect(p.rueck).not.toContain('undefined') } }
        continue
      }
      const soll = nachgerechnet(a)
      expect(loesung.map(Number), a.frage).toEqual(soll)
      const felder = s.art === 'tZahlen' ? s.felder : s.art === 'pZahl' ? [s.feld] : s.art === 'pPotenz' && s.zahl ? [s.zahl] : []
      felder.forEach((f, i) => {
        expect(new Set(f.fehler.map((x) => x.wert)).size).toBe(f.fehler.length)
        for (const x of f.fehler) {
          expect(Number.isInteger(x.wert), `${a.frage} ${x.wert}`).toBe(true)
          const p = pruefeSpiel(s, loesung.map((q, j) => (j === i ? String(x.wert) : q)))
          expect(p.richtig, a.frage).toBe(false); expect(p.rueck).toBe(x.text)
          if (!zahlen(a.frage).includes(soll[i])) expect(zahlen(x.text), `${a.frage} ${x.text}`).not.toContain(soll[i])
        }
      })
      for (const h of a.hinweise) for (const x of soll.filter((q) => q > 9 && !zahlen(a.frage).includes(q))) expect(zahlen(h), `${a.frage} ${h}`).not.toContain(x)
    }
  })
  it('Potenz schreiben: Tipps passen zum Fehler', () => {
    const k: WurzelSpiel = { art: 'pPotenz', basis: 5, hoch: 3, kette: true, tipp: '' }
    expect(pruefeSpielP(k, ['3', '5']).rueck).toContain('Unten steht die Zahl, die multipliziert wird')
    expect(pruefeSpielP(k, ['5', '2']).rueck).toContain('nicht die Malzeichen')
    expect(pruefeSpielP({ ...k, basis: 4, hoch: 2 }, ['2', '4']).richtig).toBe(false)
    const r: WurzelSpiel = { art: 'pPotenz', basis: 2, hoch: 8, tipp: 'Zähle.', zahl: { name: 'Körner', wert: 256, einheit: '', fehler: [] } }
    expect(pruefeSpielP(r, ['256', '4', '4']).richtig).toBe(true)
    expect(pruefeSpielP(r, ['256', '256', '1']).richtig).toBe(false)
    expect(pruefeSpielP(r, ['256', '2', '7']).rueck).toBe('Die Anzahl stimmt. Zähle.')
  })
  it.each(alle)('%s: Erklärungen', (_, l) => {
    for (const a of l) {
      const karten = wurzelWeg(a)
      expect(karten).toHaveLength(3)
      for (const k of karten.slice(0, -1)) {
        expect(JSON.stringify(k)).not.toMatch(/undefined|NaN/)
        if (k.art === 'wahl') { expect(k.wahl).toContain(k.richtig); expect(new Set(k.wahl).size).toBe(k.wahl!.length) }
        else { expect(k.richtig, `${a.frage} ${k.auftrag}`).toMatch(/^\d+$/); if (k.richtig.length > 1) expect(zahlen(k.tipp).map(String), `${k.auftrag} ${k.tipp}`).not.toContain(k.richtig) }
      }
    }
  })
  it.each(alle)('%s: jede Lösung passt ins Zahlenfeld', (_, l) => {
    for (const a of l) if (a.spiel?.art === 'tZahlen') for (const f of a.spiel.felder) expect(nurZiffern(String(f.wert), ziffernMax(a.spiel)), a.frage).toBe(String(f.wert))
  })
  it('Vier Antworten für das Quiz', () => {
    const l = wurzelAuswahl().filter((a) => a.stufe === 2)
    expect(l.length).toBeGreaterThan(80)
    for (const a of l) { expect(new Set(a.antworten.map((x) => x.text)).size).toBe(4); expect(Number(rein(a.antworten[0].text))).toBe(nachgerechnet(a)[0]) }
  })
})
