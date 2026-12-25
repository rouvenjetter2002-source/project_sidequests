import { describe, expect, it } from 'vitest'
import { wortartenWeg } from './wortarten'
import { wortschatzAufgaben } from './wortschatz'
import { pruefeSpielS, type SpracheSpiel } from './spracheSpiel'
import type { Aufgabe } from './types'

/** Die Lösungen, hier noch einmal von Hand aufgeschrieben (nicht aus dem Code übernommen) */
const WAHL: Record<string, string> = {
  beide1: 'Hahn Bank Schlange Ball Blatt Zug Decke Pferd Nagel Strauss Schloss Note Feder Fliege Karte Tor Netz Tafel Kette Seite Blase Flügel Fach Schnecke',
  ergaenzen1: 'Arm Daumen Fuss Augen Ohr Hände Wasserfall Bär Biene Schnecke Decke Schwein Hose Bauch Daumen Faden Kinderspiel Fliegen Nagel Blatt Katze Wolken Elefanten Nase',
}
const GETIPPT: Record<string, string> = {
  beide2: 'Maus Mutter Linse Scheibe Wurzel Nadel Bremse Rolle Welle Gericht Stock Star Schimmel Drachen Schalter Strom Läufer Absatz Ton Pass Kamm Schale Erde Horn',
  beide3: 'Krone Brücke Umschlag Rost Boxer Bauer Gang Kapelle Mine Riegel Futter Bett Bogen Stimme Klammer Pflaster Hering Kern Becken Zunge Auge Block Zelle Auflauf',
}
/** Die ganzen Redewendungen zum Eintippen */
const GANZ = `Er redet um den heissen Brei herum.|Sie hat Hummeln im Hintern.|Er hat einen Frosch im Hals.|Sie wirft die Flinte ins Korn.|Er wirft das Geld zum Fenster hinaus.|Sie sitzen im gleichen Boot.|Sie sitzt auf glühenden Kohlen.|Er hat ein Brett vor dem Kopf.|Sie steckt den Kopf in den Sand.|Sie fällt mit der Tür ins Haus.|Er bekommt kalte Füsse.|Sie trägt ihr Herz auf der Zunge.|Er ist ins Fettnäpfchen getreten.|Sie hat es faustdick hinter den Ohren.|Er hat den Braten gerochen.|Sie schwebt auf Wolke sieben.|Er tappt im Dunkeln.|Er hat alles unter Dach und Fach.|Sie macht ein langes Gesicht.|Sie drückt ein Auge zu.|Er hat lange Finger.|Sie hat alle Hände voll zu tun.|Ihm platzt der Kragen.|Sie zerbricht sich den Kopf.`.split('|')
/** Welche Redewendung passt? (nur die wichtigsten Wörter) */
const PASSEND = 'Katze aus|Katze im Sack|Staub|Sand|Flinte|Öl|Kriegsbeil|Holzweg|Karte|Kürzeren|Nägel|Stier|Federn|Teufel|Gürtel|Brei|Tür|Fliegen|Mücke|Blatt|Fuss|Auge|Füsse|Kohlen'.split('|')
/** Wörter mit zwei Bedeutungen: der erste und der zweite Satz von jedem Wort */
const GEMEINT: Record<number, [string, string, string][]> = {
  1: [['Bank', 'Sitzen', 'Geld'], ['Maus', 'Tier', 'Computer'], ['Hahn', 'Tier', 'Waschbecken'], ['Schlange', 'Tier', 'Reihe'], ['Ball', 'Spielen', 'Fest'], ['Blatt', 'Baum', 'Papier'], ['Decke', 'Schlafen', 'Zimmer'], ['Strauss', 'Vogel', 'Blumen'], ['Fliege', 'Flügeln', 'Hals'], ['Note', 'Zeugnis', 'Ton'], ['Nagel', 'Finger', 'Metall'], ['Drachen', 'Märchen', 'Wind']],
  2: [['Schloss', 'Abschliessen', 'Könige'], ['Mutter', 'Kindern', 'Schraube'], ['Bremse', 'sticht', 'Anhalten'], ['Gericht', 'Essen', 'Richter'], ['Schimmel', 'Pferd', 'Belag'], ['Zug', 'Schienen', 'Figur'], ['Stock', 'Holz', 'Haus'], ['Strom', 'Energie', 'Fluss'], ['Schalter', 'Knopf', 'bedient'], ['Absatz', 'Schuh', 'Text'], ['Linse', 'Suppe', 'Glas'], ['Läufer', 'Sportler', 'Teppich']],
  3: [['zieht', 'Wohnort', 'zu sich'], ['hält', 'stehen', 'Hand'], ['trifft', 'begegnet', 'Ziel'], ['schlägt', 'gewinnt', 'rührt'], ['läuft', 'gezeigt', 'zu Fuss'], ['geht', 'funktioniert', 'zu Fuss'], ['brennt', 'weh', 'Flamme'], ['scheint', 'Licht', 'sieht so aus'], ['fällt', 'kleiner', 'Himmel'], ['passt', 'Form', 'Ball'], ['schneidet', 'Gesicht', 'Messer'], ['führt', 'vorne', 'Weg']],
}

