import { describe, expect, it } from 'vitest'
import { nebensatzAufgaben, NEBENSATZ_VORLAGEN } from './nebensaetze'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

/** Von Hand aufgeschrieben, nicht aus dem Code übernommen: die Konjunktionen */
const KONJ = [
  'bis weil ob damit wenn obwohl dass als weil obwohl bis dass damit ob wenn als damit weil dass bis ob wenn obwohl als'.split(' '),
  'obwohl weil wenn als damit ob dass bis weil obwohl als wenn damit bis dass ob weil obwohl als wenn damit bis dass ob'.split(' '),
  'als weil|dass wenn|weil ob|bis obwohl|wenn damit|ob weil|obwohl dass|als bis|damit wenn|dass weil|ob wenn|bis damit|weil obwohl|wenn dass|dass als|damit dass|bis ob|obwohl bis|als dass|damit ob|weil wenn|ob obwohl|als weil|dass wenn'.split('|'),
]
const PASST = [
  'weil obwohl damit ob dass bis als wenn weil obwohl damit ob dass bis als wenn weil obwohl damit ob dass bis als wenn'.split(' '),
  'obwohl weil bis ob damit als dass wenn obwohl weil damit ob als dass wenn damit obwohl bis wenn als weil dass ob damit'.split(' '),
  'ob dass wenn als damit ob als obwohl weil ob dass wenn als damit obwohl ob dass damit bis als obwohl wenn wenn ob'.split(' '),
]
/** Von Hand: das letzte Wort jedes Nebensatzes */
const SCHLUSS: Record<string, string[]> = {
  'verbinden-1': 'ist regnet ist hilfst kommt haben hört ist ist bist ist bekommt wird bekommt ist ist ist sind schmeckt blutet finden spiele haben bin'.split(' '),
  'verbinden-2': 'hat ist ist ist reicht bekommt kommt spielst knurrt schmerzt hört ist werden wohnt scheint hat mag fällst kommt singt liegt hat schneidet hat'.split(' '),
  'verbinden-3': 'darf hat haben ist kann habe hat konnte muss wollen kann hat hat hast hat können kann hat ist hat hat hat können habe'.split(' '),
  'mia-3': 'muss hat ist haben kann muss ist dürfen hat sind kann hat hat hast sollte hat kann kann hat ist hat haben können will'.split(' '),
}
/** Von Hand: das Wort, nach dem die Personalform stehen muss */
const WOHIN = 'Durst kaputt traurig Bühne uns tief offen Schlamm Hunger Zeit Gitter Ruhe Zeit tanzen geschnitten warm Bahnhof Hause Fest Ende Nacht Platten Franken Notbremse'.split(' ')
const LEVEL2 = NEBENSATZ_VORLAGEN.filter((v) => v.startsWith('nebensatz2-'))
const liste = (art: string, s: number): Aufgabe[] => nebensatzAufgaben(`nebensatz2-${art}`).filter((a) => a.id.startsWith(`nebensatz2-${art}-${s}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text
const worte = (t: string) => t.toLowerCase().replace(/[.,?!«»:]/g, '').split(/\s+/).sort().join(' ')
const neben = (satz: string, konj: string) => satz.split(`, ${konj} `)[1].replace('.', '')

describe('Haupt- und Nebensätze Level 2', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben, Auswahl immer mit vier Antworten', () => {
    expect(LEVEL2).toHaveLength(4)
    for (const v of LEVEL2) for (const s of [1, 2, 3]) {
      const l = liste(v.split('-')[1], s)
      expect(l.length, `${v} ${s}`).toBe(24)
      expect(new Set(l.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size).toBe(24)
      for (const a of l) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
      }
    }
  })

  it('Konjunktionen antippen: genau die von Hand gesuchten, jedes andere Wort hat einen Tipp', () => {
    KONJ.forEach((l, k) => liste('konjunktion', k + 1).forEach((a, i) => {
      const s = spiel(a, 'sSatz'), gut = spielLoesungS(s), soll = l[i].split(' ')
      expect(loesung(a).toLowerCase().split(', '), a.id).toEqual(soll)
      expect(s.woerter.join(' '), a.id).not.toMatch(/\b(und|oder|aber|denn|sondern)\b/i)
      gut.forEach((g, n) => {
        if (g && soll.length === 1) return
        const p = pruefeSpielS(s, gut.map((y, m) => (m === n ? (y ? '' : '4') : y)))
        expect(p.richtig, a.id).toBe(false)
        expect(p.rueck, `${a.id} ${s.woerter[n]}`).toMatch(g ? /^Ein Wort fehlt noch/ : /gehört zum Verb|mitten im Nebensatz|gehört zum Hauptsatz/)
      })
    }))
  })

  it('Welche Konjunktion passt: Lösung von Hand, weitere passende zählen, falsche bekommen ihren Tipp', () => {
    PASST.forEach((l, k) => liste('passt', k + 1).forEach((a, i) => {
      if (!k) { expect(loesung(a), a.id).toBe(l[i]); return }
      const s = spiel(a, 'sFall'), r = (x: string) => pruefeSpielS(s, [x])
      expect(s.richtig, a.id).toEqual([l[i]])
      expect(r(` ${l[i].toUpperCase()} `).richtig, a.id).toBe(true)
      for (const x of ['weil', 'obwohl', 'damit', 'ob', 'dass', 'wenn', 'als', 'bis', 'denn', 'warum', 'xyz']) if (![l[i], ...s.mehr![0]].includes(x)) {
        expect(r(x).richtig, `${a.id} ${x}`).toBe(false)
        expect(r(x).rueck, `${a.id} ${x}`).not.toContain(`«${l[i]}»`)
      }
      expect(r('denn').rueck).toContain('nicht am Schluss')
      expect(r('warum').rueck).toContain('Fragewort')
    }))
    const da = (nr: number, x: string) => pruefeSpielS(spiel(liste('passt', 2)[nr], 'sFall'), [x]).richtig
    expect([da(1, 'da'), da(14, 'falls'), da(17, 'weil'), da(3, 'dass')]).toEqual([true, true, false, false])
  })

  it('Sätze verbinden und Mia verbessern: gleiche Wörter, Personalform am Schluss, Tipps zu typischen Fehlern', () => {
    for (const [name, l] of Object.entries(SCHLUSS)) {
      const [art, s] = name.split('-')
      liste(art, Number(s)).forEach((a, i) => {
        const konj = /«(\w+)»\.$/.exec(a.frage)?.[1] ?? /, (\w+) /.exec(a.frage)![1], n = neben(loesung(a), konj)
        expect(n.split(' ').at(-1), a.id).toBe(l[i])
        const alt = art === 'mia' ? neben(/«(.+)\.»/.exec(a.frage)![1], konj) : /\. (.+)\.»/.exec(a.frage)![1]
        expect(worte(n), a.id).toBe(worte(alt))
        expect(alt.split(' ').at(-1), a.id).not.toBe(l[i])
        if (!a.spiel) return
        const sp = spiel(a, 'sFall'), r = (x: string) => pruefeSpielS(sp, [x])
        for (const x of [n, `${konj} ${n}.`, loesung(a), ...sp.mehr![0]]) expect(r(x).richtig, `${a.id} ${x}`).toBe(true)
        for (const x of sp.mehr![0]) { expect(worte(x), a.id).toBe(worte(n)); expect(x.split(' ').at(-1)).toBe(l[i]) }
        expect(r(alt).rueck, a.id).toBe(`Alle Wörter sind da. Aber wo steht im Nebensatz die Personalform? Prüfe «${l[i]}».`)
        expect(r(n.split(' ').slice(0, -1).join(' ')).rueck, a.id).toContain('Es fehlt noch etwas')
        expect(r(`${n} heute`).rueck, a.id).toContain('genau die Wörter')
      })
    }
  })

  it('Auswahl: Nur in der gesuchten Antwort steht die Personalform richtig (Verbinden) oder falsch (Mia)', () => {
    for (const a of liste('verbinden', 1)) {
      const v = /^«(.+?)»/.exec(a.antworten[0].feedback!)![1], konj = /«(\w+)»\.$/.exec(a.frage)![1]
      expect(a.antworten.filter((x) => x.text.endsWith(` ${v}.`)).length, a.id).toBe(konj === 'weil' ? 1 : 2)
    }
    for (const a of liste('mia', 1)) for (const [i, x] of a.antworten.entries()) {
      if (i === a.richtig) { const v = /(\S+)»\.$/.exec(x.feedback!)![1]; expect(x.text.endsWith(` ${v}.`), a.id).toBe(false); expect(x.text, a.id).toContain(` ${v} `) } else expect(x.text.endsWith(` ${/«(.+?)»/.exec(x.feedback!)![1]}.`), a.id).toBe(true)
    }
  })

  it('Mia, wohin gehört die Personalform: das Wort von Hand, jedes andere hat einen Tipp', () => {
    liste('mia', 2).forEach((a, i) => {
      const s = spiel(a, 'sSatz')
      expect(loesung(a), a.id).toBe(WOHIN[i])
      s.richtig.forEach((r, n) => { if (!r) expect(pruefeSpielS(s, s.woerter.map((_, m) => (m === n ? '4' : ''))).rueck, a.id).toBe(s.fallen![n]) })
      expect(s.fallen!.filter(Boolean).length, a.id).toBe(s.woerter.length - 1)
    })
  })

  it('Erklärung: die Lösung steht immer zur Wahl, der Tipp nennt sie nicht, und im Hauptsatz kommt nach der Personalform noch etwas', () => {
    for (const v of LEVEL2) for (const a of nebensatzAufgaben(v)) {
      const weg = wortartenWeg(a).slice(0, -1)
      expect(weg.length, a.id).toBeGreaterThan(1)
      for (const k of weg) {
        expect(k.wahl, a.id).toContain(k.richtig)
        expect(new Set(k.wahl).size, a.id).toBe(3 - Number(k.wahl![0] === 'im ersten Teil'))
        expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`)
        if (v === 'nebensatz2-konjunktion' && k.bild?.art === 'teilsaetze') for (const t of k.bild.teile) expect(t.v === t.w.length - 1, `${a.id} ${t.w.join(' ')}`).toBe(/^(weil|wenn|dass|obwohl|als|bis|ob|damit)$/.test(t.w[0]))
      }
    }
  })
})
