/* Punktfiguren zum Lernziel tv-4-4 («Dieselbe Figur auf verschiedene Arten zählen»).
   Jede Figur hat zwei Zählweisen. Jeder Punkt gehört in jeder Zählweise zu einer Gruppe (Farbe). */

export type ZaehlFigur = 'kreuz' | 'rahmen' | 'ecke'

export interface ZaehlPunkt {
  x: number
  y: number
  /** Gruppe in Zählweise 1 und in Zählweise 2 (bei einem doppelt gezählten Punkt zwei Gruppen) */
  g: [number | [number, number], number | [number, number]]
}

export interface Zaehlweise {
  term: string
  /** Satzstück zur Zählweise, passend nach «zählt» */
  satz: string
  /** Wert bei Figur n */
  wert: (n: number) => number
  /** Typische falsche Terme mit dem Grund, warum sie falsch sind */
  falsch: { term: string; wert: (n: number) => number; grund: string }[]
  hinweis2: string
  hinweis3: string
}

export interface ZaehlFamilie {
  id: ZaehlFigur
  wert: (n: number) => number
  punkte: (n: number) => ZaehlPunkt[]
  zw: [Zaehlweise, Zaehlweise]
  /** Weitere Terme, die zur ganzen Figur passen (für «Welcher Term passt nicht?») */
  gleich: string[]
  /** Falsche Terme für «Welcher Term passt nicht?» */
  nicht: { term: string; wert: (n: number) => number }[]
}

const kreuz = (n: number): ZaehlPunkt[] => {
  const p: ZaehlPunkt[] = [{ x: 0, y: 0, g: [0, 0] }]
  for (let i = 1; i <= n; i++) {
    p.push({ x: i, y: 0, g: [1, 0] }, { x: -i, y: 0, g: [2, 0] }, { x: 0, y: -i, g: [3, 1] }, { x: 0, y: i, g: [4, 1] })
  }
  return p
}

const rahmen = (n: number): ZaehlPunkt[] => {
  const m = n + 2
  const p: ZaehlPunkt[] = []
  /* Zählweise 2: oben (links beginnend), rechts, unten, links, je n+1 Punkte im Uhrzeigersinn */
  for (let x = 0; x < m; x++) for (let y = 0; y < m; y++) {
    if (x !== 0 && y !== 0 && x !== m - 1 && y !== m - 1) continue
    const ecke = (x === 0 || x === m - 1) && (y === 0 || y === m - 1)
    const g1 = ecke ? 0 : y === 0 ? 1 : x === m - 1 ? 2 : y === m - 1 ? 3 : 4
    const g2 = y === 0 && x <= m - 2 ? 0 : x === m - 1 && y <= m - 2 ? 1 : y === m - 1 && x >= 1 ? 2 : 3
    p.push({ x, y, g: [g1, g2] })
  }
  return p
}

const ecke = (n: number): ZaehlPunkt[] => {
  const p: ZaehlPunkt[] = [{ x: 0, y: 0, g: [0, [0, 1]] }]
  for (let i = 1; i <= n; i++) p.push({ x: i, y: 0, g: [1, 0] }, { x: 0, y: i, g: [2, 1] })
  return p
}

