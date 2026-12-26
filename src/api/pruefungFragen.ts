/*
  Abschlussprüfung: 10 Fragen pro Schuljahr, zu jeder Lektion zwei. Zusammen kommen alle Schritte vor, die das Niveau gelernt hat.
  Die Aufgaben kommen aus den geprüften Lernkontrollen, aber mit eigenen Zahlen für jedes Kind.
  NUR FÜR DIE LEHRPERSON: Diese Datei wird nie von einer Kinderseite geladen. Das Kind bekommt nur «PruefungFrage» (ohne Lösung).
*/
import { lektionKontrolle } from './lektionSchritte'
import { LEKTIONEN } from './lektionen'
import { teilNochNicht, teilStimmt } from './teilPruefen'
import type { AufgabeTeil, Niveau } from './types'
import type { PruefungFrage, PruefungTeil } from './pruefung'

/** Ein Teil aus der Lernkontrolle: Nummer der Aufgabe und des Teils, auf Wunsch mit einem Satz davor oder einem ersetzten Satzstück */
type Wahl = [aufgabe: number, teil: number, text?: string | [alt: string, neu: string]]
interface FrageBauplan { titel: string; teile: Wahl[] }
interface LektionBauplan { lektion: string; fragen: Record<Niveau, [FrageBauplan, FrageBauplan]> }

const ANDERE_REIHE = 'Eine andere Reihe:'
const ANDERE_REIHE_TERM: [string, string] = ['beschreibt eine Reihe', 'beschreibt eine andere Reihe']
const ANDERES_BEET: [string, string] = ['Ein Beet', 'Ein anderes Beet']

export const PRUEFUNGEN: { id: string; name: string; klasse: string; lektionen: LektionBauplan[] }[] = [
  {
    id: 'm6-1', name: 'Terme und Variablen', klasse: '1. Sek',
    lektionen: [
      {
        lektion: 'm6-1-figurenfolgen-terme',
        fragen: {
          leicht: [
            { titel: 'Figuren aus Plättchen', teile: [[1, 0, 'Hier siehst du die Figuren 1, 2 und 3.'], [1, 2]] },
            { titel: 'Regel und Term', teile: [[2, 0], [3, 0, ANDERE_REIHE]] },
          ],
          mittel: [
            { titel: 'Figuren aus Plättchen', teile: [[1, 0], [1, 2], [4, 0, ANDERE_REIHE]] },
            { titel: 'Der Term einer Reihe', teile: [[5, 0], [7, 0, ANDERE_REIHE_TERM], [7, 1]] },
          ],
          schwer: [
            { titel: 'Figuren aus Plättchen', teile: [[1, 0], [1, 2], [4, 0, ANDERE_REIHE]] },
            { titel: 'Der Term einer Reihe', teile: [[5, 0], [7, 0, ANDERE_REIHE_TERM], [7, 1]] },
          ],
        },
      },
      {
        lektion: 'm6-2-wachsende-muster',
        fragen: {
          leicht: [
            { titel: 'Quadrate aus Plättchen', teile: [[1, 0], [1, 1]] },
            { titel: 'Wie wächst die Reihe?', teile: [[2, 0], [3, 0]] },
          ],
          mittel: [
            { titel: 'Quadrate aus Plättchen', teile: [[2, 0], [4, 0]] },
            { titel: 'Wie wächst die Reihe?', teile: [[5, 0], [7, 0]] },
          ],
          schwer: [
            { titel: 'Quadrate aus Plättchen', teile: [[2, 0], [4, 0]] },
            { titel: 'Wie wächst die Reihe?', teile: [[6, 0], [7, 0]] },
          ],
        },
      },
      {
        lektion: 'm6-5-terme-alltag',
        fragen: {
          leicht: [
            { titel: 'Preise berechnen', teile: [[1, 0], [2, 0]] },
            { titel: 'Preise als Term', teile: [[2, 1], [3, 1]] },
          ],
          mittel: [
            { titel: 'Preise berechnen', teile: [[2, 1], [3, 0]] },
            { titel: 'Preise vergleichen', teile: [[5, 1], [7, 1]] },
          ],
          schwer: [
            { titel: 'Preise berechnen', teile: [[2, 1], [3, 0]] },
            { titel: 'Preise vergleichen', teile: [[5, 1], [8, 0]] },
          ],
        },
      },
      {
        lektion: 'm6-3-summen-klammern',
        fragen: {
          leicht: [
            { titel: 'Längen und gleiche Terme', teile: [[1, 0], [2, 0]] },
            { titel: 'Terme kürzer schreiben', teile: [[3, 0], [3, 1]] },
          ],
          mittel: [
            { titel: 'Längen und gleiche Terme', teile: [[2, 0], [4, 1]] },
            { titel: 'Terme kürzer schreiben', teile: [[5, 0], [7, 0]] },
          ],
          schwer: [
            { titel: 'Längen und gleiche Terme', teile: [[2, 1], [4, 1]] },
            { titel: 'Terme kürzer schreiben', teile: [[5, 0], [7, 1]] },
          ],
        },
      },
      {
        lektion: 'm6-6-rechtecke-zahlentricks',
        fragen: {
          leicht: [
            { titel: 'Beete', teile: [[1, 0], [2, 0, ANDERES_BEET]] },
            { titel: 'Zahlentricks', teile: [[3, 0], [3, 1]] },
          ],
          mittel: [
            { titel: 'Beete', teile: [[1, 0], [4, 0, ANDERES_BEET]] },
            { titel: 'Zahlentricks und Behauptungen', teile: [[5, 0], [7, 0]] },
          ],
          schwer: [
            { titel: 'Beete', teile: [[1, 0], [4, 0, ANDERES_BEET]] },
            { titel: 'Zahlentricks und Beweise', teile: [[5, 0], [8, 1]] },
          ],
        },
      },
    ],
  },
]
export const pruefungVorlage = (id: string) => PRUEFUNGEN.find((p) => p.id === id)

