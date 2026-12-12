/**
 * Einen eingetippten Term vergleichbar machen.
 * Leerzeichen, Gross- und Kleinschreibung und der Strich «-» statt «−» spielen keine Rolle.
 * Erlaubt sind nur Ziffern, das n, «+» und «−», «(» und «)». Alles andere wird nicht angenommen.
 */
export function normiereTerm(eingabe: string): string {
  return eingabe
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[-–—‐]/g, '−')
    .replace(/[*·⋅×]/g, '')
}

/** Zeichen, die im Feld stehen dürfen (der Rest wird beim Tippen entfernt) */
export function bereinigeTermFeld(eingabe: string): string {
  return eingabe.replace(/[^0-9nN+\-−–()\s]/g, '').slice(0, 10)
}

export function termStimmt(eingabe: string, richtig: string): boolean {
  return normiereTerm(eingabe) === normiereTerm(richtig)
}
