/*
  Themen der Grundkurse fürs Live-Quiz und Vorlagen für eigene Aufgaben der Lehrperson.
  Das Quiz selbst nimmt die echten Aufgaben, siehe quizAufgaben.ts. Als eigene Aufgabe übernehmen kann man nur
  «Antwort wählen» mit Text.
*/
import { aufgabenPool } from './dummyAufgaben'
import { grundAuswahl } from './grundSpiel'
import { quizPool } from './quizAufgaben'
import { api } from './index'
import type { Aufgabe, Id } from './types'
import { entwurfGueltig, leererEntwurf, type AufgabenEntwurf } from './hubAufgaben'

/** Eignet sich die Aufgabe als einfache Auswahlfrage? (Antworten wählen, nur Text, Frage und Bild nicht zu lang) */
export function fuersQuizGeeignet(a: Aufgabe): boolean {
  if (a.ohneLevel || a.eingabe || a.eingabe2 || a.faerben || a.freieZahl || a.eigeneArt || a.spiel || a.strahl || a.ordnen || a.zahl || a.legen || (a.folge && !a.folge.nurHilfe)) return false
  if (a.frage.trim().length === 0 || a.frage.length > 300) return false
  if (a.antworten.length < 2 || a.antworten.length > 6) return false
  if (a.richtig < 0 || a.richtig >= a.antworten.length) return false
  if (a.antworten.some((x) => x.svg || !x.text.trim() || x.text.length > 150)) return false
  const b = a.bild
  if (b && (b.url || !(b.svg ? b.svg.length <= 30000 : !!b.name) || b.alt.length > 300)) return false
  /* Zwei gleiche Antworten würden das Quiz unklar machen */
  return new Set(a.antworten.map((x) => x.text.trim().toLocaleLowerCase('de-CH'))).size === a.antworten.length
}

/** Geeignete Aufgaben eines Themas, optional nur einer Stufe */
export function quizAufgabenVon(themaId: Id, stufe: number | null = null): Aufgabe[] {
  return [...grundAuswahl(), ...aufgabenPool].filter((a) => a.themaId === themaId && (stufe === null || a.stufe === stufe) && fuersQuizGeeignet(a))
}

/** Die Themen eines Grundkurses mit der Zahl der Aufgaben, die im Quiz vorkommen können */
export async function quizGrundkursThemen(fachId: Id): Promise<{ id: Id; name: string; anzahl: number }[]> {
  const themen = await api.getThemen(fachId)
  return themen.map((t) => ({ id: t.id, name: t.name, anzahl: quizPool(t.id).length })).filter((t) => t.anzahl > 0)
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
