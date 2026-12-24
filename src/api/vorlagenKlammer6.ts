/* Level 6, Lernziel 6.2: Klammer mal Klammer mit zwei verschiedenen Zahlen, zum Beispiel (n+2)(n+3).
   Drei Vorlagen, jede mit leicht, mittel und schwer (je 14 Aufgaben). Bild: nur leicht. Schwer wird immer eingetippt. */
import { poly } from './binom'
import { felderSvg, flaechenTerm, langeSumme, malText, seite, stueck } from './felder'
import { L5, waehle5 } from './klammer'
import { beiDiesemFehler, dochFalsch } from './rueckTerm'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'

const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
const JE = 14
const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
const erkl: Aufgabe['erklaerung'] = textErklaerung('Vier Felder', [{ titel: 'Vier Felder', text: 'Ein Rechteck ist n+3 lang und n+2 breit. Es besteht aus n², 3n, 2n und 6. Zusammen sind das n²+5n+6.' }], 'Jeder Teil der ersten Klammer trifft jeden Teil der zweiten.')
const FELDER = 'In wie viele Felder ist das Rechteck geteilt?', JEDER = 'Jeder Teil der ersten Klammer trifft jeden Teil der zweiten.'

/** Alle Paare (p, q) mit zwei verschiedenen Zahlen, gut gemischt und gleichmässig auf die Buchstaben verteilt */
function paare(von: number, bis: number, n: number, start: number): { p: number; q: number; L: string }[] {
  const l: { p: number; q: number }[] = []
  /* 2 und 2 usw. gehören zu den binomischen Formeln. Summe und Produkt müssen verschieden sein, sonst wäre ein Fehler richtig */
  for (let p = von; p <= bis; p++) for (let q = von; q <= bis; q++) if (p !== q && p + q !== p * q) l.push({ p, q })
  const m = l.map((x, i) => ({ x, k: (i * 37 + start * 11) % 101 })).sort((a, b) => a.k - b.k).map((e) => e.x)
  return waehle5(m, n).map((x, i) => ({ ...x, L: L5(i + start) }))
}
interface Kopf { id: string; vorlage: string; s: Schwierigkeit; themaId: string; stufe: Stufe; frage: string; bild?: Aufgabe['bild']; hinweise: string[] }
const kopf = (k: Kopf) => ({ id: k.id, vorlage: k.vorlage, schwierigkeit: k.s, themaId: k.themaId, stufe: k.stufe, frage: k.frage, bild: k.bild ?? null, mischen: false as const, hinweise: k.hinweise, erklaerung: erkl })
/** Auswahl: Die erste Antwort ist richtig */
function auswahl(k: Kopf, antworten: [string, string][], i: number): Aufgabe {
  const l = dreh(antworten.map(([text, feedback]) => ({ text, feedback })), i % 4)
  return { ...kopf(k), antworten: l, richtig: l.findIndex((x) => x.text === antworten[0][0]) }
}
/** Einen Term eintippen */
function term(k: Kopf, richtig: string, fehler: [string, string][], weg: string, tipp: string): Aufgabe {
  return {
    ...kopf(k), antworten: [{ text: richtig, feedback: weg }], richtig: 0,
    zahl: { wert: 0, gesamt: -1, nenner: -1, restZahl: -1, stellen: 10, etikett: 'Term:', weg, rueck: { gesamt: '', nenner: '', rest: '', sonst: '' }, fehler: [], term: { richtig, fehler: fehler.map(([t, text]) => ({ term: t, text })), tipp } },
  }
}

