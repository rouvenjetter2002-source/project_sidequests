/* «Teilbarkeit und Primzahlen», Level 4: Primzahlen (docs/STUFENPLAN-TEILBARKEIT.md). */
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { fehler, mische, sammle, waehle, wk, zk, type TErzeuger } from './teilerBau'
import { baumAus, istPrim, primfaktoren, produkt, quersumme, zwillinge } from './teilerSpiel'
import { inReihe, liste, sortiert } from './teilerStufe2'
import { regelKarte } from './teilerStufe3'

const bis = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
const kleinster = (n: number) => primfaktoren(n)[0]
const PRIM = bis(2, 31).filter(istPrim)
/** Eine Frage, die auf den kleinsten Teiler zeigt */
function warumNicht(n: number): string {
  const p = n === 1 ? 1 : kleinster(n)
  if (p === 1) return '1 hat nur einen Teiler. Eine Primzahl hat genau zwei Teiler.'
  if (p === 2) return `${n} ist gerade. Durch welche Zahl ist ${n} also teilbar?`
  if (p === 3) return n < 30 ? `${n} ist ungerade. Aber liegt ${n} in der 3er-Reihe?` : `Rechne die Quersumme von ${n}. Ist sie durch 3 teilbar?`
  if (p === 5) return `Schau die letzte Ziffer von ${n} an. In welcher Reihe liegt ${n}?`
  return `Liegt ${n} in der ${p}er-Reihe?`
}

/* ---------- Gemeinsame Schritte der Erklärungen ---------- */
const zweiTeiler: ErkKarte = zk(
  'Nur ein Rechteck', '7 Plättchen ergeben nur ein Rechteck: 1 ⋅ 7. Wie viele Teiler hat 7?', 'Teiler:', 2, 'Die Seiten des Rechtecks sind die Teiler.',
  'Die Teiler sind 1 und 7. Eine Zahl mit genau zwei Teilern heisst Primzahl.', { art: 'platten', n: 7, reihen: 1 })
const siebe: ErkKarte = zk(
  'Das Sieb', 'Die 2 bleibt, alle anderen Vielfachen von 2 sind gefallen. Welche Zahl kommt nach der 2 als nächste an die Reihe?', 'Nächste Zahl:', 3, 'Es ist die kleinste Zahl nach der 2, die noch im Sieb liegt.',
  'Die 3 bleibt, alle anderen Vielfachen von 3 fallen. Mit 5 und 7 geht es gleich weiter. Die 1 zählt nicht, sie hat nur einen Teiler.', { art: 'sieb', weg: [2], neu: 3 })
/** Eine Zahl mit einem möglichen Teiler prüfen */
const probe = (n: number, p: number): ErkKarte => (p === 3 && n > 30 ? regelKarte(n, 3) : { ...inReihe(n, p), titel: 'Eine Zahl prüfen' })

