/*
  Ablauf der Zombie-Animation (aus dem Video der Lehrperson gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/zombie und sind echte Bilder des Videos (jedes zweite):
  start (er steht und schlurft los), lauf (ein ganzer Doppelschritt zum Wiederholen), bremse (er bleibt stehen), steht.
  Alle Wege in Bildpunkten des Videos (Bildhöhe 676).
*/
import { laufplan, type AblaufDaten } from './katzeAblauf'

export const ZOMBIE_BREITE = 728
export const ZOMBIE_HOEHE = 676
export const ZOMBIE_FPS = 40
/** Leerer Rand unter den Füssen, als Anteil der Bildhöhe */
export const ZOMBIE_UNTEN = 0.019

const START_X = [0, 0, 0, 0, 1, 1, 2, 3, 4, 6, 8, 9, 12, 14, 17, 20, 23, 26, 30, 33, 37, 41, 45, 49, 54, 58, 63, 68, 72, 77, 82, 88, 93, 98, 103, 108, 113, 119, 124, 129, 135, 140, 146, 151, 157, 162]
const LAUF_X = [0, 6, 13, 20, 26, 33, 40, 47, 53, 60, 67, 74, 81, 88, 96, 103, 110, 117, 124, 131, 138, 146, 153, 160, 167, 174, 181, 188, 195, 202, 209, 216, 223, 230, 236, 243, 250, 257, 263, 270, 277, 283, 290, 296, 302, 309, 315, 321, 328, 334, 340, 346, 352, 359, 365, 371, 377, 384, 390, 396, 403, 409, 416, 423, 429]
const BREMSE_X = [0, 7, 15, 23, 30, 38, 46, 54, 62, 69, 77, 85, 93, 101, 109, 117, 125, 133, 141, 148, 156, 163, 170, 177, 184, 190, 196, 202, 208, 213, 218, 223, 227, 232, 235, 239, 243, 246, 249, 252, 254, 257, 259, 261, 263, 264, 266, 267, 268]
/** Weg bis der Schritt beginnt, Weg pro ganzem Schritt, Weg beim Abbremsen */
const SX = 168
const LDX = 436
const BX = 268

export const ZOMBIE_DATEN: AblaufDaten = { START_X, LAUF_X, BREMSE_X, SX, LDX, BX }
export const zombiePlan = (weg: number) => laufplan(ZOMBIE_DATEN, weg)
