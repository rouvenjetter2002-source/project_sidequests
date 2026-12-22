/* Level 4: Lernziel 4.1 «Gleichwertige Terme erkennen und widerlegen» und Lernziel 4.2 «Gleichartige Bausteine zusammenfassen».
   Jede Vorlage hat alle drei Schwierigkeiten. Leicht: kleine Zahlen, oft mit Bild. Mittel: ohne Bild, aufgeteilte Terme. Schwer: mit Minus, ohne Bild. */
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { termWert } from './termWert'
import { BASIS, bausteineSvg, gleichPaar, gleichTabelleSvg, koef, lin, nB, partner, stellenPaar, zB, zusammen, type Zusammen } from './gleichwertig'

const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
const wl = (t: string, n: number) => termWert(t, n)
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const JA = 'Ja, die Terme sind immer gleich.'
const KANN_NICHT = { text: 'Das kann man nicht wissen.', feedback: 'Doch: Mit Einsetzen kann man es prüfen.' }

const gwErklaerung = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Sind zwei Terme immer gleich?', [{ titel: 'Einsetzen und vergleichen', text: 'Setze für n verschiedene Zahlen ein. Vergleiche die Ergebnisse. Ein Beispiel mit verschiedenen Ergebnissen widerlegt die Behauptung.' }], 'Ein Gegenbeispiel widerlegt. Einige gleiche Beispiele beweisen nicht.'),
  gleichwertigMitmach: { v },
})
const zfErklaerung = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Gleichartiges zusammenfassen', [{ titel: 'Nur Gleichartiges', text: 'Bausteine mit n zählt man zusammen. Zahlen ohne n zählt man auch zusammen. Beides bleibt getrennt.' }], 'n-Bausteine zusammen, Zahlen zusammen.'),
  zusammenMitmach: { v },
})

/* ═════════ 4.1 ═════════ */

interface Basis { id: string; vorlage: string; s: S; frage: string; hinweise: string[]; v: number; bild?: Aufgabe['bild'] }
function wahlAufgabe(b: Basis, themaId: string, stufe: Stufe, wahl: { text: string; feedback: string }[], richtigText: string, dreh: number): Aufgabe {
  const g = rot(wahl, dreh % wahl.length)
  return {
    id: b.id, vorlage: b.vorlage, schwierigkeit: SCHW[b.s], themaId, stufe, frage: b.frage, bild: b.bild ?? null,
    antworten: g, richtig: g.findIndex((x) => x.text === richtigText), mischen: false, hinweise: b.hinweise, erklaerung: gwErklaerung(b.v),
  }
}
const H_GLEICH = ['Setze für n verschiedene Zahlen ein und vergleiche die Ergebnisse.', 'Ein Beispiel mit verschiedenen Ergebnissen widerlegt die Behauptung. Gleiche Ergebnisse beweisen noch nichts.', 'Rechne zuerst beide Terme für n = 1.']

/** «Stimmt das?» (Auswahl): Sind zwei Terme immer gleich? Leicht mit Tabelle, mittel und schwer ohne Bild. */
export function termeGleichAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 0
  /* leicht: Tabelle n = 1 bis 4 */
  const nahe = (a: number, b: number, k: number): [number, number] => [[a, b + 1], [a + 1, b], [a, b + 2], [a + 2, b]][k % 4] as [number, number]
  for (let i = 0; i < 16; i++) {
    const [a, b] = BASIS[i]
    const gleich = i % 2 === 0
    let l: string, r: string
    if (gleich) [l, r] = gleichPaar(a, b, 1, i)
    else { const [c, d] = nahe(a, b, i >> 1); l = lin(a, b); r = lin(c, d) }
    const NEIN = 'Nein, die Terme sind nicht immer gleich.'
    const wahl = [
      { text: JA, feedback: gleich ? 'In jeder Zeile sind beide Werte gleich.' : 'Schau in die Tabelle: In einer Zeile sind die Werte verschieden.' },
      { text: NEIN, feedback: gleich ? 'Schau in die Tabelle: In jeder Zeile sind beide Werte gleich.' : 'In einer Zeile sind die Werte verschieden.' },
      KANN_NICHT,
      { text: 'Sie sind nur bei n = 1 gleich.', feedback: 'Prüfe jede Zeile der Tabelle einzeln.' },
    ]
    ergebnis.push(wahlAufgabe({
      id: `terme-gleich-1-${i}-${l}-${r}`, vorlage: 'terme-gleich', s: 1, v: v++,
      frage: `${NAMEN[i % 4]} sagt: ${l} und ${r} sind immer gleich. Stimmt das?`,
      hinweise: ['Vergleiche die beiden Spalten der Tabelle Zeile für Zeile.', 'Sind die Werte in jeder Zeile gleich? Dann kann es stimmen. Ist eine Zeile verschieden, stimmt es nicht.', 'Schau zuerst die Zeile n = 1 an.'],
      bild: { svg: gleichTabelleSvg(l, r, [1, 2, 3, 4]), alt: `Tabelle mit den Werten von ${l} und ${r} für n = 1 bis 4` },
    }, themaId, stufe, wahl, gleich ? JA : NEIN, i))
  }
  /* mittel und schwer: ohne Bild, Gegenbeispiel in den Antworten */
  for (const s of [2, 3] as const) {
    const ts = s === 2 ? [1, 2, 3, 4, 5, 3, 2, 4] : [2, 3, 4, 5, 6, 7, 8, 5]
    let gl = 0, un = 0
    for (let j = 0; (gl < 8 || un < 8) && j < 80; j++) {
      const [a, b] = BASIS[(j + (s === 3 ? 7 : 0)) % BASIS.length]
      const gleich = j % 2 === 0
      let l: string, r: string, wahl: { text: string; feedback: string }[], richtig: string
      if (gleich) {
        if (gl >= 8) continue
        gl++;[l, r] = gleichPaar(a, b, s, j)
        const p = 2 + (j % 3), q = p + 3
        richtig = JA
        wahl = [
          { text: JA, feedback: 'Setze mehrere Zahlen ein: Die Ergebnisse sind immer gleich.' },
          { text: `Nein, bei n = ${p} sind sie verschieden.`, feedback: `Bei n = ${p} ergeben beide ${wl(l, p)}. Das widerlegt nichts.` },
          { text: `Nein, bei n = ${q} sind sie verschieden.`, feedback: `Bei n = ${q} ergeben beide ${wl(l, q)}. Das widerlegt nichts.` },
          KANN_NICHT,
        ]
      } else {
        if (un >= 8) continue
        const t = ts[un % ts.length]
        const sp = stellenPaar(a, b, t, s, j)
        if (!sp) continue
        un++;[l, r] = sp
        const m = j % 4 < 2 ? t + 1 : t > 1 ? t - 1 : t + 2
        richtig = `Nein, bei n = ${m} sind sie verschieden.`
        wahl = [
          { text: JA, feedback: 'Setze eine Zahl ein, bei der die Ergebnisse verschieden sind.' },
          { text: `Nein, bei n = ${t} sind sie verschieden.`, feedback: `Bei n = ${t} ergeben beide ${wl(l, t)}. Das widerlegt nichts.` },
          { text: richtig, feedback: `Bei n = ${m} ergibt ${l} ${wl(l, m)} und ${r} ${wl(r, m)}.` },
          KANN_NICHT,
        ]
      }
      ergebnis.push(wahlAufgabe({
        id: `terme-gleich-${s}-${j}-${l}-${r}`, vorlage: 'terme-gleich', s, v: v++,
        frage: `${NAMEN[j % 4]} sagt: ${l} und ${r} sind immer gleich. Stimmt das?`, hinweise: H_GLEICH,
      }, themaId, stufe, wahl, richtig, j))
    }
  }
  return ergebnis
}

