/* «Teilbarkeit und Primzahlen», Level 3: Die Quersumme hilft (docs/STUFENPLAN-TEILBARKEIT.md). */
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { fehler, mische, sammle, wk, zk, type TErzeuger } from './teilerBau'
import { findeZahlen, quersumme, SPALTEN } from './teilerSpiel'
import { inReihe, liste, REGEL, sortiert, T } from './teilerStufe2'

const ggt = (a: number, b: number): number => (b ? ggt(b, a % b) : a)
const kgv = (a: number, b: number) => (a * b) / ggt(a, b)
const ziffern = (n: number) => String(n).split('').map(Number)
const summe = (l: number[]) => l.reduce((a, b) => a + b, 0)

/* ---------- Gemeinsame Schritte der Erklärungen ---------- */
const einsBleibt: ErkKarte = zk(
  'Ein Hunderter', '100 = 99 + □. Was fehlt?', 'Fehlendes Stück:', 1, 'Zähle von 99 bis 100.',
  'Von 100 bleibt 1 übrig, wenn du 99 wegnimmst. Von 10 bleibt 1 übrig, wenn du 9 wegnimmst. 99 und 9 sind durch 9 und durch 3 teilbar.', { art: 'eins' })
/** Pro Plättchen bleibt 1 übrig: Alle zusammen sind die Quersumme */
const reste = (l: number[], danach: string): ErkKarte => {
  const da = l.filter((x) => x >= 0)
  return zk('Die Plättchen sammeln', `Pro Plättchen bleibt 1 übrig. Rechne ${da.join(' + ')}.`, 'Zusammen:', summe(da), 'Zähle alle Plättchen in der Tafel.', danach, { art: 'tafel', stellen: l, sammeln: true })
}
const naechste = (s: number, d: number, danach: string): ErkKarte => {
  const a = Math.floor(s / d) * d
  return zk(`Die ${d}er-Reihe`, `Welche Zahl der ${d}er-Reihe kommt nach ${s}?`, 'Nächste Zahl:', a + d, `Zähle in ${d}er-Schritten, bis du über ${s} bist.`, danach, { art: 'zwischen', a, b: a + d, x: s })
}
/** Zweimal halbieren, danach zeigt sich, ob es ein drittes Mal geht */
function halb(n: number): ErkKarte {
  const h = n / 2
  if (h % 2) return zk('Halbieren', `Halbiere ${n}. Was kommt heraus?`, 'Hälfte:', h, 'Halbiere zuerst die Zehner und dann die Einer.', `${h} ist ungerade. Nochmals halbieren geht nicht auf. Also ist ${n} nicht durch 8 teilbar.`, { art: 'haelften', zahlen: [n, h] })
  const v = h / 2, gut = v % 2 === 0
  return zk('Zweimal halbieren', `Halbiere ${n} zweimal. Was kommt heraus?`, 'Ergebnis:', v, `Die erste Hälfte ist ${h}. Halbiere noch einmal.`, gut ? `${v} ist gerade. Es geht noch ein drittes Mal auf. Also ist ${n} durch 8 teilbar.` : `${v} ist ungerade. Ein drittes Mal geht es nicht auf. Also ist ${n} nicht durch 8 teilbar.`, { art: 'haelften', zahlen: gut ? [n, h, v, v / 2] : [n, h, v] })
}
/** Eine Regel an einer Zahl ausprobieren */
export function regelKarte(n: number, d: number): ErkKarte {
  const gut = n % d === 0, e = n % 10, q = quersumme(n)
  if (d === 8 && n % 2 === 0) return halb(n)
  if (d === 3 || d === 9) return zk('Die Quersumme', `Rechne die Quersumme von ${n}: ${ziffern(n).join(' + ')}.`, 'Quersumme:', q, 'Addiere alle Ziffern der Zahl.', `${q} ist ${gut ? '' : 'nicht '}durch ${d} teilbar, also auch ${n}${gut ? '' : ' nicht'}.`, { art: 'tafel', stellen: ziffern(n), sammeln: true })
  const hinten = d === 4 ? 2 : 1, stueck = n % 100
  return wk(hinten === 2 ? 'Die letzten zwei Ziffern' : 'Die letzte Ziffer', `Ist ${n} durch ${d} teilbar?`, ['ja', 'nein'], gut ? 'ja' : 'nein', REGEL[d === 8 ? 2 : d], hinten === 2 ? `${stueck} ist ${gut ? '' : 'nicht '}durch 4 teilbar, also auch ${n}${gut ? '' : ' nicht'}.` : `${n} endet auf ${e}. ${gut ? 'Es geht auf.' : 'Es geht nicht auf.'}`, { art: 'ziffern', zahl: n, hinten })
}
const lampen = (a: number, b: number): ErkKarte => zk(
  'Zwei Lampen', `Eine Lampe leuchtet bei der ${a}er-Reihe, eine bei der ${b}er-Reihe. Bei welcher Zahl leuchten zum ersten Mal beide?`, 'Zahl:', kgv(a, b), `Geh die ${b}er-Reihe durch. Welche Zahl liegt auch in der ${a}er-Reihe?`,
  `Beide leuchten bei jeder Zahl der ${kgv(a, b)}er-Reihe. Eine Zahl, die durch ${a} und durch ${b} teilbar ist, ist also auch durch ${kgv(a, b)} teilbar.`, { art: 'lampen', a, b, ziel: kgv(a, b) })
