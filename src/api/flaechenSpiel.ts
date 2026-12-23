/*
  Spielregeln zu «Flächen und Umfang»: Start, Lösung, Text und Prüfung der vier Handlungen
  (Zahl zur Figur, Gehege bauen, Figuren ordnen, Figur ergänzen).
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in FlaechenSpiel.vue, die Aufgaben stehen in flaechenStufe1.ts.
*/
import { alsText, ausText, flaeche, hatLoch, masse, umfang, verbunden, type FFigur, type FTeppich } from './flaechenFigur'
import type { SpielMarke, SpielPruefung } from './grundStufe1'

export interface FZiel { umfang: number; /** So viele Kästchen */ anzahl?: number; rechteck?: boolean; /** Eine Seite des Rechtecks */ seite?: number }
export type FlaechenSpiel =
  | { art: 'fZahl'; figur: FFigur; wert: number; name: string; einheit: string; /** Eine Ameise sitzt am Rand */ ameise?: boolean; /** Den Rand mit dem Finger nachfahren */ nachfahren?: boolean; teppich?: FTeppich; fehler: { wert: number; text: string }[]; tipp: string }
  | { art: 'fBauen'; b: number; h: number; ziele: FZiel[]; loesung: string[] }
  | { art: 'fOrdnen'; karten: FFigur[]; reihenfolge: number[]; tipp: string }
  | { art: 'fErgaenzen'; a: FFigur; zu: FFigur; b: number; h: number; loesung: string }

export const FIGUR_NAMEN = 'ABCDEF'
export const fehltNoch = (s: Extract<FlaechenSpiel, { art: 'fErgaenzen' }>, ein = '') => flaeche(s.a) - flaeche(s.zu) - flaeche(ausText(ein))

export function spielStartF(s: FlaechenSpiel): string[] {
  return s.art === 'fBauen' ? s.ziele.map(() => '') : s.art === 'fOrdnen' ? s.karten.map(() => '') : ['']
}
export function spielLoesungF(s: FlaechenSpiel): string[] {
  switch (s.art) {
    case 'fZahl': return [String(s.wert)]
    case 'fBauen': return [...s.loesung]
    case 'fOrdnen': return s.reihenfolge.map(String)
    case 'fErgaenzen': return [s.loesung]
  }
}
export const spielBereitF = (_: FlaechenSpiel, ein: string[]): boolean => ein.every((x) => x !== '')
export function spielTextF(s: FlaechenSpiel, ein: string[]): string {
  switch (s.art) {
    case 'fZahl': return `${ein[0]} ${s.einheit}`
    case 'fBauen': return ein.map((t) => { const l = ausText(t).ganz; if (!l.length) return '–'; const m = masse({ ganz: l }); return m.b * m.h === l.length ? `Rechteck ${m.b} mal ${m.h}, Umfang ${umfang(l)}` : `Figur aus ${l.length} Kästchen, Umfang ${umfang(l)}` }).join(' | ')
    case 'fOrdnen': return ein.filter(Boolean).map((x) => FIGUR_NAMEN[Number(x)]).join(', ')
    case 'fErgaenzen': { const f = ausText(ein[0]), g = f.ganz.length, h = f.halb?.length ?? 0; return [g ? `${g} ${g === 1 ? 'ganzes' : 'ganze'}` : '', h ? `${h} ${h === 1 ? 'halbes' : 'halbe'}` : ''].filter(Boolean).join(' und ') + ' dazugelegt' }
  }
}

/** Was an einem Gehege noch nicht stimmt, oder nichts */
function zielFehler(z: FZiel, t: string): string | null {
  const l = ausText(t).ganz, u = umfang(l)
  if (!verbunden(l)) return verbunden(l, true) ? 'Zwei Kästchen berühren sich nur an einer Ecke. Dort fällt das Gehege auseinander.' : 'Dein Gehege besteht aus mehreren Teilen. Alle Kästchen müssen zusammenhängen.'
  if (hatLoch(l)) return 'In deinem Gehege ist ein Loch. Fülle es oder baue anders.'
  const m = masse({ ganz: l })
  if (z.rechteck && m.b * m.h !== l.length) return 'Das ist noch kein Rechteck. Schau auf die Ecken.'
  if (z.anzahl && l.length !== z.anzahl) return `Zähle deine Kästchen. Es sollen ${z.anzahl} sein.`
  if (u !== z.umfang) {
    if (z.rechteck && l.length === z.umfang) return `Dein Gehege hat ${l.length} Kästchen. Gesucht ist aber der Umfang, also die Länge des Zauns.`
    if (u > z.umfang) return `Der Zaun ist zu lang. ${z.rechteck ? 'Mache das Rechteck kleiner.' : 'Rücke die Kästchen näher zusammen.'}`
    return `Der Zaun ist zu kurz. ${z.rechteck ? 'Mache das Rechteck grösser.' : 'Lege die Kästchen weiter auseinander.'}`
  }
  if (z.seite && m.b !== z.seite && m.h !== z.seite) return `Der Umfang stimmt. Eine Seite soll aber ${z.seite} lang sein.`
  return null
}
export function pruefeSpielF(s: FlaechenSpiel, ein: string[]): SpielPruefung {
  const gut: SpielPruefung = { richtig: true, rueck: '', marken: ein.map((): SpielMarke => 'richtig') }
  const falsch = (rueck: string, stelle: number): SpielPruefung => ({ richtig: false, rueck, marken: ein.map((_, i): SpielMarke => (i === stelle ? 'fast' : '')) })
  switch (s.art) {
    case 'fZahl': {
      const w = Number(ein[0])
      return ein[0] !== '' && w === s.wert ? gut : falsch(s.fehler.find((f) => f.wert === w)?.text ?? s.tipp, 0)
    }
    case 'fBauen': {
      const l = s.ziele.map((z, i) => (ein[i] ? zielFehler(z, ein[i]) : 'Färbe zuerst Kästchen.')), i = l.findIndex(Boolean)
      if (i < 0) return gut
      return { ...falsch(s.ziele.length > 1 ? `Gehege mit Umfang ${s.ziele[i].umfang}: ${l[i]}` : l[i]!, i), marken: l.map((x, n): SpielMarke => (!x ? 'richtig' : n === i ? 'fast' : '')) }
    }
    case 'fOrdnen': {
      const i = s.reihenfolge.findIndex((x, n) => ein[n] !== String(x))
      return i < 0 ? gut : falsch(`${i === 0 ? 'Schon der Anfang passt noch nicht.' : `Bis zu Platz ${i} stimmt es.`} ${s.tipp}`, i)
    }
    case 'fErgaenzen': {
      const f = fehltNoch(s, ein[0])
      return ein[0] && f === 0 ? gut : falsch(f > 0 ? 'Figur B ist noch kleiner als Figur A.' : 'Figur B ist jetzt grösser als Figur A.', 0)
    }
  }
}
export { alsText, ausText }
