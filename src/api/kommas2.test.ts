import { describe, expect, it } from 'vitest'
import { kommaAufgaben, KOMMA_VORLAGEN as ALLE } from './kommas'
import { pruefeSpielS, spielLoesungS, spielTextS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

const VORLAGEN = ALLE.filter((v) => v.startsWith('komma2'))
/** Von Hand aufgeschrieben, nicht aus dem Code übernommen: das Wort vor jedem Komma */
const VOR_KOMMA: Record<string, string[]> = {
  'gruppen-1': 'duscht Schuhe laut Brot Wiese Sofa Bruder Messer Tür Blumen Brücke Velo laut Bern Mehl Socken Wort Montag Dach Sonne Eier Hände See an'.split(' '),
  'gruppen-2': ['Bett Schrank', 'auf duscht', 'Kleid Socken', 'Gras sich', 'Bett Tisch', 'Zug Schiff', 'Brett Löcher', 'Bach Bäumen', 'Äpfel Brot', 'hoch aus', 'Strand Palme', 'Auge Verband', 'Aufgaben Klavier', 'Schwerter Skelett', 'Hammer Nagel', 'Tal vorbei', 'Puzzle Bücher', 'Ästen Schalen', 'Kino Kasse', 'Kühe Schweine', 'Fische Trauben', 'Peru Kenia', 'Augen zwanzig', 'Hut Tücher'],
  'gruppen-3': ['Bruder Wald', 'Papa Ball', 'Hefte Mappe', 'Mann Tauben', 'Frühling See', 'Maske hinauf', 'Klasse Kirche', 'Bruder Karte', 'Fuchs Strasse', 'Pinsel Tiere', 'Sara Floss', 'Kinder Dorf', 'Montag Halle', 'Wind Kühen', 'Tisch Ball', 'Schwester Zelt', 'Zwiebeln Suppe', 'Wolken Fest', 'Koch Küche', 'Clown Tricks', 'Nacht Glocken', 'Schiff Thun', 'Mutter Bild', 'König Tor'],
  'gegensatz-1': 'klein warm kurz heute müde Tim heiss blau alt Tee klein Montag steil Klavier dick Korb teuer Genf hart Farbe stark Fuss alt Heft'.split(' '),
  'gegensatz-2': 'lustig steil Kino Deutsch hungrig Palme Hund chaotisch Samstagabend Socken sauber Strand Suppe dunkel Schwester Käfer rostig Brücke schnell kurz Olten Bilder wild Computer'.split(' '),
  'gegensatz-3': ['Tim Ben', 'klein alt', 'Mehl Zucker', 'gross schön', 'Tennis Hockey', 'streng genau', 'Montag Mittwoch', 'lang anstrengend', 'Reis Kartoffeln', 'riesig gefährlich', 'Koch Fahrer', 'alt klein', 'Morgen Abend', 'kurz hart', 'Schlüssel Heft', 'lang kalt', 'Auto Zug', 'alt schwer', 'Pferde Katzen', 'hässlich schmutzig', 'Bern Zürich', 'trocken schief', 'heute übermorgen', 'lang schwierig'],
}
/** Diese ersten Adjektive verlangen ein Komma, von Hand aus den Sätzen der dritten Stufe */
const PROBE_3 = ['mutiges', 'enger treuen', 'hohen', 'heisser scharfe', 'zerknitterten', 'nasse eitler', 'gute', 'nassen glatter', 'schweren', 'ruhigen schiefen', 'scharfe', 'freundliche kurze', 'morsche', 'fairer hellen', 'rostigen', 'stiller dichtes', 'tiefe', 'krummen klare', 'schlauer', 'sauren kühlen', 'lautes', 'weichen langweiliger', 'ruhige', 'giftige langen']
const liste = (name: string): Aufgabe[] => kommaAufgaben(`komma2-${name.split('-')[0]}`).filter((a) => a.id.startsWith(`komma2-${name}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text

describe('Kommasetzung Level 2', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben, Auswahl immer mit vier Antworten und Rückmeldung', () => {
    expect(VORLAGEN).toHaveLength(4)
    for (const v of VORLAGEN) for (const s of [1, 2, 3]) {
      const x = liste(`${v.split('-')[1]}-${s}`)
      expect(x.length, `${v} ${s}`).toBe(24)
      expect(new Set(x.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size).toBe(24)
      for (const a of x) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else { expect(new Set(a.antworten.map((y) => y.text)).size, a.id).toBe(4); a.antworten.forEach((y, i) => { if (i !== a.richtig) expect(y.feedback, `${a.id} ${y.text}`).toBeTruthy() }) }
      }
    }
  })

  it('Die Kommas stehen dort, wo sie von Hand gesetzt wurden, jedes falsche und jedes fehlende bekommt einen Tipp', () => {
    for (const [name, soll] of [...Object.entries(VOR_KOMMA), ['probe-3', PROBE_3] as const]) liste(name).forEach((a, i) => {
      const s = spiel(a, 'sStriche'), gut = spielLoesungS(s)
      expect(s.richtig.map((k) => s.woerter[k]).join(' '), a.id).toBe(soll[i])
      s.woerter.slice(0, -1).forEach((wort, k) => {
        if (s.neu?.includes(k + 1)) return
        const p = pruefeSpielS(s, gut.map((y, m) => (m === k ? (y ? '' : '1') : y)))
        expect(p.richtig, `${a.id} ${wort}`).toBe(false)
        expect(p.rueck, `${a.id} ${wort}`).toBeTruthy()
      })
    })
  })

  it('Und-Probe: Auswahl abwechselnd mit und ohne Komma, in den Körben liegen fünf verschiedene Karten', () => {
    liste('probe-1').forEach((a, i) => expect(loesung(a).startsWith(i % 2 ? 'Nein, denn «' : 'Ja, denn «'), a.id).toBe(true))
    /* Zahlwörter, Reihenfolge und Herkunft: nie ein Komma */
    const nie = /\b(zwei|drei|vier|fünf|sechs|sieben|viele|einige|mehrere|wenige|einzige|letzten?|nächsten|ersten?|erster|erstes|zweiten?|dritten?) |(ische[nrs]?|deutsches|elektrische|digitale|eiserner) /
    for (const a of liste('probe-2')) {
      const s = spiel(a, 'sKoerbe')
      expect(new Set(s.karten).size, a.id).toBe(5)
      s.karten.forEach((k, i) => expect(nie.test(k.replace(/frische (?!ital)/, '')), `${a.id} ${k}`).toBe(s.richtig[i] === 1))
    }
  })

  it('Welcher Satz stimmt: Komma nur vor «aber» und «sondern»', () => {
    for (const a of liste('welche-1')) expect((loesung(a).match(/,/g) ?? []).length, a.id).toBe(/, (aber|sondern) /.test(loesung(a)) ? 1 : 0)
    for (const a of liste('welche-1')) if (/ (aber|sondern) /.test(loesung(a))) expect(loesung(a), a.id).toContain(',')
  })

  it('Wort einsetzen: jedes der zwei anderen Wörter bekommt einen Tipp', () => {
    liste('welche-2').forEach((a, i) => {
      const s = spiel(a, 'sFall'), soll = ['aber', 'sondern', 'und'][i % 3]
      expect(s.richtig, a.id).toEqual([soll])
      expect(s.satz.includes(', □'), a.id).toBe(soll !== 'und')
      expect(s.satz, a.id).not.toMatch(/[_#]/)
      for (const wort of ['und', 'aber', 'sondern', 'oder']) if (wort !== soll) { const p = pruefeSpielS(s, [wort]); expect(p.richtig).toBe(false); expect(p.rueck, a.id).toBeTruthy(); expect(p.rueck.replace('«und», «aber» oder «sondern»', ''), a.id).not.toContain(`«${soll}»`) }
    })
  })

  it('Zwei Sätze verbinden: Kommas zählen, jeder Fehler bekommt den passenden Tipp', () => {
    liste('welche-3').forEach((a, i) => {
      const s = spiel(a, 'sFall'), u = s.umstellen!, [x, y] = u.paar!.teile, p = (t: string) => pruefeSpielS(s, [t]), art = i % 4
      const baue = (m: string, n: string) => [`${m}, aber ${n}`, `nicht ${m}, sondern ${n}`, `nicht nur ${m}, sondern auch ${n}`, `sowohl ${m} als auch ${n}`][art], gut = baue(x, y)
      for (const t of [gut, `${gut}.`, gut.replace(',', ' ,'), `${u.vorn} ${gut}.`, ...(art === 1 ? [] : [baue(y, x)])]) expect(p(t).richtig, `${a.id} ${t} ${p(t).rueck}`).toBe(true)
      const falsch: [string, RegExp][] = art === 3
        ? [[gut.replace(' als', ', als'), /ein Komma\?/], [`${x} als auch ${y}`, /«sowohl»/], [`sowohl ${x} und ${y}`, /«und» braucht es hier nicht/]]
        : [[gut.replace(',', ''), /fehlt noch ein Satzzeichen/], [gut.replace(/, (\S+)/, ' $1,'), /steht noch nicht richtig/], [`${gut} Banane`, /banane/], [gut.replace(/, .*/, ''), /Verbinde|beide Stücke/]]
      if (art === 1) falsch.push([baue(y, x), /Reihenfolge/])
      for (const [t, tipp] of falsch) { expect(p(t).richtig, `${a.id} ${t}`).toBe(false); expect(p(t).rueck, `${a.id} ${t}`).toMatch(tipp); expect(p(t).rueck).not.toContain(gut) }
      expect(spielTextS(s, spielLoesungS(s)), a.id).toBe(`${u.vorn} ${gut}.`)
    })
  })

  it('jede Aufgabe hat eine Erklärung zum Mitmachen, jedes Bild beginnt dort, wo das letzte aufhörte', () => {
    for (const v of VORLAGEN) for (const a of kommaAufgaben(v)) {
      const karten = wortartenWeg(a)
      expect(karten.length, a.id).toBeGreaterThan(1)
      karten.forEach((k, i) => {
        if (k.wahl) { expect(k.wahl, a.id).toContain(k.richtig); expect(k.wahl.length, `${a.id} ${k.titel}`).toBeGreaterThan(1); expect(new Set(k.wahl).size, `${a.id} ${k.titel} ${k.wahl}`).toBe(k.wahl.length); expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`) }
        const vor = i ? karten[i - 1].bild : undefined
        if (vor?.art === 'aufzaehlung' && k.bild?.art === 'aufzaehlung' && JSON.stringify(vor.woerter) === JSON.stringify(k.bild.woerter)) expect(k.bild.vor, `${a.id} ${i}`).toEqual(vor.nach)
      })
    }
  })
})
