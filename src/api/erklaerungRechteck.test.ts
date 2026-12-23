import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { eingabeStimmt, erklaerungFuer } from './erklaerungAufgabe'
import { RECHTECK_ERKLAERT, rechteckWeg } from './erklaerungRechteck'
import { termWert } from './termPruefen'
import { trickSchritt, trickWert } from './trick'

const pool = aufgabenPool.filter((a) => a.themaId === 'm6' && RECHTECK_ERKLAERT.includes(a.vorlage ?? ''))

describe('Erklärungen zu Lektion 5: alles nachgerechnet', () => {
  it('jeder Aufgabentyp hat in jeder Schwierigkeit einen Weg, dann die Aufgabe selbst und eine neue', () => {
    for (const v of RECHTECK_ERKLAERT) for (const s of [1, 2, 3]) expect(pool.some((a) => a.vorlage === v && a.schwierigkeit === s), `${v} ${s}`).toBe(true)
    for (const a of pool) {
      const k = erklaerungFuer(a)!.karten
      expect(rechteckWeg(a).length, a.id).toBeGreaterThanOrEqual(2)
      expect(k.length, a.id).toBeLessThanOrEqual(7)
      expect(k[k.length - 2].spiel, a.id).toBe(a.spiel)
      expect(k[k.length - 1].neu, a.id).toBe(true)
      expect(k[k.length - 1].spiel, a.id).not.toEqual(a.spiel)
      for (const x of k) expect(`${x.auftrag}|${x.tipp}|${x.loesung}|${JSON.stringify(x.bild)}`, `${a.id}: ${x.auftrag}`).not.toMatch(/undefined|NaN|Infinity|(?<!\d)1n|\+−|-\d|\d\.\d/)
    }
  })
  it('jede Gleichung in den Karten stimmt für mehrere Zahlen', () => {
    let n = 0
    for (const a of pool) for (const k of rechteckWeg(a)) for (const text of [k.loesung, k.auftrag]) {
      for (const m of text.matchAll(/([\dn(][\dn+−⋅÷() ]*) = ([\dn(][\dn+−()]*)/g)) {
        /* «Bei n = 4 ist 3n+2 = 14»: Dort gilt nur diese Zahl */
        const bei = /[Bb]ei n = (\d+)/.exec(text)
        if (m[1].trim() === 'n') continue
        const teile = /^(\d+) ÷ (\d+)$/.exec(m[1].trim())
        for (const w of bei ? [Number(bei[1])] : [1, 2, 5]) {
          n++
          expect(teile ? Number(teile[1]) / Number(teile[2]) : termWert(m[1], w), `${a.id}: ${text}`).toBe(termWert(m[2], w))
        }
      }
    }
    expect(n).toBeGreaterThan(3000)
  })
  it('das Bild passt zur Antwort: Flächen, Zahlentricks und Streifen', () => {
    for (const a of pool) for (const k of rechteckWeg(a)) {
      expect(eingabeStimmt(k, k.richtig), `${a.id}: ${k.auftrag}`).toBe(true)
      if (k.art === 'zahl') expect(Number(k.richtig), `${a.id}: ${k.auftrag}`).toBeGreaterThanOrEqual(k.titel === 'Wegzählen' ? 0 : 1)
      if (k.wahl) expect(new Set(k.wahl).size, a.id).toBe(k.wahl.length)
      const r = k.bild?.art === 'recht' ? k.bild.r : null
      if (r?.art === 'feld') {
        /* Genau das Gesuchte ist verdeckt und steht nachher richtig da */
        const f = [r.links, ...r.oben, ...r.innen, ...(r.neben ? [r.neben.text] : [])].filter((x) => typeof x !== 'string') as { f: string }[]
        if (f.length === 1 && !['Wie viele Spalten?', 'Mit dem Weg'].includes(k.titel)) expect(f[0].f, `${a.id}: ${k.auftrag}`).toBe(k.richtig)
      }
      if (r?.art === 'beutel') { const n = trickSchritt(r.vor, r.schritt); expect(Number.isInteger(n.a) && Number.isInteger(n.b) && n.b >= 0, a.id).toBe(true); if (k.art === 'zahl') expect([n.a, n.b, r.schritt.art === 'plus' ? r.schritt.z : n.b], a.id).toContain(Number(k.richtig)); else expect(termWert(k.richtig, 3), a.id).toBe(trickWert(n, 3)) }
      if (r?.art === 'streifen') expect((r.ganz - r.rest) / (r.gesucht === 'n' ? r.k : 1), a.id).toBe(Number(k.richtig))
    }
  })
  it('Tipps verraten die Antwort nicht', () => {
    const verrat: string[] = []
    for (const a of pool) for (const k of rechteckWeg(a)) {
      const wort = k.tipp.replace(/[.,?:]/g, ' ').split(/\s+/)
      const schonDa = k.auftrag.replace(/[.,?:]/g, ' ').split(/\s+/)
      if (k.art !== 'wahl' && !schonDa.includes(k.richtig) && wort.includes(k.richtig)) verrat.push(`${a.id}: ${k.auftrag} → ${k.tipp} [${k.richtig}]`)
    }
    expect(verrat).toEqual([])
  })
})
