/* Level 5: Lernziel 5.5 «Formeln lesen und Zahlen einsetzen».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Bilder: nur leicht (Rechteck bei «Was bedeuten die Buchstaben?»). */
import { beiDiesemFehler, dochFalsch } from './rueckTerm'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { rechteck, type Bild } from './figur'
import { FORMELN, einsetzText, waehle5, werte } from './formel'

const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Formeln', [{ titel: 'Buchstaben und Zahlen', text: 'In einer Formel steht jeder Buchstabe für eine Grösse. Setzt man Zahlen ein, rechnet man zuerst Mal und dann Plus oder Minus.' }], 'Buchstaben durch Zahlen ersetzen, zuerst Mal, dann Plus.'),
  formelMitmach: { v },
})
const H_LESEN = ['Schau dir an, wo der Buchstabe im Bild oder im Text vorkommt.', 'Der Buchstabe steht für eine Grösse. Eine Zahl in der Formel ist ein fester Wert.', 'Überlege, was sich ändert, wenn die Grösse grösser wird.']
const H_EINS = ['Ersetze jeden Buchstaben durch seine Zahl.', 'Zwei Buchstaben nebeneinander bedeuten Mal. Zuerst kommt das Mal, danach das Plus.', 'Schreibe die Formel mit den Zahlen auf und rechne den ersten Schritt.']
const H_ALLTAG = ['Setze die Zahl für den Buchstaben ein.', 'Zuerst kommt das Mal, danach das Plus oder Minus.', 'Rechne zuerst das Mal mit der eingesetzten Zahl.']
const H_FEHLER = ['Setze die Zahlen selbst in die Formel ein und vergleiche mit dem Ergebnis.', 'Zwei Buchstaben nebeneinander bedeuten Mal. Zuerst kommt das Mal, danach das Plus.', 'Rechne zuerst den ersten Teil der Formel.']

interface Wahl { text: string; feedback: string }
function auswahl(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; bild?: Bild; antworten: Wahl[]; richtig: string; dreh: number; hinweise: string[]; v: number }): Aufgabe | null {
  const einmalig = p.antworten.filter((x, i) => p.antworten.findIndex((y) => y.text === x.text) === i)
  if (einmalig.length < 4) return null
  const g = rot(einmalig.slice(0, 4), p.dreh % 4)
  return { id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: p.bild ?? null, antworten: g, richtig: g.findIndex((x) => x.text === p.richtig), mischen: false, hinweise: p.hinweise, erklaerung: erkl(p.v) }
}
const nichtNull = (l: (Aufgabe | null)[]): Aufgabe[] => l.filter((x): x is Aufgabe => x !== null)

/* ═══════ Alltags-Formeln: Preis = Grundpreis + Preis pro Stück ═══════ */
interface Kontext { satz: (f: string) => string; L: string; grund: string; pro: string; zahl: string }
const KONTEXTE: Kontext[] = [
  { satz: (f) => `Ein Taxi kostet P = ${f} Franken. k ist die Zahl der Kilometer.`, L: 'k', grund: 'der Preis, den man schon beim Einsteigen zahlt', pro: 'der Preis für jeden Kilometer', zahl: 'die Zahl der Kilometer' },
  { satz: (f) => `Ein Abo kostet P = ${f} Franken. m ist die Zahl der Monate.`, L: 'm', grund: 'die Gebühr für die Anmeldung', pro: 'der Preis für jeden Monat', zahl: 'die Zahl der Monate' },
  { satz: (f) => `Die Kletterhalle kostet P = ${f} Franken. b ist die Zahl der Besuche.`, L: 'b', grund: 'die Gebühr für die Mitgliedskarte', pro: 'der Preis für jeden Besuch', zahl: 'die Zahl der Besuche' },
]
const preis = (g: number, p: number, k: number) => g + p * k
const preisFormel = (g: number, p: number, L: string, form: number) => (form === 0 ? `${g}+${p}${L}` : `${p}${L}+${g}`)

