/*
  Spielregeln zu «Flächen und Umfang»: Start, Lösung, Text und Prüfung der Handlungen
  (Zahl zur Figur, Gehege bauen, Figuren ordnen, Figur ergänzen, Rechteck aufziehen, Zahlen berechnen).
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in FlaechenSpiel.vue, die Aufgaben stehen in flaechenStufe1.ts.
*/
import { alsText, ausText, flaeche, hatLoch, masse, umfang, verbunden, type FFigur, type FTeppich } from './flaechenFigur'
import type { SpielMarke, SpielPruefung } from './grundStufe1'

export interface FZiel { umfang: number; /** So viele Kästchen */ anzahl?: number; rechteck?: boolean; /** Eine Seite des Rechtecks */ seite?: number }
/** Wunsch an ein aufgezogenes Rechteck */
export interface FWunsch { umfang?: number; flaeche?: number; seite?: number }
/** Zeichnung eines Rechtecks mit Beschriftung. «riss»: Rechts ist der Plan abgerissen */
export interface FPlan { b: number; h: number; tb?: string; th?: string; innen?: string; riss?: boolean }
export type FlaechenSpiel =
  | { art: 'fZahl'; figur: FFigur; wert: number; name: string; einheit: string; /** Eine Ameise sitzt am Rand */ ameise?: boolean; /** Den Rand mit dem Finger nachfahren */ nachfahren?: boolean; teppich?: FTeppich; fehler: { wert: number; text: string }[]; tipp: string }
  | { art: 'fBauen'; b: number; h: number; ziele: FZiel[]; loesung: string[] }
  | { art: 'fOrdnen'; karten: FFigur[]; reihenfolge: number[]; tipp: string }
  | { art: 'fErgaenzen'; a: FFigur; zu: FFigur; b: number; h: number; loesung: string }
  /** Rechtecke aufziehen, eines pro Wunsch. Eine Eingabe ist «x,y,Breite,Höhe» */
  | { art: 'fZiehen'; b: number; h: number; ziele: FWunsch[]; loesung: string[] }
  /** Zahlen eintippen, auch Dezimalzahlen. «fehler»: typische Eingaben (null: beliebig) mit ihrem Tipp, «tipps»: ein Tipp pro Feld */
  | { art: 'fRechnen'; plan?: FPlan; felder: { name: string; wert: number; einheit: string }[]; fehler: { werte: (number | null)[]; text: string }[]; tipps: string[]; tipp: string }

export const FIGUR_NAMEN = 'ABCDEF'
export const fehltNoch = (s: Extract<FlaechenSpiel, { art: 'fErgaenzen' }>, ein = '') => flaeche(s.a) - flaeche(s.zu) - flaeche(ausText(ein))

/** Eingabe als Zahl: Punkt und Komma gelten beide */
export const alsZahl = (t = '') => (/^\d+([.,]\d+)?$/.test(t.trim()) ? Number(t.trim().replace(',', '.')) : NaN)
/** Breite und Höhe eines aufgezogenen Rechtecks */
export const gezogen = (t = ''): { x: number; y: number; b: number; h: number } | null => { const [x, y, b, h] = t.split(',').map(Number); return t && b > 0 && h > 0 ? { x, y, b, h } : null }

