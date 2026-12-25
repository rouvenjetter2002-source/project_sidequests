/* Level 7, Lernziel 7.4: Terme mit einem Buchstaben im Nenner, zum Beispiel 12/(4n).
   Drei Vorlagen, jede mit leicht, mittel und schwer (je 14 Aufgaben). Keine Bilder. Mittel und schwer werden immer eingetippt.
   In der Kennung stehen am Schluss immer die Zahlen der Aufgabe, damit die Erklärung sie findet. */
import { L5 } from './klammer'
import { nGekuerzt, nText, nWeg, nennerRechnung, teilerVon, verboteneZahl, vText, falscheNenner, type NTerm, type VerbotTerm } from './lernenSek3L2Nenner'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'

export const BRUCH_NENNER_VORLAGEN = ['bruch-nenner-einsetzen', 'bruch-nenner-kuerzen', 'bruch-nenner-verboten'] as const
const erkl: Aufgabe['erklaerung'] = textErklaerung('Buchstabe im Nenner', [{ titel: 'Franken verteilen', text: 'n Kinder teilen sich 12 Franken. Jedes bekommt 12/n Franken. Kein Kind geht nicht: Der Nenner darf nie 0 sein.' }], 'Beim Kürzen bleibt der Buchstabe im Nenner.')
const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
interface Kopf { id: string; vorlage: string; s: Schwierigkeit; themaId: string; stufe: Stufe; frage: string; hinweise: string[] }
/** Auswahl: Die erste Antwort ist richtig */
function auswahl(k: Kopf, antworten: [string, string][], i: number): Aufgabe {
  const l = dreh(antworten.map(([text, feedback]) => ({ text, feedback })), i % 4)
  return { id: k.id, vorlage: k.vorlage, schwierigkeit: k.s, themaId: k.themaId, stufe: k.stufe, frage: k.frage, bild: null, mischen: false, hinweise: k.hinweise, erklaerung: erkl, antworten: l, richtig: l.findIndex((x) => x.text === antworten[0][0]) }
}
function zahl(k: Kopf, etikett: string, wert: number, fehler: [number, string][], weg: string): Aufgabe {
  const a = schwerZahl({ id: k.id, vorlage: k.vorlage, schw: k.s, themaId: k.themaId, stufe: k.stufe, frage: k.frage, etikett, wert, fehler: fehler.filter(([w]) => w !== wert && w >= 0 && Number.isInteger(w)).map(([w, text]) => ({ wert: w, text })), weg, hinweise: k.hinweise, erklaerung: erkl! })
  return { ...a, zahl: { ...a.zahl!, stellen: 3 } }
}
function term(k: Kopf, t: NTerm, tipp: string): Aufgabe {
  const richtig = nText(nGekuerzt(t)), weg = nWeg(t)
  return {
    id: k.id, vorlage: k.vorlage, schwierigkeit: k.s, themaId: k.themaId, stufe: k.stufe, frage: k.frage, bild: null, mischen: false, hinweise: k.hinweise, erklaerung: erkl, antworten: [{ text: richtig, feedback: weg }], richtig: 0,
    zahl: { wert: 0, gesamt: -1, nenner: -1, restZahl: -1, stellen: 10, etikett: 'Bruch:', weg, rueck: { gesamt: '', nenner: '', rest: '', sonst: '' }, fehler: [], term: { richtig, fehler: falscheNenner(t).map((f) => ({ term: f.antwort, text: f.text })), tipp } },
  }
}