/* ═══════ Vorlage 1: «Was bedeuten die Buchstaben?» ═══════ */
const PAARE: [string, string][] = [['a', 'b'], ['x', 'y'], ['p', 'q'], ['l', 'h']]
export function formelLesenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  const l1: { paar: number; art: 'U' | 'A'; frage: 'breit' | 'hoch' | 'ergebnis' }[] = []
  for (let paar = 0; paar < 4; paar++) for (const art of ['U', 'A'] as const) for (const frage of ['breit', 'hoch', 'ergebnis'] as const) l1.push({ paar, art, frage })
  waehle5(l1, 18).forEach(({ paar, art, frage }, i) => {
    const [b, h] = PAARE[paar]
    const formel = art === 'U' ? `U = 2${b}+2${h}` : `A = ${b}${h}`
    const gefragt = frage === 'breit' ? b : frage === 'hoch' ? h : art
    const richtig = frage === 'breit' ? 'die Breite des Rechtecks' : frage === 'hoch' ? 'die Höhe des Rechtecks' : art === 'U' ? 'der Umfang des Rechtecks' : 'die Fläche des Rechtecks'
    const alle = ['die Breite des Rechtecks', 'die Höhe des Rechtecks', 'der Umfang des Rechtecks', 'die Fläche des Rechtecks']
    const fb = (t: string) => frage !== 'ergebnis' ? (t === alle[0] || t === alle[1] ? `Schau im Bild: ${gefragt} steht an der anderen Seite.` : `${gefragt} steht im Bild an einer einzelnen Seite. Es ist nicht die ganze Figur gemeint.`)
      : t === alle[0] || t === alle[1] ? `Die Seiten sind ${b} und ${h}. ${art} ist das, was die Formel ausrechnet.` : art === 'U' ? 'Hier werden alle vier Seiten zusammengezählt, nicht die Breite mal die Höhe.' : 'Hier wird die Breite mal die Höhe gerechnet, nicht rundherum gezählt.'
    const x = auswahl({
      id: `formel-lesen-1-${i}-${formel}-${frage}`, vorlage: 'formel-lesen', s: 1, themaId, stufe, frage: `Was bedeutet ${gefragt} in der Formel ${formel}?`, bild: rechteck(b, h), richtig, dreh: i, hinweise: H_LESEN, v: v++,
      antworten: alle.map((t) => ({ text: t, feedback: t === richtig ? 'Das stimmt.' : fb(t) })),
    })
    if (x) e.push(x)
  })
  const l2: { ctx: number; g: number; p: number; was: 'grund' | 'pro' }[] = []
  for (let ctx = 0; ctx < 3; ctx++) for (const g of [2, 3, 4, 5, 6, 8, 9]) for (const p of [2, 3, 4, 5, 7]) if (g !== p) for (const was of ['grund', 'pro'] as const) l2.push({ ctx, g, p, was })
  waehle5(l2, 16).forEach(({ ctx, g, p, was }, i) => {
    const k = KONTEXTE[ctx]
    const f = preisFormel(g, p, k.L, i % 2)
    const zahl = was === 'grund' ? g : p
    const richtig = was === 'grund' ? k.grund : k.pro
    const x = auswahl({
      id: `formel-lesen-2-${i}-${ctx}-${g}-${p}-${was}`, vorlage: 'formel-lesen', s: 2, themaId, stufe, frage: `${k.satz(f)} Was bedeutet die ${zahl}?`, richtig, dreh: i, hinweise: H_LESEN, v: v++,
      antworten: [k.grund, k.pro, k.zahl, 'der ganze Preis'].map((t) => ({ text: t, feedback: t === richtig ? 'Das stimmt.' : t === k.zahl ? `Dafür steht ${k.L}, nicht die ${zahl}.` : t === 'der ganze Preis' ? `Der ganze Preis ist P. Die ${zahl} ist nur ein Teil davon.` : was === 'grund' ? `Die ${zahl} steht ohne ${k.L}. Sie zählt nur einmal.` : `Die ${zahl} steht vor dem ${k.L}. Sie zählt jedes Mal.` })),
    })
    if (x) e.push(x)
  })
  const l3: { ctx: number; g: number; p: number; was: 'pro' | 'null' }[] = []
  for (let ctx = 0; ctx < 3; ctx++) for (const g of [2, 3, 4, 5, 6, 8, 9]) for (const p of [2, 3, 4, 5, 7]) if (g !== p) for (const was of ['pro', 'null'] as const) l3.push({ ctx, g, p, was })
  waehle5(l3, 16).forEach(({ ctx, g, p, was }, i) => {
    const k = KONTEXTE[ctx]
    const f = preisFormel(g, p, k.L, i % 2)
    const einheit = ['Kilometer', 'Monat', 'Besuch'][ctx]
    const frage = was === 'pro' ? `${k.satz(f)} Um wie viel Franken wird P grösser, wenn ${k.L} um 1 grösser wird?` : `${k.satz(f)} Wie viel Franken ist P, wenn ${k.L} = 0 ist?`
    e.push(schwerZahl({
      id: `formel-lesen-3-${i}-${ctx}-${g}-${p}-${was}`, vorlage: 'formel-lesen', schw: 3, themaId, stufe, frage, etikett: 'Franken:', wert: was === 'pro' ? p : g,
      fehler: was === 'pro' ? [{ wert: g, text: 'Das ist die Zahl, die immer gleich bleibt.' }, { wert: g + p, text: 'Das ist der Preis für ein Stück, nicht der Zuwachs.' }, { wert: 1, text: 'Der Preis steigt um die Zahl vor dem Buchstaben.' }] : [{ wert: p, text: `Das ist der Preis für einen ${einheit}. Bei ${k.L} = 0 gibt es keinen.` }, { wert: g + p, text: 'Bei 0 ist der Buchstabe nicht dabei.' }, { wert: 0, text: 'Die Zahl ohne Buchstaben bleibt bestehen.' }],
      weg: was === 'pro' ? `Jedes Mal kommen ${p} dazu. Der Preis wird um ${p} grösser.` : `Bei ${k.L} = 0 ist ${p} ⋅ 0 = 0. Es bleiben ${g}.`, hinweise: H_LESEN, erklaerung: erkl(v++),
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 2: «Zahlen einsetzen» ═══════ */
export function formelEinsetzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  const mk = (key: string, anzahl: number, lo: number, hi: number, s: S, off: number) => waehle5(werte(key, lo, hi), anzahl).forEach((w, i) => {
    const fo = FORMELN[key]
    const frage = `Wir setzen ${einsetzText(fo.vars, w)} ein: ${fo.links} = ${fo.rechts}. Wie gross ist ${fo.links}?`
    const id = `formel-einsetzen-${s}-${key}-${off + i}-${w.join('-')}`
    if (s === 1) {
      const richtig = String(fo.f(w))
      const x = auswahl({ id, vorlage: 'formel-einsetzen', s, themaId, stufe, frage, richtig, dreh: i, hinweise: H_EINS, v: v++, antworten: [{ text: richtig, feedback: 'Das stimmt.' }, ...fo.fehler.map((f) => ({ text: String(f.f(w)), feedback: f.text.startsWith('Die Zahlen wurden nebeneinander') ? 'Zwei Buchstaben nebeneinander bedeuten Mal.' : f.text }))] })
      if (x) e.push(x)
      return
    }
    e.push(schwerZahl({ id, vorlage: 'formel-einsetzen', schw: SCHW[s], themaId, stufe, frage, etikett: `${fo.links}:`, wert: fo.f(w), fehler: fo.fehler.map((f) => ({ wert: f.f(w), text: f.text })), weg: fo.weg(w), hinweise: H_EINS, erklaerung: erkl(v++) }))
  })
  mk('A', 9, 2, 9, 1, 0); mk('S', 9, 2, 9, 1, 100)
  mk('U', 6, 2, 9, 2, 0); mk('A', 5, 4, 12, 2, 100); mk('S', 5, 3, 9, 2, 200)
  mk('V', 5, 2, 6, 3, 0); mk('U2', 5, 3, 12, 3, 100); mk('AA', 5, 2, 6, 3, 200)
  return nichtNull(e)
}

/* ═══════ Vorlage 3: «Formeln im Alltag» ═══════ */
export function formelAlltagAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  const l: { ctx: number; g: number; p: number; k: number }[] = []
  for (let ctx = 0; ctx < 3; ctx++) for (const g of [3, 4, 5, 6, 8, 10]) for (const p of [2, 3, 4, 5]) for (let k = 2; k <= 8; k++) if (g !== p && g !== k && p !== k) l.push({ ctx, g, p, k })
  waehle5(l, 16).forEach(({ ctx, g, p, k }, i) => {
    const kt = KONTEXTE[ctx]
    const f = preisFormel(g, p, kt.L, i % 2)
    const r = String(preis(g, p, k))
    const x = auswahl({
      id: `formel-alltag-1-${i}-${ctx}-${g}-${p}-${k}`, vorlage: 'formel-alltag', s: 1, themaId, stufe, frage: `${kt.satz(f)} Wie viel Franken kostet es bei ${kt.L} = ${k}?`, richtig: r, dreh: i, hinweise: H_ALLTAG, v: v++,
      antworten: [{ text: r, feedback: 'Das stimmt.' }, { text: String((g + p) * k), feedback: `Zuerst kommt das Mal: ${p} ⋅ ${k}. Erst dann kommt ${g} dazu.` }, { text: String(g + p + k), feedback: `${p}${kt.L} heisst ${p} ⋅ ${k}, nicht ${p} + ${k}.` }, { text: String(p * k), feedback: `Das ist nur ${p} ⋅ ${k}. Die ${g} Franken kommen noch dazu.` }],
    })
    if (x) e.push(x)
  })
  const m: { ctx: number; g: number; p: number; k: number; minus: boolean }[] = []
  for (let ctx = 0; ctx < 3; ctx++) for (const g of [3, 4, 5, 6, 8, 10, 12]) for (const p of [2, 3, 4, 5, 6]) for (let k = 3; k <= 9; k++) for (const minus of [false, true]) if (g !== p && (!minus || p * k > g)) m.push({ ctx, g, p, k, minus })
  waehle5(m, 15).forEach(({ ctx, g, p, k, minus }, i) => {
    const kt = KONTEXTE[ctx]
    const f = minus ? `${p}${kt.L}−${g}` : preisFormel(g, p, kt.L, i % 2)
    const wert = minus ? p * k - g : preis(g, p, k)
    e.push(schwerZahl({
      id: `formel-alltag-2-${i}-${ctx}-${g}-${p}-${k}-${minus ? 'm' : 'p'}`, vorlage: 'formel-alltag', schw: 2, themaId, stufe, frage: `${kt.satz(f)} Wie viel Franken kostet es bei ${kt.L} = ${k}?`, etikett: 'Franken:', wert,
      fehler: minus ? [{ wert: p * k + g, text: 'Das Minus in der Formel bleibt ein Minus.' }, { wert: (p - g) * k, text: 'Zuerst kommt das Mal, danach das Minus.' }, { wert: p * k, text: 'Der zweite Teil der Formel fehlt.' }] : [{ wert: (g + p) * k, text: 'Zuerst kommt das Mal, danach das Plus.' }, { wert: g + p + k, text: 'Zwischen der Zahl und dem Buchstaben steht ein Mal.' }, { wert: p * k, text: 'Ein Teil der Formel fehlt.' }],
      weg: minus ? `${p} ⋅ ${k} − ${g} = ${p * k} − ${g} = ${wert}.` : `${g} + ${p} ⋅ ${k} = ${g} + ${p * k} = ${wert}.`, hinweise: H_ALLTAG, erklaerung: erkl(v++),
    }))
  })
  const z: { ctx: number; g1: number; p1: number; g2: number; p2: number; k: number }[] = []
  for (let ctx = 0; ctx < 3; ctx++) for (const g1 of [3, 6, 9, 12]) for (const p1 of [2, 3, 4]) for (const g2 of [2, 4, 8, 10]) for (const p2 of [3, 5, 6]) for (const k of [3, 4, 5, 6]) if (g1 + p1 * k !== g2 + p2 * k) z.push({ ctx, g1, p1, g2, p2, k })
  waehle5(z, 15).forEach(({ ctx, g1, p1, g2, p2, k }, i) => {
    const kt = KONTEXTE[ctx]
    const A = preis(g1, p1, k)
    const B = preis(g2, p2, k)
    const L = kt.L
    e.push(schwerZahl({
      id: `formel-alltag-3-${i}-${ctx}-${g1}-${p1}-${g2}-${p2}-${k}`, vorlage: 'formel-alltag', schw: 3, themaId, stufe, frage: `Angebot A kostet P = ${g1}+${p1}${L} Franken, Angebot B kostet P = ${g2}+${p2}${L} Franken. ${L} ist ${kt.zahl}. Um wie viel Franken unterscheiden sich die Preise bei ${L} = ${k}?`, etikett: 'Unterschied:', wert: Math.abs(A - B),
      fehler: [{ wert: A, text: 'Das ist der Preis von Angebot A. Gesucht ist der Unterschied.' }, { wert: B, text: 'Das ist der Preis von Angebot B. Gesucht ist der Unterschied.' }, { wert: A + B, text: 'Das ist die Summe. Für den Unterschied ziehst du ab.' }],
      weg: `A: ${g1} + ${p1} ⋅ ${k} = ${A}. B: ${g2} + ${p2} ⋅ ${k} = ${B}. Unterschied: ${Math.abs(A - B)}.`, hinweise: H_ALLTAG, erklaerung: erkl(v++),
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 4: «Was wurde falsch eingesetzt?» ═══════ */
const RICHTIG = 'Es wurde richtig gerechnet.'
export function formelFehlerAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  const auswahlen = (key: string, anzahl: number, lo: number, hi: number, s: S, off: number) => waehle5(werte(key, lo, hi), anzahl).forEach((w, i) => {
    const fo = FORMELN[key]
    const ok = i % 4 === 3
    const tat = ok ? null : fo.fehler[i % 3]
    const X = ok ? fo.f(w) : tat!.f(w)
    const richtigText = ok ? RICHTIG : tat!.text
    const falsch = [...(ok ? [] : [RICHTIG]), ...fo.fehler.filter((f) => f !== tat).map((f) => f.text)].filter((t) => t !== richtigText).slice(0, 3)
    const x = auswahl({ id: `formel-fehler-${s}-${key}-${off + i}-${w.join('-')}-${X}`, vorlage: 'formel-fehler', s, themaId, stufe, frage: `${NAMEN[i % 4]} setzt ${einsetzText(fo.vars, w)} in ${fo.links} = ${fo.rechts} ein und sagt: «${fo.links} ist ${X}.» Was stimmt?`, antworten: [{ text: richtigText, feedback: 'So ist es.' }, ...falsch.map((t) => ({ text: t, feedback: t === RICHTIG ? dochFalsch(fo.f(w), X) : beiDiesemFehler(fo.fehler.find((f) => f.text === t)!.f(w), X) }))], richtig: richtigText, dreh: i, hinweise: H_FEHLER, v: v++ })
    if (x) e.push(x)
  })
  auswahlen('A', 9, 2, 9, 1, 0); auswahlen('S', 8, 2, 9, 1, 100)
  auswahlen('U', 7, 2, 9, 2, 0); auswahlen('A', 7, 4, 12, 2, 100)
  const eingabe = (key: string, anzahl: number, lo: number, hi: number, off: number) => waehle5(werte(key, lo, hi), anzahl).forEach((w, i) => {
    const fo = FORMELN[key]
    const tat = fo.fehler[i % 3]
    const X = tat.f(w)
    e.push(schwerZahl({
      id: `formel-fehler-3-${key}-${off + i}-${w.join('-')}-${X}`, vorlage: 'formel-fehler', schw: 3, themaId, stufe, frage: `${NAMEN[i % 4]} setzt ${einsetzText(fo.vars, w)} in ${fo.links} = ${fo.rechts} ein und kommt auf ${X}. Das stimmt nicht. Wie lautet das richtige Ergebnis?`, etikett: `${fo.links}:`, wert: fo.f(w),
      fehler: [{ wert: X, text: 'Das ist das falsche Ergebnis aus der Frage.' }, ...fo.fehler.filter((f) => f !== tat).map((f) => ({ wert: f.f(w), text: f.text }))], weg: fo.weg(w), hinweise: H_FEHLER, erklaerung: erkl(v++),
    }))
  })
  eingabe('V', 5, 2, 6, 0); eingabe('U2', 5, 3, 12, 100); eingabe('AA', 5, 2, 6, 200)
  return nichtNull(e)
}
