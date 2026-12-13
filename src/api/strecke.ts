/* Bausteine für Lernziel tv-4-3: Längen auf einer Strecke mit Buchstaben.
   Alle Aufgaben entstehen aus diesen Funktionen. Die Tests rechnen jede Aufgabe aus den Stücken neu nach. */
import { lin, partner } from './gleichwertig'

export const BUCHST = ['a', 'x', 'n', 'b'] as const
export const LETTER = (i: number) => BUCHST[((i % 4) + 4) % 4]
/** Der Term an+b mit einem anderen Buchstaben: linL(3, 4, 'a') = «3a+4» */
export const linL = (a: number, b: number, L: string) => lin(a, b).replace(/n/g, L)

/** Ein Stück der Strecke: entweder ein Stück mit dem Buchstaben (l = true) oder eine Zahl */
export interface Stueck { l: boolean; k: number }
export const SL: Stueck = { l: true, k: 1 }
export const SZ = (k: number): Stueck => ({ l: false, k })
/** Zerlegt eine Strecke in «a Buchstaben-Stücke und b Zahl» */
export function streckeAB(st: Stueck[]): { a: number; b: number } {
  return { a: st.filter((s) => s.l).length, b: st.filter((s) => !s.l).reduce((x, s) => x + s.k, 0) }
}
export const streckeTerm = (st: Stueck[], L: string) => { const { a, b } = streckeAB(st); return linL(a, b, L) }
/** Die Stücke als Aufzählung für den Alternativtext: «a, 3, a» */
export const stueckeText = (st: Stueck[], L: string) => st.map((s) => (s.l ? L : String(s.k))).join(', ')
/** Liest den Alternativtext zurück (für die Tests): «Strecke aus den Stücken a, 3, a» */
export function leseStuecke(alt: string, L: string): Stueck[] {
  const m = /Stücken (.+?)(\.|$)/.exec(alt)
  if (!m) return []
  return m[1].split(', ').map((t) => (t === L ? SL : SZ(Number(t))))
}

/** Wählt gleichmässig n Einträge aus einer Liste */
export const waehle = <T,>(liste: T[], n: number): T[] => Array.from({ length: Math.min(n, liste.length) }, (_, k) => liste[Math.floor((k * liste.length) / Math.min(n, liste.length))])

/* ───── Streckenmuster für leicht und mittel (mit Bild) ───── */
const MUSTER = ['LcL', 'LLc', 'cLL', 'LcLd', 'cLdL', 'LLcL']
/** Leicht: zwei Stücke (ein Buchstabe, eine Zahl) */
export function streckeLeicht(i: number): { st: Stueck[]; L: string } {
  const c = 2 + (i % 8)
  const umgekehrt = Math.floor(i / 8) % 2 === 1
  return { st: umgekehrt ? [SZ(c), SL] : [SL, SZ(c)], L: LETTER(i) }
}
/** Mittel: drei oder vier Stücke */
export function streckeMittel(i: number): { st: Stueck[]; L: string } {
  const m = MUSTER[i % MUSTER.length]
  const c = 2 + ((i * 3 + 1) % 8)
  let d = 1 + ((i * 5) % 6)
  if (d === c) d += 1
  const st = [...m].map((z) => (z === 'L' ? SL : SZ(z === 'c' ? c : d)))
  return { st, L: LETTER(i + 1) }
}

