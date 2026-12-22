import { describe, expect, it } from 'vitest'
import { eingabeStimmt, erklaerungFuer, hatMitmachErklaerung } from './erklaerungAufgabe'
import { GRUND5_VORLAGEN, grundStufe5, kassenWerte, textStuecke } from './grundStufe5'
import { pruefeSpiel, spielLoesung } from './grundSpiel'
import { lies, wertVon } from './grundStufe4'
import type { ErkKarte } from './erklaerungKarte'
import type { GrundSpiel5 } from './types'

const alle = GRUND5_VORLAGEN.flatMap((v) => grundStufe5(v))
const wege = alle.map((a) => ({ a, karten: erklaerungFuer(a)!.karten }))
const texte = (k: ErkKarte) => [k.titel, k.auftrag, k.tipp, k.loesung, k.lob, ...(k.wahl ?? [])].map((t) => t.replace(/\u00a0/g, ' ').replace(/(\d)'(\d{3})/g, '$1$2'))
describe('Erklärungen zu Grundoperationen, Level 5', () => {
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
      const [s, n] = [a.spiel as GrundSpiel5, neu.spiel as GrundSpiel5]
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
      const s = a.spiel as GrundSpiel5
      const weg = karten.slice(0, -1)
      const letzte = weg[weg.length - 1]
      const l = spielLoesung(s)
      if (s.art === 'ausflug' && !s.genau) { expect(weg[1].richtig, a.id).toBe(l[0]); expect(letzte.richtig, a.id).toBe(s.wahl[Number(l[1])] === 'Ja' ? 'Ja' : letzte.richtig); expect(letzte.richtig === 'Ja', a.id).toBe(Number(l[0]) <= s.kasse) }
      else if (s.art === 'ausflug') expect(letzte.richtig, a.id).toBe(l[0])
      else if (s.art === 'auswahl') {
        const preis = (n: string) => s.angebote.find((x) => x.name === n)!.preis
        const nimm = Number(/für (\d+)/.exec(weg[1].auftrag)![1])
        const summe = (w: string) => nimm + w.split(' und ').reduce((x, n) => x + preis(n), 0)
        expect(letzte.wahl!.filter((w) => summe(w) * s.kinder === s.kasse), a.id).toEqual([letzte.richtig])
      } else if (s.art === 'bauen') expect(letzte.richtig, a.id).toBe(String(wertVon(lies(s.muster))))
      else if (s.art === 'kasse') {
        const w = kassenWerte(s)
        expect(letzte.richtig, a.id).toBe(String(s.fleck ? s.posten[s.fleckBei][s.fleck] : s.bezahlt ? w.rueckgeld : w.summe))
      } else expect(letzte.richtig, a.id).toBe(l[l.length - 1])
    }
  })
  it('Rechnung bauen: Die richtige Antwort ist ein Stück der Musterlösung, am Schluss die ganze', () => {
    let n = 0
    const gleich: string[] = []
    for (const { a, karten } of wege) {
      const s = a.spiel as GrundSpiel5
      if (s.art !== 'bauen') continue
      const wahlen = karten.filter((k) => k.wahl)
      const glatt = (t: string) => t.replace(/\u00a0/g, ' ')
      expect(glatt(wahlen[2].richtig), a.id).toBe(glatt(s.muster))
      for (const k of wahlen.slice(0, 2)) expect(glatt(s.muster).replace(/[()]/g, ''), a.id).toContain(glatt(k.richtig).replace(/[()]/g, ''))
      for (const k of wahlen.slice(1)) { const [x, y] = k.wahl!.map((w) => wertVon(lies(w))); if (x === y) gleich.push(`${a.id} ${k.wahl!.join(' / ')}`) }
      n++
    }
    expect(gleich).toEqual([])
    expect(n).toBeGreaterThan(30)
  })
  it('Detektiv: Geändert wird zuerst eine unnötige Angabe, angetippt die andere', () => {
    for (const { a, karten } of wege) {
      const s = a.spiel as GrundSpiel5
      if (s.art !== 'detektiv') continue
      expect(karten[0].richtig, a.id).toBe('Nein')
      const alt = /statt (\d+)/.exec(karten[0].auftrag)![1]
      expect(textStuecke(s.text).filter((x) => s.unnoetig.includes(x.nr)).map((x) => /\d+/.exec(x.text)![0]), a.id).toContain(alt)
      if (s.unnoetig.length > 1) expect(s.unnoetig.map(String), a.id).toContain(karten[1].richtig)
    }
  })
  it('Streifen: Das Ergebnis steht nie da, bevor das Kind geantwortet hat', () => {
    for (const { a, karten } of wege) for (const k of karten) {
      if (k.bild?.art !== 'grund5' || k.art !== 'zahl' || !('streifen' in k.bild.g) || !k.bild.g.streifen) continue
      const st = k.bild.g.streifen
      const alle = [...st.stuecke.map((x) => x.t), ...(st.klammer ? [st.klammer] : [])]
      expect(alle.some((w) => w.t.includes('?')), `${a.id} ${k.titel}`).toBe(true)
      expect(alle.some((w) => w.d?.replace("'", '').includes(k.richtig)), `${a.id} ${k.titel}`).toBe(true)
      expect(st.stuecke.length, a.id).toBeLessThanOrEqual(10)
      expect(st.stuecke.reduce((x, y) => x + y.b, 0), a.id).toBeCloseTo(1, 1)
    }
  })
  it('Texte: keine Lücken, richtige Einzahl, Tipp vorhanden, richtige Antwort wird erkannt', () => {
    for (const { a, karten } of wege) for (const k of karten) {
      for (const t of texte(k)) {
        expect(t, `${a.id} ${k.titel}`).not.toMatch(/NaN|undefined|Infinity|null|ß|-\d|\d\.\d/)
        expect(t, `${a.id} ${k.titel}`).not.toMatch(/(^|[^\d·] )1 (Punkte|Reihen)\b|\b0 (Punkte|Reihen)\b|\b1 (Schachteln|Ketten|Packungen|Busse|Kisten|Gruppen|Kinder)\b|[^r]\. [a-zäöü]|\d Fr(?!\.|anken|eund)|Fr\.\./)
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
        expect((k.tipp.replace(/\u00a0/g, ' ').replace(/− \d+|passt \d+|von \d+/g, '').match(/\d+/g) ?? []).filter((z) => !(genannt as string[]).includes(z)), `${a.id} ${k.titel}: ${k.tipp}`).not.toContain(k.richtig)
      }
      if (k.art === 'wahl') for (const w of k.wahl!) if (w !== k.richtig) expect(` ${(k.tippZu?.(w) ?? k.tipp).replace(/[.,?:]/g, ' ')} `, `${a.id} ${k.titel}`).not.toContain(` ${k.richtig} `)
    }
  })
  it('Tipps zu falschen Antworten sind vollständig und nennen die gesuchte Karte nicht', () => {
    for (const { a, karten } of wege) for (const k of karten) if (k.tippZu) for (const e of k.wahl ?? ['1']) if (!eingabeStimmt(k, e)) expect(k.tippZu(e), `${a.id} ${e}`).not.toMatch(/NaN|undefined|Infinity/)
  })
})
