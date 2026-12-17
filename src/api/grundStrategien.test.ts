import { describe, expect, it } from 'vitest'
import { dummyApi } from './dummy'
import { leseRechnung, rechenkette } from './grundRechenweg'
import { grundStrategien, grundStrategieVorlagen, type GrundStrategieSchritt } from './grundStrategien'
import { lernzielVon } from './lernziele'
import { rechnungStimmt } from './termEingabe'
import type { Aufgabe } from './types'

function wert(text: string): number {
  const tokens = leseRechnung(text.replaceAll(' ', ''))
  const ergebnis = tokens && rechenkette(tokens)?.at(-1)?.[0]
  if (typeof ergebnis !== 'number') throw Error(`Ungültige Rechnung: ${text}`)
  return ergebnis
}

function schritte(a: Aufgabe): GrundStrategieSchritt[] {
  return a.erklaerung.grundStrategieMitmach!
}

function eingabe(s: GrundStrategieSchritt): number {
  if (s.aktion.art !== 'zahl') throw Error('Zahleingabe erwartet')
  return s.aktion.wert
}

describe('Grundoperationen Level 7', () => {
  it('liefert 480 verschiedene Aufgaben mit je 40 pro Vorlage und Schwierigkeit', async () => {
    const pool = (await Promise.all(grundStrategieVorlagen.map(v => dummyApi.getAufgabenZurPruefung(v)))).flat()
    expect(pool).toHaveLength(480)
    expect(new Set(pool.map(a => a.id)).size).toBe(480)
    expect(new Set(pool.map(a => JSON.stringify([a.frage, a.zahl?.rechnung, a.teile?.teile.map(t => t.frage), a.antworten.map(x => x.text)]))).size).toBe(480)
    for (const v of grundStrategieVorlagen) {
      expect(lernzielVon(v)).toMatchObject({ themaId: 'm1', stufe: 7 })
      for (const grad of [1, 2, 3]) {
        const gruppe = pool.filter(a => a.vorlage === v && a.schwierigkeit === grad)
        expect(gruppe).toHaveLength(40)
        expect(gruppe.every(a => schritte(a).some(s => s.aktion.art === 'zahl'))).toBe(true)
        if (grad === 3) expect(gruppe.every(a => a.teile?.teile.some(t => t.art === 'zahl' || t.art === 'rechnung'))).toBe(true)
      }
    }
  })

  it('prüft alle gemeinsamen Faktoren, Lücken, Ergebnisse und falschen Kurzrechnungen', () => {
    for (const a of grundStrategien('grund-vereinfachen')) {
      const [anfang, zwischen, ende] = schritte(a)
      if (anfang.aktion.art !== 'faktoren') throw Error('Faktorwahl erwartet')
      const gemeinsamer = anfang.aktion.produkte.map(p => p.faktoren[p.richtig])
      expect(gemeinsamer[0], a.id).toBe(gemeinsamer[1])
      expect(anfang.aktion.produkte.every(p => new Set(p.faktoren).size === 2), a.id).toBe(true)
      const zweiprodukte = wert(anfang.rechnungen[0])
      const aufgeloest = Number(gemeinsamer[0]) * eingabe(zwischen)
      expect(aufgeloest, a.id).toBe(zweiprodukte)
      const feedback = a.antworten[0].feedback
      const terme = feedback.replace(/\.$/, '').split(' = ')
      const original = wert(terme[0])
      expect(eingabe(ende), a.id).toBe(original)
      for (const term of terme) expect(wert(term), a.id).toBe(original)
      if (a.antworten.length > 1) {
        expect(a.antworten.filter(x => wert(x.text) === original), a.id).toEqual([a.antworten[0]])
      }
      if (a.zahl?.rechnung) expect(a.zahl.wert, a.id).toBe(eingabe(zwischen))
      else if (a.zahl) expect(a.zahl.wert, a.id).toBe(original)
      if (a.teile) expect(a.teile.teile.map(t => Number(t.richtig)), a.id).toEqual([eingabe(zwischen), original])
    }
  })

  it('vergleicht bei allen Produkten beide Werte und ihre Differenz', () => {
    for (const a of grundStrategien('grund-produktvergleich')) {
      const [mitte, abzug, unterschied] = schritte(a)
      const groessterFaktor = a.schwierigkeit === 1 ? 18 : a.schwierigkeit === 2 ? 23 : 29
      const faktoren = mitte.rechnungen.flatMap(r => r.slice(3).split(' · ').map(Number))
      expect(Math.max(...faktoren), a.id).toBeLessThanOrEqual(groessterFaktor)
      const [x, y] = mitte.rechnungen.map(s => wert(s.slice(3)))
      expect(eingabe(abzug), a.id).toBe(eingabe(mitte) ** 2 - x)
      expect(eingabe(unterschied), a.id).toBe(Math.abs(x - y))
      if (a.antworten.length > 1) expect(a.antworten[0].text, a.id).toBe(x > y ? 'Produkt A' : 'Produkt B')
      if (a.zahl) expect(a.zahl.wert, a.id).toBe(Math.abs(x - y))
      if (a.teile) expect(a.teile.teile.map(t => Number(t.richtig)), a.id).toEqual([eingabe(mitte) ** 2 - x, Math.abs(x - y)])
    }
  })

  it('unterscheidet untere und obere Grenze, Gleichheit und einen Vorschlag dazwischen', () => {
    const gesehen = new Set<string>()
    for (const a of grundStrategien('grund-abschaetzen')) {
      const [unten, oben, urteil] = schritte(a)
      const [produkt, vorschlag] = unten.rechnungen[0].slice('Vorschlag: '.length).split(' = ')
      const [links, , rechts] = unten.rechnungen[1].split(' < ').map(wert)
      const n = Number(vorschlag)
      expect(links, a.id).toBe(eingabe(unten))
      expect(rechts, a.id).toBe(eingabe(oben))
      expect(links, a.id).toBeLessThan(wert(produkt))
      expect(rechts, a.id).toBeGreaterThan(wert(produkt))
      const erwartung = n <= links ? 0 : n >= rechts ? 1 : 2
      if (urteil.aktion.art !== 'wahl') throw Error('Urteil erwartet')
      expect(urteil.aktion.richtig, a.id).toBe(erwartung)
      expect(a.antworten[0].text, a.id).toBe(urteil.aktion.optionen[erwartung])
      if (a.teile) expect(a.teile.teile.at(-1)?.richtig, a.id).toBe(String(erwartung))
      gesehen.add(n === rechts ? 'gleich' : String(erwartung))
    }
    expect(gesehen).toEqual(new Set(['0', '1', '2', 'gleich']))
  })

  it('akzeptiert bei schweren Gegenbeispielen alle ganzen Lösungen und keine andere Division', () => {
    for (const a of grundStrategien('grund-gegenbeispiel')) {
      const [vorher, nachher] = schritte(a)
      const [start, teiler] = vorher.rechnungen[0].split(' : ').map(Number)
      const quotient = start / teiler
      const beispiel = a.antworten[0].text
      const [, neuerTeiler] = beispiel.split(' : ').map(Number)
      function istGegenbeispiel(div: string) {
        const [x, d] = div.split(' : ').map(Number)
        return x > start && d > teiler && Number.isInteger(x / d) && x / d < quotient
      }
      expect(istGegenbeispiel(beispiel), a.id).toBe(true)
      expect(eingabe(vorher), a.id).toBe(quotient)
      expect(eingabe(nachher), a.id).toBe(wert(beispiel))
      expect(a.antworten.filter(r => istGegenbeispiel(r.text)), a.id).toEqual([a.antworten[0]])
      if (a.schwierigkeit === 3) {
        const t = a.teile!.teile[0]
        const erlaubt = [t.richtig, ...t.auch!]
        expect(erlaubt.length, a.id).toBeGreaterThan(1)
        for (let x = 1; x <= (quotient + 1) * neuerTeiler; x++) {
          const div = `${x} : ${neuerTeiler}`
          expect(erlaubt.some(z => rechnungStimmt(`${x}/${neuerTeiler}`, z)), a.id).toBe(istGegenbeispiel(div))
        }
        expect(erlaubt.some(z => rechnungStimmt(`${neuerTeiler * (quotient - 1) - 1}/${neuerTeiler - 1}`, z)), a.id).toBe(false)
      }
    }
  })

  it('prüft in der Sternrunde beide Lernziele und mindestens vier schwere Aufgaben', async () => {
    for (let i = 0; i < 6; i++) await dummyApi.aufgabeBeantwortet('1', grundStrategien('grund-vereinfachen')[0].id, 0, false)
    const runde = await dummyApi.startRunde('1', 'mathe', 'm1', undefined, 7)
    expect(runde?.sicherheit).toBe('unsicher')
    expect(runde?.aufgaben).toHaveLength(10)
    expect(runde?.aufgaben.every(a => a.stufe === 7)).toBe(true)
    expect(runde?.aufgaben.filter(a => a.schwierigkeit === 3).length).toBeGreaterThanOrEqual(4)
    expect(new Set(runde?.aufgaben.map(a => lernzielVon(a.vorlage)?.id))).toEqual(new Set(['grund-l7-vereinfachen', 'grund-l7-begruenden']))
    expect(runde?.nurUebung).toBe(false)
  })
})
