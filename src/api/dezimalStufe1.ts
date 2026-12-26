/* «Dezimalzahlen», Level 1: Zehntel, Hundertstel, Tausendstel (docs/STUFENPLAN-DEZIMALZAHLEN.md). */
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { fehler, sammle, wk, zk, type DErzeuger, type Zufall } from './dezimalBau'
import { besteVerteilung, dez, geschoben, STELLEN, STELLENWERT, stellenWert, type DezimalSpiel, type DFehler, type DSchoko, type DSkala, schokoText } from './dezimalSpiel'
import { waehle } from './teilerBau'

export const DREI = STELLEN.slice(0, 3)
/** Die Spalte im dritten Fall: «bei den Zehnteln» */
export const DEN = ['Einern', 'Zehnteln', 'Hundertsteln', 'Tausendsteln']
const ziffernVon = (t: number, bis = 3): string[] => STELLENWERT.slice(0, bis).map((w, i) => String(i ? Math.floor(t / w) % 10 : Math.floor(t / w)))
const stueck = (n: number) => `${n} Stückchen`
const reihen = (n: number) => `${n} ${n === 1 ? 'Reihe' : 'Reihen'}`
const sind = (n: number) => (n === 1 ? 'ist' : 'sind')

/* ═══════ 1. Schokolade brechen ═══════ */
const zehnFuerEins = (): ErkKarte => zk(
  'Zehn für eins', 'Die Stückchen rücken gleich zu einer Reihe zusammen. Wie viele Stückchen hat eine ganze Reihe?', 'Stückchen:', 10000,
  'Zähle die Stückchen. Nach fünf kommt ein kleiner Abstand.', '10 Stückchen sind eine Reihe. Und 10 Reihen sind eine ganze Tafel.', { art: 'buendeln', was: 'stueckchen', n: 10 })
