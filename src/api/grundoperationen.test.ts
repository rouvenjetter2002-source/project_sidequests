import { rechnungStimmt } from './termEingabe'
import { describe, expect, it } from 'vitest'
import { grundBildAufgaben, rechnungZuBildAufgaben } from './grundoperationen'
import { api } from './index'
import { lernzielVon } from './lernziele'

function wert(text: string) {
  const [a, op, b] = text.split(' ')
  return { '+': +a + +b, '−': +a - +b, '·': +a * +b, ':': +a / +b }[op]
}

describe('Grundoperationen am Bild erkennen', () => {
  const pool = grundBildAufgaben()
  it('prüft Bild, Rechenart und eindeutige Lösungen aller Varianten', () => {
    expect(new Set(pool.map(a => a.id)).size).toBe(36)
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
      if (a.schwierigkeit === 3) {
        expect(a.zahl?.term?.richtig).toBe(richtig)
        expect(a.antworten).toHaveLength(1)
      } else expect(new Set(a.antworten.map(o => wert(o.text))).size, a.id).toBe(4)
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
    const alle = [...pool, ...rechnungZuBildAufgaben()]
    for (const a of r!.aufgaben) {
      expect(a.antworten[a.richtig]).toEqual(alle.find(p => p.id === a.id)!.antworten[0])
    }
  })
})

describe('Welches Bild passt zur Rechnung?', () => {
  const pool = rechnungZuBildAufgaben()
  it('liefert pro Rechenart 9 Varianten mit genau einem passenden Bild', () => {
    expect(new Set(pool.map(a => a.id)).size).toBe(36)
    for (const art of ['plus', 'minus', 'mal', 'geteilt']) {
      expect(pool.filter(a => a.rechenart === art)).toHaveLength(9)
    }
    for (const a of pool) {
      const [, , art, x, y] = a.id.split('-')
      const n = +x, k = +y
      expect(lernzielVon(a.vorlage)?.id).toBe('grund-l1-bild')
      expect(a.hinweise).toHaveLength(3)
      if (a.schwierigkeit === 3) {
        const svg = a.bild!.svg!
        const boxen = svg.match(/<rect /g)?.length ?? 0
        const punkte = svg.match(/<circle [^>]+stroke-width=/g)?.length ?? 0
        const weg = svg.match(/class="weg"/g)?.length ?? 0
        const schon = boxen ? punkte / boxen : art === 'minus' ? weg : punkte - n
        expect(schon).toBeGreaterThan(0)
        expect(a.zahl?.wert).toBe(k - schon)
        expect(a.zahl!.wert).toBeGreaterThan(0)
        expect(a.antworten).toHaveLength(1)
        expect(a.erklaerung.wahlMitmach!.karten).toHaveLength(4)
        continue
      }
      expect(a.antworten).toHaveLength(4)
      expect(new Set(a.antworten.map(o => o.alt)).size).toBe(4)
      const passt = a.antworten.map(o => {
        const svg = o.svg!
        const punkte = [...svg.matchAll(/<circle cx="[^"]+" cy="[^"]+" r="10" fill="(#[^"]+)" stroke=/g)]
        const gesamt = punkte.length
        const boxen = svg.match(/<rect /g)?.length ?? 0
        const weg = svg.match(/class="weg"/g)?.length ?? 0
        if (art === 'minus') {
          expect(gesamt).toBeLessThanOrEqual(30)
          expect(weg).toBeLessThan(gesamt)
          return gesamt - weg === n - k
        }
        if (art === 'plus') {
          if (gesamt === n+k) expect(punkte.filter(p => p[1] === punkte[0][1])).toHaveLength(n)
          return gesamt === n+k
        }
        expect(boxen).toBeGreaterThanOrEqual(2)
        expect(boxen).toBeLessThanOrEqual(6)
        expect(gesamt / boxen).toBeLessThanOrEqual(8)
        if (gesamt === n*k) expect(boxen).toBe(n)
        return gesamt === n*k
      })
      expect(passt, a.id).toEqual([true, false, false, false])
      const karten = a.erklaerung.wahlMitmach!.karten
      expect(karten).toHaveLength(3)
      expect(karten[2].grafik?.svg).toContain('@keyframes')
      const zahlen = karten.map(c => Number(c.optionen[c.richtig]))
      expect(zahlen).toEqual(art === 'geteilt' ? [n*k, n, k] : [n, k, wert(karten[0].satz)])
    }
  })
})

it('bietet pro Vorlage, Schwierigkeit und Rechenart drei verschiedene Aufgaben', () => {
  for (const pool of [grundBildAufgaben(), rechnungZuBildAufgaben()]) {
    for (const grad of [1, 2, 3]) {
      for (const art of ['plus', 'minus', 'mal', 'geteilt']) {
        const liste = pool.filter(a => a.schwierigkeit === grad && a.rechenart === art)
        expect(liste).toHaveLength(3)
        expect(liste.every(a => !!a.zahl === (grad === 3))).toBe(true)
        expect(new Set(liste.map(a => a.id.split('-').slice(3, 5).join('-'))).size).toBe(3)
      }
    }
  }
})

it('akzeptiert Tastaturzeichen und Tauschaufgaben nur bei Plus und Mal', () => {
  for (const s of ['6*8', '8 x 6', '6 × 8', '6⋅8']) expect(rechnungStimmt(s, '6 · 8')).toBe(true)
  for (const s of ['68', '48', '6+8', '6 8', '6*8*1']) expect(rechnungStimmt(s, '6 · 8')).toBe(false)
  expect(rechnungStimmt('9+12', '12 + 9')).toBe(true)
  expect(rechnungStimmt('21-9', '21 − 9')).toBe(true)
  expect(rechnungStimmt('9-21', '21 − 9')).toBe(false)
  expect(rechnungStimmt('48/6', '48 : 6')).toBe(true)
  expect(rechnungStimmt('6÷48', '48 : 6')).toBe(false)
})
