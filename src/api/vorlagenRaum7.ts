/* Neue Übungsaufgaben zur Lektion «Flächen und Körper» (3. Sek), je leicht, mittel und schwer mit mindestens 14 Aufgaben.
   Lernziel 6.4: «kreis-flaeche» und «kreis-rest». Lernziel 7.5: «raum-prisma», «raum-zylinder», «doppelt-flaeche» und «doppelt-raum».
   π bleibt immer im Term stehen. Bilder gibt es nur bei leicht. */
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { waehle5 } from './klammer'
import { formelStimmt } from './formelUmstellen'
import type { PlanBild, PlanFarbe } from './lernenSek3L4'
import { rasterFlaeche, rasterWuerfel } from './lernenSek3L4Doppelt'
import { imQuadrat, kreisBild } from './lernenSek3L4Kreis'
import { koerperBild } from './lernenSek3L4Raum'

/* ---------- Bild für die Aufgabenseite (gezeichnet für hellen Grund, die Kinderseite macht es dunkel) ---------- */
const FARBE: Record<PlanFarbe, string> = { a: '#4fd6e6', b: '#ffbd5a', c: '#c9a5ff', 'a-hell': '#8be6f0', 'a-dunkel': '#2fa9ba', 'b-hell': '#ffd896', 'b-dunkel': '#d9913a', loch: '#ffffff', linie: 'none', masslinie: 'none', rest: 'none' }
export function planSvg(b: PlanBild, alt: string): { svg: string; alt: string } {
  const formen = b.formen.map((f) => `<path d="${f.d}" fill="${FARBE[f.f]}" stroke="#5a6680" stroke-width="2.5"${f.f === 'loch' || f.f === 'rest' ? ' stroke-dasharray="6 4"' : ''}/>`).join('')
  const texte = b.texte.map((t) => `<text x="${t.x}" y="${t.y + 6}" font-size="19" font-weight="800" text-anchor="middle" fill="#1f2a44" font-family="sans-serif">${t.t}</text>`).join('')
  return { alt, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b.w} ${b.h}" width="${b.w}" height="${b.h}">${formen}${texte}</svg>` }
}

/* ---------- Bau der Aufgaben ---------- */
interface Kopf { id: string; vorlage: string; s: Schwierigkeit; themaId: string; stufe: Stufe; frage: string; hinweise: string[]; bild?: { svg: string; alt: string } }
type Paar = [string, string]
const ERKL: Record<string, Aufgabe['erklaerung']> = {
  kreis: textErklaerung('Kreis', [{ titel: 'Quadrate im Kreis', text: 'In einen Kreis passen π Quadrate mit der Seite r. Das sind etwas mehr als drei. Die Fläche ist πr².' }], 'Kreisfläche: πr².'),
  raum: textErklaerung('Prisma und Zylinder', [{ titel: 'Schichten', text: 'Ein Prisma besteht aus gleichen Schichten. Jede ist so gross wie die Grundfläche. Rechne Grundfläche ⋅ Höhe.' }], 'Rauminhalt = Grundfläche ⋅ Höhe.'),
  doppelt: textErklaerung('Längere Seiten', [{ titel: 'Zwei oder drei Seiten', text: 'Bei der Fläche wachsen zwei Seiten, beim Rauminhalt drei. Darum kommt die Zahl zweimal oder dreimal vor.' }], '(2a)² = 4a² und (2a)³ = 8a³.'),
}
const erkl = (v: string) => ERKL[v.split('-')[0]]
const basis = (k: Kopf) => ({ id: `${k.vorlage}-${k.s}-${k.id}`, vorlage: k.vorlage, schwierigkeit: k.s, themaId: k.themaId, stufe: k.stufe, frage: k.frage, bild: k.bild ?? null, mischen: false, hinweise: k.hinweise, erklaerung: erkl(k.vorlage) })
/** Auswahl: Die erste Antwort ist richtig. Gleichwertige falsche fallen weg */
function auswahl(k: Kopf, dreh: number, antworten: Paar[]): Aufgabe {
  const [r, ...f] = antworten, gut = f.filter(([t], i) => !formelStimmt(t, r[0]) && f.findIndex(([x]) => formelStimmt(t, x)) === i).slice(0, 3)
  if (gut.length < 3) throw new Error(`Zu wenige Antworten: ${k.vorlage} ${k.id}`)
  const l = [r, ...gut].map(([text, feedback]) => ({ text, feedback })), g = l.map((_, i) => l[(i + dreh) % 4])
  return { ...basis(k), antworten: g, richtig: g.findIndex((x) => x.text === r[0]) }
}
function eingabe(k: Kopf, etikett: string, richtig: string, falsch: Paar[], weg: string, tipp: string): Aufgabe {
  return { ...basis(k), antworten: [{ text: richtig, feedback: weg }], richtig: 0,
    zahl: { wert: 0, gesamt: -1, nenner: -1, restZahl: -1, stellen: 14, etikett: `${etikett} =`, weg, rueck: { gesamt: '', nenner: '', rest: '', sonst: '' }, fehler: [], term: { richtig, fehler: falsch.filter(([t]) => !formelStimmt(t, richtig)).map(([t, text]) => ({ term: t, text })), tipp } } }
}
function zahl(k: Kopf, etikett: string, wert: number, falsch: [number, string][], weg: string): Aufgabe {
  const a = schwerZahl({ id: `${k.vorlage}-${k.s}-${k.id}`, vorlage: k.vorlage, schw: k.s, themaId: k.themaId, stufe: k.stufe, frage: k.frage, etikett, wert, fehler: falsch.filter(([x], i) => x !== wert && x > 0 && Number.isInteger(x) && falsch.findIndex(([y]) => y === x) === i).map(([x, text]) => ({ wert: x, text })), weg, hinweise: k.hinweise, erklaerung: erkl(k.vorlage)! })
  return { ...a, zahl: { ...a.zahl!, stellen: 4 } }
}
type Bau = (themaId: string, stufe: Stufe) => Aufgabe[]
const LETTERN = ['a', 'x', 's', 'k', 'b', 'm', 'c']
const PI = 'Lass π stehen.'
const q = (n: number) => n * n
/** «a» statt «1a» */
const vor = (k: number, t: string) => (k === 1 ? t : `${k}${t}`)