export function spielStartF(s: FlaechenSpiel): string[] {
  return s.art === 'fRechnen' ? s.felder.map(() => '') : s.art === 'fBauen' || s.art === 'fZiehen' ? s.ziele.map(() => '') : s.art === 'fOrdnen' ? s.karten.map(() => '') : ['']
}
export function spielLoesungF(s: FlaechenSpiel): string[] {
  switch (s.art) {
    case 'fZahl': return [String(s.wert)]
    case 'fBauen': return [...s.loesung]
    case 'fOrdnen': return s.reihenfolge.map(String)
    case 'fErgaenzen': return [s.loesung]
    case 'fZiehen': return [...s.loesung]
    case 'fRechnen': return s.felder.map((f) => String(f.wert))
  }
}
export const spielBereitF = (s: FlaechenSpiel, ein: string[]): boolean => ein.every((x) => (s.art === 'fRechnen' ? !Number.isNaN(alsZahl(x)) : x !== ''))
export function spielTextF(s: FlaechenSpiel, ein: string[]): string {
  switch (s.art) {
    case 'fZahl': return `${ein[0]} ${s.einheit}`
    case 'fBauen': return ein.map((t) => { const l = ausText(t).ganz; if (!l.length) return '–'; const m = masse({ ganz: l }); return m.b * m.h === l.length ? `Rechteck ${m.b} mal ${m.h}, Umfang ${umfang(l)}` : `Figur aus ${l.length} Kästchen, Umfang ${umfang(l)}` }).join(' | ')
    case 'fOrdnen': return ein.filter(Boolean).map((x) => FIGUR_NAMEN[Number(x)]).join(', ')
    case 'fZiehen': return ein.map((t) => { const r = gezogen(t); return r ? `Rechteck ${r.b} mal ${r.h}` : '–' }).join(' und ')
    case 'fRechnen': return s.felder.map((f, i) => `${s.felder.length > 1 ? `${f.name}: ` : ''}${ein[i] || '?'} ${f.einheit}`).join(', ')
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
/** Was an einem aufgezogenen Rechteck noch nicht stimmt, oder nichts */
function wunschFehler(z: FWunsch, t: string): string | null {
  const r = gezogen(t)
  if (!r) return 'Ziehe zuerst ein Rechteck auf.'
  const u = 2 * (r.b + r.h), f = r.b * r.h
  if (z.umfang && z.flaeche) {
    if (u === z.umfang && f === z.flaeche) return null
    if (u === z.umfang) return 'Der Umfang passt schon, die Fläche noch nicht. Mache eine Seite länger und die andere gleich viel kürzer.'
    if (f === z.flaeche) return 'Die Fläche passt schon, der Umfang noch nicht. Suche andere Seiten mit gleich vielen Kästchen.'
    return 'Umfang und Fläche passen noch nicht. Beginne mit dem Umfang.'
  }
  if (z.flaeche && f !== z.flaeche) return u === z.flaeche ? `Dein Rechteck hat den Umfang ${u}. Gesucht ist aber die Fläche, also die Anzahl Kästchen.` : `Die Fläche ist noch zu ${f > z.flaeche ? 'gross' : 'klein'}. Zähle die Kästchen im Rechteck.`
  if (z.umfang && u !== z.umfang) return f === z.umfang ? `Dein Rechteck hat die Fläche ${f}. Gesucht ist aber der Umfang, also der Weg rundherum.` : `Der Umfang ist noch zu ${u > z.umfang ? 'gross' : 'klein'}. Zähle alle vier Seiten zusammen.`
  return z.seite && r.b !== z.seite && r.h !== z.seite ? `Die Fläche stimmt. Eine Seite soll aber ${z.seite} lang sein.` : null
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
    case 'fZiehen': {
      const l = s.ziele.map((z, i) => wunschFehler(z, ein[i])), i = l.findIndex(Boolean)
      if (i >= 0) return { ...falsch(`${s.ziele.length > 1 ? `Rechteck ${i + 1}: ` : ''}${l[i]}`, i), marken: l.map((x, n): SpielMarke => (!x ? 'richtig' : n === i ? 'fast' : '')) }
      const formen = ein.map((t) => { const r = gezogen(t)!; return [r.b, r.h].sort((p, q) => p - q).join() }), k = formen.findIndex((x, n) => formen.indexOf(x) < n)
      return k < 0 ? gut : falsch(ein[k].split(',').slice(2).join() === ein[formen.indexOf(formen[k])].split(',').slice(2).join() ? 'Deine Rechtecke sind gleich. Finde eines mit anderen Seiten.' : 'Das zweite Rechteck ist nur gedreht. Finde eines mit anderen Seiten.', k)
    }
    case 'fRechnen': {
      const w = ein.map(alsZahl), ok = s.felder.map((f, i) => w[i] === f.wert)
      if (ok.every(Boolean)) return gut
      const marken = ok.map((x): SpielMarke => (x ? 'richtig' : 'fast')), i = ok.indexOf(false), eines = ok.indexOf(true)
      const typisch = s.fehler.find((f) => f.werte.every((x, n) => x === null || x === w[n]))?.text
      return { richtig: false, marken, rueck: typisch ?? (eines >= 0 ? `${s.felder[eines].name === 'Umfang' ? 'Der Umfang' : 'Die Fläche'} stimmt. ${s.tipps[i]}` : s.tipp) }
    }
    case 'fErgaenzen': {
      const f = fehltNoch(s, ein[0])
      return ein[0] && f === 0 ? gut : falsch(f > 0 ? 'Figur B ist noch kleiner als Figur A.' : 'Figur B ist jetzt grösser als Figur A.', 0)
    }
  }
}
export { alsText, ausText }
