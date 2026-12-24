import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { eingabeStimmt, erklaerungFuer } from './erklaerungAufgabe'
import { genauGleich, wirktGleich } from './gleicheAufgabe'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText } from './grundSpiel'
import { lernzielVon, LERNZIELE_NEGATIV } from './lernziele'
import { negativAuswahl, NEGATIV_NAMEN, NEGATIV_VORLAGEN } from './negativAufgaben'
import { liesGanz, mz, nurGanz, wechsle, type NegativSpiel } from './negativSpiel'
import { api } from './index'

const alle = aufgabenPool.filter((a) => a.themaId === 'm13')
const mit = <A extends NegativSpiel['art']>(art: A) => alle.filter((a) => a.spiel?.art === art).map((a) => ({ a, s: a.spiel as Extract<NegativSpiel, { art: A }> }))
/** Alle Zahlen eines Textes, auch negative */
const zahlen = (t: string) => (t.match(/−?\d+/g) ?? []).map(liesGanz)
/** Ein Tipp nennt die Lösung nicht */
const ohneLoesung = (id: string, text: string, wert: number) => expect(zahlen(text), `${id} ${text}`).not.toContain(wert)
/** Rechnungen in Texten nachrechnen */
function falsch(t: string): string | null {
  for (const m of t.matchAll(/(\d+) ([+−⋅:]) (\d+) = (\d+)/g)) { const [a, b, c] = [m[1], m[3], m[4]].map(Number); if ((m[2] === '+' ? a + b : m[2] === '−' ? a - b : m[2] === '⋅' ? a * b : a / b) !== c) return m[0] }
  return null
}

describe('Negative Zahlen: Aufbau', () => {
  it('Level 1: 2 Lernziele mit je 2 Aufgabentypen, 400 bis 600 Aufgaben', () => {
    expect(NEGATIV_VORLAGEN).toHaveLength(4); expect(LERNZIELE_NEGATIV).toHaveLength(2)
    expect(alle.length).toBeGreaterThanOrEqual(400); expect(alle.length).toBeLessThanOrEqual(600)
    for (const v of NEGATIV_VORLAGEN) {
      expect(NEGATIV_NAMEN[v], v).toBeTruthy(); expect(lernzielVon(v)?.stufe, v).toBe(1)
      for (const s of [1, 2, 3]) expect(new Set(alle.filter((a) => a.vorlage === v && a.schwierigkeit === s).map(wirktGleich)).size, `${v} ${s}`).toBeGreaterThanOrEqual(12)
    }
  })
  it('jede Lösung wird als richtig erkannt, der Start nie', () => {
    for (const a of alle) {
      const s = a.spiel!, l = spielLoesung(s)
      expect(spielBereit(s, l), a.id).toBe(true); expect(pruefeSpiel(s, l).richtig, a.id).toBe(true)
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false); expect(pruefeSpiel(s, spielStart(s)).richtig, a.id).toBe(false)
      expect(spielText(s, l), a.id).not.toMatch(/undefined|NaN|-/)
    }
  })
  it('jede Runde hat 10 verschiedene Aufgaben, auch pro Aufgabentyp', async () => {
    for (let i = 0; i < 6; i++) { const r = await api.startRunde('1', 'mathe', 'm13', undefined, 1); expect(new Set(r!.aufgaben.map(genauGleich)).size).toBe(10); expect(new Set(r!.aufgaben.map((a) => lernzielVon(a.vorlage)?.id)).size).toBe(2) }
    for (const v of NEGATIV_VORLAGEN) { const r = await api.startRunde('1', 'mathe', 'm13', v); expect(new Set(r!.aufgaben.map(genauGleich)).size, v).toBe(10) }
  })
  it('Eingabe: jedes Minuszeichen gilt, der Knopf wechselt das Vorzeichen', () => {
    for (const t of ['−4', '-4', '–4', ' -4 ']) expect(liesGanz(t)).toBe(-4)
    expect(liesGanz('+4')).toBe(4); for (const t of ['', '−', '4-', '−−4']) expect(liesGanz(t), t).toBeNaN()
    expect(nurGanz('-1a2')).toBe('−12'); expect(nurGanz('5-')).toBe('5'); expect(wechsle('5')).toBe('−5'); expect(wechsle('−5')).toBe('5'); expect(wechsle('')).toBe('−')
  })
})