/* ═══════ Vorlage 1: «Zahl in den Nenner einsetzen» ═══════ */
export function bruchNennerEinsetzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const vorlage = BRUCH_NENNER_VORLAGEN[0], alle = { vorlage, themaId, stufe }
  const leicht = ([[12, 3], [20, 4], [18, 3], [30, 5], [24, 6], [14, 2], [28, 4], [15, 5], [27, 3], [16, 2], [35, 5], [40, 8], [21, 3], [36, 4]] as const).map(([Z, n], i) => {
    const b = L5(i)
    return zahl({ ...alle, id: `${vorlage}-1-${i}-${b}-${Z}-${n}`, s: 1, frage: `Für ${b} = ${n}: Wie viel ist ${Z}/${b}?`, hinweise: ['Was bedeutet der Bruchstrich?', `Setze die Zahl für ${b} ein. Teile dann den Zähler durch den Nenner.`, `Teile ${Z} durch ${n}.`] }, 'Ergebnis:', Z / n, [[Z - n, 'Der Bruchstrich bedeutet geteilt, nicht abziehen.'], [Z * n, 'Der Buchstabe steht im Nenner. Du teilst durch diese Zahl.'], [n, 'Das ist der Nenner. Teile den Zähler noch durch diese Zahl.']], `${Z} : ${n} = ${Z / n}.`)
  })
  const mittel = ([[12, 3, 1], [20, 3, 2], [18, 5, 1], [30, 4, 2], [24, 5, 3], [15, 2, 1], [28, 6, 1], [36, 7, 2], [40, 6, 2], [21, 4, 3], [12, 5, -1], [18, 5, -2], [24, 9, -1], [35, 8, -3]] as const).map(([Z, n, k], i) => {
    const b = L5(i), op = k < 0 ? '−' : '+', c = Math.abs(k), N = n + k
    return zahl({ ...alle, id: `${vorlage}-2-${i}-${b}-${k < 0 ? 'm' : 'p'}-${Z}-${n}-${c}`, s: 2, frage: `Für ${b} = ${n}: Wie viel ist ${Z}/(${b}${op}${c})?`, hinweise: ['Wie weit geht der Bruchstrich?', 'Rechne zuerst den ganzen Nenner aus. Teile dann den Zähler durch diese Zahl.', `Beginne mit ${n} ${op} ${c}.`] }, 'Ergebnis:', Z / N, [[N, 'Das ist erst der Nenner. Teile den Zähler noch durch diese Zahl.'], [Z / n + k, 'Rechne zuerst den ganzen Nenner aus. Teile erst danach.'], [Z / n, `Im Nenner steht ${b}${op}${c}, nicht nur ${b}.`], [Z - N, 'Der Bruchstrich bedeutet geteilt, nicht abziehen.']], `${n} ${op} ${c} = ${N}, ${Z} : ${N} = ${Z / N}.`)
  })
  const schwer = ([[12, 4, 0], [56, 7, 0], [36, 9, 0], [48, 6, 0], [72, 8, 0], [45, 9, 0], [42, 7, 0], [12, 3, 1], [30, 4, 1], [24, 6, 2], [40, 3, 2], [28, 5, 2], [27, 6, 3], [32, 3, 1]] as const).map(([Z, n, c], i) => {
    const b = L5(i), N = n + c, w = Z / N, T = c ? `${Z}/(${b}+${c})` : `${Z}/${b}`
    return zahl({ ...alle, id: `${vorlage}-3-${i}-${b}-${Z}-${n}-${c}`, s: 3, frage: `Für welche Zahl ${b} ist ${T} = ${w}?`, hinweise: ['Probiere eine Zahl aus. Kommt zu viel oder zu wenig heraus?', `Überlege zuerst: Durch welche Zahl musst du ${Z} teilen, damit ${w} herauskommt?`, c ? `Suche zuerst den ganzen Nenner. Denk dann an die + ${c}.` : `Zähle in Schritten von ${w}, bis du bei ${Z} bist.`] }, `${b} =`, n, [[w, `Das ist das Ergebnis des Terms. Gesucht ist ${b}.`], ...(c ? [[N, `Das ist der ganze Nenner. Gesucht ist nur ${b}.`], [N + c, `Der Nenner ist ${b}+${c}. Du musst ${c} abziehen, nicht dazuzählen.`]] as [number, string][] : []), [Z - w, 'Der Bruchstrich bedeutet geteilt, nicht abziehen.'], [Z * w, `Setze deine Zahl ein. Das Ergebnis wird viel zu klein.`]], c ? `${Z} : ${N} = ${w}, und ${n} + ${c} = ${N}.` : `${Z} : ${n} = ${w}.`)
  })
  return [...leicht, ...mittel, ...schwer]
}

/* ═══════ Vorlage 2: «Kürzen mit Buchstabe im Nenner» ═══════ */
export function bruchNennerKuerzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const vorlage = BRUCH_NENNER_VORLAGEN[1], alle = { vorlage, themaId, stufe }
  const hinweise = (t: NTerm) => ['Durch welche Zahl kannst du Zähler und Nenner beide teilen?', t.p ? `Teile beide durch diese Zahl. Streiche danach ein ${t.b} im Zähler und ein ${t.b} im Nenner.` : 'Teile beide durch diese Zahl. Der Buchstabe bleibt im Nenner.', `Teile ${t.z} und ${t.d} durch ${teilerVon(t)}.`]
  const bau = (l: readonly (readonly [number, number])[], p: number, q: number, ab: number) => l.map(([z, d], i): NTerm => ({ z, d, p, q, b: L5(i + ab) }))
  const leicht = bau([[12, 4], [10, 2], [15, 3], [18, 6], [20, 5], [8, 2], [24, 3], [14, 7], [16, 4], [21, 7], [30, 6], [18, 2], [28, 4], [27, 3]], 0, 1, 0).map((t, i) => {
    const g = nGekuerzt(t), T = nText(t)
    return auswahl({ ...alle, id: `${vorlage}-1-${i}-${t.b}-${t.z}-${t.d}`, s: 1, frage: `${T} ist gleich …`, hinweise: hinweise(t) }, [[nText(g), `${t.z} : ${t.d} = ${g.z}. Der Buchstabe bleibt im Nenner.`], [`${g.z}${t.b}`, `Das ${t.b} steht im Nenner. Wo steht es nach dem Kürzen?`], [`${t.z - t.d}/${t.b}`, 'Beim Kürzen teilst du. Du ziehst nichts ab.'], [String(g.z), `Der Buchstabe ${t.b} fehlt. Er fällt hier nicht weg.`]], i + (i >> 2))
  })
  const TIPP = 'Suche eine Zahl, die Zähler und Nenner teilt, und teile beide.'
  const mittel = bau([[10, 4], [6, 4], [9, 6], [14, 4], [15, 6], [8, 6], [12, 9], [15, 10], [20, 8], [18, 12], [4, 10], [6, 15], [16, 12], [21, 6]], 0, 1, 1).map((t, i) => term({ ...alle, id: `${vorlage}-2-${i}-${t.b}-${t.z}-${t.d}`, s: 2, frage: `Kürze so weit wie möglich: ${nText(t)}`, hinweise: hinweise(t) }, t, TIPP))
  const schwer = bau([[8, 12], [6, 9], [10, 15], [9, 12], [6, 4], [15, 9], [12, 16], [10, 4], [4, 6], [20, 12], [14, 21], [18, 12], [8, 20], [15, 25]], 1, 2, 0).map((t, i) => term({ ...alle, id: `${vorlage}-3-${i}-${t.b}-${t.z}-${t.d}`, s: 3, frage: `Kürze so weit wie möglich: ${nText(t)}`, hinweise: hinweise(t) }, t, 'Teile zuerst die Zahlen. Schau danach, was mit den Buchstaben passiert.'))
  return [...leicht, ...mittel, ...schwer]
}