/* ═══════ Vorlage 1: «Vier Felder» ═══════ */
export function klammernFelderAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const vorlage = 'klammern-felder', alle = { vorlage, themaId, stufe }
  const leicht = paare(2, 7, JE, 0).map(({ p, q, L }, i) => {
    const feld = 1 + (i % 3), [l, b] = [feld === 2 ? L : String(p), feld === 1 ? L : String(q)]
    const k: Kopf = { ...alle, id: `${vorlage}-1-${i}-${L}-${p}-${q}`, s: 1, frage: `Das Rechteck ist ${L}+${p} lang und ${L}+${q} breit. Wie gross ist das Feld mit dem Fragezeichen?`, bild: felderSvg(L, p, q, feld), hinweise: ['Wie lang und wie breit ist dieses Feld? Schau an den Rand.', 'Die Fläche ist Länge ⋅ Breite.', `Das Feld ist ${l} lang und ${b} breit.`] }
    if (feld === 3) return auswahl(k, [[String(p * q), `Das Feld ist ${p} lang und ${q} breit.`], [String(p + q), 'Das ist die Länge und die Breite zusammengezählt. Gesucht ist die Fläche.'], [`${p}${L}`, `Dieses Feld ist nicht ${L} breit. Schau an den Rand.`], [`${p * q}${L}`, `An diesem Feld steht kein ${L}.`]], i)
    const z = feld === 1 ? p : q, andere = feld === 1 ? q : p
    return auswahl(k, [[`${z}${L}`, `Das Feld ist ${l} lang und ${b} breit.`], [`${L}+${z}`, 'Das ist die Länge und die Breite zusammengezählt. Gesucht ist die Fläche.'], [`${andere}${L}`, 'Das ist ein anderes Feld. Schau an den Rand.'], [`${z}${L}²`, `Nur eine Seite von diesem Feld ist ${L}.`]], i)
  })
  const mittel = paare(2, 9, JE, 5).map(({ p, q, L }, i) => auswahl(
    { ...alle, id: `${vorlage}-2-${i}-${L}-${p}-${q}`, s: 2, frage: `Ein Rechteck ist ${L}+${p} lang und ${L}+${q} breit. Zwei Linien teilen es in vier Felder. Welche Flächen haben sie?`, hinweise: ['Zeichne das Rechteck und teile die Länge und die Breite in je zwei Stücke.', JEDER, `Das grosse Feld ist ${L} lang und ${L} breit.`] },
    [[`${L}², ${p}${L}, ${q}${L} und ${p * q}`, 'Jeder Teil der Länge trifft jeden Teil der Breite.'], [`${L}², ${p}${L}, ${q}${L} und ${p + q}`, 'Beim kleinsten Feld wurde zusammengezählt. Eine Fläche ist Länge ⋅ Breite.'], [`${L}², ${p}, ${q} und ${p * q}`, `Zwei Felder haben eine Seite, die ${L} lang ist.`], [`2${L}, ${p}${L}, ${q}${L} und ${p * q}`, `Das grosse Feld ist ${L} lang und ${L} breit. Das ist nicht 2${L}.`]], i))
  const schwer = paare(3, 12, JE, 9).map(({ p, q, L }, i) => term(
    { ...alle, id: `${vorlage}-3-${i}-${L}-${p}-${q}`, s: 3, frage: `Ein Rechteck ist ${L}+${p} lang und ${L}+${q} breit. Zwei Linien teilen es in vier Felder. Zwei davon sind ${L}² und ${p * q} gross. Wie gross sind die anderen zwei zusammen?`, hinweise: ['Welche zwei Felder fehlen noch? Zeichne das Rechteck.', `Jedes der beiden Felder hat eine Seite, die ${L} lang ist.`, `Das eine Feld ist ${p} lang und ${L} breit.`] },
    `${p + q}${L}`, [[`${p}${L}`, 'Das ist nur eines der beiden Felder.'], [`${q}${L}`, 'Das ist nur eines der beiden Felder.'], [`${p * q}${L}`, `Die beiden Felder zählst du zusammen. Du multiplizierst sie nicht.`], [`${p + q}${L}²`, `Jedes Feld hat nur eine Seite, die ${L} lang ist.`], [String(p + q), `Beide Felder haben eine Seite, die ${L} lang ist.`]],
    `Die beiden Felder sind ${p}${L} und ${q}${L} gross: ${p}${L} + ${q}${L} = ${p + q}${L}.`, `Ein Feld ist ${p} lang und ${L} breit. Wie gross ist das andere?`))
  return [...leicht, ...mittel, ...schwer]
}

