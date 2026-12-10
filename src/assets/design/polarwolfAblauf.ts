/*
  Ablauf der Polarwolf-Animation (aus dem Video «Laufanimation» gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/polarwolf und sind die echten Bilder des Videos (jedes zweite, 30 pro Sekunde):
  start (er steht und läuft an), lauf (ein ganzer Doppelschritt zum Wiederholen), bremse (er läuft aus und bleibt stehen), steht.
  Alle Wege in Bildpunkten des Videos (Bildhöhe 590).
*/
import { laufplan, type AblaufDaten } from './katzeAblauf'

export const POLARWOLF_BREITE = 640
export const POLARWOLF_HOEHE = 590
export const POLARWOLF_FPS = 30
/** Leerer Rand unter den Füssen, als Anteil der Bildhöhe */
export const POLARWOLF_UNTEN = 0.025

const START_X = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 2.0, 3.0, 4.0, 5.0, 7.0, 8.0, 11.0, 16.0, 17.0, 20.0, 24.0, 26.0, 31.0, 40.0, 43.0, 50.0, 60.0, 63.0, 69.0, 78.0, 81.0, 87.0, 99.0, 104.0, 111.0, 122.0, 126.0, 134.0, 146.0, 150.0, 159.0, 171.0, 175.0, 183.0, 196.0, 200.0, 208.0, 218.0, 221.0, 228.0, 238.0, 241.0, 247.0, 258.0, 262.0, 271.0, 283.0, 286.0, 292.0, 301.0, 305.0, 311.0, 320.0, 323.0, 330.0, 343.0, 347.0, 355.0, 368.0, 372.0, 381.0, 394.0, 398.0, 405.0, 418.0, 423.0, 430.0, 440.0, 443.0, 450.0, 460.0, 463.0, 469.0]
const LAUF_X = [0.0, 4.0, 13.0, 24.0, 27.0, 33.0, 43.0, 46.0, 53.0, 61.0, 64.0, 71.0, 84.0, 88.0, 96.0, 109.0, 113.0, 122.0, 135.0, 139.0, 146.0, 159.0, 164.0, 171.0, 181.0, 185.0, 191.0, 202.0, 205.0, 210.0]
const BREMSE_X = [0.0, 4.0, 13.0, 25.0, 28.0, 33.0, 43.0, 46.0, 53.0, 62.0, 64.0, 71.0, 83.0, 88.0, 96.0, 108.0, 112.0, 121.0, 134.0, 137.0, 144.0, 154.0, 157.0, 164.0, 173.0, 176.0, 182.0, 190.0, 193.0, 199.0, 206.0, 208.0, 212.0, 218.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0, 219.0]
/** Weg bis der Schritt beginnt, Weg pro ganzem Doppelschritt, Weg beim Abbremsen */
const SX = 480.0
const LDX = 221.0
const BX = 219.0

export const POLARWOLF_DATEN: AblaufDaten = { START_X, LAUF_X, BREMSE_X, SX, LDX, BX }
export const polarwolfPlan = (weg: number) => laufplan(POLARWOLF_DATEN, weg)
