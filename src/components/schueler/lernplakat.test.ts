import { describe, expect, it } from 'vitest'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import Lernplakat from './Lernplakat.vue'
import { PLAKAT_ZIELE } from '../../api/plakatZiele'
import { LERNZIELE, lernzielVon } from '../../api/lernziele'
import { RECHTECK_VORLAGEN } from '../../api/rechteckSpiel'

/** Im Text stehen Rechnungen mit festen Leerzeichen, damit sie nie getrennt werden */
const leer = (s: string) => s.replace(/\u00a0/g, ' ')

describe('Lernplakate', () => {
  for (const z of PLAKAT_ZIELE.filter((x) => /^tv-(6-|3-[6-9]|4-|5-|7-)/.test(x))) {
    it(`${z}: Titel, So geht es, Häufige Fehler mit ✗ und ✓, keine Malzeichen bei Buchstaben`, async () => {
      const html = leer(await renderToString(createSSRApp(Lernplakat, { lernziel: z })))
      expect(html).toContain('So geht es')
      expect(html).toContain('Häufige Fehler')
      expect(html).toContain('✗')
      expect(html).toContain('✓')
      const text = html.replace(/<[^>]+>/g, ' ')
      expect(text, z).not.toMatch(/\d\s*[·*⋅]\s*[a-z]\b|\b[a-z]\s*[·*⋅]\s*[\d(]/)
      expect(text, z).not.toMatch(/undefined/)
    })
  }
  it('Lektion 3: jede Rechnung auf den Plakaten stimmt', async () => {
    let n = 0
    for (const z of ['tv-3-6', 'tv-3-7', 'tv-3-8', 'tv-3-9']) {
      expect(PLAKAT_ZIELE).toContain(z)
      const text = leer(await renderToString(createSSRApp(Lernplakat, { lernziel: z }))).replace(/<[^>]+>/g, '|')
      for (const m of text.matchAll(/(\d+) ([⋅÷+−]) (\d+)(?: \+ (\d+))? = (\d+)(?: Rest (\d+))?/g)) {
        n++
        const [a, b, plus, soll, rest] = [m[1], m[3], m[4] ?? 0, m[5], m[6] ?? 0].map(Number)
        const ist = m[2] === '⋅' ? a * b : m[2] === '÷' ? (a - rest) / b : m[2] === '+' ? a + b : a - b
        expect(ist + plus, `${z}: ${m[0]}`).toBe(soll)
      }
    }
    expect(n).toBeGreaterThanOrEqual(14)
  })
  it('Lektionen 4 und 5: jede Gleichung mit n stimmt für jede Zahl, die Fehler stimmen nicht', async () => {
    const wert = (s: string, n: number) => Number(new Function('n', `return ${s.replace(/−/g, '-').replace(/⋅/g, '*').replace(/÷/g, '/').replace(/(\d)\s*(?=[n(])/g, '$1*')}`)(n))
    let gut = 0; let falsch = 0
    for (const z of ['tv-4-3', 'tv-4-1', 'tv-4-2', 'tv-5-1', 'tv-5-6', 'tv-5-2', 'tv-7-7', 'tv-7-1']) {
      expect(PLAKAT_ZIELE).toContain(z)
      const html = leer(await renderToString(createSSRApp(Lernplakat, { lernziel: z })))
      for (const m of html.matchAll(/>([^<>]*)</g)) for (const g of m[1].matchAll(/([\dn()+−⋅÷ ]*[\dn)]) = ([\dn()+−]+)/g)) {
        if (g[1].trim() === 'n') continue
        /* «3n = 15» im Bild löst man nach n auf, das gilt nicht für jede Zahl */
        if (/n/.test(g[1]) && !/n/.test(g[2])) continue
        const nein = html.slice(0, m.index).lastIndexOf('lp__nein') > html.slice(0, m.index).lastIndexOf('lp__ja')
        /* «zuerst teilen: 21 ÷ 3 = 7» ist richtig gerechnet, nur am falschen Ort */
        if (nein && !/n/.test(g[1])) continue
        const gleich = [2, 3, 7].every((n) => wert(g[1], n) === wert(g[2], n))
        expect(gleich, `${z}: ${g[0]}`).toBe(!nein)
        if (nein) falsch++; else gut++
      }
    }
    expect(gut).toBeGreaterThanOrEqual(30)
    expect(falsch).toBeGreaterThanOrEqual(7)
  })
  it('Lektion 5: zu jedem der zwölf Aufgabentypen gibt es ein Plakat', () => {
    expect(RECHTECK_VORLAGEN).toHaveLength(12)
    for (const v of RECHTECK_VORLAGEN) expect(PLAKAT_ZIELE, v).toContain(lernzielVon(v)?.id)
  })
  it('jedes Lernziel der Lektion 2 hat ein Plakat', () => {
    for (const id of ['tv-6-1', 'tv-6-6', 'tv-6-8', 'tv-6-7']) {
      expect(LERNZIELE.some((l) => l.id === id)).toBe(true)
      expect(PLAKAT_ZIELE).toContain(id)
    }
  })
})
