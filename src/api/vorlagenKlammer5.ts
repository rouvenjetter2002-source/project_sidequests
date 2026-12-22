/* Level 5: Lernziel 5.1 «Terme mit Klammern auflösen und zusammenfassen, auch wenn ein Minus davorsteht».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Keine Bilder: Die Regeln werden mit Alltagsgeschichten und Zahlen erklärt. */
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { koef } from './gleichwertig'
import { L5, aufloesenZusammen, lin5, malKlammer, minusKlammer, minusMitN, mitZusatz, plusKlammer, waehle5, zweiKlammern, type Ausdruck } from './klammer'

const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Klammern auflösen', [{ titel: 'Die Zahl vor der Klammer', text: 'Die Zahl vor der Klammer gilt für alles in der Klammer. Ein Minus vor der Klammer dreht alle Zeichen in der Klammer um.' }], 'Zahl vor der Klammer: für jeden Teil. Minus davor: alle Zeichen umdrehen.'),
  klammerMitmach: { v },
})
const H_MAL = ['Für welche Teile in der Klammer gilt die Zahl vor der Klammer?', 'Multipliziere die Zahl vor der Klammer mit jedem Teil in der Klammer.', 'Rechne zuerst die Zahl mal den Buchstaben, dann die Zahl mal die Zahl.']
const H_MINUS = ['Was passiert mit jedem Teil in der Klammer, wenn ein Minus davorsteht?', 'Ein Minus vor der Klammer dreht jedes Zeichen in der Klammer um. Löse die Klammer erst danach mit dem Rest zusammen.', 'Schreibe jeden Teil der Klammer mit umgedrehtem Zeichen auf.']
const H_PLUS = ['Verändert ein Plus vor der Klammer etwas in der Klammer?', 'Bei Plus davor bleiben alle Zeichen in der Klammer, wie sie sind. Fasse danach die Zahlen zusammen.', 'Lass die Klammer weg und rechne die Zahlen zusammen.']
const H_ZUS = ['Löse zuerst die Klammer auf. Fasse erst danach zusammen.', 'Zahl vor der Klammer mal jeder Teil der Klammer. Dann die Teile mit Buchstaben und die Zahlen getrennt zusammenfassen.', 'Fasse alle Teile mit Buchstaben zusammen und alle Zahlen für sich.']
const H_FEHLER = ['Löse die Klammer selbst auf und vergleiche mit dem Ergebnis.', 'Prüfe, ob die Zahl vor der Klammer für jeden Teil gilt und ob die Zeichen stimmen.', 'Rechne zuerst die Zahl vor der Klammer mal jeden Teil.']
const falschText = 'Prüfe, ob diese Beschreibung zum Ergebnis passt.'

