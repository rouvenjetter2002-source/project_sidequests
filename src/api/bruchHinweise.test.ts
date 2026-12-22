import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'

const brueche = aufgabenPool.filter((a) => a.themaId === 'm2')
const teile = (t: string) => t.match(/\{\d+\|\d+\}/g) ?? []

describe('Brüche: Kein Hinweis verrät die Lösung', () => {
  it('Hinweise nennen den gesuchten Bruch nicht', () => {
    const schlecht: string[] = []
    for (const a of brueche) {
      /* Beim Ordnen stehen alle Brüche schon auf den Karten */
      if (a.ordnen) continue
      const text = a.antworten[a.richtig]?.text ?? ''
      /* Brüche der Lösung, die nicht schon in der Frage stehen */
      const neu = teile(text).filter((b) => !a.frage.includes(b))
      const nurNeu = teile(text).length > 0 && neu.length === teile(text).length
      if (nurNeu) for (const h of a.hinweise ?? []) if (neu.some((b) => h.includes(b))) schlecht.push(`${a.id}: ${h}`)
      if (/^\d+$/.test(text)) for (const h of a.hinweise ?? []) if (new RegExp(`= ${text}(?!\\d|\\})`).test(h)) schlecht.push(`${a.id}: ${h}`)
    }
    expect(schlecht.slice(0, 15)).toEqual([])
  })
  it('Kein Hinweis nennt Zähler und Nenner des Ergebnisses, und Rechnungen stehen ohne ihr Ergebnis für beide Zahlen da', () => {
    const schlecht: string[] = []
    for (const a of brueche) {
      const m = /^\{(\d+)\|(\d+)\}$/.exec(a.antworten[a.richtig]?.text ?? '')
      if (!m || a.frage.includes(m[0])) continue
      const alle = (a.hinweise ?? []).join(' ')
      if (new RegExp(`= ${m[1]}(?!\\d)`).test(alle) && new RegExp(`= ${m[2]}(?!\\d)`).test(alle) && m[1] !== m[2]) schlecht.push(`${a.id}: ${alle}`)
    }
    expect(schlecht.slice(0, 15)).toEqual([])
  })
  it('Hinweis 1 ist nie schon die Rechnung', () => {
    const schlecht = brueche.flatMap((a) => (a.hinweise ?? []).filter((h, i) => (i === 0 && /\d [+−:⋅·] \d+(?! \?)|= \d/.test(h)) || /undefined|NaN/.test(h)).map((h) => `${a.id}: ${h}`))
    expect(schlecht.slice(0, 15)).toEqual([])
  })
})