/* ═══════ 1. Zahlensieb ═══════ */
const sieb: TErzeuger = (s) => sammle(10300 + s, (z, i) => {
  if (s === 1) {
    const a = i % 5 ? von(z, 2, 45) : 1, b = a + (a === 1 ? von(z, 11, 19) : von(z, 13, 19)), l = bis(a, b), gut = l.filter(istPrim), misch = l.find((n) => n > 8 && n % 2 && !istPrim(n))
    if (gut.length < 3 || !misch) return null
    return {
      schluessel: `${a}|${b}`, frage: `Finde alle Primzahlen von ${a} bis ${b}. Tippe sie an.`,
      spiel: { art: 'tWaehlen', mehr: 'Deine Primzahlen stimmen. Es gibt aber noch mehr.', karten: l.map((n) => ({ text: String(n), gut: istPrim(n), tipp: istPrim(n) ? '' : warumNicht(n), ...(n === 2 ? { fehlt: 'Es fehlt noch eine Primzahl. Hast du auch die geraden Zahlen geprüft?' } : {}) })) },
      weg: `Diese Zahlen haben genau zwei Teiler: ${liste(gut)}.`,
      hinweise: ['Wie viele Teiler hat eine Primzahl?', 'Eine Primzahl hat genau zwei Teiler: 1 und sich selbst.', `Streiche zuerst die Vielfachen von 2.${a <= 2 ? ' Die 2 selbst bleibt.' : ''} Streiche dann die Vielfachen von 3.`],
      schritte: () => [zweiTeiler, siebe, probe(misch, kleinster(misch))],
    }
  }
  if (s === 2) {
    const n = 7 * waehle(z, [7, 11, 13, 17, 19, 23, 29, 31]), a = Math.max(8, n - von(z, 4, 20)), b = n + von(z, 4, 20), l = bis(a, b).filter((x) => x % 2 && x % 3 && x % 5), start = l.find(istPrim)
    if (l.length < 4 || l.length > 6 || l.filter((x) => !istPrim(x)).length !== 1 || !start) return null
    const weg = `${n} = 7 ⋅ ${n / 7}. Also ist ${n} keine Primzahl.`
    return {
      schluessel: `${a}|${b}`, frage: `Von ${a} bis ${b} sind alle Vielfachen von 2, 3 und 5 durch das Sieb gefallen. Welche der übrigen Zahlen ist trotzdem keine Primzahl?`,
      wahl: { antworten: l.map((x) => ({ text: String(x), feedback: x === n ? weg : `${x} ist eine Primzahl. Prüfe die anderen Zahlen mit der 7er-Reihe.` })), richtig: l.indexOf(n), tipp: 'Prüfe die Zahlen mit der 7er-Reihe.' }, weg,
      hinweise: ['Welche Zahl musst du nach der Fünf prüfen?', 'Eine Primzahl hat genau zwei Teiler: 1 und sich selbst. Suche die Zahl, die noch einen anderen Teiler hat.', `Prüfe zuerst ${start}: Liegt ${start} in der 7er-Reihe?`],
      schritte: () => [zweiTeiler, siebe, probe(start, 7)],
    }
  }
  const n = von(z, 50, 288), prim = i % 2 === 0
  if (n % 2 === 0 || n % 5 === 0 || istPrim(n) !== prim || (n % 3 === 0 && i % 4 === 1)) return null
  const karten = PRIM.filter((p) => p <= 17), gut = karten.filter((p) => p * p <= n), neu = PRIM[gut.length], p = kleinster(n)
  return {
    schluessel: String(n), frage: `Du prüfst, ob ${n} eine Primzahl ist. Durch welche Primzahlen musst du höchstens teilen? Tippe sie an. Ist ${n} eine Primzahl?`,
    spiel: {
      art: 'tWaehlen', mehr: 'Es fehlt noch eine Primzahl.', dann: { frage: `Ist ${n} eine Primzahl?`, ja: prim, tipp: prim ? `Teile ${n} noch einmal durch jede dieser Primzahlen. Geht eine Rechnung auf?` : `Teile ${n} noch einmal durch jede dieser Primzahlen. Bleibt immer ein Rest?` },
      karten: karten.map((k) => ({ text: String(k), gut: gut.includes(k), tipp: gut.includes(k) ? '' : `${k} ⋅ ${k} = ${k * k} ist schon grösser als ${n}. Brauchst du die ${k} noch?`, fehlt: `Es fehlt noch eine Primzahl. Multipliziere die Primzahlen mit sich selbst. Wann ist das Ergebnis grösser als ${n}?` })),
    },
    weg: `${neu} ⋅ ${neu} = ${neu * neu} ist grösser als ${n}. Also genügen ${liste(gut)}. ${prim ? `Keine davon teilt ${n}. ${n} ist eine Primzahl.` : `${n} = ${p} ⋅ ${n / p}. ${n} ist keine Primzahl.`}`,
    hinweise: ['Wann kannst du mit dem Prüfen aufhören?', 'Multipliziere jede Primzahl mit sich selbst. Ist das Ergebnis grösser als die Zahl, kannst du aufhören.', `Beginne mit der 2: 2 ⋅ 2 = 4 ist kleiner als ${n}. Du brauchst also die 2.`],
    schritte: () => [
      zweiTeiler,
      zk('Wann ist Schluss?', `Rechne ${neu} ⋅ ${neu}.`, 'Ergebnis:', neu * neu, `Rechne zuerst ${neu} ⋅ 10. Dann fehlt noch ${neu} ⋅ ${neu - 10}.`, `${neu * neu} ist grösser als ${n}. Hätte ${n} einen Teiler ab ${neu}, dann gäbe es dazu auch einen kleineren. Darum brauchst du die ${neu} nicht mehr.`, { art: 'sprung', k: neu, gross: neu, ziel: n }),
      probe(n, 3),
    ],
  }
})

