/*
  Spielregeln zu «Winkel und Konstruktionen»: Start, Lösung, Text und Prüfung der zehn Handlungen
  (drehen, messen, antippen, sortieren, ordnen, rechnen, Punkt setzen, Plättchen legen, Stäbe wählen).
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in WinkelSpiel.vue, die Aufgaben stehen in winkelStufe1.ts bis winkelStufe7.ts.
*/
import type { SpielMarke, SpielPruefung } from './grundStufe1'
import type { P, WFigur, WFarbe } from './winkelFigur'

export interface WFeld { name: string; wert: number; /** Einheit hinter dem Feld, sonst ° */ einheit?: string; fehler?: { wert: number; text: string }[]; tipp: string }
/** Bedingungen für einen Punkt auf dem Gitter */
export type WBedingung =
  | { art: 'gleichweit'; punkte: P[] }
  /** Rechter Winkel bei «bei» («C» = beim Punkt des Kindes) */
  | { art: 'recht'; bei: 'A' | 'B' | 'C' }
  | { art: 'gleichlang'; seiten: 'AC=BC' | 'AB=AC' }
  | { art: 'auf'; a: P; b: P; name: string }
  /** Gleich weit von der waagrechten und der senkrechten Geraden */
  | { art: 'geraden'; x: number; y: number }
  | { art: 'inkreis'; ziel: P }

export type WinkelSpiel =
  | { art: 'wDrehen'; basis: number; start: number; min: number; max: number; ziel: number; klein: string; gross: string; /** Der rechte Winkel ist als Hilfe eingezeichnet */ hilfe?: boolean; /** Nach dem Prüfen den eigenen Winkel nennen */ nennen?: boolean }
  | { art: 'wMessen'; basis: number; grad: number; start: number }
  | { art: 'wTippen'; figur: WFigur; was: 'winkel' | 'punkt' | 'linie'; /** Nummern in der Figur, die man antippen kann */ ziele: number[]; /** Eine davon muss es sein (Nummern in der Figur) */ richtig: number[][]; zuWenig: string; falsch: string }
  | { art: 'wSortieren'; karten: { figur?: WFigur; text?: string }[]; koerbe: string[]; richtig: number[]; tipps: string[] }
  | { art: 'wOrdnen'; karten: { figur?: WFigur; text?: string }[]; reihenfolge: number[]; /** Was jeder Schritt zeichnet (gleiche Nummern wie die Karten) */ teile?: Partial<WFigur>[]; grund?: WFigur; tipp: string }
  | { art: 'wZahlen'; figur: WFigur; felder: WFeld[]; /** Diagonalen zum Selberziehen: von einer Ecke zu den anderen */ ziehen?: { von: P; zu: P[] } }
  | { art: 'wPunkt'; b: number; h: number; fest: { p: P; t: string }[]; name: string; start: P; soll: WBedingung[]; loesung: P; zeige: 'dreieck' | 'strecken' | 'umkreis' | 'inkreis' | 'nichts'; ecken?: boolean; linien?: { a: P; b: P; t: string }[]; tipp: string }
  | { art: 'wLegen'; ziel: 180 | 360; teile: number[]; schon?: number; anzahl?: number; loesung: number[] }
  | { art: 'wStaebe'; laengen: number[]; loesung: number[] }

type Von<A extends WinkelSpiel['art']> = Extract<WinkelSpiel, { art: A }>
export const WINKEL_FARBEN: WFarbe[] = ['a', 'b', 'c']
export const KARTEN_NAMEN = 'ABCDEF'

