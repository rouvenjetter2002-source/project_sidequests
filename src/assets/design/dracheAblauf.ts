/*
  Ablauf der Drachen-Animation (aus dem Video «Fluganimation» gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/drache und sind die echten Bilder des Videos (jedes zweite, 30 pro Sekunde):
  start (er steht und hebt ab), lauf (ein ganzer Flügelschlag zum Wiederholen), bremse (er landet und bleibt stehen), steht.
  Die Bilder zeigen auch die Flughöhe, darum ist über dem stehenden Drachen Platz.
  Alle Wege in Bildpunkten der Bilder (Bildhöhe 620).
*/
import { laufplan, type AblaufDaten } from './katzeAblauf'

export const DRACHE_BREITE = 712
export const DRACHE_HOEHE = 620
export const DRACHE_FPS = 30
/** Leerer Rand unter den Füssen, als Anteil der Bildhöhe */
export const DRACHE_UNTEN = 0.026

const START_X = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.8, 2.4, 3.2, 4.0, 4.7, 6.3, 7.9, 10.3, 11.9, 14.2, 16.6, 18.2, 20.6, 23.7, 26.1, 28.5, 31.6, 34.8, 38.8, 41.9, 46.7, 50.6, 55.4, 60.9, 65.6]
const LAUF_X = [0.0, 5.5, 10.3, 15.0, 19.8, 24.5, 30.1, 34.8, 40.3, 45.1, 50.6, 55.4, 60.9, 66.4, 72.0, 77.5, 83.0, 88.6, 94.1, 99.6, 105.2, 110.7, 116.2, 122.6, 127.3, 132.9, 138.4, 143.9, 149.5, 155.0]
const BREMSE_X = [0.0, 5.5, 11.1, 16.6, 22.1, 27.7, 33.2, 38.0, 43.5, 49.0, 53.8, 59.3, 64.1, 69.6, 75.1, 79.9, 85.4, 90.9, 95.7, 101.2, 106.8, 111.5, 117.0, 121.8, 126.5, 132.1, 136.8, 141.6, 147.1, 151.8, 156.6, 162.1, 167.7, 172.4, 177.9, 183.5, 189.0, 194.5, 199.3, 204.8, 210.4, 215.1, 219.8, 224.6, 229.3, 233.3, 238.0, 242.8, 247.5, 251.5, 256.2, 260.2, 264.1, 268.1, 271.2, 275.2, 277.6, 279.9, 283.1, 284.7, 287.1, 288.6, 291.0, 292.6, 294.2, 295.8, 297.3, 298.1, 298.9, 299.7, 300.5, 301.3, 302.1, 302.9, 303.7, 304.5, 304.5, 305.3, 305.3, 306.0, 306.0, 306.0, 306.0, 306.0, 306.0, 306.8, 306.8, 306.8, 306.8]
/** Weg bis der Flügelschlag beginnt, Weg pro ganzem Flügelschlag, Weg beim Landen */
const SX = 70.4
const LDX = 160.5
const BX = 306.8

export const DRACHE_DATEN: AblaufDaten = { START_X, LAUF_X, BREMSE_X, SX, LDX, BX }
/** Höchstens ein Flügelschlag zusätzlich: Bei langen Wegen fliegt er schneller statt länger, sonst muss das Kind zu lange warten. */
export const drachePlan = (weg: number) => laufplan(DRACHE_DATEN, Math.min(weg, SX + LDX + BX))
