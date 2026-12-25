/* Level 7, Lernziel 7.5: Potenzen teilen, zum Beispiel a⁶ : a².
   Drei Vorlagen, jede mit leicht, mittel und schwer (je 14 Aufgaben). Bild: nur bei «Ausschreiben und kürzen» leicht. Schwer wird immer eingetippt.
   In der Kennung stehen am Schluss immer die Hochzahlen (und die Zahlen davor), damit die Erklärung sie findet. */
import { pot } from './lernenSek3L1'
import { L5, waehle5 } from './klammer'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'

const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
const JE = 14
const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
const erkl: Aufgabe['erklaerung'] = textErklaerung('Potenzen teilen', [{ titel: 'Paare wegnehmen', text: 'a⁵ : a² als Bruch: Im Zähler stehen fünf a, im Nenner zwei. Zwei Paare fallen weg, drei a bleiben. Es ist a³.' }], 'Jedes a im Nenner nimmt ein a im Zähler weg.')
const ZAHLWORT = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf']
const hinweise = (L: string, p: number): string[] => ['Wie sieht die Rechnung als Bruch aus, wenn du alles ausschreibst?', `Jedes ${L} im Nenner nimmt ein ${L} im Zähler weg.`, `Im Zähler stehen ${ZAHLWORT[p]} ${L}.`]

/** Paare (p, q) für a hoch p : a hoch q. Rest, q und p : q sind verschieden, damit kein Fehler zufällig stimmt. Gut gemischt, gleichmässig auf die Buchstaben verteilt */
function paare(von: number, bis: number, n: number, start: number, passt: (p: number, q: number) => boolean = () => true): { p: number; q: number; L: string }[] {
  const l: { p: number; q: number; L: string }[] = []
  for (let p = von; p <= bis; p++) for (let q = 2; q <= p - 2; q++) if (p - q !== q && p - q !== p / q && passt(p, q)) for (let k = 0; k < 3; k++) l.push({ p, q, L: L5(k) })
  const m = l.map((x, i) => ({ x, k: (i * 37 + start * 11) % 211 })).sort((a, b) => a.k - b.k).map((e) => e.x)
  return waehle5(m, n)
}
interface Kopf { id: string; vorlage: string; s: Schwierigkeit; themaId: string; stufe: Stufe; frage: string; bild?: Aufgabe['bild']; hinweise: string[] }
/** Auswahl: Die erste Antwort ist richtig */
function auswahl(k: Kopf, antworten: [string, string][], i: number): Aufgabe {
  const l = dreh(antworten.map(([text, feedback]) => ({ text, feedback })), i % 4)
  return { id: k.id, vorlage: k.vorlage, schwierigkeit: k.s, themaId: k.themaId, stufe: k.stufe, frage: k.frage, bild: k.bild ?? null, mischen: false, hinweise: k.hinweise, erklaerung: erkl, antworten: l, richtig: l.findIndex((x) => x.text === antworten[0][0]) }
}
function term(k: Kopf, richtig: string, fehler: [string, string][], weg: string, tipp: string): Aufgabe {
  return {
    id: k.id, vorlage: k.vorlage, schwierigkeit: k.s, themaId: k.themaId, stufe: k.stufe, frage: k.frage, bild: null, mischen: false, hinweise: k.hinweise, erklaerung: erkl, antworten: [{ text: richtig, feedback: weg }], richtig: 0,
    zahl: { wert: 0, gesamt: -1, nenner: -1, restZahl: -1, stellen: 10, etikett: 'Term:', weg, rueck: { gesamt: '', nenner: '', rest: '', sonst: '' }, fehler: [], term: { richtig, fehler: fehler.filter(([t], i, l) => t !== richtig && l.findIndex(([x]) => x === t) === i).map(([t, text]) => ({ term: t, text })), tipp } },
  }
}
function zahl(k: Kopf, etikett: string, wert: number, fehler: [number, string][], weg: string): Aufgabe {
  const a = schwerZahl({ id: k.id, vorlage: k.vorlage, schw: k.s, themaId: k.themaId, stufe: k.stufe, frage: k.frage, etikett, wert, fehler: fehler.filter(([w]) => w !== wert && w > 0 && Number.isInteger(w)).map(([w, text]) => ({ wert: w, text })), weg, hinweise: k.hinweise, erklaerung: erkl! })
  return { ...a, bild: k.bild ?? null, zahl: { ...a.zahl!, stellen: 4 } }
}
/** Der Bruch aus Karten: Zähler und Nenner beginnen am selben Rand */
function bruchSvg(L: string, p: number, q: number): NonNullable<Aufgabe['bild']> {
  const k = 40, g = 8, x0 = 84, breit = x0 + p * (k + g) + 6
  const t = (x: number, y: number, s: string, f: number, anker = 'middle') => `<text x="${x}" y="${y}" font-size="${f}" font-weight="800" text-anchor="${anker}" fill="#1f2a44" font-family="sans-serif">${s}</text>`
  const reihe = (n: number, y: number, farbe: string) => Array.from({ length: n }, (_, i) => `<rect x="${x0 + i * (k + g)}" y="${y}" width="${k}" height="44" rx="8" fill="#ffffff" stroke="${farbe}" stroke-width="3"/>${t(x0 + i * (k + g) + k / 2, y + 30, L, 24)}`).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breit} 126" width="${breit}" height="126">${t(6, 34, 'Zähler', 18, 'start')}${t(6, 104, 'Nenner', 18, 'start')}${reihe(p, 6, '#2aa9bd')}<line x1="${x0}" y1="63" x2="${breit - 14}" y2="63" stroke="#1f2a44" stroke-width="4"/>${reihe(q, 76, '#e08a2e')}</svg>`
  return { svg, alt: `Ein Bruch aus Karten. Im Zähler steht ${p}-mal ${L}, im Nenner ${q}-mal ${L}.` }
}
const PAAR = (L: string) => `Nimm Paare weg. Wie viele ${L} verschwinden im Zähler?`
const MEHR = 'Beim Teilen verschwinden Buchstaben. Es werden nicht mehr.'