/** So rechnet man m ⋅ k im Kopf */
const malTipp = (m: number, k: number) => (k % 10 === 0 ? `Rechne zuerst ${m} ⋅ ${k / 10} und hänge dann eine Null an.` : m > 10 ? `Zerlege ${m} in Zehner und Einer.` : `Zerlege ${k} in Zehner und Einer.`)
/** Warum n nicht durch d teilbar ist: eine Frage, die auf die Regel zeigt */
function grund(n: number, d: number): string {
  const q = quersumme(n)
  if (d === 3 || d === 9) return `${n} hat die Quersumme ${q}. Ist ${q} durch ${d} teilbar?`
  if (d === 4) return `Prüfe die letzten zwei Ziffern von ${n}: Ist ${n % 100} durch 4 teilbar?`
  if (d === 8) return n % 2 ? `${n} ist ungerade. Gibt es ungerade Zahlen in der 8er-Reihe?` : `${n} ist gerade. Halbiere dreimal. Geht es jedes Mal auf?`
  if (d === 6) return n % 2 ? `${n} ist ungerade. Gibt es ungerade Zahlen in der 6er-Reihe?` : `${n} ist gerade. Aber ist die Quersumme ${q} durch 3 teilbar?`
  if (d === 5) return `${n} endet auf ${n % 10}. Endet eine Zahl der 5er-Reihe so?`
  return `${n} endet auf ${n % 10}. Ist ${n % 10} gerade?`
}