const H_SCHOKO1 = 'Was ist eine Tafel wert, was eine Reihe und was ein Stückchen?', H_SCHOKO2 = '10 Stückchen sind eine Reihe. 10 Reihen sind eine Tafel.'
const ERST_REIHEN = 'Rechne zuerst nur die Reihen aus. Danach kommen die Stückchen dazu.'
const schokolade: DErzeuger = (g) => sammle(12100 + g, (z) => {
  if (g === 1) {
    const s: DSchoko = { t: von(z, 1, 2), r: von(z, 0, 9), s: von(z, 1, 9) }, w = stellenWert([s.t, s.r, s.s])
    if (s.r === s.s) return null
    return {
      schluessel: String(w), frage: 'Eine ganze Tafel ist 1. Wie viel Schokolade liegt hier?',
      spiel: { art: 'dZahl', wert: w, einheit: '', schoko: s, tipp: ERST_REIHEN, fehler: fehler(w, [
        [stellenWert([s.t, s.s, s.r]), s.r ? 'Schau genau: Was ist grösser, eine Reihe oder ein Stückchen?' : 'Hier liegt keine ganze Reihe, nur einzelne Stückchen.'],
        [1000 * (s.t + s.r + s.s), 'Du hast alle Teile gezählt. Sie sind aber nicht gleich gross.'], [100 * w, 'Eine ganze Tafel ist 1. Wo muss der Punkt stehen?'],
      ]) },
      weg: `${s.t} ${s.t === 1 ? 'Tafel ist' : 'Tafeln sind'} ${s.t}. ${s.r ? `${reihen(s.r)} ${sind(s.r)} ${dez(100 * s.r)}. ` : ''}${stueck(s.s)} ${sind(s.s)} ${dez(10 * s.s)}. Zusammen sind das ${dez(w)}.`,
      hinweise: [H_SCHOKO1, H_SCHOKO2, s.t === 1 ? 'Beginne mit der ganzen Tafel. Das ist 1.' : 'Beginne mit den ganzen Tafeln. Das sind 2.'],
      schritte: () => [
        zehnFuerEins(),
        zk('In die Stellentafel', 'Jede Tafel kommt zu den Einern, jede Reihe zu den Zehnteln. Die Stückchen kommen zu den Hundertsteln. Welche Ziffer steht dort?', 'Hundertstel:', 1000 * s.s, 'Zähle nur die einzelnen Stückchen.', `${stueck(s.s)} ${sind(s.s)} ${s.s} Hundertstel, also ${dez(10 * s.s)}.`, { art: 'einordnen', schoko: s, hell: 2 }),
      ],
    }
  }
  if (g === 2) {
    const l = [von(z, 0, 3), von(z, 0, 9), von(z, 0, 9)], w = stellenWert(l)
    if (l.filter(Boolean).length < 2 || (l[1] && l[2] && von(z, 0, 2) > 0) || l[1] === l[2]) return null
    return {
      schluessel: String(w), frage: `Eine ganze Tafel ist 1. Lege ${dez(w)}.`, spiel: { art: 'dLegen', wert: w },
      weg: `${dez(w)} hat ${l.map((n, i) => `${n} ${DREI[i]}`).join(', ')}. Das sind ${schokoText({ t: l[0], r: l[1], s: l[2] })}.`,
      hinweise: [H_SCHOKO1, H_SCHOKO2, l[0] ? 'Lege zuerst die ganzen Tafeln.' : 'Eine ganze Tafel wäre zu viel. Beginne mit den Reihen.'],
      schritte: () => [
        zehnFuerEins(),
        wk('In die Stellentafel', 'Eine Reihe ist ein Zehntel einer Tafel. In welcher Spalte zählst du die Reihen?', DREI, 'Zehntel', 'Eine Tafel hat 10 Reihen. Eine Reihe ist also 0.1.', 'Tafeln sind Einer, Reihen sind Zehntel und Stückchen sind Hundertstel.', { art: 'ziffern', ziffern: ziffernVon(w), neu: [], hell: 1 }),
      ],
    }
  }
  const sorte = waehle(z, ['a', 'a', 'b', 'c'] as const), anfang = 'Eine Tafel Schokolade ist 1. Sie hat 10 Reihen mit je 10 Stückchen.'
  if (sorte === 'a') {
    const n = von(z, 11, 29), m = von(z, 1, 9), w = 100 * n + 10 * m
    if (n % 10 === 0) return null
    return {
      schluessel: `a${w}`, sorte, frage: `${anfang} Du hast ${reihen(n)} und ${stueck(m)}. Welche Zahl ist das?`,
      spiel: { art: 'dZahl', wert: w, einheit: '', tipp: ERST_REIHEN, fehler: fehler(w, [
        [1000 * n + 100 * m, `${n} Reihen sind nicht ${n} Tafeln. Wie viele Reihen hat eine Tafel?`], [1000 * n + 10 * m, `${n} Reihen sind nicht ${n} Tafeln. Wie viele Reihen hat eine Tafel?`],
        [10 * (n + m), 'Du hast Reihen und Stückchen zusammengezählt. Eine Reihe ist mehr wert als ein Stückchen.'], [100 * (n + m), 'Du hast Reihen und Stückchen zusammengezählt. Eine Reihe ist mehr wert als ein Stückchen.'],
        [10 * n + m, 'Eine Reihe ist 0.1, nicht 0.01.'],
      ]) },
      weg: `${n} Reihen sind ${dez(100 * n)}. ${stueck(m)} ${sind(m)} ${dez(10 * m)}. Zusammen sind das ${dez(w)}.`,
      hinweise: [H_SCHOKO1, H_SCHOKO2, 'Je 10 Reihen sind eine Tafel. Wie viele Reihen bleiben übrig?'],
      schritte: () => [
        zk('Zehn für eins', `Hier liegen ${n} Reihen. Je 10 Reihen werden eine Tafel. Wie viele Reihen bleiben übrig?`, 'Reihen:', 1000 * (n % 10), 'In jedem Stapel mit 10 Reihen steckt eine Tafel. Zähle den Rest.', `${n} Reihen sind ${n < 20 ? '1 Tafel' : '2 Tafeln'} und ${reihen(n % 10)}. Das sind ${dez(100 * n)}.`, { art: 'buendeln', was: 'reihe', n }),
        zk('In die Stellentafel', `Dazu ${m === 1 ? 'kommt' : 'kommen'} noch ${stueck(m)}. Welche Ziffer steht bei den Hundertsteln?`, 'Hundertstel:', 1000 * m, 'Ein Stückchen ist ein Hundertstel.', `${stueck(m)} ${sind(m)} ${dez(10 * m)}.`, { art: 'ziffern', ziffern: ziffernVon(w), neu: [2], hell: 2 }),
      ],
    }
  }
  if (sorte === 'b') {
    const n = von(z, 101, 299), w = 10 * n
    if (n % 10 === 0) return null
    return {
      schluessel: `b${w}`, sorte, frage: `${anfang} Du hast ${stueck(n)}. Welche Zahl ist das?`,
      spiel: { art: 'dZahl', wert: w, einheit: '', tipp: 'Lege in Gedanken zuerst ganze Tafeln. Was bleibt übrig?', fehler: fehler(w, [
        [1000 * n, `Das wären ${n} ganze Tafeln.`], [100 * n, `Das wären ${n} Reihen. Du hast aber Stückchen.`], [n, 'Das ist weniger als eine Tafel. Wie viele Stückchen hat eine Tafel?'],
      ]) },
      weg: `100 Stückchen sind 1 Tafel. ${n} Stückchen sind ${n} Hundertstel, also ${dez(w)}.`,
      hinweise: [H_SCHOKO1, H_SCHOKO2, '100 Stückchen sind eine Tafel. Wie viele Stückchen bleiben übrig?'],
      schritte: () => [
        zehnFuerEins(),
        zk('Hundert für eins', `100 Stückchen sind eine Tafel. Wie viele ganze Tafeln gibt es aus ${n} Stückchen?`, 'Tafeln:', 1000 * Math.floor(n / 100), `Wie oft passt 100 in ${n}?`, `${Math.floor(n / 100) * 100} Stückchen sind ${n < 200 ? '1 Tafel' : '2 Tafeln'}. Diese Ziffer steht bei den Einern.`, { art: 'ziffern', ziffern: ziffernVon(w), neu: [0], hell: 0 }),
      ],
    }
  }
  const r = von(z, 1, 6), n = von(z, 11, 29), w = 100 * r + 10 * n
  if (n % 10 === 0) return null
  return {
    schluessel: `c${r}|${n}`, sorte, frage: `${anfang} Du hast ${reihen(r)} und ${stueck(n)}. Welche Zahl ist das?`,
    spiel: { art: 'dZahl', wert: w, einheit: '', tipp: ERST_REIHEN, fehler: fehler(w, [
      [1000 * r + 10 * n, 'Eine Reihe ist keine ganze Tafel.'], [100 * r + n, `${n} Stückchen sind mehr als eine Reihe.`], [10 * (r + n), 'Du hast Reihen und Stückchen zusammengezählt. Eine Reihe ist mehr wert als ein Stückchen.'],
      [100 * (r + n), 'Du hast Reihen und Stückchen zusammengezählt. Eine Reihe ist mehr wert als ein Stückchen.'], [100 * r + 10 * (n % 10), `${n} Stückchen sind mehr als eine Reihe.`],
    ]) },
    weg: `${reihen(r)} ${sind(r)} ${dez(100 * r)}. ${stueck(n)} sind ${dez(10 * n)}. Zusammen sind das ${dez(w)}.`,
    hinweise: [H_SCHOKO1, H_SCHOKO2, 'Je 10 Stückchen sind eine Reihe. Wie viele Stückchen bleiben übrig?'],
    schritte: () => [
      zk('Zehn für eins', `Hier liegen ${stueck(n)}. Je 10 Stückchen werden eine Reihe. Wie viele Stückchen bleiben übrig?`, 'Stückchen:', 1000 * (n % 10), 'In jeder Zeile mit 10 Stückchen steckt eine Reihe. Zähle den Rest.', `${stueck(n)} sind ${reihen(Math.floor(n / 10))} und ${stueck(n % 10)}.`, { art: 'buendeln', was: 'stueckchen', n }),
      zk('In die Stellentafel', `Du hattest schon ${reihen(r)}. Jetzt ${n < 20 ? 'kommt 1 Reihe' : 'kommen 2 Reihen'} dazu. Welche Ziffer steht bei den Zehnteln?`, 'Zehntel:', 1000 * (r + Math.floor(n / 10)), 'Zähle alle Reihen zusammen.', `${r} + ${Math.floor(n / 10)} = ${r + Math.floor(n / 10)}. Reihen sind Zehntel.`, { art: 'ziffern', ziffern: ziffernVon(w), neu: [1], hell: 1 }),
    ],
  }
})