/** Bilden drei Längen ein Dreieck? */
export const istDreieck = (l: number[]) => { const [a, b, c] = [...l].sort((x, y) => x - y); return a + b > c }
const q = (a: P, b: P) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
const punkt = (t: string | undefined): P | null => { const m = /^(-?\d+),(-?\d+)$/.exec(t ?? ''); return m ? [Number(m[1]), Number(m[2])] : null }
const skalar = (s: P, a: P, b: P) => (a[0] - s[0]) * (b[0] - s[0]) + (a[1] - s[1]) * (b[1] - s[1])
const kreuz = (s: P, a: P, b: P) => (a[0] - s[0]) * (b[1] - s[1]) - (a[1] - s[1]) * (b[0] - s[0])
export function erfuellt(s: Von<'wPunkt'>, c: P, b: WBedingung): boolean {
  const [A, B] = s.fest.map((x) => x.p)
  if (b.art === 'gleichweit') return b.punkte.every((p) => q(p, c) === q(b.punkte[0], c))
  if (b.art === 'auf') return kreuz(b.a, b.b, c) === 0
  if (b.art === 'geraden') return Math.abs(c[0] - b.x) === Math.abs(c[1] - b.y) && c[0] !== b.x
  if (b.art === 'inkreis') return c[0] === b.ziel[0] && c[1] === b.ziel[1]
  if (kreuz(A, B, c) === 0) return false
  if (b.art === 'gleichlang') return b.seiten === 'AC=BC' ? q(A, c) === q(B, c) : q(A, B) === q(A, c)
  return b.bei === 'A' ? skalar(A, B, c) === 0 : b.bei === 'B' ? skalar(B, A, c) === 0 : skalar(c, A, B) === 0
}
/** Alle Gitterpunkte, die passen */
export function loesungenPunkt(s: Von<'wPunkt'>): P[] {
  const l: P[] = []
  for (let x = 0; x <= s.b; x++) for (let y = 0; y <= s.h; y++) if (s.soll.every((b) => erfuellt(s, [x, y], b)) && !s.fest.some((f) => f.p[0] === x && f.p[1] === y)) l.push([x, y])
  return l
}
const punktTipp = (s: Von<'wPunkt'>, b: WBedingung): string => {
  if (b.art === 'gleichweit') return b.punkte.length === 2 ? `${s.name} ist noch nicht gleich weit von beiden Punkten entfernt. Zähle die Kästchen zu jedem Punkt.` : `${s.name} ist noch nicht von allen drei Ecken gleich weit entfernt.`
  if (b.art === 'auf') return `${s.name} liegt noch nicht auf ${b.name}.`
  if (b.art === 'geraden') return `${s.name} ist noch nicht gleich weit von beiden Geraden entfernt. Zähle die Kästchen zu g und zu h.`
  if (b.art === 'inkreis') return 'Der Kreis berührt noch nicht alle drei Seiten. Zähle die Abstände zu den Seiten.'
  if (b.art === 'gleichlang') return b.seiten === 'AC=BC' ? 'Die Seiten AC und BC sind noch nicht gleich lang.' : 'Die Seiten AB und AC sind noch nicht gleich lang.'
  return `Bei ${b.bei} ist noch kein rechter Winkel.`
}

