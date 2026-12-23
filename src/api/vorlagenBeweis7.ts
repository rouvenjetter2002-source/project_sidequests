/* Level 7: Lernziel 7.1 «Mit einem Term zeigen, dass eine Aussage immer stimmt».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Bild: nur leicht bei «Zahlenrätsel als Term». Nur ein Buchstabe. */
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { L5, kettenTerm, kettenText, ketteBild, laufe, lin5, waehle5, type Bild, type Op } from './beweis'

const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Immer wahr', [{ titel: 'Mit n begründen', text: 'Ein paar Beispiele beweisen nichts. Schreibe die Rechnung mit n und vereinfache. Dann siehst du, was für jede Zahl gilt.' }], 'Mit n rechnen zeigt es für alle Zahlen.'),
  beweisMitmach: { v },
})
const H_UEBERSETZEN = ['Gehe die Schritte der Reihe nach durch. Was passiert zuerst mit der Zahl?', 'Schreibe jeden Schritt mit n auf. Bei «mal» gilt die Zahl für die ganze Klammer.', 'Schreibe zuerst den ersten Schritt als Term auf.']
const H_ERGEBNIS = ['Probiere mit einer Zahl, was herauskommt. Probiere dann noch eine.', 'Schreibe die Kette mit n und vereinfache den Term.', 'Rechne zuerst den ersten Schritt mit n.']
const H_TEILBAR = ['Wie heissen die nächsten Zahlen nach n?', 'Zähle zuerst die n, dann die Zahlen ohne n zusammen.', 'Schreibe zuerst alle Zahlen untereinander auf.']
const H_PRUEFEN = ['Reichen ein paar Beispiele aus, um alle Zahlen zu prüfen?', 'Schreibe die Aussage mit n als Term und vereinfache ihn.', 'Rechne zuerst den Term mit einer Zahl aus.']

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
function zahl(p: Parameters<typeof schwerZahl>[0], stellen = 3): Aufgabe {
  const z = schwerZahl(p)
  return { ...z, zahl: { ...z.zahl!, stellen } }
}
const wahl = (z: [string, string][]): Wahl[] => z.map(([text, feedback]) => ({ text, feedback }))
const nichtNull = (l: (Aufgabe | null)[]): Aufgabe[] => l.filter((x): x is Aufgabe => x !== null)
const term = (ops: Op[], L: string) => { const { a, b } = kettenTerm(ops); return lin5(a, b, L) }
const op = (t: Op['t'], k: number): Op => ({ t, k })
const ganzOhneK = 'Schreibe den Term so kurz wie möglich.'

