import { describe, expect, it } from 'vitest'
import { handStil } from './ziehen'

describe('Karte in der Hand', () => {
  it('ist so gross wie auf der Seite und bleibt an der angefassten Stelle unter der Maus', () => {
    const stil = handStil({ x: 300, y: 200, breite: 120, hoehe: 40, mass: 0.7, griffX: 0.25, griffY: 0.5 }, 0)
    expect(stil.transformOrigin).toBe('0 0')
    expect(stil.transform).toBe('translate(300px, 200px) rotate(0deg) scale(0.7) translate(-25%, -50%)')
  })
})
