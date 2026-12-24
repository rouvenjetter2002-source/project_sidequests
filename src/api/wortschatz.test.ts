import { describe, expect, it } from 'vitest'
import { pruefeSpielS, spielLoesungS, wortSchluessel, type SpracheSpiel } from './spracheSpiel'
import { wortschatzAufgaben, WORTSCHATZ_VORLAGEN } from './wortschatz'
import { wortartenWeg } from './wortarten'

type Fall = Extract<SpracheSpiel, { art: 'sFall' }>
type Koerbe = Extract<SpracheSpiel, { art: 'sKoerbe' }>
const [WAS, ZERLEGEN, VERBINDEN, BEGLEITER] = WORTSCHATZ_VORLAGEN
const von = (v: string, s: number) => wortschatzAufgaben(v).filter((a) => a.schwierigkeit === s)
const inhalt = (a: { frage: string; spiel?: unknown }) => { const s = a.spiel as Fall | Koerbe | undefined; return !s ? a.frage : s.art === 'sFall' ? s.satz : [...s.karten].sort().join() }

/* Von Hand, unabhängig vom Code: der Begleiter jedes Worts, das am Schluss oder in einer Aufgabe steht */
const HAND = {
  der: 'Haus-schuh Topf Ball Garten Salat Baum Schirm Teller Wagen Kasten Korb Reifen Arzt Helm Kuchen Bogen Löffel Schrank Strand Schalter Sturm Schwanz Stift Zaun Schlaf Artikel Bus Föhn Beutel Boden Nagel Platz Rand Zahn Gurt Hut Schlüssel Griff Ständer Teich Knopf Schlauch Autor Apfel Brief Berg Vogel Tisch Fisch Kopf Regen Winter Kaffee Motor Saft Start Zapfen Haufen Schaum Verkäufer Lehrer Löwe Frühling Sommer Elefant Käse Frosch Ritter Schuh',
  die: 'Tür Tasche Bürste Hütte Scheibe Klingel Schale Lampe Bahn Küche Flagge Blume Karte Kuh Milch Suppe Gurke Nuss Uhr Tasse Pasta Brücke Decke Aufgabe Wiese Burg Feder Tour Wanne Schere Stimme Kanne Flocke Blase Stunde Saite Biene Jacke Blüte Treppe Praxis Schublade Mannschaft Hülle Bank Hand Schule Sonne Nacht Post Wehr Zitrone Mähne Flasche Bühne Gefahr Wolke Rakete Tanne Kartoffel Ameise Freundschaft Seife Kerze Zeitung Lawine Gitarre',
  das: 'Haus Regal Nest Netz Schloss Spiel Huhn Boot Auto Rennen Album Tuch Buch Zimmer Stück Rad Geschenk Fenster Glas Kissen Tor Brett Schiff Essen Bad Ei Ende Lied Bett Blatt Feld Schild Dach Billett Geschäft Gold Wasser Feuer Kind Papier Band Kleid Licht Baby Bild Brot Schwert Theater Gewitter',
}
const ART = new Map(Object.entries(HAND).flatMap(([d, t]) => t.split(' ').map((w) => [w, d] as const)))