/* ═══════ 2. Wer passt nicht dazu? ═══════ */
const passt: TErzeuger = (s) => sammle(10400 + s, (z) => {
  if (s === 1) {
    const p = waehle(z, bis(11, 97).filter(istPrim)), nah = bis(Math.max(9, p - 12), p + 12).filter((n) => n % 2 && !istPrim(n)), l = sortiert([p, ...mische(z, nah).slice(0, 3)]), start = l.find((n) => !istPrim(n))!
    if (l.length < 4 || l.filter((n) => n % 5 === 0).length > 1) return null
    const weg = `${p} hat nur die Teiler 1 und ${p}. Also ist ${p} eine Primzahl.`
    return {
      schluessel: l.join(), frage: 'Welche Zahl ist eine Primzahl?', wahl: { antworten: l.map((n) => ({ text: String(n), feedback: n === p ? weg : warumNicht(n) })), richtig: l.indexOf(p), tipp: 'Prüfe jede Zahl mit den Regeln, die du kennst.' }, weg,
      hinweise: ['Welche Regeln zur Teilbarkeit kennst du schon?', 'Findest du einen Teiler ausser 1 und der Zahl selbst, dann ist es keine Primzahl.', start % 3 === 0 && start > 30 ? `Beginne mit ${start}: Rechne die Quersumme ${String(start).split('').join(' + ')}.` : `Beginne mit ${start}: Liegt ${start} in der ${kleinster(start)}er-Reihe?`],
      schritte: () => [zweiTeiler, probe(start, kleinster(start))],
    }
  }
  if (s === 2) {
    const n = waehle(z, bis(21, 129).filter((x) => x % 2 && x % 5 && !istPrim(x) && (x % 3 === 0 || x % 7 === 0))), l = sortiert([n, ...mische(z, bis(Math.max(11, n - 16), n + 16).filter(istPrim)).slice(0, 3)]), p = kleinster(n), start = l.find(istPrim)!
    if (l.length < 4) return null
    return {
      schluessel: l.join(), frage: `Eine dieser Zahlen ist keine Primzahl: ${liste(l)}. Welche? Durch welche Zahl ausser 1 und sich selbst ist sie teilbar?`, spiel: { art: 'tBegruende', zahlen: l },
      weg: `${n} = ${p} ⋅ ${n / p}. Also ist ${n} keine Primzahl.`,
      hinweise: ['Welche Regeln zur Teilbarkeit kennst du schon?', 'Findest du einen Teiler ausser 1 und der Zahl selbst, dann ist es keine Primzahl.', `Keine der Zahlen ist gerade. Prüfe also die 3${p === 3 ? '' : ' und dann die 7'}.`],
      schritte: () => [zweiTeiler, probe(start, p), ...(p === 7 ? [regelKarte(n, 3)] : [])],
    }
  }
  const [a] = waehle(z, zwillinge(10, 200)), u = 5 * Math.floor((a - von(z, 1, 14)) / 5), o = 5 * Math.ceil((a + 2 + von(z, 1, 14)) / 5)
  if (u < 5 || o - u < 10 || zwillinge(u, o).length !== 1) return null
  const misch = bis(u + 1, o - 1).find((n) => n % 2 && n % 5 && !istPrim(n)), gerade = bis(u + 1, o - 1).find((n) => n % 2 === 0)!, start = misch ?? gerade, beispiel = a === 11 ? '5 und 7' : '11 und 13'
  return {
    schluessel: `${u}|${o}`, frage: `Primzahlzwillinge sind zwei Primzahlen mit dem Unterschied 2, zum Beispiel ${beispiel}. Finde das Paar zwischen ${u} und ${o}.`, spiel: { art: 'tZwilling', von: u, bis: o },
    weg: `${a} und ${a + 2} sind beide Primzahlen. ${a + 2} − ${a} = 2.`,
    hinweise: ['Welche Zahlen kommen sicher nicht in Frage?', 'Beide Zahlen sind Primzahlen, und zwischen ihnen liegt genau eine Zahl.', 'Streiche zuerst alle geraden Zahlen und alle, die auf 5 enden.'],
    schritte: () => [zweiTeiler, siebe, probe(start, kleinster(start))],
  }
})

