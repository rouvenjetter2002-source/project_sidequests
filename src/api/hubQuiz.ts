/*
  Live-Quiz (Supabase): Die Lehrperson startet ein Quiz für eine Klasse, die Kinder machen mit.
  Die Seiten fragen alle 1.5 Sekunden den Stand ab. Die Punkte rechnet nur die Datenbank. Auswahl prüft sie selbst, die anderen echten Aufgaben prüft die Aufgabenseite des Kindes.
*/
import { aufgabenBilder } from '../assets/aufgaben'
import { hubBildAdressen } from './hubBilder'
import { supabase } from './supabase'
import type { QuizEchteFrage } from './quizAufgaben'
import type { Aufgabe, Erklaerung } from './types'

export type QuizStatus = 'lobby' | 'frage' | 'auswertung' | 'ende'

export const QUIZ_ANZAHL = [5, 10, 15, 20] as const
export const QUIZ_SEKUNDEN = [10, 20, 30, 45, 60] as const
/** So oft fragen die Seiten den Stand ab (Millisekunden) */
export const QUIZ_ABFRAGE_MS = 1500

export interface QuizFrage {
  frage: string
  /** «aufgabe» = echte Aufgabe wie bei Sidequests, siehe quizAufgabe() */
  art: 'auswahl' | 'stimmt' | 'mehrfach' | 'aufgabe'
  antworten: string[]
  /** Nur bei Mehrfachauswahl mit «Anzahl verraten» */
  anzahlRichtig: number | null
  /** Eigenes Bild (Speicher), fertig gezeichnetes SVG oder Datei im Programm */
  bild: { pfad?: string; svg?: string; name?: string; alt: string } | null
  /** Nummern der richtigen Antworten, erst in der Auswertung da */
  richtig?: number[]
}

export interface QuizTeilnehmer {
  id: string
  name: string
  punkte: number
  /** Hat bei der aktuellen Frage schon geantwortet */
  beantwortet: boolean
  /** Was das Kind trägt (für die Karte auf der Tafel) */
  ausruestung?: { figur?: string | null; rahmen?: string | null; hintergrund?: string | null; rang?: string | null; namen?: string | null }
  /** Sterne pro Thema (für den Rang) */
  stand?: { thema: string; sterne: number }[]
}

export interface QuizLehrerStand {
  status: QuizStatus
  /** Nummer der aktuellen Frage (0 = erste), in der Lobby -1 */
  nr: number
  anzahl: number
  sekunden: number
  thema: string
  /** Sekunden, die noch bleiben (nur während der Frage) */
  rest: number | null
  /** Sekunden bis die Frage beginnt (Vorlauf «3, 2, 1»); 0 oder null = läuft schon */
  startIn: number | null
  frage: QuizFrage | null
  /** Lichtblicke nach der Frage (nur in der Auswertung): schnellste richtige Antwort und Serien ab 3 richtigen in Folge */
  highlights?: { schnellster: { name: string; sekunden: number } | null; serien: { name: string; laenge: number }[] } | null
  /** Nummer der Antwort → wie viele Kinder sie gewählt haben (nur in der Auswertung) */
  verteilung: Record<string, number> | null
  richtigAnzahl: number | null
  teilnehmer: QuizTeilnehmer[]
  /** Coins für Platz 1, 2 und 3 */
  belohnung: [number, number, number]
  /** Erklärung zur aktuellen Frage (nur in der Auswertung, null = keine hinterlegt) */
  erklaerung: Erklaerung | null
  /** Sehen die Kinder die Erklärung gerade? */
  erklaerungOffen: boolean
  /** Welche Karte der Erklärung die Lehrperson gerade zeigt (0 = erste) */
  erklaerungKarte: number
  /** Zeigt die Tafel die Namen (wer schon geantwortet hat)? */
  namenZeigen: boolean
  /** Die ersten drei Plätze (nur am Ende) */
  podest: QuizPodestPlatz[] | null
}

export interface QuizPodestPlatz {
  platz: number
  name: string
  punkte: number
  coins: number
}

