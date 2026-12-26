/* «Potenzen und Wurzeln», Level 2: Potenzen verstehen (docs/STUFENPLAN-WURZELN.md). */
import { von } from './grundStufe1'
import { fehler, mische, waehle, type Zufall } from './teilerBau'
import { sammle, wk, zk, type PErzeuger } from './wurzelBau'
import { hoch, type PBrett, type PKarte } from './wurzelSpiel'
import { tausender } from './zahlAnzeige'

const t = tausender
const p = (b: number, h: number) => `${b}${hoch(h)}`
const wertVon = (b: number, h: number) => b ** h
/** Kurze Ketten bleiben auf einer Zeile (geschützte Leerzeichen) */
const kette = (b: number | string, n: number, op = '⋅') => Array(n).fill(b).join(n > 6 ? ` ${op} ` : `\u00a0${op}\u00a0`)
const feld = (name: string, wert: number, l: [number, string][], einheit = '') => ({ name, wert, einheit, fehler: fehler(wert, l) })
const MAL = ['', 'einmal', 'zweimal', 'dreimal', 'viermal', 'fünfmal', 'sechsmal', 'siebenmal', 'achtmal', 'neunmal', 'zehnmal']
const GRUNDHOCH = 'Die Grundzahl steht unten. Die Hochzahl steht oben und sagt, wie oft die Grundzahl in der Kette steht.'
/** So oft steht die Zahl in der Kette */
const wieOft = (b: number, h: number, auf = false) => zk(auf ? 'Aus kurz wird lang' : 'Die Kette wird kurz', auf ? `Aus ${p(b, h)} wird eine lange Kette. Wie oft steht die ${b} in der Kette?` : `Wie oft steht die ${b} in der Kette?`, 'Anzahl:', h, auf ? 'Die kleine Zahl oben sagt es dir.' : 'Zähle die Zahlen, nicht die Malzeichen.', `Die ${b} steht ${MAL[h]} in der Kette: ${kette(b, h)}. Kurz geschrieben ist das ${p(b, h)}.`, { art: 'kette', b: String(b), h, ...(auf ? { auf: true } : {}) })
/** Die Potenz Schritt für Schritt bis zur Hochzahl h */
const bisZu = (b: number, h: number, titel = 'Schritt für Schritt') => zk(titel, `Wie viel ist ${kette(b, h)}?`, 'Ergebnis:', wertVon(b, h), h > 2 ? `Rechne der Reihe nach. ${kette(b, h - 1)} = ${t(wertVon(b, h - 1))}.` : 'Rechne die Malrechnung aus.', `${kette(b, h)} = ${t(wertVon(b, h))}.`, { art: 'schritte', op: `⋅ ${b}`, karten: Array.from({ length: h }, (_, i) => t(wertVon(b, i + 1))) })