/* ═══════ 1. Plättchen in der Stellentafel ═══════ */
const WERT = [1000, 100, 10, 1]
const tafel: TErzeuger = (s) => sammle(9900 + s, (z, i) => {
  if (s === 1) {
    const n = von(z, 111, 888), l = ziffern(n), q = summe(l), d = i % 4 === 3 ? 3 : 9, gut = i % 2 === 1
    if (l.includes(0) || q > 18 || q < 5 || (n % d === 0) !== gut) return null
    return {
      schluessel: `${n}|${d}`, frage: `Lege ${n} in die Stellentafel. Wie viele Plättchen brauchst du? Ist ${n} durch ${d} teilbar?`, spiel: { art: 'tTafel', zahl: n, teiler: d },
      weg: `Es sind ${q} Plättchen, denn die Quersumme ist ${q}. ${q} ist ${gut ? '' : 'nicht '}durch ${d} teilbar, also auch ${n}${gut ? '' : ' nicht'}.`,
      hinweise: ['Wie viele Plättchen gehören in jede Spalte?', `Die Anzahl Plättchen ist die Quersumme. Ist sie durch ${d} teilbar, dann ist es auch die Zahl.`, `Beginne bei den Hundertern: Dort ${l[0] === 1 ? 'liegt 1 Plättchen' : `liegen ${l[0]} Plättchen`}.`],
      schritte: () => [einsBleibt, reste(l, `Zusammen sind es ${q}. Das ist die Quersumme von ${n}.`), { ...inReihe(q, d), titel: 'Die Quersumme prüfen' }],
    }
  }
  if (s === 2) {
    const n = von(z, 111, 888), l = ziffern(n), q = summe(l), d = i % 5 === 4 ? 3 : 9, w = d - (q % d)
    if (l.includes(0) || q > 17 || q % d === 0 || w === q) return null
    return {
      schluessel: `${n}|${d}`, frage: `In der Stellentafel liegt ${n}. Wie viele Plättchen musst du mindestens dazulegen, damit die Zahl durch ${d} teilbar ist?`,
      spiel: { art: 'tZahlen', tafel: { stellen: l }, tipp: `Zähle zuerst alle Plättchen. Welche Zahl der ${d}er-Reihe kommt danach?`, felder: [{ name: 'Plättchen dazu', wert: w, einheit: '', fehler: fehler(w, [
        [q, `So viele Plättchen liegen schon da. Gesucht ist, wie viele dazukommen.`], ...[1, 2, 3].map((k): [number, string] => [w + k * d, 'Das geht auch, aber es geht mit weniger Plättchen.']),
        [q % d, `Das ist der Rest beim Teilen durch ${d}. Wie viel fehlt bis zur nächsten Zahl der ${d}er-Reihe?`],
      ]) }] },
      weg: `Es liegen ${q} Plättchen da. Die nächste Zahl der ${d}er-Reihe ist ${q + w}. ${q} + ${w} = ${q + w}.`,
      hinweise: ['Wie viele Plättchen liegen schon in der Tafel?', `Die Anzahl Plättchen ist die Quersumme. Sie muss durch ${d} teilbar sein.`, `Zähle zuerst die Plättchen, die schon da sind: ${l.join(' + ')}.`],
      schritte: () => [einsBleibt, reste(l, `Zusammen sind es ${q}. Das ist die Quersumme von ${n}.`), naechste(q, d, `${q + w} ist die nächste. So viele Plättchen müssen es am Schluss sein.`)],
    }
  }
  const stellen = von(z, 0, 2) ? 3 : 4, l = Array.from({ length: stellen }, () => von(z, 1, 7)), a = von(z, 0, stellen - 2), b = von(z, a + 1, stellen - 1), k = von(z, 1, 3)
  if (l[a] <= k || l[b] + k > 9) return null
  const namen = SPALTEN.slice(4 - stellen), werte = WERT.slice(4 - stellen), n = Number(l.join('')), neu = l.map((x, j) => (j === a ? x - k : j === b ? x + k : x)), m = Number(neu.join('')), u = n - m, wer = k === 1 ? '1 Plättchen wandert' : `${k} Plättchen wandern`
  return {
    schluessel: `${n}|${a}|${b}|${k}`, frage: `In der Stellentafel liegt ${T(n)}. ${wer} von den ${namen[a]}n zu den ${namen[b]}n. Wie heisst die neue Zahl? Um wie viel ist sie kleiner?`,
    spiel: { art: 'tZahlen', tafel: { stellen: l, wandern: { von: a, zu: b, k } }, tipp: 'Schau die zwei Spalten noch einmal genau an.', felder: [
      { name: 'Neue Zahl', wert: m, einheit: '', fehler: fehler(m, [[n - k * werte[a], `Bei den ${namen[a]}n stimmt es. Was ändert sich bei den ${namen[b]}n?`], [n + k * werte[b], `Bei den ${namen[b]}n stimmt es. Was ändert sich bei den ${namen[a]}n?`], [n, 'Das ist die alte Zahl.']]) },
      { name: 'Kleiner um', wert: u, einheit: '', fehler: fehler(u, [[k, 'Das ist die Anzahl Plättchen. Vergleiche die zwei Zahlen.'], [k * werte[a], `Bei den ${namen[b]}n ${k === 1 ? 'kommt 1 Plättchen' : `kommen ${k} Plättchen`} dazu. Hast du das mitgezählt?`]]) },
    ] },
    weg: `Die neue Zahl ist ${T(m)}. ${T(n)} − ${T(m)} = ${T(u)}.`,
    hinweise: ['Welche zwei Ziffern ändern sich?', 'Lies die neue Zahl aus der Tafel ab. Subtrahiere sie von der alten Zahl.', `Beginne bei den ${namen[a]}n: Rechne ${l[a]} − ${k}.`],
    schritte: () => [
      zk('Was ist ein Plättchen wert?', `Ein Plättchen bei den ${namen[a]}n ist ${T(werte[a])} wert, bei den ${namen[b]}n nur ${werte[b]}. Wie gross ist der Unterschied?`, 'Unterschied:', werte[a] - werte[b], `Subtrahiere ${werte[b]} von ${T(werte[a])}.`, `Jedes Plättchen, das wandert, macht die Zahl um ${werte[a] - werte[b]} kleiner.`, { art: 'tafel', stellen: l, wandern: { von: a, zu: b, k } }),
      wk('Und die Quersumme?', 'Ändert sich die Anzahl Plättchen in der Tafel?', ['ja', 'nein'], 'nein', 'Kommt ein Plättchen dazu oder geht eines weg?', `Die Quersumme bleibt gleich. ${werte[a] - werte[b]} ist durch 9 teilbar. Darum bleibt auch der Rest beim Teilen durch 9 gleich.`, { art: 'tafel', stellen: neu, sammeln: true }),
    ],
  }
})

