import { describe, expect, it } from 'vitest'
import { wortartenWeg } from './wortarten'
import { wortschatzAufgaben } from './wortschatz'
import { spielLoesungS, pruefeSpielS, type SpracheSpiel } from './spracheSpiel'
import type { Aufgabe } from './types'

/** Die Lösungen, hier noch einmal von Hand aufgeschrieben (nicht aus dem Code übernommen) */
const WAHL: Record<string, string> = {
  bausteine1: 'nicht teilen|kann es essen|nicht hören|kann es waschen|keine Wolken|keine Zähne|schläft nicht|nichts wert|keine Kinder|in Stücke reissen|in Stücke gehen|nicht froh|nichts weh|keinen Zucker|sehr alt|keinen Fehler|kann es trinken|nicht nett|kann dort wohnen|kann es heilen|hört nichts|keinen Mut|sich nicht helfen|schon früher',
  bausteine3: 'Bäume gefällt|Kalk entfernen|Mut verloren|aus dem Boden gerissen|weggenommen|Eis weg|schreiben etwas|gibt den Pflanzen Wasser|Schicht aus Gold|Wände aus Glas|zu viel Salz|zu viele Fische|sei einfacher|zu wenig geschlafen|Hitze nicht kaputt|Keine Kugel|zu wenig zu essen|zu wenig Platz|weit oben|traut den Leuten nicht|nicht gut geworden|ohne Nachdenken|noch einmal|Niemand',
  satz1: 'ohne Wasser|ohne Geschmack|ohne Angst|sehr dunkel|nicht scharf|nicht gehorchen|sehr alt|nass und weich|viel Betrieb|fast leer|unsicher|sehr wütend|ganz trocken|kippte um|ganz plötzlich|alt und kaputt|ganz einfach|ganz voll|nicht teilen|hörte auf|wurde grösser|lieb und friedlich|gar nicht leicht|stark und haltbar',
  satz2: 'sehr dünn|sehr hell|gross und unhandlich|sehr ängstlich|nass und glatt|in Gedanken woanders|kaputt|sehr schnell|alt und brüchig|nicht gefährlich|sehr langweilig|gesund und kräftig|sehr leicht|gar nicht klar|viel zu genau|sehr kalt|fest gespannt|sehr klein|faul und langsam|ging allen ans Herz|gross und schwer|gern mit anderen|einsturzgefährdet|warm und verbraucht',
  fremdwort1: 'Abstand|Ergebnis|Einzelheiten|Streit|Möglichkeit|Kraft|Verbindung|Gespräch|Auskunft|Gegend|Zeichen|Versuch|Begabung|Geschenk|Fahrgast|Schriftsteller|Fahrer|Augenblick|Achtung|Angst|Anleitung|Zeichnung|Vorrat|Zweikampf',
  einsetzen1: 'Medikament|Instrument|Argument|Dokument|Pilot|Pirat|Patient|Polizist|Operation|Portion|Station|Tradition|Allergie|Batterie|Fantasie|Kopie|Motor|Direktor|Traktor|Ventilator|Tablett|Ballett|Skelett|Billett',
  einsetzen2: 'Diagnose|Diagonale|Dialog|Diagramm|Konferenz|Konkurrenz|Konsequenz|Kondition|Reportage|Reklamation|Reklame|Revanche|Expedition|Explosion|Exkursion|Expertin|Architekt|Archäologe|Astronaut|Assistent|Protokoll|Projekt|Programm|Produkt',
}
const GETIPPT: Record<string, string> = {
  bausteine2: 'brennen vergessen bewegen zerbrechen erklären besiegen Arbeit Eltern Blätter Bäume Ergebnis Furcht Ende bezahlen Fische Schnee regnet Salz Wasser lernen helfen tragen liefern lösen',
  fremdwort2: 'gleich kaputt ja nein schwierig gefährlich neu gleich klein beliebt geplant getrennt ganz schreibe reden einverstanden kleiner gibt zeigt sagt genau immer seltsam schnell',
}
/** Die Stelle, die hilft, und die Bedeutung */
const STELLE = 'schlief sofort ein=sehr müde|sprach mit niemandem=schlecht gelaunt|viel Trinkgeld=grosszügig|Hände zitterten=aufgeregt|viele Löcher=alt und abgenutzt|meldet sich=mit viel Einsatz dabei|schreit=sehr schnell wütend|Gänsehaut=unheimlich|nur einen Franken=sehr günstig|wiedergutmachen=es tat ihr leid|um Rat=von allen geachtet|alles stehen=mag nur weniges|blieben hungrig=nichts mehr übrig|drei Teller=ungeschickt|kaum noch Farben=fast ohne Farbe|zwei Wörter=redete wenig|niemandem=sagt nichts weiter|Zitronen=gar nicht süss|zweimal=passt gut auf|nass an=feucht und kalt|kaum aufstehen=ohne viel Kraft|gab nie auf=mit starkem Willen|Kein Auto=ganz blockiert|teuren Anzug=schön angezogen'.split('|').map((x) => x.split('='))
const DEUTSCH: Record<string, string> = Object.fromEntries('transparent=durchsichtig|aktuell=von heute|anonym=ohne Namen|flexibel=biegsam|stabil=fest|neutral=für niemanden|global=auf der ganzen Welt|regional=aus der Gegend|illegal=verboten|parallel=nebeneinander|maximal=höchstens|naiv=leichtgläubig|arrogant=eingebildet|sensibel=empfindlich|kreativ=voller Ideen|manuell=von Hand|provisorisch=nur vorläufig|original=echt|exotisch=aus fernen Ländern|historisch=aus alter Zeit|optimal=am besten|diskret=unauffällig|loyal=treu|mobil=beweglich|vegetarisch=ohne Fleisch|optisch=mit den Augen|akustisch=mit den Ohren'.split('|').map((x) => x.split('=')))
/** Schwer: das erste und das zweite Fremdwort */
const PLAN = 'Thermometer Rezept|Kilometer Respekt|Kilometer Thermometer|Respekt Rezept|Klima Krise|Klinik Kritik|Klinik Klima|Kritik Krise|Kompass Kompost|Kompromiss Komponist|Kompromiss Kompass|Komponist Kompost|Symbol System|Symptom Sinfonie|Symptom Symbol|Sinfonie System|Kandidat Kanal|Kanton Karton|Kanton Kandidat|Karton Kanal|Inserat Insekt|Internat Interview|Internat Inserat|Interview Insekt'.split('|').map((x) => x.split(' '))

