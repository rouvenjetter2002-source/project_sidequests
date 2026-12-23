import { describe, expect, it } from 'vitest'
import type { ZuletztEintrag } from './types'
import { istLernen, mitFachfarbe, zuletztErgaenzen, ZULETZT_MAX } from './zuletzt'

const e = (id: string): ZuletztEintrag => ({ id, titel: id, unter: 'Mathe · Üben', farbe: 'gold', pfad: '/', zeit: 0 })

describe('Zuletzt geöffnet', () => {
  it('trennt Lernen von Üben und Duell', () => {
    expect(['ueben:a:b', 'lektion:x', 'duell:a:b'].map((id) => istLernen({ id }))).toEqual([false, true, false])
  })
  it('viele Lektionen verdrängen keine Übung', () => {
    let liste = [e('ueben:1')]
    for (let i = 0; i < 10; i++) liste = zuletztErgaenzen(liste, e(`lektion:${i}`))
    expect(liste.filter(istLernen)).toHaveLength(ZULETZT_MAX)
    expect(liste[0]!.id).toBe('lektion:9')
    expect(liste.at(-1)!.id).toBe('ueben:1')
  })
  it('viele Übungen verdrängen keine Lektion, nichts steht doppelt', () => {
    let liste = [e('lektion:1')]
    for (let i = 0; i < 20; i++) liste = zuletztErgaenzen(liste, e(`ueben:${i % 8}`))
    expect(liste).toHaveLength(ZULETZT_MAX + 1)
    expect(new Set(liste.map((z) => z.id)).size).toBe(liste.length)
    expect(liste.some(istLernen)).toBe(true)
  })
  it('nimmt die aktuelle Fachfarbe', () => {
    expect(mitFachfarbe(e('ueben:1'), [{ name: 'Mathe', farbe: 'tuerkis' }]).farbe).toBe('tuerkis')
    expect(mitFachfarbe(e('ueben:1'), []).farbe).toBe('gold')
  })
  it('findet das Fach über die Kennung, wenn der Kurs umbenannt wurde', () => {
    expect(mitFachfarbe(e('ueben:mathe:m2'), [{ fachId: 'mathe', name: 'Rechnen', farbe: 'tuerkis' }]).farbe).toBe('tuerkis')
  })
})
