/*
  Live-Quiz mit den normalen Aufgaben der Grundkurse (Mathe, Deutsch, …).
  Diese Aufgaben liegen im Programm. Hier werden die passenden ausgewählt (nur «Antwort wählen», nur Text als Antwort,
  Bild nur als fertige Grafik) und beim Start des Quiz an die Datenbank geschickt.
*/
import { aufgabenPool } from './dummyAufgaben'
import { grundAuswahl } from './grundSpiel'
import { quizWandeln } from './quizWandler'
import { api } from './index'
import type { Aufgabe, Erklaerung, Id } from './types'
import { mischen } from './arten'
import { entwurfGueltig, leererEntwurf, type AufgabenEntwurf } from './hubAufgaben'

export interface QuizGrundFrage {
  frage: string
  antworten: string[]
  richtig: number
  bild: { svg: string; alt: string } | { name: string; alt: string } | null
  /** Die Erklärung der Aufgabe (wird nicht an die Datenbank der Frage geschickt, sondern separat gespeichert) */
  erklaerung: Erklaerung | null
}

/** Eignet sich die Aufgabe fürs Live-Quiz? (Antworten wählen, nur Text, Frage und Bild nicht zu lang) */
export function fuersQuizGeeignet(a: Aufgabe): boolean {
  if (a.ohneLevel || a.eingabe || a.eingabe2 || a.faerben || a.freieZahl || a.eigeneArt || a.spiel || a.strahl || a.ordnen || a.zahl || a.legen || a.folge) return false
  if (a.frage.trim().length === 0 || a.frage.length > 300) return false
  if (a.antworten.length < 2 || a.antworten.length > 6) return false
  if (a.richtig < 0 || a.richtig >= a.antworten.length) return false
  if (a.antworten.some((x) => x.svg || !x.text.trim() || x.text.length > 150)) return false
  const b = a.bild
  if (b && (b.url || !(b.svg ? b.svg.length <= 30000 : !!b.name) || b.alt.length > 300)) return false
  /* Zwei gleiche Antworten würden das Quiz unklar machen */
  return new Set(a.antworten.map((x) => x.text.trim().toLocaleLowerCase('de-CH'))).size === a.antworten.length
}

let gewandelt: Aufgabe[] | null = null
/** Eingabe-Aufgaben als Auswahlfragen. Einmal berechnet und dann behalten. */
const ausEingaben = () => (gewandelt ??= quizWandeln(aufgabenPool))

/** Geeignete Aufgaben eines Themas, optional nur einer Stufe */
export function quizAufgabenVon(themaId: Id, stufe: number | null = null): Aufgabe[] {
  return [...grundAuswahl(), ...ausEingaben(), ...aufgabenPool].filter((a) => a.themaId === themaId && (stufe === null || a.stufe === stufe) && fuersQuizGeeignet(a))
}

/** Wählt zufällig «anzahl» verschiedene Fragen. Aufgaben mit gleicher Frage und gleicher richtiger Antwort kommen nur einmal vor. */
export function grundkursFragen(themaId: Id, anzahl: number, stufe: number | readonly number[] | null = null, zufall: () => number = Math.random): QuizGrundFrage[] {
  const gesehen = new Set<string>()
  const ergebnis: QuizGrundFrage[] = []
  for (const a of mischen(quizAufgabenVon(themaId, typeof stufe === 'number' ? stufe : null).filter(a => !Array.isArray(stufe) || stufe.includes(a.stufe)), zufall)) {
    const schluessel = `${a.frage}|${a.antworten[a.richtig]?.text}`
    if (gesehen.has(schluessel)) continue
    gesehen.add(schluessel)
    const reihe = a.mischen ? mischen(a.antworten.map((_, i) => i), zufall) : a.antworten.map((_, i) => i)
    ergebnis.push({
      frage: a.frage.trim(),
      antworten: reihe.map((i) => (a.antworten[i] as { text: string }).text.trim()),
      richtig: reihe.indexOf(a.richtig),
      /* Auch eine Erklärung nur mit Merksatz (ohne Schritte) zählt: sie erscheint als eine Karte */
      erklaerung: a.erklaerung && ((a.erklaerung.schritte?.length ?? 0) > 0 || !!a.erklaerung.merke?.trim()) && JSON.stringify(a.erklaerung).length <= 35000 ? a.erklaerung : null,
      bild: a.bild ? (a.bild.svg ? { svg: a.bild.svg, alt: a.bild.alt } : { name: a.bild.name as string, alt: a.bild.alt }) : null,
    })
    if (ergebnis.length >= anzahl) break
  }
  return ergebnis
}

/** Die Themen eines Grundkurses mit der Zahl der Aufgaben, die im Quiz vorkommen können */
export async function quizGrundkursThemen(fachId: Id): Promise<{ id: Id; name: string; anzahl: number }[]> {
  const themen = await api.getThemen(fachId)
  return themen.map((t) => ({ id: t.id, name: t.name, anzahl: quizAufgabenVon(t.id).length })).filter((t) => t.anzahl > 0)
}

/** Brüche stehen im Programm als {1|2} */
const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2').replace(/\s+/g, ' ').trim()

/** Aufgaben eines Grundkurs-Themas, die sich als eigene Aufgabe übernehmen lassen («Antwort wählen» ohne Bild) */
export function grundkursVorlagen(themaId: Id, hoechstens = 60): AufgabenEntwurf[] {
  const gesehen = new Set<string>()
  const ergebnis: AufgabenEntwurf[] = []
  for (const a of quizAufgabenVon(themaId)) {
    if (a.bild) continue
    const e = leererEntwurf('auswahl')
    e.stufe = a.stufe
    e.frage = klartext(a.frage)
    e.antworten = a.antworten.map((x) => klartext(x.text))
    e.richtig = a.richtig
    e.mischen = a.mischen
    e.hinweise = a.hinweise.map(klartext).filter((h) => h && h.length <= 200).slice(0, 3)
    e.erklaerung = klartext((a.erklaerung?.schritte ?? []).map((x) => x.text).join(' ')).slice(0, 600) || `Richtig ist: ${e.antworten[e.richtig]}`
    const schluessel = `${e.frage}|${e.antworten[e.richtig]}`
    if (gesehen.has(schluessel) || !entwurfGueltig(e)) continue
    gesehen.add(schluessel)
    ergebnis.push(e)
    if (ergebnis.length >= hoechstens) break
  }
  return ergebnis.sort((a, b) => a.stufe - b.stufe)
}

/** Abwechselnd aus den Themen ziehen, bis die gewünschte Anzahl erreicht ist. */
export function quizMischung(ids: string[], level: number[], anzahl: number): QuizGrundFrage[] {
  const pools = ids.map(id => grundkursFragen(id, anzahl, level.length ? level : null))
  if (pools.some(pool => !pool.length)) throw new Error('Mindestens ein Thema hat keine Fragen für diese Level. Wähle weitere Level oder «Alle».')
  const fragen: QuizGrundFrage[] = []
  while (fragen.length < anzahl && pools.some(pool => pool.length)) {
    for (const pool of mischen(pools, Math.random)) {
      const frage = pool.pop()
      if (frage) fragen.push(frage)
      if (fragen.length === anzahl) break
    }
  }
  return fragen
}
