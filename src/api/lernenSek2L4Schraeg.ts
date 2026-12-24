/* 2. Sek, Lektion 4 «Flächen und Volumen». Schritt 4 (mittel und schwer): Dreieck, Parallelogramm, Trapez.
   Ein schräges Stück wandert auf die andere Seite, oder eine zweite gleiche Figur kommt dazu. Alle Zahlen hängen vom Kind ab. */
import { hash, zufall } from './plaettchen'
import type { KontrollAufgabe } from './lernenL1'
import type { AufgabeTeil } from './types'
import { fallen, kombis, verschieden, type Niveau, type Zufall } from './lernenSek2Basis'
import { teil, type FigurAufgabe, type FigurStation, type Mass } from './lernenSek2L4'

export const MERKSATZ_SCHRAEG = 'Beim Parallelogramm rechnest du Grundseite ⋅ Höhe. Dreieck und Trapez sind die Hälfte von einem Parallelogramm.'
export const ZIEL_SCHRAEG = 'tv-6-4-schraeg'

/* ---------- Figuren ---------- */
export type SchraegForm = 'para' | 'dreieck' | 'trapez'
export interface SchraegBild {
  art: 'schraeg'
  form: SchraegForm
  L: string
  /** So lang ist der Buchstabe gezeichnet (nur ein Beispiel) */
  n: number
  /** Grundseite: a ⋅ L + z */
  g: Mass
  /** Trapez: die andere parallele Seite */
  p?: Mass
  h: number
  /** So weit liegt die Ecke gegenüber der Grundseite seitlich (nur gezeichnet) */
  s: number
  /** Länge der schrägen Seite, falls sie angeschrieben ist */
  c?: number
  /** Die Höhe ist nicht eingezeichnet */
  ohneHoehe?: boolean
  /** Das schräge Stück ist abgeschnitten, eine andere Farbe */
  schnitt?: boolean
  /** Das Stück liegt schon auf der anderen Seite */
  verschoben?: boolean
  /** Eine zweite gleiche Figur liegt daneben */
  zweite?: boolean
  /** Platz für die zweite Figur ist reserviert */
  feldZwei?: boolean
  /** Mehrere Figuren im gleichen Massstab: So gross ist die Zeichenfläche mindestens */
  rahmen?: { b: number; h: number }
  /** Die Höhe leuchtet */
  hell?: boolean
  term?: string
  wert?: string
}
/** Vier kleine Figuren A bis D. hell: diese sind gewählt */
export interface MehrereBild { art: 'mehrere'; figuren: SchraegBild[]; hell?: number[]; term?: string }

export const mass = (m: Mass, L: string) => teil(m.a, m.z, L)
export const plus = (x: Mass, y: Mass): Mass => ({ a: x.a + y.a, z: x.z + y.z })
/** Grundseite des Parallelogramms aus zwei gleichen Figuren (beim Parallelogramm: seine eigene) */
export const ganzeSeite = (f: SchraegBild): Mass => (f.form === 'trapez' ? plus(f.g, f.p!) : f.g)
export const flaecheVon = (f: SchraegBild): Mass => { const m = ganzeSeite(f), d = f.form === 'para' ? 1 : 2; return { a: (m.a * f.h) / d, z: (m.z * f.h) / d } }
export const flaechenTerm = (f: SchraegBild) => mass(flaecheVon(f), f.L)
const doppelt = (f: SchraegBild) => { const m = ganzeSeite(f); return teil(m.a * f.h, m.z * f.h, f.L) }

type Mehr = Partial<Omit<SchraegBild, 'art' | 'form' | 'L' | 'g' | 'p' | 'h'>>
/** Gezeichnete Länge einer Seite */
export const gezeichnet = (f: SchraegBild, x?: Mass) => (x ? x.a * f.n + x.z : 0)
/** Der Buchstabe ist so lang gezeichnet, dass die Grundseite immer etwa gleich lang ist */
const lang = (m: Mass, ziel: number) => Math.max(1.4, (ziel - m.z) / m.a)
/** Mit angeschriebener schräger Seite passt die Zeichnung genau dazu */
const seitlich = (h: number, c?: number) => (c ? Math.sqrt(c * c - h * h) : 2)
export const para = (L: string, g: Mass, h: number, mehr: Mehr = {}): SchraegBild => ({ art: 'schraeg', form: 'para', L, n: lang(g, 7), g, h, s: seitlich(h, mehr.c), ...mehr })
export const dreieck = (L: string, g: Mass, h: number, mehr: Mehr = {}): SchraegBild => ({ art: 'schraeg', form: 'dreieck', L, n: lang(g, 7), g, h, s: seitlich(h, mehr.c), ...mehr })
export const trapez = (L: string, g: Mass, p: Mass, h: number, mehr: Mehr = {}): SchraegBild => ({ art: 'schraeg', form: 'trapez', L, n: lang(g, 6.5), g, p, h, s: seitlich(h, mehr.c) / (mehr.c ? 1 : 1.6), ...mehr })
const m = (a: number, z = 0): Mass => ({ a, z })

