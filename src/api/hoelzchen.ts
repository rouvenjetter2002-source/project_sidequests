/*
  Hölzchen-Figuren: Quadrate in einer Reihe (Figur n = n Quadrate, 3n+1 Hölzchen)
  und Dreiecke in einer Reihe (Figur n = n Dreiecke, 2n+1 Hölzchen).
  Jedes Hölzchen hat einen festen Platz. «fig» ist die kleinste Figur, zu der es gehört.
*/
export type HoelzchenForm = 'quadrate' | 'dreiecke'

export interface Hoelzchen {
  x1: number
  y1: number
  x2: number
  y2: number
  fig: number
}

/** Alle Hölzchen-Plätze bis und mit Figur m. Einheit: 1 = Seitenlänge */
export function hoelzchenPlaetze(form: HoelzchenForm, m: number): Hoelzchen[] {
  const l: Hoelzchen[] = []
  if (form === 'quadrate') {
    for (let k = 1; k <= m; k++) {
      if (k === 1) l.push({ x1: 0, y1: 0, x2: 0, y2: 1, fig: 1 })
      l.push({ x1: k - 1, y1: 0, x2: k, y2: 0, fig: k })
      l.push({ x1: k - 1, y1: 1, x2: k, y2: 1, fig: k })
      l.push({ x1: k, y1: 0, x2: k, y2: 1, fig: k })
    }
    return l
  }
  /* Dreiecke: Ecke i liegt bei x = i/2, gerade Ecken unten, ungerade oben */
  const ecke = (i: number) => ({ x: i / 2, y: i % 2 === 0 ? 1 : 0 })
  const kante = (a: number, b: number, fig: number) => {
    const p = ecke(a)
    const q = ecke(b)
    l.push({ x1: p.x, y1: p.y, x2: q.x, y2: q.y, fig })
  }
  kante(0, 1, 1)
  kante(1, 2, 1)
  kante(0, 2, 1)
  for (let k = 2; k <= m; k++) {
    kante(k, k + 1, k)
    kante(k - 1, k + 1, k)
  }
  return l
}

/** Anzahl Hölzchen der Figur n */
export const hoelzchenAnzahl = (form: HoelzchenForm, n: number) => (form === 'quadrate' ? 3 * n + 1 : 2 * n + 1)
/** Wie viele Hölzchen von einer Figur zur nächsten dazukommen */
export const hoelzchenZuwachs = (form: HoelzchenForm) => (form === 'quadrate' ? 3 : 2)
export const figurWort = (form: HoelzchenForm) => (form === 'quadrate' ? 'Quadrate' : 'Dreiecke')
