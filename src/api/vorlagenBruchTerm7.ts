/* Level 7: Lernziel 7.4 «Terme mit Brüchen vereinfachen».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Keine Bilder in den Aufgaben. Ein Buchstabe, Nenner 2 bis 12 als Zahl.
   Brüche stehen in den Texten mit Schrägstrich, zum Beispiel «n/2». Die Antworten werden mit Zähler und Nenner eingegeben (Text «5n/6»). */
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { bruchTermStatus } from './bruchTerm'
import { waehle5 } from './klammer'

const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const BUCH = ['n', 'a', 'x']
const ggt = (a: number, b: number): number => (b === 0 ? a : ggt(b, a % b))
const kgv = (a: number, b: number) => (a * b) / ggt(a, b)
/** Bruch «c L/d» als Text, gekürzt: frac('n', 6, 9) → «2n/3», frac('n', 3, 3) → «n» */
export function frac(L: string, c: number, d: number): string {
  const g = ggt(Math.abs(c), d)
  const cc = c / g
  const dd = d / g
  const z = cc === 1 ? L : `${cc}${L}`
  return dd === 1 ? z : `${z}/${dd}`
}
/** Bruch ohne zu kürzen */
const roh = (L: string, c: number, d: number) => `${c === 1 ? '' : c}${L}/${d}`
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Brüche mit Buchstaben', [{ titel: 'Gleichnamig machen', text: 'Brüche mit Buchstaben behandelt man wie Brüche mit Zahlen: erst gleichnamig machen, dann zusammenfassen, dann kürzen.' }], 'Der Buchstabe bleibt stehen.'),
  bruchTermMitmach: { v },
})
const H_GLEICH = ['Haben beide Brüche denselben Nenner?', 'Mache die Nenner gleich: Zähler und Nenner mit derselben Zahl multiplizieren. Dann werden nur die Zähler zusammengezählt.', 'Schreibe zuerst beide Brüche mit dem gemeinsamen Nenner auf.']
const H_KUERZEN = ['Gibt es eine Zahl, durch die Zähler und Nenner teilbar sind?', 'Teile Zähler und Nenner durch dieselbe Zahl. Der Buchstabe bleibt stehen.', 'Suche zuerst die grösste Zahl, die in beiden Zahlen steckt.']
const H_EINSETZEN = ['Was bedeutet der Bruchstrich?', 'Rechne zuerst den ganzen Zähler aus. Teile dann durch den Nenner.', 'Setze die Zahl ein und rechne den Zähler aus.']
const H_ZWEI = ['Ersetze den Buchstaben überall durch die Zahl.', 'Rechne zuerst jeden Bruch einzeln aus. Zähle dann die Ergebnisse zusammen.', 'Rechne zuerst den ersten Bruch aus.']
const H_ZAEHLER = ['Wie weit geht der Bruchstrich?', 'Rechne zuerst den ganzen Zähler aus. Teile erst am Schluss durch den Nenner.', 'Beginne mit dem Teil, in dem der Buchstabe steht.']
const H_SAGT = ['Darf man die Nenner einfach zusammenzählen?', 'Setze für den Buchstaben eine Zahl ein und vergleiche beide Seiten. Oder mache die Nenner gleich.', 'Rechne zuerst nur den ersten Bruch mit deiner Zahl aus.']
const H_ALLTAG = ['Welche Teile kommen in der Geschichte vor? Was ist gefragt?', 'Schreibe zuerst auf, wie gross jeder Teil ist. Mach danach die Brüche gleichnamig.', 'Suche einen Nenner, der für beide Brüche passt.']