/** Gleicher Massstab: Der Buchstabe ist in allen Figuren gleich lang gezeichnet */
function gleicherMassstab(l: SchraegBild[]): SchraegBild[] {
  const n = Math.min(...l.map((f) => lang(f.g, 6))), g = l.map((f) => ({ ...f, n }))
  const rahmen = { b: Math.max(...g.map((f) => Math.max(gezeichnet(f, f.g), f.s + gezeichnet(f, f.form === 'para' ? f.g : f.p)))), h: Math.max(...g.map((f) => f.h)) }
  return g.map((f) => ({ ...f, rahmen }))
}

/* ---------- Aufgaben ---------- */
type Fallen = [string, string][]
const NAME = { para: 'das Parallelogramm', dreieck: 'das Dreieck', trapez: 'das Trapez' }
const HOEHE = 'Die Höhe steht senkrecht auf der Grundseite.'
/** Typische falsche Flächen. doppelt: gesucht ist das Parallelogramm aus zwei Figuren */
function schraegFallen(f: SchraegBild, zwei = false): Fallen {
  const { L, h, g, c } = f, s = ganzeSeite(f), r = zwei ? doppelt(f) : flaechenTerm(f), halb = f.form !== 'para', t = (x: Mass) => mass(x, L), nurErste = `Die Höhe gilt für die ganze Grundseite, auch für die ${s.z}.`
  const l: Fallen = [
    ...(halb && !zwei ? [[doppelt(f), `So gross ist das Parallelogramm. Wie viele gleiche ${f.form === 'dreieck' ? 'Dreiecke' : 'Trapeze'} stecken darin?`]] as Fallen : []),
    ...(halb && !zwei && s.z ? [[t(m((s.a * h) / 2, s.z * h)), 'Halbiere beide Teile, auch die Zahl ohne Buchstaben.'], [t(m(s.a * h, (s.z * h) / 2)), 'Halbiere beide Teile, auch die Zahl mit dem Buchstaben.']] as Fallen : []),
    ...(halb && zwei ? [[flaechenTerm(f), 'So gross ist nur eine der beiden Figuren.']] as Fallen : []),
    ...(s.z ? [[t(m(s.a * h, s.z)), nurErste], [t(m((s.a * h) / 2, s.z)), nurErste]] as Fallen : []),
    ...(f.form === 'trapez' ? [[t(m(g.a * h, g.z * h)), 'Hier zählt auch die andere parallele Seite.'], [t(m(f.p!.a * h, f.p!.z * h)), 'Hier zählt auch die andere parallele Seite.']] as Fallen : []),
    ...(c ? [[t(m((s.a * c) / (halb ? 2 : 1), (s.z * c) / (halb ? 2 : 1))), `Du hast mit der schrägen Seite gerechnet. ${HOEHE}`], [t(m(s.a * c, s.z * c)), `Du hast mit der schrägen Seite gerechnet. ${HOEHE}`]] as Fallen : []),
    ...(halb ? [] : [[t(m((s.a * h) / 2, (s.z * h) / 2)), 'Beim Parallelogramm halbierst du nicht. Es wird ein ganzes Rechteck.']] as Fallen),
    [t(m(s.a, s.z + h)), 'Du hast zusammengezählt. Bei der Fläche rechnest du Grundseite ⋅ Höhe.'],
    [t(s), 'Das ist nur eine Länge. Für die Fläche rechnest du auch ⋅ Höhe.'],
    [t(m(2 * s.a, 2 * s.z + 2 * (c ?? h))), 'Du hast einen Umfang berechnet. Gesucht ist die Fläche.'],
  ]
  return l.filter(([x], i) => x !== r && !/\./.test(x) && l.findIndex((y) => y[0] === x) === i)
}
const klammer = (x: Mass, L: string) => (x.z ? `(${mass(x, L)})` : mass(x, L))
/** «3(n+2) = 3n+6» oder, ohne Zahl in der Grundseite, in Worten */
const rechnung = (f: SchraegBild) => { const s = ganzeSeite(f); return s.z ? `${f.h}${klammer(s, f.L)} = ${doppelt(f)}` : `Grundseite ${mass(s, f.L)}, Höhe ${f.h}: ${doppelt(f)}` }
type TMehr = { rede?: string; text?: string; bild?: FigurAufgabe['bild']; geloest?: FigurAufgabe['geloest']; hinweise?: string[] }
function flaeche(f: SchraegBild, mehr: TMehr = {}): FigurAufgabe {
  const r = flaechenTerm(f), para = f.form === 'para', eins = f.form === 'dreieck'
  return { art: 'term', bild: f, geloest: { ...f, term: `Fläche: ${r}` }, text: `Wie gross ist ${NAME[f.form]}? Schreibe die Fläche als Term.`, richtig: r, fallen: schraegFallen(f), tipp: para ? 'Rechne Grundseite ⋅ Höhe.' : `Rechne zuerst das Parallelogramm aus zwei gleichen Figuren.`,
    hinweise: para ? ['Welche Länge ist die Grundseite, und welche ist die Höhe?', ganzeSeite(f).z ? 'Rechne Grundseite ⋅ Höhe. Die Höhe gilt für beide Teile der Grundseite.' : 'Rechne Grundseite ⋅ Höhe. Schreibe die Zahl vor den Buchstaben.'] : [eins ? 'Wie gross ist das Parallelogramm aus zwei gleichen Dreiecken?' : 'Wie lang ist die Grundseite, wenn zwei gleiche Trapeze nebeneinander liegen?', eins ? 'Rechne Grundseite ⋅ Höhe und nimm davon die Hälfte.' : 'Zähle beide parallelen Seiten zusammen. Rechne ⋅ Höhe und nimm die Hälfte.'],
    danach: para ? rechnung(f) : `${rechnung(f)}, die Hälfte: ${r}`, ...mehr }
}
const satz = (bild: FigurAufgabe['bild'], text: string, muster: string, rede?: string): FigurAufgabe => ({ art: 'satz', rede, bild, text, tipp: '', hinweise: [], danach: '', muster })
const buchstaben = (r: Zufall) => r.mischen(['a', 'x', 'n'])

