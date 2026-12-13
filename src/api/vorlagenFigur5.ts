/* Level 5: Lernziel 5.4 «Für Figuren aus mehreren Teilen Terme für Umfang, Fläche oder Rauminhalt aufstellen».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Bilder: nur leicht und teils mittel; schwer ist immer Text. */
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { L5, lForm, lin5, quader, rechteck, treppe, waehle5, zweiRechtecke, type Bild } from './figur'

const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Figuren in Teile zerlegen', [{ titel: 'Teile zählen', text: 'Zerlege die Figur in einfache Teile. Rechne jeden Teil einzeln aus und zähle die Ergebnisse zusammen.' }], 'Figur zerlegen, Teile rechnen, zusammenzählen.'),
  figurMitmach: { v },
})
const H_UMFANG = ['Der Umfang ist der Weg um die ganze Figur. Welche Seiten gehören dazu?', 'Zähle alle Seiten am Rand zusammen. Gleiche Seiten kannst du zusammenfassen.', 'Schreibe zuerst alle Randseiten als Summe auf.']
const H_FLAECHE = ['In welche einfachen Rechtecke kannst du die Figur zerlegen?', 'Die Fläche jedes Teils ist Breite mal Höhe. Zähle die Flächen der Teile zusammen.', 'Rechne zuerst die Fläche eines Teils aus.']
const H_RAUM = ['Wie berechnet man den Rauminhalt eines Quaders?', 'Rauminhalt: Länge mal Breite mal Höhe. Fasse die Zahlen zusammen.', 'Schreibe die drei Kantenlängen als Produkt auf.']
const H_WERT = ['Setze zuerst die Zahl für den Buchstaben ein.', 'Rechne zuerst Mal, dann Plus oder Minus.', 'Rechne zuerst das Mal mit der eingesetzten Zahl.']

function auswahl(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; bild?: Bild; antworten: { text: string; feedback: string }[]; richtig: string; dreh: number; hinweise: string[]; v: number }): Aufgabe | null {
  const einmalig = p.antworten.filter((x, i) => p.antworten.findIndex((y) => y.text === x.text) === i)
  if (einmalig.length < 4) return null
  const g = rot(einmalig.slice(0, 4), p.dreh % 4)
  return { id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: p.bild ?? null, antworten: g, richtig: g.findIndex((x) => x.text === p.richtig), mischen: false, hinweise: p.hinweise, erklaerung: erkl(p.v) }
}
function termAufgabe(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; bild?: Bild; richtig: string; fehler: { term: string; text: string }[]; weg: string; tipp: string; hinweise: string[]; v: number }): Aufgabe {
  return {
    id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: p.bild ?? null,
    antworten: [{ text: p.richtig, feedback: p.weg }], richtig: 0, mischen: false,
    zahl: {
      wert: 0, gesamt: -1, nenner: -1, restZahl: -1, stellen: 10, etikett: 'Term:', weg: p.weg,
      rueck: { gesamt: '', nenner: '', rest: '', sonst: 'Das stimmt noch nicht. Schreibe es noch einmal.' },
      zuWenig: 'Das stimmt noch nicht. Schreibe es noch einmal.', zuViel: 'Das stimmt noch nicht. Schreibe es noch einmal.', fehler: [],
      term: { richtig: p.richtig, fehler: p.fehler.filter((f) => f.term !== p.richtig), tipp: p.tipp },
    },
    hinweise: p.hinweise, erklaerung: erkl(p.v),
  }
}
const nichtNull = (l: (Aufgabe | null)[]): Aufgabe[] => l.filter((x): x is Aufgabe => x !== null)
const ant = (z: [string, string][]) => z.map(([text, feedback]) => ({ text, feedback }))