interface Wahl { text: string; feedback: string }
function auswahl(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; antworten: Wahl[]; richtig: string; dreh: number; hinweise: string[]; v: number }): Aufgabe | null {
  const einmalig = p.antworten.filter((x, i) => p.antworten.findIndex((y) => y.text === x.text) === i)
  if (einmalig.length < 4) return null
  const g = rot(einmalig.slice(0, 4), p.dreh % 4)
  return { id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: null, antworten: g, richtig: g.findIndex((x) => x.text === p.richtig), mischen: false, hinweise: p.hinweise, erklaerung: erkl(p.v) }
}
function bruchAufgabe(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; richtig: string; fehler: { term: string; text: string }[]; weg: string; tipp: string; hinweise: string[]; v: number }): Aufgabe {
  return {
    id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: null,
    antworten: [{ text: p.richtig, feedback: p.weg }], richtig: 0, mischen: false,
    zahl: {
      wert: 0, gesamt: -1, nenner: -1, restZahl: -1, stellen: 14, etikett: 'Bruch:', weg: p.weg,
      rueck: { gesamt: '', nenner: '', rest: '', sonst: '' },
      fehler: [],
      term: { richtig: p.richtig, fehler: p.fehler.filter((f) => !f.term.includes('NaN') && bruchTermStatus(f.term, p.richtig) === 'falsch'), tipp: p.tipp },
    },
    hinweise: p.hinweise, erklaerung: erkl(p.v),
  }
}
function zahl(p: Parameters<typeof schwerZahl>[0], stellen = 3): Aufgabe {
  const z = schwerZahl({ ...p, fehler: p.fehler.filter((f) => f.wert !== p.wert && f.wert > 0) })
  return { ...z, zahl: { ...z.zahl!, stellen } }
}
const wahl = (z: [string, string][]): Wahl[] => z.map(([text, feedback]) => ({ text, feedback }))
const nichtNull = (l: (Aufgabe | null)[]): Aufgabe[] => l.filter((x): x is Aufgabe => x !== null)
const BR = 'Schreibe das Ergebnis als Bruch mit Zähler und Nenner, so weit wie möglich gekürzt.'

const NENNER: [number, number][] = [[2, 4], [2, 3], [3, 6], [2, 6], [3, 4], [4, 6], [4, 2], [6, 2], [6, 3], [4, 3], [6, 4], [3, 2]]

/** Keine Brüche wie 2x/2 oder 2n/4: Sie wären schon vor dem Zusammenfassen kürzbar */
const glatt = (d: [number, number], c: [number, number]) => ggt(c[0], d[0]) === 1 && ggt(c[1], d[1]) === 1

