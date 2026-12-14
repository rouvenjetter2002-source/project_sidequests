import { describe, expect, it } from 'vitest'
import { handyAnzeige } from './handy'

describe('Handy-Hinweis in «Lernen»', () => {
  const L = '/schueler/lernen/m6-1-figurenfolgen-terme/leicht'
  it('zeigt auf dem Handy Hinweis oder Sperre, am Computer nichts', () => {
    expect(handyAnzeige('hinweis', true, L, false, false)).toBe('hinweis')
    expect(handyAnzeige('sperren', true, L, false, false)).toBe('sperren')
    expect(handyAnzeige('aus', true, L, false, false)).toBe('aus')
    expect(handyAnzeige('hinweis', false, L, false, false)).toBe('aus')
    expect(handyAnzeige('sperren', false, L, false, false)).toBe('aus')
  })
  it('Weiterklicken zählt nur beim Hinweis, nie bei der Sperre', () => {
    expect(handyAnzeige('hinweis', true, L, false, true)).toBe('aus')
    expect(handyAnzeige('sperren', true, L, false, true)).toBe('sperren')
  })
  it('gilt nur in der Lernen-Umgebung und nicht in der Vorschau', () => {
    expect(handyAnzeige('sperren', true, '/schueler', false, false)).toBe('aus')
    expect(handyAnzeige('sperren', true, '/schueler/kurse', false, false)).toBe('aus')
    expect(handyAnzeige('sperren', true, '/schueler/lektion/x', false, false)).toBe('sperren')
    expect(handyAnzeige('sperren', true, L, true, false)).toBe('aus')
  })
})
