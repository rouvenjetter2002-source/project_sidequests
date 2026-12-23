import { describe, it, expect } from 'vitest'
import type { GrundProduktteile, GrundZerlegung } from './types'
import { termStimmt, normiereTerm, bereinigeTermFeld, rechnungStimmt } from './termEingabe'

describe('Term eintippen', () => {
  it('Leerzeichen, grosses N und der Strich zählen als richtig', () => {
    expect(termStimmt('6n+4', '6n+4')).toBe(true)
    expect(termStimmt('6 n + 4', '6n+4')).toBe(true)
    expect(termStimmt('6N+4', '6n+4')).toBe(true)
    expect(termStimmt('7n-3', '7n−3')).toBe(true)
    expect(termStimmt('7n–3', '7n−3')).toBe(true)
  })
  it('andere Terme zählen nicht', () => {
    expect(termStimmt('4n+6', '6n+4')).toBe(false)
    expect(termStimmt('10n', '6n+4')).toBe(false)
    expect(termStimmt('6n−4', '6n+4')).toBe(false)
    expect(termStimmt('', '6n+4')).toBe(false)
  })
  it('ein Malzeichen wird weggelassen (Terme mit Buchstaben stehen ohne Malzeichen)', () => {
    expect(normiereTerm('6*n+4')).toBe('6n+4')
  })
  it('das Feld nimmt nur Ziffern, Buchstaben, + und − an', () => {
    expect(bereinigeTermFeld('6a+4!?ä')).toBe('6a+4')
    expect(bereinigeTermFeld('123456789012345')).toHaveLength(14)
  })
})

describe('Term eintippen mit anderen Buchstaben', () => {
  it('der Buchstabe muss stimmen, die Schreibweise nicht', () => {
    expect(termStimmt('2a+3', '2a+3')).toBe(true)
    expect(termStimmt('3+2a', '2a+3')).toBe(true)
    expect(termStimmt('2x+3', '2a+3')).toBe(false)
    expect(termStimmt('2n+3', '2a+3')).toBe(false)
  })
})

describe('Term eintippen mit negativem Buchstaben-Anteil', () => {
  it('8−n und −n+8 sind gleich, 8+n nicht', () => {
    expect(termStimmt('8-n', '8−n')).toBe(true)
    expect(termStimmt('−n+8', '8−n')).toBe(true)
    expect(termStimmt('8+n', '8−n')).toBe(false)
    expect(termStimmt('n−8', '8−n')).toBe(false)
    expect(termStimmt('10−2n', '10−2n')).toBe(true)
    expect(termStimmt('3+2n', '2n+3')).toBe(true)
  })
})

describe('Term eintippen mit Quadrat (n²)', () => {
  it('n², n^2 und nn zählen gleich, die Reihenfolge der Teile spielt keine Rolle', () => {
    expect(termStimmt('n²+2n+1', 'n²+2n+1')).toBe(true)
    expect(termStimmt('n^2+2n+1', 'n²+2n+1')).toBe(true)
    expect(termStimmt('nn+2n+1', 'n²+2n+1')).toBe(true)
    expect(termStimmt('1+2n+n²', 'n²+2n+1')).toBe(true)
    expect(termStimmt('2n+1+1n²', 'n²+2n+1')).toBe(true)
    expect(termStimmt('3n² − 4', '3n²−4')).toBe(true)
    expect(termStimmt('3nn-4', '3n²−4')).toBe(true)
  })
  it('falsche Quadrat-Terme zählen nicht', () => {
    expect(termStimmt('n²+2n+2', 'n²+2n+1')).toBe(false)
    expect(termStimmt('2n²+2n+1', 'n²+2n+1')).toBe(false)
    expect(termStimmt('n+2n+1', 'n²+2n+1')).toBe(false)
    expect(termStimmt('a²+2a+1', 'n²+2n+1')).toBe(false)
    expect(termStimmt('n²', 'n²+1')).toBe(false)
    expect(termStimmt('n·n', 'n²')).toBe(true)
    expect(termStimmt('(n+1)²', 'n²+2n+1')).toBe(false)
  })
  it('das Feld lässt ² und ^ zu', () => {
    expect(bereinigeTermFeld('n²+2n^2!')).toBe('n²+2n^2')
  })
  it('der Buchstabe muss auch beim Quadrat stimmen', () => {
    expect(termStimmt('a²+3', 'a²+3')).toBe(true)
    expect(termStimmt('x²+3', 'a²+3')).toBe(false)
    expect(termStimmt('aa+3', 'a²+3')).toBe(true)
  })
})

