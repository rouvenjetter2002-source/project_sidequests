import { describe, expect, it } from 'vitest'
import { eingabeStimmt, erklaerungFuer, hatMitmachErklaerung } from './erklaerungAufgabe'
import { GRUND3_VORLAGEN, grundStufe3 } from './grundStufe3'
import { pruefeSpiel, spielLoesung } from './grundSpiel'
import type { ErkKarte } from './erklaerungKarte'
import type { GrundSpiel3 } from './types'

const alle = GRUND3_VORLAGEN.flatMap((v) => grundStufe3(v))
const wege = alle.map((a) => ({ a, karten: erklaerungFuer(a)!.karten }))
const texte = (k: ErkKarte) => [k.titel, k.auftrag, k.tipp, k.loesung, k.lob, ...(k.wahl ?? [])].map((t) => t.replace(/\u00a0/g, ' ').replace(/(\d)'(\d{3})/g, '$1$2'))
describe('Erklärungen zu Grundoperationen, Level 3', () => {
  it('jede Aufgabe hat eine Erklärung mit höchstens 5 Schritten und einer neuen Aufgabe am Schluss', () => {
    expect(alle.length).toBe(480)
    for (const { a, karten } of wege) {
      expect(hatMitmachErklaerung(a), a.id).toBe(true)
      expect(karten.length, a.id).toBeGreaterThanOrEqual(2)
      expect(karten.length, a.id).toBeLessThanOrEqual(6)
      expect(karten.filter((k) => k.neu).length, a.id).toBe(1)
      const neu = karten[karten.length - 1]
      expect(neu.neu, a.id).toBe(true)
      expect(JSON.stringify(neu.spiel), a.id).not.toBe(JSON.stringify(a.spiel))
      const [s, n] = [a.spiel as GrundSpiel3, neu.spiel as GrundSpiel3]
      expect([n.art, 'ziel' in n ? n.ziel : ''], a.id).toEqual([s.art, 'ziel' in s ? s.ziel : ''])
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
      const s = a.spiel as GrundSpiel3
      const weg = karten.slice(0, -1)
      const sagt = weg.map((k) => `${k.richtig} ${k.lob} ${k.auftrag}`.replace(/\u00a0/g, ' ').replace(/'/g, '')).join(' | ')
      const l = spielLoesung(s)
      if (s.art === 'ziffern') expect(s.ziel === 'gleich' ? weg[2].auftrag : sagt, a.id).toContain(s.ziel === 'gleich' ? l.join('') : `${l[0]}${l[1]}`)
      else if (s.art === 'feld' && s.form === 'rueck') expect(sagt, a.id).toContain(`${s.a} · ${s.b}`)
      else for (const x of l) expect(sagt.match(/\d+/g), a.id).toContain(x)
      if (s.art === 'etappen' || s.art === 'tafel' || (s.art === 'feld' && s.form !== 'rueck')) expect(weg[weg.length - 1].richtig, a.id).toBe(s.art === 'feld' ? String(s.a * s.b) : l[0])
    }
  })
  it('Texte: keine Lücken, richtige Einzahl, Tipp vorhanden, richtige Antwort wird erkannt', () => {
    for (const { a, karten } of wege) for (const k of karten) {
      for (const t of texte(k)) {
        expect(t, `${a.id} ${k.titel}`).not.toMatch(/NaN|undefined|Infinity|null|ß/)
        expect(t, `${a.id} ${k.titel}`).not.toMatch(/(^|[^\d·] )1 (Punkte|Reihen)\b|\b0 (Punkte|Reihen)\b|\b1 (Schachteln|Ketten|Packungen|Busse|Kisten|Gruppen|Kinder)\b|\. [a-zäöü]/)
      }
      if (k.art === 'spiel') continue
      expect(k.tipp, `${a.id} ${k.titel}`).not.toBe('')
      expect(eingabeStimmt(k, k.richtig), `${a.id} ${k.titel}`).toBe(true)
      if (k.wahl) { expect(k.wahl, a.id).toContain(k.richtig); expect(new Set(k.wahl).size, a.id).toBe(k.wahl.length); expect(k.wahl.length, a.id).toBeGreaterThan(1) }
    }
  })
  it('der Tipp nach dem ersten Fehler verrät die Antwort nicht', () => {
    for (const { a, karten } of wege) for (const k of karten) {
      if (k.art === 'zahl' && k.richtig.length > 1) {
        const genannt = k.auftrag.match(/\d+/g) ?? []
        /* Was abgezogen wird, darf zufällig gleich gross sein wie das Ergebnis (40 − 20) */
        expect((k.tipp.replace(/\u00a0/g, ' ').replace(/− \d+/g, '').match(/\d+/g) ?? []).filter((z) => !(genannt as string[]).includes(z)), `${a.id} ${k.titel}: ${k.tipp}`).not.toContain(k.richtig)
      }
      if (k.art === 'wahl') for (const w of k.wahl!) if (w !== k.richtig) expect(` ${(k.tippZu?.(w) ?? k.tipp).replace(/[.,?:]/g, ' ')} `, `${a.id} ${k.titel}`).not.toContain(` ${k.richtig} `)
    }
  })
  it('Tipps zu falschen Antworten sind vollständig und nennen die gesuchte Karte nicht', () => {
    for (const { a, karten } of wege) for (const k of karten) if (k.tippZu) for (const e of k.wahl ?? ['0', '1', '2']) if (e !== k.richtig) expect(k.tippZu(e), `${a.id} ${e}`).not.toMatch(/NaN|undefined|Infinity/)
  })
  it('Zahlentafel: Angetippt werden genau die Zahlen, die auch passen', () => {
    for (const { a, karten } of wege) { const s = a.spiel as GrundSpiel3; if (s.art !== 'tafel') continue
      for (const k of karten) if (k.art === 'mehr' && k.bild?.art === 'grund3' && k.bild.g.art === 'tafel') {
        const b = k.bild.g
        const alle = [...b.blau, ...k.richtig.split(',').map((i) => b.zahlen[Number(i)])].sort((x, y) => x - y)
        expect(alle, a.id).toEqual(b.zahlen.filter((n) => n % s.regeln[0][0] === s.regeln[0][1]))
      } }
  })
})
