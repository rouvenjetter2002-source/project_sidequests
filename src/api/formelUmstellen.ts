/* Formeln umstellen (Lernziel tv-7-6): Eingabe der rechten Seite lesen und prüfen.
   Erlaubt: Buchstaben, Zahlen, Plus, Minus, «:» (und «/») zum Teilen, Klammern. Zwei Dinge nebeneinander (zum Beispiel «ab» oder «2A») bedeuten Malnehmen.
   Das Nebeneinander bindet stärker als das Teilen: «A:ab» heisst A geteilt durch ab. */

/** Zeichen, die im Feld stehen dürfen (der Rest wird beim Tippen entfernt) */
export function bereinigeFormelFeld(eingabe: string): string {
  return eingabe.replace(/[^0-9a-zA-Z+\-−–():/\s]/g, '').slice(0, 14)
}

function normiere(t: string): string {
  return t.replace(/\s+/g, '').replace(/[-–—‐]/g, '−').replace(/\//g, ':')
}

/** Rechnet einen Formel-Term aus. Gibt null zurück, wenn er nicht lesbar ist oder ein unbekannter Buchstabe darin steht. */
export function formelWert(text: string, werte: Record<string, number>): number | null {
  const t = normiere(text)
  if (t === '' || /[^0-9a-zA-Z+−():]/.test(t)) return null
  let i = 0
  let fehler = false
  const atom = (): number => {
    const c = t[i]
    if (c === undefined) { fehler = true; return 0 }
    if (c === '(') {
      i++
      const w = summe()
      if (t[i] !== ')') { fehler = true; return 0 }
      i++
      return w
    }
    const m = /^\d+/.exec(t.slice(i))
    if (m) { i += m[0].length; return Number(m[0]) }
    if (/[a-zA-Z]/.test(c)) {
      i++
      if (!(c in werte)) { fehler = true; return 0 }
      return werte[c]
    }
    fehler = true
    return 0
  }
  const produkt = (): number => {
    let w = atom()
    while (!fehler && i < t.length && /[0-9a-zA-Z(]/.test(t[i])) w *= atom()
    return w
  }
  const quotient = (): number => {
    let w = produkt()
    while (!fehler && t[i] === ':') { i++; w /= produkt() }
    return w
  }
  const summe = (): number => {
    let vz = 1
    if (t[i] === '+' || t[i] === '−') { vz = t[i] === '−' ? -1 : 1; i++ }
    let w = vz * quotient()
    while (!fehler && (t[i] === '+' || t[i] === '−')) { const s = t[i] === '−' ? -1 : 1; i++; w += s * quotient() }
    return w
  }
  const r = summe()
  return fehler || i !== t.length || !Number.isFinite(r) ? null : r
}

/** Die Buchstaben, die in einem Formel-Term vorkommen */
export const formelBuchstaben = (text: string): string[] => [...new Set(normiere(text).match(/[a-zA-Z]/g) ?? [])]

const PROBEN = [2, 3, 5, 7, 11, 4, 9]
/** Gleichwertig, wenn die Eingabe für mehrere Zahlen dasselbe ergibt wie die richtige Lösung und keine anderen Buchstaben vorkommen */
export function formelStimmt(eingabe: string, richtig: string): boolean {
  const L = formelBuchstaben(richtig)
  if (formelBuchstaben(eingabe).some((b) => !L.includes(b))) return false
  for (let k = 0; k < 6; k++) {
    const werte: Record<string, number> = {}
    L.forEach((b, j) => { werte[b] = PROBEN[(j * 2 + k) % PROBEN.length] + k * 0.5 })
    const e = formelWert(eingabe, werte)
    const r = formelWert(richtig, werte)
    if (e === null || r === null || Math.abs(e - r) > 1e-9) return false
  }
  return true
}
