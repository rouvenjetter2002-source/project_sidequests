/* Truhen der Beispiel-Kinder; die Datenbank prüft supabase/tests/truhen_zugriff.sql mit denselben Regeln */
import { beforeEach, describe, expect, it } from 'vitest'
import { dummyApi as api } from './dummy'
import { gibtGold, truheZiehen } from './truhen'

const waren = [{ id: 'a', preis: 500 }, { id: 'b', preis: 8000 }, { id: 'c', preis: 30000 }, { id: 'd', preis: 150000 }]
const folge = (...z: number[]) => () => z.shift()!

describe('Truhen', () => {
  it('haben Coins im versprochenen Bereich', () => {
    for (const [art, von, bis] of [['holz', 100, 300], ['silber', 800, 1500], ['gold', 3000, 5000]] as const) {
      expect(truheZiehen(art, [], folge(0, 0.999)).coins).toBe(von)
      expect(truheZiehen(art, [], folge(0.9999, 0.999)).coins).toBe(bis)
    }
  })
  it('enthalten nur passende Gegenstände', () => {
    expect(truheZiehen('holz', waren, folge(0, 0, 0)).gegenstand).toBeNull()
    expect(truheZiehen('silber', waren, folge(0, 0.1, 0.99)).gegenstand).toBe('b')
    expect(truheZiehen('silber', waren, folge(0, 0.2, 0.99)).gegenstand).toBeNull()
    expect(truheZiehen('gold', waren, folge(0, 0.4, 0.99)).gegenstand).toBe('c')
    expect(truheZiehen('gold', [], folge(0, 0.4, 0.99)).gegenstand).toBeNull()
  })
  it('gibt es in Gold, wenn die Flamme wächst', () => {
    expect(Array.from({ length: 21 }, (_, i) => i).filter(gibtGold)).toEqual([1, 3, 6, 10, 15, 20])
  })
})
describe('Truhen beim Üben (Test-Kind)', () => {
  beforeEach(async () => { await api.setzeKindZurueck('8') })
  it('gibt es für alle drei Quests einmal und zahlen einmal', async () => {
    expect(await api.getTruhen('8')).toEqual([])
    for (let i = 0; i < 30; i++) await api.aufgabeBeantwortet('8', 'gibt-es-nicht', 0, true)
    for (let i = 0; i < 2; i++) await api.beendeRunde('8', 'mathe', 'm1', 5, 5, 0, 0, 0)
    const truhen = await api.getTruhen('8')
    expect(truhen.map((t) => t.art)).toEqual(['holz'])
    const vorher = (await api.getSchuelerStart('8'))!.schueler.coins
    const inhalt = (await api.oeffneTruhe('8', truhen[0]!.id))!
    expect(inhalt.kontostand).toBe(vorher + inhalt.coins)
    expect(await api.oeffneTruhe('8', truhen[0]!.id)).toBeNull()
    expect(await api.getTruhen('8')).toEqual([])
  })
})