/* ═══════ Vorlage 1: «Ausschreiben und kürzen» ═══════ */
export function potenzKuerzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const vorlage = 'potenz-kuerzen', alle = { vorlage, themaId, stufe }
  const bleibt = (p: number, q: number, L: string): [number, string][] => [[p, `So viele ${L} stehen am Anfang im Zähler. Wie viele davon verschwinden?`], [q, `So viele ${L} stehen im Nenner. Gefragt ist, was im Zähler bleibt.`], [p + q, MEHR], [p / q, `Hier teilst du nicht die Hochzahlen. ${PAAR(L)}`]]
  const weg = (p: number, q: number, L: string) => `Von ${p} ${L} im Zähler fallen ${q} weg: ${p} − ${q} = ${p - q}.`
  const leicht = paare(4, 7, JE, 1).map(({ p, q, L }, i) => zahl({ ...alle, id: `${vorlage}-1-${i}-${L}-${p}-${q}`, s: 1, frage: `Das Bild zeigt ${pot(L, p)} : ${pot(L, q)} als Bruch. Du kürzt so weit wie möglich. Wie viele ${L} bleiben im Zähler?`, bild: bruchSvg(L, p, q), hinweise: [`Schau im Bild, welche ${L} genau untereinander liegen.`, ...hinweise(L, p).slice(1)] }, 'Anzahl:', p - q, bleibt(p, q, L), weg(p, q, L)))
  const mittel = paare(5, 10, JE, 4).map(({ p, q, L }, i) => zahl({ ...alle, id: `${vorlage}-2-${i}-${L}-${p}-${q}`, s: 2, frage: `Du schreibst ${pot(L, p)} : ${pot(L, q)} als Bruch und kürzt. Wie oft steht ${L} noch da?`, hinweise: hinweise(L, p) }, 'So oft:', p - q, bleibt(p, q, L), weg(p, q, L)))
  const plan: [number, number, number][] = [[2, 6, 2], [3, 6, 4], [2, 7, 2], [5, 5, 3], [2, 8, 5], [3, 5, 2], [10, 7, 4], [4, 6, 4], [2, 9, 3], [6, 8, 6], [3, 8, 5], [2, 9, 5], [5, 9, 6], [4, 7, 4]]
  const schwer = plan.map(([x, p, q], i) => {
    const L = L5(i), r = p - q, e = x ** r
    return zahl({ ...alle, id: `${vorlage}-3-${i}-${L}-${x}-${p}-${q}`, s: 3, frage: `Für ${L} = ${x}: Wie viel ist ${pot(L, p)} : ${pot(L, q)}?`, hinweise: ['Musst du wirklich mit den grossen Zahlen rechnen? Was kannst du vorher tun?', `Jedes ${L} im Nenner nimmt ein ${L} im Zähler weg. Setze die Zahl erst danach ein.`, `Im Zähler stehen ${ZAHLWORT[p]} ${L}.`] }, 'Ergebnis:', e,
      [[x * r, `Was übrig bleibt, ist eine Kette mit ⋅. Schreibe sie auf.`], [x ** (r + 1), `Es bleibt ein ${L} weniger übrig.`], [r === 1 ? 0 : x ** (r - 1), `Es bleibt noch ein ${L} mehr übrig.`], [r, `So oft steht ${L} noch da. Setze jetzt ${x} ein.`]], `${pot(L, p)} : ${pot(L, q)} = ${pot(L, r)}, und ${pot(x, r)} = ${e}.`)
  })
  return [...leicht, ...mittel, ...schwer]
}

