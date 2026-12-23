import { describe, expect, it } from 'vitest'
import { faelleAufgaben } from './faelle'
import { erklaerungFuer } from './erklaerungAufgabe'
import { FIGUREN, ORTE, ortSvg } from './ortBild'
import { nurWort, pruefeSpielS, spielLoesungS, spielTextS, type SpracheSpiel } from './spracheSpiel'

type Art<T extends SpracheSpiel['art']> = Extract<SpracheSpiel, { art: T }>
const V = ['faelle6-sortieren', 'faelle6-form', 'faelle6-wo', 'faelle6-bild'], FRUEHER = ['faelle2-antippen', 'faelle2-form', 'faelle3-antippen', 'faelle3-form', 'faelle3-luecken', 'faelle4-antippen', 'faelle5-anmalen', 'faelle5-bauen']
const von = <T extends SpracheSpiel['art']>(v: string, s: number) => faelleAufgaben(v).filter((a) => a.schwierigkeit === s).map((a) => ({ a, s: a.spiel as Art<T> }))
function satz(a: ReturnType<typeof faelleAufgaben>[number]): string {
  const s = a.spiel as SpracheSpiel | undefined
  if (!s) return a.frage.includes('□') ? a.frage.split('»')[0].slice(1).replace('□', a.antworten[0].text) : a.antworten[0].text
  return s.art === 'sSatz' ? s.woerter.join(' ') : s.art === 'sKoerbe' ? '' : spielTextS(s, spielLoesungS(s)).replace(/ \((Dativ|Akkusativ)\)$/, '')
}
/** Eigene Listen, unabhängig von faelle6.ts */
const DAT = ['aus', 'bei', 'mit', 'nach', 'seit', 'von', 'zu'], AKK = ['durch', 'für', 'gegen', 'ohne', 'um'], BEIDE = ['an', 'auf', 'hinter', 'in', 'neben', 'über', 'unter', 'vor', 'zwischen']
const SAECHLICH = /^(Fenster|Zimmer|Jahr|Haus|Bett|Sofa|Regal|Kissen|Dach|Zelt|Auto|Tor|Training|Glas|Messer|Baby|Spiel|Konzert|Frühstück|Essen|Rennen|Ausland|Geld|Gewitter|Seil|Wort|Geburtstagskind)$/
const WEIBLICH = /^(Kiste|Brücke|Bank|Mauer|Pfütze|Wand|Tür|Stadt|Schule|Küche|Tasche|Decke|Treppe|Garage|Matratze|Schublade|Kirche|Schwester|Klasse|Stunde|Mannschaft|Tante|Baustelle|Pause|Wohnung|Freundin|Reise|Kälte|Katze|Nachbarin|Grossmutter|Ärztin|Brille)$/
const MEHRZAHL = /^(Ferien|Freunde|Freunden|Eltern|Zwillinge|Zwillingen|Handschuhe|Grosseltern|Kinder|Kindern|Bücher|Büchern|Häuser|Häusern|Bäume|Bäumen|Hefte|Heften|Freundinnen|Steine|Steinen)$/
/** Der Fall nach Begleitwort und Nomen: 1 Akkusativ, 2 Dativ, 0 falsch gebildet */
function fall(teil: string): number {
  const [a, ...rest] = teil.toLowerCase().split(' '), n = teil.split(' ').at(-1)!, e = a.replace(/^(ein|mein|dein|dies|d)/, ''), adj = rest.length > 1 ? rest[0] : ''
  if (adj && /^(em|er)$/.test(e) && !/en$/.test(adj)) return 0
  if (MEHRZAHL.test(n)) return e === 'en' ? 2 : /^(ie|e)$/.test(e) ? 1 : 0
  if (WEIBLICH.test(n)) return e === 'er' ? 2 : /^(ie|e)$/.test(e) && (!adj || /[^e]e$/.test(adj)) ? 1 : 0
  if (SAECHLICH.test(n)) return e === 'em' ? 2 : /^(as|es|)$/.test(e) && (!adj || /es$/.test(adj)) ? 1 : 0
  return e === 'em' ? 2 : e === 'en' && (!adj || /en$/.test(adj)) ? 1 : 0
}

