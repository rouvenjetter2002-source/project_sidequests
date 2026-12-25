import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { probeSatz } from './rueckTerm'

const terme = aufgabenPool.filter((a) => a.themaId === 'm6')

describe('Terme: Rückmeldungen sagen etwas zur Antwort', () => {
  it('bei Auswahl nie dreimal derselbe Satz und keine leeren Floskeln', () => {
    const gleich: string[] = []
    for (const a of terme) {
      const falsch = a.antworten.filter((_, i) => i !== a.richtig).map((x) => x.feedback ?? '')
      for (const t of falsch) expect(t, a.id).not.toMatch(/^Prüfe, ob diese|Schreibe es noch einmal|^Das stimmt (noch )?nicht\.|undefined|NaN/)
      if (falsch.length >= 3 && new Set(falsch).size === 1 && !falsch[0].startsWith('Setze ')) gleich.push(a.id)
    }
    expect(gleich.filter((id) => !/^(bruch-term-gleichnamig-3-sagt|umstellen-pruefen|potenz-|beweis-pruefen)/.test(id))).toEqual([])
  })
  it('«Bei diesem Fehler …»: das Ergebnis des Fehlers ist nie das Ergebnis aus der Frage (sonst wären zwei Antworten richtig)', () => {
    let n = 0
    for (const a of terme) for (const x of a.antworten) {
      const m = /(?:stünde da|käme|Es gibt|wären) (\S+)(?: heraus| Kästchen)?, nicht (\S+)\.$/.exec(x.feedback ?? '')
      if (m) { n++; expect(m[1], `${a.id} ${x.text}`).not.toBe(m[2]) }
    }
    expect(n).toBeGreaterThan(300)
  })
})

describe('Probe mit einer Zahl', () => {
  it('rechnet den falschen Term aus', () => {
    expect(probeSatz('2n+9', '2n+18')).toBe('Probe mit n = 2: Dein Term gibt 13. Es müsste aber 22 geben.')
    expect(probeSatz('x^2+4', 'x²+4x+4')).toBe('Probe mit x = 2: Dein Term gibt 8. Es müsste aber 16 geben.')
    expect(probeSatz('4n', '2n+4')).toContain('n = 3')
    expect(probeSatz('4', '2n')).toContain('n = 3')
  })
  it('erkennt falschen Buchstaben und richtige Werte in anderer Form', () => {
    expect(probeSatz('2x+18', '2n+18')).toBe('In der Aufgabe steht der Buchstabe n, nicht x.')
    expect(probeSatz('2n+4', '2(n+2)')).toContain('Der Wert stimmt schon')
    expect(probeSatz('((', '2n')).toBe('')
    expect(probeSatz('2a+b', '2a+2b')).toBe('')
  })
})
