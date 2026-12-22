import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { eingabeStimmt, erklaerungFuer } from './erklaerungAufgabe'
import { spielBereit, spielLoesung, spielStart, spielText, pruefeSpiel } from './grundSpiel'
import { lernzielVon, LERNZIELE_WINKEL } from './lernziele'
import type { Aufgabe } from './types'
import { winkelAuswahl, WINKEL_NAMEN, WINKEL_VORLAGEN } from './winkelAufgaben'
import { erfuellt, istDreieck, loesungenPunkt, type WinkelSpiel } from './winkelSpiel'
import type { WFigur } from './winkelFigur'

const alle = aufgabenPool.filter((a) => a.themaId === 'm9')
const spiel = (a: Aufgabe) => a.spiel as WinkelSpiel
const mit = <A extends WinkelSpiel['art']>(art: A) => alle.filter((a) => spiel(a).art === art).map((a) => ({ a, s: spiel(a) as Extract<WinkelSpiel, { art: A }> }))
/** Gleichungen wie «180° − 40° = 140°» nachrechnen */
function falsch(t: string): string | null {
  for (const satz of t.split(/[.;,] |(?<=[a-zα-ω]): (?=\d)| Also | und (?=\d)|, (?=[α-ω])/)) {
    const seiten = satz.replace(/[°']|cm/g, '').replace(/\.$/, '').split('=').map((x) => { const y = x.replace(/⋅/g, '*').replace(/−/g, '-').replace(/:/g, '/').trim(); return /^[\d+\-*/(). ]+$/.test(y) && /\d/.test(y) ? (Function(`return (${y})`)() as number) : null })
    for (let i = 1; i < seiten.length; i++) if (seiten[i] !== null && seiten[i - 1] !== null && Math.abs(seiten[i]! - seiten[i - 1]!) > 1e-9) return satz
  }
  return null
}

describe('Winkel und Konstruktionen: Aufbau', () => {
  it('7 Level mit je 2 Lernzielen und 4 Aufgabentypen, 400 bis 600 Aufgaben pro Level', () => {
    expect(WINKEL_VORLAGEN).toHaveLength(28)
    for (let stufe = 1; stufe <= 7; stufe++) {
      expect(LERNZIELE_WINKEL.filter((z) => z.stufe === stufe)).toHaveLength(2)
      expect(WINKEL_VORLAGEN.filter((v) => lernzielVon(v)?.stufe === stufe)).toHaveLength(4)
      expect(alle.filter((a) => a.stufe === stufe).length, `Level ${stufe}`).toBeGreaterThanOrEqual(400)
    }
    for (const v of WINKEL_VORLAGEN) {
      expect(WINKEL_NAMEN[v], v).toBeTruthy()
      for (const s of [1, 2, 3]) expect(alle.filter((a) => a.vorlage === v && a.schwierigkeit === s).length, `${v} ${s}`).toBeGreaterThanOrEqual(24)
    }
  })
  it('jede Lösung wird als richtig erkannt, der Start nie', () => {
    for (const a of alle) {
      const s = a.spiel!, l = spielLoesung(s)
      expect(spielBereit(s, l), a.id).toBe(true)
      expect(pruefeSpiel(s, l).richtig, a.id).toBe(true)
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false)
      expect(pruefeSpiel(s, spielStart(s)).richtig, a.id).toBe(false)
      expect(spielText(s, l), a.id).not.toMatch(/undefined|NaN/)
    }
  })
  it('die alten Aufgabentypen sind weg', () => {
    for (const a of alle) expect(WINKEL_VORLAGEN).toContain(a.vorlage)
  })
})

describe('Winkel: Lösungen nachrechnen', () => {
  it('Rechenwege stimmen', () => { for (const a of alle) expect(falsch(a.antworten[0].feedback), a.id).toBeNull() })
  it('gezeichnete Winkel sind so gross wie die Lösung', () => {
    for (const { a, s } of mit('wZahlen')) for (const f of s.felder) {
      const b = s.figur.boegen?.find((x) => x.t === f.name)
      if (b) expect(Math.abs(b.bis - b.von - f.wert), `${a.id} ${f.name} ${b.bis - b.von}`).toBeLessThan(4.1)
      expect(Number.isInteger(f.wert) && f.wert > 0, a.id).toBe(true)
      for (const x of f.fehler ?? []) expect(x.wert === f.wert && x.text, a.id).toBeFalsy()
    }
  })
  it('angeschriebene Winkel sind auch so gezeichnet, in Aufgaben und Erklärungen', () => {
    const pruefe = (f: WFigur | undefined, wo: string) => { for (const b of f?.boegen ?? []) for (const t of [b.t, b.d]) { const m = /^(\d+)°$/.exec(t ?? ''); if (m) expect(Math.abs(b.bis - b.von - Number(m[1])), `${wo} ${t}`).toBeLessThan(4.1) } }
    for (const a of alle) {
      const s = spiel(a)
      if ('figur' in s) pruefe(s.figur, a.id)
      for (const k of erklaerungFuer(a)!.karten) if (k.bild?.art === 'heft') pruefe(k.bild.h.winkel, `${a.id} ${k.titel}`)
    }
  })
  it('alles liegt im Bild', () => {
    const drin = (f: WFigur | undefined, wo: string) => { for (const p of [...(f?.punkte ?? []).map((x) => x.p), ...(f?.linien ?? []).filter((l) => l.s !== 'hilf').flatMap((l) => [l.a, l.b])]) { expect(p[0] > -12 && p[0] < f!.b + 12 && p[1] > -12 && p[1] < f!.h + 12, `${wo} ${p}`).toBe(true) } }
    const raus = new Set<string>()
    for (const a of alle) {
      const s = spiel(a), l = [...('figur' in s ? [s.figur] : []), ...('karten' in s ? s.karten.map((k) => k.figur) : []), ...erklaerungFuer(a)!.karten.map((k) => (k.bild?.art === 'heft' ? k.bild.h.winkel : undefined))]
      l.forEach((f) => { try { drin(f, a.id) } catch (e) { raus.add(`${a.vorlage} ${(e as Error).message.split('\n')[0]}`) } })
    }
    expect([...raus].slice(0, 20)).toEqual([])
  })
  it('Plättchen und Stäbe: Die Lösung passt, falsche Wahl wird erkannt', () => {
    for (const { a, s } of mit('wLegen')) expect((s.schon ?? 0) + s.loesung.reduce((x, i) => x + s.teile[i], 0), a.id).toBe(s.ziel)
    for (const { a, s } of mit('wStaebe')) { expect(istDreieck(s.loesung.map((i) => s.laengen[i])), a.id).toBe(true); expect(istDreieck([1, 2, 3])).toBe(false) }
  })
  it('Gitter: Die Lösung erfüllt alle Bedingungen', () => {
    for (const { a, s } of mit('wPunkt')) { expect(s.soll.every((b) => erfuellt(s, s.loesung, b)), a.id).toBe(true); expect(loesungenPunkt(s).length, a.id).toBeGreaterThan(0) }
  })
  it('Sortieren: Jeder Winkel liegt im richtigen Korb', () => {
    for (const { a, s } of mit('wSortieren').filter((x) => x.a.vorlage === 'winkel1-sortieren')) s.karten.forEach((k, i) => {
      const g = k.figur!.boegen![0].bis - k.figur!.boegen![0].von
      expect(s.koerbe[s.richtig[i]], a.id).toBe(g < 90 ? 'spitz' : g === 90 ? 'recht' : g < 180 ? 'stumpf' : g === 180 ? 'gestreckt' : 'überstumpf')
    })
  })
  it('Anzahl Dreiecke: aus den Angaben neu bestimmt', () => {
    for (const { a, s } of mit('wSortieren').filter((x) => x.a.vorlage === 'winkel7-anzahl')) s.karten.forEach((k, i) => {
      const w = (n: string) => { const m = new RegExp(`${n}\\s=\\s(\\d+)`).exec(k.text!); return m ? Number(m[1]) : null }
      const [x, y, c, al, be, ga] = ['a', 'b', 'c', 'α', 'β', 'γ'].map(w)
      let n: number
      if (al && be && ga) n = al + be + ga === 180 ? 2 : 0
      else if (x && y && c) n = istDreieck([x, y, c]) ? 1 : 0
      else if (al && be) n = al + be < 180 ? 1 : 0
      else if (y && c) n = 1
      else { const h = c! * Math.sin((al! * Math.PI) / 180); n = x! >= c! ? 1 : x! < h - 1e-9 ? 0 : Math.abs(x! - h) < 1e-9 ? 1 : 2 }
      expect(s.koerbe[s.richtig[i]], `${a.id} ${k.text}`).toMatch(n === 1 ? /genau ein/ : n ? /mehrere/ : /kein/)
    })
  })
  it('Antippen: Die richtigen Winkel haben die richtige Grösse', () => {
    for (const { a, s } of mit('wTippen').filter((x) => x.s.was === 'winkel')) {
      const g = (i: number) => s.figur.boegen![i].bis - s.figur.boegen![i].von, al = s.figur.boegen!.findIndex((b) => b.t === 'α')
      if (/gleich gross sind wie α\.|Scheitelwinkel|Stufenwinkel|Wechselwinkel/.test(a.frage)) for (const i of s.richtig[0]) expect(Math.abs(g(i) - g(al)), a.id).toBeLessThan(0.1)
      if (/180°/.test(a.frage)) for (const r of s.richtig) expect(Math.abs(g(al) + r.reduce((x, i) => x + g(i), 0) - (a.vorlage === 'winkel5-gleiche' ? g(al) + 4 * (180 - g(al)) : 180)), a.id).toBeLessThan(0.1)
    }
  })
})

describe('Winkel: Erklärungen und Fragen fürs Quiz', () => {
  it('jeder Weg endet mit der Aufgabe selbst, dann kommt eine andere', () => {
    for (const a of alle) {
      const k = erklaerungFuer(a)!.karten
      expect(JSON.stringify(erklaerungFuer(a)!.karten.slice(0, -1)), a.id).toBe(JSON.stringify(k.slice(0, -1)))
      expect(k.length, a.id).toBeGreaterThanOrEqual(3); expect(k.length, a.id).toBeLessThanOrEqual(7)
      expect(k[k.length - 2].spiel, a.id).toBe(a.spiel); expect(k[k.length - 1].neu, a.id).toBe(true); expect(k[k.length - 1].spiel, a.id).not.toBe(a.spiel)
      for (const x of k) {
        expect(eingabeStimmt(x, x.richtig), `${a.id} ${x.titel}`).toBe(true)
        if (x.wahl) { expect(x.wahl, `${a.id} ${x.titel}`).toContain(x.richtig); expect(new Set(x.wahl).size, a.id).toBe(x.wahl.length); expect(x.wahl.length, a.id).toBeGreaterThan(1) }
        for (const t of [x.auftrag, x.tipp, x.lob]) { expect(t, a.id).not.toMatch(/ß|undefined|NaN| {2}|\d{4}/); expect(falsch(t), `${a.id} ${t}`).toBeNull() }
        if (x.art === 'zahl') expect(x.tipp, `${a.id} ${x.titel}`).not.toMatch(new RegExp(`(= |ergibt )${x.richtig}\\b`))
      }
    }
  })
  it('Quizfragen: vier verschiedene Antworten, zu jedem Level genug', () => {
    const l = winkelAuswahl()
    for (const a of l) expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
    for (let s = 1; s <= 7; s++) expect(l.filter((a) => a.stufe === s).length, `Level ${s}`).toBeGreaterThanOrEqual(30)
  })
})