/* ═══════ 1. Schachtel in Schachtel ═══════ */
/** «was»: lenkende Frage zum Inhalt, «eins»: Ort in der Einzahl */
interface Ding { ein: string; viele: string; wem: string; jede: string; eins?: string; was?: string }
interface Welt { dinge: Ding[]; satz: (n: number) => string[]; gleich: string }
const KISTE: Ding = { ein: 'Kiste', viele: 'Kisten', wem: 'Kisten', jede: 'in jeder Kiste', eins: 'in einer Kiste', was: 'Was steckt in jeder Kiste?' }, SCHACHTEL: Ding = { ein: 'Schachtel', viele: 'Schachteln', wem: 'Schachteln', jede: 'in jeder Schachtel' }, MURMEL: Ding = { ein: 'Murmel', viele: 'Murmeln', wem: 'Murmeln', jede: '' }
const HAUS: Ding = { ein: 'Haus', viele: 'Häuser', wem: 'Häusern', jede: 'in jedem Haus', eins: 'in einem Haus', was: 'Was ist in jedem Haus?' }, ZIMMER: Ding = { ein: 'Zimmer', viele: 'Zimmer', wem: 'Zimmern', jede: 'in jedem Zimmer' }, FENSTER: Ding = { ein: 'Fenster', viele: 'Fenster', wem: 'Fenstern', jede: '' }
const BAUM: Ding = { ein: 'Baum', viele: 'Bäume', wem: 'Bäumen', jede: 'an jedem Baum', eins: 'an einem Baum', was: 'Was wächst an jedem Baum?' }, AST: Ding = { ein: 'Ast', viele: 'Äste', wem: 'Ästen', jede: 'an jedem Ast' }, APFEL: Ding = { ein: 'Apfel', viele: 'Äpfel', wem: 'Äpfeln', jede: '' }
const REGAL: Ding = { ein: 'Regal', viele: 'Regale', wem: 'Regalen', jede: 'auf jedem Regal', eins: 'auf einem Regal', was: 'Was steht auf jedem Regal?' }, STRASSE: Ding = { ein: 'Strasse', viele: 'Strassen', wem: 'Strassen', jede: 'an jeder Strasse', eins: 'an einer Strasse', was: 'Was steht an jeder Strasse?' }
const WELTEN: Welt[] = [
  { dinge: [KISTE, SCHACHTEL, MURMEL], satz: (n) => [`In ${n} Kisten sind je ${n} Schachteln.`, `In jeder Schachtel sind ${n} Murmeln.`], gleich: 'Es gibt gleich viele Kisten wie Schachteln pro Kiste und Murmeln pro Schachtel.' },
  { dinge: [HAUS, ZIMMER, FENSTER], satz: (n) => [`In ${n} Häusern sind je ${n} Zimmer.`, `In jedem Zimmer sind ${n} Fenster.`], gleich: 'Es gibt gleich viele Häuser wie Zimmer pro Haus und Fenster pro Zimmer.' },
  { dinge: [BAUM, AST, APFEL], satz: (n) => [`An ${n} Bäumen sind je ${n} Äste.`, `An jedem Ast hängen ${n} Äpfel.`], gleich: 'Es gibt gleich viele Bäume wie Äste pro Baum und Äpfel pro Ast.' },
]
const VIERER: Welt[] = [
  { dinge: [REGAL, KISTE, SCHACHTEL, MURMEL], satz: (n) => [`Auf ${n} Regalen stehen je ${n} Kisten.`, `In jeder Kiste sind ${n} Schachteln.`, `In jeder Schachtel sind ${n} Murmeln.`], gleich: 'Es gibt gleich viele Regale wie Kisten pro Regal, Schachteln pro Kiste und Murmeln pro Schachtel.' },
  { dinge: [STRASSE, HAUS, ZIMMER, FENSTER], satz: (n) => [`An ${n} Strassen stehen je ${n} Häuser.`, `In jedem Haus sind ${n} Zimmer.`, `In jedem Zimmer sind ${n} Fenster.`], gleich: 'Es gibt gleich viele Strassen wie Häuser pro Strasse, Zimmer pro Haus und Fenster pro Zimmer.' },
]
const schachteln: PErzeuger = (s) => sammle(15500 + s, (z) => {
  if (s === 1) {
    const n = von(z, 2, 10), i = von(z, 0, 2), w = WELTEN[i], [a, b] = w.dinge, Ort = a.jede[0].toUpperCase() + a.jede.slice(1).split(' ')[0]
    return {
      schluessel: `${n}|${i}`, sorte: a.ein, frage: `${w.satz(n)[0]} Wie viele ${b.viele} sind es?`,
      spiel: { art: 'pZahl', figur: { art: 'kisten', n, ding: a.ein }, tipp: `Rechne ${a.viele} mal ${b.viele} pro ${a.ein}.`, feld: feld(b.viele, n * n, [
        [2 * n, `Du hast ${n} + ${n} gerechnet. Es sind aber ${a.jede} ${n} ${b.viele}.`], [n * n + n, `Zähle nur die ${b.viele}, nicht die ${a.viele}.`], [n, `So viele ${b.viele} sind ${a.eins}. Gesucht sind alle.`], [n * (n - 1), `Rechne mit allen ${n} ${a.wem}.`],
      ]) },
      weg: `${n} ⋅ ${n} = ${n * n}. Es sind ${n * n} ${b.viele}. Kurz geschrieben: ${p(n, 2)}.`,
      hinweise: [a.was!, `Rechne ${a.viele} mal ${b.viele} pro ${a.ein}.`, n > 2 ? `${Ort} 2 ${a.wem} sind ${2 * n} ${b.viele}.` : `${Ort} 1 ${a.ein} sind 2 ${b.viele}.`],
      schritte: () => [
        n > 2 ? zk('Schau hinein', `${Ort} 2 ${a.wem}: Wie viele ${b.viele} sind das zusammen?`, `${b.viele}:`, 2 * n, `Es sind ${a.jede} gleich viele ${b.viele}.`, `2 ⋅ ${n} = ${2 * n}. So geht es weiter bis zu allen ${n} ${a.wem}.`, { art: 'kisten', n, ding: a.ein, offen: 2 }) : wk('Welche Rechnung passt?', `Es sind ${n} ${a.viele} und ${a.jede} ${n} ${b.viele}. Welche Rechnung passt?`, mische(z, [`${n} ⋅ ${n}`, `${n} + ${n}`, `${n} − ${n}`]), `${n} ⋅ ${n}`, `Es sind ${a.jede} gleich viele ${b.viele}.`, `${MAL[n].replace(/^./, (c) => c.toUpperCase())} die gleiche Anzahl: ${n} ⋅ ${n}.`, { art: 'kisten', n, ding: a.ein }),
        wieOft(n, 2),
      ],
    }
  }
  const vier = z() < 0.25, i = von(z, 0, vier ? 1 : 2), w = (vier ? VIERER : WELTEN)[i], d = w.dinge, k = d.length, n = von(z, 2, vier ? 6 : 10), alle = n ** k, letzte = d[k - 1], vor = d[k - 2]
  if (s === 2) return {
    schluessel: `${n}|${k}|${i}`, sorte: `${k}`, frage: `${w.satz(n).join(' ')} Wie viele ${letzte.viele} sind es?`,
    spiel: { art: 'tZahlen', tipp: `Rechne von aussen nach innen: zuerst die ${d.map((x) => x.viele).join(', dann die ')}.`, felder: [feld(letzte.viele, alle, [
      [n ** (k - 1), `So viele ${vor.viele} sind es. Gesucht sind die ${letzte.viele}.`], [n * k, `Du hast ${kette(n, k, '+')} gerechnet. Es wird aber bei jeder Stufe multipliziert.`],
      [d.reduce((x, _, j) => x + n ** (j + 1), 0), `Zähle nur die ${letzte.viele}, sonst nichts.`], [n * n, `So viele ${d[1].viele} sind es. Gesucht sind die ${letzte.viele}.`],
    ])] },
    weg: `${kette(n, k)} = ${t(alle)}. Es sind ${t(alle)} ${letzte.viele}. Kurz geschrieben: ${p(n, k)}.`,
    hinweise: [d[0].was!, `Rechne ${d.slice(0, -1).map((x, j) => (j ? `mal ${x.viele} pro ${d[j - 1].ein}` : x.viele)).join(' ')} mal ${letzte.viele} pro ${vor.ein}.`, `${n} ⋅ ${n} = ${n * n}. So viele ${d[1].viele} sind es.`],
    schritte: () => [
      zk('Zuerst die äusseren Stufen', `${w.satz(n)[0]} Wie viele ${d[1].viele} sind es?`, `${d[1].viele}:`, n * n, 'Multipliziere die beiden Zahlen.', `${n} ⋅ ${n} = ${n * n}. Danach kommen die ${d[2].viele} dazu.`, { art: 'kisten', n, ding: d[0].ein }),
      wieOft(n, k),
    ],
  }
  const nah = n > 5 ? n - 3 : n > 2 ? n - 1 : 3
  return {
    schluessel: `${n}|${k}|${i}`, sorte: `${k}`, frage: `${w.gleich} Total sind es ${t(alle)} ${letzte.viele}. Wie viele ${d[0].viele} sind es?`,
    spiel: { art: 'tZahlen', tipp: `Probiere eine Zahl aus und rechne von aussen nach innen.`, felder: [feld(d[0].viele, n, [
      [alle / n, `So viele ${letzte.viele} sind ${d[0].eins}. Gesucht ist die Anzahl ${d[0].viele}.`],
      ...[Math.floor(alle / k), Math.ceil(alle / k)].map((x): [number, string] => [x, `Du hast durch ${k} dividiert. Gesucht ist eine Zahl, die ${MAL[k]} in der Malrechnung steht.`]),
      ...Array.from({ length: 12 }, (_, x): [number, string] => [x + 1, `Mit ${x + 1} ${x ? d[0].wem : d[0].ein} ${x ? 'wären' : 'wäre'} es ${t((x + 1) ** k)} ${x ? letzte.viele : letzte.ein}. Das ist ${x + 1 < n ? 'zu wenig' : 'zu viel'}.`]).filter(([x]) => x ** k !== n),
    ])] },
    weg: `${kette(n, k)} = ${t(alle)}. Es sind ${n} ${d[0].viele}.`,
    hinweise: [d[0].was!, `Gesucht ist eine Zahl, die ${MAL[k]} in der Malrechnung steht.`, `${kette(nah, k)} = ${t(nah ** k)}. Das ist ${nah < n ? 'noch zu wenig' : 'zu viel'}.`],
    schritte: () => [
      zk('Wie viele Stufen sind es?', `Überall kommt die gleiche Zahl vor. Wie oft steht sie in der Kette?`, 'Anzahl:', k, 'Zähle die Stufen von aussen nach innen.', `Bei ${d.map((x) => x.wem).join(', ').replace(/, ([^,]*)$/, ' und $1')} steht je einmal die gleiche Zahl. Die Hochzahl ist ${k}.`, { art: 'kette', b: '□', h: k }),
      bisZu(nah, k, 'Eine Zahl ausprobieren'),
    ],
  }
})