/* ═══════ 2. Plättchen wandern ═══════ */
const wertKarte = (): ErkKarte => wk(
  'Was ist ein Plättchen wert?', 'In jeder Spalte liegt ein Plättchen. In welcher Spalte ist es am wenigsten wert?', DREI, 'Hundertstel',
  'Ein Einer ist 1, ein Zehntel ist 0.1. Und ein Hundertstel?', 'Ein Hundertstel ist 0.01. Nach rechts wird ein Plättchen immer 10-mal weniger wert.', { art: 'tafel', stellen: [1, 1, 1], hell: 2 })
const plaettchen: DErzeuger = (g) => sammle(12200 + g, (z) => {
  if (g === 1) {
    const l = [von(z, 1, 9), von(z, 1, 9), von(z, 1, 9)], i = von(z, 1, 2), n = l[i], w = n * STELLENWERT[i], t = dez(stellenWert(l))
    if (new Set(l).size < 3) return null
    return {
      schluessel: `${t}|${i}`, frage: `Wie viel ist die Ziffer ${n} in ${t} wert? Schreibe eine Dezimalzahl.`,
      spiel: { art: 'dZahl', wert: w, einheit: '', ziffer: { text: t, stelle: i + 1 }, tipp: 'In welcher Spalte der Stellentafel steht die Ziffer?', fehler: fehler(w, [
        [1000 * n, `${n} wäre der Wert, wenn die Ziffer bei den Einern stehen würde.`], i === 1 ? [10 * n, `${dez(10 * n)} wären Hundertstel. Zähle die Stellen nach dem Punkt.`] : [100 * n, `${dez(100 * n)} wären Zehntel. Zähle die Stellen nach dem Punkt.`],
        [n, `${dez(n)} wären Tausendstel. Zähle die Stellen nach dem Punkt.`],
      ]) },
      weg: `Die Ziffer ${n} steht bei den ${DEN[i]}. ${n} ${STELLEN[i]} ${sind(n)} ${dez(w)}.`,
      hinweise: ['Wo steht die Ziffer: vor oder nach dem Punkt?', 'Nach dem Punkt kommen zuerst die Zehntel, dann die Hundertstel.', `Die Ziffer ${l[0]} steht bei den Einern. Welche Stelle kommt danach?`],
      schritte: () => [
        wertKarte(),
        wk('Wo steht die Ziffer?', `Die Zahl ${t} steht in der Stellentafel. In welcher Spalte steht die Ziffer ${n}?`, DREI, STELLEN[i], 'Der Punkt steht nach den Einern. Zähle von dort weiter.', `Die Ziffer ${n} steht bei den ${DEN[i]}.`, { art: 'ziffern', ziffern: l.map(String), neu: [], hell: i }),
      ],
    }
  }
  if (g === 2) {
    const l = [von(z, 1, 5), von(z, 1, 7), von(z, 1, 7)], a = von(z, 0, 2), b = von(z, 0, 2), k = von(z, 0, 3) ? 1 : 2
    if (a === b || l[a] < k + 1 || l[b] + k > 9) return null
    const s = { art: 'dSchieben' as const, stellen: l, von: a, zu: b, k }, neu = geschoben({ ...s, fehler: [], tipp: '' }), w = stellenWert(neu), alt = stellenWert(l), A = STELLENWERT[a] * k, B = STELLENWERT[b] * k
    const die = k === 1 ? 'Das Plättchen' : 'Die Plättchen'
    return {
      schluessel: `${alt}|${a}${b}${k}`, frage: `In der Stellentafel liegt ${dez(alt)}. Schiebe ${k === 1 ? 'ein' : 'zwei'} Plättchen von den ${DEN[a]} zu den ${DEN[b]}. Wie heisst die Zahl jetzt?`,
      spiel: { ...s, tipp: 'Lies die Stellentafel von links nach rechts. Wie viele Plättchen liegen in jeder Spalte?', fehler: fehler(w, [
        [alt - A, k === 1 ? 'Das Plättchen ist nicht weg. Es liegt jetzt in einer anderen Spalte.' : 'Die Plättchen sind nicht weg. Sie liegen jetzt in einer anderen Spalte.'],
        [alt + B, `${die} ${k === 1 ? 'kommt' : 'kommen'} von den ${DEN[a]}. Dort ${k === 1 ? 'fehlt es' : 'fehlen sie'} jetzt.`],
        [alt + A - B, 'Du hast in die andere Richtung geschoben.'], [alt, 'So hiess die Zahl vor dem Schieben.'],
      ]) },
      weg: `In der Stellentafel liegen jetzt ${neu.map((n, i) => `${n} ${DREI[i]}`).join(', ')}. Die Zahl heisst ${dez(w)}.`,
      hinweise: ['In welcher Spalte liegt welches Plättchen?', k === 1 ? 'Eine Spalte bekommt ein Plättchen mehr, eine hat eines weniger.' : 'Eine Spalte bekommt zwei Plättchen mehr, eine hat zwei weniger.', `Bei den ${DEN[a]} ${l[a] - k === 1 ? 'liegt jetzt noch 1 Plättchen' : `liegen jetzt noch ${l[a] - k} Plättchen`}.`],
      schritte: () => [
        wertKarte(),
        zk('Ein Plättchen wandert', `${k === 1 ? 'Ein Plättchen wandert' : 'Zwei Plättchen wandern'} von den ${DEN[a]} zu den ${DEN[b]}. Wie viele liegen danach bei den ${DEN[b]}?`, `${STELLEN[b]}:`, 1000 * neu[b], `Vorher ${l[b] === 1 ? 'liegt dort 1' : `liegen dort ${l[b]}`}.`, `${l[b]} + ${k} = ${neu[b]}. Bei den ${DEN[a]} ${neu[a] === 1 ? 'bleibt' : 'bleiben'} ${neu[a]}.`, { art: 'tafel', stellen: l, wandern: { von: a, zu: b, k } }),
      ],
    }
  }
  const k = von(z, 3, 8), ziel = waehle(z, ['kleinste', 'groesste'] as const), grenze = waehle(z, [500, 1000, 1500, 2000, 2500, 3000]), l = besteVerteilung({ k, ziel, grenze }), klein = ziel === 'kleinste'
  if (!l || stellenWert(l) === 0 || Math.max(...l) === k) return null
  const G = dez(grenze), w = stellenWert(l), erst = l.findIndex(Boolean)
  return {
    schluessel: `${k}|${ziel}|${grenze}`, frage: `Verteile alle ${k} Plättchen auf Einer, Zehntel und Hundertstel. Lege die ${klein ? 'kleinste Zahl, die grösser' : 'grösste Zahl, die kleiner'} als ${G} ist.`,
    spiel: { art: 'dVerteilen', k, ziel, grenze },
    weg: `${l.map((n, i) => `${n} ${DREI[i]}`).join(', ')}: Das ist ${dez(w)}. ${klein ? 'Eine kleinere Zahl über' : 'Eine grössere Zahl unter'} ${G} gibt es mit ${k} Plättchen nicht.`,
    hinweise: ['In welcher Spalte ist ein Plättchen am meisten wert, in welcher am wenigsten?', klein ? 'Ein Plättchen ist ganz rechts am wenigsten wert.' : 'Lege links so viele Plättchen wie erlaubt. Der Rest kommt so weit nach links wie möglich.',
      klein ? `Die Zahl muss grösser als ${G} sein. Beginne bei den ${DEN[erst]}.` : `Die Zahl muss kleiner als ${G} sein. Wie viele Einer sind erlaubt?`],
    schritte: () => [
      wertKarte(),
      zk('Links beginnen', `Die Zahl soll ${klein ? 'grösser' : 'kleiner'} als ${G} sein, aber möglichst ${klein ? 'klein' : 'gross'}. Wie viele Plättchen legst du zu den Einern?`, 'Einer:', 1000 * l[0], klein ? 'Probiere aus: Kommst du auch mit einem Einer weniger über die Grenze?' : 'Probiere aus: Bleibst du mit einem Einer mehr noch unter der Grenze?',
        `${l[0] === 1 ? 'Ein Plättchen kommt' : l[0] ? `${l[0]} Plättchen kommen` : 'Kein Plättchen kommt'} zu den Einern. Jetzt verteilst du noch ${k - l[0] === 1 ? 'ein' : k - l[0]} Plättchen.`, { art: 'ziffern', ziffern: [String(l[0]), '?', '?'], neu: [0], hell: 0 }),
    ],
  }
})