export function spielStartW(s: WinkelSpiel): string[] {
  switch (s.art) {
    case 'wDrehen': return [String(s.start)]
    case 'wMessen': return [String(s.start), '']
    case 'wTippen': return s.ziele.map(() => '')
    case 'wSortieren': return s.karten.map(() => '')
    case 'wOrdnen': return s.reihenfolge.map(() => '')
    case 'wZahlen': return s.felder.map(() => '')
    case 'wPunkt': return ['']
    case 'wLegen': return s.teile.map(() => '')
    case 'wStaebe': return s.laengen.map(() => '')
  }
}
export function spielLoesungW(s: WinkelSpiel): string[] {
  switch (s.art) {
    case 'wDrehen': return [String(s.ziel)]
    case 'wMessen': return [String(s.basis), String(s.grad)]
    case 'wTippen': return s.ziele.map((z) => (s.richtig[0].includes(z) ? '1' : ''))
    case 'wSortieren': return s.richtig.map(String)
    case 'wOrdnen': return s.reihenfolge.map(String)
    case 'wZahlen': return s.felder.map((f) => String(f.wert))
    case 'wPunkt': return [s.loesung.join(',')]
    case 'wLegen': return s.teile.map((_, i) => (s.loesung.includes(i) ? '1' : ''))
    case 'wStaebe': return s.laengen.map((_, i) => (s.loesung.includes(i) ? '1' : ''))
  }
}
export function spielBereitW(s: WinkelSpiel, ein: string[]): boolean {
  switch (s.art) {
    case 'wDrehen': return ein[0] !== String(s.start)
    case 'wMessen': return !!ein[1]
    case 'wTippen': case 'wLegen': return ein.some(Boolean)
    case 'wStaebe': return ein.filter(Boolean).length === 3
    case 'wPunkt': return !!punkt(ein[0])
    default: return ein.every((x) => x !== '')
  }
}
export function spielTextW(s: WinkelSpiel, ein: string[]): string {
  const an = <T,>(l: T[]) => l.filter((_, i) => ein[i])
  switch (s.art) {
    case 'wDrehen': return `Winkel von ${ein[0]}°`
    case 'wMessen': return `${ein[1]}°`
    case 'wTippen': return an(s.ziele).map((z) => (s.was === 'punkt' ? s.figur.punkte![z].t : s.was === 'linie' ? s.figur.linien![z].t || `Linie ${z + 1}` : s.figur.boegen![z].t || `Winkel ${z + 1}`)).join(', ')
    case 'wSortieren': return s.koerbe.map((k, i) => `${k}: ${s.karten.map((c, j) => (ein[j] === String(i) ? c.text ?? KARTEN_NAMEN[j] : '')).filter(Boolean).join(c0(s)) || '–'}`).join(' | ')
    case 'wOrdnen': return ein.filter(Boolean).map((k) => s.karten[Number(k)].text ?? KARTEN_NAMEN[Number(k)]).join(s.karten[0].text ? ' ' : ', ')
    case 'wZahlen': return s.felder.map((f, i) => `${f.name} = ${ein[i] || '?'}${f.einheit === undefined ? '°' : f.einheit && ` ${f.einheit}`}`).join(', ')
    case 'wPunkt': { const p = punkt(ein[0]); return p ? `${s.name} bei (${p[0]} | ${s.h - p[1]})` : '' }
    case 'wLegen': return an(s.teile).map((t) => `${t}°`).join(' + ')
    case 'wStaebe': return an(s.laengen).map((t) => `${t} cm`).join(', ')
  }
}
const c0 = (s: Von<'wSortieren'>) => (s.karten[0].text ? '; ' : ', ')

