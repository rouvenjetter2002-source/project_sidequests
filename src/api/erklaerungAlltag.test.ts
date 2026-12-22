import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { ALLTAG_ERKLAERT, alltagWeg } from './erklaerungAlltag'

const pool = aufgabenPool.filter((a) => a.themaId === 'm6' && ALLTAG_ERKLAERT.includes(a.vorlage ?? ''))
const rechne = (t: string): number => {
  const teile = t.replace(/\s/g, '').replace(/−/g, '-').match(/\d+(\.\d+)?|[-+⋅÷]/g) ?? []
  const summanden: number[] = [Number(teile[0])]
  for (let i = 1; i < teile.length; i += 2) {
    const z = Number(teile[i + 1])
    if (teile[i] === '⋅') summanden[summanden.length - 1] *= z
    else if (teile[i] === '÷') summanden[summanden.length - 1] /= z
    else summanden.push(teile[i] === '-' ? -z : z)
  }
  return summanden.reduce((s, x) => s + x, 0)
}

describe('Erklärungen zu Lektion 3: alles nachgerechnet', () => {
  it('jeder Aufgabentyp hat einen Weg', () => {
    for (const v of ALLTAG_ERKLAERT) expect(pool.some((a) => a.vorlage === v && alltagWeg(a).length > 0), v).toBe(true)
  })
  it('jede Rechnung in den Karten stimmt', () => {
    let n = 0
    for (const a of pool) for (const k of alltagWeg(a)) for (const text of [k.loesung, k.lob, k.auftrag]) {
      for (const m of text.matchAll(/(?<![\dn.)⋅÷+−] ?)(\d+(?:\.\d+)?(?:\s*[⋅÷+−]\s*\d+(?:\.\d+)?)+)\s*=\s*(\d+(?:\.\d+)?)/g)) {
        n++
        expect(rechne(m[1]), `${a.id}: ${text}`).toBeCloseTo(Number(m[2]))
      }
    }
    expect(n).toBeGreaterThan(500)
  })
  it('das Bild zeigt dieselbe Zahl, die das Kind finden soll', () => {
    let n = 0
    for (const a of pool) for (const k of alltagWeg(a)) {
      const b = k.bild
      if (k.art !== 'zahl' || !b) continue
      let zahl: number | null = null
      if (b.art === 'maschine' && typeof b.gesucht === 'number') zahl = Number(b.werte[b.gesucht])
      if (b.art === 'turm' && b.gesucht === 'summe') zahl = b.fuss + (b.minus ? -1 : 1) * b.anzahl * b.block
      if (b.art === 'turm' && b.gesucht === 'fuss') zahl = b.fuss
      if (b.art === 'turm' && b.gesucht === 'block') zahl = b.block
      if (b.art === 'balken' && (b.gesucht === 'a' || b.gesucht === 'b')) zahl = b[b.gesucht].grund + b.n * b[b.gesucht].preis
      if (zahl === null) continue
      n++
      expect(zahl, `${a.id}: ${k.auftrag}`).toBe(Number(k.richtig))
    }
    expect(n).toBeGreaterThan(500)
  })
})