export const ZAEHL_FAMILIEN: Record<ZaehlFigur, ZaehlFamilie> = {
  kreuz: {
    id: 'kreuz', wert: (n) => 4 * n + 1, punkte: kreuz,
    zw: [
      {
        term: '4n+1', satz: 'erst die Mitte, dann die 4 Arme mit je n Punkten', wert: (n) => 4 * n + 1,
        falsch: [
          { term: '4n', wert: (n) => 4 * n, grund: 'Hier fehlt ein Punkt, der in keinem Arm liegt.' },
          { term: '5n', wert: (n) => 5 * n, grund: 'Es gibt 4 Arme, nicht 5. Die Mitte ist nur ein einzelner Punkt.' },
          { term: '4(n+1)', wert: (n) => 4 * n + 4, grund: 'Die Mitte gehört zu keinem Arm. Sie kommt nur einmal vor.' },
          { term: 'n+4', wert: (n) => n + 4, grund: 'Die Arme sind 4 Gruppen mit je n Punkten. Das sind mehr als n Punkte.' },
        ],
        hinweis2: 'Gleiche Gruppen zählt man zusammen: Anzahl der Gruppen mal Punkte pro Gruppe. Dazu kommt, was in keiner Gruppe liegt.',
        hinweis3: 'Es gibt 4 gleiche Arme mit je n Punkten.',
      },
      {
        term: '(2n+1)+2n', satz: 'erst die waagrechte Reihe, dann die Punkte darüber und darunter', wert: (n) => 4 * n + 1,
        falsch: [
          { term: '2n+1', wert: (n) => 2 * n + 1, grund: 'Das ist nur die waagrechte Reihe. Die Punkte darüber und darunter fehlen.' },
          { term: '2(2n+1)', wert: (n) => 4 * n + 2, grund: 'Die Mitte steht in beiden Reihen. Sie wird nur einmal gezählt.' },
          { term: '(2n+1)+n', wert: (n) => 3 * n + 1, grund: 'Darüber und darunter liegen zusammen mehr Punkte als n.' },
          { term: '2n+2n', wert: (n) => 4 * n, grund: 'Die Mitte der waagrechten Reihe fehlt.' },
        ],
        hinweis2: 'Zähle die Reihe zuerst ganz, mit der Mitte. Dann die Punkte, die noch fehlen.',
        hinweis3: 'Die waagrechte Reihe hat n Punkte links, n Punkte rechts und die Mitte.',
      },
    ],
    gleich: ['4n+1', '1+4n', '(2n+1)+2n', '2n+2n+1', 'n+n+n+n+1'],
    nicht: [{ term: '5n', wert: (n) => 5 * n }, { term: '4n', wert: (n) => 4 * n }, { term: '4(n+1)', wert: (n) => 4 * n + 4 }],
  },
  rahmen: {
    id: 'rahmen', wert: (n) => 4 * n + 4, punkte: rahmen,
    zw: [
      {
        term: '4n+4', satz: 'die 4 Seiten mit je n Punkten und dazu die 4 Ecken', wert: (n) => 4 * n + 4,
        falsch: [
          { term: '4n', wert: (n) => 4 * n, grund: 'Die Ecken fehlen.' },
          { term: '4n+2', wert: (n) => 4 * n + 2, grund: 'Der Rahmen hat 4 Ecken, nicht 2.' },
          { term: '4n+8', wert: (n) => 4 * n + 8, grund: 'Jede Ecke wird nur einmal gezählt.' },
          { term: 'n+4', wert: (n) => n + 4, grund: 'Der Rahmen hat 4 Seiten mit je n Punkten.' },
        ],
        hinweis2: 'Die Seiten sind 4 gleiche Gruppen. Die Ecken gehören zu keiner Seite.',
        hinweis3: 'Jede der 4 Seiten hat n Punkte. Dazu kommen die Ecken.',
      },
      {
        term: '4(n+1)', satz: '4 gleiche Stücke mit je n+1 Punkten', wert: (n) => 4 * n + 4,
        falsch: [
          { term: '4n', wert: (n) => 4 * n, grund: 'Jedes Stück hat eine Ecke dabei. Es hat also mehr als n Punkte.' },
          { term: '4(n+2)', wert: (n) => 4 * n + 8, grund: 'Jedes Stück hat nur eine Ecke, nicht zwei.' },
          { term: '3(n+1)', wert: (n) => 3 * n + 3, grund: 'Es gibt 4 Stücke, nicht 3.' },
          { term: 'n+4', wert: (n) => n + 4, grund: 'Es gibt 4 Stücke. Jedes hat mehr als 1 Punkt.' },
        ],
        hinweis2: 'Jedes Stück besteht aus einer Seite und einer Ecke. Alle Stücke sind gleich gross.',
        hinweis3: 'Ein Stück hat n Punkte auf der Seite und eine Ecke.',
      },
    ],
    gleich: ['4n+4', '4(n+1)', '4+4n', 'n+n+n+n+4', '2n+2(n+2)'],
    nicht: [{ term: '4n', wert: (n) => 4 * n }, { term: '4(n+2)', wert: (n) => 4 * n + 8 }, { term: '3(n+1)', wert: (n) => 3 * n + 3 }],
  },
  ecke: {
    id: 'ecke', wert: (n) => 2 * n + 1, punkte: ecke,
    zw: [
      {
        term: '2n+1', satz: 'die Ecke und dazu die 2 Arme mit je n Punkten', wert: (n) => 2 * n + 1,
        falsch: [
          { term: '2n', wert: (n) => 2 * n, grund: 'Die Ecke fehlt.' },
          { term: '2(n+1)', wert: (n) => 2 * n + 2, grund: 'Die Ecke gehört zu beiden Armen. Sie kommt nur einmal vor.' },
          { term: 'n+1', wert: (n) => n + 1, grund: 'Es gibt 2 Arme mit je n Punkten.' },
          { term: '3n', wert: (n) => 3 * n, grund: 'Es gibt 2 Arme, nicht 3.' },
        ],
        hinweis2: 'Die zwei Arme sind gleich lang. Die Ecke gehört zu keinem Arm.',
        hinweis3: 'Es gibt 2 Arme mit je n Punkten.',
      },
      {
        term: '2(n+1)−1', satz: '2 Reihen mit je n+1 Punkten, dann die doppelt gezählte Ecke weg', wert: (n) => 2 * n + 1,
        falsch: [
          { term: '2(n+1)', wert: (n) => 2 * n + 2, grund: 'Die Ecke ist in beiden Reihen. Sie wurde doppelt gezählt.' },
          { term: '2n', wert: (n) => 2 * n, grund: 'Jede Reihe hat n+1 Punkte, mit der Ecke.' },
          { term: '2(n+1)+1', wert: (n) => 2 * n + 3, grund: 'Die doppelt gezählte Ecke muss weg, nicht dazu.' },
          { term: '2n−1', wert: (n) => 2 * n - 1, grund: 'Jede Reihe hat n+1 Punkte, mit der Ecke.' },
        ],
        hinweis2: 'Beide Reihen enthalten die Ecke. Beim Zusammenzählen ist sie zweimal dabei.',
        hinweis3: 'Jede Reihe hat n+1 Punkte.',
      },
    ],
    gleich: ['2n+1', '1+2n', 'n+n+1', '2(n+1)−1', '(n+1)+n'],
    nicht: [{ term: '2n', wert: (n) => 2 * n }, { term: '2(n+1)', wert: (n) => 2 * n + 2 }, { term: '3n', wert: (n) => 3 * n }],
  },
}