describe('Fälle nach Präpositionen, Level 6', () => {
  it('kein Satz kommt zweimal vor, auch nicht in früheren Levels', () => {
    const l = V.flatMap((v) => faelleAufgaben(v).map(satz)).filter(Boolean), alt = FRUEHER.flatMap((v) => faelleAufgaben(v).map(satz))
    expect(l).toHaveLength(240)
    expect(l.filter((x, i) => l.indexOf(x) !== i || alt.includes(x))).toEqual([])
    for (const t of l) {
      expect(t).toMatch(/^[A-ZÄÖÜ].*\.$/)
      expect(t).not.toMatch(/[<>{}[\]()*□|]|undefined| {2}/)
      expect(t).not.toMatch(/\b(in dem|in das|an dem|an das|zu dem|bei dem|von dem|wegen|trotz)\b/i)
      expect(t).not.toMatch(/\b(dem|den|einem|einen|meinem|meinen|deinem) (Junge|Löwe|Herr|Nachbar|Bär|Hase|Affe|Prinz|Polizist)n?\b/)
    }
  })
  it('jede Form passt zur Präposition und ist richtig gebildet', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sFall'>(V[1], s)) {
      const vor = x.satz.split('□').slice(0, -1).map((t) => t.trim().split(' ').at(-1)!.toLowerCase())
      x.richtig.forEach((r, i) => { expect([...DAT, ...AKK], a.id).toContain(vor[i]); expect(fall(r), `${a.id} ${vor[i]} ${r}`).toBe(DAT.includes(vor[i]) ? 2 : 1) })
      for (const h of a.hinweise) for (const r of x.richtig) expect(h.toLowerCase(), a.id).not.toContain(r.toLowerCase())
    }
  })
  it('Wo und Wohin: Fall, Frage und Präposition passen zusammen', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sFall'>(V[2], s)) {
      const text = s === 1 ? a.frage.split('»')[0].slice(1) : x.satz, formen = s === 1 ? [a.antworten[0].text] : x.richtig, w = a.antworten[0].feedback!, fragen = [...w.matchAll(/(Wohin|Wo)\b/g)].map((m) => (m[0] === 'Wo' ? 2 : 1))
      text.split('□').slice(0, -1).forEach((t) => expect(BEIDE, a.id).toContain(t.trim().split(' ').at(-1)))
      expect(formen.map(fall), `${a.id} ${formen}`).toEqual(fragen)
      if (s === 3) expect([...fragen].sort(), a.id).toEqual([1, 2])
      /* Stehen, liegen, sitzen: wo. Stellen, legen, setzen: wohin */
      satz(a).split(/(?<=\.) /).forEach((t, i) => {
        if (/\b(liegt|liegen|steht|stehen|sitzt|sitzen|sitze|wartet|warten|parkt|schläft)\b/.test(t)) expect(fragen[i], t).toBe(2)
        if (/\b(lege|legt|gelegt|stelle|stellt|gestellt|setze|setzt|gehängt|stecke|steckt|schiebe|schiebt|packe)\b/.test(t)) expect(fragen[i], t).toBe(1)
      })
    }
  })
  it('Bilder: Der Pfeil passt zum Satz, alle vier Sätze sind verschieden', () => {
    for (const s of [1, 2, 3]) {
      const l = von<'sFall'>(V[3], s)
      expect(l.filter(({ a }) => a.bild!.alt!.includes('hin und her'))).toHaveLength(12)
      for (const { a, s: x } of l) {
        const wo = a.bild!.alt!.includes('hin und her'), t = satz(a), teil = s === 1 ? t.replace(/\bim\b/, 'in dem').replace(/\.$/, '').split(' ').slice(-2).join(' ') : x.richtig[0]
        expect(fall(teil), `${a.id} ${t}`).toBe(wo ? 2 : 1)
        /* Zwei Pfeilspitzen, wenn die Figur am Ort bleibt */
        expect(a.bild!.svg!.includes('marker-start'), a.id).toBe(wo)
        expect(a.bild!.svg, a.id).not.toMatch(/undefined|NaN|<text/)
        if (s === 1) expect(new Set(a.antworten.map((y) => y.text)).size, a.id).toBe(4)
        if (s === 3) expect(x.fall, a.id).toBe(wo ? 2 : 1)
      }
    }
    expect(new Set(faelleAufgaben(V[3]).map((a) => a.bild!.svg)).size).toBeGreaterThan(65)
  })
  it('Erklärung: Auch «Deine Aufgabe» und «Neue Aufgabe» zeigen das Bild', () => {
    for (const a of faelleAufgaben(V[3])) for (const k of erklaerungFuer(a)!.karten.slice(-2))
      expect(k.bild, `${a.id} ${k.titel}`).toMatchObject({ art: 'wortprobe', svg: expect.stringContaining('<svg') })
  })
  it('jede Figur bleibt bei jedem Ort im Bild', () => {
    for (const figur of FIGUREN) for (const ort of ORTE) for (const wohin of [true, false]) {
      const t = ortSvg({ figur, ort, wie: 'auf', wohin }, true)
      expect(t).not.toMatch(/undefined|NaN/)
      for (const [, x] of t.matchAll(/<g transform="translate\((-?[\d.]+) /g)) { expect(Number(x)).toBeGreaterThan(20); expect(Number(x)).toBeLessThan(300) }
    }
  })
  it('Präpositionen sortieren: jede Mischung ist anders, jeder Korb kommt vor', () => {
    for (const s of [1, 2]) {
      const l = von<'sKoerbe'>(V[0], s)
      expect(new Set(l.map(({ s: x }) => [...x.karten].sort().join())).size).toBe(24)
      for (const { a, s: x } of l) {
        expect(x.karten, a.id).toHaveLength(s + 3)
        expect(new Set(x.richtig).size, a.id).toBe(2)
        x.karten.forEach((k, i) => expect([AKK, DAT][x.richtig[i]], `${a.id} ${k}`).toContain(k.replace(' …', '').split(' ').at(-1)))
      }
    }
    for (const { a, s: x } of von<'sSatz'>(V[0], 3)) {
      let n = 0
      x.nur!.forEach((i) => { if (x.nur!.includes(i - 1) && x.teile![i - 1] === x.teile![i]) return; n++; expect(x.richtig[i], `${a.id} ${x.teile![i]}`).toBe(DAT.includes(x.woerter[i - 1].toLowerCase()) ? '8' : '7'); expect(AKK.concat(DAT)).toContain(x.woerter[i - 1].toLowerCase()) })
      expect(n, a.id).toBe(3)
      expect(x.richtig.filter(Boolean).length, a.id).toBe(x.nur!.length)
    }
  })
  it('Rückmeldungen gehen auf den Fehler ein', () => {
    const f = von<'sFall'>(V[1], 3)[4].s
    expect(pruefeSpielS(f, ['der Schule', 'meinem Bruder'])).toMatchObject({ rueck: 'Schau auf «ohne». Welcher Fall steht danach?', marken: ['richtig', 'fast'] })
    const w = von<'sFall'>(V[2], 2)[0].s
    expect(pruefeSpielS(w, ['der Wand']).rueck).toBe('Frage mit dem Verb: «Wo hänge ich das Bild?» oder «Wohin hänge ich das Bild?» Welche Frage passt?')
    const b = von<'sFall'>(V[3], 3)[0].s
    expect(pruefeSpielS(b, ['ein altes Haus', '1']).rueck).toBe('Schau auf den Pfeil. Kommt der Bus neu an diesen Ort, oder ist er schon dort?')
    expect(pruefeSpielS(b, ['einem alten Haus', '1']).rueck).toBe('Die Form stimmt. Prüfe den Fall: Welche Frage passt dazu?')
    const m = von<'sSatz'>(V[0], 3)[0].s
    expect(pruefeSpielS(m, m.woerter.map((t) => (nurWort(t) === 'Schule' ? '7' : ''))).rueck).toBe('Prüfe «der Schule» nach «nach». Sage laut: nach den Hund, nach dem Hund. Was klingt richtig?')
  })
})
