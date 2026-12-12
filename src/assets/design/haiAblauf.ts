/*
  Ablauf der Hai-Animation (aus dem Video «Schwimmanimation» gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/hai und sind die echten Bilder des Videos (jedes zweite, 30 pro Sekunde):
  start (er gleitet an), lauf (ein ganzer Flossenschlag zum Wiederholen), bremse (er gleitet aus und bleibt ruhig stehen), steht.
  Das Bildfenster folgt dem Hai auch in der Höhe, darum schwimmt er auf dem Weg waagrecht.
  Weil sich die Flossenschläge im Video nicht genau wiederholen, ist jeder Schlag über seine ganze Länge ganz leicht so verzogen,
  dass sein Ende genau zum Anfang des nächsten passt (und der Einstieg ins Abbremsen zum Schlagende). Dadurch gibt es keine Überblendung.
  Alle Wege in Bildpunkten des Videos (Bildhöhe 600).
*/
import { laufplan, type AblaufDaten } from './katzeAblauf'

export const HAI_BREITE = 1120
export const HAI_HOEHE = 600
export const HAI_FPS = 30
/** Leerer Rand unter dem Hai, als Anteil der Bildhöhe */
export const HAI_UNTEN = 0.103

const START_X = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 1.0, 2.0, 2.0, 3.0, 3.0, 4.0, 5.0, 6.0, 8.0, 10.0, 12.0, 15.0, 18.0, 22.0, 26.0, 31.0, 36.0, 41.0, 47.0, 53.0, 59.0, 65.0, 72.0, 78.0, 85.0, 92.0, 98.0, 105.0, 111.0, 117.0, 123.0]
const LAUF_X = [0.0, 5.0, 11.0, 16.0, 20.0, 25.0, 29.0, 33.0, 37.0, 41.0, 44.0, 48.0, 51.0, 54.0, 58.0, 61.0, 65.0, 68.0, 72.0, 76.0, 80.0, 84.0, 88.0, 93.0, 97.0, 102.0, 107.0, 112.0, 118.0, 123.0, 129.0, 135.0, 142.0, 148.0, 155.0, 162.0, 169.0, 176.0, 183.0, 190.0, 197.0, 204.0, 211.0, 217.0, 224.0, 231.0, 237.0, 243.0, 248.0]
const BREMSE_X = [0.0, 5.0, 10.0, 15.0, 19.0, 24.0, 28.0, 32.0, 36.0, 40.0, 43.0, 47.0, 50.0, 54.0, 57.0, 61.0, 64.0, 68.0, 72.0, 76.0, 79.0, 83.0, 88.0, 92.0, 97.0, 102.0, 107.0, 112.0, 118.0, 123.0, 128.0, 134.0, 140.0, 145.0, 150.0, 156.0, 160.0, 165.0, 170.0, 174.0, 177.0, 181.0, 183.0, 186.0, 188.0, 190.0, 191.0, 192.0, 193.0, 193.0, 194.0, 194.0, 194.0, 194.0, 194.0, 194.0, 194.0, 194.0, 194.0, 194.0, 194.0, 194.0, 194.0, 194.0, 194.0, 194.0, 194.0]
/** Weg bis der Schlag beginnt, Weg pro ganzem Schlag, Weg beim Abbremsen */
const SX = 129.0
const LDX = 254.0
const BX = 194.0

export const HAI_DATEN: AblaufDaten = { START_X, LAUF_X, BREMSE_X, SX, LDX, BX }
export const haiPlan = (weg: number) => laufplan(HAI_DATEN, weg)