/* ═══════ 3. Zeiger ablesen ═══════ */
const FRAGEN: Record<DSkala['art'], { frage: string; einheit: string; wer: string }> = {
  waage: { frage: 'Wie viele Kilogramm zeigt die Waage?', einheit: 'kg', wer: 'Der Zeiger' },
  becher: { frage: 'Wie viele Liter Sirup sind im Messbecher?', einheit: 'l', wer: 'Der Sirup' },
  band: { frage: 'Das Messband zeigt Meter. Bei welcher Zahl steht die Marke?', einheit: 'm', wer: 'Die Marke' },
}
const zeiger: DErzeuger = (g) => sammle(12300 + g, (z) => {
  const art = waehle(z, ['waage', 'becher', 'band'] as const), { frage, einheit, wer } = FRAGEN[art]
  const [gross, teile] = g === 1 ? [1000, 10] : g === 2 ? [100, 10] : waehle(z, [[100, 5], [100, 5], [1000, 5], [1000, 4]])
  const a = von(z, 1, gross === 1000 ? 7 : 28) * gross, i = von(z, 1, teile - 1), strich = gross / teile, unten = von(z, 0, 1) ? a : a - gross, w = a + i * strich, b = a + gross
  if (unten <= 0) return null
  const skala: DSkala = { art, von: unten, gross, teile, wert: w }, st = dez(strich), falschTeil = gross / 10
  return {
    schluessel: `${art}|${w}|${teile}`, sorte: art, frage,
    spiel: { art: 'dZahl', wert: w, einheit, skala, tipp: 'Zwischen welchen zwei angeschriebenen Zahlen liegt die gesuchte Zahl?', fehler: fehler(w, [
      ...(teile === 10 ? [
        [a + (i * strich) / 10, g === 1 ? `Zwischen ${dez(a)} und ${dez(b)} sind 10 Teile. Ein Strich ist also mehr als ${dez(strich / 10)}.` : `${dez(a + (i * strich) / 10)} ist fast noch ${dez(a)}. ${wer} ist aber weiter.`],
        ...(g === 2 ? [[a + i * 100, `Das ist zu viel. ${wer} ist zwischen ${dez(a)} und ${dez(b)}.`]] : []),
      ] : [
        [a + i * falschTeil, `Zähle die Teile zwischen ${dez(a)} und ${dez(b)}. Sind es 10?`], [a + i * 10 * falschTeil, `Das ist zu viel. ${wer} ist zwischen ${dez(a)} und ${dez(b)}.`],
      ]) as [number, string][],
      ...(i > 1 ? [[w - strich, 'Zähle die Striche noch einmal.']] : []) as [number, string][], ...(i < teile - 1 ? [[w + strich, 'Zähle die Striche noch einmal.']] : []) as [number, string][],
      [b - i * strich, `Zähle von ${dez(a)} aus, nicht von ${dez(b)} zurück.`],
    ]) },
    weg: `Zwischen ${dez(a)} und ${dez(b)} sind ${teile} Teile. Ein Strich ist ${st}. ${wer} ist beim ${i}. Strich nach ${dez(a)}, also bei ${dez(w)}.`,
    hinweise: ['Zwischen welchen zwei Zahlen musst du ablesen?', 'Finde zuerst heraus, wie viel ein Strich ist.', `${teile} Teile sind zusammen ${dez(gross)}. Ein Teil ist ${st}.`],
    schritte: () => [
      zk('Hineinzoomen', `Die Lupe zeigt das Stück zwischen ${dez(a)} und ${dez(b)}. In wie viele gleiche Teile ist es geteilt?`, 'Teile:', 1000 * teile, 'Zähle die Lücken, nicht die Striche.', `Es sind ${teile} gleiche Teile.`, { art: 'lupe', skala: { ...skala, von: a }, zeig: 'teile' }),
      zk('Wie viel ist ein Strich?', `${teile} Teile sind zusammen ${dez(gross)}. Wie viel ist ein Teil?`, 'Ein Teil:', strich, `Teile ${dez(gross)} in ${teile} gleiche Teile.`, `Ein Teil ist ${st}. Der erste Strich nach ${dez(a)} ist also ${dez(a + strich)}.`, { art: 'lupe', skala: { ...skala, von: a }, zeig: 'strich' }),
    ],
  }
})

