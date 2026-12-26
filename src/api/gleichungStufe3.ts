/* «Gleichungen», Level 3: Rückwärts rechnen (docs/STUFENPLAN-GLEICHUNGEN.md). Das Kind macht Rechenschritte rückgängig. */
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { fehler, mische, sammle, waehle, wk, zk, type GErzeuger, type Zufall } from './gleichungBau'
import { einsetzText, einsetzen, gegen, mitZahl, schritt, zeigZahl } from './gleichungSpiel'

/** Eine Gleichung bleibt im Text auf einer Zeile */
const fest = (t: string) => t.replace(/ /g, '\u00a0')
const zahlenIn = (t: string) => (t.match(/\d+/g) ?? []).map(Number)
type Zeichen = '+' | '−' | '⋅' | '÷'
const ZEICHEN: Zeichen[] = ['+', '−', '⋅', '÷']
const NAME: Record<Zeichen, string> = { '+': 'ein Plus', '−': 'ein Minus', '⋅': 'ein Mal', '÷': 'ein Geteilt' }
const zeichen = (op: string) => op[0] as Zeichen
const zahl = (op: string) => Number(op.slice(2))
const punkt = (op: string) => zeichen(op) === '⋅' || zeichen(op) === '÷'
/** «+ 8» wird «plus 8» */
const wort = (op: string) => `${{ '+': 'plus', '−': 'minus', '⋅': 'mal', '÷': 'geteilt durch' }[zeichen(op)]} ${zahl(op)}`
/** Ein Schritt an x: «x + 8» oder «8x» */
const term1 = (op: string) => (zeichen(op) === '⋅' ? `${zahl(op)}x` : `x ${op}`)
/** «23 − 8 = 15» */
const rechnung = (n: number, op: string) => `${zeigZahl(n)} ${op} = ${zeigZahl(schritt(n, op))}`
const HEISST = (op: string) => (zeichen(op) === '⋅' ? `${zahl(op)}x heisst ${zahl(op)} ⋅ x. ` : '')

/* ═══════ Karten der Erklärung zu einem Schritt ═══════ */
const PASSIERT = (z: Zeichen, n: number) => ({ '+': `${n} kommt dazu`, '−': `${n} kommt weg`, '⋅': `mal ${n}`, '÷': `geteilt durch ${n}` })[z]
function einSchritt(z: Zufall, op: string, ziel: number, probe: number): ErkKarte[] {
  const n = zahl(op), g = `${term1(op)} = ${ziel}`, gibt = schritt(probe, op)
  return [
    wk('Was ist passiert?', `Das x geht durch eine Maschine. Was macht sie bei ${fest(g)} mit x?`, mische(z, ZEICHEN.map((q) => PASSIERT(q, n))), PASSIERT(zeichen(op), n), zeichen(op) === '⋅' ? 'Zwischen der Zahl und dem x steht ein Rechenzeichen, das man nicht schreibt.' : 'Schau auf das Rechenzeichen nach dem x.', `${HEISST(op)}Die Maschine rechnet ${wort(op)}, und heraus kommt ${ziel}.`, { art: 'maschine', op, ziel }),
    wk('Und zurück', `Jetzt läuft die Maschine rückwärts. Was macht sie mit ${ziel}?`, mische(z, ZEICHEN.map((q) => `${q} ${n}`)), gegen(op), `Du suchst das Gegenteil von ${wort(op)}.`, `Das Gegenteil von ${wort(op)} ist ${wort(gegen(op))}. So kommst du zurück zu x.`, { art: 'maschine', op, ziel, zurueck: true }),
    probeKarte(g, probe, gibt, ziel),
  ]
}
/** Eine Zahl prüfen, die nicht passt */
const probeKarte = (g: string, probe: number, gibt: number, ziel: number): ErkKarte => zk('Die Probe', `Jemand sagt: x = ${probe}. Prüfe es und setze ${probe} für x ein. Wie viel gibt es?`, 'Ergebnis:', gibt, `Schreibe ${probe} an die Stelle von x.`, `${mitZahl(g.split(' = ')[0], probe)} = ${gibt}. Das ist nicht ${ziel}, also stimmt x = ${probe} nicht. Mach diese Probe auch mit deiner Zahl.`, { art: 'einsetzen', term: g.split(' = ')[0], x: probe, gibt })
/** Zahl für die Probe: nicht die Lösung, und die Rechnung geht auf */
function daneben(op: string, w: number): number {
  const n = zeichen(op) === '÷' ? zahl(op) : 2, p = w - n
  return p > 0 && schritt(p, op) > 0 ? p : w + n
}