/* ═══════ Vorlage 2: «Ausmultiplizieren» ═══════ */
export function klammernAusmultAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const vorlage = 'klammern-ausmult', alle = { vorlage, themaId, stufe }
  const drei = (L: string) => [FELDER, JEDER, `Beginne mit dem grossen Feld. Es ist ${L} lang und ${L} breit.`]
  const leicht = paare(2, 6, JE, 3).map(({ p, q, L }, i) => auswahl(
    { ...alle, id: `${vorlage}-1-${i}-${L}-${p}-${q}`, s: 1, frage: `Das Rechteck ist ${L}+${p} lang und ${L}+${q} breit. Was ist ${malText(L, p, q)} ausmultipliziert?`, bild: felderSvg(L, p, q), hinweise: drei(L) },
    [[flaechenTerm(L, p, q), 'Alle vier Felder sind dabei.'], [poly(L, 0, p * q), 'Das sind erst zwei Felder. Wie viele Felder hat das Rechteck?'], [poly(L, p + q, p + q), `Das kleinste Feld ist ${p} lang und ${q} breit. Wie gross ist seine Fläche?`], [poly(L, p * q, p + q), 'Die beiden Zahlen sind vertauscht.']], i))
  const mittel = paare(2, 9, JE, 7).map(({ p, q, L }, i) => term(
    { ...alle, id: `${vorlage}-2-${i}-${L}-${p}-${q}`, s: 2, frage: `Multipliziere aus: ${malText(L, p, q)}`, hinweise: ['Stell dir das Rechteck vor. In wie viele Felder ist es geteilt?', JEDER, `Das grosse Feld ist ${L} lang und ${L} breit.`] },
    flaechenTerm(L, p, q), [[poly(L, 0, p * q), 'Das sind erst zwei Felder. Es fehlen noch zwei.'], [poly(L, p + q, p + q), `Das kleinste Feld ist ${p} lang und ${q} breit. Wie gross ist seine Fläche?`], [poly(L, p * q, p + q), 'Die beiden Zahlen sind vertauscht.'], [poly(L, p, p * q), `Ein Feld mit ${L} fehlt noch.`], [poly(L, q, p * q), `Ein Feld mit ${L} fehlt noch.`]],
    `${malText(L, p, q)} = ${langeSumme(L, p, q)} = ${flaechenTerm(L, p, q)}.`, `Zwei Felder haben eine Seite, die ${L} lang ist. Zähle sie zusammen.`))
  const schwer = paare(2, 9, JE, 8).map(({ p: a, q: b, L }, i) => {
    /* Einmal steht das Minus in der zweiten Klammer, einmal in der ersten */
    const [p, q] = i % 3 === 2 ? [-a, b] : [a, -b]
    return term(
      { ...alle, id: `${vorlage}-3-${i}-${L}-${a}-${b}`, s: 3, frage: `Multipliziere aus: ${malText(L, p, q)}`, hinweise: ['Wie viele Produkte entstehen? Achte auf das Zeichen vor jedem Teil.', JEDER, `Ein Teil mit + und ein Teil mit − ergeben zusammen ein Produkt mit −.`] },
      flaechenTerm(L, p, q), [[poly(L, p + q, a * b), 'Achte auf das Zeichen vor der letzten Zahl.'], [poly(L, a + b, -a * b), `Ein Teil mit ${L} wird abgezogen.`], [poly(L, a + b, a * b), 'Achte auf das − in der Klammer.'], [poly(L, -(p + q), -a * b), `Achte auf das Zeichen vor dem Teil mit ${L}.`], [poly(L, 0, -a * b), `Die beiden Teile mit ${L} fehlen noch.`], [poly(L, p + q, p + q), 'Die letzte Zahl entsteht aus zwei Zahlen, die du multiplizierst.']],
      `${malText(L, p, q)} = ${langeSumme(L, p, q)} = ${flaechenTerm(L, p, q)}.`, `Zwei Teile haben ein ${L}: ${stueck(p, L)} und ${stueck(q, L)}. Fasse sie zusammen.`)
  })
  return [...leicht, ...mittel, ...schwer]
}

