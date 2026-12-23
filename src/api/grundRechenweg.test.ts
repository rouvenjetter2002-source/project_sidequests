import { expect, it } from 'vitest'
import { moeglicheSchritte } from './grundRechenweg'

it('lässt voneinander unabhängige Schritte zu und hält die Reihenfolge in einer Kette ein', () => {
  expect(moeglicheSchritte([30, '−', 12, ':', 3, '+', 2, '·', 5])?.map(s => s.text)).toEqual(['12 : 3', '2 · 5'])
  expect(moeglicheSchritte([24, ':', 6, '·', 2])?.map(s => s.text)).toEqual(['24 : 6'])
  expect(moeglicheSchritte([20, '−', 8, '+', 4])?.map(s => s.text)).toEqual(['20 − 8'])
  expect(moeglicheSchritte(['(', 6, '+', 2, ')', '·', '(', 4, '−', 1, ')'])?.map(s => s.text)).toEqual(['6 + 2', '4 − 1'])
  expect(moeglicheSchritte([30, '−', '(', '(', 6, '+', 2, ')', '·', 3, ')'])?.map(s => s.text)).toEqual(['6 + 2'])
})
