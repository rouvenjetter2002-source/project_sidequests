/* Level 7: Lernziel 7.5 «Terme mit Potenzen verstehen und umformen».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Keine Bilder. Nur ein Buchstabe, Hochzahlen bis 6. */
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { waehle5 } from './klammer'

const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const BUCH = ['n', 'a', 'x']
const SUP = ['⁰', '', '²', '³', '⁴', '⁵', '⁶']
/** Potenz als Text: pot('n', 5) → «n⁵», pot('n', 1) → «n» */
export const pot = (L: string, e: number) => `${L}${SUP[e] ?? '?'}`
const WORT: Record<number, string> = { 2: 'zwei', 3: 'drei', 4: 'vier', 5: 'fünf', 6: 'sechs' }
const reihe = (L: string, n: number) => Array.from({ length: n }, () => L).join(' mal ')
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Potenzen', [{ titel: 'Ausschreiben', text: 'Eine Potenz ist eine Kurzschreibweise: n³ bedeutet n mal n mal n. Schreibe aus, dann siehst du die Regel.' }], 'Zähle, wie oft der Buchstabe steht.'),
  potenzMitmach: { v },
})
const H_AUS = ['Was bedeutet die kleine Hochzahl? Wie oft steht die Zahl oder der Buchstabe?', 'Die Hochzahl sagt, wie oft die Basis mit sich selbst malgenommen wird.', 'Schreibe zuerst die Potenz als Malkette auf.']
const H_MAL = ['Schreibe beide Potenzen aus. Wie oft steht der Buchstabe dann insgesamt?', 'Gleiche Basis: Zähle alle Buchstaben, die zusammen malgenommen werden.', 'Schreibe zuerst beide Potenzen als Malkette auf.']
const H_POT = ['Schreibe die Klammer in Päckchen aus. Wie viele Päckchen gibt es?', 'Jedes Päckchen ist die Potenz in der Klammer. Zähle alle Buchstaben.', 'Schreibe zuerst die Klammer so oft auf, wie die äussere Hochzahl sagt.']
const H_PRUEF = ['Schreibe beide Seiten aus und zähle den Buchstaben.', 'Zähle auf jeder Seite, wie oft der Buchstabe steht, oder setze eine Zahl ein.', 'Probiere zuerst eine kleine Zahl aus.']

interface Wahl { text: string; feedback: string }
function auswahl(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; antworten: Wahl[]; richtig: string; dreh: number; hinweise: string[]; v: number }): Aufgabe | null {
  const einmalig = p.antworten.filter((x, i) => p.antworten.findIndex((y) => y.text === x.text) === i)
  if (einmalig.length < 4) return null
  const g = rot(einmalig.slice(0, 4), p.dreh % 4)
  return { id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: null, antworten: g, richtig: g.findIndex((x) => x.text === p.richtig), mischen: false, hinweise: p.hinweise, erklaerung: erkl(p.v) }
}
function termAufgabe(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; richtig: string; fehler: { term: string; text: string }[]; weg: string; tipp: string; hinweise: string[]; v: number }): Aufgabe {
  return {
    id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: null,
    antworten: [{ text: p.richtig, feedback: p.weg }], richtig: 0, mischen: false,
    zahl: {
      wert: 0, gesamt: -1, nenner: -1, restZahl: -1, stellen: 10, etikett: 'Term:', weg: p.weg,
      rueck: { gesamt: '', nenner: '', rest: '', sonst: 'Das stimmt noch nicht. Schreibe es noch einmal.' },
      zuWenig: 'Das stimmt noch nicht. Schreibe es noch einmal.', zuViel: 'Das stimmt noch nicht. Schreibe es noch einmal.', fehler: [],
      term: { richtig: p.richtig, fehler: p.fehler.filter((f) => f.term !== p.richtig && !f.term.includes('?')), tipp: p.tipp },
    },
    hinweise: p.hinweise, erklaerung: erkl(p.v),
  }
}
function zahl(p: Parameters<typeof schwerZahl>[0], stellen = 4): Aufgabe {
  const z = schwerZahl({ ...p, fehler: p.fehler.filter((f) => f.wert !== p.wert && f.wert > 0) })
  return { ...z, zahl: { ...z.zahl!, stellen } }
}
const wahl = (z: [string, string][]): Wahl[] => z.map(([text, feedback]) => ({ text, feedback }))
const nichtNull = (l: (Aufgabe | null)[]): Aufgabe[] => l.filter((x): x is Aufgabe => x !== null)
const ganz = 'Schreibe das Ergebnis als eine Potenz.'

