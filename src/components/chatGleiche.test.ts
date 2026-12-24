import { describe, expect, it } from 'vitest'
import type { Kontakt } from '../api'
import { gleicheFrage, namenListe } from './chatGleiche'

const k = (kind: string, mehr: Partial<Kontakt> = {}): Kontakt => ({ klasse: 'A', kurs: '1a', kind, name: kind, zeit: '', vorschau: '', neu: true, erledigt: false, wartet: true, aufgabe_art: 'm2|1|x', ...mehr })

describe('Gleiche Fragen im Chat', () => {
  it('findet nur Wartende aus derselben Klasse mit der gleichen Aufgabe', () => {
    const mia = k('Mia')
    const alle = [mia, k('Noah'), k('Lea', { aufgabe_art: 'm2|2|x' }), k('Elia', { wartet: false }), k('Sofia', { klasse: 'B' }), k('Luca', { aufgabe_art: null })]
    expect(gleicheFrage(mia, alle).map((c) => c.kind)).toEqual(['Noah'])
  })
  it('bündelt nichts ohne offene Aufgabe', () => {
    expect(gleicheFrage(k('Mia', { aufgabe_art: null }), [k('Noah', { aufgabe_art: null })])).toEqual([])
    expect(gleicheFrage(k('Mia', { wartet: false }), [k('Noah')])).toEqual([])
    expect(gleicheFrage(undefined, [k('Noah')])).toEqual([])
  })
  it('zählt Namen lesbar auf', () => {
    expect(namenListe(['Noah'])).toBe('Noah')
    expect(namenListe(['Noah', 'Lea'])).toBe('Noah und Lea')
    expect(namenListe(['Noah', 'Lea', 'Elia'])).toBe('Noah, Lea und Elia')
    expect(namenListe(['Noah', 'Lea', 'Elia', 'Mia'])).toBe('Noah, Lea und 2 weitere')
  })
})
