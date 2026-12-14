import { describe, expect, it } from 'vitest'
import { dummyApi } from './dummy'
import { leseRechnung, rechenkette } from './grundRechenweg'
import { grundUmformen, umformung } from './grundUmformen'
import { lernzielVon } from './lernziele'
import { normiereRechnung, rechnungStimmt } from './termEingabe'
import type { GrundProduktteile } from './types'

function wert(text: string) {
  const rechnung = leseRechnung(normiereRechnung(text).replace(/\(\s*(\d+)\s*\)/g, '$1'))
  if (!rechnung) throw Error(`Keine Rechnung: ${text}`)
  return rechenkette(rechnung)?.at(-1)?.[0]
}

describe('Grundoperationen Level 5', () => {
  const vorlagen = ['grund-passendes-produkt', 'grund-fehlender-faktor', 'grund-fasse-zusammen', 'grund-umformfehler'] as const
  const pool = vorlagen.flatMap(grundUmformen)

  it('sammelt 480 unterschiedliche Aufgaben für beide Lernziele auf der Prüfseite', async () => {
    const pruefung = (await Promise.all(vorlagen.map(v => dummyApi.getAufgabenZurPruefung(v)))).flat()
    expect(pruefung).toHaveLength(480)
    expect(new Set(pruefung.map(a => a.id)).size).toBe(480)
    const sichtbar = pruefung.map(a => JSON.stringify([a.frage, a.zahl?.rechnung, a.teile?.teile.map(t => t.text)]))
    expect(new Set(sichtbar).size).toBe(480)
    for (const v of vorlagen) {
      expect(lernzielVon(v)).toMatchObject({ themaId: 'm1', stufe: 5 })
      for (const grad of [1, 2, 3]) expect(pruefung.filter(a => a.vorlage === v && a.schwierigkeit === grad)).toHaveLength(40)
    }
  })

  it('prüft alle Zuordnungen, Lücken, Anzeigen auf dem Zahlenstrahl und Umformungen', () => {
    for (const a of pool) {
      const daten = a.erklaerung.grundUmformungMitmach!
      const { a: links, b: rechts } = daten
      const soll = daten.art === 'faktoren' ? links * rechts : (links + (daten.minus ? -rechts : rechts)) * daten.faktor
      const u = umformung(daten)
      expect(links, a.id).toBeGreaterThan(0)
      expect(rechts, a.id).toBeGreaterThan(0)
      expect(wert(u.original), a.id).toBe(soll)
      expect(wert(u.neu), a.id).toBe(soll)
      if (a.strahl?.skala) {
        const { start, schritt } = a.strahl.skala
        const zahl = start + a.strahl.z * schritt
        expect(a.strahl.z).toBeGreaterThanOrEqual(0)
        expect(a.strahl.z).toBeLessThanOrEqual(a.strahl.n)
        expect(daten.art === 'faktoren' && zahl * rechts * daten.teiler).toBe(soll)
      } else if (a.zahl?.rechnung) {
        const { vor, nach } = a.zahl.rechnung
        const [l, r] = `${vor} ${a.zahl.wert} ${nach}`.split('=')
        expect(wert(l), a.id).toBe(wert(r))
      } else if (a.zahl?.term) {
        const term = a.zahl.term
        expect(wert(term.richtig), a.id).toBe(soll)
        expect(rechnungStimmt(term.richtig, term.richtig, undefined, undefined, term.produktteile)).toBe(true)
        expect(rechnungStimmt(String(soll), term.richtig, undefined, undefined, term.produktteile)).toBe(false)
      } else if (a.teile?.teile[0]?.art === 'karten') {
        const t = a.teile.teile[0]
        const paare = t.text!.split('\n').map(z => z.split('=')[0].trim())
        const auswahl = t.richtig.split(',').map(i => t.karten![+i])
        expect(auswahl.map(wert), a.id).toEqual(paare.map(wert))
        for (const z of paare) expect(t.karten!.filter(k => wert(k) === wert(z)), a.id).toHaveLength(1)
      } else if (!a.teile) {
        expect(a.antworten.filter(o => wert(o.text) === soll), a.id).toEqual([a.antworten[a.richtig]])
      }
    }
  })

  it('akzeptiert vertauschte Faktoren und verlangt die passende Form', () => {
    const d: GrundProduktteile = { a: 37, b: 63, faktor: 6, minus: false, form: 'klammer' }
    const z = (s: string) => rechnungStimmt(s, '(37 + 63) · 6', undefined, undefined, d)
    for (const s of ['6*(63+37)', '( 37 + 63 ) x 6']) expect(z(s), s).toBe(true)
    for (const s of ['600', '100*6', '(38+62)*6', '37*6+63*6', '37+63*6']) expect(z(s), s).toBe(false)
    const fehler: GrundProduktteile = { a: 50, b: 2, faktor: 25, minus: true, form: 'verteilt' }
    const f = (s: string) => rechnungStimmt(s, '50 · 25 − 2 · 25', undefined, undefined, fehler)
    for (const s of ['25x50 - 25x2', '50*25-25*2']) expect(f(s), s).toBe(true)
    for (const s of ['50*25-2', '2*25-50*25', '(50-2)*25', '50*25-50']) expect(f(s), s).toBe(false)
  })

  it('prüft beide Lernziele und mindestens vier schwere Aufgaben in der Sternrunde', async () => {
    const r = await dummyApi.startRunde('1', 'mathe', 'm1', undefined, 5)
    expect(r?.aufgaben).toHaveLength(10)
    expect(r?.aufgaben.every(a => a.stufe === 5)).toBe(true)
    expect(r?.aufgaben.filter(a => a.schwierigkeit === 3).length).toBeGreaterThanOrEqual(4)
    expect(new Set(r?.aufgaben.map(a => lernzielVon(a.vorlage)?.id))).toEqual(new Set(['grund-l5-produkte', 'grund-l5-klug-rechnen']))
    expect(r?.nurUebung).toBe(false)
  })
})
