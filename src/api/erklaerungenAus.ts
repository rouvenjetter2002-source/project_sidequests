/* Welche Themen im Sidequests-Üben keine Erklärung zeigen.
   «Grundoperationen» (m1), «Terme und Variablen» (m6) und «Winkel und Konstruktionen» (m9): Die alten Erklärungen sind vorerst abgeschaltet
   (sie bleiben im Code). Bei «Terme und Variablen» gibt es für die vier Lernziele der Lektion «Muster und Terme» eine neue Mitmach-Erklärung
   (erklaerungAufgabe.ts), die genau die gelöste Aufgabe erklärt. «Brüche» behält ihre Erklärungen.
   Hat eine Aufgabe keine Erklärung, gibt es keinen Knopf «Erklärung ansehen», und das Kind klickt direkt auf «Weiter». */
const OHNE_ERKLAERUNG = ['m1', 'm6', 'm9']

export function hatErklaerung(themaId: string): boolean {
  return !OHNE_ERKLAERUNG.includes(themaId)
}
