/* «Negative Zahlen», Level 6: Dezimalzahlen, Brüche und mehrere Rechnungen (docs/STUFENPLAN-NEGATIVE-ZAHLEN.md).
   Alle Zahlen werden mit «rund» gerundet, damit keine Rechenfehler des Computers sichtbar werden. */
import { mischen } from './arten'
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { fehler, sammle, waehle, wk, zk, type NBild, type NErzeuger, type NRoh } from './negativBau'
import { klammer, mz, mzStellen, ohneBruch, rund, viertel } from './negativSpiel'
import { fest, nennt, sauber } from './negativStufe4'

const teile = (n: number) => (String(n).split('.')[1] ?? '').length
/** Rechnung mit richtigen Zeichen: −6 + 2 ⋅ (−4) */
const r = (a: number, ...l: (string | number)[]) => fest([mz(a), ...l.map((x) => (typeof x === 'number' ? klammer(x) : x))].join(' '))
/** Die Aufgabe fällt weg, wenn ein Hinweis oder ein Tipp die Lösung nennen würde */
function sicher<T extends NRoh>(a: T, wert: number, ...tipps: string[]): T | null {
  return [...a.hinweise, ...tipps].some((t) => nennt(t, wert)) ? null : a
}

/* ═══════ 1. Lupe auf den Zahlenstrahl ═══════ */
const strecke = (von: number, bis: number) => Array.from({ length: bis - von + 1 }, (_, i) => von + i)
/** Zwischen welchen ganzen Zahlen, dann unter der Lupe zählen, dann mit der ganzen Zahl vergleichen */
const lupeKarten = (w: number, von: number, bis: number, n: number): ErkKarte[] => {
  const l = Math.floor(w), re = l + 1, zahl = Math.round((re - w) * n), b = (tut: 'stueck' | 'huepfen'): NBild => ({ art: 'lupe', von, bis, stueck: l, teile: n, wert: w, tut }), paar = (k: number) => `${mz(k)} und ${mz(k + 1)}`
  return [
    wk('Die Nachbarn', `Zwischen welchen zwei ganzen Zahlen liegt ${mz(w)}?`, [paar(l), paar(l + 1)], paar(l), `Ist ${mz(w)} kleiner oder grösser als ${mz(re)}?`, `${mz(w)} liegt zwischen ${paar(l)}.`, b('stueck')),
    n === 10 ? zk('Die Lupe', `Unter der Lupe hat das Stück 10 Teile. Jeder Strich ist ein Zehntel. Wie viele Zehntel links von ${mz(re)} liegt ${mz(w)}?`, 'Zehntel:', zahl, 'Schau auf die Ziffer nach dem Punkt.', `${mz(w)} liegt ${zahl} Zehntel links von ${mz(re)}.`, b('huepfen'))
      : wk('Die Lupe', `Das Stück zwischen ${paar(l)} hat 2 gleiche Teile. Wo liegt ${mz(w)}?`, ['genau in der Mitte', `näher bei ${mz(re)}`, `näher bei ${mz(l)}`], 'genau in der Mitte', '0.5 ist die Hälfte von 1.', `${mz(w)} liegt genau in der Mitte.`, b('huepfen')),
    wk('Links oder rechts?', `Ist ${mz(w)} kleiner oder grösser als ${mz(re)}?`, ['kleiner', 'grösser'], 'kleiner', 'Je weiter links eine Zahl liegt, desto kleiner ist sie.', `${mz(w)} ist kleiner als ${mz(re)}. Die Zahl liegt links davon.`, { art: 'punkte', von, bis, strich: 1, schrift: strecke(von, bis), da: [], neu: [[mz(w), w]] }),
  ]
}
const lupe: NErzeuger = (s) => sammle(10100 + s, (z) => {
  const N1 = 'Zwischen welchen zwei ganzen Zahlen liegt die Zahl?', N2 = 'Bei negativen Zahlen zählst du von der Null aus nach links.'
  if (s === 3) {
    const a = -waehle(z, [1, 2, 3, 5, 6, 7]) / 4, b = -waehle(z, [0.5, 0.75, 1.25, 1.5, 1.75, 2.25, 2.5, 2.75])
    if (a === b) return null
    const na = viertel(a), striche = (w: number) => Math.round(-w * 4), schrift = strecke(-3, 1), huepf = (ziel: number): NBild => ({ art: 'huepfen', von: -3, bis: 1, strich: 0.25, schrift, start: 0, ziel }), [tief, hoch] = a < b ? [na, mz(b)] : [mz(b), na]
    return {
      schluessel: `${a}|${b}`, frage: `Setze ${na} und ${mz(b)} auf den Zahlenstrahl.`,
      spiel: { art: 'nSetzen', von: -3, bis: 1, strich: 0.25, ziele: [{ name: na, wert: a }, { name: mz(b), wert: b }] },
      weg: `Ein Strich ist {1|4}. ${na} liegt ${striche(a)} ${striche(a) === 1 ? 'Strich' : 'Striche'} links der Null, ${mz(b)} liegt ${striche(b)} Striche links der Null.`,
      hinweise: ['Zwischen welchen zwei ganzen Zahlen liegt jede der beiden Zahlen?', N2, 'Ein Ganzes hat hier 4 Teile. Ein Strich ist {1|4}, das ist 0.25.'],
      schritte: () => [
        zk('Der Bruch', `Ein Ganzes hat 4 Striche. Wie viele Striche links der Null liegt ${na}?`, 'Striche:', striche(a), 'Ein Strich ist {1|4}, 2 Striche sind {1|2}.', `${na} liegt ${striche(a)} ${striche(a) === 1 ? 'Strich' : 'Striche'} links der Null.`, huepf(a)),
        zk('Die Dezimalzahl', `Ein Strich ist 0.25. Wie viele Striche links der Null liegt ${mz(b)}?`, 'Striche:', striche(b), '2 Striche sind 0.5 und 4 Striche sind 1.', `${mz(b)} liegt ${striche(b)} Striche links der Null.`, huepf(b)),
        wk('Links oder rechts?', 'Welche der beiden Zahlen liegt weiter links?', [na, mz(b)], tief, 'Zähle die Striche von der Null aus.', `${tief} liegt weiter links als ${hoch}.`, { art: 'punkte', von: -3, bis: 1, strich: 0.25, schrift, da: [], neu: [[na, a], [mz(b), b]] }),
      ],
    }
  }
  const w = s === 1 ? -(von(z, 0, 14) + 0.5) : -von(z, 1, 59) / 10, re = Math.ceil(w)
  if (Number.isInteger(w) || (s === 2 && w % 1 === -0.5)) return null
  const links = s === 2 ? -6 : w > -3 ? -4 : Math.floor(w) - von(z, 1, 4), rechts = links + (s === 2 ? 7 : 6)
  return {
    schluessel: String(w), frage: s === 1 ? `Setze den Frosch auf ${mz(w)}.` : `Setze den Frosch auf ${mz(w)}. Tippe zuerst das Stück an, das du vergrössern willst.`,
    spiel: { art: 'nSetzen', von: links, bis: rechts, strich: s === 1 ? 0.5 : 0.1, ziele: [{ name: mz(w), wert: w }], ...(s === 2 ? { lupe: true as const } : {}) },
    weg: s === 1 ? `${mz(w)} liegt in der Mitte zwischen ${mz(re - 1)} und ${mz(re)}.` : `${mz(w)} liegt zwischen ${mz(re - 1)} und ${mz(re)}, ${Math.round((re - w) * 10)} Zehntel links von ${mz(re)}.`,
    hinweise: [N1, N2, `Suche zuerst ${mz(re)}. Die Zahl liegt links davon.`], schritte: () => lupeKarten(w, links, rechts, s === 1 ? 2 : 10),
  }
})

