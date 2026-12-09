/*
  Ablauf der Steingolem-Animation (aus dem Video «schwerer Gang» gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/steingolem und sind die echten Bilder des Videos (jedes zweite, 30 pro Sekunde):
  start (er steht und geht schwer an), lauf (ein Doppelschritt zum Wiederholen), bremse (er läuft aus und kommt ruhig zum Stehen), steht.
  Das Ende ist also genau das Ende des Videos: beide Füsse stehen am Schluss nebeneinander, kein Bein bleibt angehoben.
  Alle Wege in Bildpunkten des Videos (Bildhöhe 607).
*/
import { laufplan, type AblaufDaten } from './katzeAblauf'

export const STEINGOLEM_BREITE = 552
export const STEINGOLEM_HOEHE = 607
export const STEINGOLEM_FPS = 30
/** Leerer Rand unter den Füssen, als Anteil der Bildhöhe */
export const STEINGOLEM_UNTEN = 0.026

const START_X = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 1.0, 2.0, 3.0, 3.0, 4.0, 6.0, 8.0, 11.0, 15.0, 19.0, 23.0, 28.0, 33.0, 38.0, 43.0, 48.0, 53.0, 59.0, 64.0]
const LAUF_X = [0.0, 5.0, 11.0, 17.0, 23.0, 28.0, 33.0, 38.0, 45.0, 51.0, 59.0, 67.0, 74.0, 80.0, 86.0, 93.0, 101.0, 107.0, 113.0, 118.0, 122.0, 127.0, 132.0, 137.0, 143.0, 148.0, 153.0, 158.0, 163.0, 170.0, 178.0, 186.0, 195.0, 203.0, 210.0, 218.0, 224.0, 231.0, 236.0, 242.0, 248.0]
const BREMSE_X = [0.0, 6.0, 12.0, 17.0, 23.0, 28.0, 33.0, 38.0, 44.0, 50.0, 57.0, 64.0, 71.0, 76.0, 82.0, 88.0, 93.0, 98.0, 102.0, 106.0, 110.0, 113.0, 117.0, 120.0, 123.0, 126.0, 128.0, 131.0, 134.0, 137.0, 139.0, 140.0, 142.0, 143.0, 144.0, 145.0, 146.0, 146.0, 147.0, 147.0, 148.0, 148.0, 148.0, 148.0, 148.0, 148.0, 148.0, 148.0, 148.0, 148.0, 148.0, 147.0, 147.0, 147.0, 147.0, 147.0, 147.0, 146.0, 146.0, 146.0]
/** Weg bis der Schritt beginnt, Weg pro ganzem Doppelschritt, Weg beim Abbremsen */
const SX = 70.0
const LDX = 253.0
const BX = 146.0

export const STEINGOLEM_DATEN: AblaufDaten = { START_X, LAUF_X, BREMSE_X, SX, LDX, BX }
export const steingolemPlan = (weg: number) => laufplan(STEINGOLEM_DATEN, weg)
