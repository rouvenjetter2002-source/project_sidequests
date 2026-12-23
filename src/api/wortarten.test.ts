import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { eingabeStimmt, erklaerungFuer } from './erklaerungAufgabe'
import { genauGleich } from './gleicheAufgabe'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText } from './grundSpiel'
import { lernzielVon } from './lernziele'
import { pruefeSpielS, wortSchluessel, type SpracheSpiel } from './spracheSpiel'
import { WORTARTEN_VORLAGEN } from './wortarten'

const alle = aufgabenPool.filter((a) => a.themaId === 'd1')
const spiel = (id: string) => alle.find((a) => a.id === id)!.spiel as SpracheSpiel

describe('Wortarten', () => {
  it('4 Aufgabentypen, 2 Lernziele, je 24 wirklich verschiedene Aufgaben', () => {
    expect(new Set(WORTARTEN_VORLAGEN.map((v) => lernzielVon(v)?.id)).size).toBe(2)
    for (const v of WORTARTEN_VORLAGEN) for (const s of [1, 2, 3]) expect(new Set(alle.filter((a) => a.vorlage === v && a.schwierigkeit === s).map(genauGleich)).size, `${v} ${s}`).toBe(24)
  })
  it('jede Lösung stimmt, der Start nie', () => {
    for (const a of alle) {
      expect(a.hinweise).toHaveLength(3)
      if (!a.spiel) continue
      const s = a.spiel, l = spielLoesung(s)
      expect(spielBereit(s, l) && pruefeSpiel(s, l).richtig, a.id).toBe(true)
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false)
      expect(spielText(s, l) + a.antworten[0].feedback, a.id).not.toMatch(/undefined|NaN/)
    }
  })
  it('ein Wort hat überall dieselbe Wortart und steht in einer Aufgabe nur einmal', () => {
    const art = new Map<string, number>()
    for (const a of alle) {
      const s = a.spiel as SpracheSpiel | undefined
      if (s?.art !== 'sKoerbe') continue
      expect(new Set(s.karten).size, a.id).toBe(s.karten.length)
      s.karten.forEach((k, i) => { expect(art.get(k) ?? s.richtig[i], k).toBe(s.richtig[i]); art.set(k, s.richtig[i]) })
    }
  })
  it('Rückmeldungen und Hinweise nennen die gesuchte Form nicht', () => {
    for (const a of alle) {
      const s = a.spiel as SpracheSpiel | undefined
      if (s?.art === 'sForm') for (const r of s.richtig) for (const t of [...a.hinweise, s.tipp, ...s.fehler.map((f) => f.text)]) expect(` ${t.toLowerCase().replace(/[«».,]/g, ' ')} `, a.id).not.toContain(` ${r.toLowerCase()} `)
      if (!s) for (const x of a.antworten.slice(1)) { expect(x.feedback, a.id).not.toBe(''); expect(x.feedback, a.id).not.toContain(a.antworten[0].text) }
    }
  })
  it('Eintippen: Gross/klein und Umlaute zählen, typische Fehler bekommen einen Tipp', () => {
    expect(wortSchluessel(' HÄUSER ')).toBe(wortSchluessel('haeuser'))
    const helfen = spiel('wortarten1-form-3-0')
    expect(pruefeSpielS(helfen, ['Half']).richtig).toBe(true)
    expect(pruefeSpielS(helfen, ['helfte']).rueck).toContain('«helfte» sagt man nicht')
    expect(pruefeSpielS(helfen, ['helfe']).rueck).toContain('heute')
  })
  it('jede Aufgabe hat eine lösbare Erklärung mit der Aufgabe und einer neuen am Schluss', () => {
    for (const a of alle) {
      const k = erklaerungFuer(a)!.karten
      expect(k.length, a.id).toBeGreaterThanOrEqual(4)
      expect(k.at(-1)!.neu, a.id).toBe(true)
      expect(k.at(-2)!.spiel, a.id).toBe(a.spiel)
      expect(k.at(-2)!.auftrag, a.id).toBe(a.frage)
      expect([k.at(-1)!.auftrag, k.at(-1)!.richtig, JSON.stringify(k.at(-1)!.spiel)]).not.toEqual([a.frage, a.antworten[0].text, JSON.stringify(a.spiel)])
      for (const x of k) {
        if (x.spiel) expect(pruefeSpiel(x.spiel, spielLoesung(x.spiel)).richtig, a.id).toBe(true)
        else { expect(eingabeStimmt(x, x.richtig), a.id).toBe(true); expect(x.wahl, a.id).toContain(x.richtig); expect(new Set(x.wahl).size).toBe(x.wahl!.length); expect(x.wahl!.length, `${a.id} ${x.wahl}`).toBeGreaterThan(1) }
        expect(x.auftrag + x.lob + x.tipp).not.toMatch(/undefined|NaN/)
      }
    }
  })
  it('Auswahl-Fragen sind gewöhnliche Aufgaben mit vier Antworten, genau wie bei Mathe (kein eigener Nachbau)', () => {
    for (const a of alle.filter((x) => /kuckuck|probe/.test(x.vorlage!))) { expect(a.spiel, a.id).toBeUndefined(); expect(a.mischen).toBe(true); expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4) }
  })
})
