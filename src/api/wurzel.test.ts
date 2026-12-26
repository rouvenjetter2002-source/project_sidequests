import { describe, expect, it } from 'vitest'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart } from './grundSpiel'
import type { Aufgabe } from './types'
import { wurzelAufgaben, wurzelAuswahl, WURZEL_NAMEN, WURZEL_VORLAGEN, wurzelWeg } from './wurzelAufgaben'
import { pruefeSpielP, type WurzelSpiel } from './wurzelSpiel'

const alle = WURZEL_VORLAGEN.filter((v) => v.startsWith('wurzel1-')).map((v): [string, Aufgabe[]] => [v, wurzelAufgaben(v)])
const rein = (t: string) => t.replace(/['’](?=\d{3})/g, '')
const zahlen = (t: string) => rein(t).match(/\d+/g)?.map(Number) ?? []
const quadratisch = (n: number) => Array.from({ length: 40 }, (_, i) => (i + 1) ** 2).includes(n)
/** Wert einer Karte: «13²» oder «150» */
const wert = (k: string) => (k.endsWith('²') ? parseInt(k) ** 2 : k.includes('⋅') ? zahlen(k).reduce((a, b) => a * b) : Number(k))
/** Rechnet die Lösung unabhängig aus dem Fragetext neu aus */
function nachgerechnet(a: Aufgabe): number[] {
  const f = rein(a.frage), z = zahlen(f)
  switch (a.vorlage) {
    case 'wurzel1-legen':
      if (a.schwierigkeit === 3) { let r = 1; while ((r + 1) ** 2 <= z[0]) r++; return [r, z[0] - r * r] }
      return f.startsWith('Lege') ? [z[0] ** 2] : [Math.sqrt(z[0])]
    case 'wurzel1-winkel':
      if (a.schwierigkeit === 1) return [Math.abs(z[1] ** 2 - z[0] ** 2)]
      if (a.schwierigkeit === 3) return [z.at(-1)! ** 2]
      if (f.includes('… + □')) { let n = 0, s = 0; while (s < z[3] ** 2) s += 2 * n++ + 1; expect(s).toBe(z[3] ** 2); return [2 * n - 1] }
      { const l = zahlen(f.split('=')[0]).at(-1)!; let s = 0; for (let i = 1; i <= l; i += 2) s += i; return [Math.sqrt(s)] }
    default: return [z.at(-1)! * z.at(-2)!]
  }
}

describe('Potenzen und Wurzeln, Level 1', () => {
  it('genug verschiedene Aufgaben', () => {
    const zahl = alle.map(([v, l]) => [v, ...[1, 2, 3].map((g) => l.filter((a) => a.schwierigkeit === g).length)])
    for (const [v, l] of alle) {
      expect(WURZEL_NAMEN[v]).toBeTruthy()
      for (const g of [1, 2, 3]) { const m = l.filter((a) => a.schwierigkeit === g); expect(m.length, `${v} ${g}`).toBeGreaterThanOrEqual(12); expect(new Set(m.map((a) => a.frage + JSON.stringify(a.spiel))).size).toBe(m.length) }
    }
    const n = alle.reduce((x, [, l]) => x + l.length, 0)
    expect(n, JSON.stringify(zahl)).toBeGreaterThanOrEqual(400); expect(n).toBeLessThanOrEqual(600)
  })
  it.each(alle)('%s: Lösung nachgerechnet, Rückmeldungen stimmen', (_, l) => {
    for (const a of l) {
      const s = a.spiel
      if (!s) {
        const ziel = a.frage.startsWith('Welche Zahl') ? wert(a.frage.match(/\d+²/)![0]) : zahlen(a.frage)[0]
        expect(a.antworten).toHaveLength(4); expect(new Set(a.antworten.map((x) => x.text)).size).toBe(4)
        a.antworten.forEach((x, i) => { expect(wert(rein(x.text)) === ziel, `${a.frage} ${x.text}`).toBe(i === a.richtig); expect(x.feedback).toBeTruthy(); if (i !== a.richtig) expect(zahlen(x.feedback)).not.toContain(ziel === zahlen(a.frage)[0] ? NaN : ziel) })
        continue
      }
      const loesung = spielLoesung(s), start = spielStart(s)
      expect(pruefeSpiel(s, loesung).richtig, a.frage).toBe(true)
      expect(spielBereit(s, loesung)).toBe(true); expect(spielBereit(s, start)).toBe(false); expect(pruefeSpiel(s, start).richtig).toBe(false)
      if (s.art === 'tWaehlen') { for (const k of s.karten) expect(k.gut, k.text).toBe(quadratisch(Number(k.text))); expect(s.karten).toHaveLength(5); continue }
      if (s.art === 'pPaare') { expect(new Set(s.karten.map((k) => k.wert)).size).toBe(4); for (const k of s.karten) expect(k.wert).toBe(wert(k.text)); continue }
      if (s.art === 'pOrdnen') { const w = loesung.map(wert); expect(new Set(w).size).toBe(5); expect(w).toEqual([...w].sort((x, y) => x - y)); continue }
      const soll = nachgerechnet(a), ist = s.art === 'pQuadrat' ? [loesung[2]] : loesung
      expect(ist.map(Number), a.frage).toEqual(soll)
      const felder = s.art === 'tZahlen' ? s.felder : s.art === 'pZahl' ? [s.feld] : [{ fehler: s.art === 'pQuadrat' ? s.fehler : [] }]
      felder.forEach((f, i) => {
        expect(new Set(f.fehler.map((x) => x.wert)).size).toBe(f.fehler.length)
        for (const x of f.fehler) {
          const p = pruefeSpiel(s, s.art === 'pQuadrat' ? [loesung[0], loesung[1], String(x.wert)] : loesung.map((q, j) => (j === i ? String(x.wert) : q)))
          expect(p.richtig, a.frage).toBe(false); expect(p.rueck).toBe(x.text); expect(zahlen(x.text), `${a.frage} ${x.text}`).not.toContain(soll[i])
        }
      })
      /* Die Lösung steht in keinem Hinweis, ausser die Zahl kommt schon in der Frage vor */
      for (const h of a.hinweise) for (const x of soll.filter((q) => q > 9 && !zahlen(a.frage).includes(q))) expect(zahlen(h), `${a.frage} ${h}`).not.toContain(x)
    }
  })
  it('Quadrat aufziehen: Rechteck, falsche Grösse, falsche Zahl', () => {
    const s: WurzelSpiel = { art: 'pQuadrat', seite: 4, fehler: [{ wert: 8, text: 'acht' }] }
    expect(pruefeSpielP(s, ['4', '3', '16']).rueck).toContain('gleich hoch wie breit')
    expect(pruefeSpielP(s, ['5', '5', '25']).rueck).toContain('Es sollen 4 sein')
    expect(pruefeSpielP(s, ['4', '4', '8']).rueck).toBe('acht')
    expect(pruefeSpielP({ ...s, plaettchen: true }, ['5', '5', '5']).rueck).toBe('Dein Quadrat hat 25 Plättchen. Du brauchst aber 16.')
  })
  it('Karten: Tipps passen zum Fehler', () => {
    const paare: WurzelSpiel = { art: 'pPaare', karten: [{ text: '9²', wert: 81, n: 9 }, { text: '11²', wert: 121, n: 11 }, { text: '81', wert: 81 }, { text: '121', wert: 121 }] }
    expect(pruefeSpielP(paare, ['1', '2', '2', '1']).rueck).toContain('100')
    expect(pruefeSpielP(paare, ['1', '1', '2', '2']).rueck).toContain('kurze Form')
    const ordnen: WurzelSpiel = { art: 'pOrdnen', karten: [{ text: '13²', wert: 169, n: 13 }, { text: '150', wert: 150 }] }
    expect(pruefeSpielP(ordnen, ['13²', '150']).rueck).toBe('Rechne 13² aus und vergleiche mit 150.')
  })
  it.each(alle)('%s: Erklärungen', (_, l) => {
    for (const a of l) {
      const karten = wurzelWeg(a)
      expect(karten).toHaveLength(3)
      for (const k of karten.slice(0, -1)) {
        if (k.art === 'wahl') { expect(k.wahl).toContain(k.richtig); expect(new Set(k.wahl).size).toBe(k.wahl!.length) }
        else expect(k.richtig, `${a.frage} ${k.auftrag}`).toMatch(/^\d+$/)
        expect(zahlen(k.tipp).map(String), `${k.auftrag} ${k.tipp}`).not.toContain(k.richtig)
      }
    }
  })
  it('Vier Antworten für das Quiz', () => {
    const l = wurzelAuswahl().filter((a) => a.stufe === 1)
    expect(l.length).toBeGreaterThan(80)
    for (const a of l) { expect(new Set(a.antworten.map((x) => x.text)).size).toBe(4); expect(Number(a.antworten[0].text)).toBe(nachgerechnet(a)[0]) }
  })
})
