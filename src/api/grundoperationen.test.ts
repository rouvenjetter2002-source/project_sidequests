import { rechnungStimmt } from './termEingabe'
import { describe, expect, it } from 'vitest'
import { grundBildAufgaben, rechnungZuBildAufgaben } from './grundoperationen'
import { grundFragen } from './grundFragen'
import { grundGeschichten } from './grundGeschichten'
import { api } from './index'
import { lernzielVon } from './lernziele'

function wert(text: string) {
  const [a, op, b] = text.split(' ')
  return { '+': +a + +b, '−': +a - +b, '·': +a * +b, ':': +a / +b }[op]
}

describe('Grundoperationen am Bild erkennen', () => {
  const pool = grundBildAufgaben()
  it('prüft Bild, Rechenart und eindeutige Lösungen aller Varianten', () => {
    expect(new Set(pool.map(a => a.id)).size).toBe(120)
    for (const a of pool) {
      expect(lernzielVon(a.vorlage)?.themaId).toBe('m1')
      const [, , art, x, y] = a.id.split('-')
      const n = +x, k = +y
      expect(a.erklaerung.grundMitmach).toMatchObject({ art, a: n, b: k, original: a.bild, schon: 0 })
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
    const alle = [...pool, ...rechnungZuBildAufgaben(), ...grundGeschichten(), ...grundFragen()]
    for (const a of r!.aufgaben) {
      expect(a.antworten[a.richtig]).toEqual(alle.find(p => p.id === a.id)!.antworten[0])
    }
  })
})

describe('Welches Bild passt zur Rechnung?', () => {
  const pool = rechnungZuBildAufgaben()
  it('liefert pro Rechenart 30 Varianten mit genau einem passenden Bild', () => {
    expect(new Set(pool.map(a => a.id)).size).toBe(120)
    for (const art of ['plus', 'minus', 'mal', 'geteilt']) {
      expect(pool.filter(a => a.rechenart === art)).toHaveLength(30)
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
        expect(a.erklaerung.grundMitmach?.schon).toBe(schon)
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
      expect(a.erklaerung.grundMitmach).toMatchObject({ art, a: n, b: k, schon: 0 })
    }
  })
})

it('bietet pro Vorlage, Schwierigkeit und Rechenart zehn verschiedene Aufgaben', () => {
  for (const pool of [grundBildAufgaben(), rechnungZuBildAufgaben()]) {
    for (const grad of [1, 2, 3]) {
      for (const art of ['plus', 'minus', 'mal', 'geteilt']) {
        const liste = pool.filter(a => a.schwierigkeit === grad && a.rechenart === art)
        expect(liste).toHaveLength(10)
        expect(liste.every(a => !!a.zahl === (grad === 3))).toBe(true)
        expect(new Set(liste.map(a => a.id.split('-').slice(3, 5).join('-'))).size).toBe(10)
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

describe('Welche Rechnung passt zur Geschichte?', () => {
  const pool = grundGeschichten()
  it('öffnet die einzelne Vorlage auch mit einem fortgeschrittenen Testkonto auf Level 1', async () => {
    const r = await api.startRunde('1', 'mathe', 'm1', 'grund-geschichte')
    expect(r?.stufe).toBe(1)
    expect(r?.aufgaben).toHaveLength(10)
    expect(r?.aufgaben.every(a => a.vorlage === 'grund-geschichte' && a.stufe === 1)).toBe(true)
  })

  it('enthält 40 Geschichten pro Schwierigkeit mit je zehn Aufgaben pro Rechenart', () => {
    expect(new Set(pool.map(a => a.id)).size).toBe(120)
    for (const stufe of [1, 2, 3]) {
      const liste = pool.filter(a => a.schwierigkeit === stufe)
      expect(liste).toHaveLength(40)
      for (const art of ['plus', 'minus', 'mal', 'geteilt']) {
        expect(liste.filter(a => a.rechenart === art)).toHaveLength(10)
      }
    }
  })

  it('passt zu den Mengen, den richtigen Rechenzeichen und den gesuchten Angaben der Geschichten', () => {
    const loesungen = [
      13, 8, 12, 5, 13, 9, 20, 4, 13, 9, 10, 6,
      4, 25, 42, 16, 8, 12, 25, 40, 4, 25, 41, 28,
      28, 36, 72, 21, 50, 35, 12, 70, 12, 64, 57, 48,
    ]
    const angaben = [
      5, 12, 4, 10, 7, 6, 4, 3, 4, 16, 5, 3,
      24, 8, 6, 19, 32, 28, 18, 8, 9, 48, 15, 7,
      8, 27, 8, 3, 16, 52, 72, 5, 8, 46, 24, 12,
    ]
    pool.slice(0, loesungen.length).forEach((a, i) => {
      const d = a.erklaerung.geschichteMitmach!
      expect(lernzielVon(a.vorlage)?.id).toBe('grund-l1-geschichte')
      expect(a.frage).not.toMatch(/[\[\]]/)
      expect(a.frage.match(/\d+/g)?.map(Number)).toEqual([d.a, d.b])
      expect([d.a, d.b][d.fokus], d.suchfrage).toBe(angaben[i])
      expect(wert(d.term), d.satz).toBe(loesungen[i])
      expect(a.hinweise).toHaveLength(3)
      expect(a.antworten[a.richtig].text).toBe(d.term)
      if (a.schwierigkeit === 3) {
        expect(a.zahl?.term?.richtig).toBe(d.term)
        expect(a.antworten).toHaveLength(1)
        expect(a.zahl?.term?.fehler).toHaveLength(3)
        expect(rechnungStimmt(String(loesungen[i]), d.term)).toBe(false)
      } else {
        expect(a.mischen).toBe(true)
        expect(a.antworten).toHaveLength(4)
        expect(a.antworten.filter(o => wert(o.text) === loesungen[i])).toHaveLength(1)
      }
    })
  })
})

describe('Welche Frage passt zur Rechnung?', () => {
  const pool = grundFragen()
  it('liefert pro Schwierigkeit drei Geschichten je Rechenart und mischt sie in der Runde', async () => {
    expect(new Set(pool.map(a => a.id)).size).toBe(120)
    for (const grad of [1, 2, 3]) {
      for (const art of ['plus', 'minus', 'mal', 'geteilt']) {
        expect(pool.filter(a => a.schwierigkeit === grad && a.rechenart === art)).toHaveLength(10)
      }
    }
    const r = await api.startRunde('1', 'mathe', 'm1', 'grund-frage')
    expect(r?.aufgaben).toHaveLength(10)
    expect(r?.aufgaben.every(a => a.vorlage === 'grund-frage' && a.stufe === 1)).toBe(true)
  })

  it('ordnet jeder Frage die passenden Zahlen zu und lässt bei der Eingabe die zusätzliche Angabe weg', () => {
    const loesungen = [
      16, 9, 15, 4, 12, 11, 12, 3, 15, 11, 12, 5,
      4, 35, 12, 56, 4, 27, 27, 45, 6, 28, 40, 48,
      48, 55, 45, 9, 52, 12, 47, 63, 7, 64, 90, 47,
    ]
    const extra = [5, 5, 12, 18, 28, 14, 24, 3, 16, 31, 4, 12]
    pool.slice(0, loesungen.length).forEach((a, i) => {
      const d = a.erklaerung.geschichteMitmach!
      const zahlen = d.satz.match(/\d+/g)!.map(Number)
      expect(lernzielVon(a.vorlage)?.id).toBe('grund-l1-geschichte')
      expect(a.frage).not.toMatch(/[\[\]]/)
      expect(wert(d.term), d.satz).toBe(loesungen[i])
      expect(new Set(d.fragen).size).toBe(3)
      if (a.schwierigkeit === 3) {
        expect(zahlen.splice(d.fokus, 1)).toEqual([extra[i - 24]])
        expect(a.frage).toContain(d.fragen![2])
        expect(a.zahl?.term?.richtig).toBe(d.term)
        expect(rechnungStimmt(String(loesungen[i]), d.term)).toBe(false)
        for (const f of a.zahl!.term!.fehler) expect(rechnungStimmt(f.term, d.term)).toBe(false)
      } else {
        expect(a.mischen).toBe(true)
        expect(a.frage).toContain(d.term)
        expect(d.suchfrage).toBe(d.fragen![d.fokus])
        expect(new Set(a.antworten.map(o => o.text)).size).toBe(3)
        expect(a.antworten[a.richtig].text).toBe(d.fragen![2])
      }
      expect(zahlen).toEqual([d.a, d.b])
    })
  })
})

describe('480 Aufgaben für Grundoperationen Level 1', () => {
  const bildAufgaben = [...grundBildAufgaben(), ...rechnungZuBildAufgaben()]
  const textAufgaben = [...grundGeschichten(), ...grundFragen()]

  it('liefert auf der Prüfseite 120 verschiedene Aufgaben pro Vorlage', async () => {
    const vorlagen = ['grund-bild', 'grund-rechnung', 'grund-geschichte', 'grund-frage']
    const pool = (await Promise.all(vorlagen.map(vorlage => api.getAufgabenZurPruefung(vorlage)))).flat()
    expect(new Set(pool.map(a => a.id)).size).toBe(480)
    expect(new Set(pool.map(a => a.id))).toEqual(new Set([...bildAufgaben, ...textAufgaben].map(a => a.id)))
    for (const vorlage of vorlagen) {
      const aufgaben = pool.filter(a => a.vorlage === vorlage)
      expect(aufgaben).toHaveLength(120)
      for (const grad of [1, 2, 3]) {
        const liste = aufgaben.filter(a => a.schwierigkeit === grad)
        expect(liste).toHaveLength(40)
        expect(liste.every(a => a.themaId === 'm1' && a.stufe === 1 && Boolean(a.zahl) === (grad === 3))).toBe(true)
      }
    }
    // Die Aufgaben müssen auch ohne Farbe und Kennung unterscheidbar sein.
    const bilder = bildAufgaben.map(a => a.frage + (a.bild?.alt ?? ''))
    expect(new Set(bilder).size).toBe(bildAufgaben.length)
    expect(new Set(textAufgaben.map(a => a.frage)).size).toBe(textAufgaben.length)
  })

  it('prüft Rechenart, Ergebnis, markierte Zahlen und Antwortmöglichkeiten der neuen Textaufgaben', () => {
    const pools = [grundGeschichten().slice(36), grundFragen().slice(36)]
    for (const [i, pool] of pools.entries()) {
      for (const a of pool) {
        const d = a.erklaerung.geschichteMitmach!
        const zahlen = d.satz.match(/\d+/g)!.map(Number)
        expect(new Set(zahlen).size, a.id).toBe(zahlen.length)
        expect(a.frage).not.toMatch(/[\[\]{}]/)
        if (i === 1 && a.schwierigkeit === 3) {
          expect(zahlen).toHaveLength(3)
          zahlen.splice(d.fokus, 1)
        } else {
          expect(zahlen).toHaveLength(2)
          expect(d.fokus).toBeGreaterThanOrEqual(0)
          expect(d.fokus).toBeLessThan(2)
        }
        expect(zahlen).toEqual([d.a, d.b])
        const [x, y] = zahlen
        const ergebnis = { plus: x + y, minus: x - y, mal: x * y, geteilt: x / y }[d.art]
        expect(Number.isInteger(ergebnis) && ergebnis > 0, a.id).toBe(true)
        expect(wert(d.term)).toBe(ergebnis)
        expect(a.antworten[a.richtig].feedback).toContain(`= ${ergebnis}.`)
        if (a.schwierigkeit === 3) {
          expect(a.zahl?.term?.richtig).toBe(d.term)
          for (const f of a.zahl!.term!.fehler) expect(rechnungStimmt(f.term, d.term)).toBe(false)
        } else {
          const antworten = a.antworten.map(o => o.text)
          expect(new Set(antworten).size).toBe(i ? 3 : 4)
          if (i === 0) {
            expect(antworten.filter(o => wert(o) === ergebnis), a.id).toEqual([d.term])
          } else {
            expect(antworten[a.richtig]).toBe(d.fragen![2])
            expect(d.suchfrage).toBe(d.fragen![d.fokus])
          }
        }
      }
    }
  })
})
