import { describe, expect, it } from 'vitest'
import { nebensatzAufgaben, NEBENSATZ_VORLAGEN } from './nebensaetze'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

const w = (t: string) => t.split(' ')
const l = (t: string) => t.split('|').map((x) => x.trim())
/** Von Hand aufgeschrieben, nicht aus dem Code übernommen */
const WORT1 = w('aber denn oder sondern und aber denn oder sondern und aber denn oder sondern und aber denn sondern und aber denn aber oder und')
const WORT2 = w('sondern aber denn oder und sondern aber denn sondern aber oder denn sondern aber denn und aber oder denn sondern denn aber denn oder')
const WORT3 = l('denn weil|aber obwohl|weil denn|obwohl aber|denn weil|aber obwohl|weil denn|obwohl aber|denn weil|aber obwohl|weil denn|obwohl aber|denn weil|aber obwohl|weil denn|obwohl aber|denn weil|aber obwohl|weil denn|obwohl aber|denn weil|aber obwohl|weil denn|obwohl aber')
const ZWEI_HAUPT = w('denn denn aber und denn denn und aber und aber denn denn und aber denn denn aber und aber denn und denn aber und')
const HAUPTSATZ_DANACH = w('und aber oder denn sondern')
const UMBAU = l('ich habe Hunger|sie ist spät dran|er lange wach war|das Wasser ist eiskalt|sie hat den Pokal gewonnen|sein Knie sehr schmerzt|die Heizung ist kaputt|er hat den Ball verloren|ihr Hamster krank ist|er will nach draussen|ich habe wenig Zeit|er den Schlüssel verloren hat|sie hat sich erkältet|er ist längst satt|sie zwei Pullover trägt|sie hat grossen Durst|sie kennt die Antwort|der Bus heute nicht fährt|ihre Enkel haben sie besucht|es hat gut gespielt|es voller Schlamm ist|er hat den Fuchs gesehen|es will keine Jacke tragen|er morgen früh aufstehen muss')
/** Das Wort vor jedem Komma, das stehen muss */
const VOR_KOMMA: Record<string, string[]> = {
  'komma-1': w('ruft Zelt Kaffee klein an Montag Mütze lachen mir gern Bett Meer gut rennt süss Angst flüstert lange viel faucht Geige hält sich dich'),
  'komma-2': w('scheint prasselt Bild quietscht schnarcht knistert Katzen erklärt läutet Durst donnert Geschirr grün Ball klingelt rauscht zehn beginnt miaut dreimal hält Geige schmilzt aus'),
  'komma-3': l('kocht|heult|klingelt öffnet|Kino|spielt|Ball ihr|schneit|an|bellt flieht|strickt|läutet|müde schmerzen|zeichnet|schreit|hält aus|Karten|sinkt|ruft winkt|rudert|dünn|kreischen brüllt|klopft|uns|rollt springt'),
}
/** Das Wort vor «und» oder «oder»: Dort darf ein Komma stehen */
const FREI = l('Tisch|klappern||See|aus||weiss|mir||schläft|auf||klebt|an||Musik|rot||steuert|uns||knarrt|euch|')
const PERSONALFORM: Record<string, string[]> = {
  'deshalb-1': w('fährt geht spülen geht frisst putzt braucht badet liest trinkt spielen ruft wartet tanzt brät lernt bleibt suchen spielen nimmt öffnet kriecht springt sucht'),
  'deshalb-3': w('bleiben will gehen kann hat darf müssen lacht beginnt hat schlafen muss konnte isst versteckt hat schläft steigen hat bettelt malt tropft hat fahren'),
}
const DESHALB2 = Array.from({ length: 24 }, (_, i) => ['trotzdem', 'deshalb', 'dann'][i % 3])
const LEVEL4 = NEBENSATZ_VORLAGEN.filter((v) => v.startsWith('nebensatz4-'))
const liste = (name: string): Aufgabe[] => nebensatzAufgaben(`nebensatz4-${name.split('-')[0]}`).filter((a) => a.id.startsWith(`nebensatz4-${name}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text
const worte = (t: string) => t.toLowerCase().replace(/[.,?!«»:]/g, '').split(/\s+/).sort().join(' ')
const zitat = (a: Aufgabe) => a.frage.split('«')[1].split('»')[0]

describe('Haupt- und Nebensätze Level 4', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben, Auswahl immer mit vier Antworten', () => {
    expect(LEVEL4).toHaveLength(4)
    for (const v of LEVEL4) for (const s of [1, 2, 3]) {
      const x = liste(`${v.split('-')[1]}-${s}`)
      expect(x.length, `${v} ${s}`).toBe(24)
      expect(new Set(x.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size).toBe(24)
      for (const a of x) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else expect(new Set(a.antworten.map((y) => y.text)).size, a.id).toBe(4)
      }
    }
  })

  it('Das passende Wort stimmt mit der Lösung von Hand überein', () => {
    liste('wort-1').forEach((a, i) => expect(loesung(a), a.id).toBe(WORT1[i]))
    liste('wort-2').forEach((a, i) => expect(spiel(a, 'sFall').richtig, a.id).toEqual([WORT2[i]]))
    liste('wort-3').forEach((a, i) => expect(spiel(a, 'sFall').richtig.join(' '), a.id).toBe(WORT3[i]))
    liste('deshalb-2').forEach((a, i) => expect(spiel(a, 'sFall').richtig, a.id).toEqual([DESHALB2[i]]))
  })

  it('Passen zwei Wörter, zählen beide. Ein falsches Wort bekommt einen Tipp ohne die Lösung', () => {
    for (const name of ['wort-2', 'wort-3', 'deshalb-2']) for (const a of liste(name)) {
      const s = spiel(a, 'sFall'), gut = spielLoesungS(s)
      s.richtig.forEach((r, nr) => {
        const auch = [r, ...(s.mehr?.[nr] ?? [])]
        for (const x of auch) expect(pruefeSpielS(s, gut.map((g, k) => (k === nr ? x : g))).richtig, `${a.id} ${x}`).toBe(true)
        for (const x of [...HAUPTSATZ_DANACH, 'weil', 'obwohl', 'wenn', 'deshalb', 'trotzdem', 'dann', 'Banane', ''].filter((y) => !auch.includes(y))) {
          const p = pruefeSpielS(s, gut.map((g, k) => (k === nr ? x : g)))
          expect(p.richtig, `${a.id} ${x}`).toBe(false)
          expect(p.rueck, `${a.id} ${x}`).toBeTruthy()
          expect(p.rueck, `${a.id} ${x}`).not.toContain(`«${r}»`)
        }
      })
    }
  })

  it('Nur ein Satz besteht aus zwei Hauptsätzen: Seine Personalform steht nicht am Schluss', () => {
    liste('danach-1').forEach((a, i) => {
      expect(loesung(a), a.id).toContain(`, ${ZWEI_HAUPT[i]} `)
      const hat = (t: string) => HAUPTSATZ_DANACH.some((x) => t.includes(`, ${x} `))
      expect(a.antworten.filter((x) => hat(x.text)), a.id).toHaveLength(1)
    })
  })

  it('Körbe: Nach und, aber, oder, denn und sondern folgt ein Hauptsatz', () => {
    for (const a of liste('danach-2')) {
      const s = spiel(a, 'sKoerbe')
      s.karten.forEach((k, i) => expect(s.koerbe[s.richtig[i]], `${a.id} ${k}`).toBe(HAUPTSATZ_DANACH.includes(k) ? 'Hauptsatz' : 'Nebensatz'))
      expect(new Set(s.richtig).size).toBe(2)
    }
  })

  it('Umbauen: Lösung von Hand, die alte Reihenfolge ist falsch und bekommt einen Tipp', () => {
    liste('danach-3').forEach((a, i) => {
      const s = spiel(a, 'sFall'), alt = zitat(a).replace('.', '').split(', ')[1].split(' ').slice(1).join(' ')
      expect(s.richtig[0], a.id).toBe(UMBAU[i])
      expect(worte(alt), a.id).toBe(worte(UMBAU[i]))
      const konj = s.satz.split(', ')[1].split(/\s/)[0]
      expect(pruefeSpielS(s, [`${konj} ${UMBAU[i]}`]).richtig, a.id).toBe(true)
      for (const x of [alt, UMBAU[i].split(' ').slice(1).join(' '), `${UMBAU[i]} heute`]) {
        const p = pruefeSpielS(s, [x]); expect(p.richtig, `${a.id} ${x}`).toBe(false); expect(p.rueck, a.id).toBeTruthy(); expect(p.rueck).not.toContain(UMBAU[i])
      }
      if (HAUPTSATZ_DANACH.includes(konj)) expect(pruefeSpielS(s, [alt]).rueck, a.id).toMatch(/kommt ein Hauptsatz/)
    })
  })

  it('Die Kommas stehen dort, wo sie von Hand gesetzt wurden', () => {
    for (const [name, soll] of Object.entries(VOR_KOMMA)) liste(name).forEach((a, i) => {
      const s = spiel(a, 'sStriche')
      expect(s.richtig.map((k) => s.woerter[k]).join(' '), a.id).toBe(soll[i])
      expect((s.komma!.frei ?? []).map((k) => s.woerter[k]).join(' '), a.id).toBe(name === 'komma-3' ? FREI[i] : '')
    })
  })

  it('Vor «und» und «oder» zählt es mit und ohne Komma, sonst hat jedes falsche Komma einen Tipp', () => {
    for (const name of Object.keys(VOR_KOMMA)) for (const a of liste(name)) {
      const s = spiel(a, 'sStriche'), gut = spielLoesungS(s)
      s.woerter.slice(0, -1).forEach((wort, k) => {
        const p = pruefeSpielS(s, gut.map((y, m) => (m === k ? (y ? '' : '1') : y)))
        if (s.komma!.frei?.includes(k)) return expect(p.richtig, `${a.id} ${wort}`).toBe(true)
        expect(p.richtig, `${a.id} ${wort}`).toBe(false)
        expect(p.rueck, `${a.id} ${wort}`).toMatch(s.richtig.includes(k) ? /fehlt noch ein Komma/ : /mitten im|geht der Hauptsatz weiter/)
      })
    }
  })

  it('Nach deshalb, trotzdem und dann kommt sofort die Personalform', () => {
    liste('deshalb-1').forEach((a, i) => { for (const x of a.antworten) { expect(worte(x.text), a.id).toBe(worte(loesung(a))); expect(x.text.split(' ')[0] === PERSONALFORM['deshalb-1'][i], `${a.id} ${x.text}`).toBe(x.text === loesung(a)) } })
    liste('deshalb-3').forEach((a, i) => {
      const s = spiel(a, 'sFall'), alt = zitat(a).split('. ')[1].replace('.', '')
      expect(s.richtig[0].split(' ')[0], a.id).toBe(PERSONALFORM['deshalb-3'][i])
      expect(worte(alt), a.id).toBe(worte(s.richtig[0]))
      const p = pruefeSpielS(s, [alt]); expect(p.richtig, a.id).toBe(false); expect(p.rueck, a.id).toMatch(/steht schon vorne/); expect(p.rueck).not.toContain(s.richtig[0])
    })
  })

  it('jede Aufgabe hat eine Erklärung zum Mitmachen, jedes Bild beginnt dort, wo das letzte aufhörte', () => {
    for (const v of LEVEL4) for (const a of nebensatzAufgaben(v)) {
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
