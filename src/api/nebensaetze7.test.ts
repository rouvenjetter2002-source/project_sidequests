import { describe, expect, it } from 'vitest'
import { nebensatzAufgaben, NEBENSATZ_VORLAGEN } from './nebensaetze'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

const w = (t: string) => t.split(' ')
const l = (t: string) => t.split('|').map((x) => x.trim())
/** Von Hand aufgeschrieben, nicht aus dem Code übernommen. H = Hauptsatz, N = Nebensatz, in der Reihenfolge des Satzes */
const DREI = w('NHN HHN NHN HNH NHH HNN NHN HNH NHH HNN NHN HHN NHN HNN NHH HNN NHH HNN NHN HNN NHN HHN NHN HNH')
/** Nach diesen Wörtern steht ein Komma */
const KOMMA: Record<string, string[]> = {
  'komma-1': w('klingelt später helfen Stift war sehr Hause Zug unterging Lehrer dunkel Katze gehst Bus Bus Topf schmilzt nicht auf Bild hast laut klein Berge'),
  'komma-2': w('klingelt,auf Mann,winkt dich,nicht ankamen,zu Schiff,liegt Hamster,ist schläft,leise Tasche,suchst stark,hinaus beginnt,Popcorn nicht,ist Kind,wohnt lange,nicht verliert,sie Kuchen,backt Tag,kann wird,Igel nichts,Mann Blumen,stehen hast,Opa Heft,will Ritter,sitzt genau,hast Wasser,heiss'),
  'komma-3': w('aufwachte,Küche,niemand,dort Hund,klingelt,Tür,laut Bus,sollte,Fuss,ankamen gern,Geschichten,kennt,zu Velo,ist,Laden,kann wütend,Kellner,erwacht,weg Floss,wackelte,Seil,hielt Angst,sich,lacht,auch kam,Clown,trug,laut Brille,Bett,aufgibt,Oma schneit,Hügel,kennen,Helme Buch,weiter,ist,wird längst,Mann,Tür,war badet,Wanne,laut,nur Brief,sehr,Tante,wohnt ausfiel,Kerzen,Buch,Witze oft,Stadt,sieht,klingelt Tor,Ball,zufliegt,fest Rosen,wachsen,Schnecken,ein aufbauten,Zelt,war,Auto Kuchen,Salz,Kuchen,nichts Eule,wohnt,wird,Mäuse nicht,Fisch,habe,Boot waren,Schuh,Woche,ihn'),
}
/** Anfang der richtigen Sätze bei «Kurze Sätze verbinden», leicht */
const VERBINDEN = l('Obwohl Lea krank war, ging|Weil Ben Durst hat, trinkt|Obwohl der Hund klein ist, zieht|Weil die Strasse glatt ist, fahren|Als die Glocke laut läutete, rannten|Obwohl Opa Rückenweh hat, tanzt|Weil Nina Tiere mag, hilft|Wenn die Sonne am Morgen scheint, essen|Obwohl das Wasser kalt ist, springt|Weil Mia Geburtstag hat, backt|Weil Emma müde ist, geht|Obwohl der Koffer schwer ist, trägt|Weil der Bus Verspätung hat, kommt|Obwohl Lara jeden Tag übt, macht|Als der Zug in Bern war, stiegen|Weil Rex Angst hat, versteckt|Obwohl das Velo alt ist, fährt|Weil Oma Blumen liebt, pflanzt|Obwohl es stark schneit, joggt|Weil das Baby nebenan schläft, flüstern|Obwohl Tim Geld hat, kauft|Weil der Kühlschrank leer ist, gehen|Obwohl der Clown traurig ist, lachen|Weil Ben viel Geld gespart hat, kauft')
const FELDER: Record<string, string[]> = {
  'verbinden-2': l('der Weg steil ist|sucht sie überall|du laut rufst|gewinnt er das Spiel|die Tür seit Tagen quietscht|war die Küche leer|es schon spät ist|lernt sie jeden Tag|der Wecker um sechs klingelt|isst Opa zwei Stücke|Sara den Bus verpasst hat|rannten wir in den Stall|Noah Flugangst hat|tragen alle einen Pullover|Oma von früher erzählt|lacht sie jedes Mal|der Lehrer krank ist|sprang ein Frosch heraus|der Zug Verspätung hat|bekommt sie die Hauptrolle|die Ampel rot wird|schlafen wir alle darin|Papa keine Zeit hat|kletterte sie auf den Baum'),
  'verbinden-3': l('Lea krank war/sie eine Prüfung hatte|Ben nach Hause kam/es schon spät war|es stark regnete/die Sonne wieder schien|Opa am Sonntag kocht/er die besten Nudeln macht|der Berg hoch ist/sie das Meer sieht|das Licht schwächer wurde/alle weiterspielen konnten|Ali ein neues Velo hat/es heute schneit|Rex eine Katze sieht/sie weg ist|Sara Angst hat/alle unten warten|der Film fertig war/das Ende traurig war|Emma kein Geld hatte/sie genug hatte|Papa auf dem Sofa schläft/er seine Ruhe hat|Noah müde ist/das Buch spannend ist|die Suppe heiss war/sie kühler war|der Bus eine Panne hatte/der Weg weit war|Lara im Bad singt/er schlafen will|es heute regnet/er angeln will|Oma zu Besuch kam/alles ordentlich war|Tim Zahnweh hat/er den Bohrer fürchtet|der Mond voll ist/es hell wird|die Karte alt war/ein Papagei den Weg zeigte|das Zelt endlich stand/der Himmel blau war|Nina Pferde liebt/sie reiten darf|du mir hilfst/es viel Arbeit gibt'),
}
const TEXT: Record<string, string[]> = {
  'text-1': w('weil,dann obwohl,deshalb weil,deshalb trotzdem,als während,deshalb damit,aber weil,trotzdem wenn,denn bis,deshalb sobald,aber weil,aber bevor,dann weil,trotzdem deshalb,damit als,aber damit,aber trotzdem,weil wenn,dann weil,deshalb während,deshalb deshalb,bis weil,trotzdem obwohl,deshalb weil,aber'),
  'text-2': w('der,trotzdem,weil als,aber,den weil,das,deshalb obwohl,die,dann bis,denn,den wenn,aber,damit das,weil,deshalb während,trotzdem,aber nachdem,deshalb,der das,bis,trotzdem der,deshalb,weil obwohl,aber,damit der,denn,obwohl bevor,deshalb,die den,deshalb,bis weil,aber,die die,dann,damit weil,das,dann als,das,trotzdem die,aber,bis den,trotzdem,obwohl obwohl,damit,aber wenn,denn,die deshalb,dass,die'),
  'text-3': w('als,die,deshalb,aber weil,der,trotzdem,bis wenn,die,dass,denn der,obwohl,aber,damit dann,obwohl,die,denn weil,dann,dass,trotzdem obwohl,das,damit,aber den,deshalb,bis,denn bevor,der,deshalb,weil die,aber,bis,trotzdem weil,die,dann,dass das,aber,damit,als als,der,deshalb,trotzdem die,damit,obwohl,dann deshalb,den,aber,als während,das,aber,weil der,trotzdem,damit,dass sobald,die,denn,bis der,weil,dann,trotzdem obwohl,den,deshalb,bis die,weil,aber,dass wenn,das,trotzdem,damit das,während,aber,deshalb nachdem,dass,der,obwohl'),
}
const PLAN: Record<string, RegExp> = { 'Hauptsatz, Nebensatz': /^\S+ .*, (weil|bis|dass|obwohl|damit|das|ob|wenn|der|bevor|als|sobald) \S+.*$/, 'Nebensatz, Hauptsatz': /^(Weil|Wenn|Obwohl|Als|Bevor|Sobald|Dass|Nachdem|Falls|Damit|Bis) /, 'Hauptsatz, Hauptsatz': /, (aber|trotzdem|denn|deshalb|sondern|und|dann|darum) /, 'Hauptsatz mit einem Nebensatz in der Mitte': /^\S+ \S+, (der|die|das|den) .*, / }
const LEVEL7 = NEBENSATZ_VORLAGEN.filter((v) => v.startsWith('nebensatz7-'))
const liste = (name: string): Aufgabe[] => nebensatzAufgaben(`nebensatz7-${name.split('-')[0]}`).filter((a) => a.id.startsWith(`nebensatz7-${name}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
/** Legt die Karten in die Felder: ks[0] ins erste Feld und so weiter */
const legen = (s: { karten: string[] }, ks: number[]) => s.karten.map((_, k) => (ks.includes(k) ? String(ks.indexOf(k)) : ''))
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text

describe('Haupt- und Nebensätze Level 7', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben, Auswahl immer mit vier Antworten', () => {
    expect(LEVEL7).toHaveLength(4)
    for (const v of LEVEL7) for (const s of [1, 2, 3]) {
      const x = liste(`${v.split('-')[1]}-${s}`)
      expect(x.length, `${v} ${s}`).toBe(24)
      expect(new Set(x.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size).toBe(24)
      for (const a of x) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else expect(new Set(a.antworten.map((y) => y.text)).size, a.id).toBe(4)
      }
    }
  })

  it('zum Bauplan passt genau ein Satz, und die drei Teile gehören in die von Hand bestimmten Körbe', () => {
    for (const a of liste('bau-1')) {
      const plan = PLAN[a.frage.match(/heisst: (.*)\. Welcher/)![1]]
      expect(loesung(a), a.id).toMatch(plan)
      const mitte = a.frage.includes('Mitte'), kommas = (t: string) => t.split(',').length - 1
      expect(a.antworten.filter((x) => plan.test(x.text) && (kommas(x.text) === 2) === mitte), a.id).toHaveLength(1)
    }
    liste('bau-2').forEach((a, i) => {
      const s = spiel(a, 'sKoerbe'), satz = a.frage.toLowerCase(), folge = s.karten.map((t, k) => ({ wo: satz.indexOf(t.toLowerCase()), k })).sort((x, y) => x.wo - y.wo)
      expect(folge.map(({ k }) => 'HN'[s.richtig[k]]).join(''), a.id).toBe(DREI[i])
    })
  })

  it('Satz nach Plan legen: die übrige Karte bekommt einen eigenen Tipp, zwei Nebensätze dürfen tauschen', () => {
    for (const a of liste('bau-3')) {
      const s = spiel(a, 'sPlan'), falsch = s.fallen!.findIndex((x) => x)
      expect(s.fallen!.filter((x) => x), a.id).toHaveLength(1)
      expect(s.loesungen!.flat()).not.toContain(falsch)
      expect(s.loesungen).toHaveLength(a.frage.includes('mitten') ? 1 : 2)
      for (const lsg of s.loesungen!) expect(pruefeSpielS(s, legen(s, lsg)).richtig, a.id).toBe(true)
      const p = pruefeSpielS(s, legen(s, s.loesungen![0].map((k, i) => (i === 1 ? falsch : k))))
      expect(p.richtig).toBe(false)
      expect(p.rueck, a.id).toBe(s.fallen![falsch])
    }
  })

  it('die Kommas stehen an den von Hand bestimmten Stellen, jede andere Stelle bekommt einen Tipp', () => {
    for (const [name, soll] of Object.entries(KOMMA)) {
      expect(soll).toHaveLength(24)
      liste(name).forEach((a, i) => {
        const s = spiel(a, 'sStriche')
        expect(s.richtig.map((k) => s.woerter[k]).join(','), a.id).toBe(soll[i])
        s.woerter.forEach((x, k) => { if (!s.richtig.includes(k) && !x.endsWith('.')) expect(s.komma!.fallen[k], `${a.id} ${x}`).not.toBe('') })
      })
    }
  })

  it('verbundene Sätze stimmen mit der Lösung von Hand überein, die alte Wortstellung zählt nicht', () => {
    liste('verbinden-1').forEach((a, i) => expect(loesung(a).startsWith(VERBINDEN[i]), a.id).toBe(true))
    for (const [name, soll] of Object.entries(FELDER)) liste(name).forEach((a, i) => {
      const s = spiel(a, 'sFall'), gut = soll[i].split('/')
      expect(s.richtig, a.id).toEqual(gut)
      gut.forEach((g, k) => {
        const p = pruefeSpielS(s, gut.map((x, m) => (m === k ? w(g).reverse().join(' ') : x)))
        expect(p.richtig, a.id).toBe(false)
        expect(p.rueck.length).toBeGreaterThan(10)
        expect(p.rueck, a.id).not.toContain(g)
      })
    })
  })

  it('im Text passen die Wörter von Hand, jede übrige Karte und jeder Tausch bekommt einen Tipp', () => {
    for (const [name, soll] of Object.entries(TEXT)) liste(name).forEach((a, i) => {
      const s = spiel(a, 'sPlan'), lsg = s.loesungen![0]
      expect(lsg.map((k) => s.karten[k]).join(','), a.id).toBe(soll[i])
      expect(new Set(s.karten).size, a.id).toBe(s.karten.length)
      s.karten.forEach((x, k) => {
        if (lsg.includes(k)) return
        expect(s.fallen![k], `${a.id} ${x}`).not.toBe('')
        lsg.forEach((_, m) => expect(pruefeSpielS(s, legen(s, lsg.map((y, n) => (n === m ? k : y)))).richtig).toBe(false))
      })
      const p = pruefeSpielS(s, legen(s, [lsg[1], lsg[0], ...lsg.slice(2)]))
      expect(p.richtig).toBe(false)
      expect(p.rueck, a.id).not.toContain('■')
    })
  })

  it('die Erklärungen sind zum Mitmachen, und kein Tipp nennt die Antwort', () => {
    for (const v of LEVEL7) for (const a of nebensatzAufgaben(v)) {
      const weg = wortartenWeg(a)!
      expect(weg.length, a.id).toBeGreaterThan(1)
      for (const k of weg) {
        /* Am Schluss steht die Aufgabe selbst noch einmal */
        if (k.art === 'spiel') { expect(k, a.id).toBe(weg.at(-1)); continue }
        if (k.art !== 'wahl') throw new Error(a.id)
        expect(k.wahl, `${a.id} ${k.titel}`).toContain(k.richtig)
        expect(new Set(k.wahl).size).toBe(k.wahl!.length)
        expect(k.tipp, `${a.id} ${k.titel}`).not.toContain(`«${k.richtig}»`)
      }
      for (const [, nomen] of JSON.stringify(weg).matchAll(/steht für «(.*?)»/g)) expect(nomen, a.id).toMatch(/^[A-ZÄÖÜ]/)
    }
  })
})
