/*
  Hölzchen-Figuren: Quadrate in einer Reihe (Figur n = n Quadrate, 3n+1 Hölzchen)
  und Dreiecke in einer Reihe (Figur n = n Dreiecke, 2n+1 Hölzchen).
  Jedes Hölzchen hat einen festen Platz. «fig» ist die kleinste Figur, zu der es gehört.
*/
export type HoelzchenForm = 'quadrate' | 'dreiecke' | 'sechsecke' | 'treppe' | 'zickzack' | 'rechtecke' | 'winkel' | 'gitter'
/** Formen, die immer schneller wachsen (der Zuwachs wird jedes Mal grösser) */
export const SCHNELLE_FORMEN: HoelzchenForm[] = ['winkel', 'gitter']
export const waechstSchneller = (form: HoelzchenForm) => form === 'winkel' || form === 'gitter'

/** Die Formen für «leicht» (Zuwachs +2 oder +3). So gibt es genug verschiedene Folgen, damit keine Folge in einer Runde zweimal vorkommt. */
export const LEICHTE_FORMEN: HoelzchenForm[] = ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke']
/** Formen mit «Zuwachs mal n, plus 1» (ein graues Anfangs-Hölzchen): für die Fragen zu Rechnung und Term */
export const TERM_FORMEN: HoelzchenForm[] = ['quadrate', 'dreiecke']
/** Formen für die Fragen zum Weiterführen. Jede hat andere Zahlen (2, 4, 6 / 4, 6, 8 / 3, 6, 9), auch anders als bei den Term-Formen (4, 7, 10 / 3, 5, 7). */
export const WEITER_FORMEN: HoelzchenForm[] = ['treppe', 'zickzack', 'rechtecke']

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
  if (form === 'winkel') {
    /* Ineinander liegende Winkel: der k-te Winkel hat k Hölzchen waagrecht und k senkrecht (2k Hölzchen) */
    for (let k = 1; k <= m; k++) {
      for (let i = 1; i <= k; i++) {
        l.push({ x1: i - 1, y1: k, x2: i, y2: k, fig: k })
        l.push({ x1: k, y1: i - 1, x2: k, y2: i, fig: k })
      }
    }
    return l
  }
  if (form === 'gitter') {
    /* Quadratgitter: Figur k ist k mal k Quadrate gross (2k(k+1) Hölzchen). Neu sind die Hölzchen am rechten und unteren Rand. */
    for (let a = 0; a <= m; a++) {
      for (let b = 0; b < m; b++) {
        l.push({ x1: b, y1: a, x2: b + 1, y2: a, fig: Math.max(a, b + 1) })
        l.push({ x1: a, y1: b, x2: a, y2: b + 1, fig: Math.max(a, b + 1) })
      }
    }
    return l
  }
  if (form === 'rechtecke') {
    /* Hohe Rechtecke ohne linke Wand: jede Figur hängt 3 Hölzchen an (oben, unten, rechts) */
    for (let k = 1; k <= m; k++) {
      l.push({ x1: k - 1, y1: 0, x2: k, y2: 0, fig: k })
      l.push({ x1: k - 1, y1: 2, x2: k, y2: 2, fig: k })
      l.push({ x1: k, y1: 0, x2: k, y2: 2, fig: k })
    }
    return l
  }
  if (form === 'treppe') {
    /* Jede Stufe sind zwei Hölzchen: eines nach unten, eines nach rechts */
    for (let k = 1; k <= m; k++) {
      l.push({ x1: k - 1, y1: k - 1, x2: k - 1, y2: k, fig: k })
      l.push({ x1: k - 1, y1: k, x2: k, y2: k, fig: k })
    }
    return l
  }
  if (form === 'zickzack') {
    /* Ein Zickzack-Band: Figur 1 hat 4 Hölzchen, jede weitere Figur hängt zwei an */
    const punkt = (i: number) => ({ x: i / 2, y: i % 2 === 0 ? 1 : 0 })
    for (let i = 0; i <= 2 * m + 1; i++) {
      const p = punkt(i)
      const q = punkt(i + 1)
      l.push({ x1: p.x, y1: p.y, x2: q.x, y2: q.y, fig: Math.max(1, Math.floor(i / 2)) })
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
/** Hölzchen von Figur 0: das Anfangs-Hölzchen (graues Hölzchen) oder mehr */
export const hoelzchenStart = (form: HoelzchenForm) => (form === 'treppe' || form === 'rechtecke' ? 0 : form === 'zickzack' ? 2 : 1)
export const hoelzchenAnzahl = (form: HoelzchenForm, n: number) =>
  form === 'winkel' ? n * (n + 1) : form === 'gitter' ? 2 * n * (n + 1) : hoelzchenZuwachs(form) * n + hoelzchenStart(form)
/** Wie viele Hölzchen von einer Figur zur nächsten dazukommen */
export const hoelzchenZuwachs = (form: HoelzchenForm) => (form === 'quadrate' || form === 'rechtecke' ? 3 : form === 'sechsecke' ? 5 : 2)
export const figurWort = (form: HoelzchenForm) => ({ quadrate: 'Quadrate', dreiecke: 'Dreiecke', sechsecke: 'Sechsecke', treppe: 'Stufen', zickzack: 'Zacken', rechtecke: 'Rechtecke', winkel: 'Winkel', gitter: 'Gitter' })[form]
export const einNeuesWort = (form: HoelzchenForm) => ({ quadrate: 'das neue Quadrat', dreiecke: 'das neue Dreieck', sechsecke: 'das neue Sechseck', treppe: 'die neue Stufe', zickzack: 'den neuen Zacken', rechtecke: 'das neue Rechteck', winkel: 'den neuen Winkel', gitter: 'die neue Reihe' })[form]
/** Grösse der Figur 1 bis m in Seitenlängen (Breite, Höhe) */
export function hoelzchenMasse(form: HoelzchenForm, m: number): { b: number; h: number } {
  const pl = hoelzchenPlaetze(form, m)
  return { b: Math.max(...pl.map((p) => Math.max(p.x1, p.x2))), h: Math.max(...pl.map((p) => Math.max(p.y1, p.y2))) }
}