describe('Wortschatz und Wortbildung, Level 1', () => {
  it('hat vier Vorlagen mit je 24 verschiedenen Aufgaben pro Schwierigkeit', () => {
    expect(WORTSCHATZ_VORLAGEN).toHaveLength(4)
    for (const v of WORTSCHATZ_VORLAGEN) for (const s of [1, 2, 3]) {
      const l = von(v, s)
      expect(l, v).toHaveLength(24)
      expect(new Set(l.map(inhalt)).size, `${v} ${s}`).toBe(24)
    }
  })
  it('sagt mit dem letzten Wort, was es ist', () => {
    for (const a of wortschatzAufgaben(WAS)) {
      const t = a.antworten!.map((x) => x.text)
      expect(new Set(t).size, a.id).toBe(t.length)
      expect(t.length, a.id).toBeGreaterThanOrEqual(4)
      if (a.schwierigkeit === 2) continue
      const wort = a.schwierigkeit === 1 ? a.frage.split(' ')[1] : /«(.*?)»/.exec(a.frage)![1]
      const enden = t.filter((x) => wort.toLowerCase().endsWith(x.split(' ').at(-1)!.toLowerCase()))
      expect(enden, a.id).toEqual([t[0]])
      if (a.schwierigkeit === 1) for (const x of t) expect(x.split(' ')[0], x).toBe(ART.get(x.split(' ')[1]) === 'die' ? 'eine' : ART.has(x.split(' ')[1]) ? 'ein' : x.split(' ')[0])
    }
  })
  it('zerlegt jedes Wort ohne Rest, dazwischen steht höchstens «n» oder «s»', () => {
    for (const a of wortschatzAufgaben(ZERLEGEN)) {
      const s = a.spiel as Fall, ganz = s.satz.split(':')[0]
      const muster = s.richtig.map((w, i) => (i === s.richtig.length - 1 ? w.toLowerCase() : w.toLowerCase().endsWith('e') ? `${w.toLowerCase().slice(0, -1)}(en?)?` : `${w.toLowerCase()}s?`)).join('')
      expect(ganz.toLowerCase(), a.id).toMatch(new RegExp(`^${muster}$`))
      expect(s.richtig, a.id).toHaveLength(a.schwierigkeit === 3 ? 3 : 2)
      if (a.schwierigkeit === 1) expect(s.richtig.join('').toLowerCase()).toBe(ganz.toLowerCase())
      /* Klein geschrieben zählt auch, vertauscht nicht */
      expect(pruefeSpielS(s, s.richtig.map((x) => x.toLowerCase())).richtig, a.id).toBe(true)
      expect(pruefeSpielS(s, [...s.richtig].reverse()).richtig, a.id).toBe(false)
    }
  })
  it('verbindet beide Wörter in der richtigen Reihenfolge und erkennt typische Fehler', () => {
    for (const a of wortschatzAufgaben(VERBINDEN)) {
      const s = a.spiel as Fall | undefined, [x, y] = s ? s.satz.split(':')[0].split(' + ') : [...a.frage.matchAll(/«(.*?)»/g)].map((m) => m[1]), ganz = s ? s.richtig[0] : a.antworten![0].text
      expect(ganz.toLowerCase().endsWith(y.toLowerCase()), a.id).toBe(true)
      expect(ganz.toLowerCase().startsWith(x.toLowerCase().replace(a.schwierigkeit === 3 ? /en$/ : /e$/, '')), a.id).toBe(true)
      expect(ganz.slice(1), a.id).toBe(ganz.slice(1).toLowerCase())
      if (!s) { expect(a.antworten).toHaveLength(4); continue }
      expect(pruefeSpielS(s, [`${ganz.slice(0, -y.length)} ${y}`]).rueck, a.id).toBe('Schreibe es als ein einziges Wort.')
      expect(pruefeSpielS(s, [`${y}${x.toLowerCase()}`]).rueck, a.id).toContain('Reihenfolge')
      expect(pruefeSpielS(s, [x + y.toLowerCase()]).richtig, a.id).toBe(wortSchluessel(x + y) === wortSchluessel(ganz))
    }
  })
  it('kennt den Begleiter jedes Nomens', () => {
    for (const a of von(BEGLEITER, 1)) {
      const s = a.spiel as Koerbe
      s.karten.forEach((w, i) => { const passt = [...ART.keys()].filter((k) => w.toLowerCase().endsWith(k.toLowerCase())).sort((p, q) => q.length - p.length)[0]; expect(ART.get(passt), w).toBe(s.koerbe[s.richtig[i]]) })
    }
    for (const s of [2, 3]) for (const a of von(BEGLEITER, s)) {
      const x = a.spiel as Fall, nomen = x.satz.split('\n')[0].split(', ')
      for (const n of nomen) { const [d, w] = n.split(' '); expect(ART.get(w) ?? 'fehlt', n).toBe(d) }
      expect(x.richtig[0].split(' ')[0], a.id).toBe(nomen.at(-1)!.split(' ')[0])
      if (s === 3) {
        const [d, w] = x.richtig[0].split(' ')
        expect(pruefeSpielS(x, [w]).rueck).toContain('Begleiter fehlt')
        expect(pruefeSpielS(x, [`${d === 'der' ? 'die' : 'der'} ${w}`]).rueck).toContain('Prüfe den Begleiter')
      }
    }
  })
  it('nimmt die eigene Lösung an, und kein Tipp verrät sie', () => {
    for (const v of WORTSCHATZ_VORLAGEN) for (const a of wortschatzAufgaben(v)) {
      const s = a.spiel as SpracheSpiel | undefined
      if (!s) { for (const x of a.antworten!.slice(1)) expect(x.feedback, a.id).not.toContain(`«${a.antworten![0].text}»`); continue }
      expect(pruefeSpielS(s, spielLoesungS(s)).richtig, a.id).toBe(true)
      if (s.art !== 'sFall') continue
      s.verb!.forEach((l, i) => { for (const [k, t] of [...Object.entries(l), ['', s.eigen![i]]]) if (v !== BEGLEITER || a.schwierigkeit === 3) expect(t.replace(/«(Schreibe|der|die|das)»/g, ''), `${a.id} ${k}`).not.toContain(`«${s.richtig[i]}»`) })
    }
  })
  it('hat lösbare Erklärungen mit mindestens drei verschiedenen Antworten', () => {
    for (const v of WORTSCHATZ_VORLAGEN) for (const a of wortschatzAufgaben(v)) for (const k of wortartenWeg(a)!) {
      if (k.spiel) { const s = k.spiel as SpracheSpiel; expect(pruefeSpielS(s, spielLoesungS(s)).richtig, a.id).toBe(true); continue }
      expect(k.wahl!.length, `${a.id} ${k.titel}`).toBeGreaterThanOrEqual(3)
      expect(new Set(k.wahl).size, `${a.id} ${k.titel}`).toBe(k.wahl!.length)
      expect(k.wahl, a.id).toContain(k.richtig)
    }
  })
})
