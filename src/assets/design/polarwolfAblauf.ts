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

const START_X = [0.0, 0.0, 0.0, 0.0, 1.0, 1.0, 2.0, 3.0, 4.0, 5.0, 7.0, 8.0, 11.0, 13.0, 15.0, 19.0, 22.0, 26.0, 31.0, 35.0, 40.0, 46.0, 51.0, 57.0, 64.0, 70.0, 77.0, 84.0, 91.0, 98.0, 105.0, 113.0, 120.0, 128.0, 136.0, 144.0, 152.0, 160.0, 168.0, 176.0, 184.0, 192.0, 200.0, 207.0, 214.0, 222.0, 229.0, 236.0, 243.0, 250.0, 257.0, 264.0, 271.0, 278.0, 285.0, 292.0, 299.0, 306.0, 313.0, 319.0, 327.0, 334.0, 341.0, 349.0, 357.0, 365.0, 374.0, 382.0, 390.0, 399.0, 407.0, 414.0, 422.0, 430.0, 436.0, 444.0, 451.0, 458.0, 465.0, 472.0]
const LAUF_X = [0.0, 7.0, 14.0, 21.0, 28.0, 34.0, 41.0, 48.0, 55.0, 61.0, 69.0, 76.0, 83.0, 91.0, 99.0, 107.0, 116.0, 124.0, 132.0, 141.0, 149.0, 156.0, 164.0, 172.0, 179.0, 186.0, 193.0, 200.0, 207.0, 214.0]
const BREMSE_X = [0.0, 7.0, 14.0, 21.0, 28.0, 35.0, 41.0, 48.0, 55.0, 62.0, 69.0, 76.0, 83.0, 91.0, 99.0, 106.0, 115.0, 122.0, 130.0, 137.0, 145.0, 151.0, 158.0, 165.0, 171.0, 177.0, 183.0, 188.0, 194.0, 199.0, 204.0, 208.0, 213.0, 217.0, 220.0, 224.0, 227.0, 229.0, 232.0, 234.0, 236.0, 238.0, 239.0, 241.0, 242.0, 243.0, 244.0, 244.0, 245.0, 245.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0, 246.0]
/** Weg bis der Schritt beginnt, Weg pro ganzem Doppelschritt, Weg beim Abbremsen */
const SX = 479.0
const LDX = 221.0
const BX = 246.0

export const POLARWOLF_DATEN: AblaufDaten = { START_X, LAUF_X, BREMSE_X, SX, LDX, BX }
export const polarwolfPlan = (weg: number) => laufplan(POLARWOLF_DATEN, weg)