const liste = (art: string, s: number): Aufgabe[] => wortschatzAufgaben(`wortschatz7-${art}`).filter((a) => a.id.startsWith(`wortschatz7-${art}-${s}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text
const woerter = (t: string) => t.toLowerCase().split(/[^a-zäöü]+/)
const TYPEN = ['bausteine', 'satz', 'fremdwort', 'einsetzen']

describe('Wortschatz Level 7', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben, Auswahl immer mit vier Antworten', () => {
    for (const t of TYPEN) for (const s of [1, 2, 3]) {
      const l = liste(t, s)
      expect(l.length).toBe(24)
      expect(new Set(l.map((a) => a.frage + JSON.stringify(a.spiel ?? ''))).size).toBe(24)
      for (const a of l) if (!a.spiel) expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
    }
  })

  it('Auswahl: genau eine Antwort passt zur eigenen Liste, und kein Tipp nennt sie', () => {
    for (const [k, t] of Object.entries(WAHL)) liste(k.slice(0, -1), Number(k.slice(-1))).forEach((a, i) => {
      const soll = t.split('|')[i]
      expect(loesung(a).toLowerCase(), a.id).toContain(soll.toLowerCase())
      a.antworten.forEach((x, n) => { if (n !== a.richtig) expect(x.feedback, a.id).not.toContain(loesung(a)) })
    })
  })

  it('Eintippen: die Lösung zählt, falsche Wörter nie, und Tipps nennen sie nicht', () => {
    for (const [k, t] of Object.entries(GETIPPT)) liste(k.slice(0, -1), Number(k.slice(-1))).forEach((a, i) => {
      const s = spiel(a, 'sFall'), soll = t.split(' ')[i]
      for (const w of [soll, ...(s.mehr?.[0] ?? [])]) expect(pruefeSpielS(s, [w]).richtig, `${a.id} ${w}`).toBe(true)
      const falsch = Object.keys(s.verb![0] ?? {})
      expect(falsch.length, a.id).toBeGreaterThanOrEqual(2)
      for (const e of [...falsch, 'xyz']) {
        const p = pruefeSpielS(s, [e])
        expect(p.richtig, `${a.id} ${e}`).toBe(false)
        expect(woerter(p.rueck), `${a.id} ${e}`).not.toContain(soll.toLowerCase())
      }
    })
  })

  it('Stelle antippen: nur die richtige Stelle mit der richtigen Bedeutung zählt, die Stelle ist nicht immer am gleichen Platz', () => {
    const plaetze = new Set<number>()
    liste('satz', 3).forEach((a, i) => {
      const s = spiel(a, 'sStelle'), [hilfe, gut] = STELLE[i]
      plaetze.add(s.richtig)
      expect(s.teile[s.richtig], a.id).toContain(hilfe)
      expect(new Set(s.wahl).size, a.id).toBe(4)
      expect(a.frage, a.id).toContain(`«${s.teile[s.wort].replace('.', '')}»`)
      s.teile.forEach((_, x) => s.wahl.forEach((w, y) => {
        if (x === s.wort) return
        const p = pruefeSpielS(s, [String(x), String(y)]), stimmt = x === s.richtig && w === gut
        expect(p.richtig, `${a.id} ${x} ${w}`).toBe(stimmt)
        if (!stimmt) expect(p.rueck, a.id).not.toContain(gut)
      }))
    })
    expect(plaetze.size).toBe(2)
  })

  it('Fremdwörter zuordnen und einsetzen: Paare stimmen, keine Karte doppelt', () => {
    for (const a of liste('fremdwort', 3)) {
      const s = spiel(a, 'sKoerbe')
      expect(new Set(s.karten).size, a.id).toBe(3)
      s.karten.forEach((k, i) => expect(k, a.id).toBe(DEUTSCH[s.koerbe[s.richtig[i]]]))
      expect(pruefeSpielS(s, spielLoesungS(s)).richtig, a.id).toBe(true)
    }
    liste('einsetzen', 3).forEach((a, i) => {
      const s = spiel(a, 'sPlan')
      expect(new Set(s.karten).size, a.id).toBe(4)
      expect(s.loesungen.map((l) => l.map((k) => s.karten[k])), a.id).toEqual([PLAN[i]])
      expect(pruefeSpielS(s, spielLoesungS(s)).richtig, a.id).toBe(true)
    })
  })

  it('Erklärungen: vollständige Karten, die richtige Antwort steht zur Wahl, die Bilder passen zum Satz', () => {
    for (const t of TYPEN) for (const a of wortschatzAufgaben(`wortschatz7-${t}`)) {
      const k = wortartenWeg(a)!
      expect(JSON.stringify([a, k]), a.id).not.toContain('undefined')
      for (const c of k) {
        if ('wahl' in c && c.wahl) { expect(new Set(c.wahl).size, a.id).toBe(c.wahl.length); expect(c.wahl, a.id).toContain(c.richtig) }
        const b = c.bild
        if (b?.art === 'decke') for (const w of [b.wort, b.hilfe]) expect(b.satz.split(w).length, `${a.id} ${w}`).toBe(2)
      }
    }
  })
})
