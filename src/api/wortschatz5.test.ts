import { describe, expect, it } from 'vitest'
import { wortartenWeg } from './wortarten'
import { wortschatzAufgaben } from './wortschatz'
import { pruefeSpielS, type SpracheSpiel } from './spracheSpiel'
import type { Aufgabe } from './types'

/** Die Lösungen, hier noch einmal von Hand aufgeschrieben (nicht aus dem Code übernommen) */
const WAHL: Record<string, string> = {
  ober1: 'Werkzeuge Möbel Kleider Früchte Gemüse Fahrzeuge Vögel Fische Insekten Farben Blumen Getränke Geschirr Besteck Schmuck Sportarten Berufe Monate Wochentage Jahreszeiten Körperteile Spielsachen Verwandte Länder',
  verb1: 'schleicht stampft rast hinkt kriecht hüpft spaziert flieht flüstert brüllt murmelt schluchzt jubelt gähnt kichert knabbert späht schnarcht funkelt tropft knackt summt knurrt balanciert',
  genau3: 'summen schlendern schleichen schleppen nippen schlürfen knabbern starren zwinkern murmeln flüstern kichern jubeln jammern prahlen kritzeln hinken stapfen schnarchen keuchen seufzen streicheln kneten schnuppern',
}
const GETIPPT: Record<string, string> = {
  ober: 'Bäume Blumen Haustiere Musikinstrumente Vögel Fische Insekten Obst Formen Farben Sprachen Städte Flüsse Länder Seen Erdteile Feiertage Berufe Krankheiten Schuhe Metalle Zahlen Sportarten Kleider',
  verb: 'flüstert schleicht rast ruft kichert knabbert rennt humpelt kriecht starrt schnarcht heult tropft spaziert bellt miaut schleudert umarmt nippt kritzelt blinkt bettelt klettert lügt',
}
const VERBEN3 = {
  ging: { Dieb: 'schlich', Lena: 'rannte', wunden: 'hinkte', Baby: 'krabbelte', wütende: 'stampfte', Oma: 'spazierte', Affe: 'kletterte', Frosch: 'hüpfte', Balken: 'balancierte', Schnee: 'stapfte', Forelle: 'schwamm', Musik: 'tanzte' },
  sagte: { Psst: 'flüsterte', Tor: 'jubelte', spät: 'fragte', acht: 'antwortete', Hilfe: 'schrie', Bauch: 'jammerte', Beste: 'prahlte', Eis: 'bettelte', Dieb: 'log', glatt: 'warnte', Koch: 'erklärte', Vase: 'gestand' },
  tönte: { Hund: 'bellte', Biene: 'summte', Feuer: 'knisterte', Donner: 'grollte', Öffnen: 'quietschte', Geschirr: 'klapperte', Glocke: 'läutete', Schlange: 'zischte', Löwe: 'brüllte', Schwein: 'grunzte', Wecker: 'klingelte', Regen: 'prasselte' },
} as const
/** Was wirklich zu jeder Frage passt. Alles andere muss falsch sein */
const PASST: Record<string, string> = {
  hören: 'kichern seufzen schnarchen niesen husten schmatzen klatschen', langsam: 'schleichen schlendern trödeln bummeln spazieren kriechen', Mund: 'kauen pfeifen küssen flüstern schlürfen lecken schmatzen',
  Augen: 'blinzeln starren zwinkern gucken spähen', Händen: 'klatschen winken kneten streicheln tippen kritzeln', Beinen: 'stampfen hinken rennen hüpfen schleichen schlendern', traurig: 'weinen schluchzen trauern heulen', laut: 'brüllen schreien kreischen poltern',
}

const liste = (art: string, s: number): Aufgabe[] => wortschatzAufgaben(`wortschatz5-${art}`).filter((a) => a.id.startsWith(`wortschatz5-${art}-${s}-`))
const spiel = (a: Aufgabe) => a.spiel as SpracheSpiel
const plan = (a: Aufgabe) => { const s = spiel(a); if (s.art !== 'sPlan') throw new Error(a.id); return s }
const TYPEN = ['ober', 'ordnen', 'verb', 'genau']
/** Karte k liegt auf Feld f. Karten ohne Feld liegen noch unten */
const gelegt = (karten: string[], reihe: number[]) => karten.map((_, k) => (reihe.includes(k) ? String(reihe.indexOf(k)) : ''))

