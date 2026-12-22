/* Der gemeinsame Bildbaustein der Mitmach-Erklärungen für «Brüche» ab Level 2 und für «Terme und Variablen»:
   oben ein Bild (Streifen, Zahlenstrahl, Gruppen, Kästchenfeld oder das Bild der Aufgabe), darunter Rechenzeilen, die Schritt für Schritt wachsen.
   Was gesucht ist, steht als «?» da. Erst wenn die Karte gelöst ist, erscheint die Antwort. */
import type { Aufgabe } from './types'
import { zahlKarte, type ErkBild, type ErkKarte } from './erklaerungKarte'
import { gemischt, type BruchFeld } from './erklaerungBruch1'

export interface HeftStreifen {
  n: number
  k: number
  form?: 'streifen' | 'kreis'
  name?: string
  /** Die letzten k2 gefärbten Teile sind rosa (zweiter Summand) */
  k2?: number
  /** Die Farbe erscheint erst, wenn die Karte gelöst ist */
  offen?: boolean
  /** Danach wird jedes Teil in so viele gleiche Teile geteilt */
  fein?: number
  /** Danach werden je so viele Teile zu einem zusammengefasst */
  grob?: number
  /** Danach verschwinden so viele der gefärbten Teile */
  weg?: number
  /** Danach werden die gefärbten Teile in Gruppen dieser Grösse eingerahmt */
  gruppe?: number
}
export interface HeftStrahl {
  n: number
  /** Dieser Punkt ist von Anfang an da */
  punkt?: number
  /** Danach hüpft es von … bis … */
  bogen?: [number, number]
  /** Einen Strich antippen */
  tippen?: boolean
}
export interface HeftZeile { t: string; d?: string }
export interface HeftBild {
  svg?: string
  alt?: string
  streifen?: HeftStreifen[]
  /** Grüne Linie in der Mitte der Streifen */
  haelfte?: boolean
  strahl?: HeftStrahl
  menge?: { art: 'apfel' | 'kugel' | 'stern'; n: number; gruppen: number; schon?: boolean }
  /** Kästchenfeld: z1 von n1 Spalten blau, z2 von n2 Zeilen rosa */
  gitter?: { n1: number; z1: number; n2: number; z2: number; /** Danach leuchten nur die doppelt gefärbten Kästchen */ doppelt?: boolean }
  zeilen?: HeftZeile[]
}

/* ---------- Kleine Helfer ---------- */
export const F = (z: number | string, n: number | string) => `{${z}|${n}}`
export const ggt = (a: number, b: number): number => (b ? ggt(b, a % b) : a)
export const kgv = (...l: number[]) => l.reduce((a, b) => (a / ggt(a, b)) * b, 1)
export const heft = (h: HeftBild): ErkBild => ({ art: 'heft', h })
export const zeile = (t: string, d?: string): HeftZeile => ({ t, ...(d ? { d } : {}) })
/** Alle Brüche in einem Text: «{3|4} + {1|8}» */
export const brueche = (t: string): [number, number][] => [...t.matchAll(/\{(\d+)\|(\d+)\}/g)].map((m) => [Number(m[1]), Number(m[2])])
export const ZEHNER = ['', 'Ganze', 'Halbe', 'Drittel', 'Viertel', 'Fünftel', 'Sechstel', 'Siebtel', 'Achtel', 'Neuntel', 'Zehntel', 'Elftel', 'Zwölftel', 'Dreizehntel', 'Vierzehntel', 'Fünfzehntel', 'Sechzehntel']
export const teilName = (n: number) => ZEHNER[n] ?? (n === 100 ? 'Hundertstel' : `${n}stel`)
/** Das Bild der Aufgabe selbst */
export const aufgabenSvg = (a: Aufgabe): HeftBild => (a.bild?.svg ? { svg: a.bild.svg, alt: a.bild.alt } : {})
const leer = (h: HeftBild) => !h.svg && !h.streifen && !h.strahl && !h.menge && !h.gitter && !h.zeilen?.length

/* ---------- Karten ---------- */
export const zahl = (titel: string, auftrag: string, label: string, r: number, tipp: string, weg: string, h: HeftBild | null = null, x: Partial<ErkKarte> = {}): ErkKarte =>
  ({ ...zahlKarte(titel, auftrag, label, r, tipp, weg, h && !leer(h) ? heft(h) : null), ...x })
export const wahl = (titel: string, auftrag: string, antworten: string[], richtig: string, tipp: string, weg: string, h: HeftBild | null = null, x: Partial<ErkKarte> = {}): ErkKarte =>
  ({ titel, auftrag, bild: h && !leer(h) ? heft(h) : null, label: '', art: 'wahl', wahl: gemischt([...new Set(antworten)], auftrag + richtig), richtig, tipp, loesung: weg, lob: weg, ...x })
