/* Level 7: Lernziel 7.2 «Terme mit mehreren Buchstaben umformen».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Keine Bilder. Zwei Buchstaben a und b, nur Plus, Minus und Zahlen davor. */
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { waehle5 } from './klammer'

const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Zwei Buchstaben', [{ titel: 'Gleiche Sorten', text: 'Hefte und Stifte sind verschiedene Sorten. Gleiche Sorten darf man zusammenfassen, verschiedene nicht.' }], 'a und b bleiben getrennt.'),
  mehrBuchstabenMitmach: { v },
})
const H_ZUSAMMEN = ['Welche Buchstaben sind gleich? Nur die darfst du zusammenfassen.', 'Zähle alle Teile mit a zusammen und alle Teile mit b zusammen. Achte auf Plus und Minus.', 'Schreibe zuerst alle Teile mit a nebeneinander.']
const H_KLAMMER = ['Die Zahl vor der Klammer gilt für jeden Teil in der Klammer.', 'Multipliziere jeden Teil in der Klammer mit der Zahl vor der Klammer. Vor einer Klammer mit Minus wechseln die Zeichen.', 'Löse zuerst die erste Klammer auf.']
const H_EINSETZEN = ['Ersetze jeden Buchstaben durch seine Zahl. Zwischen Zahl und Buchstabe steht ein Malzeichen.', 'Rechne zuerst die Teile mit a und b einzeln aus, dann Plus oder Minus.', 'Rechne zuerst den Teil mit a aus.']
const H_SITUATION = ['Was kostet ein einzelner Gegenstand? Wie viele kaufst du davon?', 'Der Preis ist Anzahl mal Preis pro Stück, für jede Sorte einzeln. Dann alles zusammen.', 'Schreibe zuerst den Preis für die erste Sorte auf.']

/** Term aus Zahlen: ta(3, 2, 0) → «3a+2b», ta(1, -2, 4) → «a−2b+4» */
export function ta(a: number, b: number, c = 0): string {
  let s = ''
  const teil = (k: number, l: string) => {
    if (k === 0) return
    const x = Math.abs(k)
    s += (k < 0 ? '−' : s === '' ? '' : '+') + (l === '' ? String(x) : (x === 1 ? '' : String(x)) + l)
  }
  teil(a, 'a'); teil(b, 'b'); teil(c, '')
  return s === '' ? '0' : s
}
/** Wie ta, aber die Teile in der übergebenen Reihenfolge ohne Zusammenfassen: [[3,'a'],[2,'b'],[1,'a']] → «3a+2b+a» */
function reihe(teile: [number, string][]): string {
  let s = ''
  teile.forEach(([k, l], i) => {
    const x = Math.abs(k)
    const z = l === '' ? String(x) : (x === 1 ? '' : String(x)) + l
    s += (k < 0 ? '−' : i === 0 ? '' : '+') + z
  })
  return s
}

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
      wert: 0, gesamt: -1, nenner: -1, restZahl: -1, stellen: 12, etikett: 'Term:', weg: p.weg,
      rueck: { gesamt: '', nenner: '', rest: '', sonst: '' },
      fehler: [],
      term: { richtig: p.richtig, fehler: p.fehler.filter((f) => f.term !== p.richtig), tipp: p.tipp },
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
const ganz = 'Schreibe den Term so kurz wie möglich.'

