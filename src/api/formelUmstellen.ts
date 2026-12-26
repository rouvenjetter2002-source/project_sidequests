/* Formeln umstellen (Lernziel tv-7-6): Eingabe der rechten Seite lesen und prüfen.
   Erlaubt: Buchstaben, Zahlen, Plus, Minus, «:» (und «/») zum Teilen, Klammern. Zwei Dinge nebeneinander (zum Beispiel «ab» oder «2A») bedeuten Malnehmen.
   Das Nebeneinander bindet stärker als das Teilen: «A:ab» heisst A geteilt durch ab.
   Dazu Hochzahlen («r²», «r^2») und die Kreiszahl π (auch als «pi» getippt). */

/** Zeichen, die im Feld stehen dürfen (der Rest wird beim Tippen entfernt) */
export function bereinigeFormelFeld(eingabe: string): string {
  return eingabe.replace(/pi/gi, 'π').replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/[^0-9a-zA-Zπ+\-−–():/^²³\s]/g, '').slice(0, 14)
}

function normiere(t: string): string {
  return t.replace(/\s+/g, '').replace(/[-–—‐]/g, '−').replace(/\//g, ':').replace(/pi/gi, 'π').replace(/²/g, '^2').replace(/³/g, '^3')
}

/** Rechnet einen Formel-Term aus. Gibt null zurück, wenn er nicht lesbar ist oder ein unbekannter Buchstabe darin steht. */
export function formelWert(text: string, werte: Record<string, number>): number | null {
  const t = normiere(text)
  if (t === '' || /[^0-9a-zA-Zπ+−():^]/.test(t)) return null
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
    if (c === 'π') { i++; return Math.PI }
    if (/[a-zA-Z]/.test(c)) {
      i++
      if (!(c in werte)) { fehler = true; return 0 }
      return werte[c]
    }
    fehler = true
    return 0
  }
  /** «r²»: Die Hochzahl gehört nur zu dem, was direkt davor steht */
  const potenz = (): number => {
    const w = atom()
    const m = /^\^(\d)/.exec(t.slice(i))
    if (!m) return w
    i += m[0].length
    return w ** Number(m[1])
  }
  const produkt = (): number => {
    let w = potenz()
    while (!fehler && i < t.length && /[0-9a-zA-Zπ(]/.test(t[i])) w *= potenz()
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

/** Ist der Term fertig ausgerechnet? Keine Klammer, gleiche Teile zusammengefasst, in jedem Teil steht jeder Buchstabe nur einmal und nur eine Zahl davor */
export function formelFertig(eingabe: string, richtig: string): boolean {
  const glatt = (t: string) => normiere(t).replace(/\^\d/g, '^')
  const teile = (t: string) => glatt(t).split(/[+−]/).filter(Boolean)
  if (eingabe.includes('(') && !richtig.includes('(')) return false
  if (teile(eingabe).length > teile(richtig).length) return false
  return teile(eingabe).every((t) => { const oben = t.split(':')[0], b = oben.match(/[a-zA-Zπ]/g) ?? []; return new Set(b).size === b.length && (oben.match(/\d+/g) ?? []).length <= 1 })
}
export const FERTIG_TIPP = 'Der Wert stimmt, aber der Term ist noch nicht fertig. Rechne Klammern und Zahlen aus und fasse gleiche Teile zusammen.'
