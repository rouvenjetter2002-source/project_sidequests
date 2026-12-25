import { describe, expect, it } from 'vitest'
import { nebensatzAufgaben, NEBENSATZ_VORLAGEN } from './nebensaetze'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

const l = (t: string) => t.split('|').map((x) => x.trim())
/** Von Hand aufgeschrieben, nicht aus dem Code übernommen: das Wort vor jedem Komma */
const VOR_KOMMA: Record<string, string[]> = {
  'komma-1': 'an Tor fest Velo hoch laut dich Wecker los Tee Hilfe auf meckert sofort weiter Tag still nicht Garten kocht Fenster ab mit lange'.split(' '),
  'komma-2': 'läutet war hat hob ist schmilzt essen hatte findest wächst schwimmt hat ist spielt ankamen ist ausgeht abfährt hat geht kommt findet backt sucht'.split(' '),
  'komma-3': l('gehen wird|hat war|liest löscht|bellt klingelt|haben regnete|kann übt|stolperte kam|dich bin|hat war|legt haben|wird verpasst|sitzt herauskommt|trug schien|probiert serviert|mussten war|möchte ist|erwachte sie|kommst ich|kannte er|ist Sara|willst dir|floh nicht|spielt Opa|springt sie'),
  'welches-1': 'Bett scheint Bruder ausbrach Feuer hält sehr losfährt mich ist Lampe war früh hatte allein wegrollt Foto brennt Zeitung ist Wörter duftet Training habe'.split(' '),
  'welches-2': 'Mal ist ein war genau klingelte Auto beginnen langsam hast Schatz hatte wissen schneit Preis aufgeht Fenster überkocht alles hat mit kommt grinste ist'.split(' '),
  'welches-3': l('gähnt klingelt|winkt schneit|wartet regnet|hoffe kam|flüstern lachte|fragt gehen|kräht frierst|schwitzt hat|muht singe|jubelt ruft|rufe bellte|übt wird|lacht ist|klatschen rannte|merkt weht|knurrt beginnt|weint klappt|flucht ankamen|zögert ist|sucht fehlt|renne backt|bleibt hatte|hupt suchte|staunt zielte'),
}
/** Von Hand: die Personalform gleich nach dem Komma */
const NACH_KOMMA: Record<string, string[]> = {
  'weiter-1': 'bauen esse erschrak spielt kochen liest suchen braucht tanzt schien holt nimmt werde findest rennen geht trinkt schrie duschen schafft will heizt spielt bleiben'.split(' '),
  'weiter-3': 'hatte mussten redet hat stürmen haben hört hat lachte kann will schliesst müsst war durfte holt bekommt muss suchte springt blieb haben schimpfte geht'.split(' '),
  'vorne-1': 'gehe essen trägt öffnet bellt kocht spielt warten putzt lachte nehme sucht trinkt schreibt bauen melkt singt war löschen hilft steht isst macht kommen'.split(' '),
  'vorne-2': 'essen geht klatschen friert lese wartet springt prüft fährt spielten kauft wartet lernt suchte geht singt stellt bleibt schläft erzählt trinkt blinkt schwimmt zog'.split(' '),
  'vorne-3': 'hat muss können hat will hat darf hat möchte haben ist werde konnte hat müssen hat will hat kann hat musste haben sind ist'.split(' '),
}
const FORMEN = l('endet gehen|ist fehlt|scheint singen|habe springt|sprichst höre|hält packt|läuft gewinnt|weint trägt|ruft kommt|ist trinkt|habt backen|ist deckst|öffnet läuft|schlafen gehst|sehen steht|nickt bringst|schiessen jubelt|weisst sagst|beginnt trifft|bläst fliegen|isst nimmt|drückt kaufst|sehe winkst|schmilzt tropft')
const LEVEL3 = NEBENSATZ_VORLAGEN.filter((v) => v.startsWith('nebensatz3-'))
const liste = (name: string): Aufgabe[] => nebensatzAufgaben(`nebensatz3-${name.split('-')[0]}`).filter((a) => a.id.startsWith(`nebensatz3-${name}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text
const worte = (t: string) => t.toLowerCase().replace(/[.,?!«»:]/g, '').split(/\s+/).sort().join(' ')
const zitat = (a: Aufgabe) => a.frage.split('«')[1].split('»')[0]
const vorKommas = (t: string) => t.split(',').slice(0, -1).map((x) => x.split(' ').at(-1)).join(' ')

describe('Haupt- und Nebensätze Level 3', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben, Auswahl immer mit vier Antworten', () => {
    expect(LEVEL3).toHaveLength(4)
    for (const v of LEVEL3) for (const s of [1, 2, 3]) {
      const x = liste(`${v.split('-')[1]}-${s}`)
      expect(x.length, `${v} ${s}`).toBe(24)
      expect(new Set(x.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size).toBe(24)
      for (const a of x) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else expect(new Set(a.antworten.map((y) => y.text)).size, a.id).toBe(4)
      }
    }
  })

  it('Die Kommas stehen dort, wo sie von Hand gesetzt wurden', () => {
    for (const [name, soll] of Object.entries(VOR_KOMMA)) liste(name).forEach((a, i) => {
      if (name === 'welches-1') return expect(vorKommas(loesung(a)), a.id).toBe(soll[i])
      const s = spiel(a, 'sStriche'), da = s.richtig.map((k) => s.woerter[k])
      expect([...da].sort(), a.id).toEqual(soll[i].split(' ').sort())
      if (name !== 'welches-3') expect(da.join(' '), a.id).toBe(soll[i])
      expect(s.woerter.join(' '), a.id).not.toContain(',')
    })
  })

  it('Jedes Komma am falschen Ort hat einen Tipp, ein fehlendes auch', () => {
    for (const name of ['komma-1', 'komma-2', 'komma-3', 'welches-2', 'welches-3']) for (const a of liste(name)) {
      const s = spiel(a, 'sStriche'), gut = spielLoesungS(s)
      s.woerter.slice(0, -1).forEach((w, k) => {
        if (s.neu?.includes(k + 1)) return
        const p = pruefeSpielS(s, gut.map((y, m) => (m === k ? (y ? '' : '1') : y)))
        expect(p.richtig, a.id).toBe(false)
        expect(p.rueck, `${a.id} ${w}`).toMatch(s.richtig.includes(k) ? /fehlt noch ein Komma/ : /mitten im|geht der Nebensatz weiter|Wie viele Personalformen/)
      })
    }
  })

  it('Drei Sätze: Jeder beginnt auf einer neuen Zeile, genau einer braucht kein Komma', () => {
    for (const a of liste('welches-3')) {
      const s = spiel(a, 'sStriche'), ab = [0, ...s.neu!, s.woerter.length]
      expect(ab).toHaveLength(4)
      const zahl = [0, 1, 2].map((k) => s.richtig.filter((r) => r >= ab[k] && r < ab[k + 1]).length)
      expect([...zahl].sort(), a.id).toEqual([0, 1, 1])
      for (const k of [1, 2, 3]) expect(s.woerter[ab[k] - 1]).toMatch(/\.$/)
    }
  })

  it('Mias Komma steht falsch, sonst ist ihr Satz gleich', () => {
    liste('welches-2').forEach((a, i) => {
      const mia = zitat(a), s = spiel(a, 'sStriche')
      expect(worte(mia), a.id).toBe(worte(s.woerter.join(' ')))
      expect(mia.split(',')).toHaveLength(2)
      expect(vorKommas(mia), a.id).not.toBe(VOR_KOMMA['welches-2'][i])
    })
  })

  it('Nach dem Komma kommt die Personalform, alle Wörter bleiben gleich', () => {
    liste('weiter-1').forEach((a, i) => { expect(loesung(a).split(' ')[0], a.id).toBe(NACH_KOMMA['weiter-1'][i]); for (const x of a.antworten) { expect(worte(x.text), a.id).toBe(worte(loesung(a))); if (x.text !== loesung(a)) expect(x.text.split(' ')[0], a.id).not.toBe(NACH_KOMMA['weiter-1'][i]) } })
    liste('weiter-2').forEach((a, i) => expect(spiel(a, 'sFall').richtig.join(' '), a.id).toBe(FORMEN[i]))
    liste('weiter-3').forEach((a, i) => {
      const s = spiel(a, 'sFall'), [vorn, falsch] = zitat(a).replace('.', '').split(', ')
      expect(s.richtig[0].split(' ')[0], a.id).toBe(NACH_KOMMA['weiter-3'][i])
      expect(worte(falsch), a.id).toBe(worte(s.richtig[0])); expect(falsch).not.toBe(s.richtig[0])
      expect(s.satz.startsWith(`${vorn},`), a.id).toBe(true)
      const p = pruefeSpielS(s, [falsch]); expect(p.richtig).toBe(false); expect(p.rueck, a.id).toBeTruthy(); expect(p.rueck).not.toContain(s.richtig[0])
    })
  })

  it('Nebensatz nach vorne: derselbe Satz in der neuen Reihenfolge', () => {
    for (const name of ['vorne-1', 'vorne-2', 'vorne-3']) liste(name).forEach((a, i) => {
      const s = a.spiel as SpracheSpiel, gut = spielLoesungS(s), alt = zitat(a), [h, n] = alt.replace('.', '').split(', ')
      const neu = s.art === 'sPlan' ? s.karten.map((_, f) => s.karten[gut.indexOf(String(f))]).join(' ') : s.art === 'sFall' ? (name === 'vorne-2' ? s.satz.replace('\n', ' ').replace('□', gut[0]) : gut[0]) : ''
      expect(worte(neu), a.id).toBe(worte(alt))
      const [vorn, haupt] = neu.replace('.', '').split(', ')
      expect(vorn.toLowerCase(), a.id).toBe(n.toLowerCase())
      expect(haupt.split(' ')[0], a.id).toBe(NACH_KOMMA[name][i])
      const wer = h.slice(0, h.indexOf(` ${NACH_KOMMA[name][i]} `)).toLowerCase()
      expect(haupt.toLowerCase().startsWith(`${NACH_KOMMA[name][i].toLowerCase()} ${wer} `), a.id).toBe(true)
    })
  })

  it('Karten legen: Jede falsche Reihenfolge bekommt einen Tipp', () => {
    for (const a of liste('vorne-1')) {
      const s = spiel(a, 'sPlan'), gut = spielLoesungS(s)
      for (const [x, y] of [[0, 1], [1, 2], [2, 3], [0, 3]]) {
        const ein = [...gut]; [ein[x], ein[y]] = [ein[y], ein[x]]
        const p = pruefeSpielS(s, ein); expect(p.richtig, a.id).toBe(false); expect(p.rueck, a.id).toBeTruthy(); expect(p.rueck).not.toContain('■')
      }
    }
  })

  it('Ganzer Satz: Auch das Komma zählt, jeder typische Fehler hat seinen eigenen Tipp', () => {
    for (const a of liste('vorne-3')) {
      const s = spiel(a, 'sFall'), gut = s.richtig[0], alt = zitat(a), [n, h] = gut.replace('.', '').split(', '), [v, ...rest] = h.split(' ')
      const pruefe = (t: string) => pruefeSpielS(s, [t])
      for (const t of [gut, gut.replace('.', ''), gut.toLowerCase()]) expect(pruefe(t).richtig, `${a.id} ${t}`).toBe(true)
      for (const [t, m] of [[gut.replace(',', ''), /fehlt noch ein Satzzeichen/], [`${n} ${v}, ${rest.join(' ')}.`, /Prüfe das Komma/], [alt, /mit dem Nebensatz beginnen/], [`${n}, ${rest[0]} ${v} ${rest.slice(1).join(' ')}.`, /kommt gleich danach/], [`${n}, ${v}.`, /fehlt noch etwas/], [`${n}, ${h} heute morgen.`, /genau die Wörter/], ['', /./]] as [string, RegExp][]) {
        const p = pruefe(t); expect(p.richtig, `${a.id} ${t}`).toBe(false); expect(p.rueck, `${a.id} ${t}`).toMatch(m); expect(p.rueck).not.toContain(h)
      }
    }
  })

  it('jede Aufgabe hat eine Erklärung zum Mitmachen, jedes Bild beginnt dort, wo das letzte aufhörte', () => {
    for (const v of LEVEL3) for (const a of nebensatzAufgaben(v)) {
      const karten = wortartenWeg(a)!
      expect(karten.length, a.id).toBeGreaterThan(1)
      karten.forEach((k, i) => {
        if (k.wahl) { expect(k.wahl, a.id).toContain(k.richtig); expect(new Set(k.wahl).size, `${a.id} ${k.titel} ${k.wahl}`).toBe(k.wahl.length); expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`) }
        const vor = i ? karten[i - 1].bild : undefined
        if (vor && k.bild && 'nach' in vor && 'vor' in k.bild && 'teile' in vor && 'teile' in k.bild && JSON.stringify(vor.teile) === JSON.stringify(k.bild.teile)) expect(k.bild.vor, `${a.id} ${i}`).toEqual(vor.nach)
      })
    }
  })
})
