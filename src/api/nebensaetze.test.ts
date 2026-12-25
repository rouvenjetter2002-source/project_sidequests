import { describe, expect, it } from 'vitest'
import { nebensatzAufgaben, NEBENSATZ_VORLAGEN } from './nebensaetze'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

/** Von Hand aufgeschrieben, nicht aus dem Code übernommen: alle Personalformen */
const FORMEN = [
  'bleibe bin|lacht ist|trinkt hat|spielen regnet|bellt klingelt|kocht ist|weiss liest|wartet kommt|weint hat|freut sind|trägt scheint|schläft klingelt|nehme kommen|hofft fällt|bleiben haben|lobt üben|singt arbeitet|geht ist|rennen beginnt|glaube kommt|isst hat|schläft kommt|übt spielen|schmilzt steht',
  'regnet spielen|klingelt verschläft|hat springt|hielt stiegen|bleibt hofft kommt|sah strahlte|ist decken|rennt überrascht|hilfst sind|erzählt hatte war|war rutschte|war lachte|bläst fliegt|machen warten sind|ausging schrie|zielt gewinnt|steht wollen|ist halten|spricht hören|öffnete sah war|aufhört sitzen|vergass teilte|ankamen schien|weiss schimpft komme',
  'hat ist|will sind|haben dürfen|habe habe|hat kann|wird sieht|hat müssen|hat kann|hat sind|möchte ist|ist war|hast darfst|hat hat|hat ist|müssen hat|wollte ist|hat ist|werde sind|hat werden|ist haben|hat kann|hat ist|haben hat|konnte hat',
]
/** Von Hand gezählt: Teilsätze */
const ANZAHL = ['2 1 2 2 1 2 2 1 2 2 1 2 2 1 2 2 1 2 2 1 2 2 1 2', '1 2 1 2 1 2 1 2 1 2 1 2 1 2 1 2 1 2 1 2 1 2 1 2', '3 1 2 3 1 2 3 1 2 3 1 2 3 1 2 3 1 2 3 1 2 3 1 2']
/** Von Hand: H Hauptsatz, N Nebensatz, in der Reihenfolge der Karten */
const KOERBE = 'HNNH NHHN NHHN HHNH NNHN HHNN HNNH HNNN HHNH NNHH HNHN NNNH HHHN NHNH HNHN NNHN HHNN HHNH NNHH HNHN NHNH HNNN HHNH NNHH'.split(' ')
/** Von Hand: Steht der Nebensatz vorne oder hinten? */
const ORT = 'vhvhvhvhvhvhvhvhvhvhvhvh'
/** Von Hand: s Schluss, z zweite, e erste Stelle */
const STELLE = 'szeszeszeszeszeszeszesze'.split('')
const STELLE_SCHWER = 'war bekommt können bleibt ist haben kommt musst kann schreibe schaut mussten hat haben ist gab ist hat war wollen muss ist ist sind'.split(' ')
const NAME: Record<string, string> = { s: 'am Schluss', z: 'an zweiter Stelle', e: 'an erster Stelle' }
const LEVEL1 = NEBENSATZ_VORLAGEN.filter((v) => v.startsWith('nebensatz1-'))
const liste = (art: string, s: number): Aufgabe[] => nebensatzAufgaben(`nebensatz1-${art}`).filter((a) => a.id.startsWith(`nebensatz1-${art}-${s}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text
const EINLEITER = /^(weil|wenn|dass|obwohl|als|bis) /i

describe('Haupt- und Nebensätze Level 1', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben, Auswahl immer mit vier Antworten', () => {
    for (const v of LEVEL1) for (const s of [1, 2, 3]) {
      const l = liste(v.split('-')[1], s)
      expect(l.length, `${v} ${s}`).toBe(24)
      expect(new Set(l.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size).toBe(24)
      for (const a of l) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
      }
    }
  })

  it('Personalformen: genau die von Hand gesuchten, jedes andere Wort und jede fehlende Form hat einen Tipp', () => {
    FORMEN.forEach((t, k) => liste('formen', k + 1).forEach((a, i) => {
      const s = spiel(a, 'sSatz'), gut = spielLoesungS(s), soll = t.split('|')[i].split(' ')
      expect(loesung(a).split(', '), a.id).toEqual(soll)
      gut.forEach((g, n) => {
        const p = pruefeSpielS(s, gut.map((y, m) => (m === n ? (y ? '' : '10') : y)))
        expect(p.richtig, a.id).toBe(false)
        expect(p.rueck, `${a.id} ${s.woerter[n]}`).toMatch(g ? /^Bis hier stimmt es/ : /kein Verb|bleibt immer gleich/)
        for (const f of soll) expect(p.rueck, a.id).not.toContain(`«${f}»`)
      })
    }))
    const x = liste('formen', 3)[0], s = spiel(x, 'sSatz')
    expect(pruefeSpielS(s, s.woerter.map((w) => (w === 'gelacht,' ? '10' : ''))).rueck).toContain('«gelacht» gehört zum Verb, aber es bleibt immer gleich')
  })

  it('Zählen: die Zahl stimmt, Ziffer und Wort gelten, der Komma-Tipp kommt nur bei Aufzählungen', () => {
    const wort: Record<string, string> = { 1: 'eins', 2: 'zwei', 3: 'Drei' }
    ANZAHL.forEach((t, k) => liste('anzahl', k + 1).forEach((a, i) => {
      const n = t.split(' ')[i], s = spiel(a, 'sFall'), r = (x: string) => pruefeSpielS(s, [x])
      expect(s.richtig, a.id).toEqual([n])
      expect(r(wort[n]).richtig, a.id).toBe(true)
      for (let z = 0; z < 11; z++) if (z !== Number(n)) { expect(r(String(z)).richtig).toBe(false); expect(r(String(z)).rueck).not.toMatch(/\d/) }
      const kommas = a.frage.length && s.satz.split(',').length - 1
      if (kommas + 1 > Number(n)) expect(r(String(kommas + 1)).rueck, a.id).toContain('Nicht jedes Komma')
      else expect(r(String(Number(n) + 1)).rueck, a.id).toContain('So viele Personalformen')
    }))
  })

  it('Hauptsatz oder Nebensatz: Wahl, Körbe und ganzer Nebensatz', () => {
    for (const a of liste('welcher', 1)) {
      const neben = a.frage.includes('Nebensatz')
      expect(a.antworten.filter((x) => EINLEITER.test(x.text)).length, a.id).toBe(neben ? 1 : 3)
      expect(EINLEITER.test(loesung(a)), a.id).toBe(neben)
    }
    liste('welcher', 2).forEach((a, i) => {
      const s = spiel(a, 'sKoerbe')
      expect(s.richtig.map((r) => 'HN'[r]).join(''), a.id).toBe(KOERBE[i])
      s.richtig.forEach((r, k) => expect(EINLEITER.test(s.karten[k]), a.id).toBe(r === 1))
    })
    liste('welcher', 3).forEach((a, i) => {
      const s = spiel(a, 'sSatz'), teile = s.woerter.join(' ').replace('.', '').split(', '), gut = spielLoesungS(s), n = ORT[i] === 'v' ? 0 : 1
      expect(teile.length, a.id).toBe(2)
      expect(loesung(a), a.id).toBe(teile[n])
      expect(EINLEITER.test(teile[n]), a.id).toBe(true)
      const erst = gut.indexOf('28'), fremd = gut.indexOf('')
      expect(pruefeSpielS(s, gut.map((_, k) => (k === erst ? '28' : ''))).rueck, a.id).toContain('gehört noch mehr')
      expect(pruefeSpielS(s, gut.map((g, k) => (k === fremd ? '28' : g))).rueck, a.id).toContain('gehört zum anderen Teilsatz')
    })
  })

  it('Stelle der Personalform: von Hand bestimmt, und nie stimmen zwei Antworten', () => {
    liste('stelle', 1).forEach((a, i) => {
      expect(loesung(a), a.id).toBe(NAME[STELLE[i]])
      const [, teil, v] = /^«(.+)» Wo steht die Personalform «(.+)»\?$/.exec(a.frage)!, w = teil.split(' ')
      expect(w.indexOf(v) === w.length - 1, a.id).toBe(STELLE[i] === 's')
      expect(w.indexOf(v) === 0, a.id).toBe(STELLE[i] === 'e')
      if (STELLE[i] === 's') expect(w.length, a.id).toBeGreaterThan(4)
    })
    for (const a of liste('stelle', 2)) {
      const s = spiel(a, 'sKoerbe'), v = /«(.+)»/.exec(a.frage)![1]
      expect(s.karten.length).toBe(4)
      expect(new Set(s.karten).size, a.id).toBe(4)
      s.karten.forEach((k, i) => expect(s.richtig[i], `${a.id} ${k}`).toBe(k.startsWith(`${v} `) ? 0 : k.endsWith(` ${v}`) ? 2 : 1))
      s.karten.forEach((k, i) => expect(EINLEITER.test(k), a.id).toBe(s.richtig[i] === 2))
    }
    liste('stelle', 3).forEach((a, i) => {
      const s = spiel(a, 'sSatz')
      expect(loesung(a), a.id).toBe(STELLE_SCHWER[i])
      expect(a.frage, a.id).toContain(i % 2 ? 'im Hauptsatz' : 'im Nebensatz')
      expect(s.fallen!.filter((f) => f.includes('aber im anderen Teilsatz')).length, a.id).toBe(2)
    })
  })

  it('Im Hauptsatz kommt nach der Personalform noch etwas, wenn das Kind den Nebensatz daran erkennt', () => {
    for (const art of ['welcher', 'stelle']) for (const a of liste(art, 3)) {
      const k = wortartenWeg(a).at(-2)!.bild
      if (k?.art !== 'teilsaetze') throw new Error(a.id)
      for (const t of k.teile) expect(t.v === t.w.length - 1, `${a.id} ${t.w.join(' ')}`).toBe(EINLEITER.test(t.w.join(' ')))
    }
  })

  it('Erklärung: die Lösung steht immer zur Wahl, der Tipp nennt sie nicht, und jedes Bild zeigt die ganze Aufgabe', () => {
    for (const v of LEVEL1) for (const a of nebensatzAufgaben(v)) for (const k of wortartenWeg(a).slice(0, -1)) {
      expect(k.wahl, a.id).toContain(k.richtig)
      expect(new Set(k.wahl).size, a.id).toBe(k.wahl!.length)
      expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`)
      if (k.bild?.art === 'teilsaetze') for (const t of k.bild.teile) expect(t.v, a.id).toBeGreaterThanOrEqual(0)
      else expect(k.bild?.art, a.id).toBe('glieder')
    }
  })
})
