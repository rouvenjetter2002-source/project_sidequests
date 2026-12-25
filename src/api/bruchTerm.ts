/* Brüche mit Buchstaben (Lernziel tv-7-4): Eingabe mit Zähler und Nenner prüfen.
   Ein Bruch wird als Text «Zähler/Nenner» gespeichert, zum Beispiel «5n/6», «(n+2)/3» oder «5/(2n)». Der Zähler darf Buchstabe, Zahlen, Plus, Minus und Klammern enthalten.
   Der Nenner ist eine ganze Zahl oder eine Zahl mit Buchstabe. */
import { formelBuchstaben, formelWert } from './formelUmstellen'

/** Zeichen im Zähler-Feld (der Rest wird beim Tippen entfernt) */
export function bereinigeZaehlerFeld(eingabe: string): string {
  return eingabe.replace(/[^0-9a-zA-Z+\-−–()²³^]/g, '').slice(0, 10)
}
/** Zeichen im Nenner-Feld. mitBuchstabe: auch «2n» */
export function bereinigeNennerFeld(eingabe: string, mitBuchstabe = false): string {
  return mitBuchstabe ? eingabe.replace(/[^0-9a-zA-Z²³^]/g, '').slice(0, 6) : eingabe.replace(/\D/g, '').slice(0, 3)
}
/** Setzt den Text aus zwei Feldern zusammen: «(n+4)/2», «5/(2n)» */
export const alsBruchText = (z: string, n: string): string => (z === '' || n === '' ? '' : `${/[+\-−–]/.test(z) ? `(${z})` : z}/${/^(\d+|[a-zA-Z])$/.test(n) ? n : `(${n})`}`)

/** «a²» und «a^2» heissen «aa» (nebeneinander bedeutet malnehmen) */
const ohneHoch = (t: string) => t.replace(/([a-zA-Z])(?:\^2|²)/g, '$1$1').replace(/([a-zA-Z])(?:\^3|³)/g, '$1$1$1')
interface Bruch { z: string; /** Nenner als Term, zum Beispiel «6» oder «2n» */ n: string; mitBuchstabe: boolean }
function teile(bruch: string): Bruch | null {
  const i = bruch.lastIndexOf('/')
  if (i < 0) return null
  const z = ohneHoch(bruch.slice(0, i).replace(/\s+/g, '')), n = ohneHoch(bruch.slice(i + 1).replace(/\s+/g, '').replace(/^\((.*)\)$/, '$1'))
  if (z === '' || /[/:]/.test(z) || !/^\d{0,3}[a-zA-Z]{0,4}$/.test(n) || n === '' || /^0+/.test(n)) return null
  return { z, n, mitBuchstabe: /[a-zA-Z]/.test(n) }
}
const ggt = (a: number, b: number): number => (b === 0 ? Math.abs(a) : ggt(b, a % b))
const PROBEN = [0, 1, 2, 3, 5, 7]
/** Steht ein Buchstabe im Nenner, darf er nicht 0 sein */
const PROBEN_NENNER = PROBEN.slice(1)

/** Ist der Bruch vollständig gekürzt? (Zähler als an+b, dann ggT von a, b und dem Nenner) */
function istGekuerzt(z: string, n: number, L: string): boolean {
  const w0 = formelWert(z, { [L]: 0 })
  const w1 = formelWert(z, { [L]: 1 })
  if (w0 === null || w1 === null) return false
  const a = Math.round(w1 - w0)
  const b = Math.round(w0)
  return ggt(ggt(a, b), n) === 1
}
/** Mit Buchstabe im Nenner: Zahl und Anzahl Buchstaben von Zähler und Nenner vergleichen */
function istGekuerztMitBuchstabe(e: Bruch, L: string): boolean {
  const [z1, z2, n1, n2] = [formelWert(e.z, { [L]: 1 }), formelWert(e.z, { [L]: 2 }), formelWert(e.n, { [L]: 1 }), formelWert(e.n, { [L]: 2 })]
  return z1 !== null && z2 !== null && n1 !== null && n2 !== null && ggt(z1, n1) === 1 && (z2 === z1 || n2 === n1)
}

/** Ein einziger Bruch mit Buchstaben («2n/3», «5/(2a)»). Er wird in zwei Feldern eingetippt. */
export const istBruchTerm = (text: string) => text.includes('/') && /[a-z]/.test(text) && teile(text) !== null

/** «richtig»: gleicher Wert und vollständig gekürzt, «ungekuerzt»: gleicher Wert, aber noch kürzbar, sonst «falsch» */
export function bruchTermStatus(eingabe: string, richtig: string): 'richtig' | 'ungekuerzt' | 'falsch' {
  const e = teile(eingabe)
  const r = teile(richtig)
  if (!e || !r) return 'falsch'
  const L = formelBuchstaben(r.z + r.n)[0] ?? 'n', mitBuchstabe = e.mitBuchstabe || r.mitBuchstabe
  if (formelBuchstaben(e.z + e.n).some((b) => b !== L)) return 'falsch'
  for (const v of mitBuchstabe ? PROBEN_NENNER : PROBEN) {
    const [ze, ne, zr, nr] = [e.z, e.n, r.z, r.n].map((t) => formelWert(t, { [L]: v }))
    if (ze === null || zr === null || !ne || !nr || Math.abs(ze / ne - zr / nr) > 1e-9) return 'falsch'
  }
  return (mitBuchstabe ? istGekuerztMitBuchstabe(e, L) : istGekuerzt(e.z, Number(e.n), L)) ? 'richtig' : 'ungekuerzt'
}

/** Steht derselbe Bruch da? Nenner genau gleich, Zähler gleich viel wert (n+2 und 2+n sind dasselbe) */
export function gleicherBruch(a: string, b: string): boolean {
  const x = teile(a), y = teile(b)
  if (!x || !y) return false
  const L = [...new Set([...formelBuchstaben(x.z + x.n), ...formelBuchstaben(y.z + y.n)])], b1 = L[0] ?? 'n'
  const gleich = (s: string, t: string) => formelBuchstaben(s).length === formelBuchstaben(t).length && PROBEN.every((v) => { const w = formelWert(s, { [b1]: v }); return w !== null && w === formelWert(t, { [b1]: v }) })
  return L.length <= 1 && gleich(x.z, y.z) && gleich(x.n, y.n)
}