/** «Bei welchem n?» und «Welche Behauptung stimmt bei n = … nicht?» (Auswahl) */
export function termeGegenbeispielAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 100
  /* Bei welchem n sind beide Terme gleich? */
  const gleichStelle = (s: S, anzahl: number, ts: number[], tag: string) => {
    let n = 0
    for (let j = 0; n < anzahl && j < 80; j++) {
      const [a, b] = BASIS[(j * 5 + s) % BASIS.length]
      const t = ts[n % ts.length]
      const sp = stellenPaar(a, b, t, s, j)
      if (!sp) continue
      const [l, r] = sp
      const kand = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== t).sort((x, y) => Math.abs(x - t) - Math.abs(y - t) || x - y).slice(0, s === 3 ? 4 : 3)
      const wahl = [t, ...kand].map((x) => (x === t
        ? { text: String(x), feedback: `Bei n = ${x} ergeben beide ${wl(l, x)}. Bei jedem anderen n ist es verschieden.` }
        : { text: String(x), feedback: `Bei n = ${x} ergibt ${l} ${wl(l, x)} und ${r} ${wl(r, x)}. Das ist verschieden.` }))
      ergebnis.push(wahlAufgabe({
        id: `terme-gegenbeispiel-${tag}-${j}-${l}-${r}`, vorlage: 'terme-gegenbeispiel', s, v: v++,
        frage: `${NAMEN[j % 4]} sagt: ${l} und ${r} sind immer gleich. Nur bei einem n stimmt es. Bei welchem?`,
        hinweise: ['Setze verschiedene Zahlen ein und vergleiche die Ergebnisse.', 'Gesucht ist das n, bei dem beide Terme dasselbe ergeben.', 'Rechne zuerst beide Terme für n = 1.'],
      }, themaId, stufe, wahl, String(t), j))
      n++
    }
  }
  gleichStelle(1, 14, [1, 2, 3, 4, 2, 3, 4], 'g')
  gleichStelle(2, 8, [2, 3, 4, 5, 6, 4], 'g')
  gleichStelle(3, 8, [3, 4, 5, 6, 7, 8, 9], 'g')
  /* Vier Behauptungen, bei n = p prüfen: Bei welcher stimmt es nicht? */
  for (const s of [2, 3] as const) {
    for (let i = 0; i < 14; i++) {
      const p = 2 + ((i + s) % 4)
      const bas = (k: number) => BASIS[(i * 3 + k * 5 + s) % BASIS.length]
      const [a1, b1] = bas(0), [a2, b2] = bas(1), [a3, b3] = bas(2), [a4, b4] = bas(3)
      const gleichP = (a: number, b: number, k: number): [string, string] => {
        if (k % 2 === 0) return gleichPaar(a, b, s, i + k)
        const sp = stellenPaar(a, b, p, s, i + k)
        return sp ? [sp[0], sp[1]] : gleichPaar(a, b, s, i + k)
      }
      const falschT = [p + 1, p - 1, p + 2].find((x) => x >= 1 && partner(a4, b4, x))!
      const fp = stellenPaar(a4, b4, falschT, s, i)
      if (!fp) continue
      const paare: [string, string][] = [gleichP(a1, b1, 0), gleichP(a2, b2, 1), gleichP(a3, b3, 2)]
      const falsch: [string, string] = [fp[0], fp[1]]
      const alle = [...paare, falsch]
      const texte = alle.map(([l, r]) => `${l} und ${r}`)
      if (new Set(texte).size < 4) continue
      const wahl = alle.map(([l, r], k) => ({
        text: `${l} und ${r}`,
        feedback: k === 3 ? `Bei n = ${p} ergibt ${l} ${wl(l, p)} und ${r} ${wl(r, p)}.` : `Bei n = ${p} ergeben beide ${wl(l, p)}.`,
      }))
      ergebnis.push(wahlAufgabe({
        id: `terme-gegenbeispiel-w${s}-${i}-${p}-${texte[3]}`, vorlage: 'terme-gegenbeispiel', s, v: v++,
        frage: `${NAMEN[i % 4]} setzt n = ${p} ein. Bei welcher Behauptung stimmt es nicht?`,
        hinweise: ['Setze die Zahl in beide Terme jeder Behauptung ein.', 'Gesucht ist die Behauptung, bei der die beiden Ergebnisse verschieden sind.', `Rechne zuerst ${alle[0][0]} mit n = ${p}.`],
      }, themaId, stufe, wahl, texte[3], i))
    }
  }
  return ergebnis
}

