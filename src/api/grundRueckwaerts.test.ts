import { describe, expect, it } from 'vitest'
import { dummyApi } from './dummy'
import { leseRechnung, rechenkette } from './grundRechenweg'
import { gegenSchritt, grundRueckwaerts, maschinenWerte, rechneSchritt, schrittText } from './grundRueckwaerts'
import { lernzielVon } from './lernziele'
import { normiereRechnung, rechnungStimmt } from './termEingabe'

const vorlagen = ['grund-maschine-rueckwaerts', 'grund-mittlere-luecke', 'grund-rueckweg-fehler', 'grund-mehrere-wege'] as const
const pool = vorlagen.flatMap(grundRueckwaerts)

function wert(text: string) {
  const tokens = leseRechnung(normiereRechnung(text))
  if (!tokens) throw Error(`Ungültige Rechnung ${text}`)
  return rechenkette(tokens)?.at(-1)?.[0]
}

describe('Grundoperationen Level 6', () => {
  it('liefert 480 unterschiedliche Aufgaben mit 40 je Vorlage und Schwierigkeit', async () => {
    const pruefung = (await Promise.all(vorlagen.map(v => dummyApi.getAufgabenZurPruefung(v)))).flat()
    expect(pruefung).toHaveLength(480)
    expect(new Set(pruefung.map(a => a.id)).size).toBe(480)
    expect(new Set(pruefung.map(a => JSON.stringify([a.frage, a.zahl?.rechnung]))).size).toBe(480)
    for (const v of vorlagen) {
      expect(lernzielVon(v)).toMatchObject({ themaId: 'm1', stufe: 6 })
      for (const grad of [1, 2, 3]) expect(pruefung.filter(a => a.vorlage === v && a.schwierigkeit === grad)).toHaveLength(40)
    }
  })

  it('prüft alle Vorwärts- und Rückwärtsschritte und die fehlenden Zahlen', () => {
    for (const a of pool) {
      const d = a.erklaerung.grundMaschineMitmach
      if (!d) continue
      const werte = maschinenWerte(d)
      expect(werte.every(x => Number.isInteger(x) && x > 0), a.id).toBe(true)
      for (const [i, s] of d.schritte.entries()) {
        expect(rechneSchritt(werte[i + 1], gegenSchritt(s)), a.id).toBe(werte[i])
      }
      const k = a.zahl?.rechnung
      if (k && d.fehlenderSchritt) {
        const [links, rechts] = `${k.vor} ${a.zahl!.wert} ${k.nach}`.split('=')
        expect(wert(links), a.id).toBe(wert(rechts))
        expect(rechneSchritt(d.fehlenderSchritt.ausgang, d.fehlenderSchritt), a.id).toBe(d.start)
      }
      if (a.strahl?.skala) expect(a.strahl.skala.start + a.strahl.skala.schritt * a.strahl.z).toBe(d.start)
      if (a.zahl && !d.fehlenderSchritt) expect(a.zahl.wert).toBe(d.start)
      if (a.vorlage === 'grund-rueckweg-fehler') {
        const ersterRichtig = `${werte.at(-1)} ${schrittText(gegenSchritt(d.schritte.at(-1)!))}`
        expect(a.antworten[a.richtig].text, a.id).toBe(ersterRichtig)
      }
      expect(new Set(a.antworten.map(x => x.text)).size).toBe(a.antworten.length)
    }
    expect(maschinenWerte(grundRueckwaerts('grund-maschine-rueckwaerts')[40].erklaerung.grundMaschineMitmach!)).toEqual([11, 44, 51, 17])
  })

  it('hat bei allen Rechenrätseln zwei verschiedene Lösungen und passende Ablenker', () => {
    for (const a of grundRueckwaerts('grund-mehrere-wege')) {
      const d = a.erklaerung.grundWegeMitmach!
      expect(d.loesungen).toHaveLength(2)
      expect(new Set(d.loesungen).size).toBe(2)
      for (const l of d.loesungen) {
        expect(wert(l), a.id).toBe(d.ziel)
        expect(l.match(/\d+/g)?.map(Number)).toEqual(d.zahlen)
      }
      const erste = d.loesungen[0]
      const aenderung = erste.replaceAll('−', '-').replaceAll('·', '*').replaceAll(':', '/').replace('(', '( ')
      expect(rechnungStimmt(aenderung, erste), a.id).toBe(true)
      for (const l of d.ablenker) expect(wert(l), a.id).not.toBe(d.ziel)
      if (a.teile) {
        const [x, y] = a.teile.teile
        expect(new Set([x.richtig, ...x.auch!])).toEqual(new Set(d.loesungen))
        expect(new Set([y.richtig, ...y.auch!])).toEqual(new Set(d.loesungen))
        expect(y.andersAls).toBe(0)
      }
    }
  })

  it('fragt beide Lernziele und mindestens vier schwere Aufgaben in einer Sternrunde ab', async () => {
    const r = await dummyApi.startRunde('1', 'mathe', 'm1', undefined, 6)
    expect(r?.aufgaben).toHaveLength(10)
    expect(r?.aufgaben.every(a => a.stufe === 6)).toBe(true)
    expect(r?.aufgaben.filter(a => a.schwierigkeit === 3).length).toBeGreaterThanOrEqual(4)
    expect(new Set(r?.aufgaben.map(a => lernzielVon(a.vorlage)?.id))).toEqual(new Set(['grund-l6-rueckwaerts', 'grund-l6-pruefen']))
    expect(r?.nurUebung).toBe(false)
  })
})