/* ═══════ 2. Dazwischen ═══════ */
/** Zwei Zahlen vergleichen: Danach rutschen beide auf den Zahlenstrahl */
const vergleich = (titel: string, a: number, b: number, da: number[], v: number, bis: number, strich: number, schrift: number[], text: (n: number) => string): ErkKarte => {
  const klein = Math.min(a, b), gross = Math.max(a, b)
  return wk(titel, `Welche Zahl ist kleiner: ${text(a)} oder ${text(b)}?`, [text(a), text(b)], text(klein), 'Die kleinere Zahl liegt weiter links, also weiter weg von der Null.', `${text(klein)} ist kleiner als ${text(gross)}.`, { art: 'punkte', von: v, bis, strich, schrift, da: da.map((n) => [text(n), n]), neu: [a, b].filter((n) => !da.includes(n)).map((n) => [text(n), n]) })
}
const GRENZEN: [string, number][] = ([[3, 4], [3, 5], [1, 2], [2, 5], [1, 4], [1, 5], [4, 5], [3, 10], [7, 10], [1, 10]] as const).map(([a, b]) => [`−{${a}|${b}}`, -a / b])
const dazwischen: NErzeuger = (s) => sammle(10200 + s, (z, i) => {
  if (s < 3) {
    let karten: number[]
    if (s === 1) {
      const a = von(z, 0, 3) + 0.5, b = a + von(z, 1, 2), g = -von(z, 1, 6)
      karten = [-a, -b, waehle(z, [a, b]), g]
    } else { const n = von(z, 0, 9), d = von(z, 2, 9), e = von(z, 1, 9); if (d === e) return null; karten = [-n - d / 10, -n - e / 100, -n - 0.1 - e / 100, waehle(z, [-n, -n - 1])].map(rund) }
    const l = [...karten].sort((a, b) => a - b)
    if (new Set(karten).size < 4 || karten.some((x) => Math.abs(x) > 9.99)) return null
    const gemischt = mischen(karten, z); if (gemischt.every((x, j) => x === l[j])) return null
    const plus = l[3], minus = l.slice(0, 3), v = Math.floor(l[0]) - (s === 1 ? 1 : 0)
    return {
      schluessel: l.join('|'), frage: 'Ordne die Zahlen. Beginne mit der kleinsten.', spiel: { art: 'nOrdnen', karten: gemischt, zahlen: true }, weg: `Von der kleinsten zur grössten: ${l.map(mz).join(', ')}.`,
      hinweise: ['Welche Zahl liegt auf dem Zahlenstrahl am weitesten links?', s === 1 ? 'Je weiter links von der Null, desto kleiner ist die Zahl.' : 'Schreibe alle Zahlen mit gleich vielen Stellen nach dem Punkt.', s === 1 ? `Alle negativen Zahlen sind kleiner als ${plus}.` : `${mz(karten[0])} ist gleich gross wie ${mzStellen(karten[0])}.`],
      schritte: () => {
        if (s === 1) {
          const bis = Math.ceil(plus) + 1, sch = strecke(v, bis), p = (da: number[], neu: number[]): NBild => ({ art: 'punkte', von: v, bis, strich: 1, schrift: sch, da: da.map((n) => [mz(n), n]), neu: neu.map((n) => [mz(n), n]) })
          return [
            wk('Die grösste Zahl', 'Welche Zahl ist die grösste?', gemischt.map(mz), mz(plus), 'Positive Zahlen sind grösser als negative.', `${plus} ist positiv. Darum ist ${plus} die grösste Zahl.`, p([], [plus])),
            vergleich('Zwei vergleichen', minus[1], minus[2], [plus], v, bis, 1, sch, mz),
            wk('Die kleinste Zahl', 'Welche Zahl ist die kleinste?', mischen(minus, z).map(mz), mz(minus[0]), 'Sie liegt auf dem Zahlenstrahl am weitesten links.', `${mz(minus[0])} liegt am weitesten links. Das ist die kleinste Zahl.`, p([minus[1], minus[2], plus], [minus[0]])),
          ]
        }
        const [x, y] = [karten[0], karten[2]], n0 = Math.floor(-karten[1]), falsch = `${mz(-n0)}.0${teile(x) ? String(Math.abs(x)).split('.')[1] : 0}`.replace(/^0/, '−0'), sch = [-n0 - 1, -n0]
        return [
          wk('Gleich viele Stellen', `Wie schreibst du ${mz(x)} mit zwei Stellen nach dem Punkt?`, [mzStellen(x), falsch], mzStellen(x), 'Die Zehntel bleiben an ihrem Platz. Hinten kommt eine Null dazu.', `${mz(x)} = ${mzStellen(x)}. Die Zahl bleibt gleich gross.`, { art: 'tafel', zeilen: karten.slice(0, 3).map((n) => [mz(n), mzStellen(n)]), zu: true, gut: 0 }),
          vergleich('Zwei vergleichen', x, y, [], -n0 - 1, -n0, 0.1, sch, mzStellen),
          vergleich('Noch zwei vergleichen', y, karten[1], [x], -n0 - 1, -n0, 0.1, sch, mzStellen),
        ]
      },
    }
  }
  const bruch = i % 2 === 0
  let namen: [string, string], unter: number, ueber: number
  if (bruch) {
    const p = [waehle(z, GRENZEN), waehle(z, GRENZEN)].sort((a, b) => a[1] - b[1])
    namen = [p[0][0], p[1][0]]; unter = rund(p[0][1]); ueber = rund(p[1][1])
    if (ueber - unter < 0.05 || ueber - unter > 0.3) return null
  } else { ueber = -von(z, 1, 49) / 10; unter = rund(ueber - 0.1); namen = [mz(unter), mz(ueber)]; if (Number.isInteger(unter) || Number.isInteger(ueber)) return null }
  const mitte = (unter + ueber) / 2, wert = bruch && Math.round(mitte * 10) / 10 > unter && Math.round(mitte * 10) / 10 < ueber ? rund(Math.round(mitte * 10) / 10) : rund(Math.round(mitte * 100) / 100), rand = (x: number) => rund(x)
  const breit = ueber - unter, draussen = [rand(unter - (bruch ? 0.1 : 0.05)), rand(ueber + (bruch ? 0.05 : 0.05))]
  const zwei = (name: string, w: number): ErkKarte => (name.includes('{') ? zk('Als Dezimalzahl', `Schreibe ${name} als Dezimalzahl.`, 'Zahl:', w, 'Teile den Zähler durch den Nenner. Denk an das Minus.', `${name} = ${mzStellen(w)}.`, { art: 'tafel', zeilen: [[ohneBruch(name) === name ? name : fest(`${name.replace(/^−\{(\d+)\|(\d+)\}$/, '−($1 ÷ $2)')}`), mzStellen(w)]], zu: true, gut: 0 })
    : wk('Zwei Stellen', `Wie schreibst du ${name} mit zwei Stellen nach dem Punkt?`, mischen([mzStellen(w), mzStellen(-(Math.floor(-w) + (-w % 1) / 10))], z), mzStellen(w), 'Die Zehntel bleiben an ihrem Platz. Hinten kommt eine Null dazu.', `${name} = ${mzStellen(w)}.`, { art: 'tafel', zeilen: [[name, mzStellen(w)]], zu: true, gut: 0 }))
  return {
    schluessel: namen.join('|'), sorte: String(bruch), frage: `Tippe eine Dezimalzahl ein, die zwischen ${namen[0]} und ${namen[1]} liegt.`,
    spiel: { art: 'nDazwischen', unter, ueber, namen, wert }, weg: `${mzStellen(unter)} und ${mzStellen(ueber)} sind die Grenzen. Zum Beispiel ${mz(wert)} liegt dazwischen.`,
    hinweise: ['Wo liegen die beiden Zahlen auf dem Zahlenstrahl?', 'Schreibe beide Grenzen als Dezimalzahlen mit zwei Stellen.', `${namen[0]} = ${mzStellen(unter)}`],
    schritte: () => {
      const l = rund(unter - Math.max(0.1, breit * 0.8)), re = rund(ueber + Math.max(0.1, breit * 0.8)), text = [wert, ...draussen].map(mzStellen)
      return [
        zwei(namen[0], unter), zwei(namen[1], ueber),
        wk('Die Lupe', `Welche Zahl liegt zwischen ${mzStellen(unter)} und ${mzStellen(ueber)}?`, mischen(text, z), text[0], `Sie muss grösser als ${mzStellen(unter)} und kleiner als ${mzStellen(ueber)} sein.`, `${text[0]} liegt dazwischen. Es gibt noch viele andere Zahlen, die passen.`, { art: 'punkte', von: l, bis: re, strich: 0, schrift: [], da: [[mzStellen(unter), unter], [mzStellen(ueber), ueber]], neu: [[text[0], wert]] }),
      ]
    },
  }
})