/** «Was darf man sagen?» (Auswahl): Ein Beispiel widerlegt, einige Beispiele beweisen nicht. */
export function termeBehauptungAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 200
  const H = ['Was zeigt ein Beispiel? Was zeigt es nicht?', 'Ein Beispiel kann eine Behauptung widerlegen. Für alle n beweisen kann es sie nicht.', 'Frage dich: Wurde ein Beispiel gefunden, bei dem es nicht stimmt?']
  const mk = (id: string, s: S, frage: string, wahl: { text: string; feedback: string }[], richtig: string, j: number) =>
    ergebnis.push(wahlAufgabe({ id, vorlage: 'terme-behauptung', s, v: v++, frage, hinweise: H }, themaId, stufe, wahl, richtig, j))
  /* leicht */
  const zahlen: [number, number][] = [[1, 2], [2, 3], [1, 4], [3, 5], [2, 6], [4, 5], [1, 6]]
  for (let i = 0; i < 7; i++) {
    const [a, b] = BASIS[i * 3]
    const [l, r] = gleichPaar(a, b, 1, i)
    const [x, y] = zahlen[i]
    const OK = 'Es stimmt für diese Zahlen. Für alle n ist damit noch nichts bewiesen.'
    mk(`terme-behauptung-1-ja-${i}-${l}-${r}`, 1, `${NAMEN[i % 4]} prüft ${l} und ${r} mit n = ${x} und n = ${y}. Beide Male kommt dasselbe heraus. Was darf man jetzt sagen?`, [
      { text: OK, feedback: 'Die Zahlen wurden geprüft und es stimmt.' },
      { text: 'Es stimmt für alle n.', feedback: 'Zwei Beispiele reichen nicht, um alle n zu prüfen.' },
      { text: 'Es stimmt nur für diese Zahlen.', feedback: 'Das weiss man nicht. Es wurden nur diese Zahlen geprüft.' },
      { text: 'Es stimmt nicht.', feedback: 'Es wurde kein Beispiel gefunden, bei dem es nicht stimmt.' },
    ], OK, i)
  }
  for (let i = 0; i < 7; i++) {
    const [a, b] = BASIS[i * 3 + 1]
    const t = [2, 3, 2, 4, 3, 2, 5][i]
    const sp = stellenPaar(a, b, t, 1, i)
    if (!sp) continue
    const [l, r] = sp
    const NEIN = 'Es stimmt nicht immer. Ein Beispiel mit verschiedenen Ergebnissen genügt.'
    mk(`terme-behauptung-1-nein-${i}-${l}-${r}`, 1, `${NAMEN[i % 4]} prüft ${l} und ${r}. Bei n = ${t} sind sie gleich, bei n = ${t + 1} nicht. Was darf man jetzt sagen?`, [
      { text: NEIN, feedback: `Bei n = ${t + 1} sind die Ergebnisse verschieden.` },
      { text: 'Es stimmt meistens.', feedback: 'Es wurde schon ein Beispiel gefunden. Überlege, was das zeigt.' },
      { text: `Es stimmt, weil es bei n = ${t} gleich ist.`, feedback: 'Ein einzelnes Beispiel zeigt nicht, dass es immer stimmt.' },
      { text: 'Man muss noch mehr Zahlen prüfen.', feedback: 'Es wurde schon ein Beispiel gefunden. Überlege, was das zeigt.' },
    ], NEIN, i)
  }
  /* mittel: Ist die Begründung gut? */
  for (let i = 0; i < 14; i++) {
    const [a, b] = BASIS[(i * 2 + 3) % BASIS.length]
    const gleich = i % 2 === 0
    const t = [2, 3, 4, 2, 5, 3, 4][i >> 1]
    let l: string, r: string, p: number
    if (gleich) { [l, r] = gleichPaar(a, b, 2, i); p = t }
    else { const sp = stellenPaar(a, b, t, 2, i); if (!sp) continue; [l, r] = sp; p = t }
    const GUT = 'Nein. Ein Beispiel zeigt nur, dass es für dieses n stimmt.'
    mk(`terme-behauptung-2-${i}-${l}-${r}`, 2, `${NAMEN[i % 4]} sagt: Bei n = ${p} ergeben ${l} und ${r} beide ${wl(l, p)}. Also sind sie immer gleich. Stimmt die Begründung?`, [
      { text: GUT, feedback: 'Prüfe, was ein einzelnes Beispiel zeigt.' },
      { text: 'Ja, ein Beispiel genügt.', feedback: 'Ein Beispiel kann nur etwas widerlegen. Beweisen kann es nichts.' },
      { text: 'Ja, aber nur wenn n klein ist.', feedback: 'Die Grösse von n ändert daran nichts.' },
      { text: 'Nein, man darf nur Zahlen über 10 einsetzen.', feedback: 'Man darf jede Zahl einsetzen.' },
    ], GUT, i)
  }
  /* schwer: Lena rechnet drei Zeilen, was darf sie sagen? */
  for (let i = 0; i < 14; i++) {
    const [a, b] = BASIS[(i * 3 + 5) % BASIS.length]
    const gleich = i % 2 === 0
    let l: string, r: string
    if (gleich) [l, r] = gleichPaar(a, b, 3, i)
    else {
      const t = [1, 2, 3, 2, 3, 1, 2][i >> 1]
      const sp = stellenPaar(a, b, t, 3, i)
      if (!sp) continue
      ;[l, r] = sp
    }
    const zeilen = [1, 2, 3].map((n) => `n = ${n}: ${wl(l, n)} und ${wl(r, n)}`).join('; ')
    const frage = `${NAMEN[i % 4]} prüft ${l} und ${r}. Das Ergebnis: ${zeilen}. Was darf man jetzt sagen?`
    if (gleich) {
      const OK = 'Für diese Zahlen stimmt es. Bewiesen ist es damit nicht.'
      mk(`terme-behauptung-3-ja-${i}-${l}-${r}`, 3, frage, [
        { text: OK, feedback: 'Die drei Zeilen sind gleich.' },
        { text: 'Die Terme sind immer gleich.', feedback: 'Drei Zeilen sind noch kein Beweis für alle n.' },
        { text: 'Die Terme sind nicht gleich.', feedback: 'In den drei Zeilen ist nichts Verschiedenes zu sehen.' },
        { text: 'Die Terme sind nur für diese drei Zahlen gleich.', feedback: 'Das weiss man nicht. Es wurden nur drei Zahlen geprüft.' },
      ], OK, i)
    } else {
      const gl = [1, 2, 3].find((n) => wl(l, n) === wl(r, n))
      const NEIN = 'Die Terme sind nicht immer gleich.'
      mk(`terme-behauptung-3-nein-${i}-${l}-${r}`, 3, frage, [
        { text: NEIN, feedback: 'Suche eine Zeile mit verschiedenen Werten.' },
        { text: `Die Terme sind immer gleich, weil sie bei n = ${gl} gleich sind.`, feedback: 'Ein einzelnes Beispiel zeigt nicht, dass es immer stimmt.' },
        { text: 'Die Terme sind meistens gleich.', feedback: 'Eine Zeile mit verschiedenen Werten reicht, um zu widerlegen.' },
        { text: 'Man muss noch mehr Zahlen prüfen.', feedback: 'Es wurde schon ein Beispiel gefunden. Überlege, was das zeigt.' },
      ], NEIN, i)
    }
  }
  return ergebnis
}

