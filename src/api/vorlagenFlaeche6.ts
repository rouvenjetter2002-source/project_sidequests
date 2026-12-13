/* Level 6: Lernziel 6.4 «Terme für Flächen aufstellen, die nicht nur aus Rechtecken bestehen».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Bilder: nur leicht. Masse so gewählt, dass die Hälfte aufgeht. */
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { L5, dreieckBild, lFormBild, lin5, lochBild, paraBild, poly, waehle5, type Bild } from './flaeche'

const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Flächen zusammensetzen', [{ titel: 'Teile addieren oder abziehen', text: 'Zerlege die Figur in Rechtecke und addiere ihre Flächen. Fehlt ein Stück, ziehe seine Fläche ab.' }], 'Teile zusammenzählen, Löcher abziehen.'),
  flaechenTermMitmach: { v },
})
const H_ZUS = ['Zerlege die Figur in Rechtecke. Wie gross ist jedes Teil?', 'Fläche eines Rechtecks: Länge mal Breite. Addiere die Flächen der Teile.', 'Schreibe zuerst die Fläche des ersten Rechtecks auf.']
const H_LOCH = ['Welche Fläche hat die ganze Figur ohne Loch?', 'Rechne zuerst das ganze Rechteck und ziehe dann das Loch ab.', 'Schreibe zuerst die Fläche des ganzen Rechtecks auf.']
const H_DREI = ['Welche Seite ist die Grundseite und welche Strecke die Höhe?', 'Parallelogramm: Grundseite mal Höhe. Dreieck: halb so viel wie das passende Rechteck. Trapez: Mittelwert der Parallelseiten mal Höhe.', 'Rechne zuerst Grundseite mal Höhe.']
const H_PRUEF = ['Zeichne die Figur und zerlege sie in Rechtecke. Passt jede Fläche?', 'Prüfe jedes Teil einzeln: Länge mal Breite.', 'Rechne zuerst die Fläche des ersten Rechtecks.']
const H_ZAHL = ['Setze zuerst die Zahl für den Buchstaben ein.', 'Rechne jedes Rechteck einzeln aus und addiere.', 'Rechne zuerst die Seiten aus.']

interface Wahl { text: string; feedback: string }
function auswahl(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; bild?: Bild; antworten: Wahl[]; richtig: string; dreh: number; hinweise: string[]; v: number }): Aufgabe | null {
  const einmalig = p.antworten.filter((x, i) => p.antworten.findIndex((y) => y.text === x.text) === i)
  if (einmalig.length < 4) return null
  const g = rot(einmalig.slice(0, 4), p.dreh % 4)
  return { id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: p.bild ?? null, antworten: g, richtig: g.findIndex((x) => x.text === p.richtig), mischen: false, hinweise: p.hinweise, erklaerung: erkl(p.v) }
}
function termAufgabe(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; richtig: string; fehler: { term: string; text: string }[]; weg: string; tipp: string; hinweise: string[]; v: number }): Aufgabe {
  return {
    id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: null,
    antworten: [{ text: p.richtig, feedback: p.weg }], richtig: 0, mischen: false,
    zahl: {
      wert: 0, gesamt: -1, nenner: -1, restZahl: -1, stellen: 10, etikett: 'Fläche:', weg: p.weg,
      rueck: { gesamt: '', nenner: '', rest: '', sonst: 'Das stimmt noch nicht. Schreibe es noch einmal.' },
      zuWenig: 'Das stimmt noch nicht. Schreibe es noch einmal.', zuViel: 'Das stimmt noch nicht. Schreibe es noch einmal.', fehler: [],
      term: { richtig: p.richtig, fehler: p.fehler.filter((f) => f.term !== p.richtig), tipp: p.tipp },
    },
    hinweise: p.hinweise, erklaerung: erkl(p.v),
  }
}
function zahl(p: Parameters<typeof schwerZahl>[0], stellen = 3): Aufgabe {
  const z = schwerZahl(p)
  return { ...z, zahl: { ...z.zahl!, stellen } }
}
const wahl = (z: [string, string][]): Wahl[] => z.map(([text, feedback]) => ({ text, feedback }))
const nichtNull = (l: (Aufgabe | null)[]): Aufgabe[] => l.filter((x): x is Aufgabe => x !== null)
const PAARE: [number, number][] = [[2, 3], [3, 4], [2, 5], [4, 5]]
const kombis = <T,>(a: number[], b: T[], nl = 3) => a.flatMap((x) => b.flatMap((y) => Array.from({ length: nl }, (_, j) => ({ x, y, L: L5(j) }))))

