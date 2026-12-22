/* Kleiner Term-Rechner für die Erklärungen zu «Terme und Variablen»:
   Terme lesen («2(n+1)−3», «n²+4n», «ab:2»), Zahlen einsetzen, ausrechnen und Schritt für Schritt rechnen. */

const HOCH = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const istHoch = (t: string | undefined) => !!t && t.length === 1 && HOCH.includes(t)
export const hoch = (k: number) => (k === 1 ? '' : [...String(k)].map((c) => HOCH[Number(c)]).join(''))
export type Werte = Record<string, number>

/** In Stücke teilen; Malzeichen, die man nicht schreibt, kommen dazu. null: Das ist kein Term */
export function stuecke(term: string): string[] | null {
  const s = term.replace(/\s+/g, '').replace(/[-–—]/g, '−').replace(/[*·×]/g, '⋅').replace(/\//g, ':')
  const roh = s.match(/\d+(?:\.\d+)?|[a-zA-Z]|[⁰¹²³⁴⁵⁶⁷⁸⁹]|[()+−⋅:]/g)
  if (!roh || roh.join('') !== s) return null
  const l: string[] = []
  for (const t of roh) {
    const v = l[l.length - 1]
    if (v && /[\da-zA-Z)⁰¹²³⁴⁵⁶⁷⁸⁹]$/.test(v) && /^[\da-zA-Z(]/.test(t) && !istHoch(t)) l.push('⋅')
    l.push(t)
  }
  return l
}
/** Den Wert ausrechnen. NaN: geht nicht */
export function wertVon(term: string, w: Werte = {}): number {
  /* «A:mp» heisst: durch das ganze mp */
  const l = stuecke(term.replace(/([:/])([a-zA-Z]{2,})/g, '$1($2)'))
  if (!l) return NaN
  let i = 0
  const summe = (): number => {
    let s = l[i] === '−' ? (i++, -produkt()) : produkt()
    while (l[i] === '+' || l[i] === '−') s += l[i++] === '+' ? produkt() : -produkt()
    return s
  }
  const produkt = (): number => { let p = potenz(); while (l[i] === '⋅' || l[i] === ':') p = l[i++] === '⋅' ? p * potenz() : p / potenz(); return p }
  const potenz = (): number => {
    const t = l[i++]
    let b = NaN
    if (t === '(') { b = summe(); if (l[i++] !== ')') return NaN } else if (t && /^\d/.test(t)) b = Number(t)
    else if (t && /^[a-zA-Z]$/.test(t)) b = w[t] ?? NaN
    while (istHoch(l[i])) b **= HOCH.indexOf(l[i++])
    return b
  }
  const r = summe()
  return i === l.length ? r : NaN
}
const schreibe = (l: string[]) => l.map((t, i) => (t === '−' && (i === 0 || l[i - 1] === '(') ? t : '+−⋅:'.includes(t) ? ` ${t} ` : t)).join('')
/** Der Term als Rechnung, mit den Zahlen statt der Buchstaben: «2 ⋅ (3 + 1)» */
export const rechnung = (term: string, w: Werte = {}) => schreibe((stuecke(term) ?? []).map((t) => (/^[a-zA-Z]$/.test(t) && t in w ? String(w[t]) : t)))

export interface Rechenschritt { a: number; op: '+' | '−' | '⋅' | ':'; b: number; r: number; art: 'klammer' | 'punkt' | 'strich' | 'hoch'; vorher: string; nachher: string; /** Hochzahl: «5³» */ text: string }
/** Alle Rechenschritte in der richtigen Reihenfolge: Klammer, Hochzahl, Punkt, Strich */
export function rechenschritte(term: string, w: Werte): Rechenschritt[] {
  let l = (stuecke(term) ?? []).map((t) => (/^[a-zA-Z]$/.test(t) && t in w ? String(w[t]) : t))
  const aus: Rechenschritt[] = []
  while (l.length > 1 && aus.length < 20) {
    const zu = l.indexOf(')')
    const auf = zu < 0 ? -1 : l.lastIndexOf('(', zu)
    const [von, bis] = zu < 0 ? [0, l.length] : [auf + 1, zu]
    const suche = (f: (t: string) => boolean) => { for (let k = von; k < bis; k++) if (f(l[k])) return k; return -1 }
    const vorher = schreibe(l)
    let k = suche(istHoch)
    let neu: string[]
    let s: Omit<Rechenschritt, 'vorher' | 'nachher'>
    if (k >= 0) {
      const a = Number(l[k - 1]), h = HOCH.indexOf(l[k])
      s = { a, op: '⋅', b: a, r: a ** h, art: 'hoch', text: `${a}${l[k]}` }
      neu = [...l.slice(0, k - 1), String(s.r), ...l.slice(k + 1)]
    } else {
      const punkt = suche((t) => t === '⋅' || t === ':')
      k = punkt >= 0 ? punkt : suche((t) => t === '+' || t === '−')
      if (k < 1) break
      const a = Number(l[k - 1]), b = Number(l[k + 1]), op = l[k] as Rechenschritt['op']
      const r = op === '+' ? a + b : op === '−' ? a - b : op === '⋅' ? a * b : a / b
      s = { a, op, b, r, art: zu >= 0 ? 'klammer' : punkt >= 0 ? 'punkt' : 'strich', text: `${a} ${op} ${b}` }
      neu = [...l.slice(0, k - 1), String(r), ...l.slice(k + 2)]
    }
    /* Steht nur noch eine Zahl in der Klammer, fällt die Klammer weg */
    l = neu.filter((t, i) => !((t === '(' && neu[i + 2] === ')') || (t === ')' && neu[i - 2] === '(')))
    aus.push({ ...s, vorher, nachher: schreibe(l) })
  }
  return aus
}

/** Die Bausteine einer Summe: «6n−n+5» → 6n, −n, +5 */
export interface Baustein { k: number; v: string; text: string }
export function bausteine(term: string): Baustein[] {
  const s = term.replace(/\s+/g, '').replace(/[-–—]/g, '−')
  const teile: string[] = []
  let tief = 0
  for (const c of s) {
    if (c === '(') tief++
    if (c === ')') tief--
    if (!teile.length || (tief === 0 && (c === '+' || c === '−'))) teile.push(c)
    else teile[teile.length - 1] += c
  }
  return teile.map((t) => { const m = /^([+−]?)(\d*)(.*)$/.exec(t)!; return { k: (m[1] === '−' ? -1 : 1) * (m[2] === '' ? 1 : Number(m[2])), v: m[3], text: t.replace(/^\+/, '') } })
}
/** Einen Term aus Bausteinen schreiben: 3n, −n, +5 */
export function schreibeTerm(l: [number, string][]): string {
  const da = l.filter(([k]) => k !== 0)
  return da.map(([k, v], i) => `${k < 0 ? '−' : i ? '+' : ''}${Math.abs(k) === 1 && v ? '' : Math.abs(k)}${v}`).join('') || '0'
}
/** Zusammengefasst: gleiche Bausteine zusammen, Zahlen am Schluss */
export function fasseZusammen(term: string): string {
  const m = new Map<string, number>()
  for (const b of bausteine(term)) m.set(b.v, (m.get(b.v) ?? 0) + b.k)
  return schreibeTerm([...m].sort((x, y) => (x[0] === '' ? 1 : 0) - (y[0] === '' ? 1 : 0)).map(([v, k]) => [k, v]))
}
export const buchstaben = (term: string) => [...new Set(term.match(/[a-zA-Z]/g) ?? [])]

const PROBEN = [3, 5, 7, 11, 13, 17]
/** Sind zwei Terme für alle Zahlen gleich? Und gleich kurz geschrieben (gleich viele Bausteine, Klammer nur, wo eine hingehört)? */
export function gleicherTerm(eingabe: string, richtig: string): boolean {
  const e = eingabe.toLowerCase().replace(/\^(\d)/g, (_, z: string) => HOCH[Number(z)]), r = richtig.toLowerCase()
  if (bausteine(e).length !== bausteine(r).length || e.includes('(') !== r.includes('(')) return false
  /* Gleiche Zahlen (ohne 1): sonst wäre auch «4n/6» statt «2n/3» richtig */
  const zahlen = (t: string) => (t.match(/\d+/g) ?? []).filter((x) => x !== '1').sort().join()
  if (zahlen(e) !== zahlen(r)) return false
  const alle = [...new Set([...buchstaben(e), ...buchstaben(r)])]
  return [0, 1, 2].every((d) => { const w = Object.fromEntries(alle.map((c, i) => [c, PROBEN[(i * 2 + d) % 6] + d])); return Math.abs(wertVon(e, w) - wertVon(r, w)) < 1e-9 })
}
