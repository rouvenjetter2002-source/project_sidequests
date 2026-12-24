import { describe, expect, it } from 'vitest'
import { handStil } from './ziehen'

describe('Karte in der Hand', () => {
  it('ist so gross wie auf der Seite und bleibt an der angefassten Stelle unter der Maus', () => {
    const stil = handStil({ x: 300, y: 200, breite: 120, hoehe: 40, mass: 0.7, griffX: 0.25, griffY: 0.5 }, 0)
    expect(stil.transformOrigin).toBe('0 0')
    expect(stil.transform).toBe('translate(300px, 200px) rotate(0deg) scale(0.7) translate(-25%, -50%)')
  })

  it('jede Aufgabe zeichnet die Karte in der Hand mit handStil (sonst liegt sie neben der Maus)', () => {
    const dateien = import.meta.glob<string>('./*.vue', { query: '?raw', import: 'default', eager: true })
    expect(Object.keys(dateien).length).toBeGreaterThan(50)
    const falsch = Object.keys(dateien).filter((f) => /\$\{zug\.[xy]\}px/.test(dateien[f]))
    expect(falsch).toEqual([])
  })
})