/* ═══════ 1. Rückwärtstaste ═══════ */
/** Tipp zu einer falschen Taste oder Umkehrung */
function tastenTipp(op: string, taste: string): string {
  if (taste === op) return `${taste} macht den gleichen Schritt noch einmal. Du willst aber zurück.`
  return `Mit ${zeichen(taste)} machst du ${NAME[zeichen(gegen(taste))]} rückgängig. ${zeichen(op) === '⋅' ? `${zahl(op)}x heisst aber ${zahl(op)} ⋅ x.` : `Hier steht ${NAME[zeichen(op)]}.`}`
}
const ZURUECK3 = (op: string): string => ({ '+': `Zu x kamen ${zahl(op)} dazu. Nimm sie wieder weg.`, '−': `Von x kamen ${zahl(op)} weg. Gib sie wieder dazu.`, '⋅': `x wurde mal ${zahl(op)} gerechnet. Teile wieder durch ${zahl(op)}.`, '÷': `x wurde durch ${zahl(op)} geteilt. Rechne mal ${zahl(op)}.` })[zeichen(op)]
const PAARE = 'Plus und Minus machen sich gegenseitig rückgängig. Mal und Geteilt auch.'
/** Zufälliger Schritt: Lösung w und Ergebnis sind ganze Zahlen über null */
function wurf1(z: Zufall, q: Zeichen, gross: boolean): { op: string; w: number; ziel: number } | null {
  const n = punkt(`${q} 1`) ? von(z, gross ? 3 : 2, gross ? 12 : 9) : von(z, gross ? 15 : 3, gross ? 70 : 20)
  const w = q === '÷' ? n * von(z, 3, 12) : q === '⋅' ? von(z, 3, gross ? 15 : 12) : von(z, gross ? 20 : 4, gross ? 99 : 40)
  const op = `${q} ${n}`, ziel = schritt(w, op)
  return ziel < 2 || w === n || ziel === n || ziel === w ? null : { op, w, ziel }
}
const taste: GErzeuger = (s) => sammle(23100 + s, (z, i) => {
  if (s === 3) {
    const teilen = i % 3 === 2, x = teilen ? von(z, 3, 12) : von(z, 6, 60), c = teilen ? von(z, 3, 12) : von(z, 5, 50), b = teilen ? x * c : x + c
    if (x === c || b > 100 && !teilen) return null
    const g = `${b} ${teilen ? '÷' : '−'} x = ${c}`, ops = teilen ? [`${b} ÷ ${c}`, `${b} ⋅ ${c}`, `${b} − ${c}`] : [`${b} − ${c}`, `${b} + ${c}`, `${c} − ${b}`], probe = teilen ? [2, 3, 4, 1].find((p) => p !== x && b % p === 0)! : x > 12 ? x - 5 : x + 2
    if ([0, probe].includes(Math.max(0, einsetzen(g.split(' = ')[0], probe)))) return null
    return {
      schluessel: g, sorte: teilen ? 'teilen' : 'minus', frage: `Löse die Gleichung: ${fest(g)}`,
      spiel: { art: 'gZahl', name: 'x', wert: x, einheit: '', gleichung: g, tipp: '', fehler: fehler(x, teilen
        ? [[b * c, `Setze ein: ${b} ÷ ${b * c} ist kleiner als 1. Durch welche Zahl teilst du ${b}, damit es ${c} gibt?`]]
        : [[b + c, `${b} − ${b + c} ist kleiner als null. Wie viel kommt von ${b} weg, damit ${c} bleiben?`]]) },
      weg: `${ops[0]} = ${x}. Probe: ${b} ${teilen ? '÷' : '−'} ${x} = ${c}.`,
      hinweise: teilen ? ['Steht x am Anfang oder hinten?', `Überlege: Wie oft hat x in ${b} Platz?`, `${c}x gibt ${b}.`] : ['Steht x am Anfang oder hinten?', 'Überlege: Wie viel kommt weg, und wie viel bleibt?', `${c} und x sind zusammen ${b}.`],
      schritte: () => [
        teilen
          ? wk('Ein Streifen hilft', `Der Streifen ist ${b} lang. Das x hat darin genau ${c}-mal Platz. Wie rechnest du x aus?`, mische(z, ops), ops[0], `Der Streifen besteht aus ${c} gleich langen Stücken.`, `Teile ${b} in ${c} gleich lange Stücke. Ein Stück ist x.`, { art: 'band', zeilen: [{ stuecke: [{ w: b }] }, { stuecke: Array.from({ length: c }, () => ({ w: x, x: true })) }], zahlen: true, teilen: true })
          : wk('Ein Streifen hilft', `Von ${b} kommt x weg, und ${c} bleiben. Wie rechnest du x aus?`, mische(z, ops), ops[0], `Der ganze Streifen ist ${b} lang. Welches Stück kennst du schon?`, `Nimm von ${b} das bekannte Stück weg. Übrig bleibt x.`, { art: 'band', zeilen: [{ stuecke: [{ w: b }] }, { stuecke: [{ w: x, x: true }, { w: c }] }], zahlen: true, ohne: true }),
        probeKarte(g, probe, einsetzen(g.split(' = ')[0], probe), c),
      ],
    }
  }
  const r = wurf1(z, ZEICHEN[i % 4], s === 2)
  if (!r) return null
  const { op, w, ziel } = r, n = zahl(op), g = `${term1(op)} = ${ziel}`, back = gegen(op)
  const weg = `${fest(rechnung(ziel, back))}. Probe: ${fest(`${mitZahl(term1(op), w)} = ${ziel}`)}.`
  const nochmals = schritt(ziel, op), falsch: [number, string][] = [[nochmals, einsetzText(g, nochmals)]]
  if (s === 2) {
    const anders = punkt(op) ? (zeichen(op) === '⋅' ? ziel - n : ziel + n) : 0
    if (anders > 0) falsch.unshift([anders, zeichen(op) === '⋅' ? `Du hast subtrahiert. ${HEISST(op)}Womit machst du ein Mal rückgängig?` : 'Du hast addiert. Womit machst du ein Geteilt rückgängig?'])
  }
  const hinweise: [string, string, string] = ['Was ist mit x passiert?', `${PAARE}${zeichen(op) === '⋅' ? ` ${HEISST(op).trim()}` : ''}`, ZURUECK3(op)]
  const rest = { schluessel: g, sorte: zeichen(op), weg, hinweise, schritte: () => einSchritt(z, op, ziel, daneben(op, w)) }
  if (s === 2) return { ...rest, frage: `Löse die Gleichung: ${fest(g)}`, spiel: { art: 'gZahl', name: 'x', wert: w, einheit: '', gleichung: g, tipp: '', fehler: fehler(w, falsch) } }
  const karten = ZEICHEN.map((q) => `${q} ${n}`)
  return {
    ...rest, frage: `${fest(g)}. Welche Taste macht den Schritt rückgängig? Wie gross ist x?`,
    spiel: { art: 'gWeg', zeig: 'taste', gleichung: g, hin: [op], karten, plaetze: [back], wert: w, fehler: fehler(w, falsch), falsch: Object.fromEntries(karten.filter((k) => k !== back).map((k) => [`0|${k}`, tastenTipp(op, k)])) },
  }
})

