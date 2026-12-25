import { describe, expect, it } from 'vitest'
import { satzgliederAufgaben, SATZGLIEDER_VORLAGEN } from './satzglieder'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

/** Alle Lösungen von Hand geschrieben, nicht aus dem Code übernommen */
const PRAEDIKAT = ['schläft,hält,kocht,rennen,spielt,glitzert,zeichnet,klopft,besuchen,erklärt,sitzt,bläst,suche,duschen,galoppiert,wiegt,kräht,verliert,läuten,brummt,schreibst,giesst,sammelt,klettert',
  'rufe an,kommt an,macht auf,räumt auf,laden ein,teilt aus,schlafen aus,hängt auf,fliegt ab,ziehst an,packt ein,schaut an,macht auf,läuft nach,fallen ab,trinkt aus,treibt an,tauschen aus,schreibt ab,geht unter,liest vor,wäscht ab,zieht aus,hält an',
  'will aufräumen,hat versteckt,kann fliegen,sind gefahren,musst waschen,darf schauen,hat gemacht,ist gefallen,werden spielen,möchte backen,hat geweckt,hat gebracht,soll besuchen,wird verschwinden,hat gewartet,ist gesprungen,kann lesen,hat geholt,wollen beobachten,hat repariert,müssen trinken,sind geflohen,hat gekauft,haben gesungen'].map((x) => x.split(','))
const ORTE = ['macht auf,macht zu,ruft an,stehen auf,kauft ein,ziehe aus,laden ein,wäscht ab,kommst mit,liest vor,räumt auf,kommt an,schaltet ein,schalte aus,wirft weg,ziehen an,isst auf,dreht um,hören zu,läuft weg,hängt auf,macht aus,bringen mit,gibt zurück',
  'steigen ein,steigt aus,wacht auf,schreibe ab,packt ein,packst aus,nimmt mit,kommen zurück,leihen aus,fängt an,hört auf,fahren weg,fällt um,bereitet vor,denke nach,schläft ein,füllt aus,schliesst zu,schaust an,fährt ab,sammelt ein,fällt hin,rennen los,schreiben auf',
  'hat abgeholt,ist angekommen,hat ausgemacht,haben eingekauft,ist weggelaufen,habe eingeladen,hast aufgegessen,ist eingeschlafen,haben aufgeräumt,hat mitgenommen,ist umgefallen,hat angerufen,sind abgefahren,hat vorgelesen,habt weggeworfen,sind zurückgekommen,bin aufgewacht,hat angezogen,hast ausgeliehen,ist eingestiegen,hat abgeschrieben,ist hingefallen,hat aufgehängt,hat angehalten'].map((x) => x.split(','))
const SUBJEKT = ['der Hund,Mia,der Vater,die Katze,der Koch,der Wolf,das Baby,Tim,die Lehrerin,meine Schwester,der Vogel,Opa,das Pferd,die Frau,der Frosch,Lara,der Affe,Onkel Max,der Bäcker,das Kind,der Bär,die Biene,der Maler,Nino',
  'meine Tante,eine Rose,die Sonne,ein Eichhörnchen,unser Nachbar,das Licht,der Unterricht,ein Lastwagen,mein Cousin,der Kater,mein Vater,ein Handschuh,unsere Mannschaft,dein Bruder,ein Ballon,die Amsel,der Polizist,eine Frau,deine Oma,ein Drache,mein Grossvater,eine Ente,mein Schal,der Clown',
  'mein kleiner Bruder,ein freundliches Mädchen,die kleine Schwester von Lea,der hungrige Bär,das bunte Bild,der neue Schüler,der alte Pirat,meine beste Freundin,der junge Mechaniker,unser müder Lehrer,die berühmte Sängerin,der Vater von Nico,das freche Eichhörnchen,die ganze Klasse,der mutige Junge,meine grosse Schwester,das kleine Kind,das schwarze Schaf,der starke Onkel von Mia,die ganze Familie,die nette Gärtnerin,ein schneller Reiter,der schlaue Fuchs,der neue Koch'].map((x) => x.split(','))
const PASST = ['spielen rennt backen singt wohnen sucht springt fliegen holt rufen trinkt streichen steht weint schreien kommt klettert schwimmen bauen schreibt kauft tragen erzählt scheint',
  'singen lacht schlafen läuft fahren isst tragen hilft lesen fällt sieht werfen gibt halten schläft waschen spricht vergessen fängt nehmen trifft wachsen lässt fressen',
  'liegen geht steht wohnen spielt bellen wartet kochen hängen singt schwimmen kauft kommt braucht fliegen feiert glänzen bleiben sucht kosten tanzen klingelt rennt schlafen'].map((x) => x.split(' '))

