/* Quests der Beispiel-Kinder; die Datenbank prüft supabase/tests/quests_zugriff.sql mit denselben Regeln */
import { beforeEach, describe, expect, it } from 'vitest'
import { dummyApi as api } from './dummy'
import { neueQuests, questAntwort, questRunde, questsAbrechnen, questsAusDb, questTag, questText, type QuestZaehler } from './quests'

const mit = (...wahl: [QuestZaehler['wahl'][number]['art'], number][]): QuestZaehler => ({ ...neueQuests('x'), wahl: wahl.map(([art, ziel]) => ({ art, ziel, fertig: false })) })
const stand = (z: QuestZaehler) => questTag(z).liste.map((q) => q.stand)

describe('Quests', () => {
  it('sind drei verschiedene, für viele Kinder andere und am selben Tag gleich', () => {
    const alle = Array.from({ length: 30 }, (_, i) => neueQuests(`kind-${i}`, new Date('2027-01-12T10:00:00')).wahl)
    for (const w of alle) expect(new Set(w.map((q) => q.art)).size).toBe(3)
    expect(new Set(alle.map((w) => JSON.stringify(w))).size).toBeGreaterThan(5)
    expect(neueQuests('a').wahl).toEqual(neueQuests('a').wahl)
  })
  it('zählen richtig, sauber und in Folge', () => {
    const z = mit(['richtig', 5], ['sauber', 3], ['folge', 3])
    questAntwort(z, true, true, false, 'm1')
    questAntwort(z, true, true, true, 'm1')
    questAntwort(z, false, true, false, 'm1')
    expect(stand(z)).toEqual([2, 1, 2])
    questAntwort(z, true, false, false, 'm1')
    expect(stand(z)).toEqual([3, 1, 2])
  })
  it('zahlen genau einmal', () => {
    const z = mit(['runden', 1], ['themen', 10], ['richtig', 25])
    questRunde(z, 4, 10)
    expect(questsAbrechnen(z)).toBe(0)
    questRunde(z, 5, 10)
    expect(questsAbrechnen(z)).toBe(100)
    expect(questsAbrechnen(z)).toBe(0)
    for (let i = 0; i < 7; i++) questAntwort(z, true, true, false, 'm1')
    expect(stand(z)[1]).toBe(5)
  })
  it('haben klare Sätze in Einzahl und Mehrzahl', () => {
    expect(questText({ art: 'runden', ziel: 1 })).toContain('1 Runde und')
    expect(questText({ art: 'runden', ziel: 2 })).toContain('2 Runden und')
  })
  it('verwerfen unbrauchbare Daten', () => {
    expect(questsAusDb(null)).toBeNull()
    expect(questsAusDb({ tag: '2027-01-12', liste: [{ art: 'fremd' }, { art: 'folge', ziel: 3, stand: 1, fertig: false }] })?.liste).toHaveLength(1)
  })
})

describe('Quests beim Üben (Test-Kind)', () => {
  beforeEach(async () => { await api.setzeKindZurueck('8') })
  it('geben Coins, beim Vertiefen aber nicht', async () => {
    for (let i = 0; i < 30; i++) await api.aufgabeBeantwortet('8', 'gibt-es-nicht', 0, true, false, { vertiefen: true })
    expect((await api.getSchuelerStart('8'))!.schueler.coins).toBe(0)
    for (let i = 0; i < 30; i++) await api.aufgabeBeantwortet('8', 'gibt-es-nicht', 0, true)
    const fertig = (await api.getQuests('8'))!.liste.filter((q) => q.fertig).length
    expect(fertig).toBeGreaterThanOrEqual(1)
    expect((await api.getSchuelerStart('8'))!.schueler.coins).toBe(fertig * 100)
  })
})
