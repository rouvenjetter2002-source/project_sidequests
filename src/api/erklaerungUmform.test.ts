import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { erklaerungFuer } from './erklaerungAufgabe'
import { buchstabe, frageTerm, kurz, netto, UMFORM_ERKLAERT, umformWeg } from './erklaerungUmform'
import { termWert } from './termPruefen'

const pool = aufgabenPool.filter((a) => a.themaId === 'm6' && UMFORM_ERKLAERT.includes(a.vorlage ?? ''))
const alsN = (t: string) => t.replace(/[abx]/g, 'n').replace(/÷ (\d+)/g, '÷$1')

describe('Erklärungen zu Lektion 4: alles nachgerechnet', () => {
  it('jeder Aufgabentyp hat einen Weg und eine neue Aufgabe am Schluss', () => {
    for (const v of UMFORM_ERKLAERT) expect(pool.some((a) => a.vorlage === v && umformWeg(a).length > 0), v).toBe(true)
    for (const a of pool) {
      const k = erklaerungFuer(a)!.karten
      expect(k[k.length - 1].neu, a.id).toBe(true)
      expect(k.length, a.id).toBeLessThanOrEqual(8)
      for (const x of k) expect(`${x.auftrag}${x.tipp}${x.loesung}`, `${a.id}: ${x.auftrag}`).not.toMatch(/undefined|NaN|Infinity|1n(?!\d)(?<!\d1n)|\+−|-\d/)
    }
  })
  it('jede Gleichung in den Karten stimmt für mehrere Zahlen', () => {
    let n = 0
    for (const a of pool) for (const k of umformWeg(a)) for (const text of [k.loesung, k.lob]) {
      for (const m of alsN(text).matchAll(/(−?[\dn(][\dn+−⋅() ]*) = (−?[\dn][\dn+−]*)/g)) {
        for (const w of [1, 2, 5]) {
          /* «n = 4» ist eine Zahl für n, keine Gleichung */
          if (m[1] === 'n') continue
          /* Teilungen: «8 ÷ 2 = 4» */
          if (text.slice(0, m.index).endsWith('÷ ') || alsN(text).slice(0, m.index).endsWith('÷')) continue
          n++
          expect(termWert(m[1], w), `${a.id}: ${text}`).toBe(termWert(m[2], w))
        }
      }
    }
    expect(n).toBeGreaterThan(1000)
  })
  it('gesuchte Zahlen sind nie negativ, ausser beim Sortieren mit Minus', () => {
    for (const a of pool) for (const k of umformWeg(a)) if (k.art === 'zahl' && !(k.bild?.art === 'umform' && k.bild.u.art === 'sortieren') && !k.auftrag.startsWith('Von 0')) expect(Number(k.richtig), `${a.id}: ${k.auftrag}`).toBeGreaterThanOrEqual(0)
  })
  it('der letzte Schritt beim Auflösen passt zur Lösung der Aufgabe', () => {
    for (const a of pool.filter((x) => /^(klammer|zusammen)/.test(x.vorlage ?? ''))) {
      if (a.zahl && !a.zahl.term) continue
      const v = buchstabe(frageTerm(a))
      const richtig = (a.zahl?.term?.richtig ?? a.antworten[a.richtig].text).replace('-', '−')
      expect(kurz(netto(frageTerm(a), v), v), a.id).toBe(richtig)
    }
  })
  it('Tipps verraten die Antwort nicht', () => {
    for (const a of pool) for (const k of umformWeg(a)) if (k.art === 'term' && !k.auftrag.includes(k.richtig)) expect(k.tipp.split(/[ .]/), `${a.id}: ${k.tipp}`).not.toContain(k.richtig)
  })
})