/* ═══════ Vorlage 1: «Umfang» ═══════ */
export function figurUmfangAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  const l1: { h: number; flip: boolean }[] = []
  for (let h = 2; h <= 9; h++) for (const flip of [false, true]) l1.push({ h, flip })
  waehle5(l1, 16).forEach(({ h, flip }, i) => {
    const L = L5(i)
    const [br, ho] = flip ? [String(h), L] : [L, String(h)]
    const r = lin5(2, 2 * h, L)
    const x = auswahl({
      id: `figur-umfang-1-${i}-${L}-${h}-${flip ? 'h' : 'b'}`, vorlage: 'figur-umfang', s: 1, themaId, stufe, frage: 'Welcher Term gibt den Umfang?', bild: rechteck(br, ho), richtig: r, dreh: i, hinweise: H_UMFANG, v: v++,
      antworten: ant([[r, 'Beide Seiten kommen zweimal vor.'], [lin5(1, 2 * h, L), 'Der Buchstabe kommt zweimal vor.'], [lin5(2, h, L), 'Die Zahl kommt zweimal vor.'], [lin5(2 * h, 0, L), 'Der Umfang ist eine Summe der Seiten, kein Produkt.']]),
    })
    if (x) e.push(x)
  })
  const l2: { h: number; w: number }[] = []
  for (let h = 2; h <= 7; h++) for (let w = 2; w <= 7; w++) l2.push({ h, w })
  waehle5(l2, 14).forEach(({ h, w }, i) => {
    const L = L5(i + 1)
    const r = lin5(2, 2 * (w + h), L)
    e.push(termAufgabe({
      id: `figur-umfang-2-${i}-${L}-${h}-${w}`, vorlage: 'figur-umfang', s: 2, themaId, stufe, frage: 'Schreibe den Umfang der ganzen Figur als Term.', bild: zweiRechtecke(L, String(w), String(h)), richtig: r,
      fehler: [{ term: lin5(2, 2 * w + 4 * h, L), text: 'Die Linie in der Mitte gehört nicht zum Umfang.' }, { term: lin5(2, w + 2 * h, L), text: 'Die Breite der zweiten Figur kommt oben und unten vor.' }, { term: lin5(1, w + h, L), text: 'Das ist nur der halbe Umfang.' }],
      weg: `Oben und unten je ${L}+${w}, links und rechts je ${h}. Zusammen: ${r}.`, tipp: 'Gehe einmal rund um die ganze Figur. Die Linie in der Mitte zählt nicht.', hinweise: H_UMFANG, v: v++,
    }))
  })
  const ecke: { h: number; q: number }[] = []
  for (let h = 3; h <= 9; h++) for (let q = 1; q <= Math.min(4, h - 1); q++) ecke.push({ h, q })
  waehle5(ecke, 8).forEach(({ h, q }, i) => {
    const L = L5(i + 2)
    const r = lin5(2, 2 * h, L)
    e.push(termAufgabe({
      id: `figur-umfang-3-ecke-${i}-${L}-${h}-${q}`, vorlage: 'figur-umfang', s: 3, themaId, stufe, frage: `Ein Rechteck ist ${L} breit und ${h} hoch. In einer Ecke wird ein Quadrat mit der Seite ${q} ausgeschnitten. Schreibe den Umfang der neuen Figur als Term.`, richtig: r,
      fehler: [{ term: lin5(2, 2 * h - 2 * q, L), text: 'Das Stück in der Ecke verkürzt den Rand nicht.' }, { term: lin5(2, 2 * h + 2 * q, L), text: 'Das Stück in der Ecke verlängert den Rand nicht.' }, { term: lin5(1, h, L), text: 'Das ist nur der halbe Umfang.' }],
      weg: `Der Rand wird nur anders geführt, die Summe bleibt gleich: ${L} oben, ${L} unten, ${h} links, ${h} rechts. Es ergibt ${r}.`, tipp: 'Fahre mit dem Finger rund um die Figur. Wie lang ist der Weg im Vergleich zum Rechteck?', hinweise: H_UMFANG, v: v++,
    }))
  })
  const nebenan = [2, 3, 4, 5, 6, 7, 8, 9]
  waehle5(nebenan, 8).forEach((h, i) => {
    const L = L5(i + 3)
    const r = lin5(2, 4 * h, L)
    e.push(termAufgabe({
      id: `figur-umfang-3-quadrat-${i}-${L}-${h}`, vorlage: 'figur-umfang', s: 3, themaId, stufe, frage: `Ein Rechteck ist ${L} breit und ${h} hoch. Daneben liegt ein Quadrat mit der Seite ${h}. Beide berühren sich an einer ganzen Seite. Schreibe den Umfang der ganzen Figur als Term.`, richtig: r,
      fehler: [{ term: lin5(2, 6 * h, L), text: 'Die Seite, an der sich beide berühren, gehört nicht zum Umfang.' }, { term: lin5(2, 2 * h, L), text: 'Das ist nur der Umfang des Rechtecks. Das Quadrat gehört dazu.' }, { term: lin5(2, 3 * h, L), text: 'Oben und unten kommt das Quadrat je einmal vor, rechts und links je einmal die Höhe.' }],
      weg: `Oben und unten je ${L}+${h}, links und rechts je ${h}. Es ergibt ${r}.`, tipp: 'Zeichne die ganze Figur als ein grosses Rechteck. Wie breit und wie hoch ist es?', hinweise: H_UMFANG, v: v++,
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 2: «Fläche aus Teilen» ═══════ */
export function figurFlaecheAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  const l1: { h1: number; w2: number; h2: number }[] = []
  for (let h1 = 2; h1 <= 5; h1++) for (let w2 = 2; w2 <= 4; w2++) for (let h2 = 2; h2 <= 4; h2++) l1.push({ h1, w2, h2 })
  waehle5(l1, 16).forEach(({ h1, w2, h2 }, i) => {
    const L = L5(i)
    const r = lin5(h1, w2 * h2, L)
    const x = auswahl({
      id: `figur-flaeche-1-${i}-${L}-${h1}-${w2}-${h2}`, vorlage: 'figur-flaeche', s: 1, themaId, stufe, frage: 'Welcher Term gibt die ganze Fläche?', bild: lForm(L, h1, w2, h2), richtig: r, dreh: i, hinweise: H_FLAECHE, v: v++,
      antworten: ant([[r, 'Beide Teile sind richtig gerechnet.'], [lin5(h1 + h2, 0, L), 'Der obere Teil ist nicht so breit wie der untere.'], [lin5(h1, w2 + h2, L), 'Die Fläche des oberen Teils ist Breite mal Höhe.'], [lin5(1, w2 * h2, L), 'Die Höhe des unteren Teils gehört vor den Buchstaben.']]),
    })
    if (x) e.push(x)
  })
  const l2: { h1: number; w2: number; h2: number; w3: number; h3: number }[] = []
  for (let h1 = 2; h1 <= 4; h1++) for (const w2 of [3, 4]) for (const w3 of [1, 2]) for (let h2 = 1; h2 <= 3; h2++) for (let h3 = 1; h3 <= 3; h3++) l2.push({ h1, w2, h2, w3, h3 })
  waehle5(l2, 14).forEach(({ h1, w2, h2, w3, h3 }, i) => {
    const L = L5(i + 1)
    const r = lin5(h1, w2 * h2 + w3 * h3, L)
    e.push(termAufgabe({
      id: `figur-flaeche-2-${i}-${L}-${h1}-${w2}-${h2}-${w3}-${h3}`, vorlage: 'figur-flaeche', s: 2, themaId, stufe, frage: 'Schreibe die ganze Fläche als Term.', bild: treppe(L, h1, w2, h2, w3, h3), richtig: r,
      fehler: [{ term: lin5(h1, w2 * h2, L), text: 'Der oberste Teil fehlt.' }, { term: lin5(h1, w2 + h2 + w3 + h3, L), text: 'Die Fläche eines Teils ist Breite mal Höhe, nicht Breite plus Höhe.' }, { term: lin5(h1 + h2 + h3, 0, L), text: 'Die oberen Teile sind nicht so breit wie der untere.' }],
      weg: `Unten ${h1}${L}. Mitte ${w2} ⋅ ${h2} = ${w2 * h2}. Oben ${w3} ⋅ ${h3} = ${w3 * h3}. Zusammen: ${r}.`, tipp: 'Rechne jeden der drei Teile einzeln aus. Zähle dann die Flächen zusammen.', hinweise: H_FLAECHE, v: v++,
    }))
  })
  const l3: { h: number; q: number; r: number }[] = []
  for (let h = 3; h <= 9; h++) for (let q = 1; q <= 3; q++) for (let r = 1; r <= 3; r++) l3.push({ h, q, r })
  waehle5(l3, 14).forEach(({ h, q, r: rr }, i) => {
    const L = L5(i + 2)
    const ter = lin5(h, -q * rr, L)
    const loch = q === rr ? `ein Quadrat mit der Seite ${q}` : `ein Rechteck, das ${q} breit und ${rr} hoch ist`
    e.push(termAufgabe({
      id: `figur-flaeche-3-${i}-${L}-${h}-${q}-${rr}`, vorlage: 'figur-flaeche', s: 3, themaId, stufe, frage: `Ein Rechteck ist ${L} breit und ${h} hoch. Aus einer Ecke wird ${loch} ausgeschnitten. Schreibe die Fläche der neuen Figur als Term.`, richtig: ter,
      fehler: [{ term: lin5(h, q * rr, L), text: 'Das ausgeschnittene Stück wird abgezogen, nicht dazugezählt.' }, { term: lin5(h, -(q + rr), L), text: 'Die Fläche des Stücks ist Breite mal Höhe, nicht Breite plus Höhe.' }, { term: lin5(h - q * rr, 0, L), text: 'Das Stück hat keinen Buchstaben. Es wird als Zahl abgezogen.' }],
      weg: `Ganzes Rechteck: ${h}${L}. Ausgeschnitten: ${q} ⋅ ${rr} = ${q * rr}. Übrig: ${ter}.`, tipp: 'Rechne die Fläche des ganzen Rechtecks aus. Ziehe dann die Fläche des ausgeschnittenen Stücks ab.', hinweise: H_FLAECHE, v: v++,
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 3: «Rauminhalt» ═══════ */
export function figurRaumAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  const l1: { b: number; c: number }[] = []
  for (let b = 2; b <= 6; b++) for (let c = 2; c <= 6; c++) if (b !== c) l1.push({ b, c })
  waehle5(l1, 16).forEach(({ b, c }, i) => {
    const L = L5(i)
    const r = lin5(b * c, 0, L)
    const x = auswahl({
      id: `figur-raum-1-${i}-${L}-${b}-${c}`, vorlage: 'figur-raum', s: 1, themaId, stufe, frage: 'Welcher Term gibt den Rauminhalt?', bild: quader(L, b, c), richtig: r, dreh: i, hinweise: H_RAUM, v: v++,
      antworten: ant([[r, 'Länge, Breite und Höhe werden malgenommen.'], [lin5(1, b + c, L), 'Die drei Kanten werden malgenommen, nicht zusammengezählt.'], [lin5(b + c, 0, L), 'Die Zahlen werden malgenommen, nicht zusammengezählt.'], [lin5(1, b * c, L), 'Der Buchstabe wird mit den Zahlen malgenommen, nicht dazugezählt.']]),
    })
    if (x) e.push(x)
  })
  const l2: { b1: number; c1: number; b2: number; c2: number }[] = []
  for (let b1 = 2; b1 <= 5; b1++) for (let c1 = 2; c1 <= 5; c1++) for (let b2 = 2; b2 <= 5; b2++) for (let c2 = 2; c2 <= 5; c2++) if (b1 * c1 !== b2 * c2) l2.push({ b1, c1, b2, c2 })
  waehle5(l2, 14).forEach(({ b1, c1, b2, c2 }, i) => {
    const L = L5(i + 1)
    const r = lin5(b1 * c1 + b2 * c2, 0, L)
    e.push(termAufgabe({
      id: `figur-raum-2-${i}-${L}-${b1}-${c1}-${b2}-${c2}`, vorlage: 'figur-raum', s: 2, themaId, stufe, frage: `Ein Quader ist ${L} lang, ${b1} breit und ${c1} hoch. Ein zweiter Quader ist ${L} lang, ${b2} breit und ${c2} hoch. Schreibe den gesamten Rauminhalt der beiden Quader als Term.`, richtig: r,
      fehler: [{ term: lin5(b1 * c1, 0, L), text: 'Der zweite Quader gehört auch dazu.' }, { term: lin5(b1 * c1 * b2 * c2, 0, L), text: 'Die beiden Rauminhalte werden zusammengezählt, nicht malgenommen.' }, { term: lin5(1, b1 * c1 + b2 * c2, L), text: 'Der Rauminhalt jedes Quaders enthält den Buchstaben.' }],
      weg: `Erster Quader: ${b1} ⋅ ${c1} = ${b1 * c1}, also ${lin5(b1 * c1, 0, L)}. Zweiter: ${b2} ⋅ ${c2} = ${b2 * c2}, also ${lin5(b2 * c2, 0, L)}. Zusammen: ${r}.`, tipp: 'Rechne den Rauminhalt jedes Quaders einzeln aus. Zähle beide zusammen.', hinweise: H_RAUM, v: v++,
    }))
  })
  const l3: { b: number; c: number; q: number }[] = []
  for (let b = 3; b <= 7; b++) for (let c = 3; c <= 7; c++) for (let q = 1; q <= 2; q++) l3.push({ b, c, q })
  waehle5(l3, 14).forEach(({ b, c, q }, i) => {
    const L = L5(i + 2)
    const r = lin5(b * c, -q * q * q, L)
    e.push(termAufgabe({
      id: `figur-raum-3-${i}-${L}-${b}-${c}-${q}`, vorlage: 'figur-raum', s: 3, themaId, stufe, frage: `Ein Quader ist ${L} lang, ${b} breit und ${c} hoch. Aus einer Ecke wird ein Würfel mit der Kante ${q} ausgeschnitten. Schreibe den Rauminhalt des übrigen Körpers als Term.`, richtig: r,
      fehler: [{ term: lin5(b * c, q * q * q, L), text: 'Der ausgeschnittene Würfel wird abgezogen, nicht dazugezählt.' }, { term: lin5(b * c, -3 * q, L), text: 'Der Rauminhalt des Würfels ist Kante mal Kante mal Kante.' }, { term: lin5(b * c - q * q * q, 0, L), text: 'Der Würfel hat keinen Buchstaben. Er wird als Zahl abgezogen.' }],
      weg: `Ganzer Quader: ${b} ⋅ ${c} = ${b * c}, also ${lin5(b * c, 0, L)}. Würfel: ${q} ⋅ ${q} ⋅ ${q} = ${q * q * q}. Übrig: ${r}.`, tipp: 'Rechne den Rauminhalt des ganzen Quaders aus. Ziehe dann den Rauminhalt des Würfels ab.', hinweise: H_RAUM, v: v++,
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 4: «Term und Zahl» ═══════ */
const GROESSEN = ['Die Fläche einer Figur', 'Der Umfang einer Figur', 'Der Rauminhalt eines Quaders']
export function figurWertAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  const l1: { a: number; b: number; k: number }[] = []
  for (let a = 2; a <= 6; a++) for (const b of [2, 3, 5, 7, 8]) for (let k = 2; k <= 7; k++) l1.push({ a, b, k })
  waehle5(l1, 18).forEach(({ a, b, k }, i) => {
    const L = L5(i)
    const r = String(a * k + b)
    const x = auswahl({
      id: `figur-wert-1-${i}-${L}-${a}-${b}-${k}`, vorlage: 'figur-wert', s: 1, themaId, stufe, frage: `${GROESSEN[i % 3]} ist ${lin5(a, b, L)}. Wie gross ist das bei ${L} = ${k}?`, richtig: r, dreh: i, hinweise: H_WERT, v: v++,
      antworten: ant([[r, 'Zuerst das Mal, dann das Plus.'], [String(a + k + b), 'Zwischen ' + a + ' und dem Buchstaben steht ein Mal.'], [String(a * (k + b)), 'Zuerst kommt das Mal, danach das Plus.'], [String(a * k), 'Die Zahl am Ende fehlt.']]),
    })
    if (x) e.push(x)
  })
  const l2: { h: number; q: number; k: number }[] = []
  for (let h = 2; h <= 6; h++) for (let q = 2; q <= 4; q++) for (let k = 3; k <= 8; k++) l2.push({ h, q, k })
  waehle5(l2, 14).forEach(({ h, q, k }, i) => {
    const L = L5(i + 1)
    e.push(schwerZahl({
      id: `figur-wert-2-${i}-${L}-${h}-${q}-${k}`, vorlage: 'figur-wert', schw: 2, themaId, stufe, frage: `Eine Figur besteht aus einem Rechteck, das ${L} lang und ${h} breit ist, und einem Quadrat mit der Seite ${q}. Wie gross ist die Fläche bei ${L} = ${k}?`, etikett: 'Fläche:', wert: h * k + q * q,
      fehler: [{ wert: h * k + q, text: 'Die Fläche des Quadrats ist Seite mal Seite.' }, { wert: h * (k + q * q), text: 'Das Quadrat hat nicht die Höhe des Rechtecks. Es ist ein eigener Teil.' }, { wert: h * k, text: 'Das Quadrat gehört zur Figur.' }],
      weg: `Rechteck: ${h} ⋅ ${k} = ${h * k}. Quadrat: ${q} ⋅ ${q} = ${q * q}. Zusammen: ${h * k + q * q}.`, hinweise: H_FLAECHE, erklaerung: erkl(v++),
    }))
  })
  const l3: { h1: number; h2: number; q: number; k: number }[] = []
  for (let h1 = 2; h1 <= 4; h1++) for (let h2 = h1 + 1; h2 <= 6; h2++) for (let q = 2; q <= 5; q++) for (let k = 3; k <= 8; k++) if (h2 * k !== h1 * k + q * q) l3.push({ h1, h2, q, k })
  waehle5(l3, 14).forEach(({ h1, h2, q, k }, i) => {
    const L = L5(i + 2)
    const A = h1 * k + q * q
    const B = h2 * k
    e.push(schwerZahl({
      id: `figur-wert-3-${i}-${L}-${h1}-${h2}-${q}-${k}`, vorlage: 'figur-wert', schw: 3, themaId, stufe, frage: `Figur A besteht aus einem Rechteck, das ${L} lang und ${h1} breit ist, und einem Quadrat mit der Seite ${q}. Figur B ist ein Rechteck, das ${L} lang und ${h2} breit ist. Um wie viel unterscheiden sich die beiden Flächen bei ${L} = ${k}?`, etikett: 'Unterschied:', wert: Math.abs(A - B),
      fehler: [{ wert: A, text: 'Das ist die Fläche von Figur A. Gesucht ist der Unterschied.' }, { wert: B, text: 'Das ist die Fläche von Figur B. Gesucht ist der Unterschied.' }, { wert: A + B, text: 'Der Unterschied ergibt sich durch Abziehen.' }],
      weg: `Figur A: ${h1} ⋅ ${k} + ${q} ⋅ ${q} = ${A}. Figur B: ${h2} ⋅ ${k} = ${B}. Unterschied: ${Math.abs(A - B)}.`, hinweise: H_FLAECHE, erklaerung: erkl(v++),
    }))
  })
  return nichtNull(e)
}