/** Das Streckenbild: farbige Kästchen (Stücke mit Buchstaben blau, Zahlen orange), darunter eine Klammer mit Beschriftung */
export function streckeSvg(teile: { text: string; art: 'l' | 'z' | 'frage' }[], klammer: string): string {
  const breite = (t: { text: string; art: string }) => (t.art === 'z' ? 44 + 4 * Number(t.text || 0) : 72)
  const fuell = (a: string) => (a === 'l' ? '#4fd6e6' : a === 'z' ? '#ffbd5a' : '#e8ecf5')
  let x = 8
  const karten = teile.map((t) => {
    const w = breite(t)
    const k = `<rect x="${x}" y="8" width="${w}" height="52" rx="10" fill="${fuell(t.art)}" stroke="#5a6680" stroke-width="2"${t.art === 'frage' ? ' stroke-dasharray="6 4"' : ''}/><text x="${x + w / 2}" y="43" font-size="26" font-weight="800" text-anchor="middle" fill="#1f2a44" font-family="sans-serif">${t.text}</text>`
    x += w
    return k
  })
  const breiteGanz = x - 8
  const mitte = 8 + breiteGanz / 2
  const klammerSvg = `<path d="M8 70 L8 78 L${8 + breiteGanz} 78 L${8 + breiteGanz} 70" fill="none" stroke="#5a6680" stroke-width="2.5" stroke-linecap="round"/><text x="${mitte}" y="102" font-size="24" font-weight="800" text-anchor="middle" fill="#1f2a44" font-family="sans-serif">${klammer}</text>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x + 8} 112" width="${x + 8}" height="112">${karten.join('')}${klammerSvg}</svg>`
}
export const streckeBild = (st: Stueck[], L: string, klammer = '?'): { svg: string; alt: string } => ({
  svg: streckeSvg(st.map((s) => ({ text: s.l ? L : String(s.k), art: s.l ? 'l' as const : 'z' as const })), klammer),
  alt: `Strecke aus den Stücken ${stueckeText(st, L)}.`,
})

/* ───── Texte für schwer (ohne Bild) ───── */
export interface Band { text: string; a: number; b: number; L: string }
const GEGENSTAND = ['Ein Band', 'Ein Seil', 'Eine Schiene', 'Eine Kette']
/** Schwer: eine Strecke in Worten beschrieben */
export function bandText(i: number): Band {
  const L = LETTER(i + 2)
  const m = 2 + (i % 4)
  const c = 1 + ((i * 2 + (i % 3)) % 9)
  const g = GEGENSTAND[i % 4]
  const art = i % 3
  const stueck = (k: number) => (k === 1 ? 'einem Stück' : `${k} Stücken`)
  if (art === 0) return { text: `${g} besteht aus ${m} Stücken zu je ${L} cm und einem Stück von ${c} cm.`, a: m, b: c, L }
  if (art === 1) {
    const c2 = 1 + ((i * 5) % 6)
    return { text: `${g} besteht aus einem Stück von ${c} cm, dann ${m} Stücken zu je ${L} cm und einem Stück von ${c2} cm.`, a: m, b: c + c2, L }
  }
  const m2 = 1 + (i % 3)
  return { text: `${g} besteht aus ${stueck(m)} zu je ${L} cm, einem Stück von ${c} cm und ${m2 === 1 ? 'einem weiteren Stück' : `${m2} weiteren Stücken`} zu je ${L} cm.`, a: m + m2, b: c, L }
}

/* ───── Typische Fehler beim Aufschreiben ───── */
export type Art = 'alles' | 'vergessen' | 'vertauscht' | 'zeichen' | 'minus' | 'zaehl'
export const ART_FEEDBACK: Record<Art, string> = {
  alles: 'Die Zahl ohne Buchstaben gehört nicht zu den Stücken mit Buchstaben.',
  vergessen: 'Die Zahl ohne Buchstaben fehlt.',
  vertauscht: 'Anzahl der Stücke und Zahl sind vertauscht.',
  zeichen: 'Zwischen den Teilen fehlt das Plus.',
  minus: 'Die Stücke werden aneinandergelegt. Das gibt ein Plus.',
  zaehl: 'Es fehlt ein Stück mit Buchstaben.',
}
export const ART_BESCHREIBUNG: Record<Art, string> = {
  alles: 'Die Zahl ohne Buchstaben wurde zu den Buchstaben-Stücken dazugezählt.',
  vergessen: 'Die Zahl ohne Buchstaben fehlt.',
  vertauscht: 'Anzahl der Stücke und Zahl sind vertauscht.',
  zeichen: 'Das Pluszeichen fehlt.',
  minus: 'Es steht ein Minus statt eines Plus.',
  zaehl: 'Ein Stück mit Buchstaben wurde nicht mitgezählt.',
}
export const RICHTIG_BESCHREIBUNG = 'Das Ergebnis stimmt.'
const KOEF = (k: number) => (k === 1 ? '' : String(k))
/** Falsche Terme zu an+b. Jeder hat eine andere Art von Fehler und ist nie gleichwertig zum richtigen Term. */
export function fehlerTerme(a: number, b: number, L: string): { art: Art; term: string }[] {
  const l: { art: Art; term: string }[] = [
    { art: 'alles', term: `${KOEF(a + b)}${L}` },
    { art: 'zeichen', term: `${KOEF(a)}${L}${b}` },
    { art: 'vergessen', term: `${KOEF(a)}${L}` },
    { art: 'vertauscht', term: `${KOEF(b)}${L}+${a}` },
    { art: 'minus', term: linL(a, -b, L) },
    { art: 'zaehl', term: a >= 2 ? linL(a - 1, b, L) : String(b) },
  ]
  const richtig = linL(a, b, L)
  const art = new Set<string>()
  return l.filter((f) => f.term !== richtig && !(f.art === 'vertauscht' && a === b) && !art.has(f.term) && art.add(f.term))
}

