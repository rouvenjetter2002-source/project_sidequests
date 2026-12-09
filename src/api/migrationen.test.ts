/* Jede Datenbank-Änderung muss in supabase/reihenfolge.txt stehen, sonst spielt GitHub sie nicht ein. */
import { describe, expect, it } from 'vitest'
import reihenfolgeText from '../../supabase/reihenfolge.txt?raw'
import grundstandText from '../../supabase/grundstand.txt?raw'

const dateien = Object.keys(import.meta.glob('../../supabase/migrations/*.sql')).map((p) => p.split('/').pop()!)
const zeilen = (text: string) => text.split('\n').map((z) => z.trim()).filter((z) => z && !z.startsWith('#'))

describe('Reihenfolge der Datenbank-Änderungen', () => {
  const reihenfolge = zeilen(reihenfolgeText)
  it('enthält jede Datei genau einmal', () => {
    expect([...reihenfolge].sort()).toEqual([...dateien].sort())
    expect(new Set(reihenfolge).size).toBe(reihenfolge.length)
  })
  it('Grundstand ist der Anfang der Reihenfolge', () => {
    const grundstand = zeilen(grundstandText)
    expect(reihenfolge.slice(0, grundstand.length)).toEqual(grundstand)
  })
})