describe('Wortschatz Level 5', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben', () => {
    for (const t of TYPEN) for (const s of [1, 2, 3]) {
      const l = liste(t, s)
      expect(l.length).toBe(24)
      expect(new Set(l.map((a) => a.frage + JSON.stringify(a.spiel ?? ''))).size).toBe(24)
    }
  })

  it('Auswahl: die Lösung stimmt mit der eigenen Liste überein, und kein Tipp nennt sie', () => {
    for (const [k, t] of Object.entries(WAHL)) liste(k.slice(0, -1), Number(k.slice(-1))).forEach((a, i) => {
      const soll = t.split(' ')[i]
      expect(a.antworten[a.richtig].text).toBe(soll)
      expect(new Set(a.antworten.map((x) => x.text)).size).toBe(4)
      a.antworten.forEach((x, n) => { if (n !== a.richtig) expect(x.feedback.toLowerCase().split(/[^a-zäöü]+/), a.id).not.toContain(soll.toLowerCase()) })
    })
  })

  it('Eintippen: die Lösung zählt, falsche Wörter nie, und der Tipp nennt die Lösung nicht', () => {
    for (const [k, t] of Object.entries(GETIPPT)) liste(k, 2).forEach((a, i) => {
      const s = spiel(a), soll = t.split(' ')[i]
      if (s.art !== 'sFall') throw new Error(a.id)
      expect(pruefeSpielS(s, [soll]).richtig, a.id).toBe(true)
      for (const e of [...Object.keys(s.verb![0] ?? {}), 'xyz']) {
        const p = pruefeSpielS(s, [e])
        expect(p.richtig, `${a.id} ${e}`).toBe(false)
        expect(p.rueck.toLowerCase().split(/[^a-zäöü]+/), `${a.id} ${e}`).not.toContain(soll.toLowerCase())
      }
    })
  })

  it('Ordnen: nur die richtige Reihe zählt, umgekehrt und vertauscht geben einen eigenen Tipp', () => {
    for (const s of [1, 2, 3]) for (const a of liste('ordnen', s)) {
      const p = plan(a), r = p.loesungen[0]
      expect(r.length, a.id).toBe(s + 2)
      expect(pruefeSpielS(p, gelegt(p.karten, r)).richtig, a.id).toBe(true)
      expect(pruefeSpielS(p, gelegt(p.karten, [...r].reverse())).rueck).toContain('am falschen Ende')
      const tausch = [r[1], r[0], ...r.slice(2)], q = pruefeSpielS(p, gelegt(p.karten, tausch))
      expect(q.richtig, a.id).toBe(false)
      expect(q.rueck).toContain(`Vergleiche «${p.karten[r[1]]}» und «${p.karten[r[0]]}»`)
      expect(p.karten.map((_, k) => k), a.id).not.toEqual(r)
    }
  })

  it('Drei Lücken: jedes Verb gehört in genau einen Satz, der Tipp zeigt auf den falschen Satz', () => {
    for (const a of liste('verb', 3)) {
      const p = plan(a), statt = /«(\w+)»/u.exec(a.frage.replace('ö', 'oe'))![1].replace('oe', 'ö') as keyof typeof VERBEN3
      const soll = p.satz!.split('\n').map((z) => { const t = Object.entries(VERBEN3[statt]).filter(([w]) => z.includes(w)); expect(t.length, `${a.id} ${z}`).toBe(1); return t[0][1] })
      const r = soll.map((w) => p.karten.indexOf(w as string))
      expect(p.loesungen, a.id).toEqual([r])
      expect(p.karten.length).toBe(4)
      expect(pruefeSpielS(p, gelegt(p.karten, r)).richtig).toBe(true)
      const q = pruefeSpielS(p, gelegt(p.karten, [r[0], r[2], r[1]]))
      expect(q.richtig).toBe(false)
      expect(q.rueck, a.id).toContain('zweiten Satz')
      const uebrig = [0, 1, 2, 3].find((k) => !r.includes(k))!
      expect(pruefeSpielS(p, gelegt(p.karten, [uebrig, r[1], r[2]])).rueck).toMatch(/kein/)
    }
  })

  it('Antippen: genau die passenden Verben zählen', () => {
    for (const a of liste('genau', 2)) {
      const p = spiel(a) as unknown as { woerter: string[] }, wort = Object.keys(PASST).find((w) => a.frage.includes(w))!, ja = p.woerter.filter((k) => PASST[wort].split(' ').includes(k))
      expect(a.antworten[a.richtig].text.split(', ').sort(), a.id).toEqual([...ja].sort())
      expect(ja.length).toBeGreaterThan(1)
      expect(ja.length).toBeLessThan(4)
    }
  })

  it('Erklärungen: jede Karte hat verschiedene Antworten, die richtige ist dabei', () => {
    for (const t of TYPEN) for (const s of [1, 2, 3]) for (const a of liste(t, s)) {
      const karten = wortartenWeg(a)
      expect(JSON.stringify(karten) + JSON.stringify(a)).not.toContain('undefined')
      for (const k of karten.slice(0, -1)) {
        if (k.art !== 'wahl') throw new Error(a.id)
        expect(new Set(k.wahl).size, a.id).toBe(k.wahl!.length)
        expect(k.wahl, a.id).toContain(k.richtig)
      }
    }
  })
})
