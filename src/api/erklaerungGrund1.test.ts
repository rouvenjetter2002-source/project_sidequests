import { describe, expect, it } from 'vitest'
import { eingabeStimmt, erklaerungFuer, hatMitmachErklaerung } from './erklaerungAufgabe'
import { GRUND1_VORLAGEN, grundStufe1, pruefeSpiel, spielLoesung } from './grundStufe1'
import type { ErkKarte } from './erklaerungKarte'
import type { GrundSpiel1 } from './types'

const alle = GRUND1_VORLAGEN.flatMap((v) => grundStufe1(v))
const wege = alle.map((a) => ({ a, karten: erklaerungFuer(a)!.karten }))
const texte = (k: ErkKarte) => [k.titel, k.auftrag, k.tipp, k.loesung, k.lob, ...(k.wahl ?? [])].map((t) => t.replace(/\u00a0/g, ' '))
const spielZahlen = (s: GrundSpiel1) => ('werte' in s ? s.werte : 'karten' in s ? s.karten : 'zahlen' in s ? s.zahlen : [])

describe('Erklärungen zu Grundoperationen, Level 1', () => {
  it('jede Aufgabe hat eine Erklärung mit höchstens 5 Schritten und einer neuen Aufgabe am Schluss', () => {
    expect(alle.length).toBeGreaterThan(450)
    for (const { a, karten } of wege) {
      expect(hatMitmachErklaerung(a), a.id).toBe(true)
      expect(karten.length, a.id).toBeGreaterThanOrEqual(3)
      expect(karten.length, a.id).toBeLessThanOrEqual(6)
      expect(karten.filter((k) => k.neu).length, a.id).toBe(1)
      const neu = karten[karten.length - 1]
      expect(neu.neu, a.id).toBe(true)
      expect(JSON.stringify(neu.spiel), a.id).not.toBe(JSON.stringify(a.spiel))
      const [s, n] = [a.spiel as GrundSpiel1, neu.spiel as GrundSpiel1]
      expect([n.art, 'form' in n ? n.form : ''], a.id).toEqual([s.art, 'form' in s ? s.form : ''])
      expect(pruefeSpiel(n, spielLoesung(n)).richtig, a.id).toBe(true)
    }
  })
  it('alle Rechnungen in den Texten stimmen', () => {
    let n = 0
    for (const { a, karten } of wege) for (const k of karten) for (const t of [...texte(k)]) {
      for (const m of t.matchAll(/(\d+(?: [·:+−] \d+)+) = (\d+)/g)) {
        const wert = new Function(`return ${m[1].replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-')}`)() as number
        expect(wert, `${a.id}: ${t}`).toBe(Number(m[2]))
        n++
      }
    }
    expect(n).toBeGreaterThan(2000)
  })
  it('der Weg endet bei der Antwort der Aufgabe', () => {
    for (const { a, karten } of wege) {
      const s = a.spiel as GrundSpiel1
      const weg = karten.slice(0, -1)
      const ende = weg[weg.length - 1]
      const richtig = weg.map((k) => k.richtig)
      if (s.art === 'mauer' || s.art === 'gitter') {
        /* Jede fehlende Zahl kommt im Weg vor */
        s.werte.forEach((w, i) => { if (!s.gegeben[i]) expect(weg.some((k) => k.richtig === String(w) || k.spiel || k.lob.includes(String(w))), `${a.id} ${w}`).toBe(true) })
      } else if (s.art === 'ziel') expect(ende.richtig, a.id).toBe(String(s.ziel))
      else if (s.art === 'zeichen') expect(ende.richtig, a.id).toBe(spielLoesung(s).join('|'))
      else if (s.form === 'reihen') expect(ende.richtig, a.id).toBe(String(s.reihen * s.punkte))
      else if (s.form === 'anzahl') expect(ende.richtig, a.id).toBe(String(s.gesamt / s.reihen))
      else if (s.form === 'mehr') expect(ende.richtig, a.id).toBe(String(s.gesamt))
      else { const l = spielLoesung(s); expect(richtig[0], a.id).toBe(l[1]); expect(ende.richtig, a.id).toBe(l[3]) }
    }
  })
  it('Texte: keine Lücken, richtige Einzahl, Tipp vorhanden, richtige Antwort wird erkannt', () => {
    for (const { a, karten } of wege) for (const k of karten) {
      for (const t of texte(k)) {
        expect(t, `${a.id} ${k.titel}`).not.toMatch(/NaN|undefined|Infinity|null|ß/)
        expect(t, `${a.id} ${k.titel}`).not.toMatch(/(^|[^\d·] )1 (Punkte|Reihen)\b|\b0 (Punkte|Reihen)\b|\. [a-zäöü]/)
      }
      if (k.art === 'spiel') { if (!k.neu) expect(spielZahlen(k.spiel as GrundSpiel1), a.id).toEqual(spielZahlen(a.spiel as GrundSpiel1)); continue }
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
      if (k.art === 'wahl') for (const w of k.wahl!) if (w !== k.richtig) expect(k.tippZu?.(w) ?? k.tipp, `${a.id} ${k.titel}`).not.toContain(k.richtig)
    }
  })
  it('Tipps zu falsch angetippten Teilen gibt es für jede Auswahl', () => {
    for (const { a, karten } of wege) for (const k of karten) {
      if (k.art !== 'mehr') continue
      for (const e of ['2', '0,1', '1,2', '2,3', '2,3,7']) if (e !== k.richtig) {
        const t = k.tippZu?.(e) ?? k.tipp
        expect(t.length, `${a.id} ${e}`).toBeGreaterThan(10)
        expect(t, `${a.id} ${e}`).not.toMatch(/NaN|undefined/)
      }
    }
  })
  it('die Punkte bleiben im Feld und liegen nie übereinander', () => {
    for (const { a, karten } of wege) for (const k of karten) {
      if (k.bild?.art !== 'grund' || k.bild.g.art !== 'punkte') continue
      const { vor, nach, spalten, reihen } = k.bild.g
      expect(nach.length, a.id).toBeGreaterThanOrEqual(vor.length)
      for (const l of [vor, nach]) {
        expect(new Set(l.map(([x, y]) => `${x},${y}`)).size, `${a.id} ${k.titel}`).toBe(l.length)
        for (const [x, y] of l) expect(x < spalten && y < reihen, `${a.id} ${k.titel} ${x},${y}`).toBe(true)
      }
    }
  })
})