/* ═══════ Station 1: Schräges Stück verschieben (gleiches Parallelogramm wie die Theorie) ═══════ */
const schieben = (f: SchraegBild, rede?: string): FigurAufgabe => ({ art: 'schieben', rede, bild: { ...f, schnitt: true, verschoben: undefined }, geloest: { ...f, schnitt: true, verschoben: true }, text: 'Zieh das orange Stück an den Ort, wo ein Rechteck entsteht.', tipp: 'Das ist noch kein Rechteck. Wo passt die schräge Seite vom Stück genau an?', hinweise: ['Ein Rechteck hat keine schrägen Seiten.', 'Die zwei schrägen Seiten müssen genau aufeinander liegen.'], danach: 'Jetzt ist es ein Rechteck. Die Fläche ist gleich geblieben.' })
function verschieben(r: Zufall, niveau: Niveau): FigurStation {
  const h = r.int(2, 5), eins = para('n', m(1), h), fertig = { schnitt: true, verschoben: true }, [L, M] = r.mischen(['a', 'x'])
  const [z, k] = r.wahl(kombis([[2, 5], [2, 6]], (x, y) => x !== y && y !== h)), zwei = para(L, m(1, z), k)
  const nachher = (f: SchraegBild, mehr: TMehr = {}) => flaeche(f, { bild: { ...f, ...fertig }, geloest: { ...f, ...fertig, term: `Fläche: ${flaechenTerm(f)}` }, ...mehr })
  const aufgaben = [
    schieben(eins),
    nachher(eins, { text: 'Das Rechteck ist gleich gross wie das Parallelogramm. Schreibe die Fläche als Term.', hinweise: ['Wie lang und wie breit ist das Rechteck?', 'Rechne Länge ⋅ Breite. Schreibe die Zahl vor den Buchstaben.'] }),
    schieben(zwei, `Das ist ein neues Parallelogramm. Seine Grundseite ist ${mass(zwei.g, L)}.`),
    nachher(zwei),
  ]
  const [a, j, q] = r.wahl(kombis([[2, 4], [2, 6], [1, 4]], (_, y, w) => y !== h && y !== k && w !== z)), drei = para(M, niveau === 'schwer' ? m(a, q) : m(a), j)
  aufgaben.push(flaeche(drei, { rede: 'Hier rechnest du, ohne das Stück zu verschieben.' }))
  if (niveau === 'schwer') aufgaben.push(satz({ ...eins, schnitt: true }, 'Warum ist das Rechteck gleich gross wie das Parallelogramm? Erkläre es in einem Satz.', 'Das Stück wird nur an einen anderen Ort geschoben, darum kommt nichts dazu und es geht nichts verloren.', 'Hier siehst du noch einmal das erste Parallelogramm.'))
  return { schraeg: { h }, rede: `Das ist das Parallelogramm aus der Theorie. Die Grundseite ist n, die Höhe ist ${h}. Ein schräges Stück ist schon abgeschnitten.`, bildText: 'Ein Parallelogramm mit einem abgeschnittenen Stück', aufgaben, lob: 'Merke dir: Beim Parallelogramm rechnest du Grundseite ⋅ Höhe.' }
}