describe('Negative Zahlen, Level 1: Lösungen nachrechnen', () => {
  it('Thermometer: aus dem Text neu gerechnet, Tipps passen', () => {
    for (const { a, s } of mit('nThermometer')) {
      const z = zahlen(a.frage), soll = a.schwierigkeit === 3 ? z[0] + (a.frage.includes('kälter') ? -z[1] : z[1]) : z[0]
      expect(s.wert, a.frage).toBe(soll); expect(s.wert > s.von && s.wert < s.bis && s.start !== s.wert && s.start <= s.bis, a.id).toBe(true)
      for (const f of s.fehler) { ohneLoesung(a.id, f.text, s.wert); expect(pruefeSpiel(s, [mz(f.wert)]).rueck).toBe(f.text) }
      expect(pruefeSpiel(s, [mz(-s.wert)]).rueck, a.id).not.toBe(s.tipp)
    }
    const b = mit('nThermometer').filter(({ a }) => a.schwierigkeit === 3)
    expect(b.some(({ a, s }) => zahlen(a.frage)[0] > 0 && s.wert < 0)).toBe(true); expect(b.some(({ a, s }) => zahlen(a.frage)[0] < 0 && s.wert > 0)).toBe(true)
  })
  it('Was ist hier null: Vorzeichen und Betrag aus dem Text neu bestimmt', () => {
    const minus = /Untergeschoss|bezahlt mit der Karte|vor dem Start|verliert|unter dem Meeresspiegel/
    for (const { a, s } of mit('nZahlen')) {
      const z = zahlen(a.frage).filter((x) => x !== 0), w = s.felder.map((f) => f.wert)
      if (a.schwierigkeit === 1) expect(w, a.frage).toEqual([z[0], -z[1]])
      if (a.schwierigkeit === 2) expect(w, a.frage).toEqual([minus.test(a.frage) ? -z[0] : z[0]])
      if (a.schwierigkeit === 3) expect(w, a.frage).toEqual([z[1] - z[0]])
      s.felder.forEach((f, i) => {
        const gibt = (n: number) => pruefeSpiel(s, w.map((x, j) => mz(j === i ? n : x)))
        expect(gibt(-f.wert).rueck, a.id).toBe(f.vorzeichen); ohneLoesung(a.id, f.vorzeichen, f.wert)
        for (const x of f.fehler ?? []) { expect(gibt(x.wert).rueck, a.id).toBe(x.text); ohneLoesung(a.id, x.text, f.wert) }
      })
      expect(!!s.szene, a.id).toBe(a.schwierigkeit === 1)
    }
    for (const s of [2, 3]) for (const v of [-1, 1]) expect(mit('nZahlen').filter((x) => x.a.schwierigkeit === s && Math.sign(x.s.felder[0].wert) === v).length).toBeGreaterThanOrEqual(8)
  })
  it('Zahlen aufhängen: Jeder Haken gibt es, Tipps passen zum Fehler', () => {
    for (const { a, s } of mit('nHaengen')) {
      expect(zahlen(a.frage), a.id).toEqual(s.karten); expect(new Set([...s.karten, ...s.da]).size, a.id).toBe(s.karten.length + s.da.length)
      for (const k of [...s.karten, ...s.da]) { expect(k % s.schritt === 0 && k >= s.von && k <= s.bis, a.id).toBe(true) }
      const i = s.karten.findIndex((k) => k < 0), j = s.karten.findIndex((k, n) => k < 0 && n > i), l = s.karten.map(mz), tausch = [...l]; [tausch[i], tausch[j]] = [l[j], l[i]]
      expect(pruefeSpiel(s, l.map((x, n) => (n === i ? mz(-s.karten[i]) : x))).rueck, a.id).toMatch(/kleiner als 0/); expect(pruefeSpiel(s, tausch).rueck, a.id).toMatch(/näher bei der Null/)
    }
    const s: NegativSpiel = { art: 'nHaengen', von: -16, bis: 12, schritt: 4, da: [0, 8], karten: [-4, -12] }
    expect(pruefeSpiel(s, ['−8', '−12']).rueck).toMatch(/mehr als 1. Schau dir 0 und 8 an/); expect(pruefeSpiel({ ...s, da: [0, 4] }, ['−8', '−12']).rueck).toMatch(/zähle die Haken/)
  })
  it('Frosch: Er sitzt auf einem Strich oder genau in der Mitte', () => {
    for (const { a, s } of mit('nFrosch')) {
      if (a.schwierigkeit === 3) { const [x, y] = zahlen(a.frage); expect(s.wert - x, a.id).toBe(y - s.wert); expect(s.strich, a.id).toBe(0) }
      else { expect(s.wert % s.strich === 0 && s.wert >= s.von && s.wert <= s.bis && s.von % s.strich === 0, a.id).toBe(true); expect(s.schrift, a.id).not.toContain(s.wert); if (a.schwierigkeit === 1) expect(s.strich).toBe(1); else expect(s.strich).toBeGreaterThan(1) }
      for (const f of s.fehler) { ohneLoesung(a.id, f.text, s.wert); expect(pruefeSpiel(s, [mz(f.wert)]).rueck).toBe(f.text); if (/weiter weg/.test(f.text)) expect(Math.abs(s.wert)).toBeGreaterThan(s.schrift[1]); if (/näher bei/.test(f.text)) expect(Math.abs(s.wert)).toBeLessThan(s.schrift[1]) }
    }
  })
  it('Beispiele aus der freigegebenen Beschreibung', () => {
    const f: NegativSpiel = { art: 'nFrosch', von: -9, bis: 3, strich: 0, schrift: [-9, 3], wert: -3, fehler: [], tipp: 't' }
    expect(pruefeSpiel(f, ['-3']).richtig).toBe(true); expect(pruefeSpiel(f, ['3']).richtig).toBe(false)
  })
})