/* ═══════ 2. Lange Kette, kurze Form ═══════ */
/** Alle Potenzen ab hoch 3 bis 1'000 */
const POTENZEN = [2, 3, 4, 5, 6, 7, 8, 9, 10].flatMap((b) => [3, 4, 5, 6, 7, 8, 9].filter((h) => b ** h <= 1000).map((h) => ({ b, h })))
const UNTENOBEN = 'Was sagt die Zahl unten, was sagt die Zahl oben?'
const lang: PErzeuger = (s) => sammle(15600 + s, (z) => {
  if (s === 1) {
    const b = von(z, 2, 10), h = von(z, 2, 7)
    if (b === h) return null
    return {
      schluessel: `${b}|${h}`, frage: `Schreibe ${kette(b, h)} als Potenz.`, spiel: { art: 'pPotenz', basis: b, hoch: h, kette: true, tipp: GRUNDHOCH },
      weg: `Die ${b} steht ${MAL[h]} in der Kette. Das ist ${p(b, h)}.`, hinweise: [UNTENOBEN, GRUNDHOCH, `Zähle, wie oft die ${b} dasteht.`],
      schritte: () => [
        wk('Was kommt nach unten?', `Die Kette heisst ${kette(b, h)}. Welche Zahl wird immer wieder multipliziert?`, mische(z, [String(b), String(h), String(b + h)]), String(b), 'Schau, welche Zahl in der Kette steht.', `Die ${b} ist die Grundzahl. Sie steht unten.`, { art: 'kette', b: String(b), h }),
        wieOft(b, h),
      ],
    }
  }
  const { b, h } = waehle(z, s === 2 ? [...POTENZEN, { b: 2, h: 10 }, { b: 4, h: 5 }, { b: 10, h: 4 }] : POTENZEN), v = b ** h
  if (s === 2) return {
    schluessel: `${b}|${h}`, frage: `Rechne ${p(b, h)} aus.`,
    spiel: { art: 'tZahlen', tipp: 'Schreibe die Potenz zuerst als lange Kette.', felder: [feld('Ergebnis', v, [
      [b * h, `Du hast ${b} ⋅ ${h} gerechnet. ${p(b, h)} ist aber eine Kette: Die ${b} steht ${MAL[h]} da.`], [h ** b, `Das ist ${p(h, b)}. Unten steht aber die ${b}.`], [b ** (h - 1), `Das ist ${p(b, h - 1)}. In der Kette fehlt noch eine ${b}.`], [b ** (h + 1), `Das ist ${p(b, h + 1)}. In deiner Kette steht eine ${b} zu viel.`], [b + h, `Du hast ${b} + ${h} gerechnet. Hoch heisst aber: immer wieder multiplizieren.`],
    ])] },
    weg: `${p(b, h)} = ${kette(b, h)} = ${t(v)}.`, hinweise: [UNTENOBEN, GRUNDHOCH, h > 3 ? `${kette(b, h - 2)} = ${t(b ** (h - 2))}. Es fehlen noch zwei Faktoren.` : `${b} ⋅ ${b} = ${b * b}. Es fehlt noch ein Faktor.`],
    schritte: () => [wieOft(b, h, true), bisZu(b, h - 1)],
  }
  /* 3⁶ und mehr wäre zum Probieren zu gross, darum fehlt die 2 mit hoher Hochzahl */
  if (z() < 0.5 && !(b === 2 && h > 5)) {
    const probe = b > 5 ? b - 3 : b > 2 ? b - 1 : 3
    return {
      schluessel: `b${b}|${h}`, sorte: 'unten', frage: `□${hoch(h)} = ${v}. Welche Zahl gehört ins Kästchen?`,
      spiel: { art: 'tZahlen', tipp: 'Schreibe die Potenz zuerst als lange Kette.', felder: [feld('Zahl', b, [
        ...(Number.isInteger(Math.sqrt(v)) ? [[Math.sqrt(v), `${Math.sqrt(v)} ⋅ ${Math.sqrt(v)} ist schon ${v}. Die Zahl steht aber ${MAL[h]} in der Kette.`] as [number, string]] : []),
        ...[Math.floor(v / h), Math.ceil(v / h)].filter((x) => x > 12).map((x): [number, string] => [x, 'Du hast dividiert. Die Zahl oben sagt aber, wie oft die gesuchte Zahl in der Kette steht.']),
        ...Array.from({ length: 12 }, (_, x): [number, string] => [x + 1, `${p(x + 1, h)} = ${t((x + 1) ** h)}. Das ist ${x + 1 < b ? 'zu wenig' : 'zu viel'}.`]).filter(([x]) => x ** h !== b),
      ])] },
      weg: `${kette(b, h)} = ${t(v)}. Ins Kästchen gehört die ${b}.`, hinweise: [UNTENOBEN, GRUNDHOCH, `${kette(probe, h)} = ${t(probe ** h)}. Probiere eine ${probe < b ? 'grössere' : 'kleinere'} Zahl.`],
      schritte: () => [
        zk('Die Potenz als Kette', `Wie oft steht das Kästchen in der Kette?`, 'Anzahl:', h, 'Die kleine Zahl oben sagt es dir.', `Das Kästchen steht ${MAL[h]} da. Überall kommt die gleiche Zahl hinein.`, { art: 'kette', b: '□', h, auf: true }),
        bisZu(probe, h, 'Eine Zahl ausprobieren'),
      ],
    }
  }
  return {
    schluessel: `h${b}|${h}`, sorte: 'oben', frage: `${b} hoch □ = ${v}. Welche Zahl gehört ins Kästchen?`,
    spiel: { art: 'tZahlen', tipp: `Beginne mit ${b} ⋅ ${b} und multipliziere immer weiter mit ${b}.`, felder: [feld('Zahl', h, [
      [v / b, `Du hast ${t(v)} durch ${b} dividiert. Gesucht ist, wie oft die ${b} in der Kette steht.`],
      ...Array.from({ length: 10 }, (_, x): [number, string] => [x + 1, x ? `${p(b, x + 1)} = ${t(b ** (x + 1))}. Das ist ${x + 1 < h ? 'zu wenig' : 'zu viel'}.` : `Mit nur einer ${b} in der Kette hast du erst ${b}.`]).filter(([x]) => b ** x !== h),
    ])] },
    weg: `${kette(b, h)} = ${t(v)}. Die ${b} steht ${MAL[h]} in der Kette, also ist die Hochzahl ${h}.`, hinweise: [UNTENOBEN, GRUNDHOCH, `${b} ⋅ ${b} = ${b * b}. Multipliziere weiter mit ${b}, bis ${t(v)} dasteht.`],
    schritte: () => [
      wk('Was ist gesucht?', `Bei ${b} hoch □ fehlt eine Zahl. Was sagt sie?`, ['welche Zahl in der Kette steht', `wie oft die ${b} in der Kette steht`], `wie oft die ${b} in der Kette steht`, 'Das Kästchen steht oben.', `Gesucht ist die Hochzahl. Sie zählt, wie oft die ${b} dasteht.`, { art: 'schritte', op: `⋅ ${b}`, karten: [String(b), String(b * b)] }),
      bisZu(b, h - 1),
    ],
  }
})