/** «Für welches n?» und «Wie gross ist …?» (Eingabe) */
export function termeGleicheStelleAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 300
  const zeigt = (l: string, r: string, x: number) => `Bei n = ${x} ergibt ${l} ${wl(l, x)} und ${r} ${wl(r, x)}.`
  const stelle = (s: S, anzahl: number, ts: number[], off: number) => {
    let n = 0
    for (let j = 0; n < anzahl && j < 90; j++) {
      const [a, b] = BASIS[(j * 7 + off) % BASIS.length]
      const t = ts[n % ts.length]
      const sp = stellenPaar(a, b, t, s, j)
      if (!sp) continue
      const [l, r] = sp
      ergebnis.push(schwerZahl({
        id: `terme-gleiche-stelle-${s}-${j}-${l}-${r}`, vorlage: 'terme-gleiche-stelle', schw: SCHW[s], themaId, stufe,
        frage: `Für welches n sind ${l} und ${r} gleich?`,
        etikett: 'n:', wert: t,
        fehler: [
          { wert: t - 1, text: `${zeigt(l, r, t - 1)} Das ist verschieden.` },
          { wert: t + 1, text: `${zeigt(l, r, t + 1)} Das ist verschieden.` },
          { wert: wl(l, t), text: 'Das ist der gemeinsame Wert. Gesucht ist das n.' },
        ].filter((f) => f.wert > 0),
        weg: `Bei n = ${t} ergibt ${l} ${wl(l, t)} und ${r} ${wl(r, t)}.`,
        hinweise: ['Probiere kleine Zahlen für n aus.', 'Rechne beide Terme für kleine Zahlen und vergleiche.', 'Rechne zuerst n = 1 für beide Terme.'],
        erklaerung: gwErklaerung(v++),
      }))
      n++
    }
  }
  stelle(1, 12, [1, 2, 3, 4, 2, 3, 5], 0)
  stelle(2, 8, [2, 3, 4, 5, 6, 7], 3)
  stelle(3, 8, [4, 5, 6, 7, 8, 9, 10], 5)
  /* mittel: Unterschied bei einem n; schwer: gemeinsamer Wert */
  for (let i = 0; i < 6; i++) {
    const [a, b] = BASIS[(i * 4 + 1) % BASIS.length]
    const t = [2, 3, 4][i % 3]
    const sp = stellenPaar(a, b, t, 2, i)
    if (!sp) continue
    const [l, r] = sp
    const m = t + 2 + (i % 3)
    const d = Math.abs(wl(l, m) - wl(r, m))
    ergebnis.push(schwerZahl({
      id: `terme-gleiche-stelle-2-unterschied-${i}-${l}-${r}-${m}`, vorlage: 'terme-gleiche-stelle', schw: 2, themaId, stufe,
      frage: `Wie gross ist der Unterschied zwischen ${l} und ${r} bei n = ${m}?`,
      etikett: 'Unterschied:', wert: d,
      fehler: [
        { wert: wl(l, m), text: 'Das ist der Wert des ersten Terms. Gesucht ist der Unterschied.' },
        { wert: wl(r, m), text: 'Das ist der Wert des zweiten Terms. Gesucht ist der Unterschied.' },
        { wert: wl(l, m) + wl(r, m), text: 'Gesucht ist der Unterschied, nicht die Summe.' },
      ],
      weg: `${l} ergibt ${wl(l, m)}, ${r} ergibt ${wl(r, m)}. Der Unterschied ist ${d}.`,
      hinweise: ['Rechne zuerst jeden Term einzeln aus.', 'Der Unterschied ist die grössere Zahl minus die kleinere.', `Rechne zuerst ${l} mit n = ${m}.`],
      erklaerung: gwErklaerung(v++),
    }))
  }
  for (let i = 0; i < 6; i++) {
    const [a, b] = BASIS[(i * 3 + 2) % BASIS.length]
    const t = [3, 4, 5, 2, 6, 3][i]
    const sp = stellenPaar(a, b, t, 3, i)
    if (!sp) continue
    const [l, r] = sp
    const w = wl(l, t)
    ergebnis.push(schwerZahl({
      id: `terme-gleiche-stelle-3-wert-${i}-${l}-${r}`, vorlage: 'terme-gleiche-stelle', schw: 3, themaId, stufe,
      frage: `${l} und ${r} sind nur bei einem n gleich. Welche Zahl ergeben sie dort?`,
      etikett: 'Wert:', wert: w,
      fehler: [
        { wert: t, text: 'Das ist das n. Gesucht ist die Zahl, die beide Terme dort ergeben.' },
        { wert: w - 1, text: 'Das ist nicht der gemeinsame Wert. Rechne beide Terme noch einmal.' },
        { wert: w + 1, text: 'Das ist nicht der gemeinsame Wert. Rechne beide Terme noch einmal.' },
      ].filter((f) => f.wert > 0),
      weg: `Bei n = ${t} ergibt ${l} ${w} und ${r} ${w}.`,
      hinweise: ['Finde zuerst das n, bei dem beide Terme gleich sind.', 'Rechne dann einen der beiden Terme mit diesem n aus.', 'Probiere n = 1, 2, 3 und vergleiche beide Terme.'],
      erklaerung: gwErklaerung(v++),
    }))
  }
  return ergebnis
}