/* ═══════ Lernziel 6.4: Kreis und Halbkreis ═══════ */
const H_KREIS = ['Wie heisst die Formel für die Fläche von einem Kreis?', 'Rechne den Radius ⋅ den Radius und schreibe π dazu.', 'Beginne mit dem Radius. Beim halben Kreis teilst du am Schluss.']
const H_TEILE = ['Aus welchen Teilen besteht die Figur?', 'Rechne das Rechteck und den runden Teil einzeln. Zähle dann zusammen.', 'Beginne mit dem Rechteck: Länge ⋅ Breite.']
export const kreisFlaecheAufgaben: Bau = (themaId, stufe) => {
  const vorlage = 'kreis-flaeche', o = { vorlage, themaId, stufe }
  const l1: Aufgabe[] = [
    ...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((r, i) => auswahl({ ...o, s: 1, id: `${i}-z-${r}`, frage: `Ein Kreis hat den Radius ${r}. Welcher Term gibt seine Fläche an?`, hinweise: H_KREIS, bild: planSvg(kreisBild(String(r)), `Kreis mit dem Radius ${r}`) }, i, [
      [`${q(r)}π`, `${r} ⋅ ${r} = ${q(r)}, dazu π.`], [`${2 * r}π`, `Das ist der Umfang. Bei der Fläche rechnest du ${r} ⋅ ${r}.`], [`${r}π`, 'Der Radius kommt zweimal vor.'], [`${4 * q(r)}`, 'So gross ist das Quadrat rund um den Kreis.']])),
    ...['a', 'x', 's', 'k'].map((L, i) => auswahl({ ...o, s: 1, id: `${10 + i}-b-${L}`, frage: `Ein Kreis hat den Radius ${L}. Welcher Term gibt seine Fläche an?`, hinweise: H_KREIS, bild: planSvg(kreisBild(L), `Kreis mit dem Radius ${L}`) }, i + 1, [
      [`π${L}²`, `${L} ⋅ ${L} = ${L}², dazu π.`], [`2π${L}`, `Das ist der Umfang. Bei der Fläche rechnest du ${L} ⋅ ${L}.`], [`π${L}`, 'Der Radius kommt zweimal vor.'], [`4${L}²`, 'So gross ist das Quadrat rund um den Kreis.']])),
  ]
  const teil = (r: number, n: 2 | 4, i: number) => eingabe({ ...o, s: 2, id: `${i}-${n === 2 ? 'h' : 'v'}-${r}`, frage: `Ein ${n === 2 ? 'Halbkreis' : 'Viertelkreis'} hat den Radius ${r}. Wie gross ist seine Fläche A? ${PI}`, hinweise: H_KREIS }, 'A', `${q(r) / n}π`, [[`${q(r)}π`, 'So gross ist der ganze Kreis.'], [`${q(r) / (n === 2 ? 4 : 2)}π`, `Teile den ganzen Kreis durch ${n}.`], [`${(2 * r) / n}π`, `r² bedeutet ${r} ⋅ ${r}, nicht 2 ⋅ ${r}.`], [`${q(r) / n}`, 'π fehlt noch.']], `Ganzer Kreis: ${q(r)}π. Davon ${n === 2 ? 'die Hälfte' : 'ein Viertel'}: ${q(r) / n}π.`, `Rechne zuerst den ganzen Kreis. Teile dann durch ${n}.`)
  const l2 = [...[4, 6, 8, 10, 12, 14].map((r, i) => teil(r, 2, i)), ...[4, 6, 8, 10, 12].map((r, i) => teil(r, 4, 6 + i)),
    ...[3, 5, 7, 9].map((r, i) => eingabe({ ...o, s: 2, id: `${11 + i}-d-${r}`, frage: `Ein Kreis hat den Durchmesser ${2 * r}. Wie gross ist seine Fläche A? ${PI}`, hinweise: ['Ist hier der Radius oder der Durchmesser angegeben?', 'Der Radius ist halb so lang wie der Durchmesser. Rechne dann Radius ⋅ Radius.', 'Halbiere zuerst den Durchmesser.'] }, 'A', `${q(r)}π`, [[`${q(2 * r)}π`, `${2 * r} ist der Durchmesser. Der Radius ist halb so lang.`], [`${2 * r}π`, 'Rechne den Radius ⋅ den Radius.'], [`${q(r)}`, 'π fehlt noch.']], `Der Radius ist ${r}. ${r} ⋅ ${r} = ${q(r)}, also ${q(r)}π.`, 'Rechne zuerst den Radius aus.'))]
  const l3 = [
    ...[3, 4, 5, 6, 7, 8, 9].map((h, i) => eingabe({ ...o, s: 3, id: `${i}-f-${h}`, frage: `Ein Fenster besteht aus einem Rechteck und einem Halbkreis darauf. Das Rechteck ist 2r breit und ${h} hoch, der Halbkreis hat den Radius r. Wie gross ist die ganze Fläche A?`, hinweise: H_TEILE }, 'A', `${2 * h}r+πr²:2`, [[`${2 * h}r+πr²`, 'Es ist nur ein halber Kreis.'], [`${h}r+πr²:2`, 'Das Rechteck ist 2r breit, nicht r.'], [`${2 * h}r−πr²:2`, 'Der Halbkreis kommt dazu.'], [`${2 * h}r`, 'Der Halbkreis fehlt noch.']], `Rechteck: 2r ⋅ ${h} = ${2 * h}r. Halbkreis: πr²:2. Zusammen: ${2 * h}r+πr²:2.`, 'Rechne beide Teile einzeln. Für geteilt tippst du : ein.')),
    ...[10, 15, 20, 25, 30, 40, 50].map((l, i) => eingabe({ ...o, s: 3, id: `${7 + i}-p-${l}`, frage: `Ein Sportplatz besteht aus einem Rechteck und einem Halbkreis an jedem Ende. Das Rechteck ist ${l} lang und 2r breit, beide Halbkreise haben den Radius r. Wie gross ist die ganze Fläche A?`, hinweise: H_TEILE }, 'A', `${2 * l}r+πr²`, [[`${2 * l}r+πr²:2`, 'Es sind zwei Halbkreise.'], [`${2 * l}r+2πr²`, 'Zwei Halbkreise geben einen ganzen Kreis, nicht zwei.'], [`${l}r+πr²`, 'Das Rechteck ist 2r breit, nicht r.'], [`${2 * l}r`, 'Die Halbkreise fehlen noch.']], `Rechteck: ${l} ⋅ 2r = ${2 * l}r. Zwei Halbkreise sind ein Kreis: πr². Zusammen: ${2 * l}r+πr².`, 'Was geben die beiden Halbkreise zusammen?')),
  ]
  return [...l1, ...l2, ...l3]
}
const H_REST = ['Wie gross ist die Figur ohne Loch?', 'Rechne zuerst die ganze Figur. Ziehe dann den Kreis ab.', 'Beginne mit Länge ⋅ Breite.']
export const kreisRestAufgaben: Bau = (themaId, stufe) => {
  const vorlage = 'kreis-rest', o = { vorlage, themaId, stufe }
  const l1 = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 20, 30].map((k, i) => { const Q = 4 * q(k), K = q(k); return auswahl({ ...o, s: 1, id: `${i}-q-${k}`, frage: `Aus einem Quadrat mit der Seite ${2 * k} wird ein möglichst grosser Kreis ausgeschnitten. Welcher Term gibt den Rest an?`, hinweise: H_REST, bild: planSvg(imQuadrat({ r: String(k), seite: String(2 * k), rest: true }), `Quadrat mit der Seite ${2 * k}, ein Kreis mit dem Radius ${k} ist ausgeschnitten`) }, i, [
    [`${Q}−${K}π`, `Quadrat: ${Q}. Kreis: ${K}π. Der Kreis wird abgezogen.`], [`${Q}+${K}π`, 'Der Kreis wird ausgeschnitten. Er kommt nicht dazu.'], [`${Q}−${Q}π`, `Für den Kreis brauchst du den Radius ${k}, nicht die ganze Seite.`], [`${K}π`, 'Das ist der Kreis. Gesucht ist der Rest.']]) })
  const l2 = ([[10, 8, 2], [12, 10, 3], [9, 8, 3], [20, 10, 4], [15, 12, 5], [14, 10, 2], [11, 10, 4], [20, 15, 6], [12, 9, 4], [30, 10, 3], [16, 10, 5], [25, 12, 5], [18, 10, 2], [20, 20, 7]] as const).map(([l, b, k], i) => eingabe({ ...o, s: 2, id: `${i}-r-${l}-${b}-${k}`, frage: `Ein Brett ist ${l} lang und ${b} breit. Es hat ein rundes Loch mit dem Radius ${k}. Wie gross ist die Fläche A vom Brett? ${PI}`, hinweise: H_REST }, 'A', `${l * b}−${q(k)}π`, [[`${l * b}+${q(k)}π`, 'Das Loch fehlt im Brett. Ziehe es ab.'], [`${l * b}−${2 * k}π`, `r² bedeutet ${k} ⋅ ${k}, nicht 2 ⋅ ${k}.`], [`${l * b}−${k}π`, 'Beim Loch kommt der Radius zweimal vor.'], [`${l * b}`, 'Das Loch ist noch nicht abgezogen.'], [`${l * b}−${q(k)}`, 'Beim Kreis fehlt noch π.'], [`${l * b - q(k)}π`, 'Zahlen mit π und ohne π kann man nicht zusammenfassen.']], `Brett: ${l} ⋅ ${b} = ${l * b}. Loch: ${q(k)}π. Rest: A = ${l * b}−${q(k)}π.`, 'Rechne zuerst das ganze Brett. Ziehe dann das Loch ab.'))
  const l3 = [
    ...[2, 3, 4, 5, 6, 8, 10].map((m, i) => eingabe({ ...o, s: 3, id: `${i}-s-${m}`, frage: `Aus einem Quadrat mit der Seite ${m}r wird ein Kreis mit dem Radius r ausgeschnitten. Wie gross ist der Rest A?`, hinweise: H_REST }, 'A', `${q(m)}r²−πr²`, [[`${m}r²−πr²`, `Auch die ${m} kommt zweimal vor: ${m}r ⋅ ${m}r.`], [`${q(m)}r²+πr²`, 'Der Kreis wird ausgeschnitten. Ziehe ihn ab.'], [`${q(m)}r−πr²`, 'Bei r ⋅ r schreibst du r².'], [`${q(m)}r²`, 'Der Kreis ist noch nicht abgezogen.'], [`${q(m)}r²−2πr`, '2πr ist der Umfang vom Kreis.']], `Quadrat: ${m}r ⋅ ${m}r = ${q(m)}r². Kreis: πr². Rest: ${q(m)}r²−πr².`, 'Rechne zuerst das Quadrat. Ziehe dann den Kreis ab.')),
    ...([[2, 1], [3, 1], [4, 1], [5, 1], [3, 2], [5, 2], [4, 3]] as const).map(([R, k], i) => { const D = q(R) - q(k); return eingabe({ ...o, s: 3, id: `${7 + i}-k-${R}-${k}`, frage: `Eine runde Scheibe hat den Radius ${R}r. In der Mitte fehlt ein Kreis mit dem Radius ${vor(k, 'r')}. Wie gross ist die Fläche A der Scheibe?`, hinweise: ['Wie gross ist jeder der beiden Kreise?', 'Rechne zuerst den grossen Kreis. Ziehe dann den kleinen ab.', `Beginne mit ${R}r ⋅ ${R}r.`] }, 'A', `${D}πr²`, [[`${q(R)}πr²`, 'Der kleine Kreis ist noch nicht abgezogen.'], [`${q(R) + q(k)}πr²`, 'Der kleine Kreis fehlt. Er kommt nicht dazu.'], [`${R - k}πr²`, 'Die Radien darf man nicht einfach abziehen. Rechne jeden Kreis einzeln.'], [`${q(R - k)}πr²`, 'Die Radien darf man nicht einfach abziehen. Rechne jeden Kreis einzeln.']], `Grosser Kreis: ${q(R)}πr². Kleiner Kreis: ${vor(q(k), 'πr²')}. Es bleiben ${D}πr².`, 'Rechne beide Kreise einzeln aus und ziehe dann ab.') }),
  ]
  return [...l1, ...l2, ...l3]
}