/* ═══════ Station 2: Verdoppeln und halbieren ═══════ */
function klappen(r: Zufall, f: SchraegBild, text: string, l: [string, string][], danach: string, hinweise: string[], rede?: string): FigurAufgabe {
  const g = r.mischen(l)
  return { art: 'klappen', rede, bild: { ...f, feldZwei: true }, geloest: { ...f, feldZwei: true, zweite: true }, text, antworten: g.map((x) => x[0]), richtig: g.findIndex((x) => !x[1]), tipps: g.map((x) => x[1]), tipp: 'Schau dir die ganze Figur noch einmal an.', hinweise, danach }
}
/** Zuerst das Parallelogramm aus zwei Figuren, dann eine davon */
const beide = (f: SchraegBild): FigurAufgabe[] => {
  const ganz = { ...f, feldZwei: true, zweite: true }, d = doppelt(f), r = flaechenTerm(f), n = f.form === 'dreieck' ? 'Dreieck' : 'Trapez'
  return [
    { art: 'term', bild: ganz, geloest: { ...ganz, term: `Parallelogramm: ${d}` }, text: 'Wie gross ist das ganze Parallelogramm?', richtig: d, fallen: schraegFallen(f, true), tipp: 'Rechne Grundseite ⋅ Höhe vom ganzen Parallelogramm.', hinweise: ['Wie lang ist die Grundseite vom ganzen Parallelogramm?', ganzeSeite(f).z ? 'Rechne Grundseite ⋅ Höhe. Die Höhe gilt für beide Teile der Grundseite.' : 'Rechne Grundseite ⋅ Höhe.'], danach: rechnung(f) },
    { ...flaeche(f), bild: { ...ganz, term: `Parallelogramm: ${d}` }, geloest: { ...ganz, term: `${n}: ${r}` }, text: `Wie gross ist ein ${n} allein?`, tipp: `Wie viele gleiche ${n === 'Dreieck' ? 'Dreiecke' : 'Trapeze'} stecken im Parallelogramm?`, hinweise: ['Wie viele gleiche Figuren siehst du?', 'Nimm die Hälfte vom Parallelogramm.'], danach: `Die Hälfte von ${d}: ${r}` } as FigurAufgabe,
  ]
}
function verdoppeln(r: Zufall, niveau: Niveau): FigurStation {
  const [L, M] = buchstaben(r), schwer = niveau === 'schwer'
  const [k, h, q] = r.wahl(kombis([[1, 2], [2, 6], [1, 3]], (x, y) => x * y < 11)), d = dreieck(L, schwer ? m(2, 2 * q) : m(2 * k), h)
  const [z, j] = r.wahl(kombis([[1, 6], [2, 6]], (x, y) => (x * y) % 2 === 0 && x !== y && y !== h)), t = trapez(M, m(1, z), m(1), j), s = mass(ganzeSeite(t), M)
  const aufgaben: FigurAufgabe[] = [
    klappen(r, d, 'Tippe auf das Dreieck, dann kommt ein zweites gleiches dazu. Was entsteht?', [['Ein Parallelogramm, das Dreieck ist die Hälfte davon.', ''], ['Ein Parallelogramm, das Dreieck ist ein Drittel davon.', 'Zähle, wie viele gleiche Dreiecke du siehst.'], ['Ein Rechteck, das Dreieck ist die Hälfte davon.', 'Schau dir die Ecken an. Sind es rechte Winkel?'], ['Ein grösseres Dreieck, das kleine ist die Hälfte davon.', 'Zähle die Ecken der ganzen Figur.']], 'Zwei gleiche Dreiecke ergeben ein Parallelogramm.', ['Wie viele Ecken hat die ganze Figur?', 'Welche Seiten der ganzen Figur sind parallel?']),
    ...beide(d),
    klappen(r, t, 'Tippe auf das Trapez, dann kommt ein zweites gleiches dazu. Wie lang ist die Grundseite vom ganzen Parallelogramm?', [[s, ''], [mass(t.g, M), 'So lang ist nur die Grundseite vom ersten Trapez.'], [teil(2, 2 * z, M), 'Das zweite Trapez liegt umgekehrt. Welche Seite liegt bei ihm auf der Grundlinie?'], [`2${M}`, `Eine der beiden Seiten ist um ${z} länger.`]], `${mass(t.g, M)} und ${M} zusammen: ${s}`, ['Welche zwei Seiten liegen nebeneinander auf der Grundlinie?', 'Zähle die beiden parallelen Seiten vom Trapez zusammen.'], `Das ist ein Trapez. Seine parallelen Seiten sind ${mass(t.g, M)} und ${M}.`),
    ...beide(t),
  ]
  if (schwer) {
    const [y, w] = r.wahl(kombis([[1, 6], [2, 8]], (x, v) => (x * v) % 2 === 0 && x !== v && x !== z && v !== j)), u = trapez(L, m(1, y), m(1), w)
    aufgaben.push(
      flaeche(u, { rede: 'Dieses Trapez ist nur beschrieben. Zeichne es auf ein Blatt, wenn es dir hilft.', bild: { art: 'angaben', zeilen: [`Trapez: Die parallelen Seiten sind ${L} und ${mass(u.g, L)}.`, `Die Höhe ist ${w}.`] } }),
      satz({ ...d, feldZwei: true, zweite: true }, 'Warum musst du beim Dreieck halbieren? Erkläre es in einem Satz.', 'Grundseite ⋅ Höhe ist die Fläche vom Parallelogramm, und darin stecken zwei gleiche Dreiecke.', 'Hier siehst du noch einmal die beiden Dreiecke.'),
    )
  }
  return { rede: `Das ist ein Dreieck. Seine Grundseite ist ${mass(d.g, L)}, seine Höhe ist ${h}.`, bildText: 'Eine Figur, zu der eine zweite gleiche dazukommt', aufgaben, lob: 'Merke dir: Rechne zuerst das ganze Parallelogramm und nimm dann die Hälfte.' }
}