/* ═════════ 4.2 ═════════ */

/** Die Terme zum Zusammenfassen: leicht an+b+cn, mittel mit zwei Zahlen oder drei n, schwer mit Minus und n allein */
export function zusammenTerm(s: S, i: number): Zusammen {
  if (s === 1) {
    const T: [number, number, number][] = [[3, 4, 2], [2, 5, 4], [4, 3, 3], [5, 6, 2], [3, 2, 6], [6, 1, 2], [2, 7, 3], [4, 8, 2], [3, 9, 5], [5, 4, 3], [2, 3, 5], [6, 5, 2], [3, 6, 4], [4, 2, 5], [2, 8, 4], [5, 7, 3]]
    const [a, b, c] = T[i % T.length]
    return zusammen([[nB(a), zB(b), nB(c)], [zB(b), nB(a), nB(c)], [nB(a), nB(c), zB(b)]][i % 3])
  }
  if (s === 2) {
    const T: [number, number, number, number, number][] = [[3, 4, 2, 3, 1], [2, 1, 5, 4, 3], [4, 2, 3, 5, 2], [5, 3, 2, 6, 4], [3, 7, 4, 2, 1], [6, 2, 3, 1, 2], [2, 3, 7, 5, 3], [4, 5, 5, 4, 2], [3, 2, 2, 6, 5], [5, 1, 3, 4, 2], [2, 6, 4, 3, 3], [6, 3, 2, 2, 1], [4, 4, 3, 7, 2], [2, 2, 6, 5, 4], [5, 5, 4, 1, 3], [3, 8, 5, 2, 2]]
    const [a, b, c, d, e] = T[i % T.length]
    return zusammen([[nB(a), zB(b), nB(c), zB(d)], [zB(b), nB(a), zB(d), nB(c)], [nB(a), zB(b), zB(d), nB(c)], [nB(a), zB(b), nB(c), nB(e)]][i % 4])
  }
  const T: [number, number, number, number][] = [[7, 3, 2, 1], [8, 5, 4, 2], [9, 4, 3, 5], [6, 2, 5, 1], [8, 3, 6, 2], [9, 5, 2, 4], [7, 2, 4, 3], [6, 4, 3, 2], [9, 3, 7, 1], [8, 6, 5, 3], [7, 4, 6, 2], [5, 2, 4, 1]]
  const [a, c, b, d] = T[i % T.length]
  return zusammen([
    [nB(a), nB(-c), zB(b)], [nB(a), zB(b), nB(-c)], [nB(1), nB(1), zB(b)], [nB(a), nB(-1), zB(b)],
    [nB(1), nB(a), zB(b), nB(-c)], [nB(a), zB(b + d), zB(-d), nB(c)], [nB(c + 1), zB(b), nB(-1), nB(a)],
  ][i % 7])
}

