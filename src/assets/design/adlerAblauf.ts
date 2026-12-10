/*
  Ablauf der Adler-Animation (aus dem Video «Start, Flug, Landung» gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/adler: flug (jedes zweite Bild des Videos, 30 pro Sekunde, vom Abheben bis zur Landung) und steht.
  Der Adler fliegt nicht im Takt wiederholter Schritte, sondern einmal vom Start bis zur Landung. Die Bilder zeigen den ganzen Flug
  (auch die Höhe), darum ist das Bild hoch. Der Weg ist so lang wie im Video; die Seite streckt ihn auf die Länge zwischen zwei Punkten.
  Der Adler steht in jedem Bild so, dass Körper und Füsse (nicht der Flügel oder Schwanz) auf der Bildmitte liegen; so landet er mittig auf dem Punkt wie die anderen Figuren.
  Alle Wege in Bildpunkten des Videos (Bildhöhe 619).
*/
import type { Laufplan } from './katzeAblauf'

export const ADLER_BREITE = 782
export const ADLER_HOEHE = 619
/** Das Video hat 30 Bilder pro Sekunde; abgespielt wird etwas schneller (ganzer Flug knapp 3 Sekunden) */
export const ADLER_FPS = 45
/** Leerer Rand unter den Füssen, als Anteil der Bildhöhe */
export const ADLER_UNTEN = 0.02
export const ADLER_BILDER = 127

const FLUG_X = [0, 0, 0, -2, -2, -7, -16, -28, -39, -46, -46, -42, -36, -30, -24, -20, -13, -3, 15, 39, 68, 91, 101, 110, 120, 130, 138, 143, 145, 146, 146, 151, 159, 170, 183, 197, 210, 224, 236, 248, 258, 266, 273, 281, 292, 308, 331, 358, 386, 404, 415, 426, 437, 447, 457, 467, 476, 484, 492, 499, 505, 512, 520, 528, 536, 546, 556, 567, 578, 589, 601, 612, 623, 635, 646, 657, 668, 678, 687, 696, 704, 712, 719, 726, 732, 738, 743, 748, 752, 756, 760, 762, 765, 767, 769, 771, 772, 773, 774, 775, 775, 775, 776, 776, 777, 778, 781, 785, 789, 795, 800, 806, 811, 816, 820, 824, 826, 828, 830, 831, 831, 831, 831, 831, 832, 832, 832]

/** Oberster sichtbarer Punkt (Flügelspitze) in jedem Bild, gemessen */
const FLUG_OBEN = [283, 283, 284, 287, 290, 292, 294, 252, 189, 149, 129, 116, 102, 93, 93, 100, 117, 145, 179, 217, 225, 224, 223, 222, 222, 221, 220, 219, 218, 218, 185, 141, 103, 70, 47, 26, 13, 7, 6, 9, 15, 26, 43, 65, 95, 130, 169, 205, 204, 202, 202, 201, 200, 199, 199, 199, 198, 198, 198, 198, 197, 193, 179, 169, 159, 153, 149, 149, 150, 153, 155, 157, 159, 161, 164, 167, 169, 171, 173, 173, 173, 173, 173, 172, 173, 173, 174, 174, 161, 149, 141, 135, 131, 130, 132, 135, 139, 140, 145, 148, 151, 155, 163, 171, 181, 193, 207, 225, 249, 269, 286, 291, 290, 289, 288, 286, 286, 285, 284, 283, 283, 283, 283, 283, 282, 283, 283]
/** Unterster sichtbarer Punkt (Füsse) in jedem Bild, gemessen; 607 = steht auf dem Boden */
const FLUG_UNTEN = [607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 605, 599, 591, 579, 571, 563, 553, 547, 547, 558, 559, 556, 553, 545, 534, 527, 527, 527, 528, 529, 529, 531, 531, 532, 533, 534, 536, 538, 539, 539, 539, 538, 536, 531, 527, 522, 523, 528, 523, 519, 518, 513, 509, 509, 509, 508, 509, 509, 510, 511, 511, 512, 513, 513, 515, 515, 517, 518, 521, 523, 525, 527, 531, 533, 537, 539, 543, 545, 549, 551, 552, 555, 559, 563, 566, 570, 573, 577, 580, 584, 588, 591, 594, 597, 600, 602, 604, 606, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607, 607]
const BODEN = 607

/**
 * Im Video fliegt der Adler knapp über dem Boden. Damit es nach Fliegen aussieht, wird er zusätzlich angehoben:
 * so hoch, wie es das Bild erlaubt (die Flügelspitze bleibt im Bild), aber nie ruckartig (höchstens STEIGEN pro Takt).
 * Nach dem Flügelschlag steigt er also auf, gleitet und sinkt zur Landung. Am Boden wird er nie angehoben.
 */
const RAND_OBEN = 10
const STEIGEN = 6
const HEBUNG = (() => {
  const erlaubt = FLUG_OBEN.map((o, i) => (FLUG_UNTEN[i] < BODEN - 1 ? Math.max(0, o - RAND_OBEN) : 0))
  const huelle = erlaubt.map((_, i) => Math.min(...erlaubt.map((e, j) => e + STEIGEN * Math.abs(i - j))))
  // Vor dem grossen Flügelschlag (Flügel ganz oben) bleibt er auf der Höhe des Videos, sonst würde er auf und ab hüpfen
  const schlag = FLUG_OBEN.indexOf(Math.min(...FLUG_OBEN))
  const roh = huelle.map((h, i) => (i <= schlag ? 0 : h))
  // Weich machen (Mittel über 9 Takte), aber nie höher als erlaubt
  return roh.map((_, i) => {
    const teil = roh.slice(Math.max(0, i - 4), i + 5)
    return Math.min(huelle[i], Math.round(teil.reduce((a, b) => a + b, 0) / teil.length))
  })
})()

/** Vorwärts ohne das kurze Zurückrutschen beim Abspringen */
const VORWAERTS = FLUG_X.map((_, i) => Math.max(0, ...FLUG_X.slice(0, i + 1)))

export function adlerPlan(_weg: number): Laufplan {
  const gesamt = VORWAERTS[VORWAERTS.length - 1]
  const boden = FLUG_UNTEN.map((u, i) => BODEN - u + HEBUNG[i])
  return { frames: VORWAERTS.map((_, i) => i), x: [...VORWAERTS, gesamt], gesamt, hebung: [...HEBUNG, 0], boden: [...boden, 0] }
}