/* ═══════ 4. Funkspruch ═══════ */
/** Die Karte zur leeren Stelle: Dort kommt eine 0 hin */
const leer = (t: number, i: number, bis: number): ErkKarte => wk(
  'Jede Ziffer an ihren Platz', 'Eine Stelle kommt im Funkspruch nicht vor. Dort steht eine 0. Welche Stelle ist es?', STELLEN.slice(0, bis), STELLEN[i],
  'Geh die Spalten der Reihe nach durch: Welche wurde nicht gemeldet?', i ? `Bei den ${DEN[i]} steht eine 0. Ohne sie würden die Ziffern danach an die falsche Stelle rutschen.` : 'Bei den Einern steht eine 0. So sieht man, dass die Zahl kleiner als 1 ist.', { art: 'ziffern', ziffern: ziffernVon(t, bis), neu: [i], hell: i })
const welche = (t: number, i: number, bis: number): ErkKarte => zk(
  'Jede Ziffer an ihren Platz', `Die Zahl kommt in die Stellentafel. Welche Ziffer steht bei den ${DEN[i]}?`, `${STELLEN[i]}:`, 1000 * Number(ziffernVon(t, bis)[i]),
  'Lies den Funkspruch noch einmal. Welche Zahl gehört zu dieser Stelle?', `Bei den ${DEN[i]} steht die ${ziffernVon(t, bis)[i]}.`, { art: 'ziffern', ziffern: ziffernVon(t, bis), neu: [i], hell: i })
