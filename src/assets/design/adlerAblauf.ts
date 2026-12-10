/*
  Ablauf der Adler-Animation (aus dem Video «Start, Flug, Landung» gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/adler: flug (jedes zweite Bild des Videos, 30 pro Sekunde, vom Abheben bis zur Landung) und steht.
  Der Adler fliegt nicht im Takt wiederholter Schritte, sondern einmal vom Start bis zur Landung. Die Bilder zeigen den ganzen Flug
  (auch die Höhe), darum ist das Bild hoch. Start und Landung bleiben wie im Video, nur der Flug in der Luft wird gestreckt (siehe adlerPlan).
  Der Adler steht in jedem Bild so, dass Körper und Füsse (nicht der Flügel oder Schwanz) auf der Bildmitte liegen; so landet er mittig auf dem Punkt wie die anderen Figuren.
  Alle Wege in Bildpunkten des Videos (Bildhöhe 619).
*/
import type { Laufplan } from './katzeAblauf'

export const ADLER_BREITE = 782
export const ADLER_HOEHE = 619
export const ADLER_FPS = 30
/** Leerer Rand unter den Füssen, als Anteil der Bildhöhe */
export const ADLER_UNTEN = 0.02
export const ADLER_BILDER = 127

const FLUG_X = [0, 0, 0, -2, -2, -7, -16, -28, -39, -46, -46, -42, -36, -30, -24, -20, -13, -3, 15, 39, 68, 91, 101, 110, 120, 130, 138, 143, 145, 146, 146, 151, 159, 170, 183, 197, 210, 224, 236, 248, 258, 266, 273, 281, 292, 308, 331, 358, 386, 404, 415, 426, 437, 447, 457, 467, 476, 484, 492, 499, 505, 512, 520, 528, 536, 546, 556, 567, 578, 589, 601, 612, 623, 635, 646, 657, 668, 678, 687, 696, 704, 712, 719, 726, 732, 738, 743, 748, 752, 756, 760, 762, 765, 767, 769, 771, 772, 773, 774, 775, 775, 775, 776, 776, 777, 778, 781, 785, 789, 795, 800, 806, 811, 816, 820, 824, 826, 828, 830, 831, 831, 831, 831, 831, 832, 832, 832]

/** Erstes Bild in der Luft und erstes Bild, in dem er wieder ganz auf dem Boden steht */
const ABFLUG = 13
const LANDUNG = 101
/** Wo die Füsse im Bild stehen (Bildpunkte von links), gemessen ab dem Bild LANDUNG bis zum Schluss */
const FUSS_LANDUNG = [430, 432, 438, 437, 442, 443, 442, 445, 444, 447, 444, 439, 434, 429, 426, 424, 422, 420, 419, 419, 419, 419, 419, 419, 418, 418]

/**
 * Am Boden darf nichts gestreckt werden, sonst rutschen die Füsse. Darum: Start und Landung genau wie im Video,
 * nur der Flug in der Luft wird so gestreckt, dass der ganze Weg genau bis zum nächsten Punkt reicht.
 * Nach dem Aufsetzen bleiben die Füsse am selben Ort stehen.
 */
export function adlerPlan(weg: number): Laufplan {
  const start = FLUG_X[ABFLUG]
  const luftImVideo = FLUG_X[LANDUNG] - start
  const fussEnde = FUSS_LANDUNG[0]
  const landungsWeg = fussEnde - FUSS_LANDUNG[FUSS_LANDUNG.length - 1]
  const luft = Math.max(luftImVideo * 0.2, weg - start - landungsWeg)
  const k = luft / luftImVideo
  const x = FLUG_X.map((v, i) => {
    if (i <= ABFLUG) return v
    if (i <= LANDUNG) return start + (v - start) * k
    return start + luft + fussEnde - FUSS_LANDUNG[i - LANDUNG]
  })
  const gesamt = x[x.length - 1]
  return { frames: x.map((_, i) => i), x: [...x, gesamt], gesamt }
}
