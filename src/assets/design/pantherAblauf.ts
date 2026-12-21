/*
  Ablauf der Panther-Animation (aus dem Video «Schleichgang» gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/panther und sind echte Bilder des Videos (jedes zweite):
  start (er steht und schleicht los), lauf (ein ganzer Schritt zum Wiederholen), bremse (er wird langsamer und bleibt stehen), steht.
  Gezeigt werden 45 statt 30 Bilder pro Sekunde, damit das Kind nicht zu lange wartet.
  Alle Wege in Bildpunkten des Videos (Bildhöhe 336).
*/
import { laufplan, type AblaufDaten } from './katzeAblauf'

export const PANTHER_BREITE = 860
export const PANTHER_HOEHE = 336
export const PANTHER_FPS = 45
/** Leerer Rand unter den Füssen, als Anteil der Bildhöhe */
export const PANTHER_UNTEN = 0.036

const START_X = [0, 2, 3, 5, 6, 8, 10, 12, 14, 16, 19, 21, 24, 26, 29, 32, 35, 38, 41, 45, 48, 52, 56, 60, 64, 68, 72, 77, 82, 86, 91, 96, 101, 106, 111, 116, 121, 126, 131, 136, 142, 148, 153, 159, 165, 171, 177, 182, 188, 194, 199, 205, 210, 216]
const LAUF_X = [0, 5, 10, 15, 20, 25, 30, 35, 40, 46, 51, 56, 61, 66, 71, 77, 82, 87, 92, 98, 103, 108, 113, 118, 123, 129, 134, 139, 144, 150, 155, 160, 165, 171, 176, 181, 186]
const BREMSE_X = [0, 4, 9, 13, 18, 22, 27, 31, 35, 40, 44, 48, 52, 56, 60, 65, 69, 73, 77, 82, 86, 90, 94, 97, 101, 104, 108, 111, 114, 118, 121, 124, 127, 130, 133, 136, 138, 141, 143, 145, 148, 150, 151, 153, 155, 156, 157, 159, 160, 161, 162, 162, 163, 164, 164, 165, 165, 165, 166, 166, 166, 166, 166]
/** Weg bis der Schritt beginnt, Weg pro ganzem Schritt, Weg beim Abbremsen */
const SX = 222
const LDX = 192
const BX = 166

export const PANTHER_DATEN: AblaufDaten = { START_X, LAUF_X, BREMSE_X, SX, LDX, BX }
export const pantherPlan = (weg: number) => laufplan(PANTHER_DATEN, weg)
