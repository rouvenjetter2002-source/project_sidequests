import { describe, expect, it } from 'vitest'
import { BUCHSTABEN, neuesStartpasswort, ZIFFERN } from './passwort'

describe('Startpasswort für Kinder', () => {
  it('hat 5 Buchstaben und dann 3 Zahlen', () => {
    for (let i = 0; i < 500; i++) {
      expect(neuesStartpasswort()).toMatch(/^[a-z]{5}[0-9]{3}$/)
    }
  })

  it('enthält keine verwechselbaren Zeichen', () => {
    for (const z of ['i', 'l', 'o', '0', '1']) {
      expect(BUCHSTABEN + ZIFFERN).not.toContain(z)
    }
    for (let i = 0; i < 500; i++) {
      expect(neuesStartpasswort()).not.toMatch(/[ilo01]/)
    }
  })

  it('ist jedes Mal anders', () => {
    const viele = new Set(Array.from({ length: 200 }, neuesStartpasswort))
    expect(viele.size).toBeGreaterThan(195)
  })
})
