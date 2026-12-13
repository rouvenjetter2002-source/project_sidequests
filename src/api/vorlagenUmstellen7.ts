/* Level 7: Lernziel 7.6 «Eine Formel nach einer Grösse auflösen».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Keine Bilder. Höchstens zwei Rechenschritte, keine Brüche. */
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { waehle5 } from './klammer'

const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Formel umstellen', [{ titel: 'Das Gegenteil rechnen', text: 'Um eine Grösse allein zu bekommen, rechnet man das Gegenteil: Teilen statt Malnehmen, Minus statt Plus.' }], 'Das Gegenteil rechnen, auf beiden Seiten.'),
  umstellenMitmach: { v },
})
const H_PRODUKT = ['Mit welcher Grösse wird die gesuchte Grösse in der Formel malgenommen?', 'Das Gegenteil von Malnehmen ist Teilen. Teile beide Seiten durch die Grösse, die mit der gesuchten malgenommen wird.', 'Probiere es mit Zahlen: Welche Rechnung ergibt die gesuchte Zahl?']
const H_PLUS = ['Was wird in der Formel zur gesuchten Grösse gerechnet? Wie macht man das rückgängig?', 'Das Gegenteil von Plus ist Minus. Rechne zuerst das Gegenteil von Plus oder Minus, dann das Gegenteil von Malnehmen.', 'Rechne zuerst auf beiden Seiten den Teil weg, der mit Plus dazukommt.']
const H_EINSETZEN = ['Welche Grösse ist gesucht? Welche sind bekannt?', 'Setze die bekannten Zahlen in die Formel ein. Welche Zahl fehlt noch?', 'Schreibe zuerst die Formel mit den bekannten Zahlen auf.']
const H_PRUEFEN = ['Setze Zahlen ein und rechne beide Seiten aus. Kommt dasselbe heraus?', 'Mache die Probe mit einfachen Zahlen. Was wird in der Formel mit der gesuchten Grösse gerechnet?', 'Wähle zuerst Zahlen für die bekannten Grössen.']

