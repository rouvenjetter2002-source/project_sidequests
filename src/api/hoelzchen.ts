/*
  Hölzchen-Figuren: Quadrate in einer Reihe (Figur n = n Quadrate, 3n+1 Hölzchen)
  und Dreiecke in einer Reihe (Figur n = n Dreiecke, 2n+1 Hölzchen).
  Jedes Hölzchen hat einen festen Platz. «fig» ist die kleinste Figur, zu der es gehört.
*/
export type HoelzchenForm = 'quadrate' | 'dreiecke' | 'sechsecke'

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
  if (form === 'sechsecke') {
    /* Sechsecke mit der Spitze nach oben, nebeneinander. Das erste hat 6 Hölzchen, jedes weitere 5 (die linke Seite teilt es mit dem Nachbarn). */
    const w = Math.sqrt(3) / 2
    for (let k = 1; k <= m; k++) {
      const cx = (k - 1) * 2 * w + w
      const e = [[cx, 0], [cx + w, 0.5], [cx + w, 1.5], [cx, 2], [cx - w, 1.5], [cx - w, 0.5]]
      for (let j = 0; j < 6; j++) {
        if (k > 1 && j === 4) continue
        const p = e[j]
        const q = e[(j + 1) % 6]
        l.push({ x1: p[0], y1: p[1], x2: q[0], y2: q[1], fig: k })
      }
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
export const hoelzchenAnzahl = (form: HoelzchenForm, n: number) => (form === 'quadrate' ? 3 * n + 1 : form === 'dreiecke' ? 2 * n + 1 : 5 * n + 1)
/** Wie viele Hölzchen von einer Figur zur nächsten dazukommen */
export const hoelzchenZuwachs = (form: HoelzchenForm) => (form === 'quadrate' ? 3 : form === 'dreiecke' ? 2 : 5)
export const figurWort = (form: HoelzchenForm) => (form === 'quadrate' ? 'Quadrate' : form === 'dreiecke' ? 'Dreiecke' : 'Sechsecke')
export const einNeuesWort = (form: HoelzchenForm) => (form === 'quadrate' ? 'das neue Quadrat' : form === 'dreiecke' ? 'das neue Dreieck' : 'das neue Sechseck')
/** Grösse der Figur 1 bis m in Seitenlängen (Breite, Höhe) */
export function hoelzchenMasse(form: HoelzchenForm, m: number): { b: number; h: number } {
  const pl = hoelzchenPlaetze(form, m)
  return { b: Math.max(...pl.map((p) => Math.max(p.x1, p.x2))), h: Math.max(...pl.map((p) => Math.max(p.y1, p.y2))) }
}

/* Aufbau-Animation einer Figurenfolge: Zuerst erscheint, was von der Figur davor schon da ist (AUFBAU_ALT Sekunden),
   danach fliegen die neuen Hölzchen nacheinander an ihren Platz (je AUFBAU_SCHRITT Sekunden), am Ende eine kurze Pause. */
export const AUFBAU_ALT = 0.5
export const AUFBAU_SCHRITT = 0.4
export const AUFBAU_PAUSE = 0.4
/** Wie lange der Aufbau von Figur f dauert (in Sekunden) */
export function aufbauDauer(form: HoelzchenForm, f: number): number {
  const neu = hoelzchenPlaetze(form, f).filter((h) => h.fig === f).length
  return (f > 1 ? AUFBAU_ALT : 0) + neu * AUFBAU_SCHRITT + AUFBAU_PAUSE
}
