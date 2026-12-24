import { expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { grundAuswahl } from './grundSpiel'
import { tafelAuswahl } from './index'
import type { Aufgabe } from './types'
import { fuerTafel, tafelAufgabeAus, tafelFrage, tafelFrageGesehen } from './tafelAufgaben'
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

it('bringt jede gelöste Aufgabe aufs Whiteboard, auch zum Ziehen und Ausfüllen, ohne Hinweise und Rückmeldungen', () => {
  const eine = [...new Map([...grundAuswahl(), ...aufgabenPool].map(a => [a.vorlage ?? a.themaId, a])).values()]
  expect(eine.some(a => !fuerTafel(a))).toBe(true)
  for (const a of eine) {
    const [neu] = teileAus(JSON.parse(JSON.stringify([{ ...tafelFrageGesehen(a), art: 'aufgabe', id: 'test', x: 0, y: 0, breite: 600 }])))
    if (neu?.art !== 'aufgabe') throw Error(a.id)
    expect(!!neu.echt).toBe(!fuerTafel(a))
    if (!neu.echt) continue
    expect(neu.echt.hinweise).toEqual([])
    expect(neu.echt.antworten.every(x => !x.feedback)).toBe(true)
  }
})

it('behält bei gelösten Aufgaben die Reihenfolge der Antworten', () => {
  const a = aufgabenPool.find(a => fuerTafel(a) && a.mischen && a.antworten.length > 3)!
  expect(tafelFrageGesehen(a).antworten.map(x => x.text)).toEqual(a.antworten.map(x => x.text))
})

it('verrät bei Fragen der Lernkontrolle die Lösung nicht', () => {
  const kontrolle = { id: 'a', lernziel: 'x', text: 'Wie viele Hölzchen hat Figur 6?', zahl: 19, weg: '3 ⋅ 6 + 1 = 19', folge: { form: 'quadrat', n: 6, zeige: [1, 2] } }
  const a = { frage: kontrolle.text, vorlage: 'lz:x', kontrolle } as unknown as Aufgabe
  expect(JSON.stringify(tafelFrageGesehen(a))).not.toContain('19')
})

it('behält die Aufgabe aus dem Chat und wirft Unsinn weg', () => {
  const roh = { frage: 'Wie viele?', antworten: [], x: 40, y: 80, breite: 860 }
  expect(tafelAufgabeAus({ ...roh, chat: { datei: 'a/b/c/d.png' } }, '1')?.chat).toEqual({ datei: 'a/b/c/d.png' })
  const ansicht = { aufgabe: { frage: 'Wie viele?' }, stand: {} }
  expect(tafelAufgabeAus({ ...roh, chat: { ansicht } }, '1')?.chat).toEqual({ ansicht })
  expect(tafelAufgabeAus({ ...roh, chat: { ansicht: { aufgabe: 3 } } }, '1')?.chat).toBeUndefined()
})