import { termWert } from './termWert'
describe('Term rechnen mit Quadrat (nur für Tests)', () => {
  it('n² wird richtig berechnet', () => {
    expect(termWert('n²+2n+1', 4)).toBe(25)
    expect(termWert('3n²−4', 3)).toBe(23)
    expect(termWert('2(n+1)²', 2)).toBe(18)
  })
})

describe('Term eintippen als Produkt mit Klammer', () => {
  it('k(an+b) wird in allen üblichen Schreibweisen angenommen', () => {
    expect(termStimmt('4(2n+3)', '4(2n+3)')).toBe(true)
    expect(termStimmt('4 * (2n + 3)', '4(2n+3)')).toBe(true)
    expect(termStimmt('4·(3+2n)', '4(2n+3)')).toBe(true)
    expect(termStimmt('(2n+3)4', '4(2n+3)')).toBe(true)
    expect(termStimmt('5(3n-2)', '5(3n−2)')).toBe(true)
  })
  it('ausmultipliziert, falsche Zahl oder falscher Buchstabe zählen nicht', () => {
    expect(termStimmt('8n+12', '4(2n+3)')).toBe(false)
    expect(termStimmt('2(4n+6)', '4(2n+3)')).toBe(false)
    expect(termStimmt('4(2n+6)', '4(2n+3)')).toBe(false)
    expect(termStimmt('4(2a+3)', '4(2n+3)')).toBe(false)
    expect(termStimmt('4(2n+3', '4(2n+3)')).toBe(false)
    expect(termStimmt('', '4(2n+3)')).toBe(false)
  })
  it('ein ausmultiplizierter Fehler-Term wird erkannt', () => {
    expect(termStimmt('12n+8', '12n+8')).toBe(true)
    expect(termStimmt('8+12n', '12n+8')).toBe(true)
  })
})

it('akzeptiert Tastaturzeichen und Tauschaufgaben nur bei Plus und Mal', () => {
  for (const s of ['6*8', '8 x 6', '6 × 8', '6⋅8']) expect(rechnungStimmt(s, '6 · 8')).toBe(true)
  for (const s of ['68', '48', '6+8', '6 8', '6*8*1']) expect(rechnungStimmt(s, '6 · 8')).toBe(false)
  expect(rechnungStimmt('9+12', '12 + 9')).toBe(true)
  expect(rechnungStimmt('21-9', '21 − 9')).toBe(true)
  expect(rechnungStimmt('9-21', '21 − 9')).toBe(false)
  expect(rechnungStimmt('48/6', '48 : 6')).toBe(true)
  expect(rechnungStimmt('6÷48', '48 : 6')).toBe(false)
})

it('akzeptiert gültige andere Zerlegungen und prüft die zwei Teilrechnungen', () => {
  const geteilt: GrundZerlegung = { art: 'geteilt', zahl: 156, ersterTeil: 120, faktor: 12 }
  const teilen = (s: string) => rechnungStimmt(s, '120 : 12 + 36 : 12', geteilt)
  for (const s of ['96/12+60/12', '36÷12 + 120÷12', '144 : 12 + 12 : 12']) expect(teilen(s)).toBe(true)
  for (const s of ['13', '156:12', '121:12+35:12', '156:12+0:12', '96:12+60:6', '96:12-60:12']) expect(teilen(s)).toBe(false)
  const mal: GrundZerlegung = { art: 'mal', zahl: 38, ersterTeil: 30, faktor: 7 }
  const malRechnen = (s: string) => rechnungStimmt(s, '30 · 7 + 8 · 7', mal)
  for (const s of ['8*7 + 7*30', '30x7+7×8']) expect(malRechnen(s)).toBe(true)
  for (const s of ['266', '20*7+18*7', '30*7+8', '30*8+8*7']) expect(malRechnen(s)).toBe(false)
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