/* ═══════ 3. Wetterstation ═══════ */
const grad = (n: number) => `${mz(n)} °C`
const gradWort = (n: number) => `${n} Grad`
const THERMO = { von: -8, bis: 8, jede: 2 }
const thermo = (wert: number, zu: number): NBild => ({ art: 'thermo', ...THERMO, wert, zu })
const wetter: NErzeuger = (s) => sammle(10300 + s, (z, i) => {
  if (s === 1) {
    const auf = i % 2 === 0, start = (auf ? -1 : 1) * von(z, 1, 13) / 2, d = von(z, 3, 24) / 2, wert = rund(auf ? start + d : start - d), rest = rund(Math.abs(wert))
    /* Es geht immer über die Null, und eine der beiden Zahlen hat einen Punkt */
    if (Math.sign(wert) !== -Math.sign(start) || Math.abs(wert) > 7.5 || (Number.isInteger(start) && Number.isInteger(d)) || Math.abs(wert) === Math.abs(start)) return null
    const [wo, wann] = auf ? ['Am Morgen', 'am Mittag'] : ['Am Abend', 'in der Nacht'], seite = 'Liegt die Temperatur am Schluss über oder unter null?'
    return sicher({
      schluessel: `${start}|${d}`, sorte: String(auf), frage: `${wo} sind es ${grad(start)}. ${auf ? 'Bis am Mittag' : 'In der Nacht'} wird es ${gradWort(d)} ${auf ? 'wärmer' : 'kälter'}. ${auf ? 'Wie warm' : 'Wie kalt'} ist es ${wann}?`,
      spiel: { art: 'nZahlen', dezimal: true, thermo: { ...THERMO, wert: start }, tipp: `Gehe zuerst von ${mz(start)} bis zur Null. Wie viele Grad fehlen dann noch?`, felder: [{ ...sauber('Temperatur', wert, seite, [
        [rund(auf ? start - d : start + d), `Es wird ${auf ? 'wärmer' : 'kälter'}. Geht es auf dem Thermometer nach oben oder nach unten?`], [rund(auf ? d - start : -d - start), `${wo} ist es ${auf ? 'unter' : 'über'} null. Beginne bei ${mz(start)}.`]]), einheit: '°C' }] },
      weg: `Bis zur Null sind es ${gradWort(Math.abs(start))}, dann noch ${gradWort(rest)}: ${r(start, auf ? '+' : '−', d)} = ${mz(wert)}. Es sind ${grad(wert)}.`,
      hinweise: ['Wird es wärmer oder kälter?', 'Wärmer heisst plus, kälter heisst minus.', `Von ${mz(start)} bis zur Null sind es ${gradWort(Math.abs(start))}.`] as [string, string, string],
      schritte: () => [
        zk('Bis zur Null', `Es sind ${grad(start)}. Wie viele Grad sind es bis zur Null?`, 'Grad:', Math.abs(start), 'Schau auf dem Thermometer, wie weit die Säule von der Null weg ist.', `Bis zur Null sind es ${gradWort(Math.abs(start))}.`, thermo(start, 0)),
        zk('Und weiter', `Es wird ${gradWort(d)} ${auf ? 'wärmer' : 'kälter'}. ${gradWort(Math.abs(start))} sind schon weg. Wie viele Grad bleiben?`, 'Grad:', rest, `Rechne ${fest(`${d} − ${Math.abs(start)}`)}.`, `Es bleiben ${gradWort(rest)}. Von der Null aus geht es weiter nach ${auf ? 'oben' : 'unten'}.`, thermo(0, wert)),
      ],
    }, wert, seite)
  }
  if (s === 2) {
    const o = von(z, 3, 99) / 10, u = -von(z, 3, 99) / 10, wert = rund(o - u), kalt = i % 2 === 0
    if ((Number.isInteger(o) && Number.isInteger(u)) || Math.abs(o + u) < 0.3 || (o * 10 - u * 10) % 10 === 0) return null
    return sicher({
      schluessel: `${o}|${u}`, sorte: String(kalt), frage: kalt ? `Am Abend sind es ${grad(o)}, in der Nacht ${grad(u)}. Um wie viel Grad ist es kälter geworden?` : `Am Morgen sind es ${grad(u)}, am Mittag ${grad(o)}. Um wie viel Grad ist es wärmer geworden?`,
      spiel: { art: 'nZahlen', dezimal: true, tipp: `Bis zur Null sind es auf der einen Seite ${gradWort(o)} und auf der anderen ${gradWort(-u)}. Rechne noch einmal.`, felder: [{ ...sauber('Unterschied', wert, 'Gefragt ist, wie viele Grad dazwischen liegen. Das ist nie eine negative Zahl.', [o + u, -o - u].map((n): [number, string] => [rund(n), 'Eine Temperatur ist über null, die andere darunter. Wie weit ist es jeweils bis zur Null?'])), einheit: 'Grad' }] },
      weg: `Bis zur Null sind es ${gradWort(o)} und ${gradWort(-u)}. Zusammen: ${r(o, '+', -u)} = ${wert}.`,
      hinweise: ['Welche Temperatur ist über null, welche darunter?', 'Gehe in zwei Schritten: zuerst bis zur Null, dann weiter.', `Von ${o} bis zur Null sind es ${gradWort(o)}.`] as [string, string, string],
      schritte: () => [
        zk('Über der Null', `Wie viele Grad sind es von ${grad(o)} bis zur Null?`, 'Grad:', o, 'Die Null ist unten. Wie weit ist es bis dorthin?', `Es sind ${gradWort(o)}.`, { art: 'thermo', von: -10, bis: 10, jede: 5, wert: o, zu: 0 }),
        zk('Unter der Null', `Wie viele Grad sind es von der Null bis ${grad(u)}?`, 'Grad:', -u, 'Gefragt ist nur, wie weit es ist. Das Minus sagt, auf welcher Seite.', `Es sind ${gradWort(-u)}.`, { art: 'thermo', von: -10, bis: 10, jede: 5, wert: 0, zu: u }),
        wk('Zusammen', 'Was machst du mit den beiden Stücken?', ['addieren', 'subtrahieren'], 'addieren', 'Die Stücke liegen auf verschiedenen Seiten der Null.', `Du addierst sie: ${r(o, '+', -u)}.`, { art: 'mitte', a: u, b: o, zeigt: 'abstand' }),
      ],
    }, wert)
  }
  const n = i % 3 ? 4 : 3, plus = von(z, 1, 6) / 2, minus = Array.from({ length: n - 1 }, () => -von(z, 1, 16) / 2), t = mischen([plus, ...minus], z), summe = rund(t.reduce((a, b) => a + b, 0)), wert = rund(summe / n)
  if (new Set(t.map(Math.abs)).size < n || summe >= 0 || !Number.isInteger(wert * 2) || t.includes(wert) || t.every(Number.isInteger)) return null
  const zahl = ['', '', '', 'drei', 'vier'][n], liste = `${t.slice(0, -1).map(grad).join(', ')} und ${grad(t[n - 1])}`, ohne = rund(summe - plus)
  const hoch = `${n === 4 ? 'Drei von vier' : 'Zwei von drei'} Temperaturen sind unter null. Kann der Durchschnitt so hoch sein?`
  /* Zeile für Zeile addieren */
  const zeilen = t.slice(1).map((x, j): [string, string] => { const bisher = rund(t.slice(0, j + 1).reduce((a, b) => a + b, 0)); return [r(bisher, '+', x), mz(rund(bisher + x))] }), alle: [string, string][] = [...zeilen, [r(summe, '÷', n), mz(wert)]]
  return sicher({
    schluessel: [...t].sort((a, b) => a - b).join('|'), sorte: String(n), frage: `Die Wetterstation misst an ${zahl} Tagen: ${liste}. Wie gross ist der Durchschnitt?`,
    spiel: { art: 'nZahlen', dezimal: true, tipp: `Addiere alle ${n} Temperaturen noch einmal. Teile die Summe dann durch ${n}.`, felder: [{ ...sauber('Durchschnitt', wert, hoch, [[summe, 'Das ist die Summe. Was fehlt noch bis zum Durchschnitt?'], ...[ohne / n, ohne / (n - 1), (ohne - plus) / n].map((x): [number, string] => [rund(x), 'Eine Temperatur ist über null. Hast du sie dazugezählt?'])]), einheit: '°C' }] },
    weg: `Die Summe ist ${mz(summe)}. ${r(summe, '÷', n)} = ${mz(wert)}. Der Durchschnitt ist ${grad(wert)}.`,
    hinweise: ['Wie berechnest du einen Durchschnitt?', 'Addiere alle Temperaturen. Teile dann durch die Anzahl.', `${zeilen[0][0]} = ${zeilen[0][1]}`] as [string, string, string],
    schritte: () => [
      zk('Zwei addieren', `Addiere zuerst die ersten zwei Temperaturen: Wie viel ist ${zeilen[0][0]}?`, 'Zahl:', rund(t[0] + t[1]), 'Plus eine positive Zahl geht nach oben, plus eine negative Zahl geht nach unten.', `${zeilen[0][0]} = ${zeilen[0][1]}.`, { art: 'tafel', zeilen: zeilen.slice(0, 1), zu: true }),
      zk('Alle addieren', `Zähle ${n === 4 ? 'auch die übrigen Temperaturen' : 'auch die letzte Temperatur'} dazu. Wie gross ist die Summe?`, 'Summe:', summe, `Rechne bei ${zeilen[0][1]} weiter: ${zeilen[1][0]}.`, `Die Summe ist ${mz(summe)}.`, { art: 'tafel', zeilen, ab: 1 }),
      zk('Teilen', `Es sind ${n} Temperaturen. Durch welche Zahl teilst du die Summe?`, 'Zahl:', n, 'Zähle, wie viele Temperaturen die Wetterstation gemessen hat.', `Du teilst durch ${n}: ${r(summe, '÷', n)} = ${mz(wert)}.`, { art: 'tafel', zeilen: alle, ab: alle.length - 1 }),
    ],
  }, wert, hoch, `Addiere alle ${n} Temperaturen noch einmal. Teile die Summe dann durch ${n}.`)
})

