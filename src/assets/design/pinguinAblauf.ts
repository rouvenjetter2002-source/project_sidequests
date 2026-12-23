/*
  Ablauf der Pinguin-Animation (aus dem Video der Lehrperson (1280×720, 24 Bilder pro Sekunde) gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/pinguin und sind echte Bilder des Videos:
  start (er steht und watschelt los), lauf (ein ganzer Doppelschritt zum Wiederholen), bremse (er bleibt stehen), steht.
  Die Kamera fährt im Video mit; der Weg ist am Fuss gemessen, der gerade steht, darum rutschen die Füsse nicht.
  Gezeigt werden 36 statt 24 Bilder pro Sekunde, damit das Kind nicht zu lange wartet.
  Alle Wege in Bildpunkten des Videos (Bildhöhe 572).
*/
import { laufplan, type AblaufDaten } from './katzeAblauf'

export const PINGUIN_BREITE = 528
export const PINGUIN_HOEHE = 572
export const PINGUIN_FPS = 36
/** Leerer Rand unter den Füssen, als Anteil der Bildhöhe */
export const PINGUIN_UNTEN = 0.035

const START_X = [0, 0, 0, 0, 0, 0, 0, 0, 0, 2.1, 5.8, 10.8, 16.8, 24, 32, 40.5, 49.3, 58, 66.5, 74.6, 82.3]
const LAUF_X = [0, 6.9, 13.5, 19.9, 26.5, 33.5, 40.9, 48.9, 57.1, 65.5, 73.8, 81.9, 90, 98.1, 106.6, 115.6, 125.5, 136.2, 147.7, 159.7, 172, 184.1, 195.7, 206.5, 216.3, 225]
const BREMSE_X = [0, 6.9, 12.5, 17, 20.6, 23.5, 25.8, 27.6, 29.1, 30.3, 31.3, 32.1, 32.7, 33.2, 33.6, 33.9, 34.2, 34.4, 34.5, 34.7, 34.8, 34.9, 34.9, 35]
/** Weg bis der Schritt beginnt, Weg pro ganzem Schritt, Weg beim Abbremsen */
const SX = 89.7
const LDX = 232.7
const BX = 35.0

export const PINGUIN_DATEN: AblaufDaten = { START_X, LAUF_X, BREMSE_X, SX, LDX, BX }
export const pinguinPlan = (weg: number) => laufplan(PINGUIN_DATEN, weg)
