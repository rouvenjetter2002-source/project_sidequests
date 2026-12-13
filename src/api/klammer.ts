/* Bausteine für Lernziel tv-5-1: Klammern auflösen und zusammenfassen, auch mit Minus davor.
   Alle Aufgaben entstehen aus diesen Funktionen. Die Tests rechnen jede Aufgabe aus den Termen neu nach. */
import { koef } from './gleichwertig'

export const L5 = (i: number) => (['n', 'a', 'x'] as const)[((i % 3) + 3) % 3]
export const waehle5 = <T,>(liste: T[], n: number): T[] => Array.from({ length: Math.min(n, liste.length) }, (_, k) => liste[Math.floor((k * liste.length) / Math.min(n, liste.length))])

/** Der Term an+b, auch mit negativem a: lin5(-1, 8, 'n') = «8−n», lin5(3, -2, 'a') = «3a−2» */
export function lin5(a: number, b: number, L: string): string {
  if (a >= 0) return a === 0 ? String(b) : `${koef(a)}${L}${b > 0 ? `+${b}` : b < 0 ? `−${-b}` : ''}`
  const n = `${koef(-a)}${L}`
  return b > 0 ? `${b}−${n}` : b === 0 ? `−${n}` : `−${n}−${-b}`
}
const inn = (m: number, c: number, L: string) => `${koef(m)}${L}${c < 0 ? '−' : '+'}${Math.abs(c)}`

/** Ein Ausdruck mit Klammer und sein aufgelöster Term an+b */
export interface Ausdruck { text: string; a: number; b: number; L: string }
/** k(mL+c) */
export const malKlammer = (k: number, m: number, c: number, L: string): Ausdruck => ({ text: `${k}(${inn(m, c, L)})`, a: k * m, b: k * c, L })
/** p+k(L+c) / pL+k(L−c) / k(L+c)+p: Zusatz vor oder nach der Klammer */
export function mitZusatz(variante: 0 | 1 | 2, p: number, k: number, c: number, L: string): Ausdruck {
  if (variante === 0) return { text: `${p}+${k}(${inn(1, c, L)})`, a: k, b: p + k * c, L }
  if (variante === 1) return { text: `${koef(p)}${L}+${k}(${inn(1, -c, L)})`, a: p + k, b: -k * c, L }
  return { text: `${k}(${inn(1, c, L)})+${p}`, a: k, b: p + k * c, L }
}
/** p+(L+c), p+(L−c) */
export const plusKlammer = (p: number, c: number, L: string): Ausdruck => ({ text: `${p}+(${inn(1, c, L)})`, a: 1, b: p + c, L })
/** p−(L+c) oder p−(L−c) */
export const minusKlammer = (p: number, c: number, L: string): Ausdruck => ({ text: `${p}−(${inn(1, c, L)})`, a: -1, b: p - c, L })
/** mL−(kL+c) mit c auch negativ */
export const minusMitN = (m: number, k: number, c: number, L: string): Ausdruck => ({ text: `${koef(m)}${L}−(${inn(k, c, L)})`, a: m - k, b: -c, L })
/** k(L+c)+qL−r */
export function aufloesenZusammen(k: number, c: number, q: number, r: number, L: string): Ausdruck {
  return { text: `${k}(${inn(1, c, L)})+${koef(q)}${L}${r > 0 ? `−${r}` : ''}`, a: k + q, b: k * c - r, L }
}
/** k(L+c)−j(L+d) */
export const zweiKlammern = (k: number, c: number, j: number, d: number, L: string): Ausdruck => ({ text: `${k}(${inn(1, c, L)})−${j}(${inn(1, d, L)})`, a: k - j, b: k * c - j * d, L })

/** Kleine Ausdrücke: Liste aller Kombinationen, daraus wird gleichmässig gewählt */
export const alle = <T,>(f: (push: (x: T) => void) => void): T[] => { const l: T[] = []; f((x) => l.push(x)); return l }