const LEVEL2 = SATZGLIEDER_VORLAGEN.filter((v) => v.startsWith('satzglieder2-'))
const liste = (art: string, s: number): Aufgabe[] => satzgliederAufgaben(`satzglieder2-${art}`).filter((a) => a.id.startsWith(`satzglieder2-${art}-${s}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const punktlos = (t: string) => t.replace('.', '')

describe('Satzglieder Level 2', () => {
  it('vier Typen, pro Schwierigkeit 24 verschiedene Aufgaben, die Lösung gilt, Auswahl mit vier Antworten', () => {
    expect(LEVEL2.length).toBe(4)
    for (const v of LEVEL2) for (const s of [1, 2, 3]) {
      const l = liste(v.split('-')[1], s)
      expect(l.length, `${v} ${s}`).toBe(24)
      expect(new Set(l.map((a) => a.frage + JSON.stringify(a.spiel ?? ''))).size).toBe(24)
      for (const a of l) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
      }
    }
  })

  it('Prädikat und Subjekt antippen: genau die Wörter von Hand, ein halbes Ergebnis bekommt den Tipp', () => {
    for (const [art, loesungen, ab] of [['praedikat', PRAEDIKAT, 1], ['subjekt', SUBJEKT, 2]] as const) for (const s of [1, 2, 3]) {
      if (s < ab) continue
      liste(art, s).forEach((a, i) => {
        const x = spiel(a, 'sSatz'), da = x.woerter.map((_, k) => k).filter((k) => x.richtig[k])
        expect(da.map((k) => punktlos(x.woerter[k])).join(' '), a.id).toBe(loesungen[s - 1][i])
        x.woerter.forEach((w, k) => {
          const p = pruefeSpielS(x, x.woerter.map((_, j) => (j === k ? String(x.farben[0]) : '')))
          if (da.length === 1 && da[0] === k) return expect(p.richtig, a.id).toBe(true)
          expect(p.richtig, `${a.id} ${w}`).toBe(false)
          expect(p.rueck, `${a.id} ${w}`).toContain(da.includes(k) ? 'Das stimmt, aber' : '«')
        })
      })
    }
    liste('subjekt', 1).forEach((a, i) => expect(a.antworten[a.richtig].text, a.id).toBe(SUBJEKT[0][i]))
  })

  it('Prädikat an zwei Orten: beide Teile von Hand, klein oder gross geschrieben', () => {
    for (const s of [1, 2, 3]) liste('orte', s).forEach((a, i) => {
      const [eins, zwei] = ORTE[s - 1][i].split(' '), x = a.spiel as SpracheSpiel, satz = (x as { satz: string }).satz
      expect(a.antworten[a.richtig].text, a.id).toBe(satz.replace('□', eins).replace('□', zwei))
      if (s === 1) return
      const f = spiel(a, 'sFall')
      expect(pruefeSpielS(f, [eins.toUpperCase(), zwei]).richtig, a.id).toBe(true)
      expect(pruefeSpielS(f, [zwei, eins]).richtig, a.id).toBe(false)
      const verb = /«(.+?)»/.exec(a.frage)![1]
      const p = pruefeSpielS(f, s === 2 ? [verb, zwei] : [eins, `ge${zwei.replace('ge', '')}`])
      expect(p.richtig, a.id).toBe(false)
      expect(p.rueck, a.id).toContain(s === 2 ? 'trennt sich' : '«ge»')
    })
  })

  it('Subjekt und Verb: die Form von Hand gilt, die andere Zahl bekommt einen eigenen Tipp', () => {
    for (const s of [1, 2, 3]) liste('passt', s).forEach((a, i) => {
      const gut = PASST[s - 1][i]
      if (s === 1) return expect(a.antworten[a.richtig].text, a.id).toBe(gut)
      const x = spiel(a, 'sFall')
      expect(pruefeSpielS(x, [gut]).richtig, a.id).toBe(true)
      const [falsch] = Object.keys(x.verb![0])
      const p = pruefeSpielS(x, [falsch])
      expect(p.richtig, a.id).toBe(false)
      expect(p.rueck, a.id).toBe(x.verb![0][falsch])
    })
  })

  it('Erklärung: die Lösung steht zur Wahl, der Tipp verrät sie nicht, jeder Satzteil bleibt im Bild', () => {
    for (const v of LEVEL2) for (const a of satzgliederAufgaben(v)) for (const k of wortartenWeg(a).slice(0, -1)) {
      expect(k.wahl, a.id).toContain(k.richtig)
      expect(new Set(k.wahl).size, a.id).toBe(k.wahl!.length)
      expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`)
      if (k.bild?.art !== 'glieder') continue
      for (const st of [k.bild.vor, k.bild.nach]) expect([...st.folge].sort(), a.id).toEqual(k.bild.teile.map((_, i) => i))
    }
  })
})
