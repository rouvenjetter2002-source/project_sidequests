/* Level 5: Lernziel 5.3 «Terme mit Zahlen berechnen und dabei die Reihenfolge der Rechenschritte beachten».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Es gibt keine Bilder: Es muss nichts gezeichnet werden. */
import { beiDiesemFehler, dochFalsch } from './rueckTerm'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { BES, L5, parameter, rt, waehle5, type Art, type Kind, type Rt } from './reihenfolge'

const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
type S = 1 | 2 | 3
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Reihenfolge beim Rechnen', [{ titel: 'Erst die Klammer', text: 'Zuerst wird die Klammer gerechnet, dann Mal, zuletzt Plus und Minus.' }], 'Klammer zuerst, dann Mal, dann Plus und Minus.'),
  reihenfolgeMitmach: { v },
})
const H_ZUERST = ['Welche Rechenart kommt zuerst, wenn es eine Klammer gibt?', 'Zuerst kommt die Klammer, dann Mal, zuletzt Plus und Minus.', 'Rechne zuerst, was in der Klammer steht. Gibt es keine, dann das Mal.']
const H_BER = ['Setze zuerst die Zahl für den Buchstaben ein. Rechne danach Schritt für Schritt.', 'Zuerst kommt die Klammer, dann Mal, zuletzt Plus und Minus.', 'Schreibe den Term mit der Zahl auf und rechne den ersten Schritt aus.']
const H_FEHLER = ['Rechne den Term selbst aus und vergleiche das Ergebnis.', 'Zuerst kommt die Klammer, dann Mal, zuletzt Plus und Minus. Prüfe, wo davon abgewichen wurde.', 'Rechne zuerst die Klammer oder, wenn es keine gibt, das Mal.']
const H_VERGLEICH = ['Rechne beide Terme einzeln aus.', 'Setze die Zahl in beide Terme ein. Rechne dann nach der Regel Klammer, Mal, Plus und Minus.', 'Rechne bei beiden Termen zuerst den ersten Schritt aus.']
const H_GLEICH = ['Probiere die Zahlen aus. Setze jede in beide Terme ein.', 'Setze die Zahl in beide Terme ein und rechne nach der Regel Klammer, Mal, Plus.', 'Beginne mit einer Zahl und rechne beide Terme aus.']
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const nichtNull = (l: (Aufgabe | null)[]): Aufgabe[] => l.filter((x): x is Aufgabe => x !== null)

interface Wahl { text: string; feedback: string }
function auswahl(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; antworten: Wahl[]; richtig: string; dreh: number; hinweise: string[]; v: number }): Aufgabe | null {
  const einmalig = p.antworten.filter((x, i) => p.antworten.findIndex((y) => y.text === x.text) === i)
  if (einmalig.length < 4) return null
  const g = rot(einmalig.slice(0, 4), p.dreh % 4)
  return { id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: null, antworten: g, richtig: g.findIndex((x) => x.text === p.richtig), mischen: false, hinweise: p.hinweise, erklaerung: erkl(p.v) }
}
const wahl = (z: [string, string][]): Wahl[] => z.map(([text, feedback]) => ({ text, feedback }))
const mal = '⋅'
const gen = (art: Art, anzahl: number, L: (i: number) => string) => waehle5(parameter(art), anzahl).map((x, i) => ({ ...x, i, L: L(i), t: rt(art, x.p, L(i)) }))
const einsetzen = (t: Rt, L: string, n: number) => `Wir setzen ${L} = ${n} ein: ${t.text}.`

