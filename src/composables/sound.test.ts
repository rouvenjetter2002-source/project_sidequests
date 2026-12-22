/* Sound-Pakete: alle Tondateien sind da, und die Töne steigen mit der Serie */
import { describe, expect, it } from 'vitest'
import { KATALOG, sternEffektVon } from '../api/garderobe'
import { comboSchritt, hatGeraeusch, hatSounds, STUFEN, type Antwort } from './sound'

const dateien = Object.keys(import.meta.glob('../assets/sounds/*/*.mp3'))

describe('Sound-Pakete', () => {
  it('haben alle Töne', () => {
    const pakete = KATALOG.filter((g) => g.kategorie === 'sound' && g.quelle === 'shop').map((g) => g.id.slice('sound-'.length))
    expect(pakete.length).toBeGreaterThan(0)
    for (const p of pakete) {
      expect(hatSounds(p), p).toBe(true)
      for (const t of [...Array.from({ length: STUFEN }, (_, i) => `richtig-${i + 1}`), 'falsch', 'stern']) expect(dateien, `${p}: ${t}`).toContain(`../assets/sounds/${p}/${t}.mp3`)
    }
  })
  it('steigen mit jeder richtigen Antwort, bleiben oben und beginnen nach einem Fehler von vorne', () => {
    const verlauf: Antwort[] = [...Array<Antwort>(7).fill('richtig'), 'falsch', 'richtig', 'richtig', 'spaeter', 'richtig']
    let serie = 0
    const toene = verlauf.map((a) => { const s = comboSchritt(serie, a); serie = s.nachher; return s.ton })
    expect(toene).toEqual(['richtig-1', 'richtig-2', 'richtig-3', 'richtig-4', 'richtig-5', 'richtig-6', 'richtig-6', 'falsch', 'richtig-1', 'richtig-2', 'richtig-1', 'richtig-1'])
  })
})

describe('Stern-Effekte', () => {
  it('haben ein Geräusch (Konfetti ist leise)', () => {
    for (const e of ['feuerwerk', 'muenzregen', 'blitzschlag', 'schwarzes-loch'] as const) {
      expect(hatGeraeusch(e), e).toBe(true)
      expect(sternEffektVon(`effekt-${e}`)).toBe(e)
    }
    expect(hatGeraeusch('konfetti')).toBe(false)
    expect(sternEffektVon('effekt-unbekannt')).toBe('keiner')
  })
})