export interface QuizKindStand {
  status: QuizStatus
  nr: number
  anzahl: number
  sekunden: number
  thema: string
  dabei: boolean
  rest: number | null
  /** Sekunden bis die Frage beginnt (Vorlauf «3, 2, 1»); 0 oder null = läuft schon */
  startIn: number | null
  frage: QuizFrage | null
  beantwortet: boolean
  meineAntwort: number | number[] | boolean | null
  richtig: boolean | null
  punkteDiese: number | null
  punkte: number
  rang: number
  teilnehmerZahl: number
  beste: { name: string; punkte: number; ausruestung?: QuizTeilnehmer['ausruestung']; stand?: QuizTeilnehmer['stand'] }[] | null
  /** Nur in der Lobby: wer schon dabei ist (für die Spielerkarten) */
  lobbyKinder?: { name: string; ausruestung?: QuizTeilnehmer['ausruestung']; stand?: QuizTeilnehmer['stand'] }[] | null
  belohnung: [number, number, number]
  /** Erscheint, sobald die Lehrperson die Erklärung zeigt */
  erklaerung: Erklaerung | null
  /** Karte, die die Lehrperson gerade zeigt */
  erklaerungKarte: number
  /** Dürfen die Kinder gerade Emotes schicken? */
  emotes: boolean
  podest: QuizPodestPlatz[] | null
  /** Coins, die dieses Kind am Ende bekommen hat (nur am Ende) */
  coinsErhalten: number | null
}

export interface QuizAktiv {
  id: string
  thema: string
  status: QuizStatus
}

/** Verständliche Fehlertexte statt der Kennwörter der Datenbank */
export function quizFehlerText(e: unknown): string {
  const m = e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String((e as { message: unknown }).message) : ''
  if (m.includes('keine_aufgaben')) return 'In diesem Thema gibt es noch keine passenden Aufgaben. Das Live-Quiz braucht «Auswahl», «Stimmt / Stimmt nicht» oder «Mehrfachauswahl».'
  if (m.includes('klasse_unbekannt')) return 'Diese Klasse gibt es nicht.'
  if (m.includes('thema_unbekannt')) return 'Dieses Thema gibt es nicht.'
  if (m.includes('quiz_unbekannt')) return 'Dieses Quiz gibt es nicht mehr.'
  if (m.includes('noch_nicht')) return 'Die Frage beginnt gleich.'
  if (m.includes('frage_vorbei')) return 'Die Zeit für diese Frage ist vorbei.'
  if (m.includes('nicht_dabei')) return 'Du bist bei diesem Quiz nicht dabei.'
  return m || 'Etwas hat nicht geklappt. Bitte versuche es noch einmal.'
}

async function aufrufen<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase().rpc(name, args)
  if (error) throw new Error(quizFehlerText(error))
  return data as T
}

/** Die ganze Aufgabe einer Frage (einmal pro Frage holen). Bei Auswahl steht die Lösung für Kinder erst nach der Frage drin. */
export const quizAufgabe = (quizId: string, nr: number) => aufrufen<Aufgabe | null>('hub_quiz_aufgabe', { p_quiz: quizId, p_nr: nr })

/* ---------- Lehrperson ---------- */
export const quizStarten = (klasseId: string, themaId: string, anzahl: number, sekunden: number) =>
  aufrufen<string>('hub_quiz_starten', { p_klasse: klasseId, p_thema: themaId, p_anzahl: anzahl, p_sekunden: sekunden })
/** Quiz mit den echten Aufgaben der Grundkurse, siehe quizAufgaben.ts */
export const quizStartenMitAufgaben = (klasseId: string, thema: string, sekunden: number, fragen: QuizEchteFrage[]) =>
  aufrufen<string>('hub_quiz_starten_aufgaben', { p_klasse: klasseId, p_thema: thema, p_sekunden: sekunden, p_fragen: fragen })
/** Coins für Platz 1, 2 und 3 (nur solange das Quiz in der Lobby ist) */
export const quizBelohnungSetzen = (quizId: string, coins: [number, number, number]) =>
  aufrufen<void>('hub_quiz_belohnung_setzen', { p_quiz: quizId, p_platz1: coins[0], p_platz2: coins[1], p_platz3: coins[2] })
/** Erklärungen in der Reihenfolge der Fragen (null = keine Erklärung) */
export const quizErklaerungenSetzen = (quizId: string, liste: (Erklaerung | null)[]) =>
  aufrufen<void>('hub_quiz_erklaerungen_setzen', { p_quiz: quizId, p_liste: liste })
/** Erklärung der aktuellen Frage für alle Kinder zeigen oder verstecken (nur in der Auswertung) */
export const quizErklaerungZeigen = (quizId: string, zeigen: boolean) =>
  aufrufen<void>('hub_quiz_erklaerung_zeigen', { p_quiz: quizId, p_zeigen: zeigen })
/** Womit das Quiz vorbereitet wurde, damit man es auf jedem Gerät nochmals spielen kann */
export const quizAuswahlSetzen = (quizId: string, auswahl: Record<string, string>) =>
  aufrufen<void>('hub_quiz_auswahl_setzen', { p_quiz: quizId, p_auswahl: auswahl })
