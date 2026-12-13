/* Plättchen-Streifen für die Lektionen: s feste Plättchen (grau) und bei jeder Figur eine weitere Gruppe von k Plättchen.
   Figur n hat s + k·n Plättchen. So gibt es viele verschiedene Folgen (s von 0 bis 6, k von 2 bis 7). */
export interface Streifen {
  /** feste Plättchen (Startstück) */
  s: number
  /** Plättchen pro Gruppe */
  k: number
}
export const streifenAnzahl = (p: Streifen, n: number) => p.s + p.k * n

/** Kleiner, abwechslungsreicher Zufall (mulberry32): gleicher Samen = gleiche Zahlen */
export function zufall(samen: number) {
  let a = samen >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    next,
    /** ganze Zahl von a bis b (beide eingeschlossen) */
    int: (a2: number, b: number) => a2 + Math.floor(next() * (b - a2 + 1)),
    /** ein Eintrag aus der Liste */
    wahl: <T,>(l: T[]) => l[Math.floor(next() * l.length)],
    /** die Liste gemischt */
    mischen: <T,>(l: T[]) => {
      const x = [...l]
      for (let i = x.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1))
        ;[x[i], x[j]] = [x[j], x[i]]
      }
      return x
    },
  }
}
/** Zahl aus einem Text (zum Beispiel Kind-Nummer): gleiche Eingabe = gleicher Wert */
export function hash(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
