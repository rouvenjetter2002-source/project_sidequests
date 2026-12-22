/* Welche Themen im Sidequests-Üben die alte Erklärung zeigen.
   Im Moment keine: Alle alten Erklärungen sind vorerst abgeschaltet (sie bleiben im Code), bis zu jedem Thema die Lektion
   mit ihren Mitmach-Erklärungen fertig ist. Bei «Terme und Variablen» gibt es für die vier Lernziele der Lektion «Muster und Terme»
   eine neue Mitmach-Erklärung (erklaerungAufgabe.ts), die genau die gelöste Aufgabe erklärt.
   Die «Grundoperationen» (alle Level) und «Brüche» (alle Level) haben ebenfalls neue Mitmach-Erklärungen.
   Hat eine Aufgabe keine Erklärung, gibt es keinen Knopf «Erklärung ansehen», und das Kind klickt direkt auf «Weiter».
   Wird ein Thema wieder eingeschaltet, kommt seine Nummer (zum Beispiel 'm3') in diese Liste. */
const MIT_ALTER_ERKLAERUNG: string[] = []

export function hatErklaerung(themaId: string): boolean {
  return MIT_ALTER_ERKLAERUNG.includes(themaId)
}