/* ═══════ 2. Gleichungs-Domino ═══════ */
const domino: GErzeuger = (s) => sammle(23200 + s, (z, i) => {
  if (s === 1) {
    const r = wurf1(z, ZEICHEN[i % 4], false)
    if (!r) return null
    const { op, w, ziel } = r, n = zahl(op), g = `${term1(op)} = ${ziel}`, back = gegen(op)
    const text = (k: string) => `x = ${ziel} ${k}`
    const tipp = (k: string) => {
      const x = schritt(ziel, k)
      if (k !== op) return `${punkt(op) ? 'Plus und Minus' : 'Mal und Geteilt'} gehören zusammen. ${zeichen(op) === '⋅' ? `Aber ${n}x heisst ${n} ⋅ x.` : `Hier steht ${NAME[zeichen(op)]}.`}`
      if (x < 1) return `${ziel} ${k} ist nicht grösser als null. Hier stand schon ${NAME[zeichen(op)]}. Was ist das Gegenteil?`
      return Number.isInteger(x) && Number.isInteger(schritt(x, op)) ? `Dann wäre x = ${zeigZahl(x)}. Aber ${mitZahl(term1(op), x)} gibt ${zeigZahl(schritt(x, op))}, nicht ${ziel}.` : 'Das ist nochmals geteilt. Du willst aber zurück.'
    }
    const falsch = ZEICHEN.map((q) => `${q} ${n}`).filter((k) => k !== back)
    if (falsch.some((k) => zahlenIn(tipp(k)).includes(w))) return null
    const weg = `Das Gegenteil von ${wort(op)} ist ${wort(back)}. Also ist ${fest(`x = ${ziel} ${back}`)}.`
    return {
      schluessel: g, sorte: zeichen(op), frage: `Welcher Dominostein passt zu ${fest(g)}?`,
      wahl: { richtig: 0, tipp: `Was ist das Gegenteil von ${wort(op)}?`, antworten: [{ text: text(back), feedback: weg }, ...falsch.map((k) => ({ text: text(k), feedback: tipp(k) }))] },
      weg, hinweise: ['Welches Rechenzeichen steht bei x?', `Rechne mit dem Gegenteil: Plus und Minus gehören zusammen, Mal und Geteilt auch.${zeichen(op) === '⋅' ? ` ${HEISST(op).trim()}` : ''}`, ZURUECK3(op)],
      schritte: () => einSchritt(z, op, ziel, daneben(op, w)),
    }
  }
  const HINWEIS2 = 'Rechne mit dem Gegenteil: Plus und Minus gehören zusammen, Mal und Geteilt auch.'
  if (s === 2) {
    const r = mische(z, ZEICHEN).slice(0, 3).map((q) => wurf1(z, q, false))
    if (r.some((x) => !x)) return null
    const l = r as { op: string; w: number; ziel: number }[], gleichungen = l.map((x) => `${term1(x.op)} = ${x.ziel}`), werte = l.map((x) => x.w)
    // Der vierte Stein ist ein typischer Fehler: der gleiche Schritt noch einmal
    const f = waehle(z, l), extra = schritt(f.ziel, f.op), steine = [...werte, extra].sort((a, b) => a - b)
    if (new Set(steine).size < 4 || extra < 1 || !Number.isInteger(extra) || extra > 150) return null
    if (gleichungen.some((g, k) => steine.some((x) => x !== werte[k] && zahlenIn(einsetzText(g, x)).includes(werte[k])))) return null
    const o = l[0], drei = { '+': `kommt ${zahl(o.op)} wieder weg`, '−': `kommt ${zahl(o.op)} wieder dazu`, '⋅': `teilst du wieder durch ${zahl(o.op)}`, '÷': `rechnest du wieder mal ${zahl(o.op)}` }[zeichen(o.op)]
    return {
      schluessel: [...gleichungen].sort().join('|'), frage: 'Lege zu jeder Gleichung die passende Lösung. Ein Stein bleibt übrig.', spiel: { art: 'gDomino', gleichungen, werte, steine },
      weg: `${l.map((x) => fest(rechnung(x.ziel, gegen(x.op)))).join(', ')}.`,
      hinweise: ['Welches Rechenzeichen steht bei x?', HINWEIS2, `Bei ${fest(gleichungen[0])} ${drei}.`],
      schritte: () => einSchritt(z, o.op, o.ziel, daneben(o.op, o.w)),
    }
  }
  const a = waehle(z, [0.5, 1.5, 2.5, 3.5, 4.5, 1.2, 0.2]), x1 = von(z, 2, 14), c1 = schritt(x1, `⋅ ${a}`), d = von(z, 11, 79) / 10, x2 = von(z, 11, 89) / 10, plus = i % 2 === 0
  const op2 = `${plus ? '+' : '−'} ${d}`, c2 = schritt(x2, op2)
  if (Number.isInteger(d) || Number.isInteger(x2) || c2 < 1 || x1 === 10 || x1 === c1 || c1 === a || x2 === d || x2 === c2) return null
  const gleichungen = [`${a}x = ${c1}`, `x ${op2} = ${c2}`], ab = schritt(c1, `− ${a}`)
  const text = `${a}x heisst ${a} ⋅ x. ${ab > 0 ? einsetzText(gleichungen[0], ab) : ''}`.trim()
  if (ab === x1) return null
  return {
    schluessel: gleichungen.join('|'), sorte: plus ? 'plus' : 'minus', frage: `Löse beide Gleichungen: ${fest(gleichungen[0])} und ${fest(gleichungen[1])}`,
    spiel: { art: 'gZahlen', gleichungen, werte: [x1, x2], fehler: ab > 0 ? [{ wert: ab, text }] : [] },
    weg: `${fest(rechnung(c1, `÷ ${a}`))} und ${fest(rechnung(c2, gegen(op2)))}.`,
    hinweise: ['Welches Rechenzeichen steht bei x?', `${HINWEIS2} ${a}x heisst ${a} ⋅ x.`, `${fest(gleichungen[0])}: Teile ${c1} durch ${a}.`],
    schritte: () => einSchritt(z, `⋅ ${a}`, c1, 10),
  }
})