/* ═══════ Vorlage 1: «Was rechnest du zuerst?» ═══════ */
export function reihenfolgeZuerstAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  const id = (s: number, i: number, t: Rt, n: number) => `reihenfolge-zuerst-${s}-${i}-${t.text}-${n}`
  /* leicht: Auswahl, erster Schritt */
  const leicht = [...gen('A', 8, (i) => L5(i)), ...gen('B', 6, (i) => L5(i + 1)), ...gen('C', 6, (i) => L5(i + 2))]
  leicht.forEach(({ p, n, i, L, t }) => {
    const { a, b, c } = p
    const zeilen: Record<string, { r: string; w: [string, string][] }> = {
      A: { r: `${n} + ${c}`, w: [[`${a} + ${b}`, 'Plus kommt erst am Schluss.'], [`${b} ${mal} ${n}`, 'Die Klammer kommt vor dem Mal.'], [`${a} + ${n}`, 'Plus kommt erst am Schluss.']] },
      B: { r: `${b} ${mal} ${n}`, w: [[`${a} + ${b}`, 'Mal kommt vor Plus.'], [`${a} + ${n}`, 'Mal kommt vor Plus.'], [`${a} ${mal} ${n}`, 'Diese Zahl wird dazugezählt, nicht malgenommen.']] },
      C: { r: `${n} + ${c}`, w: [[`${b} ${mal} ${n}`, 'Die Klammer kommt vor dem Mal.'], [`${b} − ${a}`, 'Minus kommt erst am Schluss.'], [`${n} − ${a}`, 'Minus kommt erst am Schluss.']] },
    }
    const z = zeilen[t.art]
    const x = auswahl({ id: id(1, i, t, n), vorlage: 'reihenfolge-zuerst', s: 1, themaId, stufe, frage: `${einsetzen(t, L, n)} Was rechnest du zuerst?`, richtig: z.r, dreh: i, hinweise: H_ZUERST, v: v++, antworten: [{ text: z.r, feedback: 'Das ist der erste Schritt.' }, ...wahl(z.w)] })
    if (x) e.push(x)
  })
  /* mittel: Auswahl, zweiter Schritt */
  const mittel = [...gen('A', 7, (i) => L5(i)), ...gen('B', 7, (i) => L5(i + 1)), ...gen('C', 7, (i) => L5(i + 2))]
  mittel.forEach(({ p, n, i, L, t }) => {
    const { a, b, c } = p
    const k = n + c
    let frage: string, r: string, w: [string, string][]
    if (t.art === 'B') {
      frage = `${einsetzen(t, L, n)} Das Mal ist schon gerechnet und ergibt ${b * n}. Was kommt als Nächstes?`
      r = `${a} + ${b * n}`
      w = [[`${a} + ${b}`, 'Das Mal ist schon gerechnet.'], [`${a} + ${n}`, 'Das Mal ist schon gerechnet.'], [`${a} ${mal} ${b * n}`, 'Diese Zahl wird dazugezählt, nicht malgenommen.']]
    } else {
      frage = `${einsetzen(t, L, n)} Die Klammer ist schon gerechnet und ergibt ${k}. Was kommt als Nächstes?`
      r = `${b} ${mal} ${k}`
      w = t.art === 'A'
        ? [[`${a} + ${b}`, 'Plus kommt erst am Schluss.'], [`${a} + ${k}`, 'Plus kommt erst am Schluss.'], [`${b} ${mal} ${n}`, 'Die Klammer ist schon gerechnet.']]
        : [[`${k} − ${a}`, 'Minus kommt erst am Schluss.'], [`${b} − ${a}`, 'Minus kommt erst am Schluss.'], [`${b} ${mal} ${n}`, 'Die Klammer ist schon gerechnet.']]
    }
    const x = auswahl({ id: id(2, i, t, n), vorlage: 'reihenfolge-zuerst', s: 2, themaId, stufe, frage, richtig: r, dreh: i, hinweise: H_ZUERST, v: v++, antworten: [{ text: r, feedback: 'Das ist der nächste Schritt.' }, ...wahl(w)] })
    if (x) e.push(x)
  })
  /* schwer: Eingabe, Wert des ersten Schritts */
  const schwer = [...gen('A', 4, (i) => L5(i)), ...gen('B', 3, (i) => L5(i + 1)), ...gen('C', 4, (i) => L5(i + 2)), ...gen('D', 5, (i) => L5(i + 3))]
  schwer.forEach(({ p, n, i, L, t }) => {
    const { a, b, c, d } = p
    const info: Record<string, { wert: number; fehler: { wert: number; text: string }[] }> = {
      A: { wert: n + c, fehler: [{ wert: a + b, text: 'Plus kommt erst am Schluss.' }, { wert: b * n, text: 'Die Klammer kommt vor dem Mal.' }, { wert: a + n, text: 'Plus kommt erst am Schluss.' }] },
      B: { wert: b * n, fehler: [{ wert: a + b, text: 'Mal kommt vor Plus.' }, { wert: a + n, text: 'Mal kommt vor Plus.' }] },
      C: { wert: n + c, fehler: [{ wert: b * n, text: 'Die Klammer kommt vor dem Mal.' }, { wert: n - a, text: 'Minus kommt erst am Schluss.' }, { wert: b - a, text: 'Minus kommt erst am Schluss.' }] },
      D: { wert: n + d, fehler: [{ wert: b * n, text: 'Die Klammer kommt vor dem Mal.' }, { wert: b + c, text: 'Die Klammer kommt vor dem Plus.' }, { wert: c * n, text: 'Die Klammer kommt vor dem Mal.' }] },
    }
    const z = info[t.art]
    e.push(schwerZahl({ id: id(3, i, t, n), vorlage: 'reihenfolge-zuerst', schw: 3, themaId, stufe, frage: `${einsetzen(t, L, n)} Das Ergebnis des ersten Rechenschritts kommt in die Antwort. Wie viel ist das?`, etikett: 'Erster Schritt:', wert: z.wert, fehler: z.fehler, weg: t.art === 'B' ? `Mal kommt zuerst: ${b} ⋅ ${n} = ${b * n}.` : `Die Klammer kommt zuerst: ${n} + ${t.art === 'D' ? d : c} = ${z.wert}.`, hinweise: H_ZUERST, erklaerung: erkl(v++) }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 2: «Term berechnen» (immer Eingabe) ═══════ */
const schritte = (t: Rt, p: { a: number; b: number; c: number; d: number; e: number }, n: number): string => {
  const { a, b, c, d, e } = p
  switch (t.art) {
    case 'A': return `Klammer: ${n} + ${c} = ${n + c}. Mal: ${b} ⋅ ${n + c} = ${b * (n + c)}. Plus: ${a} + ${b * (n + c)} = ${t.f(n)}.`
    case 'B': return `Mal: ${b} ⋅ ${n} = ${b * n}. Plus: ${a} + ${b * n} = ${t.f(n)}.`
    case 'C': return `Klammer: ${n} + ${c} = ${n + c}. Mal: ${b} ⋅ ${n + c} = ${b * (n + c)}. Minus: ${b * (n + c)} − ${a} = ${t.f(n)}.`
    case 'D': return `Mal: ${b} ⋅ ${n} = ${b * n}. Klammer: ${n} + ${d} = ${n + d}. Mal: ${c} ⋅ ${n + d} = ${c * (n + d)}. Plus: ${b * n} + ${c * (n + d)} = ${t.f(n)}.`
    case 'E': return `Erste Klammer: ${b} ⋅ ${n + c} = ${b * (n + c)}. Zweite Klammer: ${d} ⋅ ${n + e} = ${d * (n + e)}. Plus: ${b * (n + c)} + ${d * (n + e)} = ${t.f(n)}.`
    default: return `Erste Klammer: ${b} ⋅ ${n + c} = ${b * (n + c)}. Zweite Klammer: ${d} ⋅ ${n - e} = ${d * (n - e)}. Minus: ${b * (n + c)} − ${d * (n - e)} = ${t.f(n)}.`
  }
}
const TEXT: Record<Kind, string> = {
  links: 'Hier wurde von links nach rechts gerechnet.', nurN: 'Hier wurde die Zahl vor der Klammer nur mit dem Buchstaben malgenommen.', plus: 'Hier wurde die Zahl vor der Klammer dazugezählt.',
  weg: 'Hier fehlt das Mal mit der Zahl vor dem Buchstaben.', ohneB: 'Hier wurde die Zahl vor der Klammer vergessen.', minus: 'Hier gilt das Minus nur für einen Teil der Klammer.',
  zweite: 'Hier fehlt die Zahl vor der zweiten Klammer.', nurN2: 'Hier wurde die zweite Klammer nur teilweise malgenommen.',
}
export function reihenfolgeBerechnenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  const bauen = (s: S, art: Art, anzahl: number, off: number) => gen(art, anzahl, (i) => L5(i + off)).forEach(({ p, n, i, L, t }) => {
    e.push(schwerZahl({
      id: `reihenfolge-berechnen-${s}-${art}-${i}-${t.text}-${n}`, vorlage: 'reihenfolge-berechnen', schw: SCHW[s], themaId, stufe, frage: `Berechne den Term ${t.text} für ${L} = ${n}.`, etikett: 'Ergebnis:', wert: t.f(n),
      fehler: t.fehler.map((x) => ({ wert: x.f(n), text: TEXT[x.kind] })), weg: schritte(t, p, n), hinweise: H_BER, erklaerung: erkl(v++),
    }))
  })
  bauen(1, 'B', 8, 0); bauen(1, 'A', 8, 1)
  bauen(2, 'A', 5, 2); bauen(2, 'C', 5, 0); bauen(2, 'D', 5, 1)
  bauen(3, 'D', 4, 2); bauen(3, 'E', 5, 0); bauen(3, 'F', 5, 1)
  return e
}

/* ═══════ Vorlage 3: «Was wurde falsch gerechnet?» ═══════ */
const RICHTIG = 'Es wurde richtig gerechnet.'
export function reihenfolgeFehlerAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  const auswahlen = (s: S, art: Art, anzahl: number, off: number) => gen(art, anzahl, (i) => L5(i + off)).forEach(({ n, i, L, t }) => {
    const ok = i % 4 === 3
    const tat = ok ? null : t.fehler[i % 3]
    const X = ok ? t.f(n) : tat!.f(n)
    const richtigText = ok ? RICHTIG : BES[tat!.kind]
    const andere = t.fehler.filter((f) => f !== tat).map((f) => BES[f.kind])
    const falsch = [...(ok ? [] : [RICHTIG]), ...andere].filter((x) => x !== richtigText).slice(0, 3)
    const x = auswahl({ id: `reihenfolge-fehler-${s}-${art}-${i}-${t.text}-${n}-${X}`, vorlage: 'reihenfolge-fehler', s, themaId, stufe, frage: `${NAMEN[i % 4]} setzt ${L} = ${n} in ${t.text} ein und sagt: «Das Ergebnis ist ${X}.» Was stimmt?`, antworten: [{ text: richtigText, feedback: 'So ist es.' }, ...falsch.map((x2) => ({ text: x2, feedback: x2 === RICHTIG ? dochFalsch(t.f(n), X) : beiDiesemFehler(t.fehler.find((f) => BES[f.kind] === x2)!.f(n), X) }))], richtig: richtigText, dreh: i, hinweise: H_FEHLER, v: v++ })
    if (x) e.push(x)
  })
  auswahlen(1, 'A', 9, 0); auswahlen(1, 'B', 8, 1)
  auswahlen(2, 'C', 9, 2); auswahlen(2, 'A', 6, 3); auswahlen(2, 'B', 6, 0)
  /* schwer: Eingabe des richtigen Ergebnisses */
  const eingabe = (art: Art, anzahl: number, off: number) => gen(art, anzahl, (i) => L5(i + off)).forEach(({ p, n, i, L, t }) => {
    const tat = t.fehler[i % 3]
    const X = tat.f(n)
    e.push(schwerZahl({
      id: `reihenfolge-fehler-3-${art}-${i}-${t.text}-${n}-${X}`, vorlage: 'reihenfolge-fehler', schw: 3, themaId, stufe,
      frage: `${NAMEN[i % 4]} setzt ${L} = ${n} in ${t.text} ein und kommt auf ${X}. Das stimmt nicht. Wie lautet das richtige Ergebnis?`, etikett: 'Ergebnis:', wert: t.f(n),
      fehler: [{ wert: X, text: 'Das ist das falsche Ergebnis aus der Frage.' }, ...t.fehler.filter((f) => f !== tat).map((f) => ({ wert: f.f(n), text: TEXT[f.kind] }))], weg: schritte(t, p, n), hinweise: H_FEHLER, erklaerung: erkl(v++),
    }))
  })
  eingabe('D', 4, 0); eingabe('E', 5, 1); eingabe('F', 5, 2)
  return nichtNull(e)
}

/* ═══════ Vorlage 4: «Zwei Terme vergleichen» ═══════ */
interface Paar { t1: string; t2: string; f1: (n: number) => number; f2: (n: number) => number }
function paar(art: 1 | 2 | 3 | 4 | 5, b: number, c: number, L: string): Paar {
  switch (art) {
    case 1: return { t1: `${b}${L}+${c}`, t2: `${b}(${L}+${c})`, f1: (n) => b * n + c, f2: (n) => b * (n + c) }
    case 2: return { t1: `${c}+${b}${L}`, t2: `${b}${L}+${c}`, f1: (n) => c + b * n, f2: (n) => b * n + c }
    case 3: return { t1: `${b}(${L}+${c})`, t2: `${b}${L}+${b * c}`, f1: (n) => b * (n + c), f2: (n) => b * n + b * c }
    case 4: return { t1: `${b}(${L}+${c})`, t2: `${L}+${b * c}`, f1: (n) => b * (n + c), f2: (n) => n + b * c }
    default: return { t1: `${b}(${L}−${c})`, t2: `${b}${L}−${c}`, f1: (n) => b * (n - c), f2: (n) => b * n - c }
  }
}
export function reihenfolgeVergleichAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  /* leicht: welcher Term ist grösser (oder beide gleich)? */
  const l1: { art: 1 | 2 | 3 | 4; b: number; c: number; n: number }[] = []
  for (const art of [1, 2, 3, 4] as const) for (const b of [2, 3, 4, 5]) for (const c of [2, 3, 4]) for (const n of [2, 3, 4, 5]) l1.push({ art, b, c, n })
  waehle5(l1, 18).forEach(({ art, b, c, n }, i) => {
    const L = L5(i)
    const q = paar(art, b, c, L)
    const swap = i % 2 === 1
    const [t1, t2, f1, f2] = swap ? [q.t2, q.t1, q.f2, q.f1] : [q.t1, q.t2, q.f1, q.f2]
    const w1 = f1(n)
    const w2 = f2(n)
    const richtig = w1 === w2 ? 'Beide sind gleich gross' : w1 > w2 ? t1 : t2
    const x = auswahl({
      id: `reihenfolge-vergleich-1-${i}-${t1}-${t2}-${n}`, vorlage: 'reihenfolge-vergleich', s: 1, themaId, stufe, frage: `Wir setzen ${L} = ${n} ein. Welcher Term hat den grösseren Wert: ${t1} oder ${t2}?`, richtig, dreh: i, hinweise: H_VERGLEICH, v: v++,
      antworten: [{ text: t1, feedback: `Ausgerechnet sind es ${w1} und ${w2}.` }, { text: t2, feedback: `Ausgerechnet sind es ${w1} und ${w2}.` }, { text: 'Beide sind gleich gross', feedback: `Ausgerechnet sind es ${w1} und ${w2}. Das ist nicht gleich viel.` }, { text: 'Das kann man nicht sagen', feedback: 'Die Zahl ist gegeben. Man kann beide Terme ausrechnen.' }].map((a) => (a.text === richtig ? { ...a, feedback: 'Das stimmt.' } : a)),
    })
    if (x) e.push(x)
  })
  /* mittel: für welche Zahl sind beide Terme gleich gross? */
  const l2: { b: number; c: number; n0: number }[] = []
  for (const b of [2, 3]) for (let c = 1; c <= 5; c++) for (let n0 = 2; n0 <= 7; n0++) l2.push({ b, c, n0 })
  waehle5(l2, 16).forEach(({ b, c, n0 }, i) => {
    const L = L5(i + 1)
    const d = c + (b - 1) * n0
    const zahlen = [n0, n0 + 1, n0 + 2, n0 > 1 ? n0 - 1 : n0 + 3]
    const x = auswahl({
      id: `reihenfolge-vergleich-2-${i}-${b}-${c}-${d}`, vorlage: 'reihenfolge-vergleich', s: 2, themaId, stufe, frage: `Für welche Zahl sind ${b}${L}+${c} und ${L}+${d} gleich gross?`, richtig: `${L} = ${n0}`, dreh: i, hinweise: H_GLEICH, v: v++,
      antworten: zahlen.map((z) => ({ text: `${L} = ${z}`, feedback: z === n0 ? 'Beide Terme haben denselben Wert.' : `Bei ${L} = ${z} gibt der erste Term ${b * z + c}, der zweite ${z + d}.` })),
    })
    if (x) e.push(x)
  })
  /* schwer: Eingabe, Unterschied der beiden Werte */
  const l3: { art: 1 | 4 | 5; b: number; c: number; n: number }[] = []
  for (const art of [1, 4, 5] as const) for (const b of [2, 3, 4, 5]) for (const c of [2, 3, 4]) for (const n of [3, 4, 5, 6, 7]) if (art !== 5 || n > c) l3.push({ art, b, c, n })
  waehle5(l3, 15).forEach(({ art, b, c, n }, i) => {
    const L = L5(i + 2)
    const q = paar(art, b, c, L)
    const w1 = q.f1(n)
    const w2 = q.f2(n)
    const [gross, klein] = w1 >= w2 ? [w1, w2] : [w2, w1]
    e.push(schwerZahl({
      id: `reihenfolge-vergleich-3-${i}-${q.t1}-${q.t2}-${n}`, vorlage: 'reihenfolge-vergleich', schw: 3, themaId, stufe, frage: `Wir setzen ${L} = ${n} ein: ${q.t1} und ${q.t2}. Um wie viel ist der grössere Wert grösser?`, etikett: 'Unterschied:', wert: gross - klein,
      fehler: [{ wert: gross, text: 'Das ist der grössere Wert. Gesucht ist der Unterschied.' }, { wert: klein, text: 'Das ist der kleinere Wert. Gesucht ist der Unterschied.' }, { wert: gross + klein, text: 'Das ist die Summe. Für den Unterschied ziehst du ab.' }],
      weg: `Erster Term: ${w1}. Zweiter Term: ${w2}. Unterschied: ${gross} − ${klein} = ${gross - klein}.`, hinweise: H_VERGLEICH, erklaerung: erkl(v++),
    }))
  })
  return nichtNull(e)
}