export function pruefeSpielW(s: WinkelSpiel, ein: string[]): SpielPruefung {
  const alle = (m: SpielMarke) => ein.map((t): SpielMarke => (t ? m : ''))
  const gut: SpielPruefung = { richtig: true, rueck: '', marken: alle('richtig') }
  const falsch = (rueck: string, stellen: number[] = ein.map((_, i) => i)): SpielPruefung => ({ richtig: false, rueck, marken: ein.map((t, i): SpielMarke => (t && stellen.includes(i) ? 'fast' : '')) })
  switch (s.art) {
    case 'wDrehen': {
      const g = Number(ein[0])
      if (g >= s.min && g <= s.max) return gut
      const mein = s.nennen ? `Dein Winkel hat ${g}°. ` : ''
      return falsch(mein + (g < s.min ? s.klein : s.gross))
    }
    case 'wMessen': {
      const g = Number(ein[1]), r = s.grad
      if (Math.abs(g - r) <= 2) return gut
      const klein = r > 180 ? 360 - r : r
      if (r > 180 && Math.abs(g - klein) <= 2) return falsch('Das ist der kleinere Winkel auf der anderen Seite. Gesucht ist der gefärbte Winkel.', [1])
      if (r > 180 && Math.abs(g - (360 - (180 - klein))) <= 2) return falsch('Du hast auf der falschen Skala abgelesen. Beginne bei dem Schenkel, der auf 0 liegt.', [1])
      if (Math.abs(g - (180 - klein)) <= 2) return falsch(r > 180 ? 'Der gefärbte Winkel ist grösser als ein gestreckter Winkel.' : 'Du hast auf der falschen Skala abgelesen. Beginne bei dem Schenkel, der auf 0 liegt.', [1])
      return falsch(r > 180 ? 'Miss zuerst den kleineren Winkel. Bis zur ganzen Drehung fehlt der gefärbte.' : 'Lege die Linie bei 0 genau auf einen Schenkel und lies noch einmal ab.', [1])
    }
    case 'wTippen': {
      const an = s.ziele.filter((_, i) => ein[i])
      if (s.richtig.some((r) => r.length === an.length && r.every((x) => an.includes(x)))) return gut
      /* So nah wie möglich an der eigenen Wahl vergleichen */
      const beste = [...s.richtig].sort((x, y) => y.filter((k) => an.includes(k)).length - x.filter((k) => an.includes(k)).length)[0]
      const daneben = s.ziele.map((z, i) => (ein[i] && !beste.includes(z) ? i : -1)).filter((i) => i >= 0)
      return daneben.length ? falsch(s.falsch, daneben) : falsch(s.zuWenig, [])
    }
    case 'wSortieren': {
      const weg = s.richtig.map((r, i) => (ein[i] === String(r) ? -1 : i)).filter((i) => i >= 0)
      return weg.length ? falsch(`${s.karten[weg[0]].text ? 'Eine Karte liegt' : `Karte ${KARTEN_NAMEN[weg[0]]} liegt`} noch falsch. ${s.tipps[weg[0]]}`, weg.slice(0, 1)) : gut
    }
    case 'wOrdnen': {
      const i = s.reihenfolge.findIndex((k, n) => ein[n] !== String(k))
      return i < 0 ? gut : falsch(i === 0 ? `Schon der Anfang passt noch nicht. ${s.tipp}` : `Bis zu Platz ${i} stimmt es. ${s.tipp}`, [i])
    }
    case 'wZahlen': {
      const i = s.felder.findIndex((f, n) => Number(ein[n]) !== f.wert)
      if (i < 0) return gut
      const f = s.felder[i], w = Number(ein[i])
      const t = f.fehler?.find((x) => x.wert === w)?.text ?? f.tipp
      return { ...falsch(s.felder.length > 1 ? `Bei ${f.name}: ${t}` : t, [i]), marken: s.felder.map((x, n): SpielMarke => (Number(ein[n]) === x.wert ? 'richtig' : n === i ? 'fast' : '')) }
    }
    case 'wPunkt': {
      const c = punkt(ein[0])
      if (!c) return falsch('Setze zuerst den Punkt.')
      if (s.fest.some((f) => q(f.p, c) === 0)) return falsch('Dort liegt schon ein anderer Punkt.')
      const [A, B] = s.fest.map((x) => x.p)
      if (s.zeige === 'dreieck' && kreuz(A, B, c) === 0) return falsch('Die drei Punkte liegen auf einer Linie. So gibt es kein Dreieck.')
      const b = s.soll.find((x) => !erfuellt(s, c, x))
      return b ? falsch(punktTipp(s, b)) : gut
    }
    case 'wLegen': {
      const an = s.teile.filter((_, i) => ein[i]), summe = (s.schon ?? 0) + an.reduce((x, y) => x + y, 0)
      if (s.anzahl && an.length !== s.anzahl) return falsch(`Es müssen genau ${s.anzahl === 2 ? 'zwei' : 'drei'} Plättchen sein.`)
      if (summe === s.ziel) return gut
      return falsch(summe > s.ziel ? 'Das ist zu viel. Die Plättchen gehen über das Ziel hinaus.' : 'Das ist zu wenig. Es bleibt noch eine Lücke.')
    }
    case 'wStaebe': {
      const l = s.laengen.filter((_, i) => ein[i])
      return l.length === 3 && istDreieck(l) ? gut : falsch('Die zwei kürzeren Stäbe treffen sich nicht. Zusammen sind sie nicht länger als der längste.')
    }
  }
}
