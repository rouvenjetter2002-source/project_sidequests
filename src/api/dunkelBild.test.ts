import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { dunklesBild } from './dunkelBild'

const bilder = aufgabenPool.flatMap((a) => [a.bild?.svg, ...a.antworten.map((x) => x.svg)]).filter((s): s is string => !!s)

describe('Bilder auf der dunklen Kinderseite', () => {
  it('kein Text bleibt dunkel, und kein Text geht verloren', () => {
    const texte = (s: string) => [...s.matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1]).join('|')
    for (const b of new Set(bilder)) {
      const d = dunklesBild(b)
      expect(d.match(/<text [^>]*fill="#(?:26324a|1f2a44|5a6680|2b3550)"/)).toBeNull()
      expect(texte(d)).toBe(texte(b))
    }
  })
  it('nichts wird beim Zuschneiden abgeschnitten', () => {
    for (const b of new Set(bilder)) {
      const d = dunklesBild(b)
      const box = /viewBox="0 ([\d.]+) [\d.]+ ([\d.]+)"/.exec(d)
      if (!box || box[1] === '0') continue
      for (const r of d.matchAll(/<rect x="[\d.]+" y="([\d.]+)" width="[\d.]+" height="([\d.]+)"/g)) {
        expect(Number(r[1])).toBeGreaterThanOrEqual(Number(box[1]))
        expect(Number(r[1]) + Number(r[2])).toBeLessThanOrEqual(Number(box[1]) + Number(box[2]))
      }
    }
  })
})