/* ═══════ Station 3: Welche Länge ist die Höhe? ═══════ */
/** Linien zum Antippen: 0 Grundseite, 1 schräge Seite, 2 Höhe, 3 die andere parallele Seite */
export const LINIEN = ['Grundseite', 'schräge Seite', 'Höhe', 'parallele Seite'] as const
const hoeheFinden = (f: SchraegBild, rede?: string): FigurAufgabe => ({ art: 'hoehe', rede, bild: f, geloest: { ...f, hell: true }, text: 'Tippe die Linie an, die die Höhe zeigt.', richtig: 2, tipps: ['Das ist die Grundseite. Welche Linie steht senkrecht darauf?', `Das ist die schräge Seite. ${HOEHE}`, '', 'Diese Seite ist parallel zur Grundseite. Welche Linie steht senkrecht darauf?'], tipp: HOEHE, hinweise: ['Wo siehst du einen rechten Winkel?', 'Die Höhe steht senkrecht auf der Grundseite. Schräge Seiten sind immer länger als die Höhe.'], danach: `Die Höhe ist ${f.h}, nicht ${f.c}.` })
function hoehe(r: Zufall, niveau: Niveau): FigurStation {
  const [L, M, N] = buchstaben(r), schwer = niveau === 'schwer'
  const [a, h, c, z] = r.wahl(kombis([[1, 3], [3, 5], [4, 7], [2, 4]], (_, y, w, q) => w > y && w < y + 3 && q !== y)), p = para(L, schwer ? m(a, z) : m(a), h, { c })
  const [k, j, e] = r.wahl(kombis([[1, 2], [3, 5], [5, 8]], (_, y, w) => w > y + 1 && w < y + 4 && y !== h))
  /* Schwer: Die Höhe liegt ausserhalb vom Dreieck */
  const d = dreieck(M, m(2 * k), j, schwer ? { c: Math.max(e, j + 3), n: 2 / k } : { c: e })
  const mit = (f: SchraegBild) => flaeche(f, { bild: { ...f, hell: true }, geloest: { ...f, hell: true, term: `Fläche: ${flaechenTerm(f)}` } })
  const leuchtet = 'Bei diesem Trapez leuchtet die Höhe schon.'
  const aufgaben: FigurAufgabe[] = [hoeheFinden(p), mit(p), hoeheFinden(d, schwer ? 'Bei diesem Dreieck liegt eine Linie ausserhalb.' : 'Das ist eine neue Figur.'), mit(d)]
  const [y, w, v] = r.wahl(kombis([[1, 6], [3, 5], [4, 7]], (q, o, i) => (q * o) % 2 === 0 && i === o + 1 && o !== j)), t = trapez(N, m(1, y), m(1), w, { c: v })
  if (!schwer) aufgaben.push({ ...mit(t), rede: leuchtet })
  else {
    const f = para(N, m(2, 2 * r.int(1, 3)), w, { c: v })
    aufgaben.push(
      flaeche(f, { rede: 'Dieses Parallelogramm ist nur beschrieben. Zeichne es auf ein Blatt, wenn es dir hilft.', bild: { art: 'angaben', zeilen: [`Parallelogramm: Die Grundseite ist ${mass(f.g, N)}.`, `Die schräge Seite ist ${v}.`, `Die Höhe ist ${w}.`] } }),
      satz({ ...p, hell: true }, 'Woran erkennst du die Höhe? Erkläre es in einem Satz.', 'Die Höhe steht senkrecht auf der Grundseite, dort ist ein rechter Winkel.', 'Hier siehst du noch einmal das erste Parallelogramm.'),
    )
  }
  return { rede: 'Bei diesem Parallelogramm sind drei Längen angeschrieben. Für die Fläche brauchst du nur zwei davon.', bildText: 'Eine Figur mit Grundseite, schräger Seite und Höhe', aufgaben, lob: `Merke dir: ${HOEHE}` }
}