type Art = 'alles' | 'vergessen' | 'vertauscht' | 'mal' | 'plus' | 'nvergessen' | 'zeichen'
const ART_FEEDBACK: Record<Art, string> = {
  alles: 'Eine Zahl ohne n kann man nicht zu den n dazuzählen.',
  vergessen: 'Hier fehlt die Zahl ohne n.',
  vertauscht: 'Die Zahl vor dem n und die einzelne Zahl sind vertauscht.',
  mal: 'Bausteine mit n zählt man zusammen. Man multipliziert sie nicht.',
  plus: 'Das Minus bleibt ein Minus. Rechne die Zahlen vor dem n mit dem Zeichen davor.',
  nvergessen: 'Das einzelne n zählt auch: Es ist ein n.',
  zeichen: 'Eine Zahl mit Minus wird abgezogen, nicht dazugezählt.',
}
const ART_BESCHREIBUNG: Record<Art, string> = {
  alles: 'Die Zahl ohne n wurde zu den n dazugezählt.',
  vergessen: 'Die Zahl ohne n wurde weggelassen.',
  vertauscht: 'Die Zahl vor dem n und die einzelne Zahl wurden vertauscht.',
  mal: 'Die Zahlen vor dem n wurden multipliziert statt zusammengezählt.',
  plus: 'Das Minus wurde wie ein Plus gerechnet.',
  nvergessen: 'Das einzelne n wurde nicht mitgezählt.',
  zeichen: 'Eine Zahl mit Minus wurde dazugezählt statt abgezogen.',
}
const RICHTIG_BESCHREIBUNG = 'Es wurde richtig zusammengefasst.'

/** Typische falsche Ergebnisse für einen Term, mit der Art des Fehlers */
export function zusammenFehler(z: Zusammen): { art: Art; term: string }[] {
  const out: { art: Art; term: string }[] = []
  const richtig = lin(z.a, z.b)
  const add = (art: Art, term: string) => { if (term !== richtig && !out.some((o) => o.term === term)) out.push({ art, term }) }
  const nT = z.teile.filter((t) => t.n)
  const kT = z.teile.filter((t) => !t.n)
  if (z.b > 0) { add('alles', `${z.a + z.b}n`); add('vergessen', lin(z.a, 0)); add('vertauscht', `${koef(z.b)}n+${z.a}`) }
  if (nT.length === 2 && nT.every((t) => t.k > 0)) add('mal', `${koef(nT[0].k * nT[1].k)}n+${z.b}`)
  if (nT.some((t) => t.k < 0)) add('plus', `${koef(nT.reduce((x, t) => x + Math.abs(t.k), 0))}n+${z.b}`)
  if (nT.some((t) => t.k === 1)) { const k = nT.filter((t) => t.k !== 1).reduce((x, t) => x + t.k, 0); if (k > 0) add('nvergessen', `${koef(k)}n+${z.b}`) }
  if (kT.some((t) => t.k < 0)) add('zeichen', `${koef(z.a)}n+${kT.reduce((x, t) => x + Math.abs(t.k), 0)}`)
  return out
}

const zfWahl = (b: Basis, themaId: string, stufe: Stufe, wahl: { text: string; feedback: string }[], richtig: string, dreh: number): Aufgabe => {
  const g = rot(wahl, dreh % wahl.length)
  return {
    id: b.id, vorlage: b.vorlage, schwierigkeit: SCHW[b.s], themaId, stufe, frage: b.frage, bild: b.bild ?? null,
    antworten: g, richtig: g.findIndex((x) => x.text === richtig), mischen: false, hinweise: b.hinweise, erklaerung: zfErklaerung(b.v),
  }
}
const H_FASSEN = (z: Zusammen): string[] => {
  const nT = z.teile.filter((t) => t.n)
  return ['Welche Bausteine haben ein n? Das einzelne n zählt auch.', 'Rechne die Zahlen vor dem n mit dem Zeichen davor zusammen. Die Zahlen ohne n zählst du für sich.', `Rechne zuerst ${nT.map((t, i) => (i === 0 ? `${t.k}` : t.k < 0 ? `− ${-t.k}` : `+ ${t.k}`)).join(' ')}.`.replace('+ ', '+ ')]
}