/* ═══════ 2. Geheime Ziffer ═══════ */
const geheim: TErzeuger = (s) => sammle(10000 + s, (z, i) => {
  if (s === 3) {
    const a = von(z, 1, 9), b = von(z, 0, 9), muster = i % 2 ? `${a}□${b}□` : `${a}${b}□□`, sp = { art: 'tFinde' as const, muster, teiler: [5, 9] as [number, number] }, gut = findeZahlen(sp), q = a + b, zeige = `${a}'${muster.slice(1)}`
    if (gut.length !== 2) return null
    return {
      schluessel: muster, frage: `${zeige} ist durch 5 und durch 9 teilbar. Finde beide Zahlen.`, spiel: sp,
      weg: `Am Schluss steht 0 oder 5. Die Quersumme muss durch 9 teilbar sein. Das geht mit ${T(gut[0])} und ${T(gut[1])}.`,
      hinweise: ['Welche Regel sagt etwas über die letzte Ziffer?', `${REGEL[5]} ${REGEL[9]}`, `Setze zuerst hinten eine 0 ein. Rechne dann ${a} + ${b} + 0.`],
      schritte: () => [
        wk('Die letzte Ziffer', `${zeige} ist durch 5 teilbar. Was kann am Schluss stehen?`, ['nur 5', '0 oder 5', 'jede Ziffer'], '0 oder 5', 'Denk an die 5er-Reihe. Wie enden diese Zahlen?', 'Es gibt zwei Fälle. Wir beginnen mit der 0.', { art: 'tafel', stellen: muster.split('').map((x) => (x === '□' ? -1 : Number(x))) }),
        zk('Mit 0 am Schluss', `Rechne die Quersumme ohne die fehlende Ziffer: ${a} + ${b} + 0.`, 'Zusammen:', q, 'Addiere die Ziffern, die du kennst.', 'Die fehlende Ziffer ergänzt bis zu einer Zahl der 9er-Reihe.', { art: 'tafel', stellen: [...muster.slice(0, 3).split('').map((x) => (x === '□' ? -1 : Number(x))), 0], sammeln: true }),
        naechste(q, 9, `Ergänze von ${q} bis zu dieser Zahl. Mit 5 am Schluss gehst du gleich vor.`),
      ],
    }
  }
  const l = ziffern(von(z, 101, 999)), wo = s === 1 ? von(z, 0, 2) : von(z, 1, 2), da = l.filter((_, j) => j !== wo), q = summe(da), mit = (x: number) => Number(l.map((y, j) => (j === wo ? x : y)).join('')), zeige = l.map((x, j) => (j === wo ? '□' : x)).join(''), stellen = l.map((x, j) => (j === wo ? -1 : x))
  if (da.includes(0) || q < 2) return null
  if (s === 1) {
    const w = 9 - (q % 9)
    if (q % 9 === 0 || q <= w) return null
    return {
      schluessel: zeige, frage: `${zeige} ist durch 9 teilbar. Welche Ziffer steht im Kästchen?`,
      spiel: { art: 'tZahlen', tipp: 'Es ist eine einzige Ziffer. Setze sie ein und rechne die Quersumme.', felder: [{ name: 'Ziffer', wert: w, einheit: '', fehler: [w + 1, w - 1, ...Array.from({ length: 10 }, (_, k) => k)].filter((x, k, a) => x !== w && x >= (wo ? 0 : 1) && x < 10 && a.indexOf(x) === k).map((x) => ({ wert: x, text: `${mit(x)} hat die Quersumme ${q + x}. Ist ${q + x} durch 9 teilbar?` })) }] },
      weg: `${da.join(' + ')} + ${w} = ${q + w}. ${q + w} ist durch 9 teilbar, also auch ${mit(w)}.`,
      hinweise: ['Was weisst du über die Quersumme dieser Zahl?', REGEL[9], `Addiere die Ziffern, die du siehst: ${da.join(' + ')}.`],
      schritte: () => [einsBleibt, reste(stellen, `Zusammen sind es ${q}. Die geheime Ziffer kommt noch dazu.`), naechste(q, 9, `Die Quersumme muss diese Zahl sein. Ergänze von ${q} aus.`)],
    }
  }
  const d = i % 5 === 4 ? 9 : 3, gut = ZIFFERN.filter((x) => mit(x) % d === 0), probe = gut.includes(0) ? 1 : 0
  if (gut.length < 2) return null
  return {
    schluessel: `${zeige}|${d}`, frage: `${zeige} ist durch ${d} teilbar. Tippe alle Ziffern an, die ins Kästchen passen.`,
    spiel: { art: 'tWaehlen', mehr: 'Deine Ziffern stimmen. Es gibt aber noch mehr.', karten: ZIFFERN.map((x) => ({ text: String(x), gut: gut.includes(x), tipp: gut.includes(x) ? '' : `${mit(x)} hat die Quersumme ${quersumme(mit(x))}. Ist ${quersumme(mit(x))} durch ${d} teilbar?` })) },
    weg: `Die Quersumme muss durch ${d} teilbar sein. Es passen ${liste(gut)}.`,
    hinweise: ['Was weisst du über die Quersumme dieser Zahl?', REGEL[d], `Addiere zuerst die Ziffern, die du siehst: ${da.join(' + ')}.`],
    schritte: () => [
      einsBleibt, reste(stellen, `Zusammen sind es ${q}. Die geheime Ziffer kommt noch dazu.`),
      wk('Eine Ziffer ausprobieren', `Setze ${probe} ein. Dann ist die Quersumme ${q + probe}. Ist ${q + probe} durch ${d} teilbar?`, ['ja', 'nein'], 'nein', `Zähle in ${d}er-Schritten. Triffst du ${q + probe}?`, `Mit ${probe} geht es nicht. Probiere so jede Ziffer aus.`, { art: 'zwischen', a: Math.floor((q + probe) / d) * d, b: Math.floor((q + probe) / d) * d + d, x: q + probe }),
    ],
  }
})
const ZIFFERN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