describe('Negative Zahlen: Erklärungen und Quiz', () => {
  it('jeder Weg endet mit der Aufgabe selbst, dann kommt eine andere', () => {
    for (const a of alle) {
      const k = erklaerungFuer(a)!.karten
      expect(k.length, a.id).toBeGreaterThanOrEqual(4); expect(k.length, a.id).toBeLessThanOrEqual(6)
      expect(k[k.length - 2].auftrag, a.id).toBe(a.frage); expect(k[k.length - 1].neu, a.id).toBe(true); expect(k[k.length - 1].auftrag + k[k.length - 1].richtig, a.id).not.toBe(a.frage + a.antworten[0].text)
      for (const x of k) {
        expect(eingabeStimmt(x, x.richtig), `${a.id} ${x.titel}`).toBe(true)
        if (x.wahl) { expect(x.wahl).toContain(x.richtig); expect(new Set(x.wahl).size).toBe(x.wahl.length) }
        if (x.spiel) { expect(spielText(x.spiel, spielLoesung(x.spiel)).replace(/\u00a0/g, ' '), `${a.id} ${x.titel}`).toBe(x.richtig.replace(/\u00a0/g, ' ')); expect(pruefeSpiel(x.spiel, spielLoesung(x.spiel)).richtig).toBe(true) }
        for (const t of [x.auftrag, x.tipp, x.lob]) { expect(t, a.id).not.toMatch(/ß|undefined|NaN| {2}|\d-|-\d/); expect(falsch(t), `${a.id} ${t}`).toBeNull() }
        /* Der Tipp nennt die Lösung nicht (Ausnahme: Die Zahl steht schon in der Frage oder ist der Anfang der Zählreihe) */
        if (x.art === 'zahl' && !zahlen(x.auftrag).includes(Number(x.richtig)) && Math.abs(Number(x.richtig)) > 2) ohneLoesung(`${a.id} ${x.titel}`, x.tipp, Number(x.richtig))
      }
    }
  })
  it('Quizfragen: vier verschiedene Antworten', () => {
    const l = negativAuswahl()
    expect(l.length).toBeGreaterThanOrEqual(100)
    for (const a of l) expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
  })
})