/* ═══════ 4. Was kommt zuerst? ═══════ */
type Punkt = '⋅' | '÷'
type Strich = '+' | '−'
const NAME = { '+': 'plus', '−': 'minus', '⋅': 'mal', '÷': 'geteilt' } as const
const punkt = (a: number, o: Punkt, b: number) => rund(o === '⋅' ? a * b : a / b)
const strich = (a: number, o: Strich, b: number) => rund(o === '+' ? a + b : a - b)
const zeile = (v: string, t: string, n = ''): [string, string, string] => [v ? `${v}\u00a0` : '', t, n ? `\u00a0${n}` : '']
const vorzeichenTipp = (t: string) => `Welches Vorzeichen hat ${t}?`
const zuerst: NErzeuger = (s) => sammle(10400 + s, (z, i) => {
  const H1 = 'Welcher Teil kommt zuerst?', H2 = 'Zuerst die Klammer, dann mal und geteilt, zuletzt plus und minus.'
  const minus = (n: number) => (z() < 0.5 ? -n : n)
  if (s === 1) {
    const o: Punkt = i % 3 === 2 ? '÷' : '⋅', q: Strich = i % 4 === 3 ? '−' : '+', hinten = z() < 0.6, b = minus(von(z, 2, 9)), k = von(z, 2, 6) * (b < 0 ? 1 : -1), a = von(z, 2, 12) * (z() < 0.6 ? -1 : 1)
    const [m, n] = o === '⋅' ? (z() < 0.5 ? [k, b] : [b, k]) : [k * b, b], p = punkt(m, o, n), wert = hinten ? strich(a, q, p) : strich(p, q, a)
    const teil = r(m, o, n), anderer = hinten ? r(a, q, m) : r(n, q, a), t = hinten ? r(a, q, m, o, n) : r(m, o, n, q, a), falsch = hinten ? punkt(strich(a, q, m), o, n) : punkt(m, o, strich(n, q, a)), dreh = hinten ? strich(a, q, -p) : strich(-p, q, a), rest = hinten ? r(a, q, p) : r(p, q, a)
    if (Math.abs(p) > 40 || !wert || new Set([a, m, n].map(Math.abs)).size < 3) return null
    const teilTipp = `Was kommt zuerst: ${NAME[q]} oder ${NAME[o]}?`, tipp = `Der erste Schritt ist richtig. Rechne ${teil} und dann den Rest noch einmal.`
    return sicher({
      schluessel: t, sorte: `${hinten}|${o}`, frage: `Tippe an, was du zuerst rechnest. Rechne dann alles aus: ${t}`,
      spiel: { art: 'nZuerst', teile: hinten ? [anderer, teil] : [teil, anderer], richtig: hinten ? 1 : 0, teilTipp, wert, vorzeichen: vorzeichenTipp(teil), tipp, fehler: fehler(wert, ([[falsch, `Du hast zuerst ${anderer} gerechnet. ${teilTipp}`], [dreh, vorzeichenTipp(teil)]] as [number, string][]).filter(([, x]) => !nennt(x, wert))) },
      weg: `Zuerst ${teil} = ${mz(p)}. Dann ${rest} = ${mz(wert)}.`, hinweise: [H1, H2, `${teil} = ${mz(p)}`] as [string, string, string],
      schritte: () => {
        const l1 = hinten ? zeile(fest(`${mz(a)} ${q}`), teil.replace(/^−(\d+)/, '(−$1)')) : zeile('', teil, fest(`${q} ${klammer(a)}`))
        return [
          wk('Was zuerst?', `Was rechnest du zuerst bei ${t}?`, hinten ? [anderer, teil] : [teil, anderer], teil, H2, `${o === '⋅' ? 'Mal' : 'Geteilt'} kommt vor ${NAME[q]}. Du rechnest zuerst ${teil}.`, { art: 'schritt', zeilen: [l1], platz: 3 }),
          zk('Ausrechnen', `Wie viel ist ${teil}?`, 'Zahl:', p, 'Rechne zuerst ohne Vorzeichen. Zähle dann die Minus.', `${teil} = ${mz(p)}.`, { art: 'schritt', zeilen: [l1, zeile('', rest)], neu: true, platz: 3 }),
          wk('Der Rest', `Jetzt steht noch ${rest} da. In welche Richtung geht es von ${mz(hinten ? a : p)} aus?`, ['nach links', 'nach rechts'], strich(0, q, hinten ? p : a) < 0 ? 'nach links' : 'nach rechts', 'Eine negative Zahl dazuzählen ist wie wegnehmen. Eine negative Zahl wegnehmen ist wie dazuzählen.', `Es geht um ${Math.abs(hinten ? p : a)} ${strich(0, q, hinten ? p : a) < 0 ? 'nach links' : 'nach rechts'}.`, { art: 'schritt', zeilen: [l1, zeile('', rest)], platz: 3 }),
        ]
      },
    }, wert, teilTipp, tipp, vorzeichenTipp(teil))
  }
  if (s === 2 || i % 2 === 0) {
    /* k ⋅ (a − b) + c, in «schwer» mit einem Bruch und ohne c */
    const bruch = s === 3, o: Punkt = !bruch && i % 4 === 3 ? '÷' : '⋅', a = von(z, 1, 9), b = a + von(z, 2, 12), x = a - b, nenner = waehle(z, [2, 2, 4]), zaehler = nenner === 4 ? waehle(z, [1, 3]) : 1
    const k = bruch ? minus(zaehler / nenner) : o === '÷' ? minus(von(z, 2, 6)) * x : minus(von(z, 2, 6)), c = bruch ? 0 : minus(von(z, 2, 9)), p = punkt(k, o, x), q: Strich = c < 0 ? '−' : '+', cc = Math.abs(c), wert = rund(p + c)
    if (!wert || Math.abs(p) > 48 || Math.abs(k) > 60 || (bruch && !Number.isInteger(p)) || (bruch && Math.abs(x) === 1)) return null
    const kt = bruch ? `${k < 0 ? '−' : ''}{${zaehler}|${nenner}}` : mz(k), innen = r(a, '−', b), ende = c ? fest(` ${q} ${cc}`) : '', t = fest(`${kt} ${o} (${innen})`) + ende, mitX = fest(`${kt} ${o} (${mz(x)})`), mitP = r(p, q, cc)
    const KL = 'Rechne zuerst die Klammer aus.', l: [number, string][] = [[rund(punkt(k, o, a) - b + c), KL], [rund(-p + c), vorzeichenTipp(mitX)], ...(c ? [[punkt(k, o, x + c), `Nach der Klammer kommt zuerst ${NAME[o]}, dann ${NAME[q]}.`] as [number, string]] : [])]
    const tipp = `Rechne Schritt für Schritt: zuerst ${innen}, dann ${NAME[o]}${c ? `, zuletzt ${NAME[q]}` : ''}.`, vz = vorzeichenTipp(mitX)
    return sicher({
      schluessel: t, sorte: `klammer|${o}`, frage: `Rechne ${t}.`,
      spiel: { art: 'nZahlen', dezimal: true, tipp, felder: [sauber('Ergebnis', wert, vz, l.filter(([w]) => teile(w) < 3))] },
      weg: `Klammer: ${innen} = ${mz(x)}. Dann ${mitX} = ${mz(p)}.${c ? ` Zuletzt ${mitP} = ${mz(wert)}.` : ''}`, hinweise: [H1, H2, `${innen} = ${mz(x)}`] as [string, string, string],
      schritte: () => {
        const l1 = zeile(fest(`${kt} ${o}`), `(${innen})`, ende.trim()), l2 = zeile('', mitX, ende.trim()), l3 = zeile('', mitP)
        const klein = Math.abs(x) / nenner
        return [
          wk('Was zuerst?', `Was rechnest du zuerst bei ${t}?`, c ? [fest(`${kt} ${o} ${a}`), innen, r(b, q, cc)] : [fest(`${kt} ${o} ${a}`), innen], innen, 'Schau, ob eine Klammer dasteht.', `Die Klammer kommt zuerst: ${innen}.`, { art: 'schritt', zeilen: [l1], platz: c ? 3 : 2 }),
          zk('Die Klammer', `Wie viel ist ${innen}?`, 'Zahl:', x, `Von ${a} aus geht es ${b} Schritte nach links.`, `${innen} = ${mz(x)}.`, { art: 'schritt', zeilen: [l1, l2], neu: true, platz: c ? 3 : 2 }),
          c ? zk('Mal und geteilt', `Wie viel ist ${mitX}?`, 'Zahl:', p, 'Rechne zuerst ohne Vorzeichen. Zähle dann die Minus.', `${mitX} = ${mz(p)}. Jetzt steht noch ${mitP} da.`, { art: 'schritt', zeilen: [l1, l2, l3], neu: true, platz: 3 })
            : zk('Der Bruch', `Rechne ohne Vorzeichen: Wie viel ist {1|${nenner}} von ${Math.abs(x)}?`, 'Zahl:', klein, `Teile ${Math.abs(x)} durch ${nenner}.`, `{1|${nenner}} von ${Math.abs(x)} ist ${klein}.${zaehler > 1 ? ` {${zaehler}|${nenner}} sind ${zaehler}-mal so viel.` : ''} Zähle jetzt noch die Minus.`, { art: 'schritt', zeilen: [l1, l2], platz: 2 }),
        ]
      },
    }, wert, tipp, vz)
  }
  /* 0.5 ⋅ (−7) − 1.5 */
  const k = minus(waehle(z, [0.5, 1.5, 2.5, 0.2, 0.4])), n = minus(von(z, 3, 12)), q: Strich = z() < 0.5 ? '+' : '−', c = waehle(z, [0.5, 1.5, 2.5, 3.5]), p = rund(k * n), wert = strich(p, q, c)
  if (k * n > 0 && k > 0) return null
  if (!wert || Number.isInteger(p) || Math.abs(p) > 25) return null
  const teil = r(k, '⋅', n), anderer = r(n, q, c), t = r(k, '⋅', n, q, c), rest = r(p, q, c), frage = `Was kommt zuerst: ${NAME[q]} oder mal?`, tipp = `Rechne zuerst ${teil}, dann den Rest.`, vz = vorzeichenTipp(teil), kk = Math.abs(k), nn = Math.abs(n), sch = strich(0, q, c) < 0 ? 'nach links' : 'nach rechts'
  return sicher({
    schluessel: t, sorte: 'dezimal', frage: `Rechne ${t}.`,
    spiel: { art: 'nZahlen', dezimal: true, tipp, felder: [sauber('Ergebnis', wert, vz, [[rund(k * strich(n, q, c)), `Du hast zuerst ${anderer} gerechnet. ${frage}`], [strich(-p, q, c), vz]])] },
    weg: `Zuerst ${teil} = ${mz(p)}. Dann ${rest} = ${mz(wert)}.`, hinweise: [H1, H2, `${teil} = ${mz(p)}`] as [string, string, string],
    schritte: () => {
      const l1 = zeile('', teil, fest(`${q} ${c}`)), l2 = zeile('', rest)
      return [
        wk('Was zuerst?', `Was rechnest du zuerst bei ${t}?`, [teil, anderer], teil, H2, `Mal kommt vor ${NAME[q]}. Du rechnest zuerst ${teil}.`, { art: 'schritt', zeilen: [l1], platz: 2 }),
        zk('Ausrechnen', `Rechne zuerst ohne Vorzeichen: Wie viel ist ${r(kk, '⋅', nn)}?`, 'Zahl:', rund(kk * nn), kk === 0.5 ? `Mal 0.5 heisst: die Hälfte von ${nn}.` : `Rechne ${r(kk * 10, '⋅', nn)} und teile dann durch 10.`, `${r(kk, '⋅', nn)} = ${rund(kk * nn)}. Mit dem Vorzeichen: ${teil} = ${mz(p)}.`, { art: 'schritt', zeilen: [l1, l2], neu: true, platz: 2 }),
        wk('Der Rest', `Jetzt steht noch ${rest} da. In welche Richtung geht es von ${mz(p)} aus?`, ['nach links', 'nach rechts'], sch, 'Plus geht nach rechts, minus geht nach links.', `Es geht um ${c} ${sch}.`, { art: 'schritt', zeilen: [l1, l2], platz: 2 }),
      ]
    },
  }, wert, tipp, vz)
})

export const NEGATIV6: Record<string, NErzeuger> = { 'negativ6-lupe': lupe, 'negativ6-dazwischen': dazwischen, 'negativ6-wetter': wetter, 'negativ6-zuerst': zuerst }