/* ═══════ Station 4: Gleich gross ═══════ */
export const BUCHSTABEN = ['A', 'B', 'C', 'D']
function gleichGross(r: Zufall, niveau: Niveau): FigurStation {
  const [L, M] = buchstaben(r), schwer = niveau === 'schwer'
  const runde = (figuren: SchraegBild[], rede?: string): FigurAufgabe[] => {
    const l = r.mischen(gleicherMassstab(figuren).map((f, i) => ({ f, i }))), paar = l.flatMap((x, i) => (x.i < 2 ? [i] : [])), bild: MehrereBild = { art: 'mehrere', figuren: l.map((x) => x.f) }, [x, y] = paar, t = flaechenTerm(figuren[0]), dreh = figuren[0].form === 'para' ? figuren[1] : figuren[0]
    return [
      { art: 'zwei', rede, bild, geloest: { ...bild, hell: paar }, text: 'Zwei von diesen Figuren haben dieselbe Fläche. Tippe sie an.', richtig: paar, tipp: 'Diese zwei sind nicht gleich gross. Rechne jede Fläche einzeln aus.', hinweise: ['Rechne bei jeder Figur Grundseite ⋅ Höhe.', 'Dreieck und Trapez sind die Hälfte von einem Parallelogramm.'], danach: `Die Figuren ${BUCHSTABEN[x]} und ${BUCHSTABEN[y]} sind gleich gross.` },
      { ...flaeche(dreh), bild: { ...bild, hell: paar }, geloest: { ...bild, hell: paar, term: `Fläche: ${t}` }, text: `Wie gross ist die Fläche von ${BUCHSTABEN[x]} und von ${BUCHSTABEN[y]}? Es ist zweimal derselbe Term.`, hinweise: ['Beginne mit dem Parallelogramm. Dort musst du nicht halbieren.', 'Rechne beim Parallelogramm Grundseite ⋅ Höhe.'], danach: `Beide haben die Fläche ${t}.` } as FigurAufgabe,
    ]
  }
  const [k, h, j] = r.wahl(kombis([[1, 2], [2, 6], [2, 6]], (_, y, w) => y !== w && w !== 2 * y))
  const eins = [dreieck(L, m(2 * k), h), para(L, m(k), h), para(L, m(2 * k), h), dreieck(L, m(2 * k), j)]
  const [z, g] = r.wahl(kombis([[1, 3], [2, 6]], () => true))
  const zwei = schwer ? [dreieck(M, m(2, 2 * z), g), para(M, m(1, z), g), trapez(M, m(1, z * 2), m(1, z), 2 * Math.ceil(g / 2)), para(M, m(1, 2 * z), g)] : [trapez(M, m(1, 2 * z), m(1), g), para(M, m(1, z), g), para(M, m(1, 2 * z), g), dreieck(M, m(2), g)]
  const aufgaben = [...runde(eins), ...runde(zwei, `Das sind vier neue Figuren mit der Länge ${M}.`)]
  if (schwer) aufgaben.push(satz({ art: 'mehrere', figuren: gleicherMassstab([eins[0], eins[1]]) }, 'Warum sind Dreieck und Parallelogramm gleich gross, obwohl die Grundseiten verschieden sind? Erkläre es.', 'Die Grundseite vom Dreieck ist doppelt so lang, dafür ist ein Dreieck nur die Hälfte vom Parallelogramm.', 'Hier siehst du noch einmal zwei Figuren vom Anfang.'))
  return { rede: 'Hier siehst du vier Figuren. Bei jeder sind die Grundseite und die Höhe angeschrieben.', bildText: 'Vier Figuren mit Grundseite und Höhe', aufgaben, lob: 'Merke dir: Verschiedene Figuren können gleich gross sein.' }
}

