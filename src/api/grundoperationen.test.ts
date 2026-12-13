import { describe, expect, it } from 'vitest'
import { grundBildAufgaben } from './grundoperationen'
import { api } from './index'
import { lernzielVon } from './lernziele'

function wert(text: string) {
  const [a, op, b] = text.split(' ')
  return { '+': +a + +b, '−': +a - +b, '·': +a * +b, ':': +a / +b }[op]
}

describe('Grundoperationen am Bild erkennen', () => {
  const pool = grundBildAufgaben()
  it('prüft Bild, Rechenart und eindeutige Lösungen aller Varianten', () => {
    expect(new Set(pool.map(a => a.id)).size).toBe(420)
    for (const a of pool) {
      expect(lernzielVon(a.vorlage)?.themaId).toBe('m1')
      const [, , art, x, y] = a.id.split('-')
      const n = +x, k = +y
      const svg = a.bild!.svg!
      const gesamt = { plus: n+k, minus: n, mal: n*k, geteilt: n*k }[art]
      expect(svg.match(/<circle cx="[^"]+" cy="[^"]+" r="10" fill="#[^"]+" stroke=/g)?.length).toBe(gesamt)
      expect(svg.match(/<rect /g)?.length ?? 0).toBe(['mal','geteilt'].includes(art) ? n : 0)
      expect(svg.match(/class="weg"/g)?.length ?? 0).toBe(art === 'minus' ? k : 0)
      const richtig = a.antworten[a.richtig].text
      expect(richtig).toBe({ plus: `${n} + ${k}`, minus: `${n} − ${k}`, mal: `${n} · ${k}`, geteilt: `${n*k} : ${n}` }[art])
      expect(new Set(a.antworten.map(o => wert(o.text))).size, a.id).toBe(4)
      expect(a.hinweise).toHaveLength(3)
      for (const o of a.antworten.slice(1)) expect(o.feedback).not.toContain(richtig)
    }
  })
  it('mischt alle vier Rechenarten in einer Zehnerrunde', async () => {
    const r = await api.startRunde('1', 'mathe', 'm1', undefined, 1)
    expect(r!.aufgaben).toHaveLength(10)
    for (const art of ['plus','minus','mal','geteilt']) {
      expect([2,3]).toContain(r!.aufgaben.filter(a => a.rechenart === art).length)
    }
    for (const a of r!.aufgaben) {
      expect(a.antworten[a.richtig].text).toBe(pool.find(p => p.id === a.id)!.antworten[0].text)
    }
  })
})
