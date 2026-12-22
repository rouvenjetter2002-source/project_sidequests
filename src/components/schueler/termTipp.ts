/** Tipp zu einem falschen Term der Form «3n» (Preis pro Stück mal Anzahl): sagt, was an dieser Eingabe falsch ist, ohne die Lösung zu nennen */
export function termTipp(eingabe: string, sonst: string): string {
  const t = eingabe.replace(/\s/g, '')
  if (/\+/.test(t)) return 'Mit + kommt der Preis nur einmal dazu. Man bezahlt ihn aber für jedes Stück.'
  if (/^\d+$/.test(t)) return 'Das ist nur eine Zahl. Im Term muss auch die Anzahl n stehen.'
  if (/^n$/i.test(t)) return 'Das ist nur die Anzahl. Es fehlt noch der Preis pro Stück.'
  if (/^n\d+$/i.test(t)) return 'Die Zahl steht immer vor dem Buchstaben.'
  return sonst
}
