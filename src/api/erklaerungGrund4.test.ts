import { describe, expect, it } from 'vitest'
import { eingabeStimmt, erklaerungFuer, hatMitmachErklaerung } from './erklaerungAufgabe'
import { GRUND4_VORLAGEN, grundStufe4 } from './grundStufe4'
import { pruefeSpiel, spielLoesung } from './grundSpiel'
import { lies, wertVon } from './grundStufe4'
import type { ErkKarte } from './erklaerungKarte'
import type { GrundSpiel4 } from './types'

const alle = GRUND4_VORLAGEN.flatMap((v) => grundStufe4(v))
const wege = alle.map((a) => ({ a, karten: erklaerungFuer(a)!.karten }))
const texte = (k: ErkKarte) => [k.titel, k.auftrag, k.tipp, k.loesung, k.lob, ...(k.wahl ?? [])].map((t) => t.replace(/\u00a0/g, ' ').replace(/(\d)'(\d{3})/g, '$1$2'))
describe('Erklärungen zu Grundoperationen, Level 4', () => {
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
      const [s, n] = [a.spiel as GrundSpiel4, neu.spiel as GrundSpiel4]
      expect(n.art, a.id).toBe(s.art)
      expect(pruefeSpiel(n, spielLoesung(n)).richtig, a.id).toBe(true)
    }
  })
  it('alle Rechnungen in den Texten stimmen', () => {
    let n = 0
    for (const { a, karten } of wege) for (const k of karten) for (const t of [k.loesung, k.lob, k.auftrag].map((x) => x.replace(/\u00a0/g, ' '))) {
      if (k.neu && k.art === 'spiel' && t === k.auftrag) continue
      for (const satz of t.replace(/Welche Zahl fehlt.*/, '').match(/[\d(][\d ()·:+−=]*[\d)]/g) ?? []) {
        const glieder = satz.split(' = ')
        if (glieder.length < 2) continue
        const werte = glieder.map((x) => new Function(`return ${x.replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-')}`)() as number)
        for (const w of werte) expect(Number.isFinite(w), `${a.id}: ${t}`).toBe(true)
        for (const w of werte) expect(w, `${a.id}: ${t}`).toBeCloseTo(werte[0], 9)
        n++
      }
    }
    expect(n).toBeGreaterThan(1500)
  })
  it('der Weg endet beim Ergebnis der Aufgabe', () => {
    for (const { a, karten } of wege) {
      const s = a.spiel as GrundSpiel4
      const weg = karten.slice(0, -1)
      const wert = s.art === 'klammern' || s.art === 'zielzahl' ? s.ziel : wertVon(lies(s.art === 'schrumpfen' ? s.text : s.zeilen[0]))
      const letzte = weg[weg.length - 1]
      expect(letzte.art === 'zahl' ? letzte.richtig : letzte.loesung.split('\u00a0').pop(), a.id).toBe(String(wert))
      if (s.art === 'fehler') expect(weg.map((k) => k.lob).join(' '), a.id).toMatch(s.falsch ? s.grund.includes('Klammer') ? /Klammer/ : new RegExp(`Zeile ${s.falsch + 1} ist falsch`) : /Alles stimmt/)
    }
  })
  it('die Antwort zur Tüte ist eindeutig: Nur eine der beiden Rechnungen gibt das Ziel', () => {
    for (const { a, karten } of wege) { const s = a.spiel as GrundSpiel4; if (s.art !== 'klammern' && s.art !== 'zielzahl') continue
      for (const k of karten) if (k.wahl?.every((w) => w.replace(/[^·:+−]/g, '').length === s.zahlen.length - 1)) {
        const gut = k.wahl.filter((w) => Math.abs(wertVon(lies(w)) - s.ziel) < 1e-9)
        expect(gut, a.id).toEqual([k.richtig])
      } }
  })
  it('Zeichen antippen: Jedes Zeichen, das zuerst drankommen darf, zählt', () => {
    for (const { a, karten } of wege) for (const k of karten) if (k.art === 'mehr') {
      expect(k.auch, a.id).toContain(k.richtig)
      for (const x of k.auch!) expect(eingabeStimmt(k, x), a.id).toBe(true)
    }
    const zwei = wege.find(({ a }) => (a.spiel as { text?: string }).text === '2 · 3 + 4 · 2')!
    expect(zwei.karten[0].auch).toEqual(['1', '5'])
  })
  it('Texte: keine Lücken, richtige Einzahl, Tipp vorhanden, richtige Antwort wird erkannt', () => {
    for (const { a, karten } of wege) for (const k of karten) {
      for (const t of texte(k)) {
        expect(t, `${a.id} ${k.titel}`).not.toMatch(/NaN|undefined|Infinity|null|ß|-\d|\d\.\d/)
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
    for (const { a, karten } of wege) for (const k of karten) if (k.tippZu) for (const e of k.wahl ?? ['1']) if (!eingabeStimmt(k, e)) expect(k.tippZu(e), `${a.id} ${e}`).not.toMatch(/NaN|undefined|Infinity/)
  })
})