/* ═══════ 3. Zahlenbaum ═══════ */
/** Alle Zahlen mit so vielen Primfaktoren, keiner grösser als «gross» */
const mitFaktoren = (min: number, max: number, a: number, b: number, gross: number) => bis(a, b).filter((n) => { const p = primfaktoren(n); return p.length >= min && p.length <= max && p[p.length - 1] <= gross })
const plaetze = (primzahlen: number) => 2 ** primzahlen - 1
/** Ein Baum mit zwei Ästen */
const zweiAeste = (n: number, a: number, b: number, tiefe = 3): string[] => [String(n), String(a), String(b), ...Array.from({ length: 2 ** tiefe - 4 }, () => '')]
/** Die Zahl teilt sich in zwei Äste */
const teilen = (n: number, a: number): ErkKarte => zk('Die Zahl teilt sich', `${n} = ${a} ⋅ □. Welche Zahl fehlt?`, 'Zahl:', n / a, `Teile ${n} durch ${a}.`, `${a} ⋅ ${n / a} = ${n}. Die zwei Zahlen hängen im Baum unter der ${n}.`, { art: 'baum', baum: zweiAeste(n, a, n / a, 2), neu: [2] })
/** Welcher Ast ist noch keine Primzahl? p ist eine Primzahl, m nicht */
function weiter(n: number, p: number, m: number): ErkKarte {
  const q = kleinster(m)
  return wk('Weiter bis zu den Primzahlen', `${n} = ${p} ⋅ ${m}. Welche Zahl ist noch keine Primzahl?`, [String(p), String(m)], String(m), 'Welche der beiden Zahlen kannst du noch aufteilen?', `${m} = ${q} ⋅ ${m / q}. So geht es weiter, bis unten nur noch Primzahlen stehen.`,
    { art: 'baum', baum: [String(n), String(p), String(m), '', '', String(q), String(m / q)], dazu: [5, 6] })
}
/** Ein anderer Anfang führt zu den gleichen Primzahlen */
function andererWeg(m: number): ErkKarte[] {
  const f = primfaktoren(m), eins = baumAus(f.length === 3 ? [f[2], f[0], f[1]] : [f[0], f[f.length - 1], ...f.slice(1, -1)], f.length === 5 ? 15 : 7), l = liste(f)
  if (f.length === 3 && f[0] === f[2]) return []
  return [wk('Ein anderer Weg', `${m} = ${f[0]} ⋅ ${m / f[0]} oder ${m} = ${eins[1]} ⋅ ${eins[2]}. Stehen am Schluss unten die gleichen Primzahlen?`, ['ja', 'nein'], 'ja', 'Teile beide Male auf, bis nur noch Primzahlen da sind.', `Beide Male stehen unten ${l}. Nur die Reihenfolge kann anders sein.`, { art: 'baum', baum: eins, dazu: eins.flatMap((x, i) => (x && i > 2 ? [i] : [])) })]
}
const baum: TErzeuger = (s) => sammle(10500 + s, (z, i) => {
  if (s === 1) {
    const m = waehle(z, [4, 6, 9, 10, 14, 15, 21, 22, 25, 26, 33, 35]), p = waehle(z, [2, 3, 5, 7]), n = m * p, links = i % 2 === 0, [q, r] = primfaktoren(m)
    if (n > 110) return null
    return {
      schluessel: `${n}|${m}`, frage: `Der Baum von ${n} ist fast fertig: ${n} = ${links ? `${m} ⋅ ${p}` : `${p} ⋅ ${m}`}. Welche zwei Primzahlen stehen unter der ${m}?`,
      spiel: { art: 'tBaum', fest: true, vor: links ? [String(n), String(m), String(p), '?', '?', '', ''] : [String(n), String(p), String(m), '', '', '?', '?'] },
      weg: `${m} = ${q} ⋅ ${r}. Unten stehen jetzt nur noch Primzahlen.`,
      hinweise: ['Welche Zahl im Baum ist noch keine Primzahl?', `Suche zwei Primzahlen, die multipliziert ${m} ergeben.`, m % 2 === 0 ? `${m} ist gerade. In welcher Reihe liegt ${m} also?` : m % 5 === 0 ? `${m} endet auf ${m % 10}. In welcher Reihe liegt ${m} also?` : `Rechne die Quersumme von ${m}. In welcher Reihe liegt ${m} also?`],
      schritte: () => [zweiTeiler, teilen(n, p)],
    }
  }
  if (s === 2) {
    const n = waehle(z, mitFaktoren(3, 5, 24, 260, 13)), f = primfaktoren(n), p = f[0], q = quersumme(n)
    if (f.length === 3 && i % 3) return null
    return {
      schluessel: String(n), frage: `Zeichne den Baum von ${n}, bis unten nur noch Primzahlen stehen.`, spiel: { art: 'tBaum', vor: [String(n), ...Array.from({ length: plaetze(f.length) - 1 }, () => '')] },
      weg: `Unten stehen nur noch Primzahlen: ${n} = ${f.join(' ⋅ ')}. Dein Baum darf anders aussehen.`,
      hinweise: ['Welche Zahlen im Baum sind noch keine Primzahlen?', 'Suche zwei Zahlen, die multipliziert die Zahl darüber ergeben. Teile weiter, bis unten nur noch Primzahlen stehen.', n % 10 === 0 ? `${n} endet auf 0. Beginne mit der 10.` : p === 2 ? `${n} ist gerade. Beginne mit der 2.` : p === 3 ? `Die Quersumme von ${n} ist ${q}. Beginne mit der 3.` : `${n} endet auf 5. Beginne mit der 5.`],
      schritte: () => [teilen(n, p), weiter(n, p, n / p), ...andererWeg(n)],
    }
  }
  const n = waehle(z, mitFaktoren(4, 5, 40, 500, 13)), f = mische(z, primfaktoren(n)), doppelt = f.find((x, k) => f.indexOf(x) !== k), sum = f.reduce((a, b) => a + b, 0), mal = f.filter((x) => x === doppelt).length
  const b = baumAus(f, f.length === 4 ? 7 : 15), [c, d] = f.slice(-2)
  const hoch = (titel: string, x: number, y: number, danach: string) => zk(titel, `Unten stehen ${x} und ${y}. Welche Zahl steht darüber?`, 'Zahl:', x * y, 'Multipliziere die zwei Zahlen.', `${x} ⋅ ${y} = ${x * y}. ${danach}`, { art: 'baum', baum: [String(x * y), String(x), String(y)], neu: [0] })
  return {
    schluessel: String(n), frage: `Unten am Baum stehen ${liste(f)}. Welche Zahl steht oben?`,
    spiel: { art: 'tZahlen', baum: b.map((x, k) => (x && b[2 * k + 1] ? '?' : x)), tipp: 'Multipliziere Schritt für Schritt: Immer zwei Äste ergeben die Zahl darüber.', felder: [{ name: 'Zahl oben', wert: n, einheit: '', fehler: fehler(n, [
      [sum, 'Das ist die Summe. Im Baum wird multipliziert.'], ...(doppelt ? [[n / doppelt, `Die ${doppelt} steht ${['', '', 'zweimal', 'dreimal', 'viermal', 'fünfmal'][mal]} unten. Hast du alle benutzt?`] as [number, string]] : []),
      ...[...new Set(f)].map((x): [number, string] => [n / x, 'Hast du alle Zahlen benutzt, die unten stehen?']),
    ]) }] },
    weg: `${f.join(' ⋅ ')} = ${n}.`,
    hinweise: ['Wie kommst du im Baum von unten nach oben?', 'Multipliziere alle Zahlen, die unten stehen.', `Beginne links: Rechne ${f[0]} ⋅ ${f[1]}.`],
    schritte: () => [
      hoch('Links unten', f[0], f[1], 'Im Baum wird immer multipliziert.'),
      hoch('Rechts unten', c, d, 'So rechnest du dich bis ganz nach oben.'),
    ],
  }
})