export interface QuizZuletzt {
  titel: string
  klasse: string
  anzahl: number
  zeit: string
  auswahl: Record<string, string>
}
/** Die letzten fünf gespielten Quiz */
export const quizZuletzt = () => aufrufen<QuizZuletzt[]>('hub_quiz_zuletzt')
export const quizWeiter = (quizId: string) => aufrufen<void>('hub_quiz_weiter', { p_quiz: quizId })
export const quizBeenden = (quizId: string) => aufrufen<void>('hub_quiz_beenden', { p_quiz: quizId })
export const quizLehrerStand = (quizId: string) => aufrufen<QuizLehrerStand>('hub_quiz_lehrer_stand', { p_quiz: quizId })

/* ---------- Kinder ---------- */
export const quizAktiv = () => aufrufen<QuizAktiv | null>('hub_quiz_aktiv')
export const quizBeitreten = (quizId: string) => aufrufen<void>('hub_quiz_beitreten', { p_quiz: quizId })
export const quizKindStand = (quizId: string) => aufrufen<QuizKindStand>('hub_quiz_kind_stand', { p_quiz: quizId })
export const quizAntworten = (quizId: string, antwort: number | number[] | boolean) => aufrufen<void>('hub_quiz_antworten', { p_quiz: quizId, p_antwort: antwort })

/* ---------- Anzeige ---------- */

/** Der Hinweis über den Antworten */
export function quizHilfeText(f: QuizFrage): string {
  if (f.art === 'mehrfach') return f.anzahlRichtig ? `Wähle ${f.anzahlRichtig === 1 ? '1 Antwort' : `${f.anzahlRichtig} Antworten`}.` : 'Wähle alle richtigen Antworten.'
  return ''
}

/** Sekunden als ganze Zahl nach oben gerundet (so zeigt der Countdown nie 0, solange noch Zeit bleibt) */
export function restSekunden(rest: number | null): number {
  return rest === null ? 0 : Math.max(0, Math.ceil(rest))
}

/** Ordnet Teilnehmer: viele Punkte zuerst, bei gleichen Punkten nach Name */
export function nachPunkten<T extends { name: string; punkte: number }>(liste: T[]): T[] {
  return [...liste].sort((a, b) => b.punkte - a.punkte || a.name.localeCompare(b.name, 'de-CH'))
}

/** Anteil der Zeit, der noch bleibt (0 bis 1, für den Balken) */
export function zeitAnteil(rest: number | null, sekunden: number): number {
  if (rest === null || sekunden <= 0) return 0
  return Math.min(1, Math.max(0, rest / sekunden))
}

/** Adresse zum Anzeigen des Bildes einer Frage (Speicher, SVG oder Datei im Programm). Als Bild geladen, also ohne Skripte. */
export async function quizBildAdresse(b: QuizFrage['bild'], sekunden = 3600): Promise<string | undefined> {
  if (!b) return undefined
  if (b.svg) return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(b.svg)}`
  if (b.name) return aufgabenBilder[b.name]
  if (b.pfad) return (await hubBildAdressen([b.pfad], sekunden)).get(b.pfad)
  return undefined
}

export const quizErklaerungKarte = (quizId: string, karte: number) =>
  aufrufen<void>('hub_quiz_erklaerung_karte', { p_quiz: quizId, p_karte: karte })

export const quizNamenSetzen = (quizId: string, zeigen: boolean) =>
  aufrufen<void>('hub_quiz_namen_setzen', { p_quiz: quizId, p_zeigen: zeigen })

/* ---------- Emotes ---------- */
export interface QuizEmotesNeu {
  an: boolean
  neuste: number
  liste: { id: number; emote: string; name: string }[]
}
/** Kind schickt ein Emote auf die Tafel. false: gerade nicht möglich (Pause, ausgeschaltet, Frage läuft) */
export const quizEmoteSchicken = (quizId: string, emote: string) => aufrufen<boolean>('hub_quiz_emote', { p_quiz: quizId, p_emote: emote })
/** Neue Emotes für die Tafel seit der letzten Nummer (null: erst mitzählen, nichts Altes zeigen) */
export const quizEmotesHolen = (quizId: string, nach: number | null) => aufrufen<QuizEmotesNeu>('hub_quiz_emotes', { p_quiz: quizId, p_nach: nach })
export const quizEmotesSetzen = (quizId: string, an: boolean) => aufrufen<void>('hub_quiz_emotes_setzen', { p_quiz: quizId, p_an: an })

/** Rang eines Kindes für die Anzeige (gewählter Rang, sonst der höchste aus den Sternen) */
export { rangFuerRangliste as quizKindRang } from './dummy'
