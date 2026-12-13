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
  return eingabe.replace(/[^0-9a-zA-Z+\-−–()\s]/g, '').slice(0, 10)
}

/** Einen Term der Form «an+b» (a, b ganze Zahlen) lesen. Gibt null zurück, wenn der Term eine andere Form hat. */
export function leseTerm(eingabe: string): { a: number; b: number } | null {
  const t = normiereTerm(eingabe)
  let m = t.match(/^(\d*)[a-z]$/)
  if (m) return { a: m[1] === '' ? 1 : Number(m[1]), b: 0 }
  m = t.match(/^(\d*)[a-z]([+−])(\d+)$/)
  if (m) return { a: m[1] === '' ? 1 : Number(m[1]), b: (m[2] === '−' ? -1 : 1) * Number(m[3]) }
  m = t.match(/^(\d+)([+−])(\d*)[a-z]$/)
  if (m) return { a: (m[2] === '−' ? -1 : 1) * (m[3] === '' ? 1 : Number(m[3])), b: Number(m[1]) }
  /* Ergebnisse mit negativem Buchstaben-Anteil: «−n», «−2n+5» */
  m = t.match(/^−(\d*)[a-z]$/)
  if (m) return { a: -(m[1] === '' ? 1 : Number(m[1])), b: 0 }
  m = t.match(/^−(\d*)[a-z]([+−])(\d+)$/)
  if (m) return { a: -(m[1] === '' ? 1 : Number(m[1])), b: (m[2] === '−' ? -1 : 1) * Number(m[3]) }
  return null
}

/** Gleichwertige Schreibweisen zählen: 3n+1, 1+3n, 1n statt n */
export function termStimmt(eingabe: string, richtig: string): boolean {
  if (normiereTerm(eingabe) === normiereTerm(richtig)) return true
  const e = leseTerm(eingabe)
  const r = leseTerm(richtig)
  /* Der Buchstabe muss derselbe sein (3a+1 ist nicht 3x+1) */
  const buchstabe = (t: string) => normiereTerm(t).match(/[a-z]/)?.[0]
  if (buchstabe(eingabe) !== buchstabe(richtig)) return false
  return !!e && !!r && e.a === r.a && e.b === r.b
}

/** Rechenzeichen bleiben erhalten, damit etwa 6 · 8 und 68 verschieden sind. */
export function normiereRechnung(text: string): string {
  return text.trim().replace(/[-–—]/g, '−').replace(/[xX×*⋅]/g, '·')
    .replace(/[÷/]/g, ':').replace(/\s*([+−·:])\s*/g, '$1')
}

export function rechnungStimmt(text: string, richtig: string): boolean {
  const soll = normiereRechnung(richtig)
  const ist = normiereRechnung(text)
  if (soll === ist) return true
  const teile = soll.match(/^(\d+)([+·])(\d+)$/)
  return !!teile && ist === teile[3] + teile[2] + teile[1]
}