/* ═══════ 3. Gleich viel oder nicht? ═══════ */
type Wert = PKarte & { tipp?: string }
/** Mal und hoch als zwei Balken */
const malHoch = (b: number, h: number) => zk('Mal oder hoch?', `${b} ⋅ ${h} = ${b * h}. Wie viel ist ${kette(b, h)}?`, `${p(b, h)}:`, b ** h, h > 2 ? `Rechne der Reihe nach. ${kette(b, h - 1)} = ${t(b ** (h - 1))}.` : 'Rechne die Malrechnung aus.', `${p(b, h)} = ${t(b ** h)}. ${b * h === b ** h ? 'Hier ist beides gleich viel.' : `${b} ⋅ ${h} ist weniger.`}`, { art: 'balken', a: { text: `${b} ⋅ ${h}`, wert: b * h }, b: { text: p(b, h), wert: b ** h } })
const potenz = (b: number, h: number): Wert => ({ text: p(b, h), wert: b ** h, potenz: true })
const mal = (a: number, b: number): Wert => ({ text: `${a} ⋅ ${b}`, wert: a * b })
const plusText = (b: number, h: number) => (h <= 6 ? kette(b, h, '+') : `${h}-mal die ${b} addiert`)
const HOCHZAHL = 'Was bedeutet die kleine Zahl oben?', AUSRECHNEN = 'Schreibe jede Potenz als Kette und rechne sie aus.'
const ersterSchritt = (b: number, h: number) => (h > 3 ? `${kette(b, h - 2)} = ${t(b ** (h - 2))}. Bei ${p(b, h)} fehlen dann noch zwei Faktoren.` : h > 2 ? `${b} ⋅ ${b} = ${b * b}. Bei ${p(b, h)} fehlt dann noch ein Faktor.` : `${p(b, h)} heisst ${b} ⋅ ${b}.`)
/** Zahlen, die man auf mehrere Arten schreiben kann */
const GLEICHE = [8, 9, 16, 25, 27, 32, 36, 49, 64, 81, 100, 125, 128, 144, 216, 243, 256, 343, 512, 625, 1000]
const arten = (v: number): Wert[] => [...[2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 25].flatMap((b) => [2, 3, 4, 5, 6, 7, 8, 9].filter((h) => b ** h === v).map((h) => potenz(b, h))), ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 12].filter((a) => v % a === 0 && v / a >= a && v / a <= 128).map((a) => mal(a, v / a))]
const waage: PErzeuger = (s) => sammle(15700 + s, (z) => {
  if (s === 1) {
    const b = von(z, 2, 10), h = von(z, 2, 6), wie = von(z, 1, 5)
    if (b ** h > 1000) return null
    const a = potenz(b, h), g: Wert = wie <= 2 ? mal(b, h) : wie === 3 ? potenz(h, b) : wie === 4 ? mal(b, b) : potenz(b * b, 2)
    if (g.wert > 1000 || g.text === a.text || (wie === 3 && (h < 2 || b > 9)) || (wie === 4 && h > 3) || (wie === 5 && h !== 4)) return null
    const gleich = a.wert === g.wert, dreh = z() < 0.5, [l, r] = dreh ? [g, a] : [a, g]
    const zuA = gleich ? 'Rechne beide Karten aus und vergleiche.' : `Schreibe ${b === h ? a.text : p(b, h)} als Kette und rechne sie aus.`
    const zuG = gleich ? 'Rechne beide Karten aus und vergleiche.' : wie <= 2 ? `${b} ⋅ ${h} ist nur ${plusText(b, h)}. Schreibe ${a.text} auch als Kette.` : wie === 3 ? `Die Grundzahl allein reicht nicht. Rechne ${a.text} und ${g.text} aus.` : `Zähle bei ${a.text}, wie oft die ${b} in der Kette steht.`
    return {
      schluessel: [a.text, g.text].sort().join(), sorte: gleich ? 'gleich' : wie <= 2 ? 'mal' : 'anders', frage: 'Was ist mehr?',
      spiel: { art: 'pWaage', a: l, b: r, tippA: dreh ? zuG : zuA, tippB: dreh ? zuA : zuG, tippGleich: 'Die Karten sind nicht gleich viel wert. Rechne beide aus.' },
      weg: `${a.text} = ${kette(b, h)} = ${t(a.wert)}, und ${g.text} = ${t(g.wert)}. ${gleich ? 'Beide sind gleich viel wert.' : `Mehr ist ${a.wert > g.wert ? a.text : g.text}.`}`,
      hinweise: [HOCHZAHL, AUSRECHNEN, ersterSchritt(b, h)],
      schritte: () => [wieOft(b, h, true), malHoch(b, h)],
    }
  }
  if (s === 2) {
    const v = waehle(z, GLEICHE), alle = mische(z, arten(v)), pot = alle.filter((x) => x.potenz)
    if (alle.length < 2) return null
    const erste = pot[0], gut = [erste, ...mische(z, alle.filter((x) => x !== erste)).slice(0, von(z, 1, Math.min(2, alle.length - 1)))]
    const [b, h] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 25].flatMap((x) => [2, 3, 4, 5, 6, 7, 8, 9].map((y) => [x, y])).find(([x, y]) => p(x, y) === erste.text)!
    const falsch = mische(z, [
      { ...mal(b, h), tipp: `${b} ⋅ ${h} ist nur ${plusText(b, h)}.` }, { ...potenz(b, h + 1), tipp: `${p(b, h + 1)} ist ${kette(b, h + 1)}. Das ist mehr als ${t(v)}.` },
      ...(h > 2 ? [{ ...potenz(b, h - 1), tipp: `${p(b, h - 1)} ist ${kette(b, h - 1)}. Das ist weniger als ${t(v)}.` }] : []),
      ...(b < 10 ? [{ ...potenz(h, b), tipp: `Bei ${p(h, b)} steht die ${h} ${MAL[b]} in der Kette. Rechne nach.` }] : []), { ...potenz(b + 1, h), tipp: `Rechne ${p(b + 1, h)} noch einmal aus. Unten steht die ${b + 1}.` },
    ] as Wert[]).filter((x, i, l) => x.wert !== v && x.wert < 3000 && l.findIndex((y) => y.text === x.text) === i && !gut.some((y) => y.text === x.text)).slice(0, 5 - gut.length)
    if (falsch.length + gut.length < 5) return null
    return {
      schluessel: `${v}|${[...gut, ...falsch].map((x) => x.text).sort()}`, frage: `Welche Karten haben den Wert ${v}?`,
      spiel: { art: 'tWaehlen', mehr: 'Alle gewählten Karten stimmen. Es gibt aber noch mehr.', karten: mische(z, [...gut, ...falsch]).map((x) => ({ text: x.text, gut: x.wert === v, tipp: x.tipp ?? '' })) },
      weg: `${gut.map((x) => `${x.text} = ${t(v)}`).join(', ')}. Die anderen Karten haben einen anderen Wert.`,
      hinweise: [HOCHZAHL, AUSRECHNEN, `${falsch[0].potenz ? `Rechne zuerst ${falsch[0].text} aus` : `${falsch[0].text} = ${t(falsch[0].wert)}`}. Diese Karte gehört nicht dazu.`],
      schritte: () => [wieOft(b, h, true), malHoch(b, h)],
    }
  }
  const b = von(z, 2, 5), h = von(z, 3, 6)
  if (b === h) return null
  const rest = mische(z, [...POTENZEN.map((x) => potenz(x.b, x.h)), ...[4, 5, 6, 7, 8, 9, 10].map((x) => potenz(x, 2))]).slice(0, 2), l = [potenz(b, h), potenz(h, b), ...rest], sort = [...l].sort((x, y) => x.wert - y.wert)
  if (new Set(l.map((x) => x.wert)).size < 4 || sort[3].wert > 1000 || sort.some((x, i) => i && x.wert > sort[i - 1].wert * 6)) return null
  const j = sort.findIndex((x) => x.text === p(b, h)), nb = sort[j + 1] ?? sort[j - 1]
  return {
    schluessel: `${sort.map((x) => x.text)}`, frage: 'Ordne vom kleinsten zum grössten Wert.', spiel: { art: 'pOrdnen', karten: mische(z, l) },
    weg: `${l.map((x) => `${x.text} = ${t(x.wert)}`).join(', ')}. Die Reihenfolge ist ${sort.map((x) => x.text).join(', ')}.`,
    hinweise: [HOCHZAHL, AUSRECHNEN, ersterSchritt(b, h)],
    schritte: () => [
      bisZu(b, h),
      wk('Vergleichen', `${p(b, h)} = ${t(b ** h)} und ${nb.text} = ${t(nb.wert)}. Was ist grösser?`, mische(z, [p(b, h), nb.text]), b ** h > nb.wert ? p(b, h) : nb.text, 'Vergleiche die ausgerechneten Zahlen, nicht die Ziffern der Potenz.', `${t(Math.max(b ** h, nb.wert))} ist grösser als ${t(Math.min(b ** h, nb.wert))}.`, { art: 'balken', a: { text: p(b, h), wert: b ** h }, b: { text: nb.text, wert: nb.wert } }),
    ],
  }
})

