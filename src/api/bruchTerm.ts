/* Brüche mit Buchstaben (Lernziel tv-7-4): Eingabe mit Zähler und Nenner prüfen.
   Ein Bruch wird als Text «Zähler/Nenner» gespeichert, zum Beispiel «5n/6» oder «(n+2)/3». Der Zähler darf Buchstabe, Zahlen, Plus, Minus und Klammern enthalten, der Nenner ist eine ganze Zahl. */
import { formelBuchstaben, formelWert } from './formelUmstellen'

/** Zeichen im Zähler-Feld (der Rest wird beim Tippen entfernt) */
export function bereinigeZaehlerFeld(eingabe: string): string {
  return eingabe.replace(/[^0-9a-zA-Z+\-−–()]/g, '').slice(0, 10)
}

function teile(bruch: string): { z: string; n: number } | null {
  const i = bruch.lastIndexOf('/')
  if (i < 0) return null
  const z = bruch.slice(0, i).replace(/\s+/g, '')
  const nText = bruch.slice(i + 1).replace(/\s+/g, '')
  if (z === '' || !/^\d{1,3}$/.test(nText) || /[/:]/.test(z)) return null
  const n = Number(nText)
  return n > 0 ? { z, n } : null
}
const ggt = (a: number, b: number): number => (b === 0 ? Math.abs(a) : ggt(b, a % b))
const PROBEN = [0, 1, 2, 3, 5, 7]

/** Ist der Bruch vollständig gekürzt? (Zähler als an+b, dann ggT von a, b und dem Nenner) */
function istGekuerzt(z: string, n: number, L: string): boolean {
  const w0 = formelWert(z, { [L]: 0 })
  const w1 = formelWert(z, { [L]: 1 })
  if (w0 === null || w1 === null) return false
  const a = Math.round(w1 - w0)
  const b = Math.round(w0)
  return ggt(ggt(a, b), n) === 1
}

/** «richtig»: gleicher Wert und vollständig gekürzt, «ungekuerzt»: gleicher Wert, aber noch kürzbar, sonst «falsch» */
export function bruchTermStatus(eingabe: string, richtig: string): 'richtig' | 'ungekuerzt' | 'falsch' {
  const e = teile(eingabe)
  const r = teile(richtig)
  if (!e || !r) return 'falsch'
  const L = formelBuchstaben(r.z)[0] ?? 'n'
  if (formelBuchstaben(e.z).some((b) => b !== L)) return 'falsch'
  for (const v of PROBEN) {
    const ze = formelWert(e.z, { [L]: v })
    const zr = formelWert(r.z, { [L]: v })
    if (ze === null || zr === null || Math.abs(ze / e.n - zr / r.n) > 1e-9) return 'falsch'
  }
  return istGekuerzt(e.z, e.n, L) ? 'richtig' : 'ungekuerzt'
}

/** Steht derselbe Bruch da? Nenner genau gleich, Zähler gleich viel wert (n+2 und 2+n sind dasselbe) */
export function gleicherBruch(a: string, b: string): boolean {
  const x = teile(a), y = teile(b)
  if (!x || !y || x.n !== y.n) return false
  const L = [...new Set([...formelBuchstaben(x.z), ...formelBuchstaben(y.z)])]
  return L.length <= 1 && formelBuchstaben(x.z).length === formelBuchstaben(y.z).length && PROBEN.every((v) => { const w = formelWert(x.z, { [L[0] ?? 'n']: v }); return w !== null && w === formelWert(y.z, { [L[0] ?? 'n']: v }) })
}
