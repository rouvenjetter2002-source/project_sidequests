import { describe, expect, it } from 'vitest'
import { satzgliederAufgaben, SATZGLIEDER_VORLAGEN } from './satzglieder'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

/** Alle Lösungen von Hand geschrieben, nicht aus dem Code übernommen */
const FINDEN = ['einen Apfel,der Nachbarin,den Knochen,dem Grossvater,seinen Schlüssel,dem Jäger,einen Baum,ihrer Tante,den Torwart,der Lehrerin,den Salat,einem Drachen,meinen Fuss,meinem Bruder,den Esel,dem Publikum,den Bauernhof,dem Gast,einen Hut,dem Wolf,einen Schatz,seinem Helfer,seinen Freund,dem Clown',
  'D seiner Oma,A eine Lampe,A das Museum,D dem Publikum,A eine Maus,D seiner Lehrerin,A die roten Tulpen,D einem Igel,A das Fenster,A bunte Blätter,D dem Kind,D meiner Cousine,A das Brot,D seinem Besitzer,A frische Brötchen,D meinem kleinen Bruder,A ihren besten Freund,D den Gästen,A eine Ziege,D dem Bauern,A seine Mütze,D einem Zuschauer,A einen Damm,D einer fremden Frau',
  'D den Kindern,A einen Blumenstrauss,D den Enkeln,A die Suppe,D seinem Freund,A eine Salbe,D der Nachbarin,A einen Fisch,D meiner Schwester,A einen Knochen,D seiner Tante,A die Krone,D dem Baby,A ein Märchen,D der Kundin,A die Regeln,D dem Nachbarn,A frisches Heu,D jedem Kind,A eine lustige Karte,D der Lehrerin,A das Geheimnis,D den Gästen,A zwei Esel'].map((x) => x.split(','))
const N: Record<string, string> = { S: 'Subjekt', P: 'Prädikat', A: 'Akkusativobjekt', D: 'Dativobjekt' }
const WELCHES = ['ASDPDASAPSDADSDPASADASDP', 'SDASADSDASADASADSDASADSD']
/** Subjekt | Objekt, abwechselnd Dativ und Akkusativ */
const MALEN = 'das Bild|dem Mann,der Hund|den Kuchen,dieses Haus|meiner Tante,die ganze Familie|den Zug,die Spaghetti|den Kindern,die mutige Prinzessin|den roten Drachen,die Brille|dem Lehrer,mein Bruder|den Fussball,die Schuhe|dem Riesen,eine Tierärztin|den kranken Vogel,ein kleiner Hund|der Katze,der Lärm|meinen Vater,die Lieder|dem Publikum,die Zwillinge|einen Schneemann,ein Schwein|dem Bauern,ein Schild|den Weg,die Nachbarin|meinem Freund,die Frau|einen Schrei,alle Matrosen|dem Kapitän,eine kleine Maus|den Käse,die Stimme|der Sängerin,eine Gruppe aus Genf|den Berg,der Fisch|dem Gast,der Pöstler|den Brief'.split(',').map((x) => x.split('|'))
const FORM = 'meinem Bruder,meinen Cousin,dem Koch,den Dieb,dem Trainer,ihren Vater,meinem Onkel,den Torwart,dem Esel,unseren Freund,dem Jungen,den Hund,seinem Freund,einen Mann,ihrem Lehrer,meinen Bruder,meinem Grossvater,den Bäcker,dem Gast,den neuen Schüler,dem König,den Kater,einem Jäger,den Maler'.split(',')
/** Aus dem Wörterbuch im Kopf: nur Dativ, nur Akkusativ, kein Objekt */
const NUR_DATIV = 'helfen danken gratulieren gehören folgen zuhören gefallen vertrauen begegnen gehorchen dienen widersprechen zusehen nachlaufen entkommen schaden nützen fehlen ähneln zuwinken misstrauen beistehen zustimmen ausweichen'.split(' ')
const NUR_AKK = 'sehen suchen besuchen fragen treffen lieben finden hören wecken streicheln kennen fangen jagen tragen loben retten begrüssen stören umarmen überholen verfolgen bewundern füttern besiegen'.split(' ')
const KEINES = 'schlafen niesen gähnen husten zittern blühen stolpern frieren schnarchen aufwachen verschwinden verwelken sitzen faulenzen bellen hinfallen platzen einschlafen schwitzen hüpfen verblühen ankommen lachen umfallen'.split(' ')
const KURZ = ['ihn ihm sie ihr es ihnen sie ihm ihn ihr es ihnen sie ihm ihn ihr sie ihm es ihnen sie ihm sie ihr', 'ihr ihn sie ihr es ihm sie ihnen es ihm ihn ihm sie ihm sie ihm ihn ihr es ihnen sie ihm sie ihnen',
  'ihn+ihm es+ihr sie+ihnen ihn+ihm sie+ihr sie+ihm ihn+ihnen es+ihm sie+ihm ihn+ihr es+ihm ihn+ihnen sie+ihr ihn+ihm es+ihm es+ihnen sie+ihm sie+ihr sie+ihm sie+ihnen sie+ihm ihn+ihr es+ihm es+ihnen'].map((x) => x.split(' '))

