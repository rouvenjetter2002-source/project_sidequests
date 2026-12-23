import { describe, expect, it } from 'vitest'
import { hatMitmachErklaerung, erklaerungFuer } from './erklaerungAufgabe'
import { KOPF_WEGE } from './erklaerungKopf'
import { kopfrechnen } from './kopfrechnen'
import { tausender } from './zahlAnzeige'

const alle = Object.keys(KOPF_WEGE).flatMap((v) => kopfrechnen(v))
const wege = alle.map((a) => ({ a, weg: KOPF_WEGE[a.vorlage!](a) }))

describe('Erklärungen zum Kopfrechnen (Level 1 bis 7)', () => {
  it('jede Aufgabe hat einen Weg mit 1 bis 3 Karten, der bei ihrer Antwort endet', () => {
    expect(alle.length).toBeGreaterThan(1400)
    for (const { a, weg } of wege) {
      expect(hatMitmachErklaerung(a), a.id).toBe(true)
      expect(weg.length, a.id).toBeGreaterThanOrEqual(1)
      expect(weg.length, a.id).toBeLessThanOrEqual(3)
      expect(weg.at(-1)!.richtig, a.id).toBe(String(a.zahl!.wert))
      expect(weg.at(-1)!.label, a.id).toBe(a.zahl!.etikett)
      /* Die fertige Rechnung der Aufgabe steht am Schluss da */
      expect(weg.at(-1)!.lob, a.id).toContain(a.frage.replace('?', tausender(a.zahl!.wert)))
      for (const k of weg) {
        expect(Number(k.richtig), `${a.id} ${k.titel}`).toBeGreaterThan(0)
        expect(`${k.auftrag} ${k.tipp} ${k.lob}`, `${a.id} ${k.titel}`).not.toMatch(/undefined|NaN|(^| )-?0( |\.|,)|\b1 (Punkten|Stifte|Punkte|Reihen|Schachteln)\b|-\d/)
      }
    }
  })
  it('kein Tipp und kein Auftrag nennt das Ergebnis einer Rechnung', () => {
    for (const { a, weg } of wege) for (const k of weg) expect(`${k.tipp} ${k.auftrag}`, `${a.id} ${k.titel}`).not.toMatch(new RegExp(`(= |gibt |sind es )${tausender(Number(k.richtig))}\\b(?!')`))
  })
  it('das Bild zeigt genau die Zahlen der Aufgabe', () => {
    for (const { a, weg } of wege) for (const k of weg) {
      if (k.bild?.art === 'grund2') {
        const b = k.bild.g
        if (b.art !== 'sprung') throw new Error(a.id)
        /* Jeder beschriftete Sprung führt vom einen Punkt zum nächsten */
        b.boegen.forEach((s, i) => { const [von, bis] = [b.punkte[i].wert, b.punkte[i + 1].wert]; if (s.text && !Number.isNaN(bis)) expect(von + Number(s.text.replace('−', '-').replace(/[+ ]/g, '')), a.id).toBe(bis) })
        continue
      }
      if (k.bild?.art === 'grund3') {
        /* Zerschnittenes Feld: Breite mal Höhe gibt jedes Stück, das angeschrieben ist */
        const b = k.bild.g
        if (b.art !== 'feld') throw new Error(a.id)
        const zahl = (w: { t: string; d?: string }) => Number((w.d || w.t).replace("'", ''))
        expect(b.zeile!.d!.replace(/'/g, ''), a.id).toBe(b.zeile!.t.replace('?', k.richtig).replace(/'/g, ''))
        b.stuecke.forEach((s, i) => {
          if (!zahl(s) || Number.isNaN(zahl(s)) || !zahl(b.oben[i])) return
          expect(zahl(b.oben[i]) * zahl(b.links[0]), `${a.id} ${k.titel}`).toBe(zahl(s))
        })
        continue
      }
      if (k.bild?.art !== 'kopf') throw new Error(a.id)
      const b = k.bild.k
      expect(b.zeile.t, a.id).toContain('?')
      expect(b.zeile.d, a.id).toBe(b.zeile.t.replace('?', tausender(Number(k.richtig))))
      expect(b.vor.length, a.id).toBeLessThanOrEqual(b.platz)
      expect(b.nach.length, a.id).toBeLessThanOrEqual(b.platz)
      const leuchtet = b.art === 'feld' ? b.nach.filter((f) => f !== 'matt').length * b.spalten : b.nach.reduce((s, [x, y]) => s + x + y, 0)
      const p = a.frage.startsWith('?') ? a.zahl!.wert : Number(a.frage.match(/\d+/)![0])
      /* Am Schluss leuchten so viele Punkte oder Stifte wie in der Aufgabe */
      if (k === weg.at(-1) && a.stufe! < 5) expect(leuchtet, a.id).toBe(a.frage.includes('⋅') ? (a.frage.endsWith('?') ? a.zahl!.wert : Number(a.frage.match(/\d+$/)![0])) : p)
    }
  })
  it('jede Rechnung in Lob und Bild stimmt', () => {
    for (const { a, weg } of wege) for (const k of weg) for (const [, x, op, y, z] of `${k.lob}; ${k.bild?.art === 'kopf' ? k.bild.k.zeile.d : ''}`.replace(/'/g, '').matchAll(/(\d+) ([⋅:+−]) (\d+) = (\d+)/g)) {
      const [m, n] = [Number(x), Number(y)]
      /* «6 ⋅ 7 + 8 = 50»: Das Ende gehört zur ganzen Aufgabe */
      if (k === weg.at(-1) && /[⋅:].*[+−]/.test(a.frage) && Number(z) === a.zahl!.wert) continue
      expect(op === '⋅' ? m * n : op === ':' ? m / n : op === '+' ? m + n : m - n, `${a.id} ${k.titel}: ${k.lob}`).toBe(Number(z))
    }
  })
  it('«Jetzt du» hat die gleiche Form, aber neue Zahlen', () => {
    const form = (t: string) => t.replace(/\d+/g, 'n')
    for (const a of alle) {
      const k = erklaerungFuer(a)!.karten.at(-1)!
      expect(k.neu, a.id).toBe(true)
      expect(form(k.auftrag), a.id).toBe(form(a.frage))
      expect(k.auftrag, a.id).not.toBe(a.frage)
    }
  })
})