/* ═══════ Zwei und drei Schritte ═══════ */
interface Kette { g: string; ops: string[]; w: number; /** Zahl nach jedem Schritt, am Schluss das Ergebnis */ werte: number[] }
const laufe = (w: number, ops: string[]) => ops.reduce<number[]>((l, op) => [...l, schritt(l[l.length - 1] ?? w, op)], [])
/** Der ganze Term zu den Schritten: «⋅ 3», «+ 4» wird «3x + 4» */
function term(ops: string[]): string {
  return ops.reduce((t, op) => (zeichen(op) === '⋅' ? (t === 'x' ? `${zahl(op)}x` : `${zahl(op)}(${t})`) : `${t} ${op}`), 'x')
}
function kette(w: number, ops: string[]): Kette | null {
  const werte = laufe(w, ops), ziel = werte[werte.length - 1], zahlen = [...ops.map(zahl), ...werte]
  if (zahlen.includes(w) || ops.some((op) => werte.includes(zahl(op))) || new Set(werte).size < werte.length || werte.some((n) => n < 2 || !Number.isInteger(n)) || ziel > 200 || new Set(ops.map(zahl)).size < ops.length) return null
  return { g: `${term(ops)} = ${ziel}`, ops, w, werte }
}
/** «25 − 4 = 21, dann 21 ÷ 3 = 7» */
const rueckweg = (k: Kette) => [...k.ops].reverse().map((op, i) => { const n = k.werte[k.werte.length - 1 - i]; return fest(rechnung(n, gegen(op))) }).join(', dann ')
const zurueckOps = (k: Kette) => [...k.ops].reverse().map(gegen)
const anfang = (k: Kette) => { const z = k.werte[k.werte.length - 1]; return `${fest(rechnung(z, gegen(k.ops[k.ops.length - 1])))}.` }