/* ═══════ Vorlage 3: «Stimmt das?» und «Welche Zahl fehlt?» ═══════ */
export function klammernPruefenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const vorlage = 'klammern-pruefen', alle = { vorlage, themaId, stufe }
  const JA = 'Ja, das stimmt.', LETZTE = 'Nein, nur die letzte Zahl ist falsch.', TAUSCH = 'Nein, die beiden Zahlen sind vertauscht.'
  const pruefen = (s: 1 | 2, von: number, bis: number, start: number) => paare(von, bis, JE, start).map(({ p, q, L }, i) => {
    const art = i % 4
    /* Was bei jeder Antwort dastehen müsste */
    const faelle: [string, string][] = [[JA, flaechenTerm(L, p, q)], s === 1 ? ['Nein, zwei Felder fehlen.', poly(L, 0, p * q)] : ['Nein, ein Feld fehlt.', poly(L, i % 8 < 4 ? p : q, p * q)], [LETZTE, poly(L, p + q, p + q)], [TAUSCH, poly(L, p * q, p + q)]]
    const da = faelle[art][1]
    const l = faelle.map(([text, t], k) => ({ text, feedback: k === art ? (art === 0 ? 'Alle vier Felder sind dabei.' : `Richtig ist ${faelle[0][1]}.`) : k === 0 ? dochFalsch(faelle[0][1], da) : beiDiesemFehler(t, da) }))
    return { ...kopf({ ...alle, id: `${vorlage}-${s}-${i}-${L}-${p}-${q}`, s, frage: `${NAMEN[i % 4]} sagt: «${malText(L, p, q)} = ${da}». Stimmt das?`, hinweise: ['Stell dir ein Rechteck mit diesen Seiten vor. Aus wie vielen Feldern besteht es?', JEDER, `Zwei Felder sind ${p}${L} und ${q}${L} gross.`] }), antworten: dreh(l, i % 4), richtig: dreh(l, i % 4).findIndex((x) => x.text === faelle[art][0]) }
  })
  const schwer = paare(2, 9, JE, 6).map(({ p, q, L }, i) => {
    const vorne = i % 2 === 1, text = vorne ? `(${L}+__)(${seite(L, p)})` : `(${seite(L, p)})(${L}+__)`
    const a = schwerZahl({
      ...alle, id: `${vorlage}-3-${i}-${L}-${p}-${q}`, schw: 3, frage: `Welche Zahl fehlt? ${text} = ${flaechenTerm(L, p, q)}`, etikett: 'Zahl:', wert: q,
      fehler: [{ wert: p + q, text: `So viele ${L} sind es zusammen. ${p}${L} davon kommen schon von der ${p}.` }, { wert: p * q, text: `Das ist die Fläche vom kleinsten Feld. Eine Seite davon ist ${p}.` }, { wert: p * q - p, text: `Die letzte Zahl entsteht aus zwei Zahlen, die du multiplizierst.` }, { wert: p, text: 'Diese Zahl steht schon in der anderen Klammer.' }],
      weg: `${p} + ${q} = ${p + q} und ${p} ⋅ ${q} = ${p * q}.`, hinweise: ['Aus welchen zwei Zahlen entsteht die letzte Zahl?', 'Die beiden Zahlen multipliziert ergeben die letzte Zahl. Zusammengezählt ergeben sie die Zahl vor dem Buchstaben.', `Überlege: ${p} ⋅ __ = ${p * q}.`], erklaerung: erkl!,
    })
    return a
  })
  return [...pruefen(1, 2, 6, 1), ...pruefen(2, 3, 9, 4), ...schwer]
}