/** «Welche Bausteine gehören zusammen?» (Auswahl) */
export function zusammenWelcheAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 400
  const liste = (l: string[]) => (l.length === 1 ? l[0] : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}`)
  for (let i = 0; i < 12; i++) {
    /* leicht: Bild mit Kärtchen */
    const z = zusammenTerm(1, i)
    const ns = z.teile.filter((t) => t.n).map((t) => `${koef(t.k)}n`)
    const zahl = z.teile.find((t) => !t.n)!.k
    const richtig = `${ns[0]} und ${ns[1]}`
    const wahl = [
      { text: richtig, feedback: 'Beide haben ein n.' },
      { text: `${ns[0]} und ${zahl}`, feedback: 'Das n steht für eine unbekannte Zahl. Die einzelne Zahl ist fest. Sie sind nicht gleichartig.' },
      { text: `${zahl} und ${ns[1]}`, feedback: 'Das n steht für eine unbekannte Zahl. Die einzelne Zahl ist fest. Sie sind nicht gleichartig.' },
      { text: 'Alle drei', feedback: 'Nur Gleichartiges kann man zusammenfassen.' },
    ]
    ergebnis.push(zfWahl({
      id: `zusammen-welche-1-${i}-${z.text}`, vorlage: 'zusammen-welche', s: 1, v: v++,
      frage: `Welche Bausteine in ${z.text} kann man zusammenfassen?`,
      hinweise: ['Schau, welche Bausteine ein n haben.', 'Nur Bausteine mit n gehören zusammen. Zahlen allein gehören zu den Zahlen.', 'Wie viele Bausteine mit n gibt es?'],
      bild: { svg: bausteineSvg(z.teile.map((t) => ({ text: t.n ? `${koef(t.k)}n` : String(t.k), n: t.n }))), alt: `Die Bausteine ${z.text}` },
    }, themaId, stufe, wahl, richtig, i))
  }
  for (let i = 0; i < 12; i++) {
    /* mittel: vier oder fünf Bausteine, ohne Bild */
    const z = zusammenTerm(2, i)
    const ns = z.teile.filter((t) => t.n).map((t) => `${koef(t.k)}n`)
    const ks = z.teile.filter((t) => !t.n).map((t) => String(t.k))
    const richtig = liste(ns)
    const wahl = [
      { text: richtig, feedback: 'Alle Bausteine mit n gehören zusammen.' },
      { text: liste([ns[0], ks[0]]), feedback: 'Das n steht für eine unbekannte Zahl. Eine einzelne Zahl ist fest. Sie sind nicht gleichartig.' },
      { text: liste(ks), feedback: 'Das sind die Zahlen ohne n. Gesucht sind die Bausteine mit n.' },
      { text: liste([...ns, ks[0]]), feedback: 'Eine Zahl ohne n gehört nicht zu den Bausteinen mit n.' },
    ]
    ergebnis.push(zfWahl({
      id: `zusammen-welche-2-${i}-${z.text}`, vorlage: 'zusammen-welche', s: 2, v: v++,
      frage: `Welche Bausteine in ${z.text} kann man zu einem n-Baustein zusammenfassen?`,
      hinweise: ['Welche Bausteine haben ein n?', 'Nur Bausteine mit n gehören zusammen. Zahlen allein gehören zu den Zahlen.', 'Das einzelne n zählt auch als Baustein mit n.'],
    }, themaId, stufe, wahl, richtig, i))
  }
  for (let i = 0; i < 12; i++) {
    /* schwer: Mit Minus, ohne Bild: Wie viele n und welche Zahl bleiben? */
    const z = zusammenTerm(3, i)
    const beschr = (a: number, b: number) => (b > 0 ? `${a} n und die Zahl ${b}` : `${a} n`)
    const richtig = beschr(z.a, z.b)
    const fehler = zusammenFehler(z).slice(0, 3)
    const texte = fehler.map((f) => { const m = /^(\d*)n\+?(\d*)$/.exec(f.term); return { f, t: m ? beschr(m[1] === '' ? 1 : Number(m[1]), m[2] === '' ? 0 : Number(m[2])) : null } }).filter((x) => x.t && x.t !== richtig)
    const wahl = [{ text: richtig, feedback: 'Die n zusammen, die Zahlen für sich.' }, ...texte.map((x) => ({ text: x.t!, feedback: ART_FEEDBACK[x.f.art] }))]
    if (wahl.length < 4) wahl.push({ text: beschr(z.a + 1, z.b), feedback: 'Zähle die Zahlen vor dem n noch einmal genau.' })
    ergebnis.push(zfWahl({
      id: `zusammen-welche-3-${i}-${z.text}`, vorlage: 'zusammen-welche', s: 3, v: v++,
      frage: `Wie viele n und welche Zahl bleiben bei ${z.text} übrig?`, hinweise: H_FASSEN(z),
    }, themaId, stufe, wahl, richtig, i))
  }
  return ergebnis
}

/** «Fasse zusammen» (Auswahl) */
export function zusammenFassenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 500
  for (const s of [1, 2, 3] as const) {
    for (let i = 0; i < 16; i++) {
      const z = zusammenTerm(s, i + (s === 3 ? 2 : 0))
      const richtig = lin(z.a, z.b)
      const falsch = zusammenFehler(z).slice(0, 4)
      if (falsch.length < 3) continue
      const wahl = [{ text: richtig, feedback: 'Die n zusammen, die Zahlen für sich.' }, ...falsch.map((f) => ({ text: f.term, feedback: ART_FEEDBACK[f.art] }))]
      ergebnis.push(zfWahl({
        id: `zusammen-fassen-${s}-${i}-${z.text}`, vorlage: 'zusammen-fassen', s, v: v++,
        frage: `Fasse zusammen: ${z.text}`, hinweise: H_FASSEN(z),
        ...(s === 1 && i < 6 ? { bild: { svg: bausteineSvg(z.teile.map((t) => ({ text: t.n ? `${koef(t.k)}n` : String(t.k), n: t.n }))), alt: `Die Bausteine ${z.text}` } } : {}),
      }, themaId, stufe, wahl, richtig, i))
    }
  }
  return ergebnis
}

/** «Schreibe den Term» (Eingabe): Term eintippen, Zahl vor dem n, Wert bei n */
export function zusammenEingabeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 600
  const termAufgabe = (s: S, id: string, z: Zusammen) => {
    const richtig = lin(z.a, z.b)
    const weg = `${z.text} wird zu ${richtig}.`
    ergebnis.push({
      id, vorlage: 'zusammen-eingabe', schwierigkeit: SCHW[s], themaId, stufe, frage: `Fasse zusammen: ${z.text}`, bild: null,
      antworten: [{ text: richtig, feedback: weg }], richtig: 0, mischen: false,
      zahl: {
        wert: 0, gesamt: -1, nenner: -1, restZahl: -1, stellen: 10, etikett: 'Term:', weg,
        rueck: { gesamt: '', nenner: '', rest: '', sonst: 'Das stimmt noch nicht. Schreibe es noch einmal.' },
        zuWenig: 'Das stimmt noch nicht. Schreibe es noch einmal.', zuViel: 'Das stimmt noch nicht. Schreibe es noch einmal.', fehler: [],
        term: {
          richtig,
          fehler: zusammenFehler(z).map((f) => ({ term: f.term, text: ART_FEEDBACK[f.art] })),
          tipp: 'Rechne die Zahlen vor dem n zusammen. Die Zahlen ohne n zählst du für sich.',
        },
      },
      hinweise: H_FASSEN(z), erklaerung: zfErklaerung(v++),
    })
  }
  for (let i = 0; i < 12; i++) termAufgabe(1, `zusammen-eingabe-1-${i}-${zusammenTerm(1, i).text}`, zusammenTerm(1, i))
  for (let i = 0; i < 12; i++) termAufgabe(2, `zusammen-eingabe-2-${i}-${zusammenTerm(2, i).text}`, zusammenTerm(2, i))
  for (let i = 0; i < 12; i++) termAufgabe(3, `zusammen-eingabe-3-${i}-${zusammenTerm(3, i).text}`, zusammenTerm(3, i))
  /* mittel: Zahl vor dem n; schwer: Wert bei n */
  for (let i = 0; i < 6; i++) {
    const z = zusammenTerm(2, i + 4)
    ergebnis.push(schwerZahl({
      id: `zusammen-eingabe-2-zahl-${i}-${z.text}`, vorlage: 'zusammen-eingabe', schw: 2, themaId, stufe,
      frage: `Fasse ${z.text} zusammen. Welche Zahl steht dann vor dem n?`, etikett: 'Zahl vor n:', wert: z.a,
      fehler: [
        { wert: z.teile.filter((t) => t.n)[0].k, text: 'Das ist nur ein Baustein mit n. Es gibt noch mehr.' },
        { wert: z.b, text: 'Das ist die Zahl ohne n. Gesucht ist die Zahl vor dem n.' },
        { wert: z.a + z.b, text: 'Die Zahl ohne n gehört nicht zu den n.' },
      ],
      weg: `Alle Bausteine mit n zusammen ergeben ${z.a} n.`, hinweise: H_FASSEN(z), erklaerung: zfErklaerung(v++),
    }))
  }
  for (let i = 0; i < 6; i++) {
    const z = zusammenTerm(3, i + 3)
    const n = 2 + (i % 3)
    const w = z.a * n + z.b
    ergebnis.push(schwerZahl({
      id: `zusammen-eingabe-3-wert-${i}-${z.text}-${n}`, vorlage: 'zusammen-eingabe', schw: 3, themaId, stufe,
      frage: `Fasse ${z.text} zusammen. Welche Zahl ergibt der Term bei n = ${n}?`, etikett: 'Wert:', wert: w,
      fehler: [
        { wert: w - z.b, text: 'Die Zahl ohne n fehlt.' },
        { wert: z.a + z.b, text: 'Das n wurde nicht mit der Zahl malgenommen.' },
        { wert: w + 1, text: 'Das stimmt nicht. Fasse zuerst zusammen, dann setze n ein.' },
      ],
      weg: `${z.text} wird zu ${lin(z.a, z.b)}. Mit n = ${n} ergibt das ${w}.`,
      hinweise: ['Fasse zuerst zusammen.', `Setze dann n = ${n} in den zusammengefassten Term ein.`, `Rechne zuerst ${z.a} ⋅ ${n}.`], erklaerung: zfErklaerung(v++),
    }))
  }
  return ergebnis
}

/** «Wo ist der Fehler?» (Auswahl): Ein Kind hat zusammengefasst, vielleicht mit einem Fehler */
export function zusammenFehlerAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 700
  for (const s of [1, 2, 3] as const) {
    for (let i = 0; i < 14; i++) {
      const z = zusammenTerm(s, i + 5)
      const fe = zusammenFehler(z)
      const ok = i % 4 === 3 || fe.length === 0
      const tat = ok ? null : fe[i % fe.length]
      const X = ok ? lin(z.a, z.b) : tat!.term
      const richtigText = ok ? RICHTIG_BESCHREIBUNG : ART_BESCHREIBUNG[tat!.art]
      const andere = fe.filter((f) => f !== tat).map((f) => ART_BESCHREIBUNG[f.art])
      const fuell = (Object.keys(ART_BESCHREIBUNG) as Art[]).map((a) => ART_BESCHREIBUNG[a]).filter((t) => t !== richtigText && !andere.includes(t))
      const falsch = [...(ok ? [] : [RICHTIG_BESCHREIBUNG]), ...andere, ...fuell].filter((t, k, l) => l.indexOf(t) === k).slice(0, 3)
      const wahl = [{ text: richtigText, feedback: 'Das ist passiert.' }, ...falsch.map((t) => ({ text: t, feedback: 'Prüfe, ob diese Beschreibung zum Ergebnis passt.' }))]
      const name = NAMEN[i % 4]
      ergebnis.push(zfWahl({
        id: `zusammen-fehler-${s}-${i}-${z.text}-${X}`, vorlage: 'zusammen-fehler', s, v: v++,
        frage: `${name} fasst ${z.text} zu ${X} zusammen. Was ist passiert?`,
        hinweise: ['Fasse den Term selbst zusammen und vergleiche mit dem Ergebnis.', 'Prüfe die Zahl vor dem n und die Zahl ohne n einzeln.', `Rechne zuerst die Zahlen vor dem n zusammen.`],
      }, themaId, stufe, wahl, richtigText, i))
    }
  }
  return ergebnis
}
