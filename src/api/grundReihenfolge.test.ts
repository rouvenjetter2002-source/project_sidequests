import { describe, expect, it } from 'vitest'
import { dummyApi } from './dummy'
import { grundFehlerImRechenweg, grundRechenluecke, grundRechneZuerst, grundSetzeKlammern } from './grundReihenfolge'
import { leseRechnung, moeglicheSchritte, rechenkette, rechenText, rechenzeichen, type Rechenstein, type Rechenzeichen } from './grundRechenweg'
import { lernzielVon } from './lernziele'
import { rechnungStimmt } from './termEingabe'

function vergleichswert(steine: Rechenstein[]) {
  const zahlen: number[] = []
  const zeichen: (Rechenzeichen | '(')[] = []
  const rang = { '(': 0, '+': 1, '−': 1, '·': 2, ':': 2 }
  function rechne() {
    const op = zeichen.pop()
    const b = zahlen.pop()!
    const a = zahlen.pop()!
    zahlen.push(op === '+' ? a + b : op === '−' ? a - b : op === '·' ? a * b : a / b)
  }
  for (const s of steine) {
    if (typeof s === 'number') zahlen.push(s)
    else if (s === '(') zeichen.push(s)
    else if (s === ')') {
      while (zeichen.at(-1) !== '(') rechne()
      zeichen.pop()
    } else {
      while (zeichen.length && rang[zeichen.at(-1)!] >= rang[s]) rechne()
      zeichen.push(s)
    }
  }
  while (zeichen.length) rechne()
  return zahlen[0]
}