interface Wahl { text: string; feedback: string }
function auswahl(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; antworten: Wahl[]; richtig: string; dreh: number; hinweise: string[]; v: number }): Aufgabe | null {
  const einmalig = p.antworten.filter((x, i) => p.antworten.findIndex((y) => y.text === x.text) === i)
  if (einmalig.length < 4) return null
  const g = rot(einmalig.slice(0, 4), p.dreh % 4)
  return { id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: null, antworten: g, richtig: g.findIndex((x) => x.text === p.richtig), mischen: false, hinweise: p.hinweise, erklaerung: erkl(p.v) }
}
function termAufgabe(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; links: string; richtig: string; fehler: { term: string; text: string }[]; weg: string; tipp: string; hinweise: string[]; v: number }): Aufgabe {
  return {
    id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: null,
    antworten: [{ text: p.richtig, feedback: p.weg }], richtig: 0, mischen: false,
    zahl: {
      wert: 0, gesamt: -1, nenner: -1, restZahl: -1, stellen: 14, etikett: `${p.links} =`, weg: p.weg,
      rueck: { gesamt: '', nenner: '', rest: '', sonst: 'Das stimmt noch nicht. Schreibe es noch einmal.' },
      zuWenig: 'Das stimmt noch nicht. Schreibe es noch einmal.', zuViel: 'Das stimmt noch nicht. Schreibe es noch einmal.', fehler: [],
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

/* Buchstaben für die Formeln */
const RES = ['A', 'F', 'K', 'P', 'V', 'W']
const PAARE: [string, string][] = [['a', 'b'], ['x', 'y'], ['m', 'p'], ['g', 'h'], ['v', 't'], ['r', 's']]
const RES2 = ['u', 's', 'k', 'w', 'h']
const DREI: [string, string, string][] = [['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r'], ['d', 'e', 'f']]
const EINZ = ['x', 'a', 'm', 'n', 't', 'w']
const SATZ = 'Stelle die Formel um.'
const GEGEN = 'Das stimmt nicht. Rechne das Gegenteil, auf beiden Seiten.'

/* ═══════ Vorlage 1: «Produkt umstellen» ═══════ */
export function umstellenProduktAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  const l1: { R: string; p: [string, string]; ziel: 0 | 1 }[] = []
  for (const R of RES) for (const p of PAARE) for (const ziel of [0, 1] as const) l1.push({ R, p, ziel })
  waehle5(l1, 14).forEach(({ R, p: [f1, f2], ziel }, i) => {
    const gesucht = ziel === 0 ? f1 : f2
    const bekannt = ziel === 0 ? f2 : f1
    const richtig = `${R}:${bekannt}`
    const o = auswahl({
      id: `umstellen-produkt-1-${i}-${R}-${f1}${f2}-${ziel}`, vorlage: 'umstellen-produkt', s: 1, themaId, stufe, frage: `Es gilt ${R} = ${f1}${f2}. Wie berechnet man ${gesucht}?`, richtig, dreh: i, hinweise: H_PRODUKT, v: v++,
      antworten: wahl([[richtig, 'Das Gegenteil von Malnehmen ist Teilen.'], [`${R}−${bekannt}`, 'Hier wird malgenommen, nicht addiert. Das Gegenteil ist Teilen.'], [`${bekannt}:${R}`, 'Die Reihenfolge stimmt nicht. Das Ganze steht vorne.'], [`${R}+${bekannt}`, 'Das Gegenteil von Malnehmen ist Teilen, nicht Plus.']]),
    })
    if (o) e.push(o)
  })
  const l2: { R: string; p: [string, string]; ziel: 0 | 1 }[] = []
  for (const R of RES) for (const p of PAARE) for (const ziel of [0, 1] as const) l2.push({ R, p, ziel })
  waehle5(l2, 14).forEach(({ R, p: [f1, f2], ziel }, i) => {
    const gesucht = ziel === 0 ? f1 : f2
    const bekannt = ziel === 0 ? f2 : f1
    e.push(termAufgabe({
      id: `umstellen-produkt-2-${i}-${R}-${f1}${f2}-${ziel}`, vorlage: 'umstellen-produkt', s: 2, themaId, stufe, frage: `Es gilt ${R} = ${f1}${f2}. ${SATZ} Schreibe auf, wie man ${gesucht} berechnet.`, links: gesucht, richtig: `${R}:${bekannt}`,
      fehler: [{ term: `${R}−${bekannt}`, text: 'Das Gegenteil von Malnehmen ist Teilen, nicht Minus.' }, { term: `${bekannt}:${R}`, text: 'Die Reihenfolge stimmt nicht. Das Ganze kommt zuerst.' }, { term: `${R}${bekannt}`, text: 'Hier wird malgenommen. Es muss geteilt werden.' }],
      weg: `${R} = ${f1}${f2}. Beide Seiten durch ${bekannt} teilen: ${gesucht} = ${R}:${bekannt}.`, tipp: `${gesucht} wird mit ${bekannt} malgenommen. Das Gegenteil davon ist Teilen durch ${bekannt}.`, hinweise: H_PRODUKT, v: v++,
    }))
  })
  const l3: { R: string; p: [string, string]; ziel: 0 | 1; art: 0 | 1 }[] = []
  for (const R of RES) for (const p of PAARE) for (const ziel of [0, 1] as const) for (const art of [0, 1] as const) l3.push({ R, p, ziel, art })
  waehle5(l3, 15).forEach(({ R, p: [f1, f2], ziel, art }, i) => {
    const gesucht = ziel === 0 ? f1 : f2
    const bekannt = ziel === 0 ? f2 : f1
    if (art === 0) {
      e.push(termAufgabe({
        id: `umstellen-produkt-3-${i}-0-${R}-${f1}${f2}-${ziel}`, vorlage: 'umstellen-produkt', s: 3, themaId, stufe, frage: `Es gilt ${R} = ${f1}${f2}:2 (das ist ein Dreieck). ${SATZ} Schreibe auf, wie man ${gesucht} berechnet.`, links: gesucht, richtig: `2${R}:${bekannt}`,
        fehler: [{ term: `${R}:${bekannt}`, text: 'Die 2 in der Formel fehlt noch. Teilen durch 2 wird rückgängig gemacht mit Malnehmen mit 2.' }, { term: `${R}:2${bekannt}`, text: 'Das Teilen durch 2 wird mit Malnehmen rückgängig gemacht, nicht mit Teilen.' }, { term: `2${bekannt}:${R}`, text: 'Die Reihenfolge stimmt nicht.' }],
        weg: `${R} = ${f1}${f2}:2. Mal 2: 2${R} = ${f1}${f2}. Durch ${bekannt}: ${gesucht} = 2${R}:${bekannt}.`, tipp: `Zuerst das Teilen durch 2 rückgängig machen (mal 2). Dann das Malnehmen mit ${bekannt} rückgängig machen.`, hinweise: H_PRODUKT, v: v++,
      }))
    } else {
      e.push(termAufgabe({
        id: `umstellen-produkt-3-${i}-1-${R}-${f1}${f2}-${ziel}`, vorlage: 'umstellen-produkt', s: 3, themaId, stufe, frage: `Es gilt ${R} = ${f1}${f2}c. ${SATZ} Schreibe auf, wie man c berechnet.`, links: 'c', richtig: `${R}:${f1}${f2}`,
        fehler: [{ term: `${R}:${f1}`, text: `Es wird auch durch ${f2} geteilt.` }, { term: `${R}−${f1}${f2}`, text: 'Das Gegenteil von Malnehmen ist Teilen, nicht Minus.' }, { term: `${R}:${f1}:${f2}:${f1}`, text: 'Es muss nur einmal durch jeden Faktor geteilt werden.' }],
        weg: `${R} = ${f1}${f2}c. Durch ${f1}${f2} teilen: c = ${R}:${f1}${f2}.`, tipp: `c wird mit ${f1} und mit ${f2} malgenommen. Teile durch beides: durch ${f1}${f2}.`, hinweise: H_PRODUKT, v: v++,
      }))
    }
    void gesucht
  })
  void GEGEN
  return nichtNull(e)
}

/* ═══════ Vorlage 2: «Mit Plus und Minus» ═══════ */
export function umstellenPlusMinusAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  const l1: { R: string; d: [string, string, string]; ziel: 0 | 1 | 2 }[] = []
  for (const R of RES2) for (const d of DREI) for (const ziel of [0, 1, 2] as const) l1.push({ R, d, ziel })
  waehle5(l1, 14).forEach(({ R, d, ziel }, i) => {
    const gesucht = d[ziel]
    const andere = d.filter((_, j) => j !== ziel)
    const richtig = `${R}−${andere[0]}−${andere[1]}`
    const o = auswahl({
      id: `umstellen-plusminus-1-${i}-${R}-${d.join('')}-${ziel}`, vorlage: 'umstellen-plusminus', s: 1, themaId, stufe, frage: `Es gilt ${R} = ${d[0]}+${d[1]}+${d[2]}. Wie berechnet man ${gesucht}?`, richtig, dreh: i, hinweise: H_PLUS, v: v++,
      antworten: wahl([[richtig, 'Das Gegenteil von Plus ist Minus, für beide anderen Grössen.'], [`${R}+${andere[0]}+${andere[1]}`, 'Das Gegenteil von Plus ist Minus, nicht Plus.'], [`${R}−${andere[0]}+${andere[1]}`, 'Beide Grössen müssen abgezogen werden.'], [`${andere[0]}+${andere[1]}−${R}`, 'Das Ganze kommt zuerst, die anderen werden abgezogen.']]),
    })
    if (o) e.push(o)
  })
  const l2: { R: string; x: string; c: number; art: 0 | 1 | 2 | 3 }[] = []
  for (const R of RES2) for (const x of EINZ) for (const c of [3, 4, 5, 7, 8, 9]) for (const art of [0, 1, 2, 3] as const) if (R !== x) l2.push({ R, x, c, art })
  waehle5(l2, 14).forEach(({ R, x, c, art }, i) => {
    const formel = art === 0 ? `${R} = ${x}+${c}` : art === 1 ? `${R} = ${x}−${c}` : art === 2 ? `${R} = ${c}+${x}` : `${R} = ${c}${x}+${x}`
    void formel
    if (art < 3) {
      const plus = art !== 1
      const richtig = plus ? `${R}−${c}` : `${R}+${c}`
      e.push(termAufgabe({
        id: `umstellen-plusminus-2-${i}-${art}-${R}-${x}-${c}`, vorlage: 'umstellen-plusminus', s: 2, themaId, stufe, frage: `Es gilt ${R} = ${art === 2 ? `${c}+${x}` : plus ? `${x}+${c}` : `${x}−${c}`}. ${SATZ} Schreibe auf, wie man ${x} berechnet.`, links: x, richtig,
        fehler: [{ term: plus ? `${R}+${c}` : `${R}−${c}`, text: plus ? 'Das Gegenteil von Plus ist Minus.' : 'Das Gegenteil von Minus ist Plus.' }, { term: `${c}−${R}`, text: 'Die Reihenfolge stimmt nicht. Das Ganze kommt zuerst.' }, { term: `${R}:${c}`, text: `Hier wird nicht malgenommen. Das Gegenteil von ${plus ? 'Plus ist Minus' : 'Minus ist Plus'}.` }],
        weg: `${plus ? `Minus ${c} auf beiden Seiten` : `Plus ${c} auf beiden Seiten`}: ${x} = ${richtig}.`, tipp: `Bei ${x} ${plus ? 'wird' : 'wird'} ${c} ${plus ? 'addiert' : 'abgezogen'}. Mache das auf beiden Seiten rückgängig.`, hinweise: H_PLUS, v: v++,
      }))
    } else {
      const m = (c % 4) + 2
      e.push(termAufgabe({
        id: `umstellen-plusminus-2-${i}-3-${R}-${x}-${c}`, vorlage: 'umstellen-plusminus', s: 2, themaId, stufe, frage: `Es gilt ${R} = ${m}${x}+${c}. ${SATZ} Schreibe auf, wie man ${m}${x} berechnet.`, links: `${m}${x}`, richtig: `${R}−${c}`,
        fehler: [{ term: `${R}+${c}`, text: 'Das Gegenteil von Plus ist Minus.' }, { term: `${R}:${m}`, text: 'Es geht hier um den ganzen Teil, nicht nur um den Buchstaben.' }, { term: `${R}−${c}:${m}`, text: `Es wird nicht durch ${m} geteilt. Gesucht ist der ganze Teil.` }],
        weg: `Minus ${c} auf beiden Seiten: ${m}${x} = ${R}−${c}.`, tipp: `Rechne nur ${c} auf beiden Seiten weg. Der Teil ${m}${x} bleibt zusammen.`, hinweise: H_PLUS, v: v++,
      }))
    }
  })
  const l3: { R: string; x: string; m: number; c: number; art: 0 | 1 | 2 }[] = []
  for (const R of RES2) for (const x of EINZ) for (const m of [2, 3, 4, 5]) for (const c of [1, 2, 3, 5, 6, 9]) for (const art of [0, 1, 2] as const) if (R !== x) l3.push({ R, x, m, c, art })
  waehle5(l3, 15).forEach(({ R, x, m, c, art }, i) => {
    if (art === 0) {
      e.push(termAufgabe({
        id: `umstellen-plusminus-3-${i}-0-${R}-${x}-${m}-${c}`, vorlage: 'umstellen-plusminus', s: 3, themaId, stufe, frage: `Es gilt ${R} = ${m}${x}+${c}. ${SATZ} Schreibe auf, wie man ${x} berechnet.`, links: x, richtig: `(${R}−${c}):${m}`,
        fehler: [{ term: `${R}−${c}:${m}`, text: 'Ohne Klammer wird nur die letzte Zahl geteilt. Es muss alles geteilt werden.' }, { term: `${R}:${m}−${c}`, text: `Zuerst muss ${c} weg, dann wird geteilt.` }, { term: `(${R}+${c}):${m}`, text: 'Das Gegenteil von Plus ist Minus.' }],
        weg: `Minus ${c}: ${R}−${c} = ${m}${x}. Durch ${m}: ${x} = (${R}−${c}):${m}.`, tipp: `Erst ${c} auf beiden Seiten abziehen, dann beide Seiten durch ${m} teilen. Der Teil vor dem Teilen kommt in eine Klammer.`, hinweise: H_PLUS, v: v++,
      }))
    } else if (art === 1) {
      e.push(termAufgabe({
        id: `umstellen-plusminus-3-${i}-1-${R}-${x}-${m}-${c}`, vorlage: 'umstellen-plusminus', s: 3, themaId, stufe, frage: `Es gilt ${R} = ${c}+${m}${x}. ${SATZ} Schreibe auf, wie man ${x} berechnet.`, links: x, richtig: `(${R}−${c}):${m}`,
        fehler: [{ term: `${R}−${c}:${m}`, text: 'Ohne Klammer wird nur die letzte Zahl geteilt. Es muss alles geteilt werden.' }, { term: `(${R}+${c}):${m}`, text: 'Das Gegenteil von Plus ist Minus.' }, { term: `(${c}−${R}):${m}`, text: 'Die Reihenfolge stimmt nicht. Das Ganze kommt zuerst.' }],
        weg: `Minus ${c}: ${R}−${c} = ${m}${x}. Durch ${m}: ${x} = (${R}−${c}):${m}.`, tipp: `Erst ${c} auf beiden Seiten abziehen, dann beide Seiten durch ${m} teilen.`, hinweise: H_PLUS, v: v++,
      }))
    } else {
      const g = EINZ.find((q) => q !== x && q !== R) ?? 'q'
      e.push(termAufgabe({
        id: `umstellen-plusminus-3-${i}-2-${R}-${x}-${m}-${c}`, vorlage: 'umstellen-plusminus', s: 3, themaId, stufe, frage: `Es gilt ${R} = ${m}${x}+${g}. ${SATZ} Schreibe auf, wie man ${g} berechnet.`, links: g, richtig: `${R}−${m}${x}`,
        fehler: [{ term: `${R}+${m}${x}`, text: 'Das Gegenteil von Plus ist Minus.' }, { term: `${R}−${x}`, text: `Der ganze Teil ${m}${x} wird abgezogen.` }, { term: `(${R}−${m}):${x}`, text: 'Hier muss nichts geteilt werden.' }],
        weg: `Minus ${m}${x} auf beiden Seiten: ${g} = ${R}−${m}${x}.`, tipp: `${m}${x} wird zu ${g} addiert. Ziehe es auf beiden Seiten ab.`, hinweise: H_PLUS, v: v++,
      }))
    }
    void c
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 3: «Mit Zahlen einsetzen» ═══════ */
export function umstellenEinsetzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  const l1: { R: string; p: [string, string]; b: number; k: number; ziel: 0 | 1 }[] = []
  for (const R of RES) for (const p of PAARE) for (const b of [3, 4, 5, 6, 8]) for (const k of [2, 3, 4, 5, 6, 7]) for (const ziel of [0, 1] as const) l1.push({ R, p, b, k, ziel })
  waehle5(l1, 14).forEach(({ R, p: [f1, f2], b, k, ziel }, i) => {
    const gesucht = ziel === 0 ? f1 : f2
    const bekannt = ziel === 0 ? f2 : f1
    e.push(zahl({
      id: `umstellen-einsetzen-1-${i}-${R}-${f1}${f2}-${b}-${k}-${ziel}`, vorlage: 'umstellen-einsetzen', schw: 1, themaId, stufe, frage: `Es gilt ${R} = ${f1}${f2}. Wenn ${R} = ${b * k} und ${bekannt} = ${b} ist: Wie gross ist ${gesucht}?`, etikett: `${gesucht} =`, wert: k,
      fehler: [{ wert: b * k + b, text: 'Das Gegenteil von Malnehmen ist Teilen.' }, { wert: b * k - b, text: 'Das Gegenteil von Malnehmen ist Teilen, nicht Minus.' }, { wert: b * k * b, text: 'Es muss geteilt werden, nicht malgenommen.' }],
      weg: `${b * k} : ${b} = ${k}.`, hinweise: H_EINSETZEN, erklaerung: erkl(v++),
    }, 3))
  })
  const l2: { a: number; b: number; ziel: 0 | 1 }[] = []
  for (const a of [4, 5, 6, 7, 8, 9]) for (const b of [3, 4, 5, 6, 7]) for (const ziel of [0, 1] as const) l2.push({ a, b, ziel })
  waehle5(l2, 14).forEach(({ a, b, ziel }, i) => {
    const u = 2 * a + 2 * b
    const gesucht = ziel === 0 ? 'a' : 'b'
    const bekannt = ziel === 0 ? `b = ${b}` : `a = ${a}`
    e.push(zahl({
      id: `umstellen-einsetzen-2-${i}-${a}-${b}-${ziel}`, vorlage: 'umstellen-einsetzen', schw: 2, themaId, stufe, frage: `Es gilt u = 2a+2b. Wenn u = ${u} und ${bekannt} ist: Wie gross ist ${gesucht}?`, etikett: `${gesucht} =`, wert: ziel === 0 ? a : b,
      fehler: [{ wert: u - (ziel === 0 ? b : a), text: 'Das ist noch nicht durch 2 geteilt.' }, { wert: (u - (ziel === 0 ? b : a)) / 2, text: 'Die bekannte Seite kommt doppelt vor, sie muss zweimal abgezogen werden.' }, { wert: u / 2, text: 'Die bekannte Seite muss noch abgezogen werden.' }],
      weg: `${u} − 2 ⋅ ${ziel === 0 ? b : a} = ${u - 2 * (ziel === 0 ? b : a)}. ${u - 2 * (ziel === 0 ? b : a)} : 2 = ${ziel === 0 ? a : b}.`, hinweise: H_EINSETZEN, erklaerung: erkl(v++),
    }, 3))
  })
  const l3: { art: 0 | 1 | 2; g: number; h: number; m: number; x: number; q: number; a: number; b: number; c: number }[] = []
  for (const art of [0, 1, 2] as const) for (const k of [2, 3, 4, 5, 6]) for (const j of [2, 3, 4, 5]) l3.push({ art, g: 2 * k, h: j, m: j, x: k + 1, q: j + 2, a: k, b: j, c: k + j })
  waehle5(l3, 14).forEach(({ art, g, h, m, x, q, a, b, c }, i) => {
    if (art === 0) {
      const A = (g * h) / 2
      e.push(zahl({
        id: `umstellen-einsetzen-3-${i}-0-${g}-${h}`, vorlage: 'umstellen-einsetzen', schw: 3, themaId, stufe, frage: `Es gilt A = gh:2. Wenn A = ${A} und g = ${g} ist: Wie gross ist h?`, etikett: 'h =', wert: h,
        fehler: [{ wert: A / g, text: 'Das Teilen durch 2 in der Formel muss auch rückgängig gemacht werden.' }, { wert: A * g, text: 'Es muss durch g geteilt werden.' }, { wert: (2 * A) / g + 1, text: 'Rechne noch einmal: zuerst mal 2, dann durch g.' }],
        weg: `2 ⋅ ${A} = ${2 * A}. ${2 * A} : ${g} = ${h}.`, hinweise: H_EINSETZEN, erklaerung: erkl(v++),
      }, 3))
    } else if (art === 1) {
      const y = m * x + q
      e.push(zahl({
        id: `umstellen-einsetzen-3-${i}-1-${m}-${x}-${q}`, vorlage: 'umstellen-einsetzen', schw: 3, themaId, stufe, frage: `Es gilt y = mx+q. Wenn y = ${y}, m = ${m} und q = ${q} ist: Wie gross ist x?`, etikett: 'x =', wert: x,
        fehler: [{ wert: y - q, text: 'Das ist noch nicht durch m geteilt.' }, { wert: y / m - q, text: `Zuerst wird ${q} abgezogen, dann geteilt.` }, { wert: y - q - m, text: 'Nach dem Abziehen wird durch m geteilt, nicht noch einmal abgezogen.' }],
        weg: `${y} − ${q} = ${y - q}. ${y - q} : ${m} = ${x}.`, hinweise: H_EINSETZEN, erklaerung: erkl(v++),
      }, 3))
    } else {
      const V = a * b * c
      e.push(zahl({
        id: `umstellen-einsetzen-3-${i}-2-${a}-${b}-${c}`, vorlage: 'umstellen-einsetzen', schw: 3, themaId, stufe, frage: `Es gilt V = abc. Wenn V = ${V}, a = ${a} und b = ${b} ist: Wie gross ist c?`, etikett: 'c =', wert: c,
        fehler: [{ wert: V / a, text: 'Es muss auch noch durch b geteilt werden.' }, { wert: V - a - b, text: 'Das Gegenteil von Malnehmen ist Teilen.' }, { wert: V / (a + b), text: 'Es wird durch a und durch b geteilt, nicht durch ihre Summe.' }],
        weg: `${a} ⋅ ${b} = ${a * b}. ${V} : ${a * b} = ${c}.`, hinweise: H_EINSETZEN, erklaerung: erkl(v++),
      }, 3))
    }
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 4: «Stimmt das?» ═══════ */
export function umstellenPruefenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  const JA = 'Ja, das stimmt.'
  const GETEILT = 'Nein, es muss geteilt werden.'
  const ABGEZ = 'Nein, es muss abgezogen werden.'
  const ADD = 'Nein, es muss addiert werden.'
  const l1: { R: string; p: [string, string]; ziel: 0 | 1; art: 0 | 1 | 2 | 3 }[] = []
  for (const R of RES) for (const p of PAARE) for (const ziel of [0, 1] as const) for (const art of [0, 1, 2, 3] as const) l1.push({ R, p, ziel, art })
  waehle5(l1, 16).forEach(({ R, p: [f1, f2], ziel, art }, i) => {
    const gesucht = ziel === 0 ? f1 : f2
    const bekannt = ziel === 0 ? f2 : f1
    const plus = art >= 2
    const formel = plus ? `${R} = ${gesucht}+${bekannt}` : `${R} = ${f1}${f2}`
    const stimmt = art === 0 || art === 2
    const beh = plus ? (stimmt ? `${R}−${bekannt}` : art === 3 ? `${R}+${bekannt}` : `${R}:${bekannt}`) : (stimmt ? `${R}:${bekannt}` : `${R}−${bekannt}`)
    const richtig = stimmt ? JA : plus ? ABGEZ : GETEILT
    const o = auswahl({
      id: `umstellen-pruefen-1-${i}-${R}-${f1}${f2}-${ziel}-${art}`, vorlage: 'umstellen-pruefen', s: 1, themaId, stufe, frage: `${NAMEN[i % 4]} hat ${formel} nach ${gesucht} umgestellt und bekommt ${gesucht} = ${beh}. Stimmt das?`, richtig, dreh: i, hinweise: H_PRUEFEN, v: v++,
      antworten: [JA, GETEILT, ABGEZ, ADD].map((t) => ({ text: t, feedback: t === richtig ? 'So ist es.' : 'Mache die Probe mit einfachen Zahlen und vergleiche.' })),
    })
    if (o) e.push(o)
  })
  const l2: { fall: number; L: number }[] = []
  for (let fall = 0; fall < 3; fall++) for (let L = 0; L < 6; L++) l2.push({ fall, L })
  const F2 = [
    { f: (u: string, a: string, b: string) => `${u} = 2${a}+2${b}`, ziel: (a: string) => a, richtig: (u: string, _a: string, b: string) => `(${u}−2${b}):2`, falsch: (u: string, _a: string, b: string) => [`${u}−2${b}:2`, `${u}:2−2${b}`, `(${u}−${b}):2`] },
    { f: (y: string, x: string, q: string) => `${y} = 3${x}+${q}`, ziel: (x: string) => x, richtig: (y: string, _x: string, q: string) => `(${y}−${q}):3`, falsch: (y: string, _x: string, q: string) => [`${y}−${q}:3`, `${y}:3−${q}`, `(${y}+${q}):3`] },
    { f: (A: string, g: string, h: string) => `${A} = ${g}${h}:2`, ziel: (_g: string, h: string) => h, richtig: (A: string, g: string) => `2${A}:${g}`, falsch: (A: string, g: string) => [`${A}:${g}:2`, `${A}:2${g}`, `2${g}:${A}`] },
  ]
  const SETS: [string, string, string][] = [['u', 'a', 'b'], ['u', 'x', 'y'], ['s', 'm', 'n'], ['K', 'p', 'q'], ['P', 'c', 'd'], ['W', 'r', 't']]
  let n2 = 0
  waehle5(l2, 18).forEach(({ fall, L }) => {
    if (n2 >= 14) return
    const [R, a, b] = SETS[L]
    const F = F2[fall]
    const ziel = fall === 2 ? b : a
    const richt = F.richtig(R, a, b)
    const o = auswahl({
      id: `umstellen-pruefen-2-${n2}-${fall}-${L}`, vorlage: 'umstellen-pruefen', s: 2, themaId, stufe, frage: `Es gilt ${F.f(R, a, b)}. Welche Umstellung nach ${ziel} ist richtig?`, richtig: richt, dreh: n2 + L, hinweise: H_PRUEFEN, v: v++,
      antworten: wahl([[richt, 'Die Probe mit Zahlen geht auf.'], ...F.falsch(R, a, b).map((t): [string, string] => [t, 'Die Probe mit Zahlen geht nicht auf. Achte auf die Reihenfolge der Rechenschritte.'])]),
    })
    if (o) { e.push(o); n2++ }
  })
  const l3: { s: number; t: number; wo: 0 | 1 }[] = []
  for (const s of [12, 15, 18, 20, 24, 30]) for (const t of [2, 3, 4, 5, 6]) if (s % t === 0) l3.push({ s, t, wo: 0 })
  for (const s of [8, 10, 12, 16]) for (const t of [2, 4]) if (s % t === 0) l3.push({ s, t, wo: 1 })
  waehle5(l3, 14).forEach(({ s, t, wo }, i) => {
    if (wo === 0) {
      e.push(zahl({
        id: `umstellen-pruefen-3-${i}-0-${s}-${t}`, vorlage: 'umstellen-pruefen', schw: 3, themaId, stufe, frage: `${NAMEN[i % 4]} stellt s = vt nach v um und bekommt v = s−t. Für s = ${s} und t = ${t} ergibt das ${s - t}. Wie viel ergibt die richtige Umstellung?`, etikett: 'v =', wert: s / t,
        fehler: [{ wert: s - t, text: `Das hat ${NAMEN[i % 4]} gerechnet. Das Gegenteil von Malnehmen ist Teilen.` }, { wert: s * t, text: 'Es muss geteilt werden, nicht malgenommen.' }, { wert: t / s, text: 'Die Reihenfolge stimmt nicht. Das Ganze kommt zuerst.' }],
        weg: `Richtig ist v = s:t. ${s} : ${t} = ${s / t}.`, hinweise: H_PRUEFEN, erklaerung: erkl(v++),
      }, 3))
    } else {
      e.push(zahl({
        id: `umstellen-pruefen-3-${i}-1-${s}-${t}`, vorlage: 'umstellen-pruefen', schw: 3, themaId, stufe, frage: `${NAMEN[i % 4]} stellt y = x+${t} nach x um und bekommt x = y+${t}. Für y = ${s} ergibt das ${s + t}. Wie viel ergibt die richtige Umstellung?`, etikett: 'x =', wert: s - t,
        fehler: [{ wert: s + t, text: `Das hat ${NAMEN[i % 4]} gerechnet. Das Gegenteil von Plus ist Minus.` }, { wert: s * t, text: 'Hier wird nicht malgenommen.' }, { wert: t - s > 0 ? t - s : s + 2 * t, text: 'Die Reihenfolge stimmt nicht. Das Ganze kommt zuerst.' }],
        weg: `Richtig ist x = y−${t}. ${s} − ${t} = ${s - t}.`, hinweise: H_PRUEFEN, erklaerung: erkl(v++),
      }, 3))
    }
  })
  return nichtNull(e)
}