const LEVEL3 = SATZGLIEDER_VORLAGEN.filter((v) => v.startsWith('satzglieder3-'))
const liste = (art: string, s: number): Aufgabe[] => satzgliederAufgaben(`satzglieder3-${art}`).filter((a) => a.id.startsWith(`satzglieder3-${art}-${s}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text
const angemalt = (x: { woerter: string[]; richtig: string[] }, farbe: number) => x.woerter.filter((_, k) => x.richtig[k] === String(farbe)).join(' ').replace('.', '')
const klein = (t: string) => t.toLowerCase()

describe('Satzglieder Level 3', () => {
  it('vier Typen, pro Schwierigkeit 24 verschiedene Aufgaben, die Lösung gilt, Auswahl mit vier Antworten', () => {
    expect(LEVEL3.length).toBe(4)
    for (const v of LEVEL3) for (const s of [1, 2, 3]) {
      const l = liste(v.split('-')[1], s)
      expect(l.length, `${v} ${s}`).toBe(24)
      expect(new Set(l.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten.map((x) => x.text)))).size).toBe(24)
      for (const a of l) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
      }
    }
  })

  it('Das Objekt finden: genau die Wörter von Hand, jedes falsche Wort bekommt einen Tipp', () => {
    liste('objekt', 1).forEach((a, i) => {
      expect(loesung(a), a.id).toBe(FINDEN[0][i])
      expect(a.frage.includes(i % 2 ? '» Wem ' : '» Wen oder was '), a.id).toBe(true)
    })
    for (const s of [2, 3]) liste('objekt', s).forEach((a, i) => {
      const x = spiel(a, 'sSatz'), [f, ...w] = FINDEN[s - 1][i].split(' ')
      expect(a.frage, a.id).toBe(`Tippe das ${N[f]} an.`)
      expect(klein(angemalt(x, f === 'A' ? 22 : 23)), a.id).toBe(klein(w.join(' ')))
      x.woerter.forEach((_, k) => {
        const p = pruefeSpielS(x, x.woerter.map((_, j) => (j === k ? String(x.farben[0]) : '')))
        expect(p.richtig, a.id).toBe(false)
        expect(p.rueck, a.id).toContain(x.richtig[k] ? 'Das stimmt, aber' : '«')
      })
    })
  })

  it('Subjekt oder Objekt: Namen und Farben von Hand', () => {
    for (const s of [1, 2]) liste('welches', s).forEach((a, i) => expect(loesung(a), a.id).toBe(N[WELCHES[s - 1][i]]))
    liste('welches', 3).forEach((a, i) => {
      const x = spiel(a, 'sSatz'), o = i % 2 ? 22 : 23
      expect(x.farben, a.id).toEqual([21, o])
      expect([klein(angemalt(x, 21)), klein(angemalt(x, o))], a.id).toEqual(MALEN[i].map(klein))
      const p = pruefeSpielS(x, x.richtig.map((r) => (r === '21' ? String(o) : r ? '21' : '')))
      expect(p.richtig, a.id).toBe(false)
      expect(p.rueck, a.id).toContain('falsche Farbe')
    })
  })

  it('Was braucht das Verb: jedes Verb steht nur dort, wo es eindeutig ist', () => {
    liste('braucht', 1).forEach((a, i) => expect(loesung(a), a.id).toBe(FORM[i]))
    liste('braucht', 2).forEach((a) => {
      const [gute, andere] = a.frage.includes('Dativobjekt') ? [NUR_DATIV, NUR_AKK] : [NUR_AKK, NUR_DATIV]
      a.antworten.forEach((x, k) => expect(k === a.richtig ? gute : andere, `${a.id} ${x.text}`).toContain(x.text))
    })
    liste('braucht', 3).forEach((a) => {
      const x = spiel(a, 'sKoerbe')
      x.karten.forEach((v, k) => expect([NUR_AKK, NUR_DATIV, KEINES][x.richtig[k]], `${a.id} ${v}`).toContain(v))
      expect([...x.richtig].sort(), a.id).toEqual([0, 1, 2])
    })
  })

  it('Das Objekt ersetzen: die kurzen Wörter von Hand, vertauscht gilt nicht', () => {
    liste('ersetzen', 1).forEach((a, i) => expect(loesung(a), a.id).toBe(KURZ[0][i]))
    for (const s of [2, 3]) liste('ersetzen', s).forEach((a, i) => {
      const x = spiel(a, 'sFall'), gut = KURZ[s - 1][i].split('+')
      expect(x.richtig, a.id).toEqual(gut)
      expect(pruefeSpielS(x, gut.map((w) => w.toUpperCase())).richtig, a.id).toBe(true)
      for (const w of ['ihn', 'ihm', 'ihr', 'ihnen', 'sie', 'es']) if (w !== gut[0]) {
        const p = pruefeSpielS(x, [w, ...gut.slice(1)])
        expect(p.richtig, a.id).toBe(false)
        expect(p.rueck, a.id).not.toContain(`«${gut[0]}»`)
      }
      if (s === 3) expect(pruefeSpielS(x, [gut[1], gut[0]]).richtig, a.id).toBe(false)
    })
  })

  it('Erklärung: die Lösung steht zur Wahl, der Tipp verrät sie nicht', () => {
    for (const v of LEVEL3) for (const a of satzgliederAufgaben(v)) for (const k of wortartenWeg(a).slice(0, -1)) {
      expect(k.wahl, a.id).toContain(k.richtig)
      expect(new Set(k.wahl).size, a.id).toBe(k.wahl!.length)
      expect(k.wahl!.length, a.id).toBeGreaterThan(1)
      expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`)
      if (k.bild?.art === 'glieder') for (const st of [k.bild.vor, k.bild.nach]) for (const nr of st.folge) expect(k.bild.teile[nr], a.id).toBeTruthy()
    }
  })
})
