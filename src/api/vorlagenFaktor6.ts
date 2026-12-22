/* Level 6: Lernziel 6.3 «Gemeinsame Faktoren aus einem Term herausziehen».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Bilder: nur leicht (zwei Flächen). */
import { beiDiesemFehler } from './rueckTerm'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { L5, falscherTeiler, faktorParameter, flaechenBild, lin5, waehle5, type Bild, type FPar } from './faktor'

const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Faktor herausziehen', [{ titel: 'Gemeinsame Zahl', text: 'Passt eine Zahl in beide Teile, kann man sie vor eine Klammer ziehen. In der Klammer steht, was übrig bleibt.' }], 'Gemeinsame Zahl vor die Klammer, Rest in die Klammer.'),
  faktorMitmach: { v },
})
const H_GEM = ['Durch welche Zahl lassen sich beide Teile teilen?', 'Suche die grösste Zahl, durch die sich beide Teile teilen lassen.', 'Probiere, ob die kleinere der beiden Zahlen in beide Teile passt.']
const H_KLAMMER = ['Welche Zahl passt in beide Teile? Sie kommt vor die Klammer.', 'Teile jeden Teil durch diese Zahl. Die Ergebnisse stehen in der Klammer.', 'Rechne zuerst den ersten Teil geteilt durch die gemeinsame Zahl.']
const H_PRUEFEN = ['Multipliziere die Klammer wieder aus und vergleiche mit dem Term.', 'Die Zahl vor der Klammer wird mit jedem Teil in der Klammer malgenommen.', 'Rechne zuerst die Zahl vor der Klammer mal die erste Zahl in der Klammer.']
const H_WERT = ['Setze zuerst die Zahl für den Buchstaben ein.', 'Zuerst kommt die Klammer, dann das Mal.', 'Rechne zuerst, was in der Klammer steht.']
const H_LUECKE = ['Multipliziere die Klammer aus und vergleiche mit dem Term.', 'Die Zahl vor der Klammer mal die Zahl in der Klammer ergibt die Zahl im Term.', 'Teile die Zahl im Term durch die Zahl vor der Klammer.']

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
      wert: 0, gesamt: -1, nenner: -1, restZahl: -1, stellen: 10, etikett: 'Term:', weg: p.weg,
      rueck: { gesamt: '', nenner: '', rest: '', sonst: '' },
      fehler: [],
      term: { richtig: p.richtig, fehler: p.fehler.filter((f) => f.term !== p.richtig), tipp: p.tipp },
    },
    hinweise: p.hinweise, erklaerung: erkl(p.v),
  }
}
const nichtNull = (l: (Aufgabe | null)[]): Aufgabe[] => l.filter((x): x is Aufgabe => x !== null)
const ant = (z: [string, string][]): Wahl[] => z.map(([text, feedback]) => ({ text, feedback }))
/** Term ohne Klammer: An±B (sb = 1 für Plus, −1 für Minus) und mit herausgezogenem Faktor */
const plain = (p: FPar, L: string, sb: 1 | -1 = 1) => lin5(p.g * p.a, sb * p.g * p.b, L)
const prod = (p: FPar, L: string, sb: 1 | -1 = 1) => `${p.g}(${lin5(p.a, sb * p.b, L)})`
const WIE_GROSS = 'Beide Teile lassen sich durch eine grössere Zahl teilen.'
const teilerRueck = (k: number, p: FPar) => (p.g * p.a) % k ? `${p.g * p.a} lässt sich nicht durch ${k} teilen.` : (p.g * p.b) % k ? `${p.g * p.b} lässt sich nicht durch ${k} teilen.` : WIE_GROSS

