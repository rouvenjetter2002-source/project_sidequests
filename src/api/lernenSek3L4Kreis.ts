/* 3. Sek, Lektion 4 «Flächen und Körper». Schritt 2: Kreis und Halbkreis.
   In einen Kreis passen drei Quadrate mit der Seite r und noch ein kleines Stück: genau π Stück. π bleibt im Term stehen. */
import type { KontrollAufgabe } from './lernenL1'
import { NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { mische } from './lernenSek3L2'
import { planZeilen, rechteckForm, satzL4, term, termTeil, type PlanBild, type PlanForm, type PlanL4, type PlanText, type RaumAufgabe, type RaumStation } from './lernenSek3L4'
import { hash, zufall } from './plaettchen'

export const ZIEL_KREIS = 'tv-6-4-kreis'
export const MERKSATZ_KREIS = 'Ein Kreis mit dem Radius r hat die Fläche πr². π ist etwas mehr als 3 und bleibt im Term stehen. Ein Halbkreis ist die Hälfte: πr²:2.'
/** r: Radius für die Rechnung mit Zahlen */
export interface KreisDaten { r: number; r2: number }

/* ---------- Bilder ---------- */
const z = (x: number) => +x.toFixed(1)
export const kreisForm = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`
/** Halbkreis, die gerade Seite liegt auf der Höhe y */
export const halbForm = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0Z`
/** Viertelkreis mit der Ecke (x, y), er geht nach rechts und nach oben */
const viertelForm = (x: number, y: number, r: number) => `M${x} ${y}V${y - r}a${r} ${r} 0 0 1 ${r} ${r}Z`
/** Stück vom Kreis ab dem Winkel von, bog lang (beides im Bogenmass) */
function sektor(x: number, y: number, r: number, von: number, bog: number): string {
  const p = (w: number) => `${z(x + r * Math.sin(w))} ${z(y - r * Math.cos(w))}`
  return `M${x} ${y}L${p(von)}A${r} ${r} 0 ${bog > Math.PI ? 1 : 0} 1 ${p(von + bog)}Z`
}
const radius = (x: number, y: number, r: number, t: string): { f: PlanForm; t: PlanText } => ({ f: { d: `M${x} ${y}h${r}`, f: 'masslinie' }, t: { x: x + r / 2, y: y - 14, t } })
/** Ein Kreis mit seinem Radius */
export function kreisBild(r: string, titel?: string): PlanBild {
  const m = radius(120, 110, 90, r)
  return { art: 'plan', w: 240, h: 216, formen: [{ d: kreisForm(120, 110, 90), f: 'a' }, m.f], texte: [m.t], ...(titel ? { titel } : {}) }
}
/** v Quadrate mit der Seite r und wie viel vom Kreis sie füllen. Jedes Stück im Kreis ist genau so gross wie ein Quadrat */
export function fuellBild(v: number): PlanBild {
  const R = 68, x = 84, y = 84, qx = 210, formen: PlanForm[] = [{ d: kreisForm(x, y, R), f: 'rest' }], texte: PlanText[] = [{ x: qx + R / 2, y: 2, t: 'r', mass: true }, { x: qx - 15, y: 16 + R / 2, t: 'r', mass: true }]
  const f = (i: number) => (['a', 'b', 'c', 'a'] as const)[i]
  for (let i = 0; i < v; i++) {
    const bog = Math.min(2, 2 * Math.PI - 2 * i), qX = qx + (i % 2) * R, qY = 16 + Math.floor(i / 2) * R
    formen.push({ d: sektor(x, y, R, 2 * i, bog), f: f(i) }, { d: rechteckForm(qX, qY, R, R), f: bog < 2 ? 'rest' : f(i) })
    if (bog < 2) formen.push({ d: rechteckForm(qX, qY, z((R * bog) / 2), R), f: f(i) })
    texte.push({ x: qX + R / 2 + (bog < 2 ? 4 : 0), y: qY + R / 2, t: 'r²' })
  }
  return { art: 'plan', w: 360, h: 164, formen, texte }
}
/** Kreis in einem Quadrat aus vier Quadraten mit der Seite r. rest: Der Kreis ist ausgeschnitten */
export function imQuadrat({ r = 'r', seite, netz, rest, titel, unten }: { r?: string; seite?: string; netz?: boolean; rest?: boolean; titel?: string; unten?: string } = {}): PlanBild {
  const m = radius(124, 112, 80, r), formen: PlanForm[] = [{ d: rechteckForm(44, 32, 160, 160), f: rest ? 'a' : 'rest' }, { d: kreisForm(124, 112, 80), f: rest ? 'loch' : 'a' }]
  if (netz) formen.push({ d: 'M124 32v160', f: 'linie' }, { d: 'M44 112h160', f: 'linie' })
  formen.push(m.f)
  return { art: 'plan', w: 240, h: 206, formen, texte: [...(seite ? [{ x: 124, y: 15, t: seite, mass: true }, { x: 20, y: 112, t: seite, mass: true }] : []), m.t], ...(titel ? { titel } : {}), ...(unten ? { unten } : {}) }
}
/** Ein Halbkreis, der Rest vom ganzen Kreis ist nur gestrichelt */
export function halbBild(titel?: string): PlanBild {
  const m = radius(120, 92, 80, 'r')
  return { art: 'plan', w: 240, h: 184, formen: [{ d: kreisForm(120, 92, 80), f: 'rest' }, { d: halbForm(120, 92, 80), f: 'a' }, m.f], texte: [m.t], ...(titel ? { titel } : {}) }
}
type Teil = 'ganz' | 'halb' | 'viertel'
/** Drei Figuren nebeneinander: ganzer Kreis, Halbkreis, Viertelkreis */
const TEIL_ORT: [number, number][] = [[66, 158], [200, 158], [334, 158]]
function teileBild(l: Teil[], fertig = false): PlanBild {
  const formen: PlanForm[] = [], texte: PlanText[] = []
  l.forEach((t, i) => {
    const x = TEIL_ORT[i][0], R = 54, m = t === 'viertel' ? radius(x - 27, 92, R, 'r') : radius(x, t === 'halb' ? 92 : 66, R, 'r')
    formen.push({ d: t === 'ganz' ? kreisForm(x, 66, R) : t === 'halb' ? halbForm(x, 92, R) : viertelForm(x - 27, 92, R), f: (['a', 'b', 'c'] as const)[i] }, m.f)
    texte.push(t === 'ganz' ? m.t : { ...m.t, y: 110 })
    if (fertig) texte.push({ x, y: TEIL_ORT[i][1], t: TEIL_TERM[t] })
  })
  return { art: 'plan', w: 400, h: 190, formen, texte }
}
const TEIL_TERM: Record<Teil, string> = { ganz: 'πr²', halb: 'πr²:2', viertel: 'πr²:4' }
/** Fenster: Rechteck 2r breit und h hoch, darauf ein Halbkreis */
export function fensterBild(h: number, mehr: { titel?: string; teile?: [string, string] } = {}): PlanBild {
  const m = radius(120, 96, 74, 'r')
  return { art: 'plan', w: 250, h: 218, formen: [{ d: halbForm(120, 96, 74), f: 'b' }, { d: rechteckForm(46, 96, 148, 96), f: 'a' }, m.f], ...(mehr.titel ? { titel: mehr.titel } : {}),
    texte: [{ ...m.t, y: 82 }, { x: 214, y: 144, t: String(h), mass: true }, { x: 120, y: 208, t: '2r', mass: true }, ...(mehr.teile ? [{ x: 120, y: 144, t: mehr.teile[0] }, { x: 120, y: 48, t: mehr.teile[1] }] : [])] }
}
/** Sportplatz: Rechteck l lang und 2r breit, an beiden kurzen Seiten ein Halbkreis */
export function platzBild(l: number, mehr: { titel?: string; teile?: [string, string] } = {}): PlanBild {
  const R = 56, x = 80, y = 84, b = 180
  return { art: 'plan', w: 340, h: 162, formen: [{ d: `M${x} ${y - R}a${R} ${R} 0 0 0 0 ${2 * R}Z`, f: 'b' }, { d: `M${x + b} ${y - R}a${R} ${R} 0 0 1 0 ${2 * R}Z`, f: 'b' }, { d: rechteckForm(x, y - R, b, 2 * R), f: 'a' }, { d: `M${x + b} ${y}h${R}`, f: 'masslinie' }], ...(mehr.titel ? { titel: mehr.titel } : {}),
    texte: [{ x: x + b / 2, y: 13, t: String(l), mass: true }, { x: x + b + R / 2 - 2, y: y - 14, t: 'r' }, ...(mehr.teile ? [{ x: x + b / 2, y, t: mehr.teile[0] }] : [])] }
}
/** Quadrat mit der Seite r, ein Viertelkreis fehlt */
const eckBild = (titel?: string): PlanBild => ({ art: 'plan', w: 240, h: 210, formen: [{ d: rechteckForm(44, 32, 160, 160), f: 'a' }, { d: viertelForm(44, 192, 160), f: 'loch' }], texte: [{ x: 124, y: 15, t: 'r', mass: true }, { x: 24, y: 112, t: 'r', mass: true }], ...(titel ? { titel } : {}) })

/* ---------- Aufgaben ---------- */
const HILFE_KREIS = ['Wie oft kommt der Radius in der Formel vor?', 'Schreibe zuerst π, dann den Radius ⋅ den Radius.']
const PI_HILFE = ['Rechne zuerst nur mit dem Radius.', 'Setze den Radius in πr² ein. π bleibt stehen.']
const falschKreis: [string, string][] = [['2πr', 'Das ist der Umfang vom Kreis. Bei der Fläche brauchst du r².'], ['πr', 'Beim Quadrat rechnest du Seite ⋅ Seite. Hier brauchst du r ⋅ r.'], ['4r²', 'So gross ist das ganze Quadrat rund um den Kreis.'], ['2πr²', 'Das wären zwei Kreise.'], ['3r²', 'Es ist etwas mehr als 3. Wie heisst diese Zahl?'], ['r²', 'Das ist nur ein Quadrat. Wie viele davon füllen den Kreis?']]
/** Kreis mit einer Zahl als Radius: 25π */
const mitZahl = (r: number, rede?: string): RaumAufgabe & { art: 'formel' } => term('A', `${r * r}π`, [[`${2 * r}π`, `r² bedeutet ${r} ⋅ ${r}, nicht 2 ⋅ ${r}.`], [`${r}π`, `Der Radius kommt zweimal vor: ${r} ⋅ ${r}.`], [`${r * r}`, 'π fehlt noch. Es bleibt im Term stehen.'], [`${4 * r * r}`, 'So gross ist das ganze Quadrat rund um den Kreis.'], [`${3 * r * r}`, 'π ist nur ungefähr 3. Lass es im Term stehen.'], [`${4 * r * r}π`, 'Der Radius geht nur von der Mitte bis zum Rand. Du brauchst nicht den Durchmesser.']], { bild: kreisBild(String(r)), geloest: kreisBild(String(r), `A = ${r * r}π`), text: `Der Radius ist ${r}. Wie gross ist die Fläche A? Lass π stehen.`, tipp: `Setze ${r} für r in πr² ein.`, hinweise: PI_HILFE, danach: `${r} ⋅ ${r} = ${r * r}, also A = ${r * r}π.`, ...(rede ? { rede } : {}) })
const bruchteil = (r: number, t: 'halb' | 'viertel'): RaumAufgabe & { art: 'formel' } => {
  const n = t === 'halb' ? 2 : 4, A = (r * r) / n, b = (titel?: string): PlanBild => { const m = radius(t === 'halb' ? 120 : 60, 150, t === 'halb' ? 90 : 126, String(r)); return { art: 'plan', w: 240, h: 188, formen: [{ d: t === 'halb' ? halbForm(120, 150, 90) : viertelForm(60, 150, 126), f: 'b' }, m.f], texte: [{ ...m.t, y: 171, mass: true }], ...(titel ? { titel } : {}) } }
  return term('A', `${A}π`, [[`${r * r}π`, 'So gross ist der ganze Kreis.'], [`${(r * r) / (n === 2 ? 4 : 2)}π`, `Welcher Teil vom Kreis ist es? Teile durch ${n}.`], [`${(2 * r) / n}π`, `r² bedeutet ${r} ⋅ ${r}, nicht 2 ⋅ ${r}.`], [`${A}`, 'π fehlt noch. Es bleibt im Term stehen.']], { bild: b(), geloest: b(`A = ${A}π`), text: `${t === 'halb' ? 'Ein Halbkreis' : 'Ein Viertelkreis'} hat den Radius ${r}. Wie gross ist die Fläche A? Lass π stehen.`, tipp: 'Rechne zuerst den ganzen Kreis. Teile dann.', hinweise: ['Wie gross wäre der ganze Kreis?', `Rechne zuerst ${r} ⋅ ${r}. Teile danach.`], danach: `Ganzer Kreis: ${r * r}π. ${n === 2 ? 'Die Hälfte' : 'Ein Viertel'} davon: A = ${A}π.` })
}

/* ═══════ Station 1: Kreis füllen (gleicher Radius wie die Theorie) ═══════ */
function fuellen(r: Zufall, niveau: Niveau): RaumStation {
  const [a, b, c, d] = r.mischen([3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  const regler: RaumAufgabe = { art: 'regler', name: 'Quadrate', von: 1, bilder: [1, 2, 3, 4].map(fuellBild), ziel: 3, zuKlein: 'Im Kreis ist noch Platz für ein ganzes Quadrat.', zuGross: 'Das letzte Quadrat hat nicht mehr ganz Platz.', bild: fuellBild(1), geloest: { ...fuellBild(3), titel: 'etwas mehr als 3r²' }, text: 'Jedes Quadrat hat die Seite r. Wie viele ganze Quadrate haben im Kreis Platz?', tipp: '', hinweise: ['Verschiebe den Regler und schau auf den Kreis.', 'Beim letzten Quadrat bleibt ein Stück ausserhalb.'], danach: 'Drei Quadrate haben Platz, und ein kleines Stück bleibt leer. Genau sind es π Quadrate.' }
  const formel = term('A', 'πr²', falschKreis, { bild: kreisBild('r'), geloest: kreisBild('r', 'A = πr²'), text: 'Ein Quadrat hat die Fläche r². In den Kreis passen genau π davon. Schreibe die Fläche A vom Kreis als Term.', tipp: 'Wie viele Quadrate mit der Fläche r² sind es?', hinweise: HILFE_KREIS, danach: 'π Quadrate mit der Fläche r²: A = πr².' })
  const wahl: RaumAufgabe = { art: 'wahl', bild: imQuadrat({ netz: true, seite: '2r' }), text: 'Der Kreis liegt in einem Quadrat mit der Seite 2r. Was stimmt für die Fläche vom Kreis?', tipp: '', hinweise: ['Aus wie vielen kleinen Quadraten besteht das grosse Quadrat?', 'Füllt der Kreis das grosse Quadrat ganz?'], danach: 'Das grosse Quadrat hat die Fläche 4r². Der Kreis ist kleiner.',
    ...mische(r, [{ text: 'Sie ist kleiner als 4r².', tipp: '' }, { text: 'Sie ist genau 4r².', tipp: 'So gross ist das ganze Quadrat. In den Ecken fehlt etwas.' }, { text: 'Sie ist grösser als 4r².', tipp: 'Der Kreis liegt ganz im Quadrat.' }, { text: 'Sie ist genau 2r².', tipp: 'Der Kreis bedeckt viel mehr als das halbe Quadrat.' }]) }
  const durch = 2 * d, umgekehrt = term('A', `${d * d}π`, [[`${durch * durch}π`, `${durch} ist der Durchmesser. Der Radius ist halb so lang.`], [`${durch}π`, 'Rechne den Radius ⋅ den Radius.'], [`${d}π`, `Der Radius kommt zweimal vor.`], [`${d * d}`, 'π fehlt noch.']], { rede: 'Vorsicht: Jetzt ist etwas anderes angegeben.', bild: { art: 'plan', w: 240, h: 216, formen: [{ d: kreisForm(120, 110, 90), f: 'a' }, { d: 'M30 110h180', f: 'masslinie' }], texte: [{ x: 120, y: 94, t: String(durch) }] }, geloest: kreisBild(String(d), `A = ${d * d}π`), text: `Der Kreis ist ganz ${durch} breit. Wie gross ist die Fläche A? Lass π stehen.`, tipp: 'Wie lang ist der Radius?', hinweise: ['Ist hier der Radius oder der Durchmesser angegeben?', 'Der Radius ist halb so lang wie der Durchmesser.'], danach: `Der Radius ist ${d}. ${d} ⋅ ${d} = ${d * d}, also A = ${d * d}π.` })
  const satz = satzL4(kreisBild(String(b), `A = ${b * b}π`), 'Warum lässt man π im Term stehen und schreibt nicht 3? Erkläre es in einem Satz.', 'π ist etwas grösser als 3, darum wäre das Ergebnis mit 3 nicht genau.')
  return { kreis: { r: c, r2: a }, rede: 'Du vergleichst einen Kreis mit Quadraten.', bildText: 'Ein Kreis und Quadrate mit der Seite r', lob: 'Merke dir: Die Fläche vom Kreis ist πr².',
    aufgaben: niveau === 'leicht' ? [regler, formel, mitZahl(a, 'Jetzt mit einer Zahl.'), mitZahl(b)] : niveau === 'mittel' ? [regler, wahl, formel, mitZahl(a, 'Jetzt mit einer Zahl.')] : [regler, formel, umgekehrt, satz] }
}

/* ═══════ Station 2: Halb und Viertel ═══════ */
function halbViertel(r: Zufall, niveau: Niveau): RaumStation {
  const l = r.mischen<Teil>(['ganz', 'halb', 'viertel']), [a, b, c] = r.mischen([2, 4, 6, 8, 10, 12]), g = r.wahl([6, 8, 10])
  const legen: RaumAufgabe = { art: 'legen', bild: teileBild(l), geloest: teileBild(l, true), orte: TEIL_ORT, richtig: l.map((t) => TEIL_TERM[t]), karten: r.mischen(['πr²', 'πr²:2', 'πr²:4', '2πr']), tipps: l.map((t) => ({ ganz: 'Hier siehst du den ganzen Kreis.', halb: 'Das ist die Hälfte vom Kreis.', viertel: 'Vier solche Stücke geben einen ganzen Kreis.' })[t]), text: 'Lege zu jeder Figur ihre Fläche. Eine Karte bleibt übrig.', tipp: '', hinweise: ['Wie viele gleiche Stücke braucht es für einen ganzen Kreis?', 'Teile die Fläche vom ganzen Kreis durch die Anzahl Stücke.'], danach: 'Halbkreis: πr²:2. Viertelkreis: πr²:4.' }
  const drei = term('A', `${(3 * g * g) / 4}π`, [[`${(g * g) / 4}π`, 'Das ist nur ein Viertel. Hier siehst du drei Viertel.'], [`${g * g}π`, 'So gross ist der ganze Kreis. Ein Viertel fehlt.'], [`${(3 * g * g) / 4}`, 'π fehlt noch.']], { rede: 'Hier fehlt ein Viertel vom Kreis.', bild: { art: 'plan', w: 240, h: 216, formen: [{ d: sektor(120, 110, 90, Math.PI / 2, 1.5 * Math.PI), f: 'a' }, { d: 'M120 110h90', f: 'masslinie' }], texte: [{ x: 165, y: 92, t: String(g), mass: true }] }, geloest: { art: 'plan', w: 240, h: 216, formen: [{ d: sektor(120, 110, 90, Math.PI / 2, 1.5 * Math.PI), f: 'a' }], texte: [], titel: `A = ${(3 * g * g) / 4}π` }, text: `Der Radius ist ${g}. Wie gross ist die farbige Fläche A? Lass π stehen.`, tipp: 'Rechne zuerst ein Viertel aus.', hinweise: ['Wie viele Viertel sind farbig?', `Rechne zuerst ${g} ⋅ ${g}. Teile dann durch 4.`], danach: `Ein Viertel ist ${(g * g) / 4}π. Drei davon: A = ${(3 * g * g) / 4}π.` })
  return { rede: 'Hier siehst du Teile von einem Kreis.', bildText: 'Ein ganzer Kreis, ein Halbkreis und ein Viertelkreis', lob: 'Merke dir: Zuerst der ganze Kreis, dann teilen.',
    aufgaben: niveau === 'leicht' ? [legen, bruchteil(a, 'halb'), bruchteil(b, 'viertel')] : niveau === 'mittel' ? [legen, bruchteil(a, 'halb'), bruchteil(b, 'viertel'), bruchteil(c, 'halb')]
      : [bruchteil(a, 'halb'), bruchteil(b, 'viertel'), drei, satzL4(kreisBild(String(c)), 'Ist der Halbkreis mit dem doppelten Radius gleich gross wie dieser ganze Kreis? Prüfe es und schreibe einen Satz.', `Nein, er ist doppelt so gross, denn mit dem Radius ${2 * c} sind es ${4 * c * c}π:2 = ${2 * c * c}π statt ${c * c}π.`)] }
}

/* ═══════ Station 3: Was übrig bleibt ═══════ */
function rest(r: Zufall, niveau: Niveau): RaumStation {
  const [a, b] = r.mischen([2, 3, 4, 5, 6]), br = r.wahl([8, 10, 12]), kl = r.wahl([2, 3]), L = r.wahl(['a', 'x', 'n']), wer = r.wahl(NAMEN)
  const mitZ = (k: number, rede?: string) => term('A', `${4 * k * k}−${k * k}π`, [[`${k * k}π`, 'Das ist der Kreis. Gesucht ist, was übrig bleibt.'], [`${k * k}−${k * k}π`, `Das Quadrat hat die Seite ${2 * k}, nicht ${k}.`], [`${4 * k * k}+${k * k}π`, 'Der Kreis wird ausgeschnitten. Kommt er dazu, oder fehlt er?'], [`${4 * k * k}−${2 * k}π`, `r² bedeutet ${k} ⋅ ${k}.`], [`${4 * k * k}`, 'Das ist das ganze Quadrat. Der Kreis fehlt noch.'], [`${3 * k * k}π`, 'Eine Zahl mit π und eine Zahl ohne π kann man nicht zusammenfassen.'], [`${4 * k * k}−${4 * k * k}π`, 'Für den Kreis brauchst du den Radius, nicht die ganze Seite.']], { bild: imQuadrat({ r: String(k), seite: String(2 * k), rest: true }), geloest: imQuadrat({ r: String(k), seite: String(2 * k), rest: true, titel: `A = ${4 * k * k}−${k * k}π` }), text: `Aus einem Quadrat mit der Seite ${2 * k} wird ein Kreis ausgeschnitten. Wie gross ist der Rest A? Lass π stehen.`, tipp: 'Rechne zuerst das Quadrat. Ziehe dann den Kreis ab.', hinweise: ['Wie gross ist das Quadrat, wie gross ist der Kreis?', `Beginne mit dem Quadrat: Seite ⋅ Seite.`], danach: `Quadrat: ${4 * k * k}. Kreis: ${k * k}π. A = ${4 * k * k}−${k * k}π.`, ...(rede ? { rede } : {}) })
  const allgemein = term('A', '4r²−πr²', [['2r²−πr²', '2r ⋅ 2r ist nicht 2r². Rechne 2 ⋅ 2 und r ⋅ r.'], ['πr²', 'Das ist der Kreis. Gesucht ist, was übrig bleibt.'], ['4r²+πr²', 'Der Kreis wird ausgeschnitten. Kommt er dazu, oder fehlt er?'], ['r²−πr²', 'Das Quadrat hat die Seite 2r, nicht r.'], ['4r²', 'Das ist das ganze Quadrat. Der Kreis fehlt noch.'], ['4r−πr²', '2r ⋅ 2r: r kommt zweimal vor.'], ['4r²−2πr', '2πr ist der Umfang vom Kreis.']], { bild: imQuadrat({ seite: '2r', rest: true }), geloest: imQuadrat({ seite: '2r', rest: true, titel: 'A = 4r²−πr²' }), text: 'Aus einem Quadrat mit der Seite 2r wird ein Kreis ausgeschnitten. Schreibe den Rest A als Term.', tipp: 'Rechne zuerst das Quadrat. Ziehe dann den Kreis ab.', hinweise: ['Wie gross ist das Quadrat, wie gross ist der Kreis?', 'Rechne 2r ⋅ 2r. Ziehe dann die Fläche vom Kreis ab.'], danach: 'Quadrat: 2r ⋅ 2r = 4r². Kreis: πr². A = 4r²−πr².' })
  const quadrat: RaumAufgabe = { art: 'wahl', bild: imQuadrat({ netz: true, seite: '2r' }), geloest: imQuadrat({ netz: true, seite: '2r', titel: '2r ⋅ 2r = 4r²' }), text: 'Wie gross ist das ganze Quadrat mit der Seite 2r?', tipp: '', hinweise: ['Zähle die kleinen Quadrate im Bild.', 'Jedes kleine Quadrat hat die Fläche r².'], danach: 'Vier Quadrate mit der Fläche r²: 4r².', ...mische(r, [{ text: '4r²', tipp: '' }, { text: '2r²', tipp: 'Zähle die kleinen Quadrate. Sind es wirklich nur zwei?' }, { text: '4r', tipp: 'Bei einer Fläche kommt r zweimal vor.' }, { text: 'πr²', tipp: 'So gross ist der Kreis.' }]) }
  const lochForm = (titel?: string): PlanBild => { const m = radius(160, 98, 40, String(kl)); return { art: 'plan', w: 310, h: 182, formen: [{ d: rechteckForm(44, 32, 232, 132), f: 'a' }, { d: kreisForm(160, 98, 40), f: 'loch' }, m.f], texte: [{ x: 160, y: 15, t: L, mass: true }, { x: 22, y: 98, t: String(br), mass: true }, m.t], ...(titel ? { titel } : {}) } }
  const brett = term('A', `${br}${L}−${kl * kl}π`, [[`${br}${L}+${kl * kl}π`, 'Das Loch fehlt im Brett. Ziehe es ab.'], [`${br}${L}−${2 * kl}π`, `r² bedeutet ${kl} ⋅ ${kl}.`], [`${br}${L}`, 'Das ist das Brett ohne Loch.'], [`${br}+${L}−${kl * kl}π`, 'Beim Rechteck rechnest du Länge ⋅ Breite.'], [`${br}${L}−${kl * kl}`, 'Beim Kreis fehlt noch π.']], { rede: 'Jetzt ein Brett mit einem runden Loch.', bild: lochForm(), geloest: lochForm(`A = ${br}${L}−${kl * kl}π`), text: `Das Brett ist ${L} lang und ${br} breit. Das Loch hat den Radius ${kl}. Schreibe die Fläche A vom Brett als Term.`, tipp: 'Rechne zuerst das ganze Rechteck. Ziehe dann das Loch ab.', hinweise: ['Wie gross ist das Brett ohne Loch?', 'Rechne zuerst Länge ⋅ Breite. Ziehe dann den Kreis ab.'], danach: `Rechteck: ${br}${L}. Loch: ${kl * kl}π. A = ${br}${L}−${kl * kl}π.` })
  const ecke = term('A', 'r²−πr²:4', [['r²−πr²', 'Hier fehlt nur ein Viertel vom Kreis.'], ['πr²:4', 'Das ist das Loch. Gesucht ist die farbige Fläche.'], ['r²−πr²:2', 'Es fehlt ein Viertelkreis, kein Halbkreis.'], ['4r²−πr²:4', 'Das Quadrat hat hier die Seite r.'], ['r²+πr²:4', 'Der Viertelkreis fehlt. Ziehe ihn ab.']], { rede: 'Jetzt ist die Seite vom Quadrat r.', bild: eckBild(), geloest: eckBild('A = r²−πr²:4'), text: 'Aus dem Quadrat mit der Seite r fehlt ein Viertelkreis. Schreibe den Rest A als Term. Für geteilt tippst du : ein.', tipp: 'Rechne zuerst das Quadrat. Ziehe dann den Viertelkreis ab.', hinweise: ['Welcher Teil vom Kreis fehlt?', 'Das Quadrat ist r ⋅ r. Vom Kreis ziehst du nur ein Viertel ab.'], danach: 'Quadrat: r². Viertelkreis: πr²:4. A = r²−πr²:4.' })
  return { rede: 'Aus einem Quadrat wird ein Kreis ausgeschnitten.', bildText: 'Ein Quadrat, aus dem ein Kreis ausgeschnitten ist', lob: 'Merke dir: Zuerst das Ganze, dann den Kreis abziehen.',
    aufgaben: niveau === 'leicht' ? [quadrat, mitZ(a), mitZ(b, 'Noch ein Quadrat.')] : niveau === 'mittel' ? [mitZ(a), allgemein, brett] : [allgemein, brett, ecke, satzL4(imQuadrat({ r: String(a), seite: String(2 * a), rest: true, titel: `A = ${4 * a * a}−${a * a}π` }), `${wer} fasst den Term zu ${3 * a * a}π zusammen. Warum ist das falsch? Schreibe einen Satz.`, `Man darf nicht zusammenfassen, weil ${4 * a * a} eine Zahl ohne π ist und ${a * a}π eine Zahl mit π.`)] }
}

/* ═══════ Station 4: Fenster und Sportplatz ═══════ */
function bogen(r: Zufall, niveau: Niveau): RaumStation {
  const h = r.wahl([3, 4, 5, 6, 7, 8]), l = r.wahl([10, 20, 30, 40, 50, 60]), k = r.wahl([2, 4, 6]), h2 = r.wahl([5, 7, 9, 10]), [wer] = r.mischen(NAMEN), F = `${2 * h}r+πr²:2`, P = `${2 * l}r+πr²`
  const fenster = term('A', F, [[`${2 * h}r+πr²`, 'Auf dem Rechteck sitzt nur ein halber Kreis.'], [`${h}r+πr²:2`, `Das Rechteck ist 2r breit, nicht r.`], [`${2 * h}r−πr²:2`, 'Der Halbkreis kommt dazu.'], [`${2 * h}r`, 'Das ist erst das Rechteck.'], ['πr²:2', 'Das ist erst der Halbkreis.']], { bild: fensterBild(h), geloest: fensterBild(h, { titel: `A = ${F}`, teile: [`${2 * h}r`, 'πr²:2'] }), text: `Ein Fenster: Das Rechteck ist 2r breit und ${h} hoch, darauf sitzt ein Halbkreis. Schreibe die ganze Fläche A als Term. Für geteilt tippst du : ein.`, tipp: 'Rechne beide Teile einzeln und zähle sie zusammen.', hinweise: ['Aus welchen zwei Teilen besteht das Fenster?', `Rechne zuerst das Rechteck: 2r ⋅ ${h}.`], danach: `Rechteck: 2r ⋅ ${h} = ${2 * h}r. Halbkreis: πr²:2. A = ${F}.` })
  const teile: RaumAufgabe = { art: 'legen', bild: fensterBild(h), geloest: fensterBild(h, { titel: `A = ${F}`, teile: [`${2 * h}r`, 'πr²:2'] }), text: 'Lege auf jeden Teil vom Fenster seine Fläche. Zwei Karten bleiben übrig.', tipp: '', orte: [[120, 148], [120, 45]], richtig: [`${2 * h}r`, 'πr²:2'], karten: r.mischen([`${2 * h}r`, 'πr²:2', 'πr²', `${h}r`]), tipps: [`Dieser Teil ist 2r breit und ${h} hoch.`, 'Das ist ein halber Kreis.'], hinweise: ['Wie breit ist das Rechteck?', 'Welcher Teil von einem Kreis sitzt auf dem Rechteck?'], danach: `Zusammen ist das ganze Fenster ${F} gross.` }
  const platz = term('A', P, [[`${2 * l}r+πr²:2`, 'An beiden Seiten ist ein Halbkreis. Zusammen sind das zwei.'], [`${2 * l}r+2πr²`, 'Zwei Halbkreise geben einen ganzen Kreis, nicht zwei.'], [`${l}r+πr²`, 'Das Rechteck ist 2r breit, nicht r.'], [`${2 * l}r`, 'Das ist erst das Rechteck.']], { rede: 'Jetzt ein Sportplatz mit zwei runden Enden.', bild: platzBild(l), geloest: platzBild(l, { titel: `A = ${P}`, teile: [`${2 * l}r`, ''] }), text: `Das Rechteck ist ${l} lang und 2r breit. An beiden Enden ist ein Halbkreis. Schreibe die ganze Fläche A als Term.`, tipp: 'Was geben die beiden Halbkreise zusammen?', hinweise: ['Schiebe die beiden Halbkreise in Gedanken zusammen.', `Rechne zuerst das Rechteck: 2r ⋅ ${l}.`], danach: `Rechteck: ${2 * l}r. Zwei Halbkreise geben einen Kreis: πr². A = ${P}.` })
  const zahl = term('A', `${2 * k * h2}+${(k * k) / 2}π`, [[`${2 * k * h2}+${k * k}π`, 'Es ist nur ein halber Kreis.'], [`${k * h2}+${(k * k) / 2}π`, `Das Rechteck ist ${2 * k} breit, nicht ${k}.`], [`${2 * k * h2}`, 'Das ist erst das Rechteck.'], [`${2 * k * h2 + (k * k) / 2}π`, 'Zahlen mit π und ohne π kann man nicht zusammenfassen.']], { rede: 'Jetzt mit Zahlen.', bild: { ...fensterBild(h2), titel: `A = ${2 * h2}r+πr²:2` }, geloest: { ...fensterBild(h2), titel: `A = ${2 * k * h2}+${(k * k) / 2}π` }, text: `Für dieses Fenster ist r = ${k}. Wie gross ist A? Lass π stehen.`, tipp: `Setze ${k} für r ein.`, hinweise: ['Setze zuerst nur im Rechteck ein.', `Rechne ${2 * h2} ⋅ ${k}. Danach kommt der Halbkreis.`], danach: `${2 * h2} ⋅ ${k} = ${2 * k * h2} und ${k * k}π:2 = ${(k * k) / 2}π, also A = ${2 * k * h2}+${(k * k) / 2}π.` })
  const wahl: RaumAufgabe = { art: 'wahl', bild: platzBild(l), text: `${wer} schreibt für den Sportplatz A = ${2 * l}r+2πr². Was ist falsch?`, tipp: '', hinweise: ['Wie viele Halbkreise siehst du?', 'Was geben zwei halbe Kreise zusammen?'], danach: 'Zwei Halbkreise geben zusammen einen ganzen Kreis: πr².',
    ...mische(r, [{ text: 'Zwei Halbkreise geben nur einen Kreis.', tipp: '' }, { text: 'Das Rechteck ist falsch berechnet.', tipp: `Das Rechteck ist 2r breit und ${l} lang. Rechne nach.` }, { text: 'Die Kreise muss man abziehen.', tipp: 'Die runden Enden gehören zum Platz. Sie kommen dazu.' }, { text: 'Statt r² müsste r stehen.', tipp: 'Bei der Fläche vom Kreis steht r².' }]) }
  return { rede: 'Hier sind Rechteck und Kreis in einer Figur.', bildText: 'Ein Rechteck mit einem Halbkreis', lob: 'Merke dir: Jeden Teil einzeln rechnen, dann zusammenzählen.',
    aufgaben: niveau === 'leicht' ? [teile, zahl, mitZahl(h + 4, 'Zum Schluss noch ein ganzer Kreis.')] : niveau === 'mittel' ? [teile, zahl, platz] : [fenster, platz, wahl, satzL4(platzBild(l, { titel: `A = ${P}` }), `Was bedeutet in diesem Term der Teil ${2 * l}r? Erkläre es in einem Satz.`, `${2 * l}r ist die Fläche vom Rechteck, denn es ist ${l} lang und 2r breit.`)] }
}

export const STATIONEN_KREIS: PlanL4[] = [
  { id: 'gk1', titel: 'Kreis füllen', bau: fuellen },
  { id: 'gk2', titel: 'Halb und Viertel', bau: halbViertel },
  { id: 'gk3', titel: 'Was übrig bleibt', bau: rest },
  { id: 'gk4', titel: 'Fenster und Sportplatz', bau: bogen },
]

/* ═══════ Lernkontrolle ═══════ */
export function kontrolleKreis(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS3L4K|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L4K#${samen}`) + platz, nimm = <T>(l: T[]) => { const m = r.mischen(l); return m[nr % m.length] }
  const a = nimm([3, 4, 5, 6, 7, 8, 9, 10, 11]), b = nimm([2, 4, 6, 8, 10, 12, 14]), k = nimm([2, 3, 4, 5, 7]), h = nimm([3, 4, 5, 6, 7, 8, 9]), l = nimm([10, 20, 30, 40, 15, 25])
  const A = mitZahl(a), H = bruchteil(b, 'halb'), R = 4 * k * k
  const rest1 = term('A', `${R}−${k * k}π`, [[`${k * k}π`, 'Das ist der Kreis. Gesucht ist, was übrig bleibt.'], [`${R}+${k * k}π`, 'Der Kreis fehlt. Ziehe ihn ab.'], [`${R}−${4 * k * k}π`, 'Für den Kreis brauchst du den Radius, nicht die ganze Seite.'], [`${R}`, 'Das ist das ganze Quadrat.']], { bild: planZeilen(''), text: '', tipp: 'Rechne zuerst das Quadrat. Ziehe dann den Kreis ab.', hinweise: ['Wie lang ist der Radius vom Kreis?', 'Rechne zuerst das Quadrat, dann den Kreis.'], danach: '' })
  const zus = niveau === 'mittel' ? term('A', `${2 * h}r+πr²:2`, [[`${2 * h}r+πr²`, 'Es ist nur ein halber Kreis.'], [`${h}r+πr²:2`, 'Das Rechteck ist 2r breit, nicht r.'], [`${2 * h}r`, 'Das ist erst das Rechteck.']], { bild: planZeilen(''), text: '', tipp: 'Rechne beide Teile einzeln und zähle sie zusammen.', hinweise: ['Aus welchen zwei Teilen besteht das Fenster?', 'Rechne zuerst das Rechteck, dann den halben Kreis.'], danach: '' })
    : term('A', `${2 * l}r+πr²`, [[`${2 * l}r+πr²:2`, 'Es sind zwei Halbkreise.'], [`${2 * l}r+2πr²`, 'Zwei Halbkreise geben einen ganzen Kreis, nicht zwei.'], [`${l}r+πr²`, 'Das Rechteck ist 2r breit, nicht r.'], [`${2 * l}r`, 'Das ist erst das Rechteck.']], { bild: planZeilen(''), text: '', tipp: 'Was geben die beiden Halbkreise zusammen?', hinweise: ['Schiebe die beiden Halbkreise in Gedanken zusammen.', 'Rechne zuerst das Rechteck, dann den runden Teil.'], danach: '' })
  const erste: KontrollAufgabe = { id: 'k3', station: 'gk1', lernziel: ZIEL_KREIS, titel: 'Kreis und Halbkreis', teile: [
    termTeil(`Ein Kreis hat den Radius ${a}. Wie gross ist seine Fläche A? Lass π stehen.`, A, `Beginne mit ${a} ⋅ ${a}.`),
    termTeil(`Ein Halbkreis hat den Radius ${b}. Wie gross ist seine Fläche A? Lass π stehen.`, H, 'Denke zuerst an den ganzen Kreis.'),
  ] }
  if (niveau === 'leicht') return [erste]
  return [erste, { id: 'k4', station: 'gk3', lernziel: ZIEL_KREIS, titel: 'Figuren mit Kreisteilen', teile: [
    termTeil(`Aus einem Quadrat mit der Seite ${2 * k} wird ein möglichst grosser Kreis ausgeschnitten. Wie gross ist der Rest A? Lass π stehen.`, rest1, `Beginne mit ${2 * k} ⋅ ${2 * k}.`),
    termTeil(niveau === 'mittel' ? `Ein Fenster besteht aus einem Rechteck und einem Halbkreis mit dem Radius r. Das Rechteck ist 2r breit und ${h} hoch. Schreibe die ganze Fläche A als Term. Für geteilt tippst du : ein.` : `Ein Sportplatz besteht aus einem Rechteck und zwei Halbkreisen mit dem Radius r. Das Rechteck ist ${l} lang und 2r breit. Schreibe die ganze Fläche A als Term.`, zus, `Beginne mit 2r ⋅ ${niveau === 'mittel' ? h : l}.`),
  ] }]
}
