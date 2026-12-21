import { describe, expect, it } from 'vitest'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import Lernplakat from './Lernplakat.vue'
import { PLAKAT_ZIELE } from '../../api/plakatZiele'
import { LERNZIELE } from '../../api/lernziele'

describe('Lernplakate', () => {
  for (const z of PLAKAT_ZIELE.filter((x) => x.startsWith('tv-6-'))) {
    it(`${z}: Titel, So geht es, Häufige Fehler mit ✗ und ✓, keine Malzeichen bei Buchstaben`, async () => {
      const html = await renderToString(createSSRApp(Lernplakat, { lernziel: z }))
      expect(html).toContain('So geht es')
      expect(html).toContain('Häufige Fehler')
      expect(html).toContain('✗')
      expect(html).toContain('✓')
      const text = html.replace(/<[^>]+>/g, ' ')
      expect(text, z).not.toMatch(/\d\s*[·*⋅]\s*[a-z]\b|\b[a-z]\s*[·*⋅]\s*[\d(]/)
      expect(text, z).not.toMatch(/undefined/)
    })
  }
  it('jedes Lernziel der Lektion 2 hat ein Plakat', () => {
    for (const id of ['tv-6-1', 'tv-6-6', 'tv-6-8', 'tv-6-7']) {
      expect(LERNZIELE.some((l) => l.id === id)).toBe(true)
      expect(PLAKAT_ZIELE).toContain(id)
    }
  })
})
