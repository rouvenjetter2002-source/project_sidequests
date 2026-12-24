/*
  Spielregeln zu «Flächen und Umfang»: Start, Lösung, Text und Prüfung der Handlungen
  (Zahl zur Figur, Gehege bauen, Figuren ordnen, Figur ergänzen, Rechteck aufziehen, Zahlen berechnen,
  Figur zerschneiden, vorher und nachher vergleichen, Kästchen wegnehmen).
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in FlaechenSpiel.vue, die Aufgaben stehen in flaechenStufe1.ts bis flaechenStufe5.ts.
*/
import { alsText, ausText, dreieck, flaeche, hatLoch, istRechteck, masse, stuecke, umfang, verbunden, type FFigur, type FSkizze, type FTeppich, type Z } from './flaechenFigur'
import type { SpielMarke, SpielPruefung } from './grundStufe1'

export interface FZiel { umfang: number; /** So viele Kästchen */ anzahl?: number; rechteck?: boolean; /** Eine Seite des Rechtecks */ seite?: number }
/** Wunsch an ein aufgezogenes Rechteck */
export interface FWunsch { umfang?: number; flaeche?: number; seite?: number }
/** Zeichnung eines Rechtecks mit Beschriftung. «riss»: Rechts ist der Plan abgerissen */
export interface FPlan { b: number; h: number; tb?: string; th?: string; innen?: string; riss?: boolean; /** Rahmen: so gross ist die Öffnung */ loch?: { b: number; h: number; tb: string; th: string } }
/** Wie sich eine Grösse verändert */
export const VERGLEICH = ['kleiner', 'gleich', 'grösser'] as const
export type FVergleich = (typeof VERGLEICH)[number]
export type FlaechenSpiel =
  | { art: 'fZahl'; figur: FFigur; wert: number; name: string; einheit: string; /** Eine Ameise sitzt am Rand */ ameise?: boolean; /** Den Rand mit dem Finger nachfahren */ nachfahren?: boolean; teppich?: FTeppich; fehler: { wert: number; text: string }[]; tipp: string }
  | { art: 'fBauen'; b: number; h: number; ziele: FZiel[]; loesung: string[] }
  | { art: 'fOrdnen'; karten: FFigur[]; reihenfolge: number[]; tipp: string }
  | { art: 'fErgaenzen'; a: FFigur; zu: FFigur; b: number; h: number; loesung: string }
  /** Rechtecke aufziehen, eines pro Wunsch. Eine Eingabe ist «x,y,Breite,Höhe» */
  | { art: 'fZiehen'; b: number; h: number; ziele: FWunsch[]; loesung: string[] }
  /** Zahlen eintippen, auch Dezimalzahlen. «fehler»: typische Eingaben (null: beliebig) mit ihrem Tipp, «tipps»: ein Tipp pro Feld */
  | { art: 'fRechnen'; plan?: FPlan; skizze?: FSkizze; felder: { name: string; wert: number; einheit: string }[]; fehler: { werte: (number | null)[]; text: string }[]; tipps: string[]; tipp: string }
  /** Die Figur mit Schnitten in Rechtecke teilen, dann die Fläche eintippen. Eingaben: Schnitte, Zahl */
  | { art: 'fSchnitt'; figur: Z[]; lab: FSkizze['lab']; netz: boolean; loesung: string; wert: number; fehler: { wert: number; text: string }[]; tipp: string }
  /** Vorher und nachher: Umfang und Fläche werden kleiner, bleiben gleich oder werden grösser */
  | { art: 'fSchere'; vorher: Z[]; nachher: Z[]; umfang: FVergleich; flaeche: FVergleich; tippU: string; tippF: string }
  /** Ein Kästchen wegnehmen, damit sich der Umfang um «plus» verändert */
  | { art: 'fTippen'; figur: Z[]; plus: 0 | 2; loesung: string }
  /** Parallelogramm (Grundseite g, Höhe h, oben um v verschoben): Das linke Dreieck verschieben, dann die Fläche eintippen. Eingaben: «nach rechts, nach unten», Zahl */
  | { art: 'fSchieben'; g: number; h: number; v: number; wert: number; fehler: { wert: number; text: string }[]; tipp: string }
  /** Die Linie antippen, die die Höhe auf die Seite «grund» zeigt. «weiter»: bis hierher ist die Grundseite gestrichelt verlängert */
  | { art: 'fLinie'; ecken: Z[]; grund: [Z, Z]; weiter?: Z; linien: { a: Z; b: Z; tipp: string }[]; richtig: number }
  /** Die Ecke C auf einen Gitterpunkt setzen, bis das Dreieck die verlangte Fläche hat. «recht»: mit rechtem Winkel bei A */
  | { art: 'fEcke'; b: number; h: number; A: Z; B: Z; flaeche: number; recht?: boolean; loesung: string }
  /** Zwei gleiche Trapeze (parallele Seiten a unten und c oben, Höhe h, oben um v verschoben) zum Parallelogramm schieben, dann die Fläche von einem eintippen. Eingaben: Abstand vom richtigen Platz «x,y», Zahl */
  | { art: 'fTrapez'; a: number; c: number; h: number; v: number; wert: number; fehler: { wert: number; text: string }[]; tipp: string }
  /** Grundstück auf dem Gitter: Fläche eintippen. «teile»: eingezeichnete Linien, «ziehen»: Das Kind darf eigene Hilfslinien ziehen */
  | { art: 'fGrund'; ecken: Z[]; teile?: [Z, Z][]; ziehen?: boolean; wert: number; fehler: { wert: number; text: string }[]; tipp: string }
  /** Insel mit krummem Rand. «farbig»: ganze und angeschnittene Kästchen zählen, dann die Fläche. Sonst zählt jede Schätzung von «von» bis «bis». «pro»: So viele km² ist ein Kästchen gross */
  | { art: 'fInsel'; rand: Z[]; ganz: Z[]; teil: Z[]; farbig?: boolean; pro?: number; von: number; bis: number; wert: number }