interface WahlAntwort { text: string; feedback: string }
function auswahl(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; antworten: WahlAntwort[]; richtig: string; dreh: number; hinweise: string[]; v: number }): Aufgabe | null {
  const einmalig = p.antworten.filter((x, i) => p.antworten.findIndex((y) => y.text === x.text) === i)
  if (einmalig.length < 4) return null
  const g = rot(einmalig.slice(0, 4), p.dreh % 4)
  return {
    id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: null,
    antworten: g, richtig: g.findIndex((x) => x.text === p.richtig), mischen: false, hinweise: p.hinweise, erklaerung: erkl(p.v),
  }
}
function termAufgabe(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; richtig: string; fehler: { term: string; text: string }[]; weg: string; tipp: string; hinweise: string[]; v: number }): Aufgabe {
  return {
    id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: null,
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

/* ═══════ Vorlage 1: «Klammer ausmultiplizieren» ═══════ */
const MAL_NUR_N = 'Die Zahl vor der Klammer gilt nicht nur für den Buchstaben. Sie gilt auch für die Zahl.'
const MAL_NUR_ZAHL = 'Die Zahl vor der Klammer gilt auch für den Buchstaben.'
const MAL_ADD = 'Die Zahl vor der Klammer wird mit jedem Teil malgenommen, nicht dazugezählt.'
export function klammerMalAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  /* leicht: Auswahl, k(n+c) */
  const leicht: { k: number; c: number }[] = []
  for (const k of [2, 3, 4]) for (let c = 1; c <= 9; c++) if (!(k === 2 && c === 2)) leicht.push({ k, c })
  waehle5(leicht, 16).forEach(({ k, c }, i) => {
    const L = L5(i)
    const x = malKlammer(k, 1, c, L)
    const r = lin5(x.a, x.b, L)
    const a = auswahl({
      id: `klammer-mal-1-${i}-${x.text}`, vorlage: 'klammer-mal', s: 1, themaId, stufe, frage: `Löse die Klammer auf: ${x.text}`, richtig: r, dreh: i, hinweise: H_MAL, v: v++,
      antworten: [{ text: r, feedback: `${k} mal ${L} und ${k} mal ${c}.` }, { text: lin5(k, c, L), feedback: MAL_NUR_N }, { text: lin5(1, k * c, L), feedback: MAL_NUR_ZAHL }, { text: lin5(k, k + c, L), feedback: MAL_ADD }],
    })
    if (a) e.push(a)
  })
  /* mittel: Eingabe, auch mit Minus in der Klammer */
  const mi: { k: number; c: number }[] = []
  for (const k of [2, 3, 4, 5]) for (let c = -9; c <= 9; c++) if (c !== 0 && Math.abs(c) !== 1 && !(k === 2 && Math.abs(c) === 2)) mi.push({ k, c })
  waehle5(mi, 14).forEach(({ k, c }, i) => {
    const L = L5(i + 1)
    const x = malKlammer(k, 1, c, L)
    const r = lin5(x.a, x.b, L)
    e.push(termAufgabe({
      id: `klammer-mal-2-${i}-${x.text}`, vorlage: 'klammer-mal', s: 2, themaId, stufe, frage: `Löse die Klammer auf: ${x.text}`, richtig: r,
      fehler: [{ term: lin5(k, c, L), text: MAL_NUR_N }, { term: lin5(1, k * c, L), text: MAL_NUR_ZAHL }, { term: lin5(k, c < 0 ? c - k : c + k, L), text: MAL_ADD }],
      weg: `Die ${k} gilt für das ${L}: ${koef(k)}${L}. Sie gilt auch für die Zahl: ${k} ⋅ ${c < 0 ? `(−${-c})` : c} = ${k * c < 0 ? `−${-k * c}` : k * c}. Es ergibt ${r}.`, tipp: `Die ${k} gilt für das ${L} und für die Zahl in der Klammer.`, hinweise: H_MAL, v: v++,
    }))
  })
  /* schwer: Eingabe mit Zusatz vor oder nach der Klammer */
  const sw: { va: 0 | 1 | 2; p: number; k: number; c: number }[] = []
  for (const va of [0, 1, 2] as const) for (const k of [2, 3, 4]) for (const p of [2, 3, 5, 6]) for (const c of [2, 3, 4]) sw.push({ va, p, k, c })
  waehle5(sw, 15).forEach(({ va, p, k, c }, i) => {
    const L = L5(i + 2)
    const x = mitZusatz(va, p, k, c, L)
    const r = lin5(x.a, x.b, L)
    const fehler = va === 1
      ? [{ term: lin5(p + k, -c, L), text: 'Die Zahl vor der Klammer gilt auch für die Zahl in der Klammer.' }, { term: lin5(p + 1, -k * c, L), text: 'Die Zahl vor der Klammer gilt auch für den Buchstaben in der Klammer. Dieser Teil muss dazugezählt werden.' }, { term: lin5(p + k, -(k + c), L), text: MAL_ADD }]
      : [{ term: lin5(k, p + c, L), text: MAL_NUR_N }, { term: lin5(1, p + k * c, L), text: MAL_NUR_ZAHL }, { term: lin5(k, p + k + c, L), text: MAL_ADD }]
    e.push(termAufgabe({
      id: `klammer-mal-3-${i}-${x.text}`, vorlage: 'klammer-mal', s: 3, themaId, stufe, frage: `Löse die Klammer auf und fasse zusammen: ${x.text}`, richtig: r, fehler,
      weg: `Die Zahl vor der Klammer gilt für jeden Teil. Zusammengefasst ergibt das ${r}.`, tipp: 'Löse zuerst die Klammer auf. Fasse danach die Teile mit Buchstaben und die Zahlen getrennt zusammen.', hinweise: H_MAL, v: v++,
    }))
  })
  return e
}

/* ═══════ Vorlage 2: «Minus vor der Klammer» ═══════ */
const PLUS_FALSCH_MINUS = 'Bei Plus vor der Klammer bleiben die Zeichen. Die Zahlen werden addiert.'
export function klammerMinusAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  /* leicht: Plus vor der Klammer, Auswahl */
  const leicht: { p: number; c: number }[] = []
  for (let p = 2; p <= 9; p++) for (const c of [2, 3, 4, 5]) leicht.push({ p, c })
  waehle5(leicht, 16).forEach(({ p, c }, i) => {
    const L = L5(i)
    const x = plusKlammer(p, c, L)
    const r = lin5(x.a, x.b, L)
    const a = auswahl({
      id: `klammer-minus-1-${i}-${x.text}`, vorlage: 'klammer-minus', s: 1, themaId, stufe, frage: `Löse die Klammer auf: ${x.text}`, richtig: r, dreh: i, hinweise: H_PLUS, v: v++,
      antworten: [{ text: r, feedback: 'Bei Plus davor bleiben die Zeichen in der Klammer.' }, { text: lin5(1, p - c, L), feedback: PLUS_FALSCH_MINUS }, { text: lin5(-1, p + c, L), feedback: 'Der Buchstabe wird nicht abgezogen. Vor der Klammer steht ein Plus.' }, { text: lin5(1, p * c, L), feedback: 'Es wird nicht malgenommen. Vor der Klammer steht ein Plus.' }],
    })
    if (a) e.push(a)
  })
  /* mittel: Minus vor der Klammer. Hälfte Auswahl, Hälfte Eingabe */
  const mi: { p: number; c: number }[] = []
  for (let p = 5; p <= 12; p++) for (let c = 1; c <= 4; c++) mi.push({ p, c })
  waehle5(mi, 8).forEach(({ p, c }, i) => {
    const L = L5(i + 1)
    const x = minusKlammer(p, c, L)
    const r = lin5(x.a, x.b, L)
    const a = auswahl({
      id: `klammer-minus-2-w-${i}-${x.text}`, vorlage: 'klammer-minus', s: 2, themaId, stufe, frage: `Löse die Klammer auf: ${x.text}`, richtig: r, dreh: i, hinweise: H_MINUS, v: v++,
      antworten: [{ text: r, feedback: 'Das Minus dreht alle Zeichen in der Klammer um.' }, { text: lin5(-1, p + c, L), feedback: 'Das Minus gilt auch für die Zahl in der Klammer.' }, { text: lin5(1, p - c, L), feedback: 'Das Minus gilt auch für den Buchstaben.' }, { text: lin5(1, p + c, L), feedback: 'Das Minus vor der Klammer darf nicht wegfallen.' }],
    })
    if (a) e.push(a)
  })
  const mi2: { p: number; c: number }[] = []
  for (let p = 4; p <= 12; p++) for (let c = 2; c <= 7; c++) mi2.push({ p, c })
  waehle5(mi2, 8).forEach(({ p, c }, i) => {
    const L = L5(i + 2)
    const x: Ausdruck = { text: `${p}−(${L}−${c})`, a: -1, b: p + c, L }
    const r = lin5(x.a, x.b, L)
    e.push(termAufgabe({
      id: `klammer-minus-2-e-${i}-${x.text}`, vorlage: 'klammer-minus', s: 2, themaId, stufe, frage: `Löse die Klammer auf und fasse zusammen: ${x.text}`, richtig: r,
      fehler: [{ term: lin5(-1, p - c, L), text: 'Das Minus dreht auch das Zeichen vor der Zahl in der Klammer um.' }, { term: lin5(1, p + c, L), text: 'Das Minus gilt auch für den Buchstaben.' }, { term: lin5(1, p - c, L), text: 'Das Minus vor der Klammer darf nicht wegfallen.' }],
      weg: `Mit Minus davor drehen sich beide Zeichen um: ${p} − ${L} + ${c}. Es ergibt ${r}.`, tipp: `Das Minus vor der Klammer gilt für ${L} und für die Zahl.`, hinweise: H_MINUS, v: v++,
    }))
  })
  /* schwer: mL−(kL±c) */
  const sw: { m: number; k: number; c: number }[] = []
  for (const k of [1, 2, 3]) for (const m of [3, 4, 5, 6]) for (const c of [-5, -3, -2, 2, 3, 4]) sw.push({ m, k, c })
  waehle5(sw, 15).forEach(({ m, k, c }, i) => {
    const L = L5(i)
    const x = minusMitN(m, k, c, L)
    const r = lin5(x.a, x.b, L)
    e.push(termAufgabe({
      id: `klammer-minus-3-${i}-${x.text}`, vorlage: 'klammer-minus', s: 3, themaId, stufe, frage: `Löse die Klammer auf und fasse zusammen: ${x.text}`, richtig: r,
      fehler: [{ term: lin5(m - k, c, L), text: 'Das Minus dreht auch das Zeichen der Zahl in der Klammer um.' }, { term: lin5(m + k, -c, L), text: 'Das Minus dreht auch das Zeichen des Buchstaben-Teils in der Klammer um.' }, { term: lin5(m - k, 0, L), text: 'Die Zahl in der Klammer fehlt.' }],
      weg: `Das Minus dreht alle Zeichen um. Zusammengefasst ergibt das ${r.replace('-', '−')}.`, tipp: 'Drehe alle Zeichen in der Klammer um. Fasse dann die Teile mit Buchstaben und die Zahlen getrennt zusammen.', hinweise: H_MINUS, v: v++,
    }))
  })
  return e
}

