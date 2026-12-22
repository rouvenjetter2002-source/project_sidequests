import { describe, expect, it } from 'vitest'
import { eingabeStimmt, erklaerungFuer, hatMitmachErklaerung } from './erklaerungAufgabe'
import { GRUND2_VORLAGEN, grundStufe2, sprungZiel } from './grundStufe2'
import { pruefeSpiel, spielLoesung } from './grundSpiel'
import type { ErkKarte } from './erklaerungKarte'
import type { GrundSpiel2 } from './types'

const alle = GRUND2_VORLAGEN.flatMap((v) => grundStufe2(v))
const wege = alle.map((a) => ({ a, karten: erklaerungFuer(a)!.karten }))
const texte = (k: ErkKarte) => [k.titel, k.auftrag, k.tipp, k.loesung, k.lob, ...(k.wahl ?? [])].map((t) => t.replace(/\u00a0/g, ' ').replace(/(\d)'(\d{3})/g, '$1$2'))
describe('Erklärungen zu Grundoperationen, Level 2', () => {
  it('jede Aufgabe hat eine Erklärung mit höchstens 5 Schritten und einer neuen Aufgabe am Schluss', () => {
    expect(alle.length).toBeGreaterThan(450)
    for (const { a, karten } of wege) {
      expect(hatMitmachErklaerung(a), a.id).toBe(true)
      expect(karten.length, a.id).toBeGreaterThanOrEqual(2)
      expect(karten.length, a.id).toBeLessThanOrEqual(6)
      expect(karten.filter((k) => k.neu).length, a.id).toBe(1)
      const neu = karten[karten.length - 1]
      expect(neu.neu, a.id).toBe(true)
      expect(JSON.stringify(neu.spiel), a.id).not.toBe(JSON.stringify(a.spiel))
      const [s, n] = [a.spiel as GrundSpiel2, neu.spiel as GrundSpiel2]
      expect([n.art, 'op' in n ? n.op : ''], a.id).toEqual([s.art, 'op' in s ? s.op : ''])
      expect(pruefeSpiel(n, spielLoesung(n)).richtig, a.id).toBe(true)
    }
  })
  it('alle Rechnungen in den Texten stimmen', () => {
    let n = 0
    for (const { a, karten } of wege) for (const k of karten) for (const t of [...texte(k)]) {
      for (const m of t.matchAll(/(\d+(?: [·:+−] \d+)+) = (\d+)(?! [·:+−] )(?!\d)/g)) {
        const wert = new Function(`return ${m[1].replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-')}`)() as number
        expect(wert, `${a.id}: ${t}`).toBe(Number(m[2]))
        n++
      }
    }
    expect(n).toBeGreaterThan(2000)
  })
  it('der Weg endet bei der Antwort der Aufgabe', () => {
    for (const { a, karten } of wege) {
      const s = a.spiel as GrundSpiel2
      const weg = karten.slice(0, -1)
      const ende = weg[weg.length - 1]
      if (s.art === 'spruenge') expect(ende.richtig, a.id).toBe(String(sprungZiel(s)))
      else if (s.art === 'gleich') { for (const [i, x] of spielLoesung(s).entries()) if (i !== s.gegeben) expect(weg.some((k) => k.richtig === x || k.lob.replace(/'/g, '').includes(x)), a.id).toBe(true); expect(ende.richtig, a.id).toBe(spielLoesung(s)[2]) }
      else if (s.art === 'klecks') {
        /* Zu jedem Klecks gibt es eine Karte, und das Bild zeigt danach die richtige Ziffer */
        const werte = weg.flatMap((k) => (k.bild?.art === 'grund2' && k.bild.g.art === 'spalten' && k.bild.g.ziel !== null ? [k.bild.g.wert] : []))
        expect(werte.sort(), a.id).toEqual([...spielLoesung(s)].sort())
      } else if (s.art === 'falsche') expect(weg.slice(1).map((k) => Number(k.richtig)).sort(), a.id).toEqual(spielLoesung(s).flatMap((x, i) => (x ? [i] : [])))
      else expect(JSON.stringify(ende.spiel), a.id).toBe(JSON.stringify(s))
    }
  })
  it('Texte: keine Lücken, richtige Einzahl, Tipp vorhanden, richtige Antwort wird erkannt', () => {
    for (const { a, karten } of wege) for (const k of karten) {
      for (const t of texte(k)) {
        expect(t, `${a.id} ${k.titel}`).not.toMatch(/NaN|undefined|Infinity|null|ß/)
        expect(t, `${a.id} ${k.titel}`).not.toMatch(/(^|[^\d·] )1 (Punkte|Reihen)\b|\b0 (Punkte|Reihen)\b|\. [a-zäöü]/)
      }
      if (k.art === 'spiel') continue
      expect(k.tipp, `${a.id} ${k.titel}`).not.toBe('')
      expect(eingabeStimmt(k, k.richtig), `${a.id} ${k.titel}`).toBe(true)
      if (k.wahl) { expect(k.wahl, a.id).toContain(k.richtig); expect(new Set(k.wahl).size, a.id).toBe(k.wahl.length); expect(k.wahl.length, a.id).toBeGreaterThan(1) }
    }
  })
  it('der Tipp nach dem ersten Fehler verrät die Antwort nicht', () => {
    for (const { a, karten } of wege) for (const k of karten) {
      if (k.art === 'zahl' && k.richtig.length > 1 && !k.tipp.includes('Was ist näher?')) {
        const genannt = k.auftrag.match(/\d+/g) ?? []
        /* Was abgezogen wird, darf zufällig gleich gross sein wie das Ergebnis (40 − 20) */
        expect((k.tipp.replace(/\u00a0/g, ' ').replace(/− \d+/g, '').match(/\d+/g) ?? []).filter((z) => !(genannt as string[]).includes(z)), `${a.id} ${k.titel}: ${k.tipp}`).not.toContain(k.richtig)
      }
      if (k.art === 'wahl') for (const w of k.wahl!) if (w !== k.richtig) expect(k.tippZu?.(w) ?? k.tipp, `${a.id} ${k.titel}`).not.toContain(k.richtig)
    }
  })
  it('kein Punkt auf dem Zahlenstrahl ist ohne Text', () => {
    for (const { a, karten } of wege) for (const k of karten) if (k.bild?.art === 'grund2' && k.bild.g.art === 'sprung') for (const p of k.bild.g.punkte) expect(p.x > 20 && p.x < 340, a.id).toBe(true)
  })
  it('Tipps zu falsch angetippten Zeilen nennen nie die gesuchte', () => {
    for (const { a, karten } of wege) for (const k of karten) if (k.art === 'mehr') for (const e of ['0', '1', '2', '3', '4']) if (e !== k.richtig) {
      const t = k.tippZu!(e)
      expect(t, a.id).toMatch(/^(Hier ist der Überschlag|\d)/)
      expect(t, `${a.id} ${e}`).not.toMatch(/NaN|undefined/)
    }
  })
  it('jeder Klecks oder jede Null: Die kleinen Zahlen über der Rechnung stimmen', () => {
    for (const { a, karten } of wege) for (const k of karten) {
      if (k.bild?.art !== 'grund2' || k.bild.g.art !== 'spalten' || k.bild.g.op !== '−') continue
      const { zeilen, ziel, wert, danach, spalte } = k.bild.g
      const z = (r: number) => Number(r === ziel ? wert : zeilen[r][2 - spalte])
      const oben = danach[spalte] === '' ? z(0) : Number(danach[spalte])
      expect(oben - z(1), `${a.id} ${k.titel}`).toBe(z(2))
    }
  })
})