export const FIGUR_NAMEN = 'ABCDEF'
export const fehltNoch = (s: Extract<FlaechenSpiel, { art: 'fErgaenzen' }>, ein = '') => flaeche(s.a) - flaeche(s.zu) - flaeche(ausText(ein))

/** Eingabe als Zahl: Punkt und Komma gelten beide */
export const alsZahl = (t = '') => (/^\d+([.,]\d+)?$/.test(t.trim()) ? Number(t.trim().replace(',', '.')) : NaN)
/** Breite und Höhe eines aufgezogenen Rechtecks */
export const gezogen = (t = ''): { x: number; y: number; b: number; h: number } | null => { const [x, y, b, h] = t.split(',').map(Number); return t && b > 0 && h > 0 ? { x, y, b, h } : null }

export function spielStartF(s: FlaechenSpiel): string[] {
  return s.art === 'fSchnitt' || s.art === 'fSchere' || s.art === 'fSchieben' || s.art === 'fTrapez' ? ['', ''] : s.art === 'fInsel' && s.farbig ? ['', '', ''] : s.art === 'fRechnen' ? s.felder.map(() => '') : s.art === 'fBauen' || s.art === 'fZiehen' ? s.ziele.map(() => '') : s.art === 'fOrdnen' ? s.karten.map(() => '') : ['']
}
export function spielLoesungF(s: FlaechenSpiel): string[] {
  switch (s.art) {
    case 'fZahl': return [String(s.wert)]
    case 'fBauen': return [...s.loesung]
    case 'fOrdnen': return s.reihenfolge.map(String)
    case 'fErgaenzen': return [s.loesung]
    case 'fZiehen': return [...s.loesung]
    case 'fRechnen': return s.felder.map((f) => String(f.wert))
    case 'fSchnitt': return [s.loesung, String(s.wert)]
    case 'fSchere': return [s.umfang, s.flaeche]
    case 'fTippen': case 'fEcke': return [s.loesung]
    case 'fSchieben': return [`${s.g},0`, String(s.wert)]
    case 'fLinie': return [String(s.richtig)]
    case 'fTrapez': return ['0,0', String(s.wert)]
    case 'fGrund': return [String(s.wert)]
    case 'fInsel': return s.farbig ? [s.ganz.length, s.teil.length, s.wert].map(String) : [String(s.wert)]
  }
}
export const spielBereitF = (s: FlaechenSpiel, ein: string[]): boolean => ein.every((x, i) => (s.art === 'fRechnen' || s.art === 'fGrund' || s.art === 'fInsel' || ((s.art === 'fSchnitt' || s.art === 'fSchieben' || s.art === 'fTrapez') && i === 1) ? !Number.isNaN(alsZahl(x)) : x !== ''))
export function spielTextF(s: FlaechenSpiel, ein: string[]): string {
  switch (s.art) {
    case 'fZahl': return `${ein[0]} ${s.einheit}`
    case 'fBauen': return ein.map((t) => { const l = ausText(t).ganz; if (!l.length) return '–'; const m = masse({ ganz: l }); return m.b * m.h === l.length ? `Rechteck ${m.b} mal ${m.h}, Umfang ${umfang(l)}` : `Figur aus ${l.length} Kästchen, Umfang ${umfang(l)}` }).join(' | ')
    case 'fOrdnen': return ein.filter(Boolean).map((x) => FIGUR_NAMEN[Number(x)]).join(', ')
    case 'fZiehen': return ein.map((t) => { const r = gezogen(t); return r ? `Rechteck ${r.b} mal ${r.h}` : '–' }).join(' und ')
    case 'fRechnen': return s.felder.map((f, i) => `${s.felder.length > 1 ? `${f.name}: ` : ''}${ein[i] || '?'} ${f.einheit}`).join(', ')
    case 'fSchnitt': { const n = stuecke(s.figur, ein[0]).length; return `${n} ${n === 1 ? 'Stück' : 'Stücke'}, Fläche ${ein[1]} cm²` }
    case 'fSchieben': return `Dreieck verschoben, Fläche ${ein[1]} cm²`
    case 'fTrapez': return `Trapez verschoben, Fläche ${ein[1]} cm²`
    case 'fGrund': return `${ein[0]} m²`
    case 'fInsel': return s.farbig ? `${ein[0]} ganze, ${ein[1]} angeschnittene, Fläche ${ein[2]} Kästchen` : `etwa ${ein[0]} ${s.pro ? 'km²' : 'Kästchen'}`
    case 'fLinie': return `Linie ${Number(ein[0]) + 1}`
    case 'fEcke': { const [x, y] = ein[0].split(',').map(Number); return `C bei (${x}, ${s.h - y})` }
    case 'fSchere': return `Umfang: ${ein[0]}, Fläche: ${ein[1]}`
    case 'fTippen': { const [x, y] = ein[0].split(',').map(Number); return `Kästchen in Reihe ${y + 1}, Spalte ${x + 1}` }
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
    case 'fSchnitt': {
      if (!ein[0]) return falsch('Ziehe zuerst einen Schnitt durch die Figur.', 0)
      if (!stuecke(s.figur, ein[0]).every(istRechteck)) return falsch('Ein Stück hat noch eine Ecke zu viel. Setze dort einen weiteren Schnitt.', 0)
      const w = alsZahl(ein[1])
      return w === s.wert ? gut : { richtig: false, marken: ['richtig', 'fast'], rueck: s.fehler.find((f) => f.wert === w)?.text ?? s.tipp }
    }
    case 'fSchere': {
      const u = ein[0] === s.umfang, f = ein[1] === s.flaeche
      return u && f ? gut : { richtig: false, marken: [u ? 'richtig' : 'fast', f ? 'richtig' : 'fast'], rueck: u ? `Der Umfang stimmt. ${s.tippF}` : f ? `Die Fläche stimmt. ${s.tippU}` : `Beides stimmt noch nicht. ${s.tippU}` }
    }
    case 'fSchieben': {
      if (ein[0] !== `${s.g},0`) return falsch(ein[0] ? 'Es ist noch kein Rechteck. Schau, wo die Lücke ist.' : 'Schiebe zuerst das Dreieck an seinen neuen Platz.', 0)
      const w = alsZahl(ein[1])
      return w === s.wert ? gut : { richtig: false, marken: ['richtig', 'fast'], rueck: s.fehler.find((f) => f.wert === w)?.text ?? s.tipp }
    }
    case 'fTrapez': {
      if (ein[0] !== '0,0') return falsch(ein[0] ? 'Es ist noch kein Parallelogramm. Die schrägen Seiten müssen genau aneinanderliegen.' : 'Schiebe zuerst das rosa Trapez an das blaue.', 0)
      const w = alsZahl(ein[1])
      return w === s.wert ? gut : { richtig: false, marken: ['richtig', 'fast'], rueck: s.fehler.find((f) => f.wert === w)?.text ?? s.tipp }
    }
    case 'fGrund': { const w = alsZahl(ein[0]); return w === s.wert ? gut : falsch(s.fehler.find((f) => f.wert === w)?.text ?? s.tipp, 0) }
    case 'fInsel': {
      const w = ein.map(alsZahl), g = s.ganz.length, t = s.teil.length
      if (s.farbig) {
        const ok = [w[0] === g, w[1] === t, w[2] === s.wert]
        if (ok.every(Boolean)) return gut
        const rueck = !ok[0] && !ok[1] ? 'Zähle zuerst die blauen Kästchen, dann die rosa Kästchen.' : !ok[0] ? 'Zähle die ganzen Kästchen nach. Sie sind blau.' : !ok[1] ? 'Zähle die angeschnittenen Kästchen nach. Sie sind rosa.'
          : w[2] === g ? 'Du hast nur die ganzen Kästchen gezählt. Auch die angeschnittenen gehören dazu.' : w[2] === g + t ? 'Du hast die angeschnittenen als ganze gezählt. Zwei davon ergeben zusammen etwa ein ganzes.' : 'Zwei angeschnittene Kästchen zählen als ein ganzes.'
        return { richtig: false, marken: ok.map((x): SpielMarke => (x ? 'richtig' : 'fast')), rueck }
      }
      if (w[0] >= s.von && w[0] <= s.bis) return gut
      if (s.pro && w[0] * s.pro >= s.von && w[0] * s.pro <= s.bis) return falsch('So viele Kästchen sind es ungefähr. Wie gross ist ein Kästchen?', 0)
      return falsch(w[0] < s.von ? 'Das ist zu wenig. Hast du auch die angeschnittenen Kästchen gezählt?' : 'Das ist zu viel. Zähle angeschnittene Kästchen nur halb.', 0)
    }
    case 'fLinie': return ein[0] === String(s.richtig) ? gut : falsch(s.linien[Number(ein[0] || -1)]?.tipp ?? 'Tippe eine Linie an.', 0)
    case 'fEcke': {
      if (!ein[0]) return falsch('Setze zuerst die Ecke C.', 0)
      const c = ein[0].split(',').map(Number) as Z, f = dreieck(s.A, s.B, c)
      if (!f) return falsch('So entsteht kein Dreieck. Ziehe C weg von AB.', 0)
      if (f === s.flaeche) return s.recht && (s.B[0] - s.A[0]) * (c[0] - s.A[0]) + (s.B[1] - s.A[1]) * (c[1] - s.A[1]) !== 0 ? falsch('Die Fläche stimmt. Bei A ist aber noch kein rechter Winkel.', 0) : gut
      if (f * 2 === s.flaeche && (s.A[0] === s.B[0] || s.A[1] === s.B[1])) return falsch('Du hast nur an das Rechteck gedacht. Das Dreieck ist halb so gross.', 0)
      return falsch(f < s.flaeche ? 'Das Dreieck ist noch zu klein. Ziehe C weiter weg von AB.' : 'Das Dreieck ist zu gross. Ziehe C näher zu AB.', 0)
    }
    case 'fTippen': {
      const p = ein[0].split(',').map(Number), rest = s.figur.filter(([x, y]) => x !== p[0] || y !== p[1])
      if (!ein[0] || rest.length === s.figur.length) return falsch('Tippe ein Kästchen der Figur an.', 0)
      if (hatLoch(rest)) return falsch('So entsteht ein Loch. Nimm ein Kästchen am Rand.', 0)
      if (!verbunden(rest)) return falsch('So fällt die Figur auseinander. Nimm ein anderes Kästchen.', 0)
      const d = umfang(rest) - umfang(s.figur)
      if (d === s.plus) return gut
      return falsch(d === 0 ? 'Hier fallen zwei Seiten weg, und zwei kommen dazu. Der Umfang bleibt gleich.' : d > 0 ? 'Hier fällt eine Seite weg, und drei kommen dazu. Der Umfang wird grösser.' : 'Hier fallen drei Seiten weg, und nur eine kommt dazu. Der Umfang wird kleiner.', 0)
    }
    case 'fErgaenzen': {
      const f = fehltNoch(s, ein[0])
      return ein[0] && f === 0 ? gut : falsch(f > 0 ? 'Figur B ist noch kleiner als Figur A.' : 'Figur B ist jetzt grösser als Figur A.', 0)
    }
  }
}
export { alsText, ausText }