/* ═══════ Vorlage 1: «Was haben beide Teile gemeinsam?» ═══════ */
export function faktorGemeinsamAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  const zwei = faktorParameter(2)
  waehle5(zwei, 16).forEach((p, i) => {
    const L = L5(i)
    const A = `${p.g * p.a}${L}`
    const B = String(p.g * p.b)
    const x = auswahl({
      id: `faktor-gemeinsam-1-${i}-${A}-${B}`, vorlage: 'faktor-gemeinsam', s: 1, themaId, stufe, frage: 'Welches ist die grösste Zahl, durch die sich beide Flächen teilen lassen?', bild: flaechenBild(A, B), richtig: String(p.g), dreh: i, hinweise: H_GEM, v: v++,
      antworten: ant([[String(p.g), 'Beide Teile lassen sich durch diese Zahl teilen.'], [String(p.g * p.a), teilerRueck(p.g * p.a, p)], [String(p.g * p.b), teilerRueck(p.g * p.b, p)], [String(falscherTeiler(p.g)), teilerRueck(falscherTeiler(p.g), p)]]),
    })
    if (x) e.push(x)
  })
  const alle = faktorParameter(1)
  waehle5(alle, 16).forEach((p, i) => {
    const L = L5(i + 1)
    const minus = i % 2 === 1
    const t = plain(p, L, minus ? -1 : 1)
    const kand = [p.g * p.a, p.g * p.b, falscherTeiler(p.g), p.g + 2].filter((x) => x !== p.g)
    const x = auswahl({
      id: `faktor-gemeinsam-2-${i}-${t}`, vorlage: 'faktor-gemeinsam', s: 2, themaId, stufe, frage: `Durch welche grösste Zahl lassen sich beide Teile von ${t} teilen?`, richtig: String(p.g), dreh: i, hinweise: H_GEM, v: v++,
      antworten: ant([[String(p.g), 'Beide Teile lassen sich durch diese Zahl teilen.'], ...Array.from(new Set(kand)).slice(0, 3).map((k): [string, string] => [String(k), teilerRueck(k, p)])]),
    })
    if (x) e.push(x)
  })
  waehle5(zwei, 14).forEach((p, i) => {
    const L = L5(i + 2)
    const minus = i % 2 === 0
    const t = plain(p, L, minus ? -1 : 1)
    e.push(schwerZahl({
      id: `faktor-gemeinsam-3-${i}-${t}`, vorlage: 'faktor-gemeinsam', schw: 3, themaId, stufe, frage: `Welche grösste Zahl lässt sich aus ${t} herausziehen?`, etikett: 'Zahl:', wert: p.g,
      fehler: [{ wert: falscherTeiler(p.g), text: teilerRueck(falscherTeiler(p.g), p) }, { wert: p.g * p.a, text: teilerRueck(p.g * p.a, p) }, { wert: p.g * p.b, text: teilerRueck(p.g * p.b, p) }, { wert: 1, text: WIE_GROSS }],
      weg: `${p.g * p.a} = ${p.g} ⋅ ${p.a} und ${p.g * p.b} = ${p.g} ⋅ ${p.b}. Beide Teile lassen sich durch ${p.g} teilen.`, hinweise: H_GEM, erklaerung: erkl(v++),
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 2: «Term als Produkt schreiben» ═══════ */
export function faktorKlammerAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  waehle5(faktorParameter(2), 16).forEach((p, i) => {
    const L = L5(i)
    const A = `${p.g * p.a}${L}`
    const B = String(p.g * p.b)
    const r = prod(p, L)
    const x = auswahl({
      id: `faktor-klammer-1-${i}-${A}-${B}`, vorlage: 'faktor-klammer', s: 1, themaId, stufe, frage: 'Welcher Term gibt dieselbe Fläche, wenn man die gemeinsame Zahl herauszieht?', bild: flaechenBild(A, B), richtig: r, dreh: i, hinweise: H_KLAMMER, v: v++,
      antworten: ant([[r, 'Beide Teile sind durch die Zahl vor der Klammer geteilt.'], [`${p.g}(${lin5(p.a, p.g * p.b, L)})`, 'Die Zahl hinter dem Plus wurde nicht geteilt.'], [`${p.g}(${lin5(p.g * p.a, p.b, L)})`, 'Die Zahl beim Buchstaben wurde nicht geteilt.'], [`${p.g + 1}(${lin5(p.a, p.b, L)})`, 'Die Zahl vor der Klammer passt nicht in beide Teile.']]),
    })
    if (x) e.push(x)
  })
  waehle5(faktorParameter(1), 14).forEach((p, i) => {
    const L = L5(i + 1)
    const T = plain(p, L)
    e.push(termAufgabe({
      id: `faktor-klammer-2-${i}-${T}`, vorlage: 'faktor-klammer', s: 2, themaId, stufe, frage: `Ziehe die ${p.g} heraus: ${T}.`, richtig: prod(p, L),
      fehler: [{ term: T, text: 'Das ist der Term von vorhin. Schreibe ihn als Produkt mit der Klammer.' }, { term: `${p.g}(${lin5(p.a, p.g * p.b, L)})`, text: 'Die Zahl hinter dem Plus muss auch durch die herausgezogene Zahl geteilt werden.' }, { term: `${p.g}(${lin5(p.g * p.a, p.b, L)})`, text: 'Die Zahl beim Buchstaben muss auch durch die herausgezogene Zahl geteilt werden.' }],
      weg: `${p.g * p.a} : ${p.g} = ${p.a} und ${p.g * p.b} : ${p.g} = ${p.b}. In die Klammer kommt ${lin5(p.a, p.b, L)}.`, tipp: `Teile ${p.g * p.a}${L} und ${p.g * p.b} durch ${p.g}. Die Ergebnisse kommen in die Klammer.`, hinweise: H_KLAMMER, v: v++,
    }))
  })
  waehle5(faktorParameter(2), 14).forEach((p, i) => {
    const L = L5(i + 2)
    const T = plain(p, L, -1)
    const d = falscherTeiler(p.g)
    const kleiner = d < p.g && p.g % d === 0
    e.push(termAufgabe({
      id: `faktor-klammer-3-${i}-${T}`, vorlage: 'faktor-klammer', s: 3, themaId, stufe, frage: `Ziehe die grösste mögliche Zahl heraus: ${T}.`, richtig: prod(p, L, -1),
      fehler: [{ term: T, text: 'Das ist der Term von vorhin. Schreibe ihn als Produkt mit der Klammer.' }, { term: `${p.g}(${lin5(p.a, p.g * p.b, L)})`, text: 'Das Minus bleibt stehen. Auch die Zahl hinter dem Minus wird geteilt.' }, ...(kleiner ? [{ term: `${d}(${lin5((p.g * p.a) / d, -(p.g * p.b) / d, L)})`, text: 'Es lässt sich noch eine grössere Zahl herausziehen.' }] : [])],
      weg: `${p.g * p.a} : ${p.g} = ${p.a} und ${p.g * p.b} : ${p.g} = ${p.b}. Mit dem Minus: ${prod(p, L, -1)}.`, tipp: `Suche die grösste Zahl, die in ${p.g * p.a} und in ${p.g * p.b} passt. Das Minus bleibt in der Klammer.`, hinweise: H_KLAMMER, v: v++,
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 3: «Stimmt das?» ═══════ */
export function faktorPruefenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  const JA = 'Ja, das stimmt.'
  const stufeAuswahl = (s: 1 | 2, anzahl: number) => waehle5(faktorParameter(1), anzahl).forEach((p, i) => {
    const L = L5(i + s)
    const sb: 1 | -1 = s === 1 ? 1 : -1
    const vorzeichen = s === 1 ? 'Plus' : 'Minus'
    const T = plain(p, L, sb)
    const art = i % 4
    const texte = [JA, `Nein, die Zahl hinter dem ${vorzeichen} wurde nicht geteilt.`, s === 1 ? 'Nein, die Zahl beim Buchstaben wurde nicht geteilt.' : 'Nein, das Minus wurde vergessen.', 'Nein, die Zahl vor der Klammer ist falsch.']
    const gaebe = [prod(p, L, sb), `${p.g}(${lin5(p.a, sb * p.g * p.b, L)})`, s === 1 ? `${p.g}(${lin5(p.g * p.a, p.b, L)})` : `${p.g}(${lin5(p.a, p.b, L)})`, `${p.g + 1}(${lin5(p.a, sb * p.b, L)})`]
    const behauptung = gaebe[art]
    /* Die behauptete Klammer aufgelöst */
    const aufgeloest = [T, lin5(p.g * p.a, sb * p.g * p.g * p.b, L), s === 1 ? lin5(p.g * p.g * p.a, p.g * p.b, L) : lin5(p.g * p.a, p.g * p.b, L), lin5((p.g + 1) * p.a, sb * (p.g + 1) * p.b, L)][art]
    const richtig = texte[art]
    const x = auswahl({
      id: `faktor-pruefen-${s}-${i}-${T}-${art}`, vorlage: 'faktor-pruefen', s, themaId, stufe, frage: `${NAMEN[i % 4]} sagt: «${T} = ${behauptung}». Stimmt das?`, richtig, dreh: i, hinweise: H_PRUEFEN, v: v++,
      antworten: texte.map((t, k) => ({ text: t, feedback: k === art ? 'So ist es.' : k === 0 ? `Löse die Klammer auf: Es gibt ${aufgeloest}, nicht ${T}.` : k === 3 ? `Die ${p.g} vor der Klammer passt: ${p.g * p.a} und ${p.g * p.b} lassen sich durch ${p.g} teilen.` : beiDiesemFehler(gaebe[k], behauptung) })),
    })
    if (x) e.push(x)
  })
  stufeAuswahl(1, 16)
  stufeAuswahl(2, 16)
  const l3: { p: FPar; n: number; sb: 1 | -1 }[] = []
  for (const p of faktorParameter(1)) for (const n of [2, 3, 4]) for (const sb of [1, -1] as const) if (p.a * n + sb * p.b > 0 && p.g * p.a <= 30) l3.push({ p, n, sb })
  waehle5(l3, 15).forEach(({ p, n, sb }, i) => {
    const L = L5(i + 3)
    const inner = p.a * n + sb * p.b
    const z = schwerZahl({
      id: `faktor-pruefen-3-${i}-${prod(p, L, sb)}-${n}`, vorlage: 'faktor-pruefen', schw: 3, themaId, stufe, frage: `Wir setzen ${L} = ${n} ein. Wie gross ist ${prod(p, L, sb)}?`, etikett: 'Wert:', wert: p.g * inner,
      fehler: [{ wert: p.g * p.a * n + sb * p.b, text: 'Die Zahl vor der Klammer gilt für beide Teile in der Klammer.' }, { wert: p.a * n + sb * p.g * p.b, text: 'Die Zahl vor der Klammer gilt auch für das erste Glied.' }, { wert: p.g + inner, text: 'Zwischen der Zahl und der Klammer steht ein Mal.' }],
      weg: `${p.a} ⋅ ${n} ${sb === 1 ? '+' : '−'} ${p.b} = ${inner}. Dann ${p.g} ⋅ ${inner} = ${p.g * inner}.`, hinweise: H_WERT, erklaerung: erkl(v++),
    })
    e.push({ ...z, zahl: { ...z.zahl!, stellen: 3 } })
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 4: «Was fehlt in der Klammer?» ═══════ */
export function faktorLueckeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  waehle5(faktorParameter(1), 16).forEach((p, i) => {
    const L = L5(i)
    const T = plain(p, L)
    const x = auswahl({
      id: `faktor-luecke-1-${i}-${T}`, vorlage: 'faktor-luecke', s: 1, themaId, stufe, frage: `Welche Zahl fehlt? ${p.g}(${p.a === 1 ? '' : p.a}${L}+__) = ${T}`, richtig: String(p.b), dreh: i, hinweise: H_LUECKE, v: v++,
      antworten: ant([[String(p.b), 'Die Zahl vor der Klammer mal diese Zahl ergibt die Zahl im Term.'], [String(p.g * p.b), 'Diese Zahl steht schon im Term. In der Klammer steht weniger.'], [String(p.a + p.g), 'Rechne nach: Die Zahl vor der Klammer mal diese Zahl muss die Zahl im Term ergeben.'], [String(p.g * p.b + 1), 'Rechne nach: Die Zahl vor der Klammer mal diese Zahl muss die Zahl im Term ergeben.']]),
    })
    if (x) e.push(x)
  })
  waehle5(faktorParameter(2), 15).forEach((p, i) => {
    const L = L5(i + 1)
    const minus = i % 3 === 2
    const sb: 1 | -1 = minus ? -1 : 1
    const T = plain(p, L, sb)
    const frageA = i % 2 === 0
    const rechts = `${p.g}(${frageA ? '__' : p.a}${L}${sb === 1 ? '+' : '−'}${frageA ? p.b : '__'})`
    const wert = frageA ? p.a : p.b
    e.push(schwerZahl({
      id: `faktor-luecke-2-${i}-${T}-${frageA ? 'a' : 'b'}`, vorlage: 'faktor-luecke', schw: 2, themaId, stufe, frage: `Welche Zahl gehört in die Lücke? ${rechts} = ${T}`, etikett: 'Zahl:', wert,
      fehler: [{ wert: frageA ? p.g * p.a : p.g * p.b, text: 'Diese Zahl steht schon im Term. In der Klammer steht weniger.' }, { wert: p.g, text: 'Diese Zahl steht schon vor der Klammer.' }, { wert: wert + 1, text: 'Rechne nach: Die Zahl vor der Klammer mal diese Zahl muss die Zahl im Term ergeben.' }],
      weg: `${p.g} ⋅ ${wert} = ${p.g * wert}. Das passt zu ${frageA ? p.g * p.a : p.g * p.b}.`, hinweise: H_LUECKE, erklaerung: erkl(v++),
    }))
  })
  waehle5(faktorParameter(2), 14).forEach((p, i) => {
    const L = L5(i + 2)
    const sb: 1 | -1 = i % 2 === 0 ? -1 : 1
    const T = plain(p, L, sb)
    e.push(schwerZahl({
      id: `faktor-luecke-3-${i}-${T}`, vorlage: 'faktor-luecke', schw: 3, themaId, stufe, frage: `Welche Zahl gehört in die Lücke? __(${lin5(p.a, sb * p.b, L)}) = ${T}`, etikett: 'Zahl:', wert: p.g,
      fehler: [{ wert: falscherTeiler(p.g), text: 'Es passt eine grössere Zahl. Die Klammer wäre dann auch anders.' }, { wert: p.g * p.a, text: 'Diese Zahl steht im Term, passt aber nicht zur Klammer.' }, { wert: p.g * p.b, text: 'Diese Zahl steht im Term, passt aber nicht zur Klammer.' }],
      weg: `${p.g} ⋅ ${p.a} = ${p.g * p.a} und ${p.g} ⋅ ${p.b} = ${p.g * p.b}. Die Lücke ist ${p.g}.`, hinweise: H_LUECKE, erklaerung: erkl(v++),
    }))
  })
  return nichtNull(e)
}