/* ═══════ 3. Doppeltor. Nur Tore ohne gemeinsamen Teiler: Dann darf man multiplizieren ═══════ */
const TORE: [number, number][] = [[2, 3], [2, 9], [3, 5], [3, 4], [4, 5], [5, 9], [4, 9], [3, 8]]
const tore: TErzeuger = (s) => sammle(10100 + s, (z, i) => {
  if (s === 1) {
    const [a, b] = TORE[i % 7], k = a * b, n = k * von(z, 2, Math.floor(200 / k))
    const falsch = [...mische(z, [4, 5, 6, 8, 9, 10, 12, 15]), 7, 20].filter((x) => n % x !== 0 && x !== k)
    const drei = sortiert([...new Set([...(n % (a + b) ? [a + b] : []), ...falsch])].slice(0, 3))
    if (drei.length < 3) return null
    const tipp = (x: number) => { const v = Math.floor(n / x) * x; return [2, 3, 5, 9].includes(x) ? grund(n, x) : `${n} liegt zwischen ${v} und ${v + x}. Also liegt ${n} nicht in der ${x}er-Reihe.` }
    const antworten = sortiert([k, ...drei]), weg = `Eine Zahl, die durch ${a} und durch ${b} teilbar ist, ist auch durch ${k} teilbar. ${n} ÷ ${k} = ${n / k}.`
    if (drei.some((x) => tipp(x).match(/\d+/g)!.includes(String(k)))) return null
    return {
      schluessel: `${n}|${k}`, frage: `${n} kommt durch das Tor ${a} und durch das Tor ${b}. Durch welche Zahl ist ${n} also auch teilbar?`,
      wahl: { antworten: antworten.map((x) => ({ text: String(x), feedback: x === k ? weg : tipp(x) })), richtig: antworten.indexOf(k), tipp: `Welche Zahl liegt in der ${a}er-Reihe und in der ${b}er-Reihe?` }, weg,
      hinweise: ['Welche Zahlen kommen durch beide Tore?', `Suche die kleinste Zahl, die in der ${a}er-Reihe und in der ${b}er-Reihe liegt.`, `Beginne mit der ${b}er-Reihe. Ist ${b} auch durch ${a} teilbar? Prüfe dann die nächste Zahl der Reihe.`],
      schritte: () => [regelKarte(n, b), lampen(a, b)],
    }
  }
  if (s === 2) {
    const [a, b] = TORE[[0, 0, 1, 2, 3][i % 5]], k = a * b, anzahl = von(z, 2, 3), wurf = () => von(z, 51, 299)
    const l: number[] = [], hole = (wie: (n: number) => boolean, m: number) => { for (let t = 0; t < 900 && m; t++) { const n = wurf(); if (wie(n) && !l.includes(n)) { l.push(n); m-- } } }
    hole((n) => n % k === 0, anzahl); hole((n) => n % a === 0 && n % b !== 0, 3 - Math.floor(anzahl / 2)); hole((n) => n % b === 0 && n % a !== 0, 6 - l.length)
    if (l.length < 6) return null
    const zahlen = mische(z, l), gut = sortiert(l.filter((n) => n % k === 0)), start = zahlen.find((n) => n % k)!
    const tipp = (n: number) => { const f = n % a ? a : b, g = f === a ? b : a; return `${n} ist durch ${g} teilbar. Kommt ${n} auch durch das Tor ${f}?` }
    const regel = k === 6 ? REGEL[6] : `Eine Zahl ist durch ${k} teilbar, wenn sie durch ${a} und durch ${b} teilbar ist.`
    return {
      schluessel: `${k}|${sortiert(l)}`, frage: `Welche Zahlen sind durch ${k} teilbar? Tippe alle an.`,
      spiel: { art: 'tWaehlen', mehr: 'Deine Zahlen stimmen. Es gibt aber noch mehr.', karten: zahlen.map((n) => ({ text: String(n), gut: n % k === 0, tipp: n % k ? tipp(n) : '' })) },
      weg: `${regel} Es passen ${liste(gut)}.`,
      hinweise: ['Welche zwei Regeln müssen beide stimmen?', regel, `Beginne mit ${start}. Ist die Zahl durch ${a} teilbar? Und durch ${b}?`],
      schritte: () => [lampen(a, b), regelKarte(start, a), regelKarte(start, b)],
    }
  }
  const [a, b] = TORE[i % 8], k = a * b, sorte = i % 5, g = 100 * von(z, 2, 8), w = sorte === 0 ? Math.ceil(100 / k) * k : sorte === 1 ? Math.floor(999 / k) * k : (Math.floor(g / k) + 1) * k
  const klein = sorte !== 1, r = klein ? 1 : -1, grenze = sorte === 0 ? 99 : sorte === 1 ? 1000 : g, halt = klein ? Math.floor(grenze / b) * b : 1000 - (1000 % b) + (1000 % b ? b : 0), wort = klein ? 'kleinste' : 'grösste'
  const text = (n: number) => { const x = n % a === 0, y = n % b === 0; return !x && !y ? '' : x && y ? `${n} kommt durch beide Tore. Es gibt aber eine ${klein ? 'kleinere' : 'grössere'} Zahl.` : `${n} ist durch ${x ? a : b} teilbar, aber nicht durch ${x ? b : a}.` }
  const drin = (n: number) => n < 1000 && (klein ? n > grenze : n > 99), l = [w + r * k, ...Array.from({ length: 3 * k }, (_, j) => w + r * (k + 1 - j))].filter((n) => drin(n) && text(n))
  const vor = w - k
  return {
    schluessel: `${a}|${b}|${sorte > 1 ? g : sorte}`, frage: `Wie heisst die ${wort} ${sorte > 1 ? `Zahl, die grösser als ${g} und` : 'dreistellige Zahl, die'} durch ${a} und durch ${b} teilbar ist?`,
    spiel: { art: 'tZahlen', tipp: `Prüfe deine Zahl mit beiden Regeln: durch ${a} und durch ${b}.`, felder: [{ name: 'Zahl', wert: w, einheit: '', fehler: fehler(w, l.map((n) => [n, text(n)])) }] },
    weg: `Zahlen für beide Tore liegen in der ${k}er-Reihe. ${w / k} ⋅ ${k} = ${w}.`,
    hinweise: ['Welche zwei Regeln müssen beide stimmen?', `Suche zuerst Zahlen für das Tor ${b}. Prüfe dann das Tor ${a}.`, `${T(halt)} ist durch ${b} teilbar. Zähle in ${b}er-Schritten ${klein ? 'weiter' : 'zurück'}.`],
    schritte: () => [
      lampen(a, b),
      zk(`Die ${k}er-Reihe`, `Zahlen für beide Tore liegen in der ${k}er-Reihe. Wie viel gibt ${vor / k} ⋅ ${k}?`, 'Ergebnis:', vor, malTipp(vor / k, k), `${vor} ist ${klein ? 'noch zu klein' : 'noch nicht die grösste'}. Geh in der ${k}er-Reihe einen Schritt weiter.`, { art: 'sprung', k, gross: vor / k, ziel: klein && sorte > 1 ? g : klein ? 100 : 999 }),
    ],
  }
})