/** Wie viele von der nächstgrösseren Stelle stecken darin? */
const voll = (n: number, i: number): ErkKarte => {
  const q = Math.floor(n / 10), gross = i === 1 ? 'Ganze' : STELLEN[i - 1]
  return zk('Zehn für eins', `10 ${STELLEN[i]} sind 1 ${i === 1 ? 'Ganzes' : gross}. Wie viele ${gross} stecken in ${n} ${DEN[i]}?`, `${gross}:`, 1000 * q, `Wie oft passt 10 in ${n}?`, `${10 * q} ${STELLEN[i]} sind ${q} ${gross === 'Ganze' && q === 1 ? 'Ganzes' : gross}. Es ${n % 10 === 1 ? 'bleibt' : 'bleiben'} ${n % 10} ${STELLEN[i]} übrig.`, { art: 'ziffern', ziffern: ziffernVon(n * STELLENWERT[i], i + 1), neu: [i - 1], hell: i - 1 })
}
const funkFrage = (t: string) => `Der Funkspruch lautet: ${t}. Wie heisst die Zahl?`
const TIPP_FUNK = 'Zeichne eine Stellentafel und trage die Zahl ein.'
const gemeldet = (wert: number, n: number, da: number, soll: number): [number, string] => [wert, `${dez(wert)} ${sind(n)} ${n} ${STELLEN[da]}. Gemeldet wurden ${STELLEN[soll]}.`]
const funk: DErzeuger = (g) => sammle(12400 + g, (z: Zufall) => {
  const spiel = (wert: number, f: DFehler[], x: Partial<Extract<DezimalSpiel, { art: 'dZahl' }>> = {}): DezimalSpiel => ({ art: 'dZahl', wert, einheit: '', tipp: TIPP_FUNK, fehler: f, ...x })
  if (g === 1) {
    const a = von(z, 1, 9), b = von(z, 1, 9), sorte = waehle(z, ['eh', 'eh', 'eh', 'zh'] as const)
    if (a === b) return null
    if (sorte === 'eh') {
      const w = 1000 * a + 10 * b
      return {
        schluessel: `eh${w}`, sorte, frage: funkFrage(`${a} Einer und ${b} Hundertstel`),
        spiel: spiel(w, fehler(w, [[1000 * a + 100 * b, `${dez(1000 * a + 100 * b)} hat ${b} Zehntel. Gemeldet wurden Hundertstel.`], [1000 * a + b, `In ${dez(1000 * a + b)} steht die ${b} bei den Tausendsteln.`], [100 * a + 10 * b, `In ${dez(100 * a + 10 * b)} fehlen die Einer.`], [1000 * b + 10 * a, 'Du hast die zwei Ziffern vertauscht.']]), { funk: true }),
        weg: `${a} Einer, 0 Zehntel, ${b} Hundertstel: Das ist ${dez(w)}.`,
        hinweise: ['Welche Stelle wird gemeldet, und welche fehlt?', 'Eine leere Stelle bekommt eine 0.', `Schreibe zuerst die ${a} und den Punkt.`],
        schritte: () => [leer(w, 1, 3)],
      }
    }
    const w = 100 * a + 10 * b
    return {
      schluessel: `zh${w}`, sorte, frage: funkFrage(`${a} Zehntel und ${b} Hundertstel`),
      spiel: spiel(w, fehler(w, [[1000 * a + 100 * b, `${dez(1000 * a + 100 * b)} hat ${a} Einer. Gemeldet wurden Zehntel.`], [10 * a + b, `In ${dez(10 * a + b)} steht die ${a} bei den Hundertsteln.`], [100 * b + 10 * a, 'Du hast die zwei Ziffern vertauscht.'], [1000 * (10 * a + b), 'Die Zahl ist kleiner als 1. Wo steht der Punkt?']]), { funk: true }),
      weg: `0 Einer, ${a} Zehntel, ${b} Hundertstel: Das ist ${dez(w)}.`,
      hinweise: ['Welche Stelle wird gemeldet, und welche fehlt?', 'Eine leere Stelle bekommt eine 0.', 'Es wurden keine Einer gemeldet. Schreibe zuerst eine 0 und den Punkt.'],
      schritte: () => [leer(w, 0, 3)],
    }
  }
  if (g === 2) {
    const sorte = waehle(z, ['h', 'h', 'z', 'H'] as const), i = sorte === 'z' ? 1 : 2, n = sorte === 'H' ? von(z, 101, 399) : von(z, 11, 99), w = n * STELLENWERT[i]
    if (n % 10 === 0) return null
    return {
      schluessel: `${i}|${n}`, sorte, frage: funkFrage(`${n} ${STELLEN[i]}`),
      spiel: spiel(w, fehler(w, [[1000 * n, `Das wären ${n} Ganze.`], ...(i === 2 ? [gemeldet(100 * n, n, 1, 2), gemeldet(n, n, 3, 2)] : [gemeldet(10 * n, n, 2, 1), gemeldet(n, n, 3, 1)])])),
      weg: i === 1 ? `10 Zehntel sind 1 Ganzes. ${n} Zehntel sind ${Math.floor(n / 10)} Ganze und ${n % 10} Zehntel, also ${dez(w)}.`.replace(' 1 Ganze ', ' 1 Ganzes ') : `100 Hundertstel sind 1 Ganzes. ${n} Hundertstel sind ${dez(w)}.`,
      hinweise: ['Ist die Zahl grösser oder kleiner als ein Ganzes?', i === 1 ? '10 Zehntel sind 1 Ganzes.' : '100 Hundertstel sind 1 Ganzes.',
        i === 1 ? `${10 * Math.floor(n / 10)} Zehntel sind ${n < 20 ? '1 Ganzes' : `${Math.floor(n / 10)} Ganze`}. Wie viele Zehntel bleiben übrig?` : n > 100 ? `Nimm von den ${n} Hundertsteln zuerst ${100 * Math.floor(n / 100)} weg. Das ${n < 200 ? 'ist 1 Ganzes' : `sind ${Math.floor(n / 100)} Ganze`}.` : `${10 * Math.floor(n / 10)} Hundertstel sind ${Math.floor(n / 10)} Zehntel. Wie viele Hundertstel bleiben übrig?`],
      schritte: () => [
        ...(sorte === 'H' ? [zk('Hundert für eins', `100 Hundertstel sind 1 Ganzes. Wie viele Ganze stecken in ${n} Hundertsteln?`, 'Ganze:', 1000 * Math.floor(n / 100), `Wie oft passt 100 in ${n}?`, `Diese Ziffer steht bei den Einern.`, { art: 'ziffern', ziffern: ziffernVon(w), neu: [0], hell: 0 })] : [voll(n, i)]),
        welche(w, i, 3),
      ],
    }
  }
  const sorte = waehle(z, ['zt', 'zt', 'ht', 'et'] as const), b = von(z, 1, 9)
  if (sorte === 'et') {
    const a = von(z, 1, 9), n = von(z, 11, 99), w = 1000 * a + n
    if (n % 10 === 0) return null
    return {
      schluessel: `et${w}`, sorte, frage: funkFrage(`${a} Einer und ${n} Tausendstel`),
      spiel: spiel(w, fehler(w, [[1000 * a + 10 * n, `${dez(1000 * a + 10 * n)} hat ${n} Hundertstel. Gemeldet wurden Tausendstel.`], [1000 * (a + n), `Das wären ${n} Ganze dazu. Gemeldet wurden Tausendstel.`], [100 * a + n, `Die ${a} gehört zu den Einern.`]])),
      weg: `${n} Tausendstel sind ${dez(n)}. Zusammen mit ${a} ${sind(a) === 'ist' ? 'Einer' : 'Einern'} ist das ${dez(w)}.`,
      hinweise: ['Welche Stelle wird gemeldet, und welche fehlt?', '10 Tausendstel sind 1 Hundertstel. Eine leere Stelle bekommt eine 0.', `Schreibe zuerst die ${a} und den Punkt.`],
      schritte: () => [voll(n, 3), leer(w, 1, 4)],
    }
  }
  const i = sorte === 'zt' ? 1 : 2, n = von(z, 11, 99), S = STELLENWERT[i], w = n * S + b, E = Math.floor(n / 10)
  if (n % 10 === 0 || n % 10 === b) return null
  return {
    schluessel: `${sorte}${w}`, sorte, frage: funkFrage(`${n} ${STELLEN[i]} und ${b} Tausendstel`),
    spiel: spiel(w, fehler(w, i === 1 ? [
      [1000 * n + b, `Du hast ${n} Ganze geschrieben. Gemeldet wurden ${n} Zehntel.`], [100 * n + 10 * b, `Die ${n} Zehntel stimmen. In deiner Zahl steht die ${b} aber bei den Hundertsteln.`], [10 * n + b, `${dez(10 * n)} wären ${n} Hundertstel. Gemeldet wurden Zehntel.`],
    ] : [
      [1000 * n + b, `Du hast ${n} Ganze geschrieben. Gemeldet wurden ${n} Hundertstel.`], [100 * n + b, `${dez(100 * n)} wären ${n} Zehntel. Gemeldet wurden Hundertstel.`], [100 * n + 10 * b, 'Alle Ziffern stehen eine Stelle zu weit links.'], [10 * n + 10 * b, `Die ${b} sind Tausendstel. Sie stehen ganz rechts.`],
    ])),
    weg: `${n} ${STELLEN[i]} sind ${dez(n * S)}. Mit ${b} ${b === 1 ? 'Tausendstel' : 'Tausendsteln'} dazu ist es ${dez(w)}.`,
    hinweise: ['Welche Stelle wird gemeldet, und welche fehlt?', `10 ${STELLEN[i]} sind 1 ${i === 1 ? 'Ganzes' : 'Zehntel'}. Eine leere Stelle bekommt eine 0.`, `${10 * E} ${STELLEN[i]} sind ${E} ${i === 1 ? (E === 1 ? 'Ganzes' : 'Ganze') : 'Zehntel'}.`],
    schritte: () => [voll(n, i), leer(w, i === 1 ? 2 : 0, 4)],
  }
})

export const DEZIMAL1: Record<string, DErzeuger> = { 'dezimal1-schokolade': schokolade, 'dezimal1-plaettchen': plaettchen, 'dezimal1-zeiger': zeiger, 'dezimal1-funk': funk }