/** Zahlen vor den Buchstaben: Die Teilung geht auf, und Teilen und Abziehen geben nicht dasselbe */
const ZAHLEN: [number, number][] = [[12, 3], [10, 2], [8, 4], [15, 5], [6, 2], [20, 4], [18, 3], [14, 7], [12, 4], [16, 8], [24, 6], [16, 2], [21, 3], [10, 5]]

/* ═══════ Vorlage 2: «Als eine Potenz» ═══════ */
export function potenzTeilenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const vorlage = 'potenz-teilen', alle = { vorlage, themaId, stufe }
  const weg = (p: number, q: number, L: string) => `Es fallen ${q} Paare weg: ${p} − ${q} = ${p - q}, also ${pot(L, p - q)}.`
  const leicht = paare(5, 8, JE, 2).map(({ p, q, L }, i) => auswahl({ ...alle, id: `${vorlage}-1-${i}-${L}-${p}-${q}`, s: 1, frage: `${pot(L, p)} : ${pot(L, q)} ist gleich …`, hinweise: hinweise(L, p) }, [
    [pot(L, p - q), weg(p, q, L)],
    p % q === 0 && p / q > 1 ? [pot(L, p / q), `Hier wurden die Hochzahlen geteilt. ${PAAR(L)}`] : [pot(L, q), `So viele ${L} fallen weg. Wie viele bleiben im Zähler?`],
    [pot(L, p + q), `Hier wurden die Hochzahlen zusammengezählt. ${MEHR}`],
    [`${p - q}${L}`, `Das ist eine Summe. Zwischen den ${L}, die übrig bleiben, steht aber ⋅.`],
  ], i))
  const mittel = paare(5, 11, JE, 6).map(({ p, q, L }, i) => term({ ...alle, id: `${vorlage}-2-${i}-${L}-${p}-${q}`, s: 2, frage: `Schreibe als eine Potenz: ${pot(L, p)} : ${pot(L, q)}`, hinweise: hinweise(L, p) }, pot(L, p - q),
    [...(p % q === 0 ? [[pot(L, p / q), `Hier hast du die Hochzahlen geteilt. ${PAAR(L)}`] as [string, string]] : []), [pot(L, p + q), MEHR], [`${p - q}${L}`, `Das ist eine Summe. Zwischen den ${L}, die übrig bleiben, steht aber ⋅.`], [pot(L, q), `So viele ${L} fallen weg. Wie viele bleiben im Zähler?`]], weg(p, q, L), PAAR(L)))
  const schwer = paare(4, 9, JE, 3).map(({ p, q, L }, i) => {
    const [k, l] = ZAHLEN[i], r = p - q, m = k / l, T = `${k}${pot(L, p)} : (${l}${pot(L, q)})`
    return term({ ...alle, id: `${vorlage}-3-${i}-${L}-${k}-${l}-${p}-${q}`, s: 3, frage: `Vereinfache: ${T}`, hinweise: ['Wie sieht die Rechnung als Bruch aus, wenn du alles ausschreibst?', `Teile zuerst die Zahlen. Jedes ${L} im Nenner nimmt dann ein ${L} im Zähler weg.`, `Im Zähler stehen die ${k} und ${ZAHLWORT[p]} ${L}.`] }, `${m}${pot(L, r)}`,
      [[`${k - l}${pot(L, r)}`, 'Die Hochzahl stimmt. Die Zahlen davor teilst du, du ziehst sie nicht ab.'], [pot(L, r), 'Die Hochzahl stimmt. Teile noch die Zahlen davor.'], [`${m}${pot(L, p + q)}`, MEHR], ...(p % q === 0 ? [[`${m}${pot(L, p / q)}`, `Die Zahl stimmt. Die Hochzahlen teilst du aber nicht. ${PAAR(L)}`] as [string, string]] : []), [`${k}${pot(L, r)}`, 'Die Hochzahl stimmt. Teile noch die Zahlen davor.']],
      `${k} : ${l} = ${m} und ${pot(L, p)} : ${pot(L, q)} = ${pot(L, r)}.`, `Teile die Zahlen, und nimm bei den ${L} Paare weg.`)
  })
  return [...leicht, ...mittel, ...schwer]
}