/* ═══════ Lernziel 7.5: Prisma und Zylinder ═══════ */
const H_RAUM = ['Welche Form hat die Grundfläche?', 'Rechne zuerst die Grundfläche. Rechne sie dann ⋅ die Höhe.', 'Beginne mit der Grundfläche.']
export const raumPrismaAufgaben: Bau = (themaId, stufe) => {
  const vorlage = 'raum-prisma', o = { vorlage, themaId, stufe }, k1 = LETTERN.slice(0, 5).flatMap((L) => [3, 4, 5, 6, 7, 8, 10].map((h) => ({ L, h })))
  const l1 = waehle5(k1, 14).map(({ L, h }, i) => auswahl({ ...o, s: 1, id: `${i}-q-${L}-${h}`, frage: `Ein Körper hat als Grundfläche ein Quadrat mit der Seite ${L}. Er ist ${h} hoch. Welcher Term gibt seinen Rauminhalt an?`, hinweise: H_RAUM, bild: planSvg(koerperBild('quader', { seite: L, h: String(h) }), `Quader mit quadratischer Grundfläche, Seite ${L}, Höhe ${h}`) }, i, [
    [`${h}${L}²`, `Grundfläche: ${L}². Rechne sie ⋅ ${h}.`], [`${2 * h}${L}`, `Die Grundfläche ist ${L} ⋅ ${L}, nicht 2${L}.`], [`${L}²+${h}`, 'Rechne Grundfläche ⋅ Höhe, nicht +.'], [`${h}${L}`, `Das ist nur eine Seitenfläche. Die Grundfläche ist ${L} ⋅ ${L}.`]]))
  const k2 = LETTERN.slice(0, 5).flatMap((L) => [2, 3, 4, 5, 6, 7, 8, 9].map((k) => ({ L, k })))
  const l2 = waehle5(k2, 14).map(({ L, k }, i) => eingabe({ ...o, s: 2, id: `${i}-h-${L}-${k}`, frage: `Ein Prisma hat als Grundfläche ein Quadrat mit der Seite ${L}. Seine Höhe ist ${k}${L}. Wie gross ist der Rauminhalt V?`, hinweise: H_RAUM }, 'V', `${k}${L}³`, [[`${k}${L}²`, `In der Höhe steckt noch ein ${L}.`], [`${L}³`, `Die ${k} von der Höhe fehlt.`], [`${q(k)}${L}³`, `Nur die Höhe hat die Zahl ${k}.`], [`${k + 2}${L}`, 'Rechne ⋅, nicht +.'], [`${k}${L}`, `Zähle, wie oft ${L} vorkommt.`]], `${L}² ⋅ ${k}${L} = ${k}${L}³`, `Rechne ${L}² ⋅ ${k}${L}. Wie oft kommt ${L} vor?`))
  const dreieck = waehle5([2, 3, 4].flatMap((m) => [2, 3, 4, 5].flatMap((k) => ['a', 'x', 'b'].map((L) => ({ m, k, L })))), 7).map(({ m, k, L }, i) => eingabe({ ...o, s: 3, id: `${i}-d-${L}-${m}-${k}`, frage: `Die Grundfläche eines Prismas ist ein Dreieck. Die Grundseite ist ${2 * m}${L} lang, die Höhe im Dreieck ist ${L}. Das Prisma ist ${k}${L} hoch. Wie gross ist sein Rauminhalt V?`, hinweise: ['Wie rechnest du die Fläche von einem Dreieck?', 'Rechne zuerst das Dreieck: Grundseite ⋅ Höhe, dann die Hälfte. Rechne das dann ⋅ die Höhe vom Prisma.', `Beginne mit ${2 * m}${L} ⋅ ${L} und halbiere.`] }, 'V', `${m * k}${L}³`, [[`${2 * m * k}${L}³`, 'Beim Dreieck brauchst du nur die Hälfte.'], [`${m * k}${L}²`, `In der Höhe vom Prisma steckt noch ein ${L}.`], [`${vor(m, `${L}²`)}`, 'Das ist erst die Grundfläche.']], `Dreieck: ${2 * m}${L} ⋅ ${L}, davon die Hälfte ist ${m}${L}². V = ${m}${L}² ⋅ ${k}${L} = ${m * k}${L}³.`, 'Rechne zuerst die Fläche vom Dreieck. Rechne sie dann ⋅ die Höhe vom Prisma.'))
  const rueck = waehle5(LETTERN.slice(0, 4).flatMap((L) => [6, 7, 8, 9, 11, 12, 15].map((k) => ({ L, k }))), 7).map(({ L, k }, i) => eingabe({ ...o, s: 3, id: `${7 + i}-u-${L}-${k}`, frage: `Ein Prisma hat den Rauminhalt ${k}${L}³. Seine Grundfläche ist ein Quadrat mit der Seite ${L}. Wie hoch ist es?`, hinweise: ['Wie gross ist die Grundfläche?', 'Teile den Rauminhalt durch die Grundfläche.', 'Zähle, wie viele gleiche Buchstaben nach dem Teilen übrig sind.'] }, 'h', `${k}${L}`, [[`${k}${L}²`, `Grundfläche ${L}² ⋅ diese Höhe gäbe ${L}⁴. Das ist zu viel.`], [`${k}`, `Im Rauminhalt kommt ${L} dreimal vor. Mit dieser Höhe wäre es nur zweimal.`], [`${k}${L}³`, 'Das ist der Rauminhalt. Teile ihn durch die Grundfläche.']], `${L}² ⋅ ${k}${L} = ${k}${L}³, also ist die Höhe ${k}${L}.`, `Welche Höhe ergibt mit der Grundfläche ${L}² den Rauminhalt?`))
  return [...l1, ...l2, ...dreieck, ...rueck]
}
const falschZ = (r: number, h: number): Paar[] => [[`${2 * r * h}π`, `Die Grundfläche ist ${r} ⋅ ${r} ⋅ π, nicht 2 ⋅ ${r} ⋅ π.`], [`${r * h}π`, 'Bei der Grundfläche kommt der Radius zweimal vor.'], [`${q(r)}π`, 'Das ist erst die Grundfläche. Die Höhe fehlt noch.'], [`${r * q(h)}π`, 'Der Radius kommt zweimal vor, nicht die Höhe.'], [`${q(r) * h}`, 'π fehlt noch.'], [`${q(r) + h}π`, 'Rechne Grundfläche ⋅ Höhe, nicht +.']]
export const raumZylinderAufgaben: Bau = (themaId, stufe) => {
  const vorlage = 'raum-zylinder', o = { vorlage, themaId, stufe }, paare = [3, 4, 5, 6].flatMap((r) => [5, 7, 8, 9, 10, 11].filter((h) => h !== r).map((h) => ({ r, h })))
  const l1 = waehle5(paare, 14).map(({ r, h }, i) => auswahl({ ...o, s: 1, id: `${i}-z-${r}-${h}`, frage: `Ein Zylinder hat den Radius ${r} und die Höhe ${h}. Welcher Term gibt seinen Rauminhalt an?`, hinweise: H_RAUM, bild: planSvg(koerperBild('zylinder', { r: String(r), h: String(h) }), `Zylinder mit dem Radius ${r} und der Höhe ${h}`) }, i, [[`${q(r) * h}π`, `Grundfläche: ${q(r)}π. ${q(r)}π ⋅ ${h} = ${q(r) * h}π.`], ...falschZ(r, h)]))
  const rest = [2, 3, 4, 5, 6, 7, 10].flatMap((r) => [4, 6, 8, 9, 12, 15, 20].map((h) => ({ r, h }))).filter(({ r, h }) => r !== h && !l1.some((a) => a.id.endsWith(`-${r}-${h}`)))
  const m = waehle5(rest, 14)
  const l2 = m.map(({ r, h }, i) => i % 2 ? zahl({ ...o, s: 2, id: `${i}-u-${r}-${h}`, frage: `Ein Zylinder hat den Radius ${r} und den Rauminhalt ${q(r) * h}π. Wie hoch ist er?`, hinweise: ['Wie gross ist die Grundfläche?', 'Teile den Rauminhalt durch die Grundfläche. π fällt dabei weg.', `Rechne zuerst ${r} ⋅ ${r}.`] }, 'h =', h, [[r * h, `Du hast nur einmal durch ${r} geteilt. Die Grundfläche ist ${r} ⋅ ${r} ⋅ π.`], [q(r), 'Das gehört zur Grundfläche. Teile den Rauminhalt dadurch.'], [q(r) * h - q(r), 'Teile durch die Grundfläche, statt sie abzuziehen.']], `Grundfläche: ${q(r)}π. ${q(r) * h} : ${q(r)} = ${h}`)
    : eingabe({ ...o, s: 2, id: `${i}-z-${r}-${h}`, frage: `Ein Zylinder hat den Radius ${r} und die Höhe ${h}. Wie gross ist sein Rauminhalt V? ${PI}`, hinweise: H_RAUM }, 'V', `${q(r) * h}π`, falschZ(r, h), `Grundfläche: ${q(r)}π. V = ${q(r)}π ⋅ ${h} = ${q(r) * h}π.`, 'Die Grundfläche ist ein Kreis. Rechne sie ⋅ die Höhe.'))
  const l3 = waehle5([1, 2, 3].flatMap((k) => [2, 3, 4, 5, 6, 7].flatMap((n) => [true, false].map((hr) => ({ k, n, hr })))).filter((x) => x.k > 1 || x.hr), 14).map(({ k, n, hr }, i) => { const H = hr ? `${n}r` : `${n}h`, V = q(k) * n, r = hr ? 'πr³' : 'πr²h'; return eingabe({ ...o, s: 3, id: `${i}-${hr ? 'r' : 'h'}-${k}-${n}`, frage: `Ein Zylinder hat den Radius ${vor(k, 'r')} und die Höhe ${H}. Wie gross ist sein Rauminhalt V?`, hinweise: ['Wie heisst die Formel für den Zylinder?', 'Rechne zuerst Radius ⋅ Radius. Rechne dann π und die Höhe dazu.', k > 1 ? `Beginne mit ${k}r ⋅ ${k}r.` : 'Beginne mit r ⋅ r.'] }, 'V', `${V}${r}`, [[`${k * n}${r}`, k > 1 ? `Auch die ${k} vom Radius kommt zweimal vor.` : ''], [`${V}πr²`, 'Die Höhe steckt noch nicht ganz im Term.'], [`${V}${hr ? 'r³' : 'r²h'}`, 'Bei der Grundfläche fehlt π.'], [`${n}${r}`, k > 1 ? `Der Radius ist ${k}r, nicht r.` : ''], [`${V * n}${r}`, `Die ${n} von der Höhe kommt nur einmal vor.`]].filter(([, t]) => t) as Paar[], `Grundfläche: ${vor(q(k), 'πr²')}. V = ${vor(q(k), 'πr²')} ⋅ ${H} = ${V}${r}.`, `Rechne zuerst die Grundfläche mit dem Radius ${vor(k, 'r')}.`) })
  return [...l1, ...l2, ...l3]
}

