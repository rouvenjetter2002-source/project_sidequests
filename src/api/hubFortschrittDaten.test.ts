import { describe, expect, it } from 'vitest'
import { kurseZusammenstellen, type KursMitThemen } from './hubFortschrittDaten'

const eigene: KursMitThemen[] = [
  { id: 'k-pu', name: 'PU', grundkurs: null, themen: [{ id: 't-pu', name: 'Projekt' }] },
  { id: 'k-musik', name: 'Musik', grundkurs: null, themen: [] },
  { id: 'k-aus', name: 'Ausgeschaltet', grundkurs: null, themen: [{ id: 't-aus', name: 'X' }] },
  { id: 'k-begleit', name: 'Mathe', grundkurs: 'mathe', themen: [{ id: 't-eigen', name: 'Mein Thema' }] },
]
const feste = { mathe: [{ id: 'm1', fachId: 'mathe', name: 'Brüche' }], deutsch: [{ id: 'd1', fachId: 'deutsch', name: 'Nomen' }] }

describe('Kurse für den Fortschritt', () => {
  const kurse = kurseZusammenstellen({ grundkurse: ['deutsch', 'mathe'], kurse: ['k-pu', 'k-musik'] }, eigene, feste)

  it('zuerst die Grundkurse, dann die eigenen alphabetisch, nur eingeschaltete', () => {
    expect(kurse.map((k) => k.name)).toEqual(['Mathe', 'Deutsch', 'Musik', 'PU'])
    expect(kurse.map((k) => k.eigen)).toEqual([false, false, true, true])
  })

  it('eigene Themen stehen beim Grundkurs nach den festen', () => {
    expect(kurse[0].themen).toEqual([{ id: 'm1', fachId: 'mathe', name: 'Brüche' }, { id: 't-eigen', fachId: 'mathe', name: 'Mein Thema' }])
    expect(kurse[3].themen).toEqual([{ id: 't-pu', fachId: 'k-pu', name: 'Projekt' }])
  })
})