/* ═══════ Vorlage 3: «Auflösen und zusammenfassen» ═══════ */
export function klammerZusammenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  const leicht: { k: number; c: number; q: number }[] = []
  for (const k of [2, 3]) for (const c of [1, 2, 3, 4, 5]) for (const q of [1, 2, 3]) leicht.push({ k, c, q })
  waehle5(leicht, 16).forEach(({ k, c, q }, i) => {
    const L = L5(i)
    const x = aufloesenZusammen(k, c, q, 0, L)
    const r = lin5(x.a, x.b, L)
    const a = auswahl({
      id: `klammer-zusammen-1-${i}-${x.text}`, vorlage: 'klammer-zusammen', s: 1, themaId, stufe, frage: `Löse die Klammer auf und fasse zusammen: ${x.text}`, richtig: r, dreh: i, hinweise: H_ZUS, v: v++,
      antworten: [{ text: r, feedback: 'Erst die Klammer, dann die Teile mit Buchstaben zusammen.' }, { text: lin5(k + q, c, L), feedback: 'Die Zahl vor der Klammer gilt auch für die Zahl in der Klammer.' }, { text: lin5(k + q, k + c, L), feedback: MAL_ADD }, { text: lin5(k + k * q, k * c, L), feedback: 'Die Zahl vor der Klammer gilt nur für die Klammer, nicht für das, was danach kommt.' }],
    })
    if (a) e.push(a)
  })
  const mi: { k: number; c: number; q: number; r: number }[] = []
  for (const k of [2, 3, 4]) for (const c of [2, 3, 4, 5]) for (const q of [1, 2, 3]) for (const r of [1, 2]) if (k * c > r + 1) mi.push({ k, c, q, r })
  waehle5(mi, 14).forEach(({ k, c, q, r }, i) => {
    const L = L5(i + 1)
    const x = aufloesenZusammen(k, c, q, r, L)
    const res = lin5(x.a, x.b, L)
    e.push(termAufgabe({
      id: `klammer-zusammen-2-${i}-${x.text}`, vorlage: 'klammer-zusammen', s: 2, themaId, stufe, frage: `Löse die Klammer auf und fasse zusammen: ${x.text}`, richtig: res,
      fehler: [{ term: lin5(k + q, c - r, L), text: 'Die Zahl vor der Klammer gilt auch für die Zahl in der Klammer.' }, { term: lin5(k + q, k * c, L), text: 'Die Zahl am Ende fehlt.' }, { term: lin5(k + q, k * c + r, L), text: 'Die Zahl am Ende wird abgezogen.' }],
      weg: `Die Klammer wird zu ${k}${L}+${k * c}. Zusammengefasst ergibt das ${res}.`, tipp: 'Löse zuerst die Klammer auf. Fasse dann die Teile mit Buchstaben und die Zahlen getrennt zusammen.', hinweise: H_ZUS, v: v++,
    }))
  })
  const sw: { k: number; c: number; j: number; d: number }[] = []
  for (const k of [3, 4, 5]) for (const j of [2, 3]) for (const c of [2, 3, 4]) for (const d of [1, 2, 3]) if (k > j && k * c !== j * d) sw.push({ k, c, j, d })
  waehle5(sw, 14).forEach(({ k, c, j, d }, i) => {
    const L = L5(i + 2)
    const x = zweiKlammern(k, c, j, d, L)
    const res = lin5(x.a, x.b, L)
    e.push(termAufgabe({
      id: `klammer-zusammen-3-${i}-${x.text}`, vorlage: 'klammer-zusammen', s: 3, themaId, stufe, frage: `Löse die Klammern auf und fasse zusammen: ${x.text}`, richtig: res,
      fehler: [{ term: lin5(k - j, k * c + j * d, L), text: 'Das Minus vor der zweiten Klammer gilt auch für die Zahl.' }, { term: lin5(k - j, c - d, L), text: 'Die Zahlen vor den Klammern gelten auch für die Zahlen in den Klammern.' }, { term: lin5(k + j, k * c - j * d, L), text: 'Das Minus vor der zweiten Klammer gilt auch für den Buchstaben.' }],
      weg: `Erste Klammer: ${k}${L}+${k * c}. Zweite Klammer mit Minus davor. Zusammengefasst ergibt das ${res}.`, tipp: 'Löse beide Klammern auf. Beim Minus vor der zweiten Klammer drehen sich alle Zeichen um.', hinweise: H_ZUS, v: v++,
    }))
  })
  return e
}