/* ═══════ Vorlage 3: «Verbotene Zahl» ═══════ */
export function bruchNennerVerbotenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const vorlage = BRUCH_NENNER_VORLAGEN[2], alle = { vorlage, themaId, stufe }
  const pruefe = (t: VerbotTerm, x: number) => `Setze ${x} für ${t.b} ein. Wird der Nenner dann 0?`
  const weg = (t: VerbotTerm) => `Für ${t.b} = ${verboteneZahl(t)} ist der Nenner 0: ${nennerRechnung(t, verboteneZahl(t))}.`
  const kopf = (t: VerbotTerm, s: Schwierigkeit, i: number): Kopf => ({ ...alle, id: `${vorlage}-${s}-${i}-${t.b}-${t.z}-${t.a}-${t.m}`, s, frage: `Welche Zahl darf man in ${vText(t)} nicht einsetzen?`, hinweise: ['Durch welche Zahl kann man nie teilen?', 'Nur der Nenner ist wichtig. Setze Zahlen ein, bis er 0 wird.', t.a > 1 ? `Wann ist ${t.a}${t.b} gleich gross wie ${t.m}?` : 'Beginne mit einer kleinen Zahl und rechne den Nenner aus.'] })
  const leicht = ([[8, 3], [12, 5], [10, 2], [15, 6], [9, 4], [14, 8], [20, 7], [6, 1], [16, 9], [18, 5], [7, 3], [11, 6], [24, 10], [5, 2]] as const).map(([z, m], i) => { const t: VerbotTerm = { z, a: 1, m, b: L5(i) }; return auswahl(kopf(t, 1, i), [[String(m), weg(t)], ['0', pruefe(t, 0)], [String(z), 'Das ist der Zähler. Nur der Nenner darf nicht 0 werden.'], [String(m + 1), pruefe(t, m + 1)]], i + (i >> 2)) })
  const ein = (t: VerbotTerm, s: Schwierigkeit, i: number) => zahl(kopf(t, s, i), `${t.b} =`, verboteneZahl(t), [[0, pruefe(t, 0)], [t.z, 'Das ist der Zähler. Nur der Nenner darf nicht 0 werden.'], ...(t.a > 1 ? [[t.m, `Vor dem ${t.b} steht noch eine Zahl. ${pruefe(t, t.m)}`], [t.m - t.a, `Zwischen ${t.a} und ${t.b} steht ein Mal. ${pruefe(t, t.m - t.a)}`]] as [number, string][] : [[t.m + 1, pruefe(t, t.m + 1)] as [number, string]])], weg(t))
  const mittel = ([[10, 4], [12, 7], [8, 9], [15, 11], [20, 12], [6, 5], [18, 8], [25, 15], [9, 6], [14, 20], [16, 3], [30, 25], [7, 10], [21, 13]] as const).map(([z, m], i) => ein({ z, a: 1, m, b: L5(i + 1) }, 2, i))
  const schwer = ([[12, 2, 6], [10, 3, 12], [15, 4, 20], [8, 5, 10], [20, 2, 14], [18, 3, 15], [9, 6, 24], [14, 2, 18], [16, 5, 35], [25, 4, 12], [7, 3, 27], [30, 2, 22], [11, 6, 18], [24, 5, 40]] as const).map(([z, a, m], i) => ein({ z, a, m, b: L5(i + 2) }, 3, i))
  return [...leicht, ...mittel, ...schwer]
}
