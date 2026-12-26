/* Prüfung am Gerät aus Sicht des Kindes. Lösungen, Punkte und Kommentare kommen erst mit der Rückgabe (das entscheidet die Datenbank). */
import { supabase } from './supabase'
import type { AufgabeTeil } from './types'

export interface PruefungTeil extends Pick<AufgabeTeil, 'frage' | 'antworten' | 'etikett' | 'quadrate' | 'beet' | 'graph' | 'folge' | 'tabelle'> {
  art: 'zahl' | 'term' | 'wahl'
  punkte: number
  /** Besondere Eingabefelder: Bruch (auch mit Buchstabe im Nenner) oder Formel mit mehreren Buchstaben */
  feld?: 'bruch' | 'bruch-buchstabe' | 'formel'
  /** Plättchen-Reihe: Figur 1 bis «bis», mit s festen Plättchen und je k pro Gruppe */
  figuren?: { s: number; k: number; bis: number }
}
export interface PruefungFrage { titel: string; teile: PruefungTeil[] }
/** Antworten, Punkte und Kommentare stehen unter «Frage-Teil», zum Beispiel «0-1» = Frage 1, Teil b. Bei «wahl» ist die Antwort die Nummer. */
export type ProTeil<T> = Record<string, T>
export const teilKennung = (frage: number, teil: number) => `${frage}-${teil}`

/** neu = noch nicht begonnen, offen = am Schreiben, abgegeben = wartet auf die Rückgabe, zurueck = korrigiert */
export type PruefungStand = 'neu' | 'offen' | 'abgegeben' | 'zurueck'
export interface MeinePruefung { id: string; titel: string; stand: PruefungStand }
export interface PruefungBlatt {
  id: string
  titel: string
  minuten: number
  tabHinweis: boolean
  stand: PruefungStand
  anzahl: number
  fragen: PruefungFrage[]
  antworten: ProTeil<string>
  restSekunden: number
  wegAnzahl: number
  wegSekunden: number
  loesungen: AufgabeTeil[][]
  punkte: ProTeil<number>
  kommentare: ProTeil<string>
}

export async function meinePruefungen(): Promise<MeinePruefung[]> {
  const { data, error } = await supabase().rpc('pruefung_meine')
  if (error) throw new Error('Die Prüfungen konnten nicht geladen werden.')
  return (data ?? []) as MeinePruefung[]
}

export async function pruefungBlattLaden(id: string): Promise<PruefungBlatt | null> {
  const { data, error } = await supabase().rpc('pruefung_blatt', { p_pruefung: id })
  if (error) throw new Error('Die Prüfung konnte nicht geladen werden. Prüfe das Internet.')
  if (!data) return null
  return {
    id: data.id, titel: data.titel, minuten: data.minuten, tabHinweis: data.tab_hinweis, stand: data.stand, anzahl: data.anzahl,
    fragen: data.fragen ?? [], antworten: data.antworten ?? {}, restSekunden: data.rest_sekunden ?? 0,
    wegAnzahl: data.weg_anzahl ?? 0, wegSekunden: data.weg_sekunden ?? 0,
    loesungen: data.loesungen ?? [], punkte: data.punkte ?? {}, kommentare: data.kommentare ?? {},
  }
}

export async function pruefungBeginnen(id: string): Promise<void> {
  const { error } = await supabase().rpc('pruefung_beginnen', { p_pruefung: id })
  if (error) throw new Error('Die Prüfung konnte nicht gestartet werden. Prüfe das Internet.')
}

/** false = die Zeit ist um oder die Lehrperson hat beendet, es wurde nichts mehr gespeichert */
export async function pruefungSichern(id: string, antworten: ProTeil<string>, weg: { anzahl: number; sekunden: number }, abgeben = false): Promise<boolean> {
  const { data, error } = await supabase().rpc('pruefung_sichern', { p_pruefung: id, p_antworten: antworten, p_weg_anzahl: weg.anzahl, p_weg_sekunden: weg.sekunden, p_abgeben: abgeben })
  if (error) throw new Error('Nicht gespeichert. Prüfe das Internet.')
  return data === true
}

export const punkteMax = (fragen: PruefungFrage[]) => fragen.reduce((s, f) => s + f.teile.reduce((x, t) => x + t.punkte, 0), 0)
export const punkteSumme = (punkte: ProTeil<number>) => Object.values(punkte).reduce((s, p) => s + p, 0)
export const punkteText = (n: number) => `${n} ${n === 1 ? 'Punkt' : 'Punkte'}`
/** Die gezeigte Lösung. Gibt es viele richtige Antworten, ist es nur ein Beispiel. */
export function loesungText(t: AufgabeTeil): string {
  const text = t.art === 'wahl' ? (t.antworten ?? [])[Number(t.richtig)] ?? '' : t.richtig
  return t.gegenbeispiel || t.nichtTeilbar || t.anders ? `zum Beispiel ${text}` : text
}
/** Die Antwort des Kindes als Text */
export const antwortText = (t: PruefungTeil, antwort: string | undefined) => (antwort === undefined || antwort === '' ? '' : t.art === 'wahl' ? (t.antworten ?? [])[Number(antwort)] ?? '' : antwort.replace(/\^([2-9])/g, (_, z: string) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(z)]))
