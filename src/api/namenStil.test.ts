/* Namensstile: jeder Stil im Shop hat eine Schrift und kommt in Spielerkarte und Rangliste an */
import { describe, expect, it } from 'vitest'
import { BASIS_AUSRUESTUNG, darstellung, KATALOG, namenStilVon } from './garderobe'
import { ranglistenEintraege } from './hubRangliste'

const quelle = Object.values(import.meta.glob<string>('../components/schueler/NamenSchrift.vue', { eager: true, query: '?raw', import: 'default' }))[0]
const imShop = KATALOG.filter((g) => g.kategorie === 'namen' && g.quelle === 'shop').map((g) => g.id)

describe('Namensstile', () => {
  it('sind alle bekannt und haben eine eigene Schrift', () => {
    expect(imShop).toHaveLength(5)
    for (const id of imShop) {
      expect(namenStilVon(id)).toBe(id.slice('namen-'.length))
      expect(darstellung({ ...BASIS_AUSRUESTUNG, namen: id }).namenStil).toBe(namenStilVon(id))
      expect(quelle).toContain(`font-family: var(--name-schrift-${namenStilVon(id)})`)
    }
  })
  it('fallen bei alten oder unbekannten Stilen auf die normale Schrift zurück', () => {
    expect(namenStilVon('namen-minze')).toBe('schlicht')
    expect(namenStilVon('namen-schlicht')).toBe('schlicht')
  })
  it('stehen in der Rangliste', () => {
    const [e] = ranglistenEintraege([{ id: '1', vorname: 'Ida', initial: 'P', ausruestung: { namen: 'namen-lava' }, stand: [], sterne: 3 }])
    expect(e.namenStil).toBe('lava')
  })
})