describe('Grundoperationen Level 4', () => {
  const vorlagen = ['grund-rechne-zuerst', 'grund-rechenluecke', 'grund-setze-klammern', 'grund-fehler-im-rechenweg']
  const pool = [...grundRechneZuerst(), ...grundRechenluecke(), ...grundSetzeKlammern(), ...grundFehlerImRechenweg()]

  it('liefert pro Vorlage 120 Aufgaben mit je 40 in jeder Schwierigkeit', async () => {
    const pruefung = (await Promise.all(vorlagen.map(v => dummyApi.getAufgabenZurPruefung(v)))).flat()
    expect(pruefung).toHaveLength(480)
    expect(new Set(pruefung.map(a => a.id)).size).toBe(480)
    expect(new Set(pruefung.map(a => a.frage)).size).toBe(480)
    for (const v of vorlagen) {
      expect(lernzielVon(v)).toMatchObject({ themaId: 'm1', stufe: 4 })
      for (const grad of [1, 2, 3]) expect(pruefung.filter(a => a.vorlage === v && a.schwierigkeit === grad)).toHaveLength(40)
    }
  })

  it('liefert korrekte Rechenketten und ganze, nicht negative Werte zum Eingeben', () => {
    for (const a of pool) {
      const steine = a.erklaerung.grundReihenfolgeMitmach!.steine
      const kette = rechenkette(steine)!
      const ergebnis = vergleichswert(steine)
      expect(kette.at(-1)).toEqual([ergebnis])
      for (const zeile of kette) {
        expect(vergleichswert(zeile), a.id).toBe(ergebnis)
        expect(zeile.every(x => typeof x !== 'number' || Number.isInteger(x) && x >= 0), a.id).toBe(true)
      }
      if (a.strahl?.skala) expect(a.strahl.skala.start + a.strahl.z * a.strahl.skala.schritt, a.id).toBe(ergebnis)
      if (a.vorlage === 'grund-rechenluecke' && a.zahl) {
        const zeile = a.schwierigkeit === 1 ? steine : kette[1]
        expect(a.zahl.wert, a.id).toBe(a.schwierigkeit === 3 ? ergebnis : moeglicheSchritte(zeile)![0].wert)
      }
      expect(new Set(a.antworten.map(o => o.text)).size).toBe(a.antworten.length)
      for (const t of a.teile?.teile ?? []) {
        if (!t.antworten) continue
        expect(new Set(t.antworten).size, a.id).toBe(t.antworten.length)
        expect(t.antworten[Number(t.richtig)]).toBeDefined()
      }
    }
  })

  it('lässt voneinander unabhängige Schritte zu und hält die Reihenfolge in einer Kette ein', () => {
    expect(moeglicheSchritte([30, '−', 12, ':', 3, '+', 2, '·', 5])?.map(s => s.text)).toEqual(['12 : 3', '2 · 5'])
    expect(moeglicheSchritte([24, ':', 6, '·', 2])?.map(s => s.text)).toEqual(['24 : 6'])
    expect(moeglicheSchritte([20, '−', 8, '+', 4])?.map(s => s.text)).toEqual(['20 − 8'])
    expect(moeglicheSchritte(['(', 6, '+', 2, ')', '·', '(', 4, '−', 1, ')'])?.map(s => s.text)).toEqual(['6 + 2', '4 − 1'])
    expect(moeglicheSchritte([30, '−', '(', '(', 6, '+', 2, ')', '·', 3, ')'])?.map(s => s.text)).toEqual(['6 + 2'])
  })

  it('akzeptiert passende Klammern bei unveränderten Zahlen und Zeichen', () => {
    expect(rechnungStimmt('(26-8)/2', '(26 − 8) : 2', undefined, { basis: '26 − 8 : 2', ziel: 9 })).toBe(true)
    for (const s of ['26-8/2', '(2 6-8)/2', '(25-7)/2', '((26-8))/2', '(26-8/2)', '(26-8)/0', '26-(8/2']) {
      expect(rechnungStimmt(s, '(26 − 8) : 2', undefined, { basis: '26 − 8 : 2', ziel: 9 }), s).toBe(false)
    }
    for (const a of grundSetzeKlammern()) {
      const steine = a.erklaerung.grundReihenfolgeMitmach!.steine
      const basis = rechenText(steine.filter(z => typeof z === 'number' || rechenzeichen(z)))
      const ziel = vergleichswert(steine)
      if (a.zahl?.term) expect(rechnungStimmt(a.zahl.term.richtig, a.zahl.term.richtig, undefined, { basis, ziel }), a.id).toBe(true)
      else {
        expect(a.antworten).toHaveLength(4)
        const passend = a.antworten.filter(o => rechnungStimmt(o.text, o.text, undefined, { basis, ziel }))
        expect(passend, a.id).toEqual([a.antworten[a.richtig]])
      }
    }
  })

  it('markiert in jedem Fehlerbeispiel die erste falsche Zeile und bietet eine gültige Korrektur', () => {
    for (const a of grundFehlerImRechenweg()) {
      const marke = a.teile?.teile[0]
      const zeilen = marke?.antworten ?? a.antworten.map(o => o.text)
      const fehler = marke ? Number(marke.richtig) : a.richtig
      const original = a.erklaerung.grundReihenfolgeMitmach!.steine
      const soll = vergleichswert(original)
      const auslesen = (s: string) => leseRechnung(s.slice(s.indexOf(' · ') + 3).replaceAll(' ', ''))!
      for (const z of zeilen.slice(0, fehler)) expect(vergleichswert(auslesen(z)), a.id).toBe(soll)
      const bad = auslesen(zeilen[fehler]!)
      const richtig = rechenkette(original)![fehler + 1]
      expect(rechenText(bad), a.id).not.toBe(rechenText(richtig))
      const teil = a.teile?.teile[1]
      if (teil) {
        expect(teil.art === 'wahl' ? teil.antworten![Number(teil.richtig)] : teil.richtig).toBe(rechenText(richtig))
      }
    }
  })

  it('fragt in der Sternrunde beide Lernziele und mindestens vier schwere Aufgaben ab', async () => {
    const r = await dummyApi.startRunde('1', 'mathe', 'm1', undefined, 4)
    expect(r?.aufgaben).toHaveLength(10)
    expect(r?.aufgaben.filter(a => a.schwierigkeit === 3).length).toBeGreaterThanOrEqual(4)
    expect(r?.aufgaben.every(a => a.stufe === 4)).toBe(true)
    expect(new Set(r?.aufgaben.map(a => lernzielVon(a.vorlage)?.id))).toEqual(new Set(['grund-l4-klammern', 'grund-l4-reihenfolge']))
    expect(r?.nurUebung).toBe(false)
  })
})