/* ═══════ 4. Primbausteine ═══════ */
const KARTEN = [2, 3, 5, 7, 11]
const steine: TErzeuger = (s) => sammle(10600 + s, (z, i) => {
  if (s === 1) {
    const f = sortiert(Array.from({ length: i % 4 === 3 ? 4 : 3 }, () => waehle(z, KARTEN))), n = produkt(f), sum = f.reduce((a, b) => a + b, 0), x = f[0] * f[1]
    if (n > 200 || sum === n) return null
    return {
      schluessel: String(n), frage: `Die Bausteine ${liste(f)} werden multipliziert. Welche Zahl entsteht?`,
      spiel: { art: 'tZahlen', steine: f, tipp: 'Multipliziere Schritt für Schritt und rechne noch einmal nach.', felder: [{ name: 'Zahl', wert: n, einheit: '', fehler: fehler(n, [[sum, 'Das ist die Summe. Die Bausteine werden multipliziert.'], ...f.map((y): [number, string] => [n / y, 'Ein Baustein ist noch übrig. Hast du alle benutzt?'])]) }] },
      weg: `${f.join(' ⋅ ')} = ${n}.`,
      hinweise: ['Welche zwei Bausteine kannst du leicht zuerst rechnen?', 'Multipliziere Schritt für Schritt. Die Reihenfolge ist egal.', `Beginne mit ${f[0]} ⋅ ${f[1]}.`],
      schritte: () => [
        wk('Die passende Rechnung', `Auf den Bausteinen stehen ${liste(f)}. Welche Rechnung passt?`, [f.join(' + '), f.join(' ⋅ ')], f.join(' ⋅ '), 'Werden Bausteine addiert oder multipliziert?', 'Die Bausteine werden multipliziert. Die Reihenfolge ist egal.', { art: 'baum', baum: baumAus(f, 7).map((y, k, l) => (l[2 * k + 1] ? '?' : y)) }),
        zk('Zwei Bausteine zuerst', `Rechne ${f[0]} ⋅ ${f[1]}.`, 'Zwischenergebnis:', x, `Zähle in ${f[1]}er-Schritten.`, `${f[0]} ⋅ ${f[1]} = ${x}. Multipliziere ${x} jetzt mit dem nächsten Baustein.`, { art: 'baum', baum: [String(x), String(f[0]), String(f[1])], neu: [0] }),
      ],
    }
  }
  if (s === 2) {
    const n = waehle(z, mitFaktoren(3, 5, 12, 330, 11)), f = primfaktoren(n), p = f[0]
    if (n > 150 && i % 2) return null
    return {
      schluessel: String(n), frage: `Baue die Zahl ${n}. Die Bausteine werden multipliziert. Du kannst jeden Baustein mehrmals nehmen.`, spiel: { art: 'tBauen', zahl: n, karten: KARTEN },
      weg: `${n} = ${f.join(' ⋅ ')}.`,
      hinweise: ['Welche Regel zur Teilbarkeit passt zu dieser Zahl?', 'Teile die Zahl durch eine Primzahl. Teile dann das Ergebnis weiter.', p === 2 ? `${n} ist gerade. Nimm zuerst die 2.` : p === 3 ? `Die Quersumme von ${n} ist ${quersumme(n)}. Nimm zuerst die 3.` : `${n} endet auf 5. Nimm zuerst die 5.`],
      schritte: () => [teilen(n, p), weiter(n, p, n / p)],
    }
  }
  const zwei = i % 3 === 2, da = sortiert(Array.from({ length: von(z, 2, 3) }, () => waehle(z, [2, 3, 5, 7]))), weg = sortiert(Array.from({ length: zwei ? 2 : 1 }, () => waehle(z, [2, 3, 5, 7, 11, 13]))), h = produkt(da), w = produkt(weg), n = h * w
  if (n > 500 || n < 40 || h < 6 || (!zwei && da.includes(weg[0]) && h === weg[0])) return null
  const sum = da.reduce((a, b) => a + b, 0), allgemein: [number, string][] = [[1, '1 ist keine Primzahl. Auf jedem Baustein steht eine Primzahl.'], [h, `Das ist das Produkt deiner Bausteine. Wie oft passt es in ${n}?`], [n - sum, 'Die Bausteine werden multipliziert, nicht addiert.'], [n - h, 'Die Bausteine werden multipliziert, nicht addiert.']]
  return {
    schluessel: `${n}|${da.join()}`, frage: `Du baust die Zahl ${n} und multiplizierst dafür Bausteine mit Primzahlen. Du hast schon ${liste(da)}. ${zwei ? 'Welche zwei Bausteine fehlen' : 'Welcher Baustein fehlt'}?`,
    spiel: { art: 'tZahlen', steine: da, ...(zwei ? { frei: true } : {}), tipp: `Multipliziere deine Bausteine. Teile dann ${n} durch das Ergebnis.`, felder: weg.map((x, k) => ({ name: zwei ? `${k + 1}. Baustein` : 'Baustein', wert: x, einheit: '', fehler: fehler(x, [...(zwei ? [[w, `${w} ist keine Primzahl. Teile ${w} weiter auf.`] as [number, string]] : []), ...allgemein]) })) },
    weg: `${da.join(' ⋅ ')} = ${h} und ${n} ÷ ${h} = ${w}. ${zwei ? `${w} = ${weg.join(' ⋅ ')}, also fehlen ${liste(weg)}.` : `Es fehlt die ${w}.`}`,
    hinweise: ['Wird bei den Bausteinen addiert oder multipliziert?', 'Multipliziere die Bausteine, die du hast. Teile dann die Zahl durch das Ergebnis.', `Beginne mit ${da.join(' ⋅ ')}.`],
    schritte: () => [
      zk('Was du schon hast', `Rechne ${da.join(' ⋅ ')}.`, 'Produkt:', h, 'Multipliziere Schritt für Schritt.', `Deine Bausteine ergeben zusammen ${h}.`, { art: 'baum', baum: da.length === 2 ? [String(h), String(da[0]), String(da[1])] : [String(h), String(da[0] * da[1]), String(da[2]), String(da[0]), String(da[1]), '', ''], neu: da.length === 2 ? [0] : [0, 1] }),
      wk('Was noch fehlt', `${h} ⋅ □ = ${n}. Wie rechnest du weiter?`, [`${n} ÷ ${h}`, `${n} − ${h}`], `${n} ÷ ${h}`, 'Wie machst du eine Multiplikation rückgängig?', 'Das Teilen ist die Umkehrung. So findest du, was noch fehlt.', { art: 'baum', baum: [String(n), String(h), '?'] }),
    ],
  }
})

export const TEILER4: Record<string, TErzeuger> = { 'teiler4-sieb': sieb, 'teiler4-passt': passt, 'teiler4-baum': baum, 'teiler4-steine': steine }