/** Karten zu mehreren Schritten. Der letzte Schritt zurück bleibt beim Kind */
function kettenKarten(z: Zufall, k: Kette): ErkKarte[] {
  const n = k.ops.length, letzter = k.ops[n - 1], b = { art: 'kette' as const, hin: k.ops, werte: k.werte }, ops = k.ops.map(wort)
  const klammer = /\(/.test(k.g), hilfe = klammer ? 'Die Klammer kommt zuerst dran.' : zeichen(k.ops[0]) === '⋅' ? HEISST(k.ops[0]).trim() : 'Geteilt kommt vor Plus und Minus.'
  return [
    wk('Der Hinweg', `Das x geht bei ${fest(k.g)} durch ${n === 2 ? 'zwei' : 'drei'} Schritte. Was passiert zuerst mit x?`, mische(z, n === 2 ? [...ops, wort(gegen(letzter))] : ops), ops[0], hilfe, `Der Weg ist: ${ops.join(', dann ')}. Am Schluss sind es ${k.werte[n - 1]}.`, { ...b, stand: 'hin', k: 0 }),
    wk('Der letzte Schritt zuerst', 'Die Schuhe ziehst du nach den Socken an, aber vor den Socken aus. Welchen Schritt machst du also zuerst rückgängig?', mische(z, ops), ops[n - 1], 'Welcher Schritt kam zuletzt?', `Zuletzt kam ${wort(letzter)}. Das Gegenteil ist ${wort(gegen(letzter))}.`, { ...b, stand: 'zuerst', k: 0 }),
    ...Array.from({ length: n - 1 }, (_, i): ErkKarte => {
      const op = gegen(k.ops[n - 1 - i]), start = k.werte[n - 1 - i], gibt = schritt(start, op)
      return zk(i ? 'Noch ein Schritt zurück' : 'Ein Schritt zurück', `Geh von ${start} aus einen Schritt zurück: ${wort(op)}. Wie viel gibt es?`, 'Ergebnis:', gibt, `Rechne ${start} ${op}.`, `${fest(rechnung(start, op))}. Jetzt fehlt nur noch ein Schritt bis x.`.replace('nur noch ein Schritt', i === n - 2 ? 'nur noch ein Schritt' : 'noch zwei Schritte').replace('fehlt noch zwei', 'fehlen noch zwei'), { ...b, stand: 'zurueck', k: i })
    }),
  ]
}

const GLEICH = 'Das ist ein Schritt vom Hinweg. Was ist das Gegenteil?'
/** Tipps zu falschen Karten auf dem Rückweg, «zuerst» für die falsche Reihenfolge */
function rueckTipps([erster, zweiter]: string[], zuerst: string): Record<string, string> {
  return {
    [`0|${gegen(erster)}`]: zuerst, [`0|${zweiter}`]: 'Das ist der gleiche Schritt noch einmal. Was ist das Gegenteil?', [`0|${erster}`]: GLEICH,
    [`1|${erster}`]: GLEICH, [`1|${zweiter}`]: `Der Schritt ${zweiter} ist schon rückgängig gemacht. Welcher Schritt ist noch übrig?`,
  }
}
const kartenZu = (z: Zufall, ops: string[]) => mische(z, [...ops, ...ops.map(gegen)])
const KETTE1 = 'Was passiert mit x, Schritt für Schritt?', KETTE2 = 'Geh den Weg zurück: Beginne beim letzten Schritt und rechne immer das Gegenteil.'

/* ═══════ 3. Pfeilkette ═══════ */
const pfeile: GErzeuger = (s) => sammle(23300 + s, (z, i) => {
  const pm = () => waehle(z, ['+', '−'])
  if (s === 3) {
    const a = von(z, 2, 6), b = von(z, 2, 9), c = von(z, 2, 15), w = von(z, 3, 12), innen = i % 2 ? '−' : '+', aussen = pm(), k = kette(w, [`${innen} ${b}`, `⋅ ${a}`, `${aussen} ${c}`])
    if (!k) return null
    const [klammer, , ziel] = k.werte, dir = (schritt(ziel, `${aussen} ${c}`)) / a, verrechnet = schritt(dir, gegen(k.ops[0]))
    return {
      schluessel: k.g, sorte: `${innen}${aussen}`, frage: `Löse die Gleichung: ${fest(k.g)}`,
      spiel: { art: 'gZahl', name: 'x', wert: w, einheit: '', gleichung: k.g, tipp: '', fehler: fehler(w, [[klammer, 'So viel ist die ganze Klammer. Gesucht ist nur x.'], [verrechnet, einsetzText(k.g, verrechnet)], [k.werte[1], `So viel ist ${fest(term(k.ops.slice(0, 2)))}. Gesucht ist nur x.`]]) },
      weg: `${rueckweg(k)}. Also ist ${fest(`x = ${w}`)}.`, hinweise: [KETTE1, KETTE2, anfang(k)], schritte: () => kettenKarten(z, k),
    }
  }
  const form = i % 3, a = von(z, 2, s === 1 ? 6 : 9), b = von(z, 2, s === 1 ? 12 : 20), w = form === 2 && s === 1 ? a * von(z, 2, 9) : von(z, 3, 12)
  const k = kette(w, form === 0 ? [`⋅ ${a}`, `+ ${b}`] : form === 1 ? [`⋅ ${a}`, `− ${b}`] : s === 1 ? [`÷ ${a}`, `${pm()} ${b}`] : [`${pm()} ${b}`, `⋅ ${a}`])
  if (!k) return null
  const mitte = k.werte[0], karten = kartenZu(z, k.ops), hin = s === 2
  const fehlt = `${mitte} steht in der Mitte der Kette. Ein Schritt zurück fehlt noch.`
  const nicht = 'Dieser Schritt steht nicht in der Gleichung. Baue zuerst den Hinweg.', [e, l] = k.ops
  const falsch = hin ? {
    [`0|${l}`]: form === 2 ? 'Die Klammer kommt zuerst dran. Was passiert dort mit x?' : `${HEISST(e)}Was passiert also zuerst mit x?`, ...Object.fromEntries([0, 1].flatMap((p) => k.ops.map((op) => [`${p}|${gegen(op)}`, nicht]))),
  } : rueckTipps(k.ops, `Der letzte Schritt war ${l}. Der kommt zuerst wieder weg.`)
  return {
    schluessel: k.g, sorte: String(form), frage: hin ? `Baue die Pfeilkette zu ${fest(k.g)} und finde\u00a0x.` : `Die Pfeilkette zeigt ${fest(k.g)}. Lege den Rückweg und finde\u00a0x.`,
    spiel: { art: 'gWeg', zeig: hin ? 'hin' : 'zurueck', gleichung: k.g, hin: k.ops, karten, plaetze: hin ? k.ops : zurueckOps(k), wert: w, fehler: fehler(w, [[mitte, fehlt]]), falsch },
    weg: `${hin ? `Hin: ${k.ops.join(', dann ')}. Zurück: ` : ''}${rueckweg(k)}. Also ist ${fest(`x = ${w}`)}.`, hinweise: [KETTE1, KETTE2, anfang(k)], schritte: () => kettenKarten(z, k),
  }
})

/* ═══════ 4. Socken und Schuhe ═══════ */
const PERSONEN = [['Lia', 'Lias', 'Sie'], ['Noah', 'Noahs', 'Er'], ['Mila', 'Milas', 'Sie'], ['Ben', 'Bens', 'Er']] as const
const ZULETZT = 'Was ist mit x zuletzt passiert?', ZUERST = 'Was zuletzt kam, machst du zuerst rückgängig.'
const socken: GErzeuger = (s) => sammle(23400 + s, (z, i) => {
  const a = von(z, 2, s === 1 ? 6 : 9), b = von(z, 2, s === 1 ? 15 : 12), zeich = waehle(z, ['+', '−'])
  if (s === 2) {
    const k = kette(von(z, 3, 14), [`${i % 2 ? '−' : '+'} ${b}`, `⋅ ${a}`])
    if (!k) return null
    const verkehrt = schritt(k.werte[0], k.ops[0])
    return {
      schluessel: k.g, sorte: String(i % 2), frage: `${fest(k.g)}. Bringe die Schritte für den Rückweg in die richtige Reihenfolge und finde\u00a0x.`,
      spiel: { art: 'gWeg', zeig: 'liste', gleichung: k.g, hin: k.ops, karten: kartenZu(z, k.ops), plaetze: zurueckOps(k), wert: k.w, fehler: fehler(k.w, [[k.werte[0], 'So viel ist die ganze Klammer. Gesucht ist nur x.'], [verkehrt, einsetzText(k.g, verkehrt)]]), falsch: rueckTipps(k.ops, `Zuerst wurde die Klammer gerechnet, dann mal ${a}. Was war zuletzt?`) },
      weg: `${rueckweg(k)}. Also ist ${fest(`x = ${k.w}`)}.`, hinweise: [ZULETZT, ZUERST, anfang(k)], schritte: () => kettenKarten(z, k),
    }
  }
  const teilen = s === 1 ? i % 3 === 2 : i % 3 !== 2, k = kette(teilen ? a * von(z, 2, 9) : von(z, 3, 12), [`${teilen ? '÷' : '⋅'} ${a}`, `${zeich} ${b}`])
  if (!k) return null
  const ziel = k.werte[1], stueck = `So viel ist ${fest(term([k.ops[0]]))}. Gesucht ist x.`, verrechnet = schritt(schritt(ziel, k.ops[1]), gegen(k.ops[0]))
  const falsch: [number, string][] = [[k.werte[0], stueck], [verrechnet, einsetzText(k.g, verrechnet)]]
  if (s === 1) return {
    schluessel: k.g, sorte: String(i % 3), frage: `${fest(k.g)}. Welchen Schritt machst du zuerst rückgängig? Wie gross ist x?`,
    spiel: { art: 'gWeg', zeig: 'schuhe', gleichung: k.g, hin: k.ops, karten: i % 2 ? k.ops : [...k.ops].reverse(), plaetze: [k.ops[1]], wert: k.w, fehler: fehler(k.w, falsch), falsch: { [`0|${k.ops[0]}`]: `Zuerst wurde x ${teilen ? `durch ${a} geteilt` : `mal ${a} gerechnet`}, dann kam ${k.ops[1]}. Was war zuletzt?` } },
    weg: `${rueckweg(k)}. Also ist ${fest(`x = ${k.w}`)}.`, hinweise: [ZULETZT, ZUERST, anfang(k)], schritte: () => kettenKarten(z, k),
  }
  const [name, wessen, wer] = PERSONEN[i % 4], m = schritt(ziel, gegen(k.ops[0])), e = schritt(m, gegen(k.ops[1]))
  if (!Number.isInteger(m) || e < 1 || [m, e].includes(k.w)) return null
  return {
    schluessel: k.g, sorte: teilen ? 'teilen' : 'mal', frage: `${name} löst ${fest(k.g)}. ${wer} rechnet ${fest(rechnung(ziel, gegen(k.ops[0])))} und dann ${fest(rechnung(m, gegen(k.ops[1])))}. Das ist falsch. Wie gross ist x?`,
    spiel: { art: 'gZahl', name: 'x', wert: k.w, einheit: '', gleichung: k.g, tipp: '', fehler: fehler(k.w, [[e, `Das ist ${wessen} Ergebnis. Die Reihenfolge stimmt nicht: Welcher Schritt kam zuletzt?`], ...falsch]) },
    weg: `Zuerst muss ${k.ops[1]} weg: ${rueckweg(k)}. Also ist ${fest(`x = ${k.w}`)}.`, hinweise: [ZULETZT, ZUERST, anfang(k)], schritte: () => kettenKarten(z, k),
  }
})

export const GLEICHUNG3: Record<string, GErzeuger> = { 'gleichung3-taste': taste, 'gleichung3-domino': domino, 'gleichung3-kette': pfeile, 'gleichung3-socken': socken }