/* ═══════ 4. Sporttag ═══════ */
const GRUPPE: Record<number, string> = { 3: 'Dreiergruppen', 4: 'Vierergruppen', 5: 'Fünfergruppen', 6: 'Sechsergruppen', 8: 'Achtergruppen', 9: 'Neunergruppen' }
const sporttag: TErzeuger = (s) => sammle(10200 + s, (z, i) => {
  if (s === 1) {
    const d = [3, 6, 9][i % 3], w = () => von(z, 41, 199), l: number[] = [], hole = (wie: (n: number) => boolean) => { for (let t = 0; t < 400; t++) { const n = w(); if (wie(n) && !l.includes(n)) { l.push(n); return } } }
    hole((n) => n % d === 0); if (von(z, 0, 1)) hole((n) => n % d === 0)
    hole((n) => n % d !== 0 && (d === 3 ? [3, 6, 9].includes(n % 10) : d === 6 ? n % 2 === 0 : n % 3 === 0))
    hole((n) => n % d !== 0 && (d === 6 ? n % 3 === 0 : d === 9 ? n % 10 === 9 : true)); if (l.length < 4) hole((n) => n % d !== 0)
    if (l.length < 4) return null
    const zahlen = mische(z, l), gut = sortiert(l.filter((n) => n % d === 0)), start = zahlen.find((n) => n % d)!
    return {
      schluessel: `${d}|${sortiert(l)}`, frage: `Am Sporttag bilden vier Schulen ${GRUPPE[d]}. Du siehst, wie viele Kinder jede Schule hat. Wo bleibt kein Kind übrig? Tippe alle an.`,
      spiel: { art: 'tWaehlen', mehr: 'Deine Schulen stimmen. Es gibt aber noch mehr.', karten: zahlen.map((n) => ({ text: String(n), gut: n % d === 0, tipp: n % d ? grund(n, d) : '' })) },
      weg: `${REGEL[d]} ${gut.length > 1 ? 'Es passen' : 'Es passt'} ${liste(gut)}.`,
      hinweise: ['Welche Regel passt zu dieser Gruppengrösse?', REGEL[d], d === 6 ? `Beginne mit ${start}: Ist die letzte Ziffer gerade?` : `Beginne mit ${start}: Rechne ${ziffern(start).join(' + ')}.`],
      schritte: () => (d === 6 ? [lampen(2, 3), regelKarte(start, 2), regelKarte(start, 3)] : [einsBleibt, regelKarte(start, d)]),
    }
  }
  if (s === 2) {
    const n = von(z, 72, 396), karten = [4, 5, 6, 8, 9], gut = karten.filter((d) => n % d === 0), falsch = karten.filter((d) => n % d)
    if (gut.length < 2 || !falsch.length) return null
    const v = falsch.includes(8) ? 8 : falsch.includes(9) ? 9 : falsch[0]
    return {
      schluessel: `${n}`, frage: `${n} Kinder kommen zum Sporttag. Alle Gruppen sollen gleich gross sein. Welche Gruppengrössen gehen genau auf? Tippe alle an.`,
      spiel: { art: 'tWaehlen', mehr: 'Deine Gruppengrössen stimmen. Es gibt aber noch mehr.', karten: karten.map((d) => ({ text: String(d), gut: n % d === 0, tipp: n % d ? grund(n, d) : '' })) },
      weg: `${n} ist durch ${liste(gut)} teilbar, aber nicht durch ${liste(falsch).replace(' und ', ' oder ')}.`,
      hinweise: ['Zu welcher Gruppengrösse kennst du eine Regel?', `${REGEL[9]} ${REGEL[8]}`, `Beginne mit der 4: Prüfe nur die letzten zwei Ziffern, also ${String(n % 100).padStart(2, '0')}.`],
      schritte: () => [regelKarte(n, 9), ...(n % 2 === 0 ? [halb(n)] : []), ...(v !== 8 && v !== 9 ? [regelKarte(n, v === 6 ? 3 : v)] : []), ...(n % 2 ? [regelKarte(n, 5)] : [])],
    }
  }
  const [a, b] = ([[5, 8], [5, 9], [8, 9], [4, 9], [3, 8], [5, 6]] as const)[i % 6], k = kgv(a, b), m = von(z, 3, Math.floor(600 / k)), w = k * m, u = 10 * Math.floor((w - 1) / 10) - 10 * von(z, 0, 1), o = 10 * Math.ceil((w + 1) / 10) + 10 * von(z, 0, 1)
  if (w - k > u || w + k < o || w < 100) return null
  const text = (n: number) => (n % a === 0 && n % b ? `${GRUPPE[a]} gehen auf, aber ${GRUPPE[b]} nicht.` : n % b === 0 && n % a ? `${GRUPPE[b]} gehen auf, aber ${GRUPPE[a]} nicht.` : '')
  const l = Array.from({ length: o - u - 1 }, (_, j) => u + 1 + j).filter((n) => text(n)), vor = w - k
  return {
    schluessel: `${a}|${b}|${w}`, frage: `Am Sporttag sind mehr als ${u} und weniger als ${o} Kinder. ${GRUPPE[a]} und ${GRUPPE[b]} gehen beide genau auf. Wie viele Kinder sind es?`,
    spiel: { art: 'tZahlen', tipp: `Suche eine Zahl zwischen ${u} und ${o}. Prüfe beide Gruppengrössen.`, felder: [{ name: 'Kinder', wert: w, einheit: '', fehler: fehler(w, [...l.map((n): [number, string] => [n, text(n)]), [w - k, `Beide Gruppen gehen auf. Es sind aber mehr als ${u} Kinder.`], [w + k, `Beide Gruppen gehen auf. Es sind aber weniger als ${o} Kinder.`]]) }] },
    weg: `Die Zahl liegt in der ${k}er-Reihe, denn ${k} ist durch ${a} und durch ${b} teilbar. ${m} ⋅ ${k} = ${w}.`,
    hinweise: ['Welche zwei Regeln müssen beide stimmen?', `${REGEL[a]} ${REGEL[b]}`, `${k} ist durch ${a} und durch ${b} teilbar. Suche weitere solche Zahlen.`],
    schritte: () => [
      lampen(a, b),
      zk(`Die ${k}er-Reihe`, `Die gesuchte Zahl liegt in der ${k}er-Reihe. Wie viel gibt ${m - 1} ⋅ ${k}?`, 'Ergebnis:', vor, malTipp(vor / k, k), `${vor} ist noch zu klein. Geh in der ${k}er-Reihe einen Schritt weiter.`, { art: 'sprung', k, gross: m - 1, ziel: u }),
    ],
  }
})

export const TEILER3: Record<string, TErzeuger> = { 'teiler3-tafel': tafel, 'teiler3-geheim': geheim, 'teiler3-tore': tore, 'teiler3-sporttag': sporttag }