/* ═══════ Vorlage 1: «Gleichnamig machen» ═══════ */
export function bruchTermGleichnamigAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  const l1: { d: [number, number]; L: string }[] = []
  for (const d of NENNER) for (const L of BUCH) l1.push({ d, L })
  let n1 = 0
  for (const { d: [d1, d2], L } of waehle5(l1, 40)) {
    if (n1 >= 14) break
    const k = kgv(d1, d2)
    const o = auswahl({
      id: `bruch-term-gleichnamig-1-${n1}-${L}-${d1}-${d2}`, vorlage: 'bruch-term-gleichnamig', s: 1, themaId, stufe, frage: `Du willst ${L}/${d1} + ${L}/${d2} zusammenfassen. Welches ist der kleinste Nenner, der für beide Brüche passt?`, richtig: String(k), dreh: n1, hinweise: H_GLEICH, v: v++,
      antworten: wahl([[String(k), 'Das ist die kleinste Zahl, in die beide Nenner passen.'], ...[d1 * d2, d1 + d2, Math.max(d1, d2) + 1, Math.min(d1, d2)].filter((x, j, a) => x !== k && x > 1 && a.indexOf(x) === j).slice(0, 3).map((x): [string, string] => [String(x), x % d1 ? `${d1} passt nicht genau in ${x}.` : x % d2 ? `${d2} passt nicht genau in ${x}.` : `${x} passt für beide, aber es geht noch kleiner.`])]),
    })
    if (o) { e.push(o); n1++ }
  }
  const l2: { d: [number, number]; c: [number, number]; L: string }[] = []
  for (const d of NENNER) for (const c of [[1, 1], [2, 1], [1, 2]] as [number, number][]) for (const L of BUCH) { const k = kgv(d[0], d[1]); if (glatt(d, c) && ((k / d[0]) * c[0] + (k / d[1]) * c[1]) % k !== 0) l2.push({ d, c, L }) }
  waehle5(l2, 14).forEach(({ d: [d1, d2], c: [c1, c2], L }, i) => {
    const k = kgv(d1, d2)
    const z = (k / d1) * c1 + (k / d2) * c2
    e.push(bruchAufgabe({
      id: `bruch-term-gleichnamig-2-${i}-${L}-${d1}-${d2}-${c1}-${c2}`, vorlage: 'bruch-term-gleichnamig', s: 2, themaId, stufe, frage: `Fasse zusammen: ${roh(L, c1, d1)} + ${roh(L, c2, d2)}. ${BR}`, richtig: frac(L, z, k),
      fehler: [{ term: `${c1 + c2}${L}/${d1 + d2}`, text: 'Zähler und Nenner dürfen nicht einfach addiert werden. Mache zuerst die Nenner gleich.' }, { term: `${c1 + c2}${L}/${k}`, text: 'Die Zähler müssen auch mit der Erweiterungszahl malgenommen werden.' }, { term: roh(L, z + 1, k), text: 'Die Zähler stimmen nicht. Erweitere jeden Zähler mit der Zahl, mit der du den Nenner erweiterst.' }],
      weg: `Gemeinsamer Nenner ${k}: ${roh(L, (k / d1) * c1, k)} + ${roh(L, (k / d2) * c2, k)} = ${roh(L, z, k)}${frac(L, z, k) === roh(L, z, k) ? '' : `, gekürzt ${frac(L, z, k)}`}.`, tipp: `Der gemeinsame Nenner ist ${k}. Erweitere beide Brüche auf Nenner ${k} und addiere die Zähler.`, hinweise: H_GLEICH, v: v++,
    }))
  })
  const l3: { d: [number, number]; c: [number, number]; L: string; minus: boolean }[] = []
  for (const d of [[2, 3], [3, 2], [3, 4], [4, 3], [4, 6], [6, 4], [2, 6], [3, 6]] as [number, number][]) for (const c of [[1, 1], [2, 1], [1, 2], [3, 1]] as [number, number][]) for (const L of BUCH) for (const minus of [false, true]) {
    const k = kgv(d[0], d[1])
    const z = (k / d[0]) * c[0] + (minus ? -1 : 1) * (k / d[1]) * c[1]
    if (glatt(d, c) && z > 0 && z % k !== 0) l3.push({ d, c, L, minus })
  }
  waehle5(l3, 15).forEach(({ d: [d1, d2], c: [c1, c2], L, minus }, i) => {
    const k = kgv(d1, d2)
    const z = (k / d1) * c1 + (minus ? -1 : 1) * (k / d2) * c2
    e.push(bruchAufgabe({
      id: `bruch-term-gleichnamig-3-${i}-${L}-${d1}-${d2}-${c1}-${c2}-${minus ? 'm' : 'p'}`, vorlage: 'bruch-term-gleichnamig', s: 3, themaId, stufe, frage: `Fasse zusammen: ${roh(L, c1, d1)} ${minus ? '−' : '+'} ${roh(L, c2, d2)}. ${BR}`, richtig: frac(L, z, k),
      fehler: [{ term: `${c1 + (minus ? -1 : 1) * c2}${L}/${d1 + d2}`, text: 'Zähler und Nenner dürfen nicht einfach zusammengerechnet werden. Mache zuerst die Nenner gleich.' }, { term: frac(L, (k / d1) * c1 + (minus ? 1 : -1) * (k / d2) * c2, k), text: minus ? 'Beim Minus werden die Zähler abgezogen, nicht addiert.' : 'Beim Plus werden die Zähler addiert, nicht abgezogen.' }, { term: `${c1 + (minus ? -1 : 1) * c2}${L}/${k}`, text: 'Die Zähler müssen auch erweitert werden.' }],
      weg: `Gemeinsamer Nenner ${k}: ${roh(L, (k / d1) * c1, k)} ${minus ? '−' : '+'} ${roh(L, (k / d2) * c2, k)} = ${roh(L, z, k)}${frac(L, z, k) === roh(L, z, k) ? '' : `, gekürzt ${frac(L, z, k)}`}.`, tipp: `Der gemeinsame Nenner ist ${k}. Erweitere beide Brüche und ${minus ? 'ziehe die Zähler ab' : 'addiere die Zähler'}.`, hinweise: H_GLEICH, v: v++,
    }))
  })
  /* schwer, zweite Art: stimmt die Gleichung? */
  const l4: { art: 0 | 1 | 2 | 3; d: [number, number]; L: string }[] = []
  for (const d of [[2, 3], [2, 4], [3, 4], [2, 5], [3, 6], [4, 6]] as [number, number][]) for (const L of BUCH) { l4.push({ art: 0, d, L }); l4.push({ art: 1, d, L }) }
  for (const k of [2, 3, 4]) for (const L of BUCH) { l4.push({ art: 2, d: [k, k], L }); l4.push({ art: 3, d: [k, 2 * k], L }) }
  waehle5(l4, 16).forEach(({ art, d: [d1, d2], L }, i) => {
    const JA = 'Ja, das stimmt.'
    const NEIN1 = 'Nein, Zähler und Nenner dürfen nicht einfach addiert werden.'
    const NEIN2 = 'Nein, man muss die Nenner malnehmen.'
    const NEIN3 = 'Nein, es fehlt eine Klammer.'
    let behauptung: string
    let richtig: string
    if (art === 0) { behauptung = `${L}/${d1} + ${L}/${d2} = 2${L}/${d1 + d2}`; richtig = NEIN1 }
    else if (art === 1) { behauptung = `${L}/${d1} + ${L}/${d2} = ${L}/${d1 + d2}`; richtig = NEIN1 }
    else if (art === 2) { behauptung = `${L}/${d1} + ${L}/${d2} = ${frac(L, 2, d1)}`; richtig = JA }
    else { behauptung = `${L}/${d1} + ${L}/${d2} = ${frac(L, (d2 / d1) + 1, d2)}`; richtig = JA }
    const o = auswahl({
      id: `bruch-term-gleichnamig-3-sagt-${i}-${art}-${L}-${d1}-${d2}`, vorlage: 'bruch-term-gleichnamig', s: 3, themaId, stufe, frage: `${NAMEN[i % 4]} sagt: ${behauptung}. Stimmt das?`, richtig, dreh: i, hinweise: H_SAGT, v: v++,
      antworten: [JA, NEIN1, NEIN2, NEIN3].map((t) => ({ text: t, feedback: t === richtig ? 'So ist es.' : `Probe mit ${L} = ${d1 * d2}: Links steht ${d2} + ${d1} = ${d1 + d2}. Rechts muss gleich viel stehen.` })),
    })
    if (o) e.push(o)
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 2: «Kürzen» ═══════ */
export function bruchTermKuerzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  const l1: { k: number; a: number; d: number; L: string }[] = []
  for (const k of [2, 3]) for (const a of [1, 2, 3]) for (const d of [2, 3, 4, 5]) for (const L of BUCH) if (ggt(a, d) === 1 && k * d <= 12) l1.push({ k, a, d, L })
  let n1 = 0
  for (const { k, a, d, L } of waehle5(l1, 60)) {
    if (n1 >= 14) break
    const o = auswahl({
      id: `bruch-term-kuerzen-1-${n1}-${L}-${k}-${a}-${d}`, vorlage: 'bruch-term-kuerzen', s: 1, themaId, stufe, frage: `Wie lässt sich ${roh(L, k * a, k * d)} kürzen?`, richtig: frac(L, a, d), dreh: n1, hinweise: H_KUERZEN, v: v++,
      antworten: wahl([[frac(L, a, d), 'Zähler und Nenner sind beide durch dieselbe Zahl geteilt.'], [roh(L, a, k * d), 'Es muss auch der Nenner geteilt werden.'], [roh(L, k * a, d), 'Es muss auch der Zähler geteilt werden.'], [`${a}/${d}`, 'Der Buchstabe gehört zum Zähler und bleibt stehen.']]),
    })
    if (o) { e.push(o); n1++ }
  }
  const l2: { k: number; a: number; d: number; L: string }[] = []
  for (const k of [2, 3, 4]) for (const a of [1, 2, 3, 5]) for (const d of [2, 3, 4, 5]) for (const L of BUCH) if (ggt(a, d) === 1 && k * d <= 12 && !(a === 1 && d === 1)) l2.push({ k, a, d, L })
  waehle5(l2, 14).forEach(({ k, a, d, L }, i) => {
    e.push(bruchAufgabe({
      id: `bruch-term-kuerzen-2-${i}-${L}-${k}-${a}-${d}`, vorlage: 'bruch-term-kuerzen', s: 2, themaId, stufe, frage: `Kürze so weit wie möglich: ${roh(L, k * a, k * d)}`, richtig: frac(L, a, d),
      fehler: [{ term: roh(L, a, k * d), text: 'Es muss auch der Nenner geteilt werden.' }, { term: roh(L, k * a, d), text: 'Es muss auch der Zähler geteilt werden.' }, { term: `${a}/${d}`, text: 'Der Buchstabe bleibt im Zähler stehen.' }],
      weg: `Zähler und Nenner durch ${k} teilen: ${frac(L, a, d)}.`, tipp: `Zähler und Nenner sind durch ${k} teilbar. Teile beide durch ${k}.`, hinweise: H_KUERZEN, v: v++,
    }))
  })
  const l3: { k: number; p: number; q: number; d: number; L: string }[] = []
  for (const k of [2, 3, 4]) for (const p of [1, 2, 3]) for (const q of [1, 2, 3, 5]) for (const d of [2, 3, 5]) for (const L of BUCH) if (ggt(ggt(p, q), d) === 1 && k * d <= 15) l3.push({ k, p, q, d, L })
  waehle5(l3, 15).forEach(({ k, p, q, d, L }, i) => {
    const zahlT = (c: number, r: number) => `${c === 1 ? '' : c}${L}+${r}`
    e.push(bruchAufgabe({
      id: `bruch-term-kuerzen-3-${i}-${L}-${k}-${p}-${q}-${d}`, vorlage: 'bruch-term-kuerzen', s: 3, themaId, stufe, frage: `Kürze so weit wie möglich: (${zahlT(k * p, k * q)})/${k * d}`, richtig: `(${zahlT(p, q)})/${d}`,
      fehler: [{ term: `(${zahlT(k * p, q)})/${d}`, text: 'Es muss jeder Teil im Zähler geteilt werden, auch die Zahl ohne Buchstaben.' }, { term: `(${zahlT(p, k * q)})/${d}`, text: 'Es muss jeder Teil im Zähler geteilt werden, auch der Teil mit Buchstaben.' }, { term: `(${zahlT(k * p, k * q)})/${d}`, text: 'Der Zähler ist noch nicht geteilt.' }],
      weg: `Zähler und Nenner durch ${k} teilen. Jeder Teil im Zähler wird geteilt: (${zahlT(p, q)})/${d}.`, tipp: `Alle Zahlen sind durch ${k} teilbar: im Zähler beide Teile und im Nenner. Teile jede durch ${k}.`, hinweise: H_KUERZEN, v: v++,
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 3: «Zahlen einsetzen» ═══════ */
export function bruchTermEinsetzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  /* leicht: ein Bruch, zum Beispiel 2n/3 */
  const l1: { c: number; d: number; m: number; L: string }[] = []
  for (const c of [2, 3, 4, 5]) for (const d of [2, 3, 4, 6]) for (const m of [1, 2, 3]) for (const L of BUCH) if (ggt(c, d) === 1) l1.push({ c, d, m, L })
  waehle5(l1, 14).forEach(({ c, d, m, L }, i) => {
    const N = d * m * 2
    const w = (c * N) / d
    e.push(zahl({
      id: `bruch-term-einsetzen-1-${i}-${L}-${c}-${d}-${m}`, vorlage: 'bruch-term-einsetzen', schw: 1, themaId, stufe, frage: `Für ${L} = ${N}: Wie viel ist ${roh(L, c, d)}?`, etikett: 'Ergebnis:', wert: w,
      fehler: [{ wert: c * N, text: 'Das ist erst der Zähler. Teile noch durch den Nenner.' }, { wert: N / d, text: `Der Zähler ist ${c}${L}, nicht nur ${L}.` }, { wert: c + N / d, text: `${c}${L} bedeutet ${c} ⋅ ${L}, nicht ${c} + ${L}.` }, { wert: c * N - d, text: 'Der Bruchstrich bedeutet geteilt.' }],
      weg: `${c} ⋅ ${N} = ${c * N}. ${c * N} : ${d} = ${w}.`, hinweise: H_EINSETZEN, erklaerung: erkl(v++),
    }, 3))
  })
  /* mittel: zwei Brüche, zum Beispiel n/2 + n/4 */
  const l2: { d: [number, number]; m: number; L: string }[] = []
  for (const d of NENNER) for (const m of [1, 2, 3]) for (const L of BUCH) l2.push({ d, m, L })
  waehle5(l2, 14).forEach(({ d: [d1, d2], m, L }, i) => {
    const N = kgv(d1, d2) * m
    const w = N / d1 + N / d2
    e.push(zahl({
      id: `bruch-term-einsetzen-2-${i}-${L}-${d1}-${d2}-${m}`, vorlage: 'bruch-term-einsetzen', schw: 2, themaId, stufe, frage: `Für ${L} = ${N}: Wie viel ist ${L}/${d1} + ${L}/${d2}?`, etikett: 'Ergebnis:', wert: w,
      fehler: [{ wert: (2 * N) / (d1 + d2), text: 'Zähler und Nenner darf man nicht einzeln zusammenzählen. Rechne jeden Bruch für sich aus.' }, { wert: N / d1, text: 'Der zweite Bruch fehlt.' }, { wert: N / d2, text: 'Der erste Bruch fehlt.' }],
      weg: `${N} : ${d1} = ${N / d1} und ${N} : ${d2} = ${N / d2}. ${N / d1} + ${N / d2} = ${w}.`, hinweise: H_ZWEI, erklaerung: erkl(v++),
    }, 3))
  })
  /* schwer: eine Summe oder Differenz im Zähler, zum Beispiel (2n+6)/4 */
  const l3: { a: number; b: number; d: number; N: number; L: string; minus: boolean }[] = []
  for (const a of [2, 3, 4, 5]) for (const b of [2, 3, 4, 5, 6, 7, 8, 9]) for (const d of [2, 3, 4, 5]) for (let N = 3; N <= 12; N++) for (const minus of [false, true]) {
    const z = a * N + (minus ? -b : b)
    if (z % d === 0 && z / d > 1 && b !== d && N !== d && a !== d) l3.push({ a, b, d, N, L: BUCH[(a + b + N) % 3], minus })
  }
  waehle5(l3, 14).forEach(({ a, b, d, N, L, minus }, i) => {
    const vz = minus ? '−' : '+', m = a * N, z = minus ? m - b : m + b, w = z / d
    const GANZ = 'Der Bruchstrich geht unter dem ganzen Zähler durch.'
    e.push(zahl({
      id: `bruch-term-einsetzen-3-${i}-${L}-${a}-${b}-${d}-${N}-${minus ? 'm' : 'p'}`, vorlage: 'bruch-term-einsetzen', schw: 3, themaId, stufe, frage: `Für ${L} = ${N}: Wie viel ist (${a}${L}${vz}${b})/${d}?`, etikett: 'Ergebnis:', wert: w,
      fehler: [{ wert: z, text: 'Das ist erst der Zähler. Teile noch durch den Nenner.' }, { wert: m / d + (minus ? -b : b), text: `Du hast nur ${a}${L} geteilt. ${GANZ}` }, { wert: m + (minus ? -b : b) / d, text: `Du hast nur die ${b} geteilt. ${GANZ}` }, { wert: (N + (minus ? -b : b)) / d, text: `Im Zähler steht ${a}${L}, nicht nur ${L}.` }].filter((f) => Number.isInteger(f.wert)),
      weg: `${a} ⋅ ${N} = ${m}. ${m} ${vz} ${b} = ${z}. ${z} : ${d} = ${w}.`, hinweise: H_ZAEHLER, erklaerung: erkl(v++),
    }, 3))
  })
  return e
}

/* ═══════ Vorlage 4: «Alltag» ═══════ */
/** Jede Geschichte nennt das Ganze und zwei Teile. term, summe, rest: die Fragen für leicht, mittel und schwer */
const DINGE: { geschichte: (L: string, x: string, y: string, A: string, B: string) => string; term: (A: string) => string; summe: (A: string) => string; rest: string }[] = [
  { geschichte: (L, x, y, A, B) => `In einer Flasche sind ${L} Liter Saft. ${A} trinkt ${x} Liter und ${B} trinkt ${y} Liter.`, term: () => 'wie viele Liter beide zusammen trinken', summe: () => 'Wie viele Liter trinken beide zusammen?', rest: 'Wie viele Liter bleiben übrig?' },
  { geschichte: (L, x, y, A, B) => `Ein Teig wiegt ${L} Kilogramm. ${A} nimmt ${x} Kilogramm und ${B} nimmt ${y} Kilogramm.`, term: () => 'wie viele Kilogramm beide zusammen nehmen', summe: () => 'Wie viele Kilogramm nehmen beide zusammen?', rest: 'Wie viele Kilogramm bleiben übrig?' },
  { geschichte: (L, x, y, A) => `Ein Weg ist ${L} Kilometer lang. Am Morgen geht ${A} ${x} Kilometer, am Nachmittag ${y} Kilometer.`, term: (A) => `wie weit ${A} gegangen ist`, summe: (A) => `Wie weit ist ${A} gegangen?`, rest: 'Wie viele Kilometer bleiben übrig?' },
  { geschichte: (L, x, y, A, B) => `Eine Schnur ist ${L} Meter lang. ${A} schneidet ${x} Meter ab und ${B} schneidet ${y} Meter ab.`, term: () => 'wie viele Meter beide zusammen abschneiden', summe: () => 'Wie viele Meter schneiden beide zusammen ab?', rest: 'Wie viele Meter bleiben übrig?' },
]
export function bruchTermAlltagAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  const PAAR: [number, number][] = [[2, 4], [2, 3], [3, 6], [3, 4], [2, 6], [4, 6]]
  const l1: { d: [number, number]; w: number; L: string }[] = []
  for (const d of PAAR) for (let w = 0; w < DINGE.length; w++) for (const L of BUCH) l1.push({ d, w, L })
  let n1 = 0
  for (const { d: [d1, d2], w, L } of waehle5(l1, 60)) {
    if (n1 >= 14) break
    const D = DINGE[w]
    const t = (a: number, b: number) => `${L}/${a} + ${L}/${b}`
    const o = auswahl({
      id: `bruch-term-alltag-1-${n1}-${w}-${L}-${d1}-${d2}`, vorlage: 'bruch-term-alltag', s: 1, themaId, stufe, frage: `${D.geschichte(L, `${L}/${d1}`, `${L}/${d2}`, NAMEN[n1 % 4], NAMEN[(n1 + 1) % 4])} Welcher Term gibt an, ${D.term(NAMEN[n1 % 4])}?`, richtig: t(d1, d2), dreh: n1, hinweise: H_ALLTAG, v: v++,
      antworten: wahl([[t(d1, d2), 'Zusammen bedeutet Plus.'], [`${L}/${d1} − ${L}/${d2}`, 'Zusammen bedeutet Plus, nicht Minus.'], [`2${L}/${d1 + d2}`, 'Zähler und Nenner dürfen nicht einfach addiert werden.'], [`${L}/${d1 + d2}`, 'Die Nenner dürfen nicht einfach addiert werden.']]),
    })
    if (o) { e.push(o); n1++ }
  }
  const l2: { d: [number, number]; w: number; L: string }[] = []
  for (const d of PAAR) for (let w = 0; w < DINGE.length; w++) for (const L of BUCH) { const k = kgv(d[0], d[1]); if ((k / d[0] + k / d[1]) % k !== 0) l2.push({ d, w, L }) }
  waehle5(l2, 14).forEach(({ d: [d1, d2], w, L }, i) => {
    const D = DINGE[w]
    const k = kgv(d1, d2)
    const z = k / d1 + k / d2
    e.push(bruchAufgabe({
      id: `bruch-term-alltag-2-${i}-${w}-${L}-${d1}-${d2}`, vorlage: 'bruch-term-alltag', s: 2, themaId, stufe, frage: `${D.geschichte(L, `${L}/${d1}`, `${L}/${d2}`, NAMEN[i % 4], NAMEN[(i + 1) % 4])} ${D.summe(NAMEN[i % 4])} ${BR}`, richtig: frac(L, z, k),
      fehler: [{ term: `2${L}/${d1 + d2}`, text: 'Zähler und Nenner dürfen nicht einfach addiert werden. Mache zuerst die Nenner gleich.' }, { term: roh(L, z + 1, k), text: 'Die Zähler stimmen nicht. Erweitere jeden Zähler mit der Zahl, mit der du den Nenner erweiterst.' }, { term: `2${L}/${k}`, text: 'Die Zähler müssen auch erweitert werden.' }],
      weg: `Gemeinsamer Nenner ${k}: ${roh(L, k / d1, k)} + ${roh(L, k / d2, k)} = ${roh(L, z, k)}${frac(L, z, k) === roh(L, z, k) ? '' : `, gekürzt ${frac(L, z, k)}`}.`, tipp: `Der gemeinsame Nenner ist ${k}. Erweitere beide Brüche und addiere die Zähler.`, hinweise: H_ALLTAG, v: v++,
    }))
  })
  const l3: { d: [number, number]; w: number; L: string }[] = []
  for (const d of [[2, 4], [3, 6], [3, 4], [2, 6], [4, 6], [2, 3], [3, 2], [6, 3], [4, 4]] as [number, number][]) for (let w = 0; w < DINGE.length; w++) for (const L of BUCH) { const k = kgv(d[0], d[1]); if (k - k / d[0] - k / d[1] > 0) l3.push({ d, w, L }) }
  waehle5(l3, 15).forEach(({ d: [d1, d2], w, L }, i) => {
    const D = DINGE[w]
    const k = kgv(d1, d2)
    const z = k - k / d1 - k / d2
    e.push(bruchAufgabe({
      id: `bruch-term-alltag-3-${i}-${w}-${L}-${d1}-${d2}`, vorlage: 'bruch-term-alltag', s: 3, themaId, stufe, frage: `${D.geschichte(L, `${L}/${d1}`, `${L}/${d2}`, NAMEN[i % 4], NAMEN[(i + 1) % 4])} ${D.rest} ${BR}`, richtig: frac(L, z, k),
      fehler: [{ term: frac(L, k / d1 + k / d2, k), text: 'So viel ist schon weg. Gefragt ist, was übrig bleibt.' }, { term: `${L}/${d1 + d2}`, text: 'Zähler und Nenner dürfen nicht einfach addiert werden.' }, { term: frac(L, z + 1, k), text: 'Rechne noch einmal: Vom Ganzen werden beide Teile abgezogen.' }],
      weg: `Das Ganze ist ${L} = ${roh(L, k, k)}. Weg: ${roh(L, k / d1, k)} und ${roh(L, k / d2, k)}. Übrig: ${roh(L, z, k)}${frac(L, z, k) === roh(L, z, k) ? '' : `, gekürzt ${frac(L, z, k)}`}.`, tipp: `Das Ganze sind ${k} von ${k}. Ziehe beide Teile ab, nachdem die Nenner gleich sind.`, hinweise: H_ALLTAG, v: v++,
    }))
  })
  return nichtNull(e)
}