export const ZAEHL_FARBEN = ['#4fd6e6', '#ffbd5a', '#9c9dff', '#ff8fc3', '#6ee38f']
const GRAU = '#c9d2e3'

/** Wert eines Terms mit n (nur für Tests und Kontrollen): «4(n+1)», «2n+1», «2(n+1)−1» */
export function termWert(term: string, n: number): number {
  const t = term.replace(/−/g, '-').replace(/(\d)n/g, '$1*n').replace(/(\d|\))\(/g, '$1*(').replace(/\)n/g, ')*n').replace(/n\(/g, 'n*(').replace(/n/g, `(${n})`)
  if (!/^[\d+\-*()\s]+$/.test(t)) throw new Error(`Term nicht lesbar: ${term}`)
  return Function(`return (${t})`)() as number
}

/** Grösse der Figur in Rasterfeldern */
export function zaehlMasse(f: ZaehlFigur, n: number): { x0: number; y0: number; b: number; h: number } {
  const p = ZAEHL_FAMILIEN[f].punkte(n)
  const xs = p.map((q) => q.x), ys = p.map((q) => q.y)
  const x0 = Math.min(...xs), y0 = Math.min(...ys)
  return { x0, y0, b: Math.max(...xs) - x0 + 1, h: Math.max(...ys) - y0 + 1 }
}

/** Figur als SVG-Text für Aufgaben. z = 0 oder 1: gefärbt nach dieser Zählweise; -1: alle Punkte gleichfarbig */
export function zaehlFigurSvg(f: ZaehlFigur, n: number, z: number): string {
  const { x0, y0, b, h } = zaehlMasse(f, n)
  const feld = Math.min(34, Math.floor(230 / Math.max(b, h)))
  const r = feld * 0.38
  const B = b * feld + 16, H = h * feld + 16
  const kreise = ZAEHL_FAMILIEN[f].punkte(n).map((p) => {
    const cx = 8 + (p.x - x0 + 0.5) * feld, cy = 8 + (p.y - y0 + 0.5) * feld
    const g = z < 0 ? -1 : p.g[z]
    const doppelt = Array.isArray(g)
    const farbe = z < 0 ? GRAU : ZAEHL_FARBEN[doppelt ? g[0] : (g as number)]
    const ring = doppelt ? `<circle cx="${cx}" cy="${cy}" r="${r + 3}" fill="none" stroke="${ZAEHL_FARBEN[g[1]]}" stroke-width="4"/>` : ''
    return `${ring}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${farbe}" stroke="#5a6680" stroke-width="1.5"/>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${B} ${H}" width="${B}" height="${H}">${kreise.join('')}</svg>`
}

/** Anzahl der Gruppen in einer Zählweise */
export function zaehlGruppen(f: ZaehlFigur, n: number, z: number): number[] {
  const s = new Set<number>()
  for (const p of ZAEHL_FAMILIEN[f].punkte(n)) {
    const g = p.g[z]
    s.add(Array.isArray(g) ? g[0] : g)
  }
  return [...s].sort((a, b) => a - b)
}
