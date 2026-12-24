import { describe, expect, it } from 'vitest'
import { pruefeSpielS, spielLoesungS, spielTextS, type SpracheSpiel } from './spracheSpiel'
import { wortschatzAufgaben } from './wortschatz'
import { wortartenWeg } from './wortarten'

type Fall = Extract<SpracheSpiel, { art: 'sFall' }>
type Satz = Extract<SpracheSpiel, { art: 'sSatz' }>
type Plan = Extract<SpracheSpiel, { art: 'sPlan' }>
const VORLAGEN = ['wortschatz3-fremd', 'wortschatz3-stamm', 'wortschatz3-passend', 'wortschatz3-bauen']
const [FREMD, STAMM, PASSEND, BAUEN] = VORLAGEN
const von = (v: string, s: number) => wortschatzAufgaben(v).filter((a) => a.schwierigkeit === s)
const liste = (t: string) => t.trim().split(/\s+/)
const ohneUmlaut = (w: string) => w.toLowerCase().replace(/[äöü]/g, (c) => ({ ä: 'a', ö: 'o', ü: 'u' })[c]!)

/* Von Hand, unabhängig vom Code */
const FREMDE = [
  '', 'Farbe Spiegel Bach Laus leise Schrei sinken schwindeln Knochen Turm Wolle schlau kauen fremd Haut Garn Wespe Socke Boot Liste reich Pult Kleid Tinte',
  'Zahn Finger Hang krank Glocke Wurst Frosch Dackel Strecke Park Ritter Klee Stirn warm fertig Klasse dunkel klein Schmuck Ruder braun Arzt Regen heiss',
  'leer füllen Ware falten See näher reissen heissen bieten Bett Mitte stehlen Stiel schief Tonne Kammer Mutter Ratte Hütte Ziege Wiese Schuld Ente wachsen',
].map(liste)
const STAEMME = [
  '', 'spiel trink fisch sport sand schul brems lern fest wind stein tier wald zeichn pflanz milch tisch farb blitz rauch schraub geld frag lach',
  'back haus lauf kraft angst zahn traum baum ball zahl kampf druck tag jahr mund stadt fuss land nacht wunsch sturm luft loch koch',
].map(liste)
/** Level 3 schwer: Verb und seine drei Verwandten */
const FAMILIEN = `fliegen Flug Flügel Fliege|singen Gesang Sängerin Singvogel|springen Sprung Sprungbrett Springseil|ziehen Zug Anzug umziehen|trinken Getränk betrunken Trinkglas|binden Band Verband Bindfaden|brechen Bruch zerbrechlich Einbrecher|schreiben Schrift Schreiber Unterschrift|sprechen Sprache Gespräch Sprecherin|schneiden Schnitt Schneiderin Abschnitt|schiessen Schuss Geschoss Torschuss|giessen Guss Regenguss Giesskanne|fliessen Fluss flüssig Flüssigkeit|schliessen Schloss Schluss Schlüssel|geben Gabe Aufgabe angeben|helfen Hilfe hilflos Helferin|werfen Wurf Würfel Einwurf|stehen Stand aufstehen Verstand|nehmen Ausnahme Teilnehmer wegnehmen|sitzen setzen Sitzplatz Besitzer|liegen Lage Liegestuhl Unterlage|treten Tritt betreten Auftritt|reiten Ritt Ausritt Reiterin|beissen Biss bissig zerbeissen`.split('|').map(liste)
const PASST = [
  '', 'Fahrer Spielplatz Koch schläfrig Lesebuch Schreibtisch Schwimmbad Turnerin Wohnung freundlich windig Backofen Zahnbürste Gärtner Sängerin Putzlappen Schulsack Lehrerin Regenschirm schmutzig Wanderung mutig Fischer Baustelle',
  'Bäcker Läufer Fahrerin Spieler Retter Arbeiter Reiterin Besucher Erfinder Finder Sammlung Hoffnung Sitz Ausstellung Verletzung Klebstoff Feier Frage essbar schmerzhaft geduldig eisig hungrig bewölkt',
  'Flug Sprung Zug Getränk Schrift Schnitt Gesang Sprache Hilfe Fluss Schlüssel Bruch Wurf Biss Ritt Ausnahme Aufgabe Stand Lage Schuss Verband Auftritt flüssig Frost',
].map(liste)
const GEBAUT = [
  '', 'Leser Raucher Fischer Wanderer denkbar trinkbar dehnbar heilbar zahnlos ziellos schlaflos windig schleimig haarig unschön unklar untreu unecht unreif Messung Leitung Gesundheit Heiterkeit Neuheit',
  'Verkäufer Tänzer Räuber Jäger Wähler Träumer Schwimmer Gewinner Verlierer Zuschauer Lügner Redner Helfer Mieter Musiker Drucker Wecker Rechner Öffner Bohrer Ordnung Verspätung Begrüssung Entdeckung',
  'unlesbar unzertrennlich unhörbar unsichtbar unglaublich unvergesslich unbezahlbar unbrauchbar unlösbar unheilbar unbesiegbar unerreichbar unzerbrechlich undenkbar untrinkbar unverständlich unbewohnbar unverwechselbar unberechenbar unermesslich unbeschreiblich unerträglich unzerstörbar unüberhörbar',
].map(liste)

