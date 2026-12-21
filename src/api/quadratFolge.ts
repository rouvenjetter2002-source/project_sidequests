/* Die Figuren zu den Aufgaben der Lektion «Quadratische Muster»: Wer von einer Folge liest, sieht sie auch.
   Die Zahlen stehen in der Kennung der Aufgabe (siehe vorlagenQuadrat6.ts). Ein Bild verrät nie die gesuchte Figur. */
import type { Aufgabe, PlaettchenFigurBild, PlaettchenReihen } from './types'

/** Stufe («1», «1z», «3» …) und Zahlen aus der Kennung; «--2» steht für −2 */
export function quadratZahlen(a: Aufgabe): { stufe: string; rest: string; zahlen: number[] } {
  const v = a.vorlage ?? ''
  const rest = a.id.slice(v.length + 1)
  const stufe = rest.split('-')[0]
  const roh = a.id.slice(`${v}-${stufe}`.length).split('-').slice(1)
  const zahlen: number[] = []
  for (let i = 0; i < roh.length; i++) {
    if (roh[i] === '') zahlen.push(-Number(roh[++i]))
    else if (/^\d+$/.test(roh[i])) zahlen.push(Number(roh[i]))
  }
  return { stufe, rest, zahlen }
}

const fig = (n: number) => `Figur ${n}`
/** Figur n einer Folge kn²+c (dazu z Zusatzreihen) */
const poly = (n: number, k: number, c: number, z = 0, name = fig(n)): PlaettchenFigurBild => ({ name, seite: n, quadrate: k, einzeln: c, zusatz: z })
const linear = (n: number, d: number, c = 0): PlaettchenFigurBild => ({ name: fig(n), gruppen: n, je: d, einzeln: c })
const eine = (figuren: PlaettchenFigurBild[]): PlaettchenReihen => ({ reihen: [{ figuren }] })

export function folgeZurAufgabe(a: Aufgabe): PlaettchenReihen | undefined {
  const { stufe, rest, zahlen: [x0, x1, x2, x3] } = quadratZahlen(a)
  switch (a.vorlage) {
    case 'quadrat-wachstum':
      if (stufe === '1') return eine([x0, x0 + 1, x0 + 2].map((n) => poly(n, 1, 0)))
      if (stufe === '3') return eine([1, 2, 3, 4].map((i) => poly(i + 1, x1, x2, 0, fig(i))))
      return undefined /* mittel: Die Zahlenreihen sind die Antworten und stehen schon da */
    case 'quadrat-zuwachs':
      if (stufe === '1') return eine([poly(x0, 1, 0, 0, 'Kleines Quadrat'), poly(x0 + 1, 1, 0, 0, 'Grösseres Quadrat')])
      /* Die Figuren, nach denen gefragt wird, stehen nicht im Bild */
      if (stufe === '2') return eine([1, 2, 3].filter((n) => n < x3).map((n) => poly(n, x1, x2)))
      return eine([...[0, 1, 2].map((i) => ({ name: `Zuwachs ${i + 1}`, zahl: x1 + i * x2 })), { name: `Zuwachs ${x3}`, zahl: null }])
    case 'quadrat-term': {
      if (stufe === '1') return eine([1, 2, 3].map((n) => poly(n, x0, x1)))
      if (stufe === '1z') return eine([1, 2, 3].filter((n) => n < x3).map((n) => poly(n, x1, x2)))
      if (stufe === '3z') return eine([x2 < 0 ? 2 : 1, x2 < 0 ? 3 : 2, x2 < 0 ? 4 : 3].map((n) => poly(n, x1, x2)))
      return eine((stufe === '2' ? [1, 2, 3, 4] : [3, 4, 5]).map((n) => poly(n, x1, x2)))
    }
    case 'quadrat-vergleich': {
      const gleich = rest.startsWith('3-gleich-')
      const d = stufe === '1' ? x0 : stufe === '2' ? (rest.startsWith('2-b-') ? x1 : x1) : gleich ? x0 : x1
      const c = stufe === '3' && !gleich ? x2 : 0
      if (stufe === '1' && rest.endsWith('zuwachs')) return { reihen: [{ titel: 'Folge A', figuren: [1, 2, 3, 4].map((n) => linear(n, d)) }] }
      /* Schwer: nur Figur 1 und 2, sonst sieht man die Lösung */
      const nummern = stufe === '3' ? [1, 2] : [1, 2, 3]
      return { reihen: [{ titel: 'Folge A', figuren: nummern.map((n) => linear(n, d, c)) }, { titel: 'Folge B', figuren: nummern.map((n) => poly(n, 1, 0)) }] }
    }
    case 'quadrat-zusatz': {
      if (stufe === '1') return eine([poly(x0, 1, 0, x1, 'Die Figur')])
      if (stufe === '2') return eine((rest.endsWith('fern') ? [5, 6, 7] : rest.endsWith('folge') ? [1, 2, 3, 4] : [1, 2, 3]).map((n) => poly(n, 1, 0, x0)))
      return eine([1, 2, 3].map((n) => poly(n, 1, 0, x1)))
    }
    default:
      return undefined
  }
}

/** Hängt die Folge an die Aufgabe; sie ersetzt das bisherige Bild */
export function mitFolge(a: Aufgabe): Aufgabe {
  const f = folgeZurAufgabe(a)
  /* Wie bei den Hölzchen: Die gesuchte Figur steht als «?» am Schluss der Reihe */
  const gesucht = /Wie viele Plättchen hat (?:Figur) (\d+)\?/.exec(a.frage)
  if (f && gesucht && f.reihen.length === 1) f.reihen[0].figuren.push({ name: `Figur ${gesucht[1]}`, zahl: null })
  const rueck = /Welche Figur hat (\d+) Plättchen\?/.exec(a.frage)
  if (f && rueck) f.reihen[0].figuren.push({ name: 'Plättchen', zahl: Number(rueck[1]), gesucht: true })
  return f ? { ...a, bild: null, plaettchenFolge: f } : a
}