/** Eine fertige Frage für die Lehrperson: was das Kind sieht, dazu zu jedem Teil die ganze Aufgabe mit Lösung */
export interface PruefungFrageMitLoesung { frage: PruefungFrage; loesung: AufgabeTeil[] }

/** Ein Term zählt 2 Punkte, eine Zahl oder eine Auswahl 1 Punkt */
const punkteFuer = (t: AufgabeTeil) => (t.art === 'term' ? 2 : 1)

/** Alles, was das Kind sehen darf. Neue Felder kommen nur dazu, wenn sie hier ausdrücklich stehen. */
function fuerKind(t: AufgabeTeil, text?: Wahl[2]): PruefungTeil {
  const k: PruefungTeil = { frage: typeof text === 'string' ? `${text} ${t.frage}` : text ? t.frage.replace(text[0], text[1]) : t.frage, art: t.art as PruefungTeil['art'], punkte: punkteFuer(t) }
  if (t.antworten) k.antworten = t.antworten
  if (t.etikett) k.etikett = t.etikett
  if (t.bruch) k.feld = /\/\(?\d*[a-z]/.test(t.richtig) ? 'bruch-buchstabe' : 'bruch'
  else if (t.formel) k.feld = 'formel'
  if (t.streifen) k.figuren = { s: t.streifen.s, k: t.streifen.k, bis: Math.min(3, t.streifen.n) }
  if (t.quadrate) k.quadrate = t.quadrate
  if (t.beet) k.beet = t.beet
  if (t.graph) k.graph = t.graph
  if (t.folge) k.folge = t.folge
  if (t.tabelle) k.tabelle = t.tabelle
  return k
}

/** Die zwei Fragen einer Lektion mit den Zahlen aus «samen» und «platz» */
function lektionFragen(l: LektionBauplan, niveau: Niveau, samen: number, platz: number): PruefungFrageMitLoesung[] {
  const aufgaben = lektionKontrolle(l.lektion, niveau, `pruefung-${samen}-${platz}`, samen, platz, `pruefung-${samen}`)
  return l.fragen[niveau].map((f) => {
    const teile = f.teile.map(([a, t]) => {
      const teil = aufgaben.find((x) => x.id === `k${a}`)?.teile[t]
      if (!teil) throw new Error(`In der Prüfung fehlt ${l.lektion}, ${niveau}, Aufgabe ${a}, Teil ${t}.`)
      return teil
    })
    return {
      frage: { titel: f.titel, teile: teile.map((t, i) => fuerKind(t, f.teile[i][2])) },
      loesung: teile.map(({ hinweise: _h, tipp: _t, fehler: _f, ...rest }) => rest),
    }
  })
}

/** Steht die Lösung eines Teils zufällig im Text eines anderen Teils derselben Frage? */
const verraetSich = (f: PruefungFrageMitLoesung) => f.loesung.some((t, i) => t.art === 'term' && f.frage.teile.some((x, j) => j !== i && x.frage.includes(` ${t.richtig} `)))

const VERSUCHE = 30
/**
 * Die 10 Fragen für jedes Kind, in der Reihenfolge der Liste. «lauf» ist eine Zufallszahl: Ein neuer Lauf gibt neue Zahlen (Nachprüfung).
 * Jede Frage wird neu gewürfelt, solange ein anderes Kind sie schon hat. Bei Fragen mit wenigen Möglichkeiten bekommt sie,
 * wer in der Liste möglichst weit weg ist.
 */
export function pruefungenBauen(id: string, niveaus: Niveau[], lauf: number): PruefungFrageMitLoesung[][] {
  const vorlage = pruefungVorlage(id)
  if (!vorlage) throw new Error('Diese Prüfung gibt es nicht.')
  /** Frage als Text → Platz des Kindes, das sie zuletzt bekommen hat */
  const zuletzt = new Map<string, number>()
  return niveaus.map((niveau, platz) =>
    vorlage.lektionen.flatMap((l) => {
      const gewaehlt: PruefungFrageMitLoesung[] = []
      const besterPlatz: number[] = []
      for (let v = 0; v < VERSUCHE && (v === 0 || besterPlatz.some((x) => x >= 0)); v++) {
        lektionFragen(l, niveau, lauf + v * 7919, platz).forEach((f, i) => {
          const wer = verraetSich(f) ? Infinity : zuletzt.get(JSON.stringify(f.frage)) ?? -1
          if (v === 0 || wer < besterPlatz[i]) { gewaehlt[i] = f; besterPlatz[i] = wer }
        })
      }
      gewaehlt.forEach((f) => zuletzt.set(JSON.stringify(f.frage), platz))
      return gewaehlt
    }),
  )
}

export const lektionName = (id: string) => LEKTIONEN.find((l) => l.id === id)?.name ?? ''

/** Vorschlag der Korrektur: volle Punkte, halbe Punkte (stimmt, aber nicht fertig geschrieben) oder keine */
export function vorschlag(t: AufgabeTeil, punkte: number, antwort: string): { punkte: number; grund: string } {
  if (antwort.trim() === '') return { punkte: 0, grund: 'Keine Antwort' }
  const nochNicht = teilNochNicht(t, antwort)
  if (nochNicht && !t.anders) return { punkte: punkte / 2, grund: 'Gleich viel, aber nicht fertig geschrieben' }
  return !nochNicht && teilStimmt(t, antwort) ? { punkte, grund: 'Richtig' } : { punkte: 0, grund: 'Falsch' }
}