/* ═══════ Vorlage 3: «Prüfen und ergänzen» ═══════ */
export function potenzErgaenzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const vorlage = 'potenz-ergaenzen', alle = { vorlage, themaId, stufe }
  const JA = 'Ja, das stimmt.', GETEILT = 'Nein, die Hochzahlen wurden geteilt.', PLUS = 'Nein, die Hochzahlen wurden zusammengezählt.', SUMME = 'Nein, das ist eine Summe statt einer Potenz.'
  const teilbar = paare(6, 10, 8, 2, (p, q) => p % q === 0), rest = paare(5, 9, 10, 5)
  const leicht = Array.from({ length: JE }, (_, i) => {
    const art = i % 4, { p, q, L } = art === 1 ? teilbar[i >> 2] : rest[i - ((i + 2) >> 2)]
    const da = [pot(L, p - q), pot(L, p / q), pot(L, p + q), `${p - q}${L}`][art], T = `${pot(L, p)} : ${pot(L, q)}`
    const l = [JA, GETEILT, PLUS, SUMME].map((text, k): [string, string] => [text, k === art ? (art === 0 ? `Es fallen ${q} Paare weg, ${p - q} ${L} bleiben.` : `Richtig ist ${pot(L, p - q)}, denn ${p} − ${q} = ${p - q}.`)
      : k === 0 ? `Zähle nach: Im Zähler stehen ${p} ${L}, im Nenner ${q}. Wie viele bleiben?` : art === 0 ? `Schreibe die Rechnung als Bruch und nimm Paare weg. Wie viele ${L} bleiben?` : k === 1 ? `Geteilt wäre es ${p} : ${q}. Vergleiche mit ${da}.` : k === 2 ? `Zusammengezählt wären es ${p} + ${q}. Vergleiche mit ${da}.` : `Eine Summe wäre zum Beispiel 3${L}. Bei ${da} steht die Zahl als Hochzahl.`])
    return auswahl({ ...alle, id: `${vorlage}-1-${i}-${L}-${p}-${q}`, s: 1, frage: `${NAMEN[i % 4]} sagt: «${T} = ${da}». Stimmt das?`, hinweise: hinweise(L, p) }, [l[art], ...l.filter((_, k) => k !== art)], (i * 3) % 4 + (i >> 2))
  })
  const mittel = paare(5, 12, JE, 8).map(({ p, q, L }, i) => zahl({ ...alle, id: `${vorlage}-2-${i}-${L}-${p}-${q}`, s: 2, frage: `Welche Hochzahl fehlt? ${pot(L, p)} : ${L}^__ = ${pot(L, p - q)}`, hinweise: [`Wie viele ${L} stehen am Anfang da, wie viele am Schluss?`, hinweise(L, p)[1], `Am Anfang stehen ${ZAHLWORT[p]} ${L} im Zähler.`] }, 'Hochzahl:', q, [[p - q, `So viele ${L} bleiben übrig. Gefragt ist, wie viele im Nenner stehen.`], [2 * p - q, MEHR], [p / (p - q), `Hier teilst du nicht die Hochzahlen. Wie viele ${L} sind verschwunden?`]], `Aus ${p} ${L} werden ${p - q}: ${p} − ${q} = ${p - q}.`))
  const plan: [number, number, number][] = [[2, 4, 3], [3, 5, 2], [5, 2, 4], [4, 4, 3], [2, 6, 5], [6, 3, 4], [3, 3, 2], [1, 6, 3], [7, 2, 5], [4, 5, 7], [2, 5, 4], [5, 1, 2], [6, 5, 8], [3, 6, 4]]
  const schwer = plan.map(([s, x, y], i) => {
    const L = L5(i + 1), r = s + x - y, einzeln = s === 1 || x === 1
    return term({ ...alle, id: `${vorlage}-3-${i}-${L}-${s}-${x}-${y}`, s: 3, frage: `Vereinfache: ${pot(L, s)} ⋅ ${pot(L, x)} : ${pot(L, y)}`, hinweise: [`Rechne der Reihe nach. Wie oft steht ${L} im Zähler, wenn du die ersten beiden Teile zusammennimmst?`, hinweise(L, 2)[1], einzeln ? `Ein ${L} ohne Hochzahl zählt als eines.` : `Der erste Teil bringt ${ZAHLWORT[s]} ${L} in den Zähler.`] }, pot(L, r),
      [[pot(L, s + x), 'Das ist erst der Zähler. Es fehlt noch der letzte Teil der Rechnung.'], [pot(L, s + x + y), `Bei : verschwinden ${L}, sie kommen nicht dazu.`], ...(s * x > y ? [[pot(L, s * x - y), 'Bei ⋅ zählst du die Hochzahlen zusammen.'] as [string, string]] : []), [`${r}${L}`, `Das ist eine Summe. Zwischen den ${L}, die übrig bleiben, steht aber ⋅.`]],
      `${s} + ${x} = ${s + x} und ${s + x} − ${y} = ${r}, also ${pot(L, r)}.`, `Rechne zuerst ${pot(L, s)} ⋅ ${pot(L, x)}. Nimm danach Paare weg.`)
  })
  return [...leicht, ...mittel, ...schwer]
}
