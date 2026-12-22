import { describe, expect, it } from 'vitest'
import { eingabeStimmt, erklaerungFuer, hatMitmachErklaerung } from './erklaerungAufgabe'
import { GRUND7_VORLAGEN, grundStufe7, spielLoesung7 } from './grundStufe7'
import { pruefeSpiel, spielLoesung } from './grundSpiel'
import type { ErkKarte } from './erklaerungKarte'
import type { GrundBild7 } from './erklaerungGrund7'
import type { GrundSpiel7 } from './types'

const alle = GRUND7_VORLAGEN.flatMap((v) => grundStufe7(v))
const wege = alle.map((a) => { const karten = erklaerungFuer(a)!.karten; return { a, s: a.spiel as GrundSpiel7, karten, weg: karten.slice(0, -1) } })
const glatt = (t: string) => t.replace(/\u00a0/g, ' ').replace(/(\d)'(\d)/g, '$1$2')
const bildVon = (k: ErkKarte): GrundBild7 => { if (k.bild?.art !== 'grund7') throw new Error(k.titel); return k.bild.g }

describe('Erklärungen zu Grundoperationen, Level 7', () => {
  it('jede Aufgabe hat eine Erklärung mit höchstens 5 Schritten und einer neuen Aufgabe am Schluss', () => {
    expect(alle.length).toBe(480)
    for (const { a, s, karten } of wege) {
      expect(hatMitmachErklaerung(a), a.id).toBe(true)
      expect(karten.length, a.id).toBeGreaterThanOrEqual(3)
      expect(karten.length, a.id).toBeLessThanOrEqual(6)
      expect(karten.filter((k) => k.neu).length, a.id).toBe(1)
      const n = karten[karten.length - 1].spiel as GrundSpiel7
      expect(JSON.stringify(n), a.id).not.toBe(JSON.stringify(s))
      expect(n.art, a.id).toBe(s.art)
      expect(pruefeSpiel(n, spielLoesung(n)).richtig, a.id).toBe(true)
    }
  })
  it('alle Rechnungen in den Texten stimmen', () => {
    let n = 0
    for (const { a, weg } of wege) for (const k of weg) for (const t of [k.loesung, k.auftrag].map(glatt)) for (const satz of t.match(/\d[\d ·:+−=]*\d/g) ?? []) {
      const glieder = satz.split(' = ')
      if (glieder.length < 2) continue
      const werte = glieder.map((x) => new Function(`return ${x.replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-')}`)() as number)
      for (const w of werte) expect(w, `${a.id}: ${t}`).toBeCloseTo(werte[0], 9)
      n++
    }
    expect(n).toBeGreaterThan(1000)
  })
  it('jeder Rest in den Texten stimmt', () => {
    let n = 0
    for (const { a, weg } of wege) for (const k of weg) for (const m of glatt(k.loesung).matchAll(/(\d+) geteilt durch (\d+) gibt (\d+)(?:, Rest (\d+)| ohne Rest)/g)) {
      expect(Number(m[1]), `${a.id} ${m[0]}`).toBe(Number(m[2]) * Number(m[3]) + Number(m[4] ?? 0)); n++
      expect(Number(m[4] ?? 0)).toBeLessThan(Number(m[2]))
    }
    expect(n).toBeGreaterThan(80)
  })
  it('der Weg führt zur Lösung der Aufgabe', () => {
    for (const { a, s, weg } of wege) {
      const l = spielLoesung7(s)
      const letzte = weg[weg.length - 1]
      if (s.art === 'wenn') {
        if (s.op === '·' && s.db) expect(weg.slice(-2).map((k) => k.richtig), a.id).toEqual(l)
        else if (s.op === '·') expect([letzte.richtig, letzte.loesung.includes(l[0])], a.id).toEqual([l[1], true])
        else expect(letzte.richtig, a.id).toBe(l[1] ? `${l[1]} ${l[0]}`.replace(' ', letzte.richtig.includes('\u00a0') ? '\u00a0' : ' ') : 'gleich')
      } else if (s.art === 'widerlege') {
        expect(letzte.richtig, a.id).toBe('Die Behauptung ist falsch')
        const b = bildVon(letzte)
        expect(b.art === 'tore' && pruefeSpiel(s, [b.zahl.t]).richtig, a.id).toBe(true)
      } else if (s.art === 'immer') expect(letzte.richtig, a.id).toBe(l[0])
      else if (s.art === 'summe' && s.frage === 'paare') expect([0, 2, 3].map((i) => weg[i].richtig), a.id).toEqual(l)
      else expect(letzte.richtig, a.id).toBe(l[l.length - 1])
      if (s.art === 'endziffer') expect(weg.slice(0, 2).map((k) => k.richtig), a.id).toEqual(l.slice(1, 3))
    }
  })
  it('Tore: Drei Zahlen kommen durch Tor 1, drei nicht', () => {
    for (const { a, s, weg } of wege) {
      if (s.art !== 'widerlege') continue
      for (const k of weg) {
        const b = bildVon(k)
        if (b.art !== 'zahlen') continue
        expect(new Set(b.zahlen).size, a.id).toBe(6)
        expect(b.bleibt.length, a.id).toBe(3)
        for (const x of b.zahlen) {
          const rueck = pruefeSpiel(s, [String(x)])
          expect(!rueck.richtig && rueck.rueck.includes('gar nicht'), `${a.id} ${x}`).toBe(!b.bleibt.includes(x))
        }
      }
    }
  })
  it('Lange Summen: Nur eine der drei Zahlen passt, und die Probe trifft nie genau', () => {
    for (const { a, s, weg } of wege) {
      if (s.art !== 'summe' || s.frage !== 'bis') continue
      const wert = (bis: number) => { let r = 0; for (let x = s.start; x <= bis; x += s.schritt) r += x; return r }
      const ziel = wert(Number(spielLoesung7(s)[0]))
      expect(weg[3].wahl!.filter((x) => wert(Number(x)) === ziel), a.id).toEqual([weg[3].richtig])
      expect(Number(weg[1].richtig), a.id).toBe(wert(Number(weg[0].richtig)))
      expect(weg[2].richtig, a.id).toBe(Number(weg[1].richtig) < ziel ? 'mehr' : 'weniger')
      expect(Number(weg[1].richtig), a.id).not.toBe(ziel)
    }
  })
  it('das Bild zeigt die gesuchte Zahl erst nach der Antwort', () => {
    let n = 0
    for (const { a, weg } of wege) for (const k of weg) {
      if (k.art !== 'zahl') continue
      const offen: string[] = []
      const danach: string[] = []
      const suche = (x: unknown) => {
        if (Array.isArray(x)) x.forEach(suche)
        else if (x && typeof x === 'object') {
          const o = x as Record<string, unknown>
          if (typeof o.t === 'string' && typeof o.d === 'string') { offen.push(o.t); danach.push(glatt(o.d)) }
          Object.values(o).forEach(suche)
        }
      }
      suche(bildVon(k))
      if (!danach.length) continue
      n++
      if (bildVon(k).art !== 'tore' && k.titel !== 'Und dann?') expect(danach.some((x) => x.split(/[^\d]+/).includes(k.richtig)), `${a.id} ${k.titel} ${danach}`).toBe(true)
    }
    expect(n).toBeGreaterThan(900)
  })
  it('Texte: keine Lücken, richtige Einzahl, Tipp vorhanden, richtige Antwort wird erkannt', () => {
    for (const { a, karten } of wege) for (const k of karten) {
      if (k.art === 'spiel') continue
      for (const t of [k.titel, k.auftrag, k.tipp, k.loesung, k.lob, ...(k.wahl ?? [])].map(glatt)) {
        expect(t, `${a.id} ${k.titel}`).not.toMatch(/NaN|undefined|Infinity|null|ß|-\d|\d\.\d|\.\.|  /)
        expect(t, `${a.id} ${k.titel}`).not.toMatch(/(^|[^\d·+] )1 (Felder|Reihen|Schritte|Zahlen|Punkte|Paare)\b|\b0 (Felder|Reihen|Punkte)\b|[^r]\. [a-zäöü]/)
      }
      expect(k.tipp, `${a.id} ${k.titel}`).not.toBe('')
      expect(eingabeStimmt(k, k.richtig), `${a.id} ${k.titel}`).toBe(true)
      if (k.wahl) { expect(k.wahl, a.id).toContain(k.richtig); expect(new Set(k.wahl).size, `${a.id} ${k.wahl}`).toBe(k.wahl.length); expect(k.wahl.length, a.id).toBeGreaterThan(1) }
    }
  })
  it('der Tipp nach dem ersten Fehler verrät die Antwort nicht', () => {
    const verrat: string[] = []
    for (const { a, weg } of wege) for (const k of weg) {
      const genannt = [...glatt(k.auftrag).matchAll(/\d+/g)].map((x) => x[0])
      for (const t of [k.tipp, ...(k.tippZu && k.wahl ? k.wahl.filter((x) => x !== k.richtig).map(k.tippZu) : [])].map(glatt)) {
        expect(t, a.id).not.toBe('')
        if (/^\d+$/.test(k.richtig) && (t.match(/\d+/g) ?? []).some((z) => z === k.richtig && !genannt.includes(z))) verrat.push(`${a.id} ${k.titel}: ${t} (${k.richtig})`)
      }
    }
    expect(verrat).toEqual([])
  })
})