/* ═══════ Vorlage 1: «Zahlenrätsel als Term» ═══════ */
export function beweisUebersetzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  const l1: { k: number; c: number; L: string }[] = []
  for (const k of [2, 3, 4, 5]) for (const c of [2, 3, 4, 5, 6, 8, 9]) for (const L of ['n', 'a', 'x']) l1.push({ k, c, L })
  waehle5(l1, 14).forEach(({ k, c, L }, i) => {
    const ops = [op('mal', k), op('plus', c)]
    const r = term(ops, L)
    const x = auswahl({
      id: `beweis-uebersetzen-1-${i}-${L}-${k}-${c}`, vorlage: 'beweis-uebersetzen', s: 1, themaId, stufe, frage: `Denke dir eine Zahl ${L}. ${kettenText(ops)} Welcher Term gehört dazu?`, bild: ketteBild(L, ops), richtig: r, dreh: i, hinweise: H_UEBERSETZEN, v: v++,
      antworten: wahl([[r, 'Zuerst mal, dann plus.'], [`${k}(${L}+${c})`, 'Hier wird zuerst addiert. In der Aufgabe wird zuerst mit ' + k + ' multipliziert.'], [lin5(1, k + c, L), 'Die Zahl ' + k + ' gehört zu ' + L + ', sie wird nicht addiert.'], [lin5(k + c, 0, L), 'Es wird nur mit ' + k + ' multipliziert, ' + c + ' wird addiert.']]),
    })
    if (x) e.push(x)
  })
  const l2: { p: number; m: number; s: number; L: string }[] = []
  for (const p of [1, 2, 3, 4, 5]) for (const m of [2, 3, 4, 5]) for (const s of [2, 3, 4, 6, 8]) for (const L of ['n', 'a', 'x']) l2.push({ p, m, s, L })
  waehle5(l2, 14).forEach(({ p, m, s, L }, i) => {
    const ops = [op('plus', p), op('mal', m), op('minus', s)]
    const { a, b } = kettenTerm(ops)
    e.push(termAufgabe({
      id: `beweis-uebersetzen-2-${i}-${L}-${p}-${m}-${s}`, vorlage: 'beweis-uebersetzen', s: 2, themaId, stufe, frage: `Denke dir eine Zahl ${L}. ${kettenText(ops)} ${ganzOhneK}`, richtig: lin5(a, b, L),
      fehler: [{ term: lin5(m, p - s, L), text: `Die Zahl ${p} wird auch mit ${m} multipliziert.` }, { term: lin5(m, m * p + s, L), text: `${s} wird abgezogen, nicht addiert.` }, { term: lin5(1, m * p - s, L), text: `Die Zahl ${L} wird auch mit ${m} multipliziert.` }],
      weg: `(${L}+${p}) mal ${m} = ${lin5(m, m * p, L)}. Minus ${s}: ${lin5(a, b, L)}.`, tipp: `Zuerst addierst du ${p} zu ${L}, das gibt ${L}+${p}. Dann rechnest du mal ${m}: Multipliziere beide Teile.`, hinweise: H_UEBERSETZEN, v: v++,
    }))
  })
  const l3: { a: number; t: number; c: number; L: string }[] = []
  for (const a of [2, 3, 4, 5]) for (const t of [1, 2, 3, 4, 5, 6]) for (const c of [1, 2, 3, 4, 5, 6, 7]) for (const L of ['n', 'a', 'x']) if (t > c) l3.push({ a, t, c, L })
  waehle5(l3, 14).forEach(({ a, t, c, L }, i) => {
    const ops = [op('mal', a), op('plus', a * t), op('durch', a), op('minus', c)]
    const r = lin5(1, t - c, L)
    e.push(termAufgabe({
      id: `beweis-uebersetzen-3-${i}-${L}-${a}-${t}-${c}`, vorlage: 'beweis-uebersetzen', s: 3, themaId, stufe, frage: `Denke dir eine Zahl ${L}. ${kettenText(ops)} ${ganzOhneK}`, richtig: r,
      fehler: [{ term: lin5(1, a * t - c, L), text: `Beim Teilen durch ${a} wird auch ${a * t} geteilt.` }, { term: lin5(a, t - c, L), text: `Der Teil mit dem Buchstaben wird auch durch ${a} geteilt.` }, { term: lin5(1, t + c, L), text: `${c} wird abgezogen, nicht addiert.` }],
      weg: `${lin5(a, a * t, L)} geteilt durch ${a} ergibt ${lin5(1, t, L)}. Minus ${c}: ${r}.`, tipp: `Nach dem Rechnen mal ${a} und plus ${a * t} hast du ${lin5(a, a * t, L)}. Teile jeden Teil durch ${a}.`, hinweise: H_UEBERSETZEN, v: v++,
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 2: «Was kommt immer heraus?» ═══════ */
const IDENT = (p: number, m: number): Op[] => [op('plus', p), op('mal', m), op('minus', m * p), op('durch', m)]
export function beweisErgebnisAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  const l1: { p: number; m: number; L: string }[] = []
  for (const p of [2, 3, 4, 5, 6, 7, 8, 9]) for (const m of [2, 3, 4]) for (const L of ['n', 'a', 'x']) l1.push({ p, m, L })
  waehle5(l1, 14).forEach(({ p, m, L }, i) => {
    const x = auswahl({
      id: `beweis-ergebnis-1-${i}-${L}-${p}-${m}`, vorlage: 'beweis-ergebnis', s: 1, themaId, stufe, frage: `Denke dir eine Zahl ${L}. ${kettenText(IDENT(p, m))} Was kommt heraus?`, richtig: L, dreh: i, hinweise: H_ERGEBNIS, v: v++,
      antworten: wahl([[L, 'Alle Schritte zusammen heben sich auf.'], [lin5(m, 0, L), `Das Malnehmen mit ${m} wird am Ende wieder geteilt.`], [lin5(1, p, L), `Das Plus ${p} wird später wieder abgezogen.`], [String(p), `Der Buchstabe ${L} bleibt am Ende stehen.`]]),
    })
    if (x) e.push(x)
  })
  const l2: { p: number; m: number; s: number; art: 'ident' | 'plusMinus' }[] = []
  for (const p of [2, 3, 4, 5, 6, 7]) for (const m of [2, 3, 4]) for (const s of [3, 5, 8, 10]) for (const art of ['ident', 'plusMinus'] as const) l2.push({ p, m, s, art })
  waehle5(l2, 14).forEach(({ p, m, s, art }, i) => {
    if (art === 'ident') {
      const ops = IDENT(p, m)
      e.push(zahl({
        id: `beweis-ergebnis-2-${i}-ident-${p}-${m}-${s}`, vorlage: 'beweis-ergebnis', schw: 2, themaId, stufe, frage: `Denke dir eine Zahl. ${kettenText(ops)} Du startest mit ${s}. Was kommt heraus?`, etikett: 'Ergebnis:', wert: laufe(ops, s),
        fehler: [{ wert: s + p, text: `Das Plus ${p} wird später wieder abgezogen.` }, { wert: s * m, text: `Das Malnehmen mit ${m} wird am Ende wieder geteilt.` }, { wert: (s + p) * m, text: 'Rechne alle Schritte der Reihe nach.' }],
        weg: `${s} + ${p} = ${s + p}. ${s + p} ⋅ ${m} = ${(s + p) * m}. ${(s + p) * m} − ${m * p} = ${s * m}. ${s * m} : ${m} = ${s}.`, hinweise: H_ERGEBNIS, erklaerung: erkl(v++),
      }))
    } else {
      e.push(zahl({
        id: `beweis-ergebnis-2-${i}-plusminus-${p}-${m}-${s}`, vorlage: 'beweis-ergebnis', schw: 2, themaId, stufe, frage: `Denke dir eine Zahl. Addiere ${p}, ziehe dann die gedachte Zahl wieder ab und rechne mal ${m}. Du startest mit ${s}. Was kommt heraus?`, etikett: 'Ergebnis:', wert: p * m,
        fehler: [{ wert: s + p, text: 'Danach wird noch die gedachte Zahl abgezogen.' }, { wert: p, text: `Zuletzt wird noch mit ${m} multipliziert.` }, { wert: s * m, text: 'Rechne alle Schritte der Reihe nach.' }],
        weg: `${s} + ${p} = ${s + p}. ${s + p} − ${s} = ${p}. ${p} ⋅ ${m} = ${p * m}.`, hinweise: H_ERGEBNIS, erklaerung: erkl(v++),
      }))
    }
  })
  type Art = 'ident' | 'vielfach' | 'konstant'
  const l3: { p: number; m: number; art: Art }[] = []
  for (const p of [2, 3, 4, 5, 6]) for (const m of [2, 3, 4]) for (const art of ['ident', 'vielfach', 'konstant'] as const) l3.push({ p, m, art })
  waehle5(l3, 14).forEach(({ p, m, art }, i) => {
    const frage = art === 'ident' ? `Denke dir eine Zahl. ${kettenText(IDENT(p, m))}` : art === 'vielfach' ? `Denke dir eine Zahl. ${kettenText(IDENT(p, m).slice(0, 3))}` : `Denke dir eine Zahl. Addiere ${p}, ziehe dann die gedachte Zahl wieder ab und rechne mal ${m}.`
    const T: Record<Art, string> = { ident: 'Das Ergebnis ist immer die Startzahl.', vielfach: `Das Ergebnis ist das ${m}-fache der Startzahl.`, konstant: `Das Ergebnis ist immer ${p * m}.` }
    const text = (a: Art) => (a === 'ident' ? T.ident : a === 'vielfach' ? T.vielfach : T.konstant)
    const wert = (a: Art, s: number) => (a === 'ident' ? s : a === 'vielfach' ? m * s : p * m)
    const falsch = (a: Art): [string, string] => { const s = [3, 5, 7].find((z) => wert(a, z) !== wert(art, z))!; return [text(a), `Probe mit ${s}: Es kommt ${wert(art, s)} heraus. Nach diesem Satz wäre es ${wert(a, s)}.`] }
    const andere = (['ident', 'vielfach', 'konstant'] as const).filter((a) => a !== art)
    const x = auswahl({
      id: `beweis-ergebnis-3-${i}-${art}-${p}-${m}`, vorlage: 'beweis-ergebnis', s: 3, themaId, stufe, frage: `${frage} Welcher Satz stimmt für jede Startzahl?`, richtig: text(art), dreh: i, hinweise: H_ERGEBNIS, v: v++,
      antworten: wahl([[text(art), 'Mit n gerechnet kommt das für jede Startzahl heraus.'], ...andere.map(falsch), ['Das Ergebnis hängt davon ab, ob die Startzahl gerade ist.', 'Das Ergebnis hängt nicht von gerade oder ungerade ab.']]),
    })
    if (x) e.push(x)
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 3: «Teilbarkeit begründen» ═══════ */
const summeK = (k: number, d = 1) => (d * k * (k - 1)) / 2
const WORT: Record<number, string> = { 2: 'zwei', 3: 'drei', 4: 'vier', 5: 'fünf', 6: 'sechs', 7: 'sieben', 9: 'neun', 11: 'elf' }
/** Die Zahl heisst hier immer n, wie in der Lektion. Verschieden sind Anzahl, Abstand und Anfang (n, n+1 oder n+2) */
export function beweisTeilbarAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const L = 'n'
  const e: Aufgabe[] = []
  let v = 200
  const l1: { k: number; ab: number }[] = []
  for (const ab of [0, 1, 2]) for (const k of [2, 3, 4, 5]) l1.push({ k, ab })
  l1.forEach(({ k, ab }, i) => {
    const T = summeK(k) + k * ab
    const r = lin5(k, T, L)
    const x = auswahl({
      id: `beweis-teilbar-1-${i}-${L}-${k}-${ab}`, vorlage: 'beweis-teilbar', s: 1, themaId, stufe, frage: `${WORT[k].replace(/^./, (c) => c.toUpperCase())} aufeinanderfolgende Zahlen beginnen mit ${lin5(1, ab, L)}. Welcher Term ist ihre Summe?`, richtig: r, dreh: i, hinweise: H_TEILBAR, v: v++,
      antworten: wahl([[r, 'Die Zahlen werden grösser, das gibt zusammen eine Zahl dazu.'], [lin5(k, 0, L), `Nur ${L} gezählt, die nächsten Zahlen sind grösser.`], [lin5(1, T, L), `Der Buchstabe ${L} kommt in jeder Zahl vor.`], [lin5(k, T + 1, L), 'Die Zahl hinter dem Plus stimmt nicht. Zähle die Zahlen einzeln zusammen.']]),
    })
    if (x) e.push(x)
  })
  const l2: { k: number; d: number; ab: number }[] = []
  for (const k of [2, 3, 4, 5]) for (const d of [1, 2]) for (const ab of [0, 1, 2]) l2.push({ k, d, ab })
  waehle5(l2, 14).forEach(({ k, d, ab }, i) => {
    const T = summeK(k, d) + k * ab
    const zahlenText = Array.from({ length: k }, (_, j) => lin5(1, ab + j * d, L)).join(', ')
    const r = lin5(k, T, L)
    e.push(termAufgabe({
      id: `beweis-teilbar-2-${i}-${L}-${k}-${d}-${ab}`, vorlage: 'beweis-teilbar', s: 2, themaId, stufe, frage: `Du zählst die Zahlen ${zahlenText} zusammen. ${ganzOhneK}`, richtig: r,
      fehler: [{ term: lin5(k, 0, L), text: `Nur ${L} gezählt. Die anderen Zahlen sind grösser.` }, { term: lin5(1, T, L), text: `Der Buchstabe ${L} kommt in jeder Zahl vor.` }, { term: lin5(k, T + d, L), text: 'Die Zahl hinter dem Plus stimmt nicht. Zähle die Zahlen noch einmal zusammen.' }],
      weg: `${L} kommt ${k}-mal vor: ${lin5(k, 0, L)}. Dazu: ${Array.from({ length: k }, (_, j) => ab + j * d).join(' + ')} = ${T}. Term: ${r}.`, tipp: `Der Buchstabe ${L} kommt ${k}-mal vor. Zähle dann die Zahlen ohne ${L} zusammen.`, hinweise: H_TEILBAR, v: v++,
    }))
  })
  const l3: { k: number; ab: number }[] = []
  for (const k of [3, 5, 7, 9, 11]) for (const ab of [0, 1, 2]) l3.push({ k, ab })
  waehle5(l3, 14).forEach(({ k, ab }, i) => {
    const T = summeK(k) + k * ab, M = (k - 1) / 2 + ab
    const r = `${lin5(k, T, L)} = ${k}(${L}+${M})`
    const x = auswahl({
      id: `beweis-teilbar-3-${i}-${L}-${k}-${ab}`, vorlage: 'beweis-teilbar', s: 3, themaId, stufe, frage: `Du zählst ${WORT[k]} aufeinanderfolgende Zahlen zusammen. Die erste heisst ${lin5(1, ab, L)}. Die Summe ist immer durch ${k} teilbar. Wie zeigst du das für alle Zahlen?`, richtig: r, dreh: i, hinweise: H_TEILBAR, v: v++,
      antworten: wahl([[r, `So steht ${k} als Faktor vor der Klammer.`], [`Für ${L} = 4 ist die Summe ${k * 4 + T}. Das ist durch ${k} teilbar, also stimmt es immer.`, 'Ein Beispiel zeigt nur einen einzelnen Fall, nicht alle Zahlen.'], [`${L}+${M} ist immer durch ${k} teilbar.`, `Das stimmt nicht für jede Zahl. Entscheidend ist die ${k} vor der Klammer.`], [`${lin5(k, T, L)} ist immer grösser als ${L}.`, 'Das sagt nichts über die Teilbarkeit.']]),
    })
    if (x) e.push(x)
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 4: «Stimmt das immer?» ═══════ */
export function beweisPruefenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  const l1: { k: number; c: number; gerade: boolean }[] = []
  for (const k of [2, 3, 4, 5, 6]) for (const c of [0, 1, 2, 3]) for (const gerade of [true, false]) l1.push({ k, c, gerade })
  waehle5(l1, 16).forEach(({ k, c, gerade }, i) => {
    const L = L5(i)
    const wort = gerade ? 'gerade' : 'ungerade'
    const terme = lin5(k, c, L)
    const JA = 'Ja, das stimmt.'
    const texte = [JA, 'Nein, es ist immer ungerade.', 'Nein, es ist immer gerade.', `Nein, es hängt davon ab, was ${L} ist.`]
    let richtig: string
    if (k % 2 === 1) richtig = texte[3]
    else if (c % 2 === 0) richtig = gerade ? JA : texte[2]
    else richtig = gerade ? texte[1] : JA
    const x = auswahl({
      id: `beweis-pruefen-1-${i}-${L}-${k}-${c}-${wort}`, vorlage: 'beweis-pruefen', s: 1, themaId, stufe, frage: `${NAMEN[i % 4]} sagt: ${L} ist eine ganze Zahl. Dann ist ${terme} immer ${wort}. Stimmt das?`, richtig, dreh: i, hinweise: H_PRUEFEN, v: v++,
      antworten: texte.map((t) => ({ text: t, feedback: t === richtig ? 'So ist es.' : `Probe: Bei ${L} = 2 gibt es ${2 * k + c}, bei ${L} = 3 gibt es ${3 * k + c}. Sind beide gerade oder ungerade?` })),
    })
    if (x) e.push(x)
  })
  const l2: { d: number; L: string }[] = []
  for (let d = 1; d <= 9; d++) for (const L of ['n', 'a', 'x']) l2.push({ d, L })
  waehle5(l2, 14).forEach(({ d, L }, i) => {
    const p = d % 2 === 0 ? 'gerade' : 'ungerade'
    const r = `${L}+(${L}+${d}) = 2${L}+${d}. Der Term 2${L} ist gerade und ${d} ist ${p}, also ist die Summe immer ${p}.`
    const x = auswahl({
      id: `beweis-pruefen-2-${i}-${L}-${d}`, vorlage: 'beweis-pruefen', s: 2, themaId, stufe, frage: `${NAMEN[i % 4]} sagt: Die Summe von ${L} und ${L}+${d} ist immer ${p}. Welche Begründung zeigt das für alle Zahlen ${L}?`, richtig: r, dreh: i, hinweise: H_PRUEFEN, v: v++,
      antworten: wahl([[r, 'Mit dem Term gilt es für jede Zahl.'], [`Bei ${L} = 3 ist die Summe ${6 + d}, bei ${L} = 5 ist sie ${10 + d}. Beides ist ${p}.`, 'Zwei Beispiele zeigen nicht, dass es für alle Zahlen gilt.'], [`${L} und ${L}+${d} sind verschiedene Zahlen, deshalb ist die Summe ${p}.`, 'Das ist keine Begründung. Schreibe die Summe als Term.'], [`2${L}+${d} ist grösser als ${L}, deshalb ist die Summe ${p}.`, 'Wie gross der Term ist, sagt nichts über gerade oder ungerade.']]),
    })
    if (x) e.push(x)
  })
  const l3: { k: number; n: number }[] = []
  for (const k of [3, 4, 5, 6]) for (const n of [4, 5, 6, 7, 8, 9, 10, 11, 12]) l3.push({ k, n })
  waehle5(l3, 14).forEach(({ k, n }, i) => {
    const T = summeK(k)
    e.push(zahl({
      id: `beweis-pruefen-3-${i}-${k}-${n}`, vorlage: 'beweis-pruefen', schw: 3, themaId, stufe, frage: `Du addierst ${WORT[k]} aufeinanderfolgende Zahlen. Die erste Zahl ist ${n}. Wie gross ist die Summe?`, etikett: 'Summe:', wert: k * n + T,
      fehler: [{ wert: k * n, text: 'Die weiteren Zahlen sind grösser als ' + n + '. Zähle sie einzeln.' }, { wert: n + T, text: `Die Zahl ${n} kommt nicht nur einmal vor.` }, { wert: k * n + T + k, text: 'Rechne die Zahlen noch einmal einzeln aus.' }],
      weg: `${Array.from({ length: k }, (_, j) => n + j).join(' + ')} = ${k * n + T}.`, hinweise: H_PRUEFEN, erklaerung: erkl(v++),
    }))
  })
  return nichtNull(e)
}