/** Einen Bruch schreiben. feld: Eine Zahl kann schon dastehen */
export function bruch(titel: string, auftrag: string, z: number, n: number, tipp: string, weg: string, h: HeftBild | null = null, feld: BruchFeld = { z: 'ein', n: 'ein' }, x: Partial<ErkKarte> = {}): ErkKarte {
  return {
    titel, auftrag, bild: h && !leer(h) ? heft(h) : null, label: '', art: 'bruch', bruchFeld: feld, richtig: `${z}|${n}`, tipp,
    tippZu: (e) => {
      const [a, b] = e.split('|').map(Number)
      if (z !== n && a === n && b === z) return 'Zähler und Nenner sind vertauscht.'
      if (a * n === b * z && b > n) return 'Der Wert stimmt, aber du kannst noch kürzen.'
      if (a * n === b * z && b < n) return 'Der Wert stimmt, aber gesucht ist hier ein anderer Nenner. Rechne noch ohne zu kürzen.'
      return tipp
    },
    loesung: weg, lob: weg, ...x,
  }
}

/** Antworten einer Bruch-Ordnen-Aufgabe zum Antippen: die richtige Reihe und drei falsche */
function reihen(a: Aufgabe): string[] {
  const o = a.ordnen!
  const r = o.reihenfolge.map((i) => o.karten[i])
  const text = (l: typeof r) => l.map((x) => F(x.z, x.n)).join(' < ')
  const tausch = (i: number, j: number) => { const l = [...r]; [l[i], l[j]] = [l[j], l[i]]; return text(l) }
  return [text(r), text([...r].reverse()), tausch(0, 1), tausch(r.length - 2, r.length - 1)]
}
export const ordnenRichtig = (a: Aufgabe) => reihen(a)[0]

/** Die Frage der Aufgabe als Karte, so wie sie auf der Aufgabenseite steht (Ende des Wegs und «Jetzt du») */
export function frage(a: Aufgabe, tipp: string, h: HeftBild | null = aufgabenSvg(a), neu = false): ErkKarte {
  const weg = a.antworten[a.richtig].feedback ?? `Richtig ist ${a.antworten[a.richtig].text}.`
  const x: Partial<ErkKarte> = neu ? { neu: true } : {}
  const titel = neu ? 'Neue Zahlen' : 'Deine Aufgabe'
  if (a.eingabe) {
    const { zaehler: z, nenner: n, vorgabe } = a.eingabe
    return bruch(titel, a.frage, z, n, tipp, weg, h, { z: vorgabe === 'zaehler' ? z : 'ein', n: vorgabe === 'nenner' ? n : 'ein' }, x)
  }
  if (a.eingabe2) {
    const { a: p, b: q, nenner: n, zaehlerA, zaehlerB } = a.eingabe2
    const zwei = (s: number, t: number, m: number) => `${F(s, m)} und ${F(t, m)}`
    const r = zwei(zaehlerA, zaehlerB, n)
    return wahl(titel, `Mache ${F(p.z, p.n)} und ${F(q.z, q.n)} gleichnennerig. Welche Brüche sind es?`, [r, zwei(p.z, q.z, n), zwei(zaehlerB, zaehlerA, n), zwei(p.z + n - p.n, q.z + n - q.n, n)], r, tipp, weg, h, x)
  }
  if (a.strahl) return { titel, auftrag: a.frage, bild: heft({ ...h, strahl: { n: a.strahl.n, tippen: true, bogen: [0, a.strahl.z] } }), label: '', art: 'mehr', richtig: String(a.strahl.z), tipp, tippZu: (e) => (e === String(a.strahl!.n) ? 'Das ist die 1, das Ende. Starte bei der 0.' : e === '0' ? 'Das ist die 0, der Start.' : tipp), loesung: weg, lob: weg, ...x }
  if (a.ordnen) { const l = reihen(a); return wahl(titel, 'Welche Reihe ist richtig geordnet, vom kleinsten zum grössten Bruch?', l, l[0], tipp, weg, h, x) }
  if (a.zahl && !a.zahl.term) return zahl(titel, a.frage, a.zahl.etikett ?? 'Antwort:', a.zahl.wert, tipp, weg, h, x)
  if (a.zahl?.term) return { ...zahl(titel, a.frage, a.zahl.etikett ?? 'Antwort:', 0, tipp, weg, h, x), art: 'term', richtig: a.zahl.term.richtig }
  return wahl(titel, a.frage, a.antworten.map((y) => y.text), a.antworten[a.richtig].text, tipp, weg, h, x)
}
/** «Jetzt du»: eine neue Aufgabe derselben Art. Der Tipp ist der erste Hinweis, er verrät nie die Lösung */
export const heftJetztDu = (a: Aufgabe): ErkKarte => frage(a, a.hinweise?.[0] ?? 'Gehe wie in den Schritten vorher vor.', aufgabenSvg(a), true)