describe('Wortschatz und Wortbildung, Level 3', () => {
  it('hat vier Vorlagen mit je 24 verschiedenen Aufgaben pro Schwierigkeit', () => {
    for (const v of VORLAGEN) for (const s of [1, 2, 3]) {
      const l = von(v, s)
      expect(l, `${v} ${s}`).toHaveLength(24)
      expect(new Set(l.map((a) => a.erklaerung!.kontrolle + (a.spiel ? '' : a.antworten!.map((x) => x.text).sort().join()))).size, `${v} ${s}`).toBe(24)
    }
  })
  it('Wer gehört nicht dazu? Nur das fremde Wort hat einen anderen Stamm', () => {
    for (const s of [1, 2, 3]) von(FREMD, s).forEach((a, i) => {
      const w = a.antworten!.map((x) => x.text), stamm = ohneUmlaut(/Stamm «([^»]+)»/.exec(a.erklaerung!.kontrolle!)![1])
      expect(w[0]).toBe(FREMDE[s][i])
      expect(new Set(w).size, a.id).toBe(4)
      if (s < 3) expect(ohneUmlaut(w[0]).includes(stamm), a.id).toBe(false)
      for (const x of w.slice(1)) expect(ohneUmlaut(x).includes(stamm), `${a.id} ${x}`).toBe(true)
    })
  })
  it('Den Stamm finden: In jedem Wort ist genau der Stamm angemalt', () => {
    for (const s of [1, 2]) von(STAMM, s).forEach((a, i) => {
      const sp = a.spiel as Satz
      expect(sp.reihen, a.id).toHaveLength(3)
      sp.reihen!.forEach((ab, r) => {
        const bis = sp.reihen![r + 1] ?? sp.woerter.length
        expect(ohneUmlaut(sp.woerter.slice(ab, bis).filter((_, k) => sp.richtig[ab + k]).join('')), `${a.id} ${r}`).toBe(STAEMME[s][i])
      })
      expect(pruefeSpielS(sp, sp.richtig).richtig).toBe(true)
      expect(spielTextS(sp, sp.richtig)).toContain(STAEMME[s][i].slice(1))
      if (s === 2) expect(/[äöü]/.test(sp.woerter.join('')), a.id).toBe(true)
    })
    von(STAMM, 3).forEach((a, i) => {
      const sp = a.spiel as Satz
      expect(a.frage).toContain(`«${FAMILIEN[i][0]}»`)
      expect(sp.woerter.filter((_, k) => sp.richtig[k]).sort(), a.id).toEqual(FAMILIEN[i].slice(1).sort())
      expect(sp.woerter).toHaveLength(5)
    })
  })
  it('Den Stamm finden: Der Tipp nennt das Wort mit dem Fehler', () => {
    const sp = von(STAMM, 2)[0].spiel as Satz, tipp = (t: string) => pruefeSpielS(sp, [...t].map((c) => (c === 's' ? '18' : ''))).rueck
    expect(sp.woerter.join('')).toBe('backenBäckerGebäck')
    expect(tipp('ssss--ssss----ssss')).toBe('')
    expect(tipp('ssss--ssssss--ssss')).toContain('In «Bäcker» ist der Stamm zu lang')
    expect(tipp('ssss--ssss----sss-')).toContain('In «Gebäck» ist der Stamm noch zu kurz')
    expect(tipp('------ssss----ssss')).toContain('In «backen» hat der Stamm noch keine Farbe')
  })
  it('Das passende Wort: die erwarteten Wörter, auch andere passende gelten', () => {
    von(PASSEND, 1).forEach((a, i) => { expect(a.antworten![0].text).toBe(PASST[1][i]); expect(new Set(a.antworten!.map((x) => x.text)).size).toBe(4) })
    for (const s of [2, 3]) von(PASSEND, s).forEach((a, i) => {
      const sp = a.spiel as Fall, grund = /von «([^»]+)»/.exec(a.frage)![1]
      expect(sp.richtig[0]).toBe(PASST[s][i])
      expect(pruefeSpielS(sp, [sp.richtig[0]]).richtig, a.id).toBe(true)
      expect(pruefeSpielS(sp, [grund]).richtig, a.id).toBe(false)
      expect(pruefeSpielS(sp, [grund]).rueck, a.id).toContain('das alte Wort')
    })
    const spiel = (s: number, w: string) => von(PASSEND, s)[PASST[s].indexOf(w)].spiel as Fall
    expect(pruefeSpielS(spiel(2, 'Klebstoff'), ['Kleber']).richtig).toBe(true)
    expect(pruefeSpielS(spiel(2, 'bewölkt'), ['wolkig']).richtig).toBe(true)
    expect(pruefeSpielS(spiel(2, 'Läufer'), ['Laufer']).rueck).toContain('Fast')
    expect(pruefeSpielS(spiel(2, 'Reiterin'), ['Reiter']).richtig).toBe(false)
  })
  it('Ein Wort bauen: Karten und Eingabe ergeben genau das Wort', () => {
    von(BAUEN, 1).forEach((a, i) => {
      const sp = a.spiel as Plan
      expect(sp.karten).toHaveLength(4)
      expect(new Set(sp.karten).size).toBe(4)
      expect(sp.loesungen).toHaveLength(1)
      expect(sp.loesungen[0].map((k) => sp.karten[k]).join(''), a.id).toBe(GEBAUT[1][i])
      expect(spielTextS(sp, spielLoesungS(sp))).toBe(GEBAUT[1][i])
    })
    for (const s of [2, 3]) von(BAUEN, s).forEach((a, i) => {
      const sp = a.spiel as Fall, w = GEBAUT[s][i]
      expect(sp.richtig[0]).toBe(w)
      expect(pruefeSpielS(sp, [w]).richtig).toBe(true)
      if (/[äöü]/.test(w)) expect(pruefeSpielS(sp, [w.replace(/[äöüÄÖÜ]/g, (c) => ({ ä: 'a', ö: 'o', ü: 'u', Ä: 'A', Ö: 'O', Ü: 'U' })[c]!)]).richtig, a.id).toBe(false)
      if (s === 3) expect(pruefeSpielS(sp, [w.slice(2)]).rueck, a.id).toContain('Hier fehlt das Gegenteil')
    })
  })
  it('jede Lösung zählt als richtig, kein Tipp und kein Hinweis verrät sie', () => {
    for (const v of VORLAGEN) for (const a of wortschatzAufgaben(v)) {
      const sp = a.spiel as SpracheSpiel | undefined
      if (sp) expect(pruefeSpielS(sp, spielLoesungS(sp)).richtig, a.id).toBe(true)
      const wort = !sp ? a.antworten![0].text : sp.art === 'sFall' ? sp.richtig[0] : sp.art === 'sPlan' ? spielTextS(sp, spielLoesungS(sp)) : ''
      const tipps = [...(!sp ? a.antworten!.slice(1).map((x) => x.feedback) : sp.art === 'sFall' ? [...Object.values(sp.verb![0]), ...sp.eigen!] : sp.art === 'sPlan' ? sp.fallen!.filter(Boolean) : []), ...a.hinweise!]
      if (wort) for (const t of tipps) expect(t.toLowerCase().split(/[^a-zäöü]+/).includes(wort.toLowerCase()), `${a.id}: ${t}`).toBe(false)
    }
  })
  it('Erklärungen: die richtige Wahl steht genau einmal da, alle Karten sind zum Mitmachen', () => {
    for (const v of VORLAGEN) for (const a of wortschatzAufgaben(v)) {
      const weg = wortartenWeg(a)!
      expect(weg.length, a.id).toBeGreaterThanOrEqual(3)
      for (const k of weg) if (k.wahl) { expect(k.wahl.filter((x) => x === k.richtig), `${a.id} ${k.titel}`).toHaveLength(1); expect(new Set(k.wahl).size, a.id).toBe(k.wahl.length) }
    }
  })
})
