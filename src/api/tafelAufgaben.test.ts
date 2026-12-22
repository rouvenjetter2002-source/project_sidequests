import { expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { tafelAuswahl } from './index'
import { fuerTafel, tafelFrage } from './tafelAufgaben'
import { teileAus, trifft } from './whiteboard'

it('speichert nur sichtbare Fragen und Antwortmöglichkeiten, auch bei der Live-Übertragung', () => {
  const liste = tafelAuswahl()
  expect(new Set(liste.map(a => a.themaId)).size).toBeGreaterThanOrEqual(4)
  for (const a of liste) {
    const karte = { ...tafelFrage(a), art: 'aufgabe' as const, id: 'test', x: 25, y: 30, breite: 600 }
    const [neu] = teileAus(JSON.parse(JSON.stringify([karte])))
    if (JSON.stringify(neu?.art === 'aufgabe' && neu.antworten) !== JSON.stringify(karte.antworten)) throw Error(a.id)
    if (a.antworten.length === 1 && karte.antworten.length) throw Error(a.id)
  }
})
it('lässt beim Radieren die Aufgabe stehen und verwirft fremde Felder', () => {
  const roh = { art: 'aufgabe', id: 'x', frage: 'Wie viel ist 2 + 3?', x: 0, y: 0, breite: 600, antworten: [] }
  const [t] = teileAus([{ ...roh, richtig: 5, erklaerung: 'Antwort' }])
  expect(t).toEqual(roh)
  expect(trifft(t!, 2, 2, 18)).toBe(false)
  expect(teileAus([{ ...roh, breite: -1 }, { ...roh, antworten: [{ text: '5' }] }])).toEqual([])
})

it('zeigt die Lücke und beide Teile der Rechnung', () => {
  const a = aufgabenPool.find(a => fuerTafel(a) && a.zahl?.rechnung)!
  const r = a.zahl!.rechnung!
  expect(tafelFrage(a).frage).toContain(r.vor + '□' + r.nach)
  expect(tafelFrage(a).antworten).toEqual([])
})

it('behält das breite Bild einer Winkel-Aufgabe beim Speichern und Teilen bei', () => {
  const a = tafelAuswahl().find(a => fuerTafel(a) && a.bild?.breit)!
  const karte = { ...tafelFrage(a), art: 'aufgabe', id: 'test', x: 0, y: 0, breite: 600 }
  const [neu] = teileAus(JSON.parse(JSON.stringify([karte])))
  expect(neu?.art === 'aufgabe' && neu.bild?.breit).toBe(true)
})