/* ═══════ Vorlage 4: «Was stimmt hier?» ═══════ */
const RICHTIG = 'Es wurde richtig aufgelöst.'
const BES = {
  nurN: 'Die Zahl vor der Klammer wurde nur mit dem Buchstaben malgenommen.',
  nurZahl: 'Die Zahl vor der Klammer wurde nur mit der Zahl malgenommen.',
  addiert: 'Die Zahl vor der Klammer wurde dazugezählt statt malgenommen.',
  minusNurN: 'Das Minus wurde nur für den Buchstaben beachtet.',
  minusIgnor: 'Das Minus vor der Klammer wurde nicht beachtet.',
  minusNurZahl: 'Das Minus wurde nur für die Zahl beachtet.',
  zusNurErste: 'Die Zahl vor der Klammer gilt nicht für die Zahl in der Klammer.',
  zusVerdopp: 'Die Zahl vor der Klammer wurde auch mit dem Teil nach der Klammer malgenommen.',
}
export function klammerFehlerAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  const frage = (name: string, text: string, X: string) => `${name} löst die Klammer auf: ${text} = ${X}. Was stimmt?`
  const bauen = (id: string, s: S, name: string, text: string, richtigTerm: string, fehl: { art: keyof typeof BES; term: string }[], i: number): Aufgabe | null => {
    const ok = i % 4 === 3
    const tat = ok ? null : fehl[i % fehl.length]
    const X = ok ? richtigTerm : tat!.term
    if (!ok && X === richtigTerm) return null
    const richtigText = ok ? RICHTIG : BES[tat!.art]
    const andere = fehl.filter((f) => f !== tat).map((f) => BES[f.art])
    const falsch = [...(ok ? [] : [RICHTIG]), ...andere].filter((t, k, l) => t !== richtigText && l.indexOf(t) === k).slice(0, 3)
    return auswahl({ id: `${id}-${X}`, vorlage: 'klammer-fehler', s, themaId, stufe, frage: frage(name, text, X), antworten: [{ text: richtigText, feedback: 'So ist es.' }, ...falsch.map((t) => ({ text: t, feedback: falschText }))], richtig: richtigText, dreh: i, hinweise: H_FEHLER, v: v++ })
  }
  const push = (a: Aufgabe | null) => { if (a) e.push(a) }
  /* leicht: k(n+c) */
  const leicht: { k: number; c: number }[] = []
  for (const k of [2, 3, 4]) for (let c = 2; c <= 9; c++) if (!(k === 2 && c === 2)) leicht.push({ k, c })
  waehle5(leicht, 16).forEach(({ k, c }, i) => {
    const L = L5(i)
    const x = malKlammer(k, 1, c, L)
    push(bauen(`klammer-fehler-1-${i}-${x.text}`, 1, NAMEN[i % 4], x.text, lin5(k, k * c, L), [{ art: 'nurN', term: lin5(k, c, L) }, { art: 'nurZahl', term: lin5(1, k * c, L) }, { art: 'addiert', term: lin5(k, k + c, L) }], i))
  })
  /* mittel: p−(n+c) */
  const mi: { p: number; c: number }[] = []
  for (let p = 5; p <= 12; p++) for (let c = 2; c <= 4; c++) mi.push({ p, c })
  waehle5(mi, 16).forEach(({ p, c }, i) => {
    const L = L5(i + 1)
    const x = minusKlammer(p, c, L)
    push(bauen(`klammer-fehler-2-${i}-${x.text}`, 2, NAMEN[(i + 1) % 4], x.text, lin5(-1, p - c, L), [{ art: 'minusNurN', term: lin5(-1, p + c, L) }, { art: 'minusIgnor', term: lin5(1, p + c, L) }, { art: 'minusNurZahl', term: lin5(1, p - c, L) }], i))
  })
  /* schwer: k(n+c)+qn, Auswahl und Differenz durch Einsetzen */
  const sw: { k: number; c: number; q: number }[] = []
  for (const k of [2, 3, 4]) for (const c of [2, 3, 4, 5]) for (const q of [2, 3]) sw.push({ k, c, q })
  waehle5(sw, 8).forEach(({ k, c, q }, i) => {
    const L = L5(i + 2)
    const x = aufloesenZusammen(k, c, q, 0, L)
    push(bauen(`klammer-fehler-3-${i}-${x.text}`, 3, NAMEN[(i + 2) % 4], x.text, lin5(k + q, k * c, L), [{ art: 'zusNurErste', term: lin5(k + q, c, L) }, { art: 'zusVerdopp', term: lin5(k + k * q, k * c, L) }, { art: 'addiert', term: lin5(k + q, k + c, L) }], i))
  })
  const ds: { k: number; c: number; w: number }[] = []
  for (const k of [2, 3, 4, 5]) for (const c of [2, 3, 4, 5]) for (const w of [2, 3, 4]) ds.push({ k, c, w })
  waehle5(ds, 8).forEach(({ k, c, w }, i) => {
    const L = L5(i)
    const A = k * (w + c)
    const B = k * w + c
    e.push(schwerZahl({
      id: `klammer-fehler-3-diff-${i}-${k}-${c}-${L}-${w}`, vorlage: 'klammer-fehler', schw: 3, themaId, stufe,
      frage: `${NAMEN[i % 4]} sagt: ${k}(${L}+${c}) = ${k}${L}+${c}. Setze ${L} = ${w} ein. Um wie viel ist ${k}(${L}+${c}) grösser als ${k}${L}+${c}?`, etikett: 'Unterschied:', wert: A - B,
      fehler: [{ wert: A, text: 'Das ist der Wert des linken Terms. Gesucht ist der Unterschied.' }, { wert: B, text: 'Das ist der Wert des rechten Terms. Gesucht ist der Unterschied.' }, { wert: A + B, text: 'Der Unterschied ergibt sich durch Abziehen.' }],
      weg: `Links: ${k} ⋅ ${w + c} = ${A}. Rechts: ${k} ⋅ ${w} + ${c} = ${B}. Unterschied: ${A - B}.`,
      hinweise: ['Rechne beide Terme für die gegebene Zahl aus.', 'Der Unterschied ist die grössere Zahl minus die kleinere.', `Setze ${L} = ${w} in beide Terme ein.`], erklaerung: erkl(v++),
    }))
  })
  return nichtNull(e)
}
