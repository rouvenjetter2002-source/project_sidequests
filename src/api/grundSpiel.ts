/* Gemeinsamer Zugang zu den Spiel-Aufgaben aller Stufen: Start, Lösung, Text und Prüfung. */
import * as eins from './grundStufe1'
import { grundStufe1Auswahl } from './grundStufe1Auswahl'
import { grundStufe2Auswahl, pruefeSpiel2, spielBereit2, spielLoesung2, spielStart2, spielText2 } from './grundStufe2'
import type { Aufgabe, GrundSpiel, GrundSpiel1 } from './types'

const STUFE1 = ['mauer', 'gitter', 'ziel', 'zeichen', 'rechteck']
export const istStufe1 = (s: GrundSpiel): s is GrundSpiel1 => STUFE1.includes(s.art)

/** Am Anfang steht nur, was gegeben ist */
export const spielStart = (s: GrundSpiel): string[] => (istStufe1(s) ? eins.spielStart(s) : spielStart2(s))
/** Eine richtige Lösung */
export const spielLoesung = (s: GrundSpiel): string[] => (istStufe1(s) ? eins.spielLoesung(s) : spielLoesung2(s))
/** Ist alles ausgefüllt, damit man prüfen kann? */
export const spielBereit = (s: GrundSpiel, ein: string[]): boolean => (istStufe1(s) ? eins.spielBereit(s, ein) : spielBereit2(s, ein))
/** Die Eingabe als Text (für «Aufgaben anschauen» der Lehrperson) */
export const spielText = (s: GrundSpiel, ein: string[]): string => (istStufe1(s) ? eins.spielText(s, ein) : spielText2(s, ein))
/** Stimmt die Eingabe? Wenn nicht: ein Tipp zum Fehler, der die Lösung nicht verrät. */
export const pruefeSpiel = (s: GrundSpiel, ein: string[]): eins.SpielPruefung => (istStufe1(s) ? eins.pruefeSpiel(s, ein) : pruefeSpiel2(s, ein))

let bereit: Aufgabe[] | null = null
/** Alle Spiel-Aufgaben als Fragen mit vier Antworten (Live-Quiz und Wandtafel). Einmal berechnet und dann behalten. */
export const grundAuswahl = (): Aufgabe[] => (bereit ??= [...grundStufe1Auswahl(), ...grundStufe2Auswahl()])