export const STATIONEN_SCHRAEG: { id: string; titel: string; bau: (r: Zufall, n: Niveau) => FigurStation }[] = [
  { id: 'sf1', titel: 'Schräges Stück verschieben', bau: verschieben },
  { id: 'sf2', titel: 'Verdoppeln und halbieren', bau: verdoppeln },
  { id: 'sf3', titel: 'Welche Länge ist die Höhe?', bau: hoehe },
  { id: 'sf4', titel: 'Gleich gross', bau: gleichGross },
]

/* ═══════ Lernkontrolle: zwei Aufgaben, nur mittel und schwer ═══════ */
export function kontrolleSchraeg(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  if (niveau === 'leicht') return []
  const r = zufall(hash(`${wurzel}|mischenS2L4S|${samen}`)), nr = hash(`${wurzel}#kontrolleS2L4S#${samen}`) + platz, nimm = (l: number[][]) => r.mischen(l)[nr % l.length]
  const L = ['n', 'x', 'a'][nr % 3], M = ['x', 'a', 'n'][nr % 3]
  const worte = (f: SchraegBild) => f.form === 'trapez' ? `Ein Trapez hat die parallelen Seiten ${mass(f.p!, f.L)} und ${mass(f.g, f.L)} und die Höhe ${f.h}.` : `Ein ${f.form === 'para' ? 'Parallelogramm' : 'Dreieck'} hat die Grundseite ${mass(f.g, f.L)}${f.c ? `, die schräge Seite ${f.c}` : ''} und die Höhe ${f.h}.`
  const erst = (f: SchraegBild) => (f.form === 'trapez' ? `Beginne mit den parallelen Seiten: ${mass(f.p!, f.L)} und ${mass(f.g, f.L)} zusammen.` : `Beginne mit ${f.h}${klammer(ganzeSeite(f), f.L).replace(/^(?=\d)/, ' ⋅ ')}${f.form === 'dreieck' ? '. Das ist das Parallelogramm.' : '.'}`)
  const regel = (f: SchraegBild) => (f.form === 'para' ? 'Rechne Grundseite ⋅ Höhe.' : f.form === 'dreieck' ? 'Rechne Grundseite ⋅ Höhe und nimm davon die Hälfte.' : 'Zähle die parallelen Seiten zusammen. Rechne ⋅ Höhe und nimm die Hälfte.')
  const term = (f: SchraegBild): AufgabeTeil => ({ frage: `${worte(f)} Wie heisst der Term für die Fläche?`, art: 'term', etikett: 'Term:', richtig: flaechenTerm(f), hinweise: [f.c ? 'Welche zwei Längen brauchst du für die Fläche?' : f.form === 'para' ? 'Welches Rechteck ist gleich gross?' : 'Welches Parallelogramm ist doppelt so gross?', regel(f), erst(f)], fehler: schraegFallen(f).map(([antwort, text]) => ({ antwort, text })) })
  const wert = (f: SchraegBild, n: number): AufgabeTeil => { const { a, z } = flaecheVon(f), v = a * n + z, halb = f.form !== 'para'; return { frage: `${worte(f)} Wie gross ist die Fläche für ${f.L} = ${n}?`, art: 'zahl', etikett: 'Fläche:', richtig: String(v), hinweise: ['Wie heisst der Term für die Fläche?', `Setze die Zahl für ${f.L} ein. ${regel(f)}`, f.form === 'trapez' ? `Beginne mit den parallelen Seiten: ${f.p!.a * n + f.p!.z} und ${f.g.a * n + f.g.z}.` : `Die Grundseite ist dann ${f.g.a * n + f.g.z} lang.`], fehler: Object.entries(fallen(v, [...(halb ? [[2 * v, `So gross ist das Parallelogramm. Wie viele gleiche ${f.form === 'dreieck' ? 'Dreiecke' : 'Trapeze'} stecken darin?`]] as [number, string][] : [[v / 2, 'Beim Parallelogramm halbierst du nicht.']] as [number, string][]), [f.g.a * n + f.g.z + f.h, 'Du hast zusammengezählt. Bei der Fläche rechnest du Grundseite ⋅ Höhe.'], [(f.g.a * n) * f.h / (halb ? 2 : 1) + f.g.z, 'Die Höhe gilt für die ganze Grundseite.'], ...(f.form === 'trapez' ? [[(f.g.a * n + f.g.z) * f.h, 'Hier zählt auch die andere parallele Seite.']] as [number, string][] : [])])).filter(([x]) => Number.isInteger(Number(x))).map(([antwort, text]) => ({ antwort, text })) } }
  if (niveau === 'mittel') {
    const [z, h] = nimm(kombis([[2, 9], [2, 9]], (x, y) => x !== y)), [k, j] = nimm(kombis([[1, 5], [3, 9]], (x, y) => x !== y)), [a, i, c, n] = nimm(kombis([[2, 4], [3, 7], [4, 9], [4, 9]], (x, y, w, q) => w > y && w < y + 3 && verschieden(x, y, w, q))), [b, e, l] = nimm(kombis([[1, 3], [3, 9], [4, 9]], (x, y, w) => verschieden(2 * x, y, w)))
    return [
      { id: 'k7', station: 'sf1', lernziel: ZIEL_SCHRAEG, titel: 'Fläche als Term', teile: [term(para(L, m(1, z), h)), term(dreieck(M, m(2 * k), j))] },
      { id: 'k8', station: 'sf3', lernziel: ZIEL_SCHRAEG, titel: 'Die richtigen Längen', teile: [term(para(M, m(a), i, { c })), wert(dreieck(L, m(2 * b), e), l || n)] },
    ]
  }
  const [q, h] = nimm(kombis([[1, 6], [2, 8]], (x, y) => 2 * x !== y)), [z, j] = nimm(kombis([[1, 8], [2, 9]], (x, y) => (x * y) % 2 === 0 && x !== y)), [y, i, n] = nimm(kombis([[1, 6], [2, 8], [4, 9]], (x, w, v) => (x * w) % 2 === 0 && verschieden(x, w, v))), [k, l, w] = nimm(kombis([[1, 3], [3, 8], [3, 9]], (x, v, u) => verschieden(2 * x, v, u) && x * v !== u)), F = k * l * w
  return [
    { id: 'k7', station: 'sf2', lernziel: ZIEL_SCHRAEG, titel: 'Fläche als Term', teile: [term(dreieck(L, m(2, 2 * q), h)), term(trapez(M, m(1, z), m(1), j))] },
    { id: 'k8', station: 'sf2', lernziel: ZIEL_SCHRAEG, titel: 'Fläche ausrechnen und zurück', teile: [
      wert(trapez(L, m(1, y), m(1), i), n),
      { frage: `Ein Dreieck hat die Grundseite ${2 * k}${M} und die Höhe ${l}. Seine Fläche ist ${F}. Wie lang ist ${M}?`, art: 'zahl', etikett: `${M} =`, richtig: String(w), hinweise: ['Wie heisst der Term für die Fläche?', `Teile die Fläche durch die Zahl vor ${M} im Term.`, `Das Parallelogramm aus zwei Dreiecken hat die Fläche ${2 * F}.`], fehler: Object.entries(fallen(w, [[2 * k * w, `So lang ist die ganze Grundseite. Gesucht ist nur ${M}.`], [w * k, `So lang ist die halbe Grundseite. Gesucht ist nur ${M}.`], [k * l, `Das ist die Zahl vor ${M} im Term.`], [F, 'Das ist die ganze Fläche.'], [w / 2, 'Beim Dreieck ist die Fläche die Hälfte von Grundseite ⋅ Höhe.']].filter(([x]) => Number.isInteger(x)) as [number, string][])).map(([antwort, text]) => ({ antwort, text })) },
    ] },
  ]
}
