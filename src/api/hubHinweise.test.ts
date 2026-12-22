import { describe, expect, it } from 'vitest'
import { hinweiseProKlasse, type HinweisZeile } from './hubHinweise'
import { LERNZIELE } from './lernziele'

const zeile = (z: Partial<HinweisZeile>): HinweisZeile => ({ klasse_id: 'a', art: 'pause', anzahl: 4, von: 22, ziel: null, kinder: [], ...z })
const texte = (...z: Partial<HinweisZeile>[]) => (hinweiseProKlasse(z.map(zeile)).get('a') ?? []).map((h) => h.text)

describe('Hinweise auf der Klassenkarte', () => {
  it('höchstens zwei, der wichtigste zuerst', () => {
    expect(texte({}, { art: 'fehler', ziel: 'x' }, { art: 'kontrolle', anzahl: 6 })).toEqual(['6 neue Lernkontrollen', 'Viele Fehler bei derselben Aufgabe'])
  })
  it('Einzahl, Mehrzahl und ganze Klasse', () => {
    expect(texte({ art: 'kontrolle', anzahl: 1 }, { anzahl: 1 })).toEqual(['1 neue Lernkontrolle', '1 Schüler hat 7 Tage nicht geübt'])
    expect(texte({})).toEqual(['4 Schüler haben 7 Tage nicht geübt'])
    expect(texte({ anzahl: 6, von: 6 })).toEqual(['Seit 7 Tagen hat niemand geübt'])
  })
  it('fällige Aufträge stehen zuoberst', () => {
    const tag = (n: number) => { const d = new Date(Date.now() + n * 86_400_000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
    const a = { art: 'auftrag', titel: 'Brüche, Level 2' } as const
    expect(texte({ art: 'kontrolle' }, { ...a, anzahl: 6, datum: tag(1) })[0]).toBe('Morgen fällig: Brüche, Level 2. 6 Schüler sind noch nicht fertig')
    expect(texte({ ...a, anzahl: 1, datum: tag(0) })).toEqual(['Heute fällig: Brüche, Level 2. 1 Schüler ist noch nicht fertig'])
  })
  it('nennt das Lernziel und führt an den richtigen Ort', () => {
    const lz = LERNZIELE[0]!
    const h = hinweiseProKlasse([zeile({ art: 'fehler', ziel: `lz:${lz.id}` })]).get('a')![0]!
    expect(h.text).toBe(`Viele Fehler bei «${lz.name}»`)
    expect([h.pfad, h.frage]).toEqual(['aufgaben', { vorlage: `lz:${lz.id}` }])
  })
  it('jede Klasse für sich, ohne Angaben kein Hinweis', () => {
    const m = hinweiseProKlasse([zeile({}), zeile({ klasse_id: 'b' })])
    expect([m.get('a')?.length, m.get('b')?.length, m.get('c')]).toEqual([1, 1, undefined])
  })
})