/* ───── Vorlage 2: das fehlende Stück ───── */
export interface Fehlt { total: string; bekannt: string; rest: string; ra: number; rb: number; L: string; a: number; b: number }
/** Leicht: ganze Strecke L+c, ein Stück bekannt (die Zahl oder der Buchstabe) */
export function fehltLeicht(i: number): { L: string; c: number; bekanntIstZahl: boolean } {
  return { L: LETTER(i), c: 2 + (i % 8), bekanntIstZahl: Math.floor(i / 8) % 2 === 0 }
}
/** Mittel: ganze Strecke aL+b, ein Stück a1 L bekannt. Rest = (a−a1)L+b */
export function fehltMittel(i: number): Fehlt {
  const L = LETTER(i + 1)
  const a = 2 + (i % 4)
  const a1 = 1 + ((i * 3) % (a - 1))
  const b = 2 + ((i * 5) % 8)
  return { total: linL(a, b, L), bekannt: linL(a1, 0, L), rest: linL(a - a1, b, L), ra: a - a1, rb: b, L, a, b }
}
/** Schwer: ganze Strecke aL+b, zwei Stücke a1 L und b1 bekannt. Rest = (a−a1)L+(b−b1) */
export function fehltSchwer(i: number): Fehlt & { b1: number; a1: number } {
  const L = LETTER(i + 2)
  const a = 3 + (i % 3)
  const a1 = 1 + ((i * 2) % (a - 1))
  const b1 = 1 + ((i * 3) % 4)
  const b = b1 + 1 + ((i * 7) % 5)
  return { total: linL(a, b, L), bekannt: `${linL(a1, 0, L)} und ${b1}`, rest: linL(a - a1, b - b1, L), ra: a - a1, rb: b - b1, L, a, b, a1, b1 }
}

/* ───── Vorlage 3: Zahl einsetzen ───── */
export const OBJEKT: { name: string; einheit: string }[] = [
  { name: 'Das Band', einheit: 'cm' }, { name: 'Der Zaun', einheit: 'm' }, { name: 'Das Seil', einheit: 'm' }, { name: 'Die Schiene', einheit: 'cm' },
]
/** Zwei Terme, die bei genau einem Wert gleich sind (Buchstabe L) */
export function paarGleichLang(i: number): { l: string; r: string; t: number; L: string; a: number; b: number; c: number; d: number } | null {
  const L = LETTER(i + 3)
  const BS: [number, number][] = [[3, 1], [2, 4], [4, 2], [2, 6], [3, 5], [4, 1], [2, 8], [3, 2], [5, 1], [2, 3]]
  const [a, b] = BS[i % BS.length]
  const t = 2 + ((i * 3) % 7)
  const p = partner(a, b, t)
  if (!p) return null
  const [c, d] = p
  return { l: linL(a, b, L), r: linL(c, d, L), t, L, a, b, c, d }
}

/* ───── Vorlage 4: Umfang ───── */
export interface Umfang { form: 'Rechteck' | 'Dreieck'; L: string; c: number; richtig: string; text: string }
export function umfang(i: number): Umfang {
  const L = LETTER(i)
  const c = 2 + ((i * 3) % 8)
  if (i % 2 === 0) return { form: 'Rechteck', L, c, richtig: linL(2, 2 * c, L), text: `Ein Rechteck hat die Seiten ${L} und ${c} (in cm). Wie lang ist sein Umfang?` }
  return { form: 'Dreieck', L, c, richtig: linL(2, c, L), text: `Ein Dreieck hat zwei gleich lange Seiten von ${L} cm. Die dritte Seite ist ${c} cm lang. Wie lang ist sein Umfang?` }
}