/* ═══════ Vorlage 1: «Potenz ausschreiben» ═══════ */
export function potenzAusschreibenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  const l1: { p: number; L: string; art: 'a' | 'b' }[] = []
  for (const p of [3, 4, 5, 6]) for (const L of BUCH) for (const art of ['a', 'b'] as const) l1.push({ p, L, art })
  waehle5(l1, 16).forEach(({ p, L, art }, i) => {
    const x = art === 'a'
      ? auswahl({
        id: `potenz-ausschreiben-1-${i}-a-${L}-${p}`, vorlage: 'potenz-ausschreiben', s: 1, themaId, stufe, frage: `Was bedeutet ${pot(L, p)}?`, richtig: reihe(L, p), dreh: i, hinweise: H_AUS, v: v++,
        antworten: wahl([[reihe(L, p), 'Die Basis steht so oft, wie die Hochzahl sagt, und wird malgenommen.'], [`${p} mal ${L}`, `Die Hochzahl sagt nicht, mit welcher Zahl ${L} malgenommen wird.`], [Array.from({ length: p }, () => L).join(' plus '), 'Eine Potenz bedeutet Malnehmen, nicht Addieren.'], [`${L} mal ${p}`, `Die Hochzahl sagt nicht, mit welcher Zahl ${L} malgenommen wird.`]]),
      })
      : auswahl({
        id: `potenz-ausschreiben-1-${i}-b-${L}-${p}`, vorlage: 'potenz-ausschreiben', s: 1, themaId, stufe, frage: `Wie schreibt man ${reihe(L, p)} kürzer?`, richtig: pot(L, p), dreh: i, hinweise: H_AUS, v: v++,
        antworten: wahl([[pot(L, p), 'Die Hochzahl zählt, wie oft der Buchstabe steht.'], [`${p}${L}`, 'Das bedeutet Addieren, nicht Malnehmen.'], [pot(L, p - 1), 'Der Buchstabe steht öfter.'], [p + 1 <= 6 ? pot(L, p + 1) : pot(L, 2), 'Zähle noch einmal, wie oft der Buchstabe steht.']]),
      })
    if (x) e.push(x)
  })
  const l2: { b: number; p: number }[] = []
  for (const b of [2, 3, 4, 5]) for (const p of [2, 3, 4, 5]) if (b ** p <= 1000) l2.push({ b, p })
  const l2b: { a: number; c: number; L: string }[] = []
  for (const a of [2, 3, 4]) for (const c of [2, 3, 4]) for (const L of BUCH) l2b.push({ a, c, L })
  const m2: Aufgabe[] = []
  l2.forEach(({ b, p }, i) => m2.push(zahl({
    id: `potenz-ausschreiben-2-${i}-w-${b}-${p}`, vorlage: 'potenz-ausschreiben', schw: 2, themaId, stufe, frage: `Wie viel ist ${b}${SUP[p]}?`, etikett: 'Ergebnis:', wert: b ** p,
    fehler: [{ wert: b * p, text: `Die Hochzahl sagt, wie oft ${b} malgenommen wird, nicht mit welcher Zahl.` }, { wert: b + p, text: 'Eine Potenz bedeutet Malnehmen.' }, { wert: b ** (p - 1), text: `Die Zahl ${b} steht öfter.` }],
    weg: `${Array.from({ length: p }, () => b).join(' ⋅ ')} = ${b ** p}.`, hinweise: H_AUS, erklaerung: erkl(v++),
  }, 4)))
  waehle5(l2b, 8).forEach(({ a, c, L }, i) => m2.push(zahl({
    id: `potenz-ausschreiben-2-${i}-z-${L}-${a}-${c}`, vorlage: 'potenz-ausschreiben', schw: 2, themaId, stufe, frage: `Du schreibst ${pot(L, a)} mal ${pot(L, c)} ganz aus. Wie oft steht ${L} dann?`, etikett: 'Anzahl:', wert: a + c,
    fehler: [{ wert: a * c, text: 'Zähle die Buchstaben beider Potenzen zusammen.' }, { wert: a, text: 'Es gibt noch eine zweite Potenz.' }, { wert: c, text: 'Es gibt noch eine zweite Potenz.' }],
    weg: `${reihe(L, a)} mal ${reihe(L, c)}: ${a} + ${c} = ${a + c}.`, hinweise: H_AUS, erklaerung: erkl(v++),
  }, 2)))
  e.push(...m2)
  const l3: { k: number; a: number; c: number; L: string }[] = []
  for (const k of [2, 3]) for (const a of [1, 2, 3, 4]) for (const c of [2, 3, 4]) for (const L of BUCH) if (k ** (a + c) <= 750) l3.push({ k, a, c, L })
  waehle5(l3, 14).forEach(({ k, a, c, L }, i) => {
    e.push(zahl({
      id: `potenz-ausschreiben-3-${i}-${L}-${k}-${a}-${c}`, vorlage: 'potenz-ausschreiben', schw: 3, themaId, stufe, frage: `Für ${L} = ${k}: Wie viel ist ${pot(L, a)} mal ${pot(L, c)}?`, etikett: 'Ergebnis:', wert: k ** (a + c),
      fehler: [{ wert: k ** a + k ** c, text: 'Die beiden Teile werden malgenommen, nicht addiert.' }, { wert: k ** (a * c), text: 'Zähle die Buchstaben zusammen, rechne nicht mal.' }, { wert: k ** a * c, text: 'Die zweite Potenz muss ganz ausgerechnet werden.' }],
      weg: `${pot(L, a)} = ${k ** a} und ${pot(L, c)} = ${k ** c}. ${k ** a} ⋅ ${k ** c} = ${k ** (a + c)}.`, hinweise: H_AUS, erklaerung: erkl(v++),
    }, 4))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 2: «Gleiche Basis malnehmen» ═══════ */
const PAARE = (() => { const l: [number, number][] = []; for (let a = 1; a <= 5; a++) for (let b = 1; b <= 5; b++) if (a + b <= 6) l.push([a, b]); return l })()
export function potenzMalAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  const l1: { a: number; b: number; L: string }[] = []
  for (const [a, b] of PAARE) for (const L of BUCH) if (a + b >= 3) l1.push({ a, b, L })
  let n1 = 0
  for (const { a, b, L } of waehle5(l1, 50)) {
    if (n1 >= 14) break
    const x = auswahl({
      id: `potenz-mal-1-${n1}-${L}-${a}-${b}`, vorlage: 'potenz-mal', s: 1, themaId, stufe, frage: `${pot(L, a)} mal ${pot(L, b)} ist gleich …`, richtig: pot(L, a + b), dreh: n1, hinweise: H_MAL, v: v++,
      antworten: wahl([[pot(L, a + b), 'Alle Buchstaben stehen zusammen in einer Malkette.'], [`${a + b}${L}`, 'Das wäre Addieren. Hier wird malgenommen.'], ...[a * b, a + b - 1, a + b + 1, Math.abs(a - b), a, b].filter((k, j, arr) => k >= 1 && k <= 6 && k !== a + b && arr.indexOf(k) === j).slice(0, 2).map((k): [string, string] => [pot(L, k), 'Zähle alle Buchstaben, die zusammen malgenommen werden.'])]),
    })
    if (x) { e.push(x); n1++ }
  }
  const l2: { a: number; b: number; L: string }[] = []
  for (const [a, b] of PAARE) for (const L of BUCH) l2.push({ a, b, L })
  waehle5(l2, 14).forEach(({ a, b, L }, i) => {
    const r = pot(L, a + b)
    e.push(termAufgabe({
      id: `potenz-mal-2-${i}-${L}-${a}-${b}`, vorlage: 'potenz-mal', s: 2, themaId, stufe, frage: `Schreibe als eine Potenz: ${pot(L, a)} mal ${pot(L, b)}`, richtig: r,
      fehler: [{ term: pot(L, a * b), text: 'Die Hochzahlen werden nicht malgenommen.' }, { term: `${a + b}${L}`, text: 'Das wäre Addieren. Hier wird malgenommen.' }, { term: pot(L, a), text: `Es kommen noch Buchstaben dazu.` }],
      weg: `${reihe(L, a)} mal ${reihe(L, b)}: ${a + b} Buchstaben, also ${r}.`, tipp: `${pot(L, a)} sind ${a} Buchstaben, ${pot(L, b)} sind ${b} Buchstaben. Zähle zusammen.`, hinweise: H_MAL, v: v++,
    }))
  })
  const l3: { c1: number; c2: number; a: number; b: number; L: string }[] = []
  for (const c1 of [2, 3, 4]) for (const c2 of [2, 3, 5]) for (const [a, b] of PAARE) for (const L of BUCH) l3.push({ c1, c2, a, b, L })
  waehle5(l3, 15).forEach(({ c1, c2, a, b, L }, i) => {
    const r = `${c1 * c2}${pot(L, a + b)}`
    e.push(termAufgabe({
      id: `potenz-mal-3-${i}-${L}-${c1}-${c2}-${a}-${b}`, vorlage: 'potenz-mal', s: 3, themaId, stufe, frage: `Vereinfache: ${c1}${pot(L, a)} mal ${c2}${pot(L, b)}. ${ganz}`, richtig: r,
      fehler: [{ term: `${c1 + c2}${pot(L, a + b)}`, text: 'Die Zahlen vor dem Buchstaben werden malgenommen, nicht addiert.' }, { term: `${c1 * c2}${pot(L, a * b)}`, text: 'Die Hochzahlen werden nicht malgenommen.' }, { term: pot(L, a + b), text: 'Die Zahlen vor dem Buchstaben fehlen.' }],
      weg: `Zahlen: ${c1} ⋅ ${c2} = ${c1 * c2}. Buchstaben: ${a} + ${b} = ${a + b}. Ergebnis: ${r}.`, tipp: `Rechne getrennt: die Zahlen vor dem Buchstaben ${c1} und ${c2} und die Hochzahlen ${a} und ${b}.`, hinweise: H_MAL, v: v++,
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 3: «Potenz einer Potenz» ═══════ */
const AB: [number, number][] = [[2, 2], [2, 3], [3, 2]]
export function potenzPotenzAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  const l1: { a: number; b: number; L: string; art: 'a' | 'b' }[] = []
  for (const [a, b] of AB) for (const L of BUCH) for (const art of ['a', 'b'] as const) l1.push({ a, b, L, art })
  waehle5(l1, 16).forEach(({ a, b, L, art }, i) => {
    const r = a * b
    const kand = [a + b, a ** b, b ** a, r - 1, r + 1, a, b].filter((k, j, arr) => k <= 6 && k >= 1 && k !== r && arr.indexOf(k) === j).slice(0, 3)
    const frage = art === 'a' ? `(${pot(L, a)})${SUP[b]} ist gleich …` : `Wie schreibt man ${Array.from({ length: b }, () => pot(L, a)).join(' mal ')} kürzer?`
    const x = auswahl({
      id: `potenz-potenz-1-${i}-${art}-${L}-${a}-${b}`, vorlage: 'potenz-potenz', s: 1, themaId, stufe, frage, richtig: pot(L, r), dreh: i, hinweise: H_POT, v: v++,
      antworten: wahl([[pot(L, r), 'Alle Buchstaben aller Päckchen stehen in einer Malkette.'], ...kand.map((k): [string, string] => [pot(L, k), 'Das stimmt nicht. Schreibe die Klammer in Päckchen aus.'])]),
    })
    if (x) e.push(x)
  })
  const l2: { a: number; b: number; c: number; L: string; form: 0 | 1 | 2 }[] = []
  for (const [a, b] of AB) for (const L of BUCH) { l2.push({ a, b, c: 0, L, form: 0 }); for (const c of [1, 2]) if (a * b + c <= 6) { l2.push({ a, b, c, L, form: 1 }); l2.push({ a, b, c, L, form: 2 }) } }
  waehle5(l2, 15).forEach(({ a, b, c, L, form }, i) => {
    const k = `(${pot(L, a)})${SUP[b]}`
    const ausdruck = form === 0 ? k : form === 1 ? `${k} mal ${pot(L, c)}` : `${pot(L, c)} mal ${k}`
    const r = pot(L, a * b + c)
    e.push(termAufgabe({
      id: `potenz-potenz-2-${i}-${L}-${a}-${b}-${c}-${form}`, vorlage: 'potenz-potenz', s: 2, themaId, stufe, frage: `Schreibe als eine Potenz: ${ausdruck}`, richtig: r,
      fehler: [{ term: pot(L, a + b + c), text: 'Die Hochzahlen in der Klammer werden nicht addiert.' }, { term: pot(L, a * b), text: c ? 'Es kommen noch Buchstaben dazu.' : 'Zähle die Buchstaben aller Päckchen.' }, { term: pot(L, a * b + c + 1), text: 'Zähle noch einmal alle Buchstaben.' }],
      weg: `Die Klammer hat ${b} Päckchen mit je ${a} Buchstaben: ${a * b}.${c ? ` Dazu ${c}: ${a * b + c}.` : ''} Ergebnis: ${r}.`, tipp: `Die Klammer bedeutet ${b} Päckchen mit je ${a} Buchstaben. Zähle alle Buchstaben${c ? ' und die weiteren dazu' : ''}.`, hinweise: H_POT, v: v++,
    }))
  })
  const l3: { a: number; b: number; L: string; w: number }[] = []
  for (const [a, b] of AB) for (const L of BUCH) for (const w of [0, 1, 2, 3]) l3.push({ a, b, L, w })
  waehle5(l3, 14).forEach(({ a, b, L, w }, i) => {
    const r = `${a * b}`
    const ausdruck = `(${pot(L, a)})${SUP[b]}`
    const richtig = `${ausdruck} ist ${Array.from({ length: b }, () => pot(L, a)).join(' mal ')}. Das sind ${WORT[b]} Päckchen mit je ${WORT[a]} ${L}, also ${WORT[a * b]} ${L}.`
    const x = auswahl({
      id: `potenz-potenz-3-${i}-${L}-${a}-${b}-${w}`, vorlage: 'potenz-potenz', s: 3, themaId, stufe, frage: `${NAMEN[i % 4]} sagt: ${ausdruck} lässt sich zu ${pot(L, a * b)} vereinfachen. Welche Begründung stimmt?`, richtig, dreh: i + w, hinweise: H_POT, v: v++,
      antworten: wahl([[richtig, 'Die Päckchen werden ausgeschrieben und alle Buchstaben gezählt.'], [`Man rechnet ${a} + ${b} und schreibt das als Hochzahl.`, 'Die Hochzahlen werden hier nicht addiert.'], [`Ein Beispiel genügt: Für ${L} = 1 stimmt es.`, 'Mit einer einzigen Zahl ist es nicht für alle Zahlen gezeigt.'], [`Die Klammer macht die Hochzahl ${a} doppelt so gross.`, 'Das ist keine Regel für Klammern mit Hochzahl.']]),
    })
    if (x) e.push(x)
    void r
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 4: «Stimmt das?» ═══════ */
export function potenzPruefenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  const JA = 'Ja, das stimmt.'
  const B = 'Nein, die Hochzahlen müssen addiert werden.'
  const C = 'Nein, die Hochzahlen müssen malgenommen werden.'
  const D = 'Nein, die Hochzahlen müssen abgezogen werden.'
  const l1: { a: number; b: number; L: string; art: 0 | 1 | 2 }[] = []
  for (const [a, b] of PAARE) for (const L of BUCH) { if (a + b >= 3) l1.push({ a, b, L, art: 0 }); if (a * b <= 6 && a * b !== a + b) l1.push({ a, b, L, art: 1 }); if (a !== b && a > b) l1.push({ a, b, L, art: 2 }) }
  waehle5(l1, 16).forEach(({ a, b, L, art }, i) => {
    const beh = art === 0 ? a + b : art === 1 ? a * b : a - b
    const richtig = art === 0 ? JA : B
    const x = auswahl({
      id: `potenz-pruefen-1-${i}-${L}-${a}-${b}-${art}`, vorlage: 'potenz-pruefen', s: 1, themaId, stufe, frage: `${NAMEN[i % 4]} sagt: ${pot(L, a)} mal ${pot(L, b)} ist ${pot(L, beh)}. Stimmt das?`, richtig, dreh: i, hinweise: H_PRUEF, v: v++,
      antworten: [JA, B, C, D].map((t) => ({ text: t, feedback: t === richtig ? 'So ist es.' : 'Schreibe beide Potenzen als Malkette aus und zähle den Buchstaben.' })),
    })
    if (x) e.push(x)
  })
  const l2: { a: number; b: number; k: number; L: string }[] = []
  for (const [a, b] of PAARE) for (const k of [2, 3]) for (const L of BUCH) if (a * b !== a + b && k ** (a + b) <= 700 && a * b <= 6) l2.push({ a, b, k, L })
  waehle5(l2, 14).forEach(({ a, b, k, L }, i) => {
    e.push(zahl({
      id: `potenz-pruefen-2-${i}-${L}-${a}-${b}-${k}`, vorlage: 'potenz-pruefen', schw: 2, themaId, stufe, frage: `${NAMEN[i % 4]} behauptet: ${pot(L, a)} mal ${pot(L, b)} ist ${pot(L, a * b)}. Für ${L} = ${k} wäre das ${k ** (a * b)}. Wie viel ist ${pot(L, a)} mal ${pot(L, b)} wirklich?`, etikett: 'Wirklich:', wert: k ** (a + b),
      fehler: [{ wert: k ** (a * b), text: `Das hat ${NAMEN[i % 4]} behauptet. Rechne beide Potenzen einzeln aus.` }, { wert: k ** a + k ** b, text: 'Die Potenzen werden malgenommen, nicht addiert.' }, { wert: k ** a * b, text: 'Rechne die zweite Potenz ganz aus.' }],
      weg: `${pot(L, a)} = ${k ** a} und ${pot(L, b)} = ${k ** b}. ${k ** a} ⋅ ${k ** b} = ${k ** (a + b)}.`, hinweise: H_PRUEF, erklaerung: erkl(v++),
    }, 4))
  })
  const l3: { a: number; b: number; L: string }[] = []
  for (const [a, b] of PAARE) for (const L of BUCH) if (a + b >= 4) l3.push({ a, b, L })
  waehle5(l3, 14).forEach(({ a, b, L }, i) => {
    const R = 'Für alle Zahlen.'
    const x = auswahl({
      id: `potenz-pruefen-3-${i}-${L}-${a}-${b}`, vorlage: 'potenz-pruefen', s: 3, themaId, stufe, frage: `Für welche Zahlen ${L} gilt ${pot(L, a)} mal ${pot(L, b)} = ${pot(L, a + b)}?`, richtig: R, dreh: i, hinweise: H_PRUEF, v: v++,
      antworten: wahl([[R, `Beide Seiten sind eine Malkette mit gleich vielen ${L}.`], [`Nur für gerade Zahlen.`, 'Die Malkette hat links und rechts gleich viele Buchstaben, egal welche Zahl.'], [`Nur für ${L} = 1.`, 'Auch bei anderen Zahlen sind beide Seiten gleich.'], [`Nur für Zahlen grösser als 1.`, 'Auch bei 1 sind beide Seiten gleich.']]),
    })
    if (x) e.push(x)
  })
  return nichtNull(e)
}