/* ═══════ 4. Reis auf dem Schachbrett ═══════ */
/** Eine Geschichte vom schnellen Wachstum. «e» ist die Hochzahl beim Feld, beim Falten oder in der Runde «i» */
interface Reis { id: string; f: number; form: PBrett['form']; regel: string; ding: string; ort: (i: number) => string; name: (i: number) => string; e: (i: number) => number; ab: number; liegt: string; frage: (i: number) => string; mehr: string; schritt: string; /** Lenkende Frage */ was: string; /** Ort des nächsten Schritts */ naechst: string }
const REIS: Reis = { id: 'reis', f: 2, form: 'korn', regel: 'Auf Feld 1 liegt 1 Reiskorn, auf jedem weiteren Feld liegen doppelt so viele.', ding: 'Körner', ort: (i) => `Auf Feld ${i}`, name: (i) => `Feld ${i}`, e: (i) => i - 1, ab: 1, liegt: 'liegen', frage: (i) => `Wie viele Körner liegen auf Feld ${i}?`, mehr: 'doppelt so viele Körner wie auf dem Feld davor', schritt: 'Feld', was: 'Was passiert von einem Feld zum nächsten?', naechst: 'auf dem nächsten Feld' }
const FALTEN: Reis = { id: 'falten', f: 2, form: 'lage', regel: 'Du faltest ein Blatt Papier immer wieder in der Mitte.', ding: 'Lagen', ort: (i) => `Nach ${i}\u00a0Mal Falten`, name: (i) => `${i}\u00a0Mal`, e: (i) => i, ab: 0, liegt: 'sind es', frage: (i) => `Wie viele Lagen liegen nach ${i}\u00a0Mal Falten aufeinander?`, mehr: 'doppelt so viele Lagen wie vorher', schritt: 'Falten', was: 'Was passiert bei jedem Falten?', naechst: 'nach dem nächsten Falten' }
const FACH = ['', '', 'doppelt', 'dreimal', 'viermal', 'fünfmal']
const post = (f: number): Reis => ({ id: `post${f}`, f, form: 'person', regel: `Mia schickt eine Nachricht an ${f} Personen. Das ist Runde 1. Jede Person schickt sie in der nächsten Runde an ${f} neue Personen weiter.`, ding: 'Personen', ort: (i) => `In Runde ${i}`, name: (i) => `Runde ${i}`, e: (i) => i, ab: 1, liegt: 'sind es', frage: (i) => `Wie viele neue Personen bekommen die Nachricht in Runde ${i}?`, mehr: `${FACH[f]} so viele neue Personen wie in der Runde davor`, schritt: 'Runde', was: 'Was passiert von einer Runde zur nächsten?', naechst: 'in der nächsten Runde' })
const satz = (r: Reis, i: number) => { const w = r.f ** r.e(i); return `${r.ort(i)} ${w === 1 ? 'liegt 1 Reiskorn' : `${r.liegt} ${t(w)} ${r.ding}`}` }
/** «auf Feld 7», «in Runde 7» mitten im Satz */
const wo = (r: Reis, i: number) => r.ort(i)[0].toLowerCase() + r.ort(i).slice(1)
const brett = (r: Reis, bis: number, da: number): PBrett => { const l = Array.from({ length: bis - r.ab + 1 }, (_, i) => r.ab + i); return { form: r.form, werte: l.map((i) => r.f ** r.e(i)), namen: l.map(r.name), da } }
const weiter = (r: Reis, i: number) => zk('Ein Schritt weiter', `${satz(r, i)}. Wie viele sind es ${r.naechst}?`, `${r.ding}:`, r.f ** r.e(i + 1), `Es werden ${FACH[r.f]} so viele.`, `${t(r.f ** r.e(i))} ⋅ ${r.f} = ${t(r.f ** r.e(i + 1))}.`, { art: 'brett', ...brett(r, i + 1, i + 1 - r.ab) })
const zufallReis = (z: Zufall) => { const x = z(); return x < 0.4 ? REIS : x < 0.6 ? FALTEN : post(von(z, 2, 5)) }
const reis: PErzeuger = (s) => sammle(15800 + s, (z) => {
  const r = zufallReis(z), { f } = r, W = (i: number) => f ** r.e(i)
  if (s === 1) {
    const i = von(z, 3, 7), w = W(i)
    if (w < 8 || w > 81 || (r === FALTEN && i > 6)) return null
    const zusammen = Array.from({ length: i - r.ab + 1 }, (_, j) => W(r.ab + j)).reduce((x, y) => x + y, 0), v = W(i - 1)
    return {
      schluessel: `${r.id}|${i}`, sorte: r.id, frage: `${r.regel} ${r.frage(i)}`,
      spiel: { art: 'pZahl', figur: { art: 'brett', ...brett(r, i, 2) }, tipp: `Gehe Schritt für Schritt. Es werden jedes Mal ${FACH[f]} so viele.`, feld: feld(r.ding, w, [
        [v, `So viele sind es einen Schritt vorher.`], [w * f, 'Du bist einen Schritt zu weit gegangen.'], [i, `Es kommt nicht immer nur 1 dazu. Es werden jedes Mal ${FACH[f]} so viele.`], [f * r.e(i), `Es kommen nicht immer ${f} dazu. Es werden jedes Mal ${FACH[f]} so viele.`], [f * i, `Es kommen nicht immer ${f} dazu. Es werden jedes Mal ${FACH[f]} so viele.`],
        [r === FALTEN ? w : zusammen, `So viele sind es alle zusammen. Gesucht ist nur ${r.name(i)}.`],
      ]) },
      weg: `${r.e(i) > 1 ? kette(f, r.e(i)) : f} = ${w}. ${satz(r, i)}. Kurz geschrieben: ${p(f, r.e(i))}.`,
      hinweise: [r.was, `Es sind immer ${r.mehr}.`, `${satz(r, r === REIS ? 3 : 2)}.`].map((h, j) => (j === 2 && W(r === REIS ? 3 : 2) === w ? `${satz(r, r.ab + 1)}.` : h)) as [string, string, string],
      schritte: () => [weiter(r, i - 2 > r.ab ? i - 2 : r.ab), wieOft(f, r.e(i))],
    }
  }
  if (s === 2) {
    const i = von(z, 3, 11), w = W(i), e = r.e(i)
    if (w < 16 || w > 1024 || (r === FALTEN && i > 7)) return null
    const start = r === REIS ? 4 : 2
    return {
      schluessel: `${r.id}|${i}`, sorte: r.id, frage: `${r.regel} ${r.frage(i)} Schreibe die Anzahl auch als Potenz.`,
      spiel: { art: 'pPotenz', basis: f, hoch: e, tipp: f === 2 ? 'Zähle, wie oft verdoppelt wird.' : `Zähle, wie oft mit ${f} multipliziert wird.`, zahl: feld(r.ding, w, [
        [f * i, `Du hast ${f} ⋅ ${i} gerechnet. Hier wird aber immer wieder mit ${f} multipliziert.`], [f * e, `Du hast ${f} ⋅ ${e} gerechnet. Hier wird aber immer wieder mit ${f} multipliziert.`],
        [w * f, r === REIS ? 'Auf Feld 1 liegt schon 1 Korn, ganz ohne Verdoppeln. Zähle die Schritte noch einmal.' : 'Du bist einen Schritt zu weit gegangen.'], [w / f, 'So viele sind es einen Schritt vorher.'],
      ]) },
      weg: `${kette(f, e)} = ${t(w)}. Als Potenz ist das ${p(f, e)}.`,
      hinweise: [r.was, `Es sind immer ${r.mehr}. Die Hochzahl sagt, wie oft du ${f === 2 ? 'verdoppelt' : `mit ${f} multipliziert`} hast.`, `${W(start) === w ? satz(r, start - 1) : satz(r, start)}. ${W(start) === w ? '' : `Das ist ${p(f, r.e(start))}.`}`.trim()],
      schritte: () => [weiter(r, r === REIS ? 2 : 1), zk(f === 2 ? 'Wie oft wird verdoppelt?' : 'Wie oft wird multipliziert?', `Wie oft steht die ${f} in der Kette, bis die Anzahl ${wo(r, i)} stimmt?`, 'Anzahl:', e, r === REIS ? 'Auf Feld 1 liegt 1 Korn, da wurde noch nicht verdoppelt.' : 'Bei jedem Schritt kommt einmal die gleiche Zahl dazu.', `Die ${f} steht ${MAL[e]} in der Kette. Die Hochzahl ist ${e}.`, { art: 'kette', b: String(f), h: e })],
    }
  }
  const k = von(z, 2, 3), zurueck = z() < 0.4, a = von(z, r === REIS ? 6 : 4, r === REIS ? 13 : 9), da = a, ziel = zurueck ? a - k : a + k, g = W(da), w = W(ziel)
  if (r === FALTEN || g > 5000 || w > 20000 || w < 8 || g < 27) return null
  if (zurueck) return {
    schluessel: `z${r.id}|${a}|${k}`, sorte: `z${r.id}`, frage: `${r.regel} ${satz(r, da)}. ${r === REIS ? `Auf welchem Feld liegen ${w} Körner?` : `In welcher Runde sind es ${w} Personen?`}`,
    spiel: { art: 'tZahlen', tipp: `Gehe rückwärts und dividiere jedes Mal durch ${f}.`, felder: [feld(r.schritt, ziel, [
      [ziel + 1, `Dort sind es noch ${t(W(ziel + 1))}. Gehe weiter zurück.`], [ziel - 1, `Dort sind es nur ${t(W(ziel - 1))}. Du bist zu weit zurückgegangen.`], [da + k, 'Du bist vorwärts gegangen. Gesucht sind aber weniger.'], [r.e(ziel), 'Zähle die Schritte rückwärts noch einmal.'],
    ].filter(([, text]) => !(text as string).includes(` ${t(ziel)}.`)) as [number, string][])] },
    weg: `${Array.from({ length: k + 1 }, (_, j) => t(W(da - j))).join(', ')}: Das sind ${MAL[k].replace('mal', '')} Schritte zurück. Gesucht ist ${r.name(ziel)}.`,
    hinweise: [r.was, `Rückwärts wird es immer weniger. Dividiere jedes Mal durch ${f}.`, `${satz(r, da - 1)}.`],
    schritte: () => [
      zk('Einen Schritt zurück', `${satz(r, da)}. Wie viele sind es einen Schritt vorher?`, `${r.ding}:`, W(da - 1), `Dividiere durch ${f}.`, `${t(g)} : ${f} = ${t(W(da - 1))}.`, { art: 'schritte', op: `: ${f}`, karten: [t(g), t(W(da - 1))], namen: [r.name(da), r.name(da - 1)] }),
      zk('Noch ein Schritt zurück', `Gehe noch einen Schritt zurück. Wie viele sind es dort?`, `${r.ding}:`, W(da - 2), `Dividiere noch einmal durch ${f}.`, `${t(W(da - 1))} : ${f} = ${t(W(da - 2))}.`, { art: 'schritte', op: `: ${f}`, karten: [t(g), t(W(da - 1)), t(W(da - 2))], namen: [r.name(da), r.name(da - 1), r.name(da - 2)] }),
    ],
  }
  return {
    schluessel: `v${r.id}|${a}|${k}`, sorte: `v${r.id}`, frage: `${r.regel} ${satz(r, da)}. ${r === REIS ? `Wie viele Körner liegen auf Feld ${ziel}?` : `Wie viele Personen sind es in Runde ${ziel}?`}`,
    spiel: { art: 'tZahlen', tipp: `Gehe Schritt für Schritt und multipliziere jedes Mal mit ${f}.`, felder: [feld(r.ding, w, [
      [g * f, `So viele sind es ${wo(r, da + 1)}. Gesucht ist ${r.name(ziel)}.`], ...(k === 3 ? [[g * f * f, `So viele sind es ${wo(r, da + 2)}. Gesucht ist ${r.name(ziel)}.`] as [number, string]] : []),
      [g + k, `Es kommen nicht ${k} dazu. Es wird jedes Mal multipliziert.`], [g + f * k, `Es kommen nicht immer ${f} dazu. Es wird jedes Mal multipliziert.`], [g + f, `Es kommen nicht ${f} dazu. Es wird jedes Mal multipliziert.`], [g * f * k, `Du hast mit ${f} und mit ${k} multipliziert. Gehe lieber Schritt für Schritt.`], [w * f, 'Du bist einen Schritt zu weit gegangen.'],
    ])] },
    weg: `${Array.from({ length: k + 1 }, (_, j) => t(W(da + j))).join(', ')}. ${satz(r, ziel)}.`,
    hinweise: [r.was, `Es sind immer ${r.mehr}.`, `Von ${r.name(da)} bis ${r.name(ziel)} sind es ${k === 2 ? 'zwei' : 'drei'} Schritte.`],
    schritte: () => [
      zk('Wie viele Schritte?', `Wie viele Schritte sind es von ${r.name(da)} bis ${r.name(ziel)}?`, 'Schritte:', k, 'Zähle die Pfeile, nicht die Karten.', `Es sind ${k} Schritte. Bei jedem Schritt wird mit ${f} multipliziert.`, { art: 'schritte', op: `⋅ ${f}`, karten: Array.from({ length: k + 1 }, (_, j) => (j ? '□' : t(g))), namen: Array.from({ length: k + 1 }, (_, j) => r.name(da + j)) }),
      zk('Der erste Schritt', `${satz(r, da)}. Wie viele sind es ${wo(r, da + 1)}?`, `${r.ding}:`, g * f, `Multipliziere mit ${f}.`, `${t(g)} ⋅ ${f} = ${t(g * f)}.`, { art: 'schritte', op: `⋅ ${f}`, karten: [t(g), t(g * f)], namen: [r.name(da), r.name(da + 1)] }),
    ],
  }
})

export const WURZEL2: Record<string, PErzeuger> = { 'wurzel2-schachteln': schachteln, 'wurzel2-kette': lang, 'wurzel2-waage': waage, 'wurzel2-reis': reis }