/* ═══════ Vorlage 1: «Zusammengesetzte Figur» ═══════ */
export function flaecheZusammenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  waehle5(kombis([2, 3, 4, 5], PAARE), 14).forEach(({ x: s, y: [tt, u], L }, i) => {
    const r = poly(L, s, tt * u)
    const a = auswahl({
      id: `flaeche-zusammen-1-${i}-${L}-${s}-${tt}-${u}`, vorlage: 'flaeche-zusammen', s: 1, themaId, stufe, frage: 'Welcher Term gibt die Fläche der ganzen Figur an?', bild: lFormBild(L, s, tt, u), richtig: r, dreh: i, hinweise: H_ZUS, v: v++,
      antworten: wahl([[r, 'Beide Rechtecke sind dabei.'], [poly(L, s, 0), 'Das zweite Rechteck fehlt.'], [poly(L, s, tt + u), 'Die Fläche eines Rechtecks ist Länge mal Breite, nicht plus.'], [poly(L, 0, tt * u + s), `Das erste Rechteck hat die Fläche ${L} mal ${L}+${s}.`]]),
    })
    if (a) e.push(a)
  })
  waehle5(kombis([2, 3, 4, 5, 6], [2, 3, 4, 5]), 14).forEach(({ x: s, y: tt, L }, i) => {
    e.push(termAufgabe({
      id: `flaeche-zusammen-2-${i}-${L}-${s}-${tt}`, vorlage: 'flaeche-zusammen', s: 2, themaId, stufe, frage: `Ein Rechteck hat die Seiten ${L} und ${L}+${s}. Daneben liegt ein Quadrat mit der Seite ${tt}. Wie gross ist die Fläche zusammen?`, richtig: poly(L, s, tt * tt),
      fehler: [{ term: poly(L, s, tt), text: 'Die Fläche des Quadrats ist Seite mal Seite.' }, { term: poly(L, s, 0), text: 'Das Quadrat fehlt noch.' }, { term: poly(L, s, 2 * tt), text: 'Das Quadrat hat Seite mal Seite, nicht doppelt.' }, { term: poly(L, 0, tt * tt + s), text: 'Das erste Rechteck hat die Fläche ' + L + ' mal ' + L + '+' + s + '.' }],
      weg: `Rechteck: ${L}(${L}+${s}) = ${poly(L, s, 0)}. Quadrat: ${tt} ⋅ ${tt} = ${tt * tt}. Zusammen: ${poly(L, s, tt * tt)}.`, tipp: `Das Quadrat hat die Fläche ${tt} mal ${tt}. Das Rechteck hat ${L} mal ${L}+${s}.`, hinweise: H_ZUS, v: v++,
    }))
  })
  const l3: { s: number; tt: number; u: number; L: string }[] = []
  for (const s of [2, 3, 4]) for (const tt of [2, 3, 5]) for (const u of [2, 3, 4]) for (const L of ['n', 'a', 'x']) l3.push({ s, tt, u, L })
  waehle5(l3, 14).forEach(({ s, tt, u, L }, i) => {
    e.push(termAufgabe({
      id: `flaeche-zusammen-3-${i}-${L}-${s}-${tt}-${u}`, vorlage: 'flaeche-zusammen', s: 3, themaId, stufe, frage: `Eine Figur besteht aus drei Teilen: einem Rechteck mit den Seiten ${L} und ${L}+${s}, einem Rechteck mit den Seiten ${L} und ${tt} und einem Quadrat mit der Seite ${u}. Wie gross ist die Fläche zusammen?`, richtig: poly(L, s + tt, u * u),
      fehler: [{ term: poly(L, s + tt, u), text: 'Die Fläche des Quadrats ist Seite mal Seite.' }, { term: poly(L, s + tt, 0), text: 'Das Quadrat fehlt noch.' }, { term: poly(L, s, u * u), text: 'Das zweite Rechteck fehlt.' }, { term: poly(L, s * tt, u * u), text: 'Die Teile mit dem Buchstaben werden addiert, nicht multipliziert.' }],
      weg: `${L}(${L}+${s}) = ${poly(L, s, 0)}. Zweites Rechteck mit den Seiten ${L} und ${tt}: ${tt}${L}. Quadrat: ${u} ⋅ ${u} = ${u * u}. Zusammen: ${poly(L, s + tt, u * u)}.`, tipp: `Rechne die drei Flächen einzeln. Das Quadrat hat ${u} mal ${u}.`, hinweise: H_ZUS, v: v++,
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 2: «Rechteck mit Loch» ═══════ */
export function flaecheLochAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  waehle5(kombis([2, 3, 4, 5], [2, 3]), 14).forEach(({ x: s, y: tt, L }, i) => {
    const r = poly(L, s, -tt * tt)
    const a = auswahl({
      id: `flaeche-loch-1-${i}-${L}-${s}-${tt}`, vorlage: 'flaeche-loch', s: 1, themaId, stufe, frage: 'Welcher Term gibt die Fläche an? Das Loch zählt nicht mit.', bild: lochBild(L, s, tt), richtig: r, dreh: i, hinweise: H_LOCH, v: v++,
      antworten: wahl([[r, 'Vom ganzen Rechteck wird das Loch abgezogen.'], [poly(L, s, 0), 'Das Loch muss noch abgezogen werden.'], [poly(L, s, tt * tt), 'Das Loch wird abgezogen, nicht dazugezählt.'], [poly(L, s, -tt), 'Die Fläche des Lochs ist Seite mal Seite.']]),
    })
    if (a) e.push(a)
  })
  waehle5(kombis([2, 3, 4, 5, 6], [2, 3]), 14).forEach(({ x: s, y: tt, L }, i) => {
    e.push(termAufgabe({
      id: `flaeche-loch-2-${i}-${L}-${s}-${tt}`, vorlage: 'flaeche-loch', s: 2, themaId, stufe, frage: `Aus einem Rechteck mit den Seiten ${L} und ${L}+${s} wird ein Quadrat mit der Seite ${tt} ausgeschnitten. Wie gross ist die Fläche, die übrig bleibt?`, richtig: poly(L, s, -tt * tt),
      fehler: [{ term: poly(L, s, tt * tt), text: 'Das Quadrat wird ausgeschnitten, also abgezogen.' }, { term: poly(L, s, 0), text: 'Das Quadrat muss noch abgezogen werden.' }, { term: poly(L, s, -tt), text: 'Die Fläche des Quadrats ist Seite mal Seite.' }, { term: poly(L, s, -2 * tt), text: 'Das Quadrat hat Seite mal Seite, nicht doppelt.' }],
      weg: `Rechteck: ${poly(L, s, 0)}. Quadrat: ${tt} ⋅ ${tt} = ${tt * tt}. Übrig: ${poly(L, s, -tt * tt)}.`, tipp: `Das Quadrat hat die Fläche ${tt} mal ${tt}. Ziehe sie vom Rechteck ab.`, hinweise: H_LOCH, v: v++,
    }))
  })
  const l3: { s: number; tt: number; a: number; b: number; L: string }[] = []
  for (const s of [1, 2, 3]) for (const tt of [2, 3, 4]) for (const [a, b] of [[1, 2], [2, 2], [1, 3]]) for (const L of ['n', 'a', 'x']) l3.push({ s, tt, a, b, L })
  waehle5(l3, 14).forEach(({ s, tt, a, b, L }, i) => {
    e.push(termAufgabe({
      id: `flaeche-loch-3-${i}-${L}-${s}-${tt}-${a}-${b}`, vorlage: 'flaeche-loch', s: 3, themaId, stufe, frage: `Ein Rechteck hat die Seiten ${L}+${s} und ${L}+${tt}. Daraus werden zwei Quadrate ausgeschnitten, eines mit der Seite ${a} und eines mit der Seite ${b}. Wie gross ist die Fläche, die übrig bleibt?`, richtig: poly(L, s + tt, s * tt - a * a - b * b),
      fehler: [{ term: poly(L, s + tt, s * tt), text: 'Die beiden Quadrate müssen noch abgezogen werden.' }, { term: poly(L, s + tt, s * tt + a * a + b * b), text: 'Die Quadrate werden abgezogen, nicht dazugezählt.' }, { term: poly(L, s + tt, s + tt - a * a - b * b), text: 'Beim Ausmultiplizieren ist die letzte Zahl das Produkt der beiden Zahlen in den Klammern.' }, { term: poly(L, s + tt, s * tt - a - b), text: 'Die Fläche eines Quadrats ist Seite mal Seite.' }],
      weg: `(${L}+${s})(${L}+${tt}) = ${poly(L, s + tt, s * tt)}. Löcher: ${a * a} + ${b * b}. Übrig: ${poly(L, s + tt, s * tt - a * a - b * b)}.`, tipp: `Multipliziere zuerst die Klammern aus. Ziehe dann ${a} mal ${a} und ${b} mal ${b} ab.`, hinweise: H_LOCH, v: v++,
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 3: «Dreieck, Parallelogramm, Trapez» ═══════ */
export function flaecheFormenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  const hs = [2, 3, 4, 5, 6, 7, 8, 9]
  const leicht: { h: number; L: string; art: 'para' | 'dreieck' }[] = []
  for (const h of hs) for (const art of ['para', 'dreieck'] as const) leicht.push({ h, L: L5(h + (art === 'para' ? 0 : 1)), art })
  waehle5(leicht, 14).forEach(({ h, L, art }, i) => {
    const r = `${h}${L}`
    const a = auswahl({
      id: `flaeche-formen-1-${i}-${art}-${L}-${h}`, vorlage: 'flaeche-formen', s: 1, themaId, stufe, frage: 'Welcher Term gibt die Fläche der Figur an?', bild: art === 'para' ? paraBild(L, h) : dreieckBild(L, h), richtig: r, dreh: i, hinweise: H_DREI, v: v++,
      antworten: art === 'para'
        ? wahl([[r, 'Grundseite mal Höhe.'], [`${L}+${h}`, 'Die Fläche ist Grundseite mal Höhe, nicht plus.'], [`${2 * h}${L}`, 'So gross ist es nicht. Rechne Grundseite mal Höhe.'], [`${h}${L}+${h}`, 'Es kommt nichts dazu. Rechne Grundseite mal Höhe.']])
        : wahl([[r, 'Das Dreieck ist halb so gross wie das Rechteck.'], [`${2 * h}${L}`, 'Das ist das ganze Rechteck. Das Dreieck ist nur halb so gross.'], [`2${L}+${h}`, 'Die Fläche ist mal, nicht plus.'], [`${L}+${h}`, 'Die Fläche ist mal, nicht plus.']]),
    })
    if (a) e.push(a)
  })
  const mit: { h: number; L: string; s: number; art: 'para' | 'dreieck' }[] = []
  for (const h of [2, 3, 4, 5, 6]) for (const s of [2, 3, 4]) for (const L of ['n', 'a', 'x']) for (const art of ['para', 'dreieck'] as const) mit.push({ h, s, L, art })
  waehle5(mit, 14).forEach(({ h, s, L, art }, i) => {
    if (art === 'para') {
      e.push(termAufgabe({
        id: `flaeche-formen-2-${i}-para-${L}-${s}-${h}`, vorlage: 'flaeche-formen', s: 2, themaId, stufe, frage: `Ein Parallelogramm hat die Grundseite ${L}+${s} und die Höhe ${h}. Wie gross ist die Fläche?`, richtig: lin5(h, h * s, L),
        fehler: [{ term: lin5(h, s, L), text: 'Die Höhe gilt für beide Teile der Grundseite.' }, { term: lin5(1, h * s, L), text: 'Die Höhe gilt auch für den Buchstaben.' }, { term: lin5(2 * h, h * s, L), text: 'Rechne Grundseite mal Höhe, nicht doppelt.' }],
        weg: `${h}(${L}+${s}) = ${lin5(h, h * s, L)}.`, tipp: `Fläche = Grundseite mal Höhe. Die Höhe ${h} gilt für ${L} und für ${s}.`, hinweise: H_DREI, v: v++,
      }))
    } else {
      e.push(termAufgabe({
        id: `flaeche-formen-2-${i}-dreieck-${L}-${s}-${h}`, vorlage: 'flaeche-formen', s: 2, themaId, stufe, frage: `Ein Dreieck hat die Grundseite ${2 * s}${L} und die Höhe ${h}. Wie gross ist die Fläche?`, richtig: lin5(h * s, 0, L),
        fehler: [{ term: lin5(2 * h * s, 0, L), text: 'Das ist das ganze Rechteck. Das Dreieck ist nur halb so gross.' }, { term: lin5(s, h, L), text: 'Die Fläche ist mal, nicht plus.' }, { term: String(h * s), text: 'Der Buchstabe gehört zur Fläche.' }],
        weg: `${2 * s}${L} mal ${h} = ${2 * h * s}${L}. Die Hälfte davon: ${h * s}${L}.`, tipp: `Rechne Grundseite mal Höhe und nimm die Hälfte. ${2 * s} mal ${h} ist ${2 * s * h}.`, hinweise: H_DREI, v: v++,
      }))
    }
  })
  const schwer: { h: number; s: number; L: string; art: 'trapez' | 'dreieck' }[] = []
  for (const h of [2, 4, 6]) for (const s of [2, 4, 6]) for (const L of ['n', 'a', 'x']) schwer.push({ h, s, L, art: 'trapez' })
  for (const h of [2, 3, 4, 5]) for (const s of [1, 2, 3]) for (const L of ['n', 'a', 'x']) schwer.push({ h, s, L, art: 'dreieck' })
  waehle5(schwer, 14).forEach(({ h, s, L, art }, i) => {
    if (art === 'trapez') {
      /* Parallelseiten L und L+s, gerade Höhe h: Fläche = (2L+s)·h/2 = hL + hs/2 */
      e.push(termAufgabe({
        id: `flaeche-formen-3-${i}-trapez-${L}-${s}-${h}`, vorlage: 'flaeche-formen', s: 3, themaId, stufe, frage: `Ein Trapez hat die parallelen Seiten ${L} und ${L}+${s} und die Höhe ${h}. Wie gross ist die Fläche?`, richtig: lin5(h, (h * s) / 2, L),
        fehler: [{ term: lin5(2 * h, h * s, L), text: 'Das ist doppelt so gross. Die Fläche ist die Summe der Parallelseiten mal Höhe, geteilt durch 2.' }, { term: lin5(h, h * s, L), text: 'Die Hälfte gilt auch für die Zahl.' }, { term: lin5(h, s, L), text: 'Die Höhe gilt für alle Teile der Summe.' }],
        weg: `Summe der Parallelseiten: ${L} + ${L}+${s} = ${lin5(2, s, L)}. Mal ${h}: ${lin5(2 * h, h * s, L)}. Die Hälfte: ${lin5(h, (h * s) / 2, L)}.`, tipp: `Addiere zuerst die beiden parallelen Seiten. Multipliziere mit ${h} und teile durch 2.`, hinweise: H_DREI, v: v++,
      }))
    } else {
      /* Dreieck mit Grundseite 2L+2s und Höhe h: Fläche = h·(L+s) */
      e.push(termAufgabe({
        id: `flaeche-formen-3-${i}-dreieck-${L}-${s}-${h}`, vorlage: 'flaeche-formen', s: 3, themaId, stufe, frage: `Ein Dreieck hat die Grundseite 2${L}+${2 * s} und die Höhe ${h}. Wie gross ist die Fläche?`, richtig: lin5(h, h * s, L),
        fehler: [{ term: lin5(2 * h, 2 * h * s, L), text: 'Das ist das ganze Rechteck. Das Dreieck ist nur halb so gross.' }, { term: lin5(h, 2 * h * s, L), text: 'Die Hälfte gilt auch für die Zahl.' }, { term: lin5(h, s, L), text: 'Die Höhe gilt für alle Teile der Grundseite.' }],
        weg: `(2${L}+${2 * s}) mal ${h} = ${lin5(2 * h, 2 * h * s, L)}. Die Hälfte: ${lin5(h, h * s, L)}.`, tipp: `Multipliziere die Grundseite mit ${h} und nimm die Hälfte davon.`, hinweise: H_DREI, v: v++,
      }))
    }
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 4: «Stimmt der Term?» ═══════ */
export function flaechePruefenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  const JA = 'Ja, das stimmt.'
  const l1: { s: number; p: [number, number]; art: number }[] = []
  for (const s of [2, 3, 4, 5]) for (const p of PAARE) for (const art of [0, 1, 2, 3]) l1.push({ s, p, art })
  waehle5(l1, 16).forEach(({ s, p: [tt, u], art }, i) => {
    const L = L5(i)
    const texte = [JA, 'Nein, ein Rechteck fehlt.', 'Nein, die Seiten wurden addiert statt malgenommen.', 'Nein, ein Rechteck wurde zweimal gezählt.']
    const beh = [poly(L, s, tt * u), poly(L, s, 0), poly(L, s, tt + u), poly(L, s, 2 * tt * u)][art]
    const richtig = texte[art]
    const a = auswahl({
      id: `flaeche-pruefen-1-${i}-${L}-${s}-${tt}-${u}-${art}`, vorlage: 'flaeche-pruefen', s: 1, themaId, stufe, frage: `${NAMEN[i % 4]} sagt: Rechteck A hat die Seiten ${L} und ${L}+${s}, Rechteck B hat die Seiten ${tt} und ${u}. Die Fläche beider zusammen ist «${beh}». Stimmt das?`, richtig, dreh: i, hinweise: H_PRUEF, v: v++,
      antworten: texte.map((x) => ({ text: x, feedback: x === richtig ? 'So ist es.' : 'Rechne jedes Rechteck einzeln aus und addiere.' })),
    })
    if (a) e.push(a)
  })
  const l2: { s: number; tt: number; art: number }[] = []
  for (const s of [2, 3, 4, 5, 6]) for (const tt of [2, 3, 4]) for (const art of [0, 1, 2, 3]) l2.push({ s, tt, art })
  waehle5(l2, 16).forEach(({ s, tt, art }, i) => {
    const L = L5(i + 1)
    const texte = [JA, 'Nein, das Loch wurde nicht abgezogen.', 'Nein, das Loch wurde dazugezählt.', 'Nein, die Seite des Lochs wurde nicht mit sich selbst malgenommen.']
    const beh = [poly(L, s, -tt * tt), poly(L, s, 0), poly(L, s, tt * tt), poly(L, s, -tt)][art]
    const richtig = texte[art]
    const a = auswahl({
      id: `flaeche-pruefen-2-${i}-${L}-${s}-${tt}-${art}`, vorlage: 'flaeche-pruefen', s: 2, themaId, stufe, frage: `${NAMEN[i % 4]} sagt: Ein Rechteck hat die Seiten ${L} und ${L}+${s}. Ein Quadrat mit der Seite ${tt} wird ausgeschnitten. Die Fläche, die übrig bleibt, ist «${beh}». Stimmt das?`, richtig, dreh: i, hinweise: H_PRUEF, v: v++,
      antworten: texte.map((x) => ({ text: x, feedback: x === richtig ? 'So ist es.' : 'Rechne das ganze Rechteck aus und ziehe das Loch ab.' })),
    })
    if (a) e.push(a)
  })
  const l3: { n: number; s: number; p: [number, number] }[] = []
  for (const n of [3, 4, 5, 6, 7, 8]) for (const s of [2, 3, 4]) for (const p of PAARE) l3.push({ n, s, p })
  waehle5(l3, 15).forEach(({ n, s, p: [tt, u] }, i) => {
    e.push(zahl({
      id: `flaeche-pruefen-3-${i}-${n}-${s}-${tt}-${u}`, vorlage: 'flaeche-pruefen', schw: 3, themaId, stufe, frage: `Rechteck A hat die Seiten n und n+${s}, Rechteck B hat die Seiten ${tt} und ${u}. Wir setzen n = ${n} ein. Wie gross ist die Fläche beider zusammen?`, etikett: 'Fläche:', wert: n * (n + s) + tt * u,
      fehler: [{ wert: n * (n + s), text: 'Rechteck B fehlt noch.' }, { wert: n * (n + s) + tt + u, text: 'Die Fläche eines Rechtecks ist Länge mal Breite.' }, { wert: n + (n + s) + tt * u, text: 'Rechteck A hat die Fläche Länge mal Breite.' }],
      weg: `A: ${n} ⋅ ${n + s} = ${n * (n + s)}. B: ${tt} ⋅ ${u} = ${tt * u}. Zusammen: ${n * (n + s) + tt * u}.`, hinweise: H_ZAHL, erklaerung: erkl(v++),
    }))
  })
  return nichtNull(e)
}