/* ═══════ Lernziel 7.5: Alles doppelt so lang ═══════ */
export const FACH: Record<number, string> = { 2: 'doppelt', 3: 'dreimal', 4: 'viermal', 5: 'fünfmal' }
const H_FL = ['Wie viele Seiten wachsen bei einer Fläche?', 'Rechne die neue Seite ⋅ die neue Seite. Zahlen und Buchstaben einzeln.', 'Beginne mit den Zahlen.']
const H_RA = ['Wie viele Seiten wachsen beim Rauminhalt?', 'Die Zahl kommt dreimal vor: für Länge, Breite und Höhe.', 'Beginne mit den Zahlen.']
export const doppeltFlaecheAufgaben: Bau = (themaId, stufe) => {
  const vorlage = 'doppelt-flaeche', o = { vorlage, themaId, stufe }
  const l1 = waehle5(LETTERN.slice(0, 5).flatMap((L) => [2, 3, 4].map((k) => ({ L, k }))), 14).map(({ L, k }, i) => auswahl({ ...o, s: 1, id: `${i}-q-${L}-${k}`, frage: `Ein Quadrat hat die Seite ${k}${L}. Welcher Term gibt seine Fläche an?`, hinweise: H_FL, bild: planSvg(rasterFlaeche(k, L), `Quadrat mit der Seite ${k}${L} aus kleinen Quadraten`) }, i, [
    [`${q(k)}${L}²`, `${k}${L} ⋅ ${k}${L} = ${q(k)}${L}²`], [`${k}${L}²`, `Auch die ${k} kommt zweimal vor.`], [`${q(k)}${L}`, `Bei ${L} ⋅ ${L} schreibst du ${L}².`], [`${L}²`, 'So gross ist nur ein kleines Quadrat.'], [`${2 * k}${L}`, 'Rechne ⋅, nicht +.']]))
  const DING = ['Ein Garten ist {} m² gross.', 'Ein Bild ist {} cm² gross.', 'Ein Teppich ist {} m² gross.', 'Ein Plakat ist {} dm² gross.']
  const l2 = waehle5([2, 3, 4, 5].flatMap((k) => [3, 5, 6, 7, 8, 9, 11, 12].map((n) => ({ k, n }))), 14).map(({ k, n }, i) => zahl({ ...o, s: 2, id: `${i}-n-${k}-${n}`, frage: `${DING[i % 4].replace('{}', String(n))} Ein zweite${['r', 's', 'r', 's'][i % 4]} hat dieselbe Form, aber alle Seiten sind ${FACH[k]} so lang. Wie gross ist die Fläche?`, hinweise: ['Wie viele Seiten wachsen bei einer Fläche?', 'Länge und Breite wachsen beide. Die Zahl kommt also zweimal vor.', `Beginne mit ${k} ⋅ ${k}.`] }, ['m²:', 'cm²:', 'm²:', 'dm²:'][i % 4], q(k) * n, [[k * n, 'So wächst nur eine Seite. Es wachsen aber Länge und Breite.'], [k ** 3 * n, 'Das gilt für den Rauminhalt.'], [2 * k * n, `Rechne ${k} ⋅ ${k}, nicht 2 ⋅ ${k}.`], [q(k), `So viele alte Stücke sind es. Jedes ist ${n} gross.`]], `${k} ⋅ ${k} = ${q(k)} und ${q(k)} ⋅ ${n} = ${q(k) * n}`))
  const l3 = [
    ...waehle5([[2, 3], [3, 4], [2, 5], [4, 5], [3, 5], [2, 4], [2, 2], [3, 3], [4, 4], [5, 5]].flatMap(([k, m]) => ([['a', 'b'], ['x', 'y'], ['m', 'n']] as const).map(([A, C]) => ({ k, m, A, C }))), 7).map(({ k, m, A, C }, i) => eingabe({ ...o, s: 3, id: `${i}-r-${A}-${C}-${k}-${m}`, frage: `Ein Rechteck ist ${A} lang und ${C} breit. ${k === m ? `Jetzt werden beide Seiten ${FACH[k]} so lang.` : `Jetzt wird die Länge ${FACH[k]} so gross und die Breite ${FACH[m]} so gross.`} Schreibe die neue Fläche F als Term.`, hinweise: H_FL }, 'F', `${k * m}${A}${C}`, [[`${k + m}${A}${C}`, `Rechne ${k} ⋅ ${m}, nicht ${k} + ${m}.`], [`${k}${A}${C}`, 'Auch die Breite ist gewachsen.'], [`${k}${A}+${m}${C}`, 'Rechne Länge ⋅ Breite, nicht +.'], [`${A}${C}`, 'Das ist die alte Fläche.']], `${k}${A} ⋅ ${m}${C} = ${k * m}${A}${C}`, 'Schreibe zuerst auf, wie lang und wie breit das neue Rechteck ist.')),
    ...[2, 3, 4, 5, 6, 7, 10].map((k, i) => eingabe({ ...o, s: 3, id: `${7 + i}-k-${k}`, frage: `Ein Kreis hat den Radius ${k}r. Schreibe seine Fläche A ohne Klammer.`, hinweise: ['Wie heisst die Formel für die Fläche von einem Kreis?', 'Setze den neuen Radius ein. Die Zahl kommt zweimal vor.', `Beginne mit ${k}r ⋅ ${k}r.`] }, 'A', `${q(k)}πr²`, [[`${k}πr²`, `Auch die ${k} kommt zweimal vor.`], [`${2 * k}πr`, 'Das ist der Umfang.'], [`${q(k)}r²`, 'Beim Kreis fehlt noch π.'], [`${q(k)}πr`, 'Bei r ⋅ r schreibst du r².']], `${k}r ⋅ ${k}r = ${q(k)}r², also A = ${q(k)}πr².`, `Setze ${k}r für den Radius ein.`)),
  ]
  return [...l1, ...l2, ...l3]
}
export const doppeltRaumAufgaben: Bau = (themaId, stufe) => {
  const vorlage = 'doppelt-raum', o = { vorlage, themaId, stufe }
  const l1 = LETTERN.flatMap((L) => [2, 3].map((k) => ({ L, k }))).map(({ L, k }, i) => auswahl({ ...o, s: 1, id: `${i}-w-${L}-${k}`, frage: `Ein Würfel hat die Kante ${k}${L}. Welcher Term gibt seinen Rauminhalt an?`, hinweise: H_RA, bild: planSvg(rasterWuerfel(k, L), `Würfel mit der Kante ${k}${L} aus kleinen Würfeln`) }, i, [
    [`${k ** 3}${L}³`, `${k}${L} ⋅ ${k}${L} ⋅ ${k}${L} = ${k ** 3}${L}³`], [`${k}${L}³`, `Auch die ${k} kommt dreimal vor.`], [`${3 * k}${L}³`, `Rechne ${k} ⋅ ${k} ⋅ ${k}, nicht 3 ⋅ ${k}.`], [`${q(k)}${L}²`, 'Das ist nur eine Seitenfläche.']]))
  const DING = ['In eine Kiste passen {} Liter.', 'In ein Aquarium passen {} Liter.', 'In eine Tonne passen {} Liter.', 'In einen Behälter passen {} Liter.']
  const l2 = waehle5([2, 3, 4].flatMap((k) => [2, 3, 5, 6, 7, 8, 10, 11, 12].map((n) => ({ k, n }))), 14).map(({ k, n }, i) => zahl({ ...o, s: 2, id: `${i}-n-${k}-${n}`, frage: `${DING[i % 4].replace('{}', String(n))} Ein zweite${['', 's', '', 'r'][i % 4]} hat dieselbe Form, aber alle Kanten sind ${FACH[k]} so lang. Wie viele Liter passen hinein?`.replace('Ein zweite ', 'Eine zweite '), hinweise: ['Wie viele Seiten wachsen beim Rauminhalt?', 'Länge, Breite und Höhe wachsen. Die Zahl kommt also dreimal vor.', `Beginne mit ${k} ⋅ ${k}.`] }, 'Liter:', k ** 3 * n, [[k * n, 'So wächst nur eine Kante. Es wachsen aber alle drei.'], [q(k) * n, 'Das gilt für die Fläche. Hier wächst auch die Höhe.'], [3 * k * n, `Rechne ${k} ⋅ ${k} ⋅ ${k}, nicht 3 ⋅ ${k}.`], [k ** 3, `So viele alte Stücke sind es. In jedes passen ${n} Liter.`]], `${k} ⋅ ${k} ⋅ ${k} = ${k ** 3} und ${k ** 3} ⋅ ${n} = ${k ** 3 * n}`))
  const l3 = [
    ...waehle5([2, 3, 4, 5].flatMap((k) => ([['a', 'b', 'c'], ['x', 'y', 'z']] as const).map((b) => ({ k, b }))), 7).map(({ k, b: [A, C, E] }, i) => eingabe({ ...o, s: 3, id: `${i}-q-${A}-${k}`, frage: `Ein Quader hat die Kanten ${A}, ${C} und ${E}. Jetzt werden alle Kanten ${FACH[k]} so lang. Schreibe den neuen Rauminhalt V als Term.`, hinweise: H_RA }, 'V', `${k ** 3}${A}${C}${E}`, [[`${k}${A}${C}${E}`, 'Alle drei Kanten sind gewachsen, nicht nur eine.'], [`${3 * k}${A}${C}${E}`, `Rechne ${k} ⋅ ${k} ⋅ ${k}, nicht 3 ⋅ ${k}.`], [`${q(k)}${A}${C}${E}`, 'Auch die Höhe ist gewachsen.'], [`${A}${C}${E}`, 'Das ist der alte Rauminhalt.']], `${k}${A} ⋅ ${k}${C} ⋅ ${k}${E} = ${k ** 3}${A}${C}${E}`, 'Schreibe zuerst alle drei neuen Kanten auf.')),
    ...[[2, 2], [3, 3], [4, 4], [5, 5], [2, 3], [3, 2], [2, 5]].map(([k, m], i) => eingabe({ ...o, s: 3, id: `${7 + i}-z-${k}-${m}`, frage: `Ein Zylinder hat den Radius r und die Höhe h. ${k === m ? `Jetzt werden beide ${FACH[k]} so lang.` : `Jetzt wird der Radius ${FACH[k]} so lang und die Höhe ${FACH[m]} so lang.`} Schreibe den neuen Rauminhalt V als Term.`, hinweise: ['Wie heisst die Formel für den Zylinder?', 'Die Zahl vom Radius kommt zweimal vor, die Zahl von der Höhe einmal.', `Beginne mit ${k}r ⋅ ${k}r.`] }, 'V', `${q(k) * m}πr²h`, [[`${k * m}πr²h`, 'Die Zahl vom Radius kommt zweimal vor.'], [`${q(k)}πr²h`, 'Auch die Höhe ist gewachsen.'], [`${m}πr²h`, 'Auch der Radius ist gewachsen, und er kommt zweimal vor.'], [`${q(k) * m}r²h`, 'Bei der Grundfläche fehlt π.'], [`${3 * k}πr²h`, `Rechne ⋅, nicht +.`]], `${k}r ⋅ ${k}r = ${q(k)}r². V = ${q(k)}πr² ⋅ ${m}h = ${q(k) * m}πr²h.`, 'Setze den neuen Radius und die neue Höhe in die Formel ein.')),
  ]
  return [...l1, ...l2, ...l3]
}
export const RAUM7: Record<string, Bau> = { 'kreis-flaeche': kreisFlaecheAufgaben, 'kreis-rest': kreisRestAufgaben, 'raum-prisma': raumPrismaAufgaben, 'raum-zylinder': raumZylinderAufgaben, 'doppelt-flaeche': doppeltFlaecheAufgaben, 'doppelt-raum': doppeltRaumAufgaben }