const liste = (art: string, s: number): Aufgabe[] => wortschatzAufgaben(`wortschatz6-${art}`).filter((a) => a.id.startsWith(`wortschatz6-${art}-${s}-`))
const fall = (a: Aufgabe) => { const s = a.spiel as SpracheSpiel; if (s?.art !== 'sFall') throw new Error(a.id); return s }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text
const woerter = (t: string) => t.toLowerCase().split(/[^a-zäöü]+/)
const TYPEN = ['gemeint', 'beide', 'bedeutet', 'ergaenzen']

describe('Wortschatz Level 6', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben, Auswahl immer mit vier Antworten', () => {
    for (const t of TYPEN) for (const s of [1, 2, 3]) {
      const l = liste(t, s)
      expect(l.length).toBe(24)
      expect(new Set(l.map((a) => a.frage + JSON.stringify(a.spiel ?? ''))).size).toBe(24)
      for (const a of l) if (!a.spiel) expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
    }
  })

  it('Was ist gemeint: die Lösung passt zum Satz, die andere Bedeutung steht auch da', () => {
    for (const s of [1, 2, 3]) liste('gemeint', s).forEach((a, i) => {
      const [wort, ...b] = GEMEINT[s][Math.floor(i / 2)]
      expect(a.frage, a.id).toContain(`mit «${wort}» gemeint`)
      expect(loesung(a), a.id).toContain(b[i % 2])
      expect(a.antworten.filter((x) => x.text !== loesung(a) && x.text.includes(b[1 - (i % 2)])).length, a.id).toBe(1)
    })
  })

  it('Auswahl: die Lösung stimmt mit der eigenen Liste überein, und kein Tipp nennt sie', () => {
    for (const [k, t] of Object.entries(WAHL)) liste(k.slice(0, -1), Number(k.slice(-1))).forEach((a, i) => {
      const soll = t.split(' ')[i]
      expect(loesung(a)).toBe(soll)
      a.antworten.forEach((x, n) => { if (n !== a.richtig) expect(woerter(x.feedback), a.id).not.toContain(soll.toLowerCase()) })
    })
    liste('ergaenzen', 3).forEach((a, i) => {
      expect(loesung(a), a.id).toContain(PASSEND[i])
      const sie = loesung(a).startsWith('Sie ')
      for (const x of a.antworten) expect(x.text.startsWith(sie ? 'Sie ' : 'Er '), `${a.id} ${x.text}`).toBe(true)
    })
  })

  it('Ein Wort für zwei Sätze: einmal tippen genügt, und der Tipp sagt, in welchen Satz ein falsches Wort passt', () => {
    for (const [k, t] of Object.entries(GETIPPT)) liste(k.slice(0, -1), Number(k.slice(-1))).forEach((a, i) => {
      const s = fall(a), soll = t.split(' ')[i]
      expect((s.satz.match(/□/g) ?? []).length + (s.satz.match(/■/g) ?? []).length, a.id).toBe(2)
      expect(pruefeSpielS(s, [soll]).richtig, a.id).toBe(true)
      const falsch = Object.entries(s.verb![0] ?? {})
      expect(falsch.length, a.id).toBeGreaterThanOrEqual(2)
      for (const [e] of [...falsch, ['xyz']]) {
        const p = pruefeSpielS(s, [e])
        expect(p.richtig, `${a.id} ${e}`).toBe(false)
        expect(woerter(p.rueck), `${a.id} ${e}`).not.toContain(soll.toLowerCase())
      }
      expect(falsch.some(([, x]) => x.includes('ersten Satz')) && falsch.some(([, x]) => x.includes('zweiten Satz')), a.id).toBe(true)
    })
  })

  it('Redewendung eintippen: ergibt die ganze Redewendung, Tipps nennen das Wort nicht', () => {
    liste('ergaenzen', 2).forEach((a, i) => {
      const s = fall(a), satz = s.satz.split('\n')[1], [vor, nach] = satz.split('□'), soll = GANZ[i].slice(vor.length, GANZ[i].length - nach.length)
      expect(vor + soll + nach, a.id).toBe(GANZ[i])
      expect(pruefeSpielS(s, [soll]).richtig, a.id).toBe(true)
      for (const e of [...Object.keys(s.verb![0] ?? {}), 'xyz']) {
        const p = pruefeSpielS(s, [e])
        expect(p.richtig, `${a.id} ${e}`).toBe(false)
        expect(woerter(p.rueck), `${a.id} ${e}`).not.toContain(soll.toLowerCase())
      }
    })
  })

  it('Erklärungen: vollständige Karten, die richtige Antwort steht zur Wahl, die Bilder passen zum Satz', () => {
    for (const t of TYPEN) for (const a of wortschatzAufgaben(`wortschatz6-${t}`)) {
      const k = wortartenWeg(a)!
      expect(JSON.stringify([a, k]), a.id).not.toContain('undefined')
      for (const c of k) {
        if ('wahl' in c && c.wahl) { expect(new Set(c.wahl).size, a.id).toBe(c.wahl.length); expect(c.wahl, a.id).toContain(c.richtig) }
        const b = c.bild
        if (b?.art === 'zweige') for (const w of [b.wort, b.hilfe]) expect(b.satz.split(w).length, `${a.id} ${w}`).toBe(2)
      }
    }
  })
})
