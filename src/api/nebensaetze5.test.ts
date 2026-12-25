import { describe, expect, it } from 'vitest'
import { nebensatzAufgaben, NEBENSATZ_VORLAGEN } from './nebensaetze'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

const w = (t: string) => t.split(' ')
const l = (t: string) => t.split('|').map((x) => x.trim())
/** Von Hand aufgeschrieben, nicht aus dem Code übernommen: das Nomen vor dem Relativsatz und das letzte Wort des Relativsatzes */
const VON_BIS: Record<string, string[]> = {
  'finden-1': l('Buch lag|Tante wohnt|Hund wartet|Pullover hat|Baum trägt|Velo ist|Beeren wachsen|Lied macht|Foto hat|Katze miaut|Schiff ist|Kind sucht|Geschichten enden|Test haben|Frau sitzt|Weg führt|Apfel habe|Affe stiehlt|Brief ist|Brille sitzt|Film finden|Zelt kostet|Brote schmecken|Drachen spuckt'),
  'finden-2': l('Velo steht|Mann winkt|Suppe hat|Schlüssel suche|Kinder spielen|Haus steht|Kuchen hat|Frau wohnt|Pferd sprang|Zug fährt|Schuhe habe|Spiel spielen|Vogel sitzt|Jacke hängt|Mädchen sitzt|Berg besteigen|Lampe hängt|Eis liegt|Ritter hat|Bilder hat|Schiff liegt|Clown kennen|Uhr tickt|Kamel hat'),
}
const NOMEN = w('Tochter Hund Kind Freundin Dach Koch Tür Auto Schlüssel Katze Trainer Pferd Bruder Schwester Fell Garten Farbe Boot Affe Wirtin Baby Deckel Mutter Zimmer')
const PRONOMEN: Record<string, string[]> = {
  'pronomen-1': w('der die das die der die das die der die das die der die das die der die das die der die das die'),
  'pronomen-2': w('den der die das den die der den das den der den die den die der den das den der den die den den'),
  'pronomen-3': w('dem der dem denen den der dem denen dem dem die der dem denen den dem der dem denen den der dem dem denen'),
}
const RELATIVSATZ: Record<string, string[]> = {
  'verbinden-1': l('die viel schläft|der Trompete spielt|das lange dauert|die Gras fressen|der golden glänzt|die komisch riecht|das Papa gehört|die süss schmecken|das hoch springt|die Bilder malt|der grün funkelt|die Spanisch sprechen|die blau leuchtet|das sich versteckt|der Feuer spuckt|die näher kommen|der allein lebt|das Strom braucht|die Löcher haben|die Mäuse frisst|der schnell rollt|die laut läutet|das fröhlich macht|die weit weg wohnen'),
  'verbinden-2': l('der hundert Jahre alt ist|das sonst hier liegt|die in Bern wohnt|den ich gepflückt habe|die meinem Bruder gehören|das er gemalt hat|die über den Fluss führt|den Tim zerbrochen hat|die im Wald beginnt|der im Stall steht|die Opa geschrieben hat|das Fieber hat|den wir gestern gekauft haben|der nach Genf fährt|das alle kennen|die wir besucht haben|der eine rote Feder hat|die immer quietscht|das Lara genäht hat|die Papa gebraten hat|der den Weg kennt|die das Fenster zerbrochen haben|den er im Garten vergraben hat|die am wenigsten kosten'),
  'verbinden-3': l('das ich gestern gekauft habe|der neben uns wohnt|die Ben bestellt hat|den wir im Zug getroffen haben|das hier gespielt hat|die am Fenster sitzt|den wir am Samstag gesehen haben|die im Flur stehen|das Nina oft singt|der aus Basel kommt|die Mia gemalt hat|den Papa gebacken hat|das aus Holz ist|die uns Mathe gibt|den Lea im Garten gefunden hat|die im See baden|das Oma seit Mai fährt|der auf dem Berg steht|die ich jeden Tag trage|den die Piraten seit Jahren suchen|das gestern gewonnen hat|die Opa vergessen hat|der seine Nase verloren hat|die wir im Nebel entdeckt haben'),
}
/** Das Wort vor jedem Komma, das stehen muss */
const VOR_KOMMA: Record<string, string[]> = {
  'komma-1': w('Onkel Hamster Schere Heft Suppe Pferd Schuhe Zug Haus Knopf Höhle Vogel Bücher Kuh Spuren Radio Brot Mann Fisch Pullover Käse Kind Garten Kiste'),
  'komma-2': l('Jacke hängt|Schüler sitzt|Eis haben|Brücke führt|Mantel trägt|Hunde rennen|Zimmer hat|Weg führt|Äpfel liegen|Paket ist|Junge gehört|Lehrerin unterrichtet|Schloss steht|Ball hat|Ameisen krabbeln|Boot haben|Wecker klingelt|Torte bringt|Kind leihe|Baum hat|Leute stehen|Schaf kommt|Riese schläft|Tür führt'),
  'komma-3': l('Mann wohnt Hund|Frau führt Brot|Mädchen steht Ball|Bus kommt Dorf|Kinder schlafen Tier|Junge kenne Instrument|Buch liest Hexe|Lehrerin mögen Witze|Koch arbeitet Suppe|Pferd reitet Zaun|Katze gehört Vögel|Schatz suchen Insel|Baby liegt Hut|Piratin lenkt Ring|Zug fährt Wagen|Haus steht Keller|Tante lebt Karten|Affe kam Brille|Kind war Decke|Uhr hängt Zeiger|Bauer gehört Kühe|Fest planen Clown|Nachbarn wohnen Papagei|Detektiv sucht Spur'),
}
const ANDERE = w('der die das den dem denen welcher welche welches welchen welchem dass wo was er sie es ihn ihm Banane')
const WELCHER: Record<string, string> = { der: 'welcher', die: 'welche', das: 'welches', den: 'welchen', dem: 'welchem', denen: 'welchen' }
const LEVEL5 = NEBENSATZ_VORLAGEN.filter((v) => v.startsWith('nebensatz5-'))
const liste = (name: string): Aufgabe[] => nebensatzAufgaben(`nebensatz5-${name.split('-')[0]}`).filter((a) => a.id.startsWith(`nebensatz5-${name}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text
const ohne = (t: string) => t.replace(/[.,?!]/g, '')

describe('Haupt- und Nebensätze Level 5', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben, Auswahl immer mit vier Antworten', () => {
    expect(LEVEL5).toHaveLength(4)
    for (const v of LEVEL5) for (const s of [1, 2, 3]) {
      const x = liste(`${v.split('-')[1]}-${s}`)
      expect(x.length, `${v} ${s}`).toBe(24)
      expect(new Set(x.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size).toBe(24)
      for (const a of x) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else expect(new Set(a.antworten.map((y) => y.text)).size, a.id).toBe(4)
      }
    }
  })

  it('Der Relativsatz geht vom Wort nach dem Nomen bis zu seiner Personalform', () => {
    for (const [name, soll] of Object.entries(VON_BIS)) liste(name).forEach((a, i) => {
      const s = spiel(a, 'sSatz'), worte = s.woerter.map(ohne), [nomen, schluss] = soll[i].split(' '), von = worte.indexOf(nomen) + 1, bis = worte.indexOf(schluss, von)
      expect(von, a.id).toBeGreaterThan(0); expect(bis, a.id).toBeGreaterThan(von)
      expect(s.richtig.map((r, k) => (r ? k : -1)).filter((k) => k >= 0), a.id).toEqual(worte.map((_, k) => k).filter((k) => k >= von && k <= bis))
    })
  })

  it('Nur ein Nomen passt zum Relativsatz, das andere bekommt einen Tipp ohne die Lösung', () => {
    liste('finden-3').forEach((a, i) => {
      const s = spiel(a, 'sSatz')
      expect(s.woerter.filter((_, k) => s.richtig[k]).map(ohne), a.id).toEqual([NOMEN[i]])
      s.woerter.forEach((_, k) => {
        if (s.richtig[k]) return
        const p = pruefeSpielS(s, s.woerter.map((__, m) => (m === k ? String(s.farben[0]) : '')))
        expect(p.richtig, a.id).toBe(false); expect(p.rueck, a.id).toBeTruthy(); expect(p.rueck, a.id).not.toContain(NOMEN[i])
      })
    })
  })

  it('Das Relativpronomen stimmt mit der Lösung von Hand überein, auch welcher, welche und welches zählen', () => {
    liste('pronomen-1').forEach((a, i) => expect(loesung(a), a.id).toBe(PRONOMEN['pronomen-1'][i]))
    for (const name of ['pronomen-2', 'pronomen-3']) liste(name).forEach((a, i) => {
      const s = spiel(a, 'sFall'), r = PRONOMEN[name][i], auch = [r, WELCHER[r]]
      expect(s.richtig, a.id).toEqual([r])
      for (const x of auch) expect(pruefeSpielS(s, [x]).richtig, `${a.id} ${x}`).toBe(true)
      for (const x of ANDERE.filter((y) => !auch.includes(y))) {
        const p = pruefeSpielS(s, [x])
        expect(p.richtig, `${a.id} ${x}`).toBe(false); expect(p.rueck, `${a.id} ${x}`).toBeTruthy(); expect(p.rueck, `${a.id} ${x}`).not.toContain(`«${r}»`)
      }
    })
  })

  it('Aus zwei Sätzen wird einer: Lösung von Hand, jeder typische Fehler bekommt seinen Tipp', () => {
    liste('verbinden-1').forEach((a, i) => expect(loesung(a), a.id).toContain(`, ${RELATIVSATZ['verbinden-1'][i]}.`))
    for (const name of ['verbinden-2', 'verbinden-3']) liste(name).forEach((a, i) => {
      const s = spiel(a, 'sFall'), r = RELATIVSATZ[name][i], [pron, ...rest] = r.split(' '), verb = rest.at(-1)!
      expect(s.richtig, a.id).toEqual([r])
      const u = Array.isArray(s.umstellen) ? s.umstellen[0] : s.umstellen!
      for (const x of [r, `${r}.`, `${WELCHER[pron]} ${rest.join(' ')}`, `${u.vorn} ${r}${u.hinten ? `, ${u.hinten}` : ''}.`]) expect(pruefeSpielS(s, [x]).richtig, `${a.id} ${x}`).toBe(true)
      const alt = a.frage.split('«')[1].split('»')[0].split('. ')[1].replace('.', '')
      const falsch: [string, RegExp][] = [
        [alt, /^Die Piraten/.test(alt) ? /das Geschlecht und bei/ : /Beginne mit einem Relativpronomen/],
        [`dass ${rest.join(' ')}`, /Beginne mit einem Relativpronomen/],
        [`${pron === 'dem' ? 'der' : 'dem'} ${rest.join(' ')}`, /das Geschlecht und bei/],
        [`${pron} ${verb} ${rest.slice(0, -1).join(' ')}`, /wo steht im Relativsatz die Personalform/],
        [`${pron} ${u.relativ!.ersetzt} ${rest.join(' ')}`, /braucht es nicht mehr/],
        [`${pron} ${rest.slice(0, -1).join(' ')}`, /fehlt noch etwas/],
        [`${r} Banane`, /genau die Wörter/],
      ]
      for (const [x, tipp] of falsch) { const p = pruefeSpielS(s, [x]); expect(p.richtig, `${a.id} ${x}`).toBe(false); expect(p.rueck, `${a.id} ${x}`).toMatch(tipp); expect(p.rueck, a.id).not.toContain(r) }
    })
  })

  it('Die Kommas stehen dort, wo sie von Hand gesetzt wurden, und jedes falsche hat einen Tipp', () => {
    for (const [name, soll] of Object.entries(VOR_KOMMA)) liste(name).forEach((a, i) => {
      const s = spiel(a, 'sStriche'), gut = spielLoesungS(s)
      expect(s.richtig.map((k) => s.woerter[k]).join(' '), a.id).toBe(soll[i])
      s.woerter.slice(0, -1).forEach((wort, k) => {
        const p = pruefeSpielS(s, gut.map((y, m) => (m === k ? (y ? '' : '1') : y)))
        expect(p.richtig, `${a.id} ${wort}`).toBe(false)
        expect(p.rueck, `${a.id} ${wort}`).toMatch(s.richtig.includes(k) ? /fehlt noch ein Komma/ : /mitten im|geht der Relativsatz weiter/)
      })
    })
  })

  it('jede Aufgabe hat eine Erklärung zum Mitmachen, jedes Bild beginnt dort, wo das letzte aufhörte', () => {
    for (const v of LEVEL5) for (const a of nebensatzAufgaben(v)) {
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