/* ═══════ Vorlage 1: «Gleiche Buchstaben zusammenfassen» ═══════ */
export function buchstabenZusammenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  const l1: { p: number; q: number; r: number; muster: number }[] = []
  for (const p of [2, 3, 4, 5]) for (const q of [2, 3, 4]) for (const r of [1, 2, 3]) for (const muster of [0, 1]) l1.push({ p, q, r, muster })
  let n1 = 0
  waehle5(l1, 60).forEach(({ p, q, r, muster }, i) => {
    if (n1 >= 14) return
    const [x, y] = muster === 0 ? ['a', 'b'] : ['b', 'a']
    const teile: [number, string][] = [[p, x], [q, y], [r, x]]
    const lsg = muster === 0 ? ta(p + r, q) : ta(q, p + r)
    const A = muster === 0 ? (a: number, b: number) => ta(a, b) : (a: number, b: number) => ta(b, a)
    const o = auswahl({
      id: `mehr-buchstaben-zusammen-1-${i}-${muster}-${p}-${q}-${r}`, vorlage: 'mehr-buchstaben-zusammen', s: 1, themaId, stufe, frage: `Wie heisst ${reihe(teile)} vereinfacht?`, richtig: lsg, dreh: i, hinweise: H_ZUSAMMEN, v: v++,
      antworten: wahl([[lsg, 'Gleiche Buchstaben sind zusammengefasst, verschiedene bleiben getrennt.'], [`${p + q + r}ab`, 'a und b sind verschiedene Sorten und werden nicht zusammengezählt.'], [A(p + q, r), 'Hier sind Teile mit verschiedenen Buchstaben zusammengezählt worden.'], [`${p + q + r}${x}`, 'Teile mit verschiedenen Buchstaben dürfen nicht zusammengezählt werden.']]),
    })
    if (o) { e.push(o); n1++ }
  })
  const l2: { p: number; r: number; q: number; s: number; muster: number }[] = []
  for (const p of [4, 5, 6, 7, 8]) for (const r of [1, 2, 3]) for (const q of [1, 2, 3, 4]) for (const s of [1, 2, 3]) for (const muster of [0, 1, 2]) if (p > r) l2.push({ p, r, q, s, muster })
  waehle5(l2, 14).forEach(({ p, r, q, s, muster }, i) => {
    const teile: [number, string][] = muster === 0 ? [[p, 'a'], [q, 'b'], [-r, 'a'], [s, 'b']] : muster === 1 ? [[q, 'b'], [p, 'a'], [s, 'b'], [-r, 'a']] : [[p, 'a'], [-r, 'a'], [q, 'b'], [s, 'b']]
    const A = p - r
    const B = q + s
    e.push(termAufgabe({
      id: `mehr-buchstaben-zusammen-2-${i}-${muster}-${p}-${r}-${q}-${s}`, vorlage: 'mehr-buchstaben-zusammen', s: 2, themaId, stufe, frage: `Vereinfache: ${reihe(teile)}. ${ganz}`, richtig: ta(A, B),
      fehler: [{ term: ta(p + r, B), text: `Das Minus vor ${r === 1 ? 'dem a' : `${r}a`} wird abgezogen, nicht addiert.` }, { term: `${A + B}ab`, text: 'a und b werden nicht zusammengezählt.' }, { term: ta(A, q - s), text: 'Beim Teil mit b stimmt etwas nicht. Alle Teile mit b werden addiert.' }],
      weg: `Teile mit a: ${p} − ${r} = ${A}. Teile mit b: ${q} + ${s} = ${B}. Ergebnis: ${ta(A, B)}.`, tipp: `Zähle die Teile mit a zusammen: ${p} und −${r}. Dann die Teile mit b: ${q} und ${s}.`, hinweise: H_ZUSAMMEN, v: v++,
    }))
  })
  const l3: { p: number; r: number; q: number; s: number; c1: number; c2: number }[] = []
  for (const p of [4, 5, 6, 7]) for (const r of [1, 2, 3]) for (const q of [2, 3, 4]) for (const s of [q + 1, q + 2, q + 3]) for (const c1 of [2, 3, 4, 5]) for (const c2 of [1, 2, 6]) if (c1 !== c2) l3.push({ p, r, q, s, c1, c2 })
  waehle5(l3, 15).forEach(({ p, r, q, s, c1, c2 }, i) => {
    const teile: [number, string][] = [[p, 'a'], [-q, 'b'], [c1, ''], [-r, 'a'], [s, 'b'], [-c2, '']]
    const A = p - r
    const B = s - q
    const C = c1 - c2
    e.push(termAufgabe({
      id: `mehr-buchstaben-zusammen-3-${i}-${p}-${r}-${q}-${s}-${c1}-${c2}`, vorlage: 'mehr-buchstaben-zusammen', s: 3, themaId, stufe, frage: `Vereinfache: ${reihe(teile)}. ${ganz}`, richtig: ta(A, B, C),
      fehler: [{ term: ta(A, B, c1 + c2), text: `Die Zahl ${c2} wird abgezogen, nicht addiert.` }, { term: ta(A, s + q, C), text: 'Beim Teil mit b wird das Minus nicht vergessen.' }, { term: ta(A + B + C, 0), text: 'a, b und die Zahl ohne Buchstaben sind verschiedene Sorten.' }],
      weg: `Teile mit a: ${p} − ${r} = ${A}. Teile mit b: ${s} − ${q} = ${B}. Zahlen: ${c1} − ${c2} = ${String(C).replace('-', '−')}. Ergebnis: ${ta(A, B, C)}.`, tipp: `Sortiere in drei Sorten: Teile mit a (${p} und −${r}), Teile mit b (−${q} und ${s}) und Zahlen (${c1} und −${c2}).`, hinweise: H_ZUSAMMEN, v: v++,
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 2: «Klammern auflösen» ═══════ */
export function buchstabenKlammerAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  const l1: { k: number; p: number; q: number }[] = []
  for (const k of [2, 3, 4]) for (const p of [1, 2, 3]) for (const q of [1, 2, 3]) l1.push({ k, p, q })
  waehle5(l1, 14).forEach(({ k, p, q }, i) => {
    const r = ta(k * p, k * q)
    const o = auswahl({
      id: `mehr-buchstaben-klammer-1-${i}-${k}-${p}-${q}`, vorlage: 'mehr-buchstaben-klammer', s: 1, themaId, stufe, frage: `Wie heisst ${k}(${ta(p, q)}) ohne Klammer?`, richtig: r, dreh: i, hinweise: H_KLAMMER, v: v++,
      antworten: wahl([[r, 'Die Zahl vor der Klammer gilt für beide Teile.'], [ta(k * p, q), 'Die Zahl vor der Klammer gilt auch für den zweiten Teil.'], [ta(p, k * q), 'Die Zahl vor der Klammer gilt auch für den ersten Teil.'], [`${k * (p + q)}ab`, 'a und b werden nicht zusammengezählt.']]),
    })
    if (o) e.push(o)
  })
  const l2: { k: number; p: number; q: number; vz: 1 | -1 }[] = []
  for (const k of [2, 3, 4, 5]) for (const p of [1, 2, 3, 4]) for (const q of [1, 2, 3]) for (const vz of [1, -1] as const) l2.push({ k, p, q, vz })
  waehle5(l2, 14).forEach(({ k, p, q, vz }, i) => {
    const inn = ta(p, vz * q)
    const r = ta(k * p, vz * k * q)
    e.push(termAufgabe({
      id: `mehr-buchstaben-klammer-2-${i}-${k}-${p}-${q}-${vz}`, vorlage: 'mehr-buchstaben-klammer', s: 2, themaId, stufe, frage: `Löse die Klammer auf: ${k}(${inn}). ${ganz}`, richtig: r,
      fehler: [{ term: ta(k * p, vz * q), text: 'Die Zahl vor der Klammer gilt auch für den zweiten Teil.' }, { term: ta(p, vz * k * q), text: 'Die Zahl vor der Klammer gilt auch für den ersten Teil.' }, { term: ta(k * p, -vz * k * q), text: 'Das Zeichen vor dem zweiten Teil bleibt gleich.' }],
      weg: `${k} ⋅ ${p} = ${k * p} und ${k} ⋅ ${q} = ${k * q}. Ergebnis: ${r}.`, tipp: `Multipliziere ${k} mit dem Teil mit a und mit dem Teil mit b.`, hinweise: H_KLAMMER, v: v++,
    }))
  })
  const l3: { k: number; p: number; q: number; r: number; s: number; art: 0 | 1 }[] = []
  for (const k of [2, 3, 4]) for (const p of [2, 3, 4]) for (const q of [1, 2, 3]) for (const r of [1, 2]) for (const s of [1, 2, 3]) for (const art of [0, 1] as const) {
    const ok = art === 0 ? k * p - r > 0 : k * q - s * 2 > 0
    if (ok) l3.push({ k, p, q, r, s, art })
  }
  waehle5(l3, 15).forEach(({ k, p, q, r, s, art }, i) => {
    if (art === 0) {
      const A = k * p - r
      const B = k * q + s
      e.push(termAufgabe({
        id: `mehr-buchstaben-klammer-3-${i}-0-${k}-${p}-${q}-${r}-${s}`, vorlage: 'mehr-buchstaben-klammer', s: 3, themaId, stufe, frage: `Vereinfache: ${k}(${ta(p, q)})−(${ta(r, -s)}). ${ganz}`, richtig: ta(A, B),
        fehler: [{ term: ta(A, k * q - s), text: 'Das Minus vor der Klammer ändert beide Zeichen in der Klammer.' }, { term: ta(k * p + r, B), text: 'Das Minus vor der Klammer wird auch auf den ersten Teil angewendet.' }, { term: ta(k * p - r, k * q + s), text: `Die Zahl ${k} gilt für beide Teile der ersten Klammer.` }],
        weg: `${k}(${ta(p, q)}) = ${ta(k * p, k * q)}. −(${ta(r, -s)}) = ${ta(-r, s)}. Zusammen: ${ta(A, B)}.`, tipp: `Löse zuerst ${k}(${ta(p, q)}) auf. Dann die zweite Klammer: Das Minus davor ändert beide Zeichen.`, hinweise: H_KLAMMER, v: v++,
      }))
    } else {
      const A = k * p + 2 * r
      const B = k * q - 2 * s
      e.push(termAufgabe({
        id: `mehr-buchstaben-klammer-3-${i}-1-${k}-${p}-${q}-${r}-${s}`, vorlage: 'mehr-buchstaben-klammer', s: 3, themaId, stufe, frage: `Vereinfache: ${k}(${ta(p, q)})+2(${ta(r, -s)}). ${ganz}`, richtig: ta(A, B),
        fehler: [{ term: ta(A, k * q + 2 * s), text: 'Der Teil mit b hat in der zweiten Klammer ein Minus.' }, { term: ta(k * p + r, k * q - s), text: 'Die 2 vor der zweiten Klammer gilt für beide Teile.' }, { term: ta(k * p + 2 * r, k * q), text: 'In der zweiten Klammer fehlt der Teil mit b.' }],
        weg: `${k}(${ta(p, q)}) = ${ta(k * p, k * q)}. 2(${ta(r, -s)}) = ${ta(2 * r, -2 * s)}. Zusammen: ${ta(k * p + 2 * r, B)}.`, tipp: `Löse beide Klammern einzeln auf. Die 2 gilt für beide Teile der zweiten Klammer.`, hinweise: H_KLAMMER, v: v++,
      }))
    }
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 3: «Zahlen einsetzen» ═══════ */
export function buchstabenEinsetzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  const l1: { ca: number; cb: number; x: number; y: number }[] = []
  for (const ca of [1, 2, 3]) for (const cb of [1, 2, 3]) for (const x of [2, 3, 4]) for (const y of [2, 3, 5]) if (x !== y) l1.push({ ca, cb, x, y })
  waehle5(l1, 40).forEach(({ ca, cb, x, y }, i) => {
    if (e.length >= 14) return
    const w = ca * x + cb * y
    const o = auswahl({
      id: `mehr-buchstaben-einsetzen-1-${i}-${ca}-${cb}-${x}-${y}`, vorlage: 'mehr-buchstaben-einsetzen', s: 1, themaId, stufe, frage: `Für a = ${x} und b = ${y}: Wie viel ist ${ta(ca, cb)}?`, richtig: String(w), dreh: i, hinweise: H_EINSETZEN, v: v++,
      antworten: wahl([[String(w), 'So ist es.'], [String(Number(`${ca}${x}`) + Number(`${cb}${y}`)), `Zwischen ${ca === 1 ? 'der Zahl' : 'der Zahl vor dem Buchstaben'} und dem Buchstaben steht Malnehmen, kein Nebeneinanderschreiben.`], [String(x + y), 'Die Zahlen vor den Buchstaben fehlen.'], [String(ca * y + cb * x), 'a und b sind vertauscht.']]),
    })
    if (o) e.push(o)
  })
  const l2: { ca: number; cb: number; x: number; y: number }[] = []
  for (const ca of [2, 3, 4, 5]) for (const cb of [2, 3, 4]) for (const x of [2, 3, 4, 5]) for (const y of [2, 3, 4, 6]) if (x !== y) l2.push({ ca, cb, x, y })
  waehle5(l2, 14).forEach(({ ca, cb, x, y }, i) => {
    const w = ca * x + cb * y
    e.push(zahl({
      id: `mehr-buchstaben-einsetzen-2-${i}-${ca}-${cb}-${x}-${y}`, vorlage: 'mehr-buchstaben-einsetzen', schw: 2, themaId, stufe, frage: `Für a = ${x} und b = ${y}: Wie viel ist ${ta(ca, cb)}?`, etikett: 'Ergebnis:', wert: w,
      fehler: [{ wert: x + y, text: 'Die Zahlen vor den Buchstaben fehlen.' }, { wert: ca * y + cb * x, text: 'a und b sind vertauscht.' }, { wert: Number(`${ca}${x}`) + Number(`${cb}${y}`), text: 'Zahl und Buchstabe werden malgenommen, nicht nebeneinandergeschrieben.' }],
      weg: `${ca} ⋅ ${x} + ${cb} ⋅ ${y} = ${ca * x} + ${cb * y} = ${w}.`, hinweise: H_EINSETZEN, erklaerung: erkl(v++),
    }, 3))
  })
  const l3: { ca: number; cb: number; c: number; x: number; y: number }[] = []
  for (const ca of [3, 4, 5, 6]) for (const cb of [2, 3, 4]) for (const c of [1, 2, 3, 5]) for (const x of [3, 4, 5, 6]) for (const y of [2, 3, 4]) if (ca * x - cb * y > 0) l3.push({ ca, cb, c, x, y })
  waehle5(l3, 14).forEach(({ ca, cb, c, x, y }, i) => {
    const w = ca * x - cb * y + c
    e.push(zahl({
      id: `mehr-buchstaben-einsetzen-3-${i}-${ca}-${cb}-${c}-${x}-${y}`, vorlage: 'mehr-buchstaben-einsetzen', schw: 3, themaId, stufe, frage: `Für a = ${x} und b = ${y}: Wie viel ist ${ta(ca, -cb, c)}?`, etikett: 'Ergebnis:', wert: w,
      fehler: [{ wert: ca * x + cb * y + c, text: 'Der Teil mit b wird abgezogen, nicht addiert.' }, { wert: ca * y - cb * x + c, text: 'a und b sind vertauscht.' }, { wert: ca * x - cb * y, text: `Die Zahl ${c} am Ende gehört dazu.` }],
      weg: `${ca} ⋅ ${x} − ${cb} ⋅ ${y} + ${c} = ${ca * x} − ${cb * y} + ${c} = ${w}.`, hinweise: H_EINSETZEN, erklaerung: erkl(v++),
    }, 3))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 4: «Alltag mit zwei Grössen» ═══════ */
const WAREN: { e1: string; m1: string; e2: string; m2: string; ein2: string }[] = [
  { e1: 'Heft', m1: 'Hefte', e2: 'Stift', m2: 'Stifte', ein2: 'ein' },
  { e1: 'Apfel', m1: 'Äpfel', e2: 'Birne', m2: 'Birnen', ein2: 'eine' },
  { e1: 'Buch', m1: 'Bücher', e2: 'Lineal', m2: 'Lineale', ein2: 'ein' },
  { e1: 'Ticket', m1: 'Tickets', e2: 'Getränk', m2: 'Getränke', ein2: 'ein' },
]
const preis = (w: { e1: string; e2: string; ein2: string }, x: string, y: string) => `Ein ${w.e1} kostet ${x} Franken, ${w.ein2} ${w.e2} kostet ${y} Franken.`
const stueck = (w: { m1: string; e2: string; m2: string }, p: number, q: number) => `${p} ${w.m1} und ${q} ${q === 1 ? w.e2 : w.m2}`
const mitB = (q: number) => (q === 1 ? 'b' : `${q}b`)
export function buchstabenSituationAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  const l1: { p: number; q: number; w: number }[] = []
  for (const p of [2, 3, 4, 5]) for (const q of [2, 3, 4, 6]) for (let w = 0; w < WAREN.length; w++) if (p !== q) l1.push({ p, q, w })
  waehle5(l1, 14).forEach(({ p, q, w }, i) => {
    const W = WAREN[w]
    const o = auswahl({
      id: `mehr-buchstaben-situation-1-${i}-${p}-${q}-${w}`, vorlage: 'mehr-buchstaben-situation', s: 1, themaId, stufe, frage: `${preis(W, 'a', 'b')} Du kaufst ${stueck(W, p, q)}. Welcher Term gibt den Preis?`, richtig: ta(p, q), dreh: i, hinweise: H_SITUATION, v: v++,
      antworten: wahl([[ta(p, q), 'Anzahl mal Preis, für jede Sorte einzeln.'], [ta(q, p), 'Die Anzahlen sind vertauscht. Lies nach, von welcher Sorte es wie viele sind.'], [`${p + q}ab`, 'Die Preise a und b werden nicht zusammengezählt.'], [ta(1, 1, p + q), 'Die Anzahlen gehören zu den Preisen.']]),
    })
    if (o) e.push(o)
  })
  const l2: { p: number; q: number; w: number; art: 0 | 1 }[] = []
  for (const p of [2, 3, 4, 5]) for (const q of [1, 2, 3, 4]) for (let w = 0; w < WAREN.length; w++) for (const art of [0, 1] as const) if (p !== q) l2.push({ p, q, w, art })
  waehle5(l2, 14).forEach(({ p, q, w, art }, i) => {
    const W = WAREN[w]
    if (art === 0) {
      e.push(termAufgabe({
        id: `mehr-buchstaben-situation-2-${i}-0-${p}-${q}-${w}`, vorlage: 'mehr-buchstaben-situation', s: 2, themaId, stufe, frage: `${preis(W, 'a', 'b')} Du zahlst mit 20 Franken und kaufst ${stueck(W, p, q)}. Wie heisst der Term für das Rückgeld?`, richtig: `20−${p}a−${mitB(q)}`,
        fehler: [{ term: ta(p, q), text: 'Das ist nur der Preis. Das Rückgeld ist der Rest von 20 Franken.' }, { term: `20−${p}a+${mitB(q)}`, text: 'Beide Sorten werden vom Geld abgezogen.' }, { term: `${p}a+${mitB(q)}−20`, text: 'Vom Geld wird der Preis abgezogen, nicht umgekehrt.' }],
        weg: `Preis: ${ta(p, q)}. Rückgeld: 20 − (${ta(p, q)}) = 20−${p}a−${mitB(q)}.`, tipp: `Der Preis ist ${ta(p, q)}. Das Rückgeld bekommst du, wenn du den Preis von 20 abziehst.`, hinweise: H_SITUATION, v: v++,
      }))
    } else {
      const r = 1 + ((p + q) % 3)
      e.push(termAufgabe({
        id: `mehr-buchstaben-situation-2-${i}-1-${p}-${q}-${w}`, vorlage: 'mehr-buchstaben-situation', s: 2, themaId, stufe, frage: `${preis(W, 'a', 'b')} Du kaufst ${stueck(W, p, q)} und bekommst ${r} Franken Rabatt. Wie heisst der Term für den Preis, den du zahlst?`, richtig: `${p}a+${mitB(q)}−${r}`,
        fehler: [{ term: `${p}a+${mitB(q)}+${r}`, text: 'Ein Rabatt macht es billiger, nicht teurer.' }, { term: ta(p, q), text: 'Der Rabatt wird noch abgezogen.' }, { term: `${q === 1 ? '' : q}a+${p}b−${r}`, text: 'Die Anzahlen sind vertauscht. Lies nach, von welcher Sorte es wie viele sind.' }],
        weg: `Preis: ${ta(p, q)}. Mit Rabatt: ${p}a+${mitB(q)}−${r}.`, tipp: `Der Preis ohne Rabatt ist ${ta(p, q)}. Davon ziehst du den Rabatt ab.`, hinweise: H_SITUATION, v: v++,
      }))
    }
  })
  const l3: { p: number; q: number; x: number; y: number; w: number; art: 0 | 1 }[] = []
  for (const p of [2, 3, 4, 5]) for (const q of [3, 4, 5, 6]) for (const x of [2, 3, 4]) for (const y of [2, 3, 5]) for (let w = 0; w < WAREN.length; w++) for (const art of [0, 1] as const) if (x !== y && p !== q) l3.push({ p, q, x, y, w, art })
  waehle5(l3, 14).forEach(({ p, q, x, y, w, art }, i) => {
    const W = WAREN[w]
    const wert = p * x + q * y
    if (art === 0) {
      e.push(zahl({
        id: `mehr-buchstaben-situation-3-${i}-0-${p}-${q}-${x}-${y}-${w}`, vorlage: 'mehr-buchstaben-situation', schw: 3, themaId, stufe, frage: `${preis(W, String(x), String(y))} Wie viel Franken kosten ${stueck(W, p, q)} zusammen?`, etikett: 'Franken:', wert,
        fehler: [{ wert: (p + q) * (x + y), text: 'Jede Sorte hat ihren eigenen Preis. Rechne die Sorten einzeln.' }, { wert: q * x + p * y, text: 'Die Anzahlen sind vertauscht. Lies nach, von welcher Sorte es wie viele sind.' }, { wert: p + q + x + y, text: 'Rechne Anzahl mal Preis, für jede Sorte einzeln.' }],
        weg: `${p} ⋅ ${x} + ${q} ⋅ ${y} = ${p * x} + ${q * y} = ${wert}. Als Term: ${ta(p, q)} mit a = ${x} und b = ${y}.`, hinweise: H_SITUATION, erklaerung: erkl(v++),
      }, 3))
    } else {
      const bezahlt = 50
      if (wert >= bezahlt) return
      e.push(zahl({
        id: `mehr-buchstaben-situation-3-${i}-1-${p}-${q}-${x}-${y}-${w}`, vorlage: 'mehr-buchstaben-situation', schw: 3, themaId, stufe, frage: `${preis(W, String(x), String(y))} Du zahlst mit ${bezahlt} Franken und kaufst ${stueck(W, p, q)}. Wie viel Franken Rückgeld bekommst du?`, etikett: 'Rückgeld:', wert: bezahlt - wert,
        fehler: [{ wert, text: 'Das ist der Preis. Gefragt ist das Rückgeld.' }, { wert: bezahlt - (q * x + p * y), text: 'Die Anzahlen sind vertauscht. Lies nach, von welcher Sorte es wie viele sind.' }, { wert: bezahlt + wert, text: 'Das Rückgeld ist weniger als das bezahlte Geld.' }],
        weg: `Preis: ${p} ⋅ ${x} + ${q} ⋅ ${y} = ${wert}. Rückgeld: ${bezahlt} − ${wert} = ${bezahlt - wert}.`, hinweise: H_SITUATION, erklaerung: erkl(v++),
      }, 3))
    }
  })
  return nichtNull(e)
}
