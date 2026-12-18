import { describe, expect, it } from 'vitest'
import { regelStation } from './lernenL1'

const niveaus = ['leicht', 'mittel', 'schwer'] as const
const reihe = (d: ReturnType<typeof regelStation>) => {
  if (d.bild.art !== 'zahlen') throw new Error('Zahlen erwartet')
  return d.bild.reihen[0].zahlen as (number | null)[]
}

describe('Schritt 2, Teil 2 (c5 bis c8)', () => {
  it('c5: fehlende Zahlen nachgerechnet, Zuwachs aus zwei Nachbarzahlen ablesbar, weit entfernte Figur stimmt', () => {
    for (const niveau of niveaus) for (let k = 0; k < 150; k++) {
      const d = regelStation(5, `kind${k % 6}`, 1 + k * 41, niveau)
      const z = reihe(d)
      const i = z.findIndex((v, j) => v !== null && z[j + 1] !== null && z[j + 1] !== undefined)
      expect(i).toBeGreaterThanOrEqual(0)
      const dz = (z[i + 1] as number) - (z[i] as number)
      d.aufgaben[0].imBild!.forEach((pos, n) => expect(Number(d.aufgaben[0].luecken[n].richtig)).toBe((z[i] as number) + (pos - i) * dz))
      if (niveau !== 'leicht') {
        const letzte = d.aufgaben.find((x) => /^\d+ /.test(x.teile[0]))!
        const m = Number(letzte.luecken[0].richtig)
        const wert = Number(/^(\d+) /.exec(letzte.teile[0])![1])
        const sechs = (z[5] as number | null) ?? Number(d.aufgaben[0].luecken[d.aufgaben[0].imBild!.indexOf(5)].richtig)
        expect(wert).toBe(sechs + (m - 6) * dz)
        expect(m).toBeGreaterThanOrEqual(niveau === 'mittel' ? 8 : 11)
      }
    }
  })

  it('c6: Mias Zuwachs ist wirklich falsch, der richtige stimmt mit der Reihe', () => {
    for (const niveau of niveaus) for (let k = 0; k < 150; k++) {
      const d = regelStation(6, `kind${k % 6}`, 1 + k * 43, niveau)
      const z = reihe(d) as number[]
      const dz = z[1] - z[0]
      const behauptet = Number(/Es kommen immer (\d+) /.exec(d.rede)![1])
      expect(behauptet).not.toBe(dz)
      expect(Number(d.aufgaben[0].luecken[0].richtig)).toBe(dz)
      const wahl = d.aufgaben[1].luecken[0]
      expect(wahl.richtig).toBe(behauptet === z[0] ? 'Sie hat die erste Zahl als Zuwachs genommen.' : 'Sie hat die zweite Zahl als Zuwachs genommen.')
    }
  })

  it('c7: Die Reihe mit Anfang und Zuwachs stimmt, auch die weit entfernte Zahl', () => {
    for (const niveau of niveaus) for (let k = 0; k < 150; k++) {
      const d = regelStation(7, `kind${k % 6}`, 1 + k * 47, niveau)
      const [, b, e] = /mit (\d+)\. Bei jeder neuen Zahl kommen (\d+) dazu/.exec(d.rede)!.map(Number) as [number, number, number]
      expect(reihe(d)[0]).toBe(b)
      d.aufgaben[0].luecken.forEach((l, n) => expect(Number(l.richtig)).toBe(b + e * (n + 1)))
      const zweite = d.aufgaben.find((x) => /^Die \d*\.? ?Zahl ist/.test(x.teile[0]))!
      if (niveau === 'leicht') expect(zweite.luecken[0].richtig).toBe(String(b + 5 * e))
      else {
        const m = Number(/Die (\d+)\. Zahl/.exec(zweite.teile[0])![1])
        expect(Number(zweite.luecken[0].richtig)).toBe(b + (m - 1) * e)
      }
    }
  })

  it('c8: Zuwachs, Startstück und weit entfernte Figur stimmen mit der Reihe', () => {
    for (const niveau of niveaus) for (let k = 0; k < 150; k++) {
      const d = regelStation(8, `kind${k % 6}`, 1 + k * 53, niveau)
      const bild = d.bild
      if (bild.art === 'plaettchen') {
        expect(Number(d.aufgaben[0].luecken[0].richtig)).toBe(bild.k)
        expect(Number(d.aufgaben[1].luecken[0].richtig)).toBe(bild.s)
        const letzte = d.aufgaben.find((a) => /^Figur \d+ hat /.test(a.teile[0]))!
        const m = Number(/^Figur (\d+) hat /.exec(letzte.teile[0])![1])
        expect(Number(letzte.luecken[0].richtig)).toBe(bild.s + bild.k * m)
      }
    }
  })

  it('Hinweis 1 und 2 nennen nie die gesuchte Zahl', () => {
    for (const niveau of niveaus) for (const nr of [5, 6, 7, 8] as const) for (let k = 0; k < 100; k++) {
      const d = regelStation(nr, `kind${k % 6}`, 1 + k * 59, niveau)
      for (const a of d.aufgaben) for (const l of a.luecken) {
        if (l.art !== 'zahl' || Number(l.richtig) < 10) continue
        for (const h of a.hinweise.slice(0, 2)) expect(h, `c${nr} ${niveau}`).not.toMatch(new RegExp(`(^|[^\\d])${l.richtig}([^\\d]|$)`))
        expect(a.tipp, `c${nr} ${niveau}`).not.toMatch(new RegExp(`(^|[^\\d])${l.richtig}([^\\d]|$)`))
      }
    }
  })
})
