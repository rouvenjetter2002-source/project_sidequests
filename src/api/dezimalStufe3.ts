/* «Dezimalzahlen», Level 3: Runden und umwandeln (docs/STUFENPLAN-DEZIMALZAHLEN.md). */
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { fehler, sammle, wk, zk, type DErzeuger, type DRoh, type Zufall } from './dezimalBau'
import { DEN } from './dezimalStufe1'
import { dez, dezMind, dezMit, liesT, nachPunkt, STELLEN, STELLENWERT, undListe, type DezimalSpiel } from './dezimalSpiel'
import { mische, waehle } from './teilerBau'

/** Auf Vielfache von «schritt» gerundet. Genau in der Mitte wird aufgerundet */
const runde = (x: number, schritt: number) => Math.floor(x / schritt + 0.5) * schritt
const ggt = (a: number, b: number): number => (b ? ggt(b, a % b) : a)
/** «auf Ganze», «auf Zehntel», «auf Hundertstel» */
const AUF = ['Ganze', 'Zehntel', 'Hundertstel']

/* ═══════ Karten der Erklärungen: Runden ═══════ */
function huegel(a: number, b: number, kugel?: { x: number; zu: number }): ErkKarte {
  const m = (a + b) / 2
  return zk('Oben auf dem Hügel', `Der Hügel steht zwischen ${dezMind(a)} und ${dezMind(b)}. Welche Zahl gehört genau oben in die Mitte?`, 'Zahl:', m, 'Die Mitte ist von beiden Zahlen gleich weit weg.',
    kugel ? `Oben steht ${dez(m)}. ${kugel.x === m ? 'Die Kugel liegt genau oben. Dann rollt sie zur grösseren Zahl.' : `${dez(kugel.x)} liegt ${kugel.x < m ? 'links' : 'rechts'} davon und rollt zu ${dez(kugel.zu)}.`}` : `Oben steht ${dez(m)}. Dort wird schon aufgerundet.`, { art: 'huegel', a, b, ...(kugel ? { kugel } : {}) })
}
function eineZiffer(x: number, i: number): ErkKarte {
  const n = nachPunkt(x)
  return wk('Eine Ziffer entscheidet', `Du rundest ${dez(x)} auf ${AUF[i - 1]}. Welche Spalte entscheidet?`, STELLEN.slice(0, n + 1), STELLEN[i], `Schau gleich rechts neben den ${DEN[i - 1]}.`,
    `Nur die ${STELLEN[i]} entscheiden. ${n > i ? 'Was rechts davon steht, zählt nicht.' : 'Danach fallen sie weg.'}`, { art: 'ziffern', ziffern: dezMit(x, n).replace('.', '').split(''), neu: [], hell: i, weg: true })
}
/** Gefragt ist nach der Zahl am linken oder am rechten Rand */
const bereich = (ziel: number, schritt: number, i: number, rechts = false): ErkKarte => wk('Von wo bis wo?', `${dez(ziel + (rechts ? schritt : -schritt) / 2)} liegt genau in der Mitte. Was gibt das auf ${AUF[i]} gerundet?`, (rechts ? [ziel, ziel + schritt] : [ziel - schritt, ziel]).map((w) => dezMind(w, i)), dezMind(rechts ? ziel + schritt : ziel, i),
  'Genau in der Mitte rollt die Kugel zur grösseren Zahl.', `Zu ${dezMind(ziel, i)} gehören alle Zahlen von ${dez(ziel - schritt / 2)} bis kurz vor ${dez(ziel + schritt / 2)}.`, { art: 'bereich', ziel, schritt })

/* ═══════ 1. Wohin rollt die Kugel? ═══════ */
const H_KUGEL2 = 'Schau auf die Ziffer gleich rechts von der gesuchten Stelle. Ist sie fünf oder mehr, rundest du auf. Sonst rundest du ab.'
const kugel: DErzeuger = (g) => sammle(12900 + g, (z) => {
  /* i: Stelle, auf die gerundet wird. Die Ziffer rechts davon entscheidet */
  const E = von(z, 1, 8) * 1000
  const [x, i] = ((): [number, number] => {
    if (g === 1) return [E + (von(z, 0, 1) ? 100 * von(z, 1, 9) : 10 * von(z, 11, 99)), 0]
    if (g === 2) return von(z, 0, 2) ? [E + 100 * von(z, 1, 8) + (von(z, 0, 1) ? 40 + von(z, 5, 9) : von(z, 11, 99)), 1] : [E + 10 * von(z, 1, 98) + von(z, 1, 9), 2]
    return waehle(z, [[E + 900 + 10 * von(z, 5, 9) + (von(z, 0, 1) ? von(z, 1, 9) : 0), 1], [E + 990 + von(z, 5, 9), 2], [E + 100 * von(z, 1, 8) + 90 + von(z, 5, 9), 2]] as [number, number][])
  })()
  const s = STELLENWERT[i], wert = runde(x, s), unten = Math.floor(x / s) * s, auf = wert > unten, ziffer = Math.floor(x / STELLENWERT[i + 1]) % 10, falsch = auf ? unten : unten + s
  if (x % s === 0 || ziffer * 1000 === wert || (g === 2 && auf && Math.floor(unten / s) % 10 === 9)) return null
  const zeile = `Bei den ${DEN[i + 1]} steht ${ziffer}`, frag = `${zeile}. Musst du auf- oder abrunden?`
  /* Zweimal gerundet: 1.745 zuerst auf 1.75, dann auf 1.8 */
  const zweimal = !auf && runde(runde(x, STELLENWERT[i + 1]), s) !== wert
  const gleich = 2 * (x - unten) === s
  const l: [number, string][] = g === 1
    ? [[falsch, gleich ? `${dez(x)} liegt genau in der Mitte. Dann rollt die Kugel zur grösseren Zahl.` : `Von ${dez(x)} bis ${dez(falsch)} ist es weiter als auf die andere Seite.`], [runde(x, 100), 'Gesucht ist eine Zahl ohne Punkt.']]
    : [
      /* 7.96 → 7.10 */
      ...(Math.floor((unten % 1000) / s) === 10 ** i - 1 ? [[E + 100, `${dezMit(E, 0)}.${10 ** i} ist gleich viel wie ${dez(E + 100)}. Das ist viel kleiner als ${dez(x)}.`]] : []) as [number, string][],
      [falsch, zweimal ? `Runde nur einmal. Schau nur auf die ${STELLEN[i + 1]}.` : frag],
      ...(i === 1 && x % 10 ? [Math.floor(x / 10) * 10, runde(x, 10)].filter((w) => w % 100).map((w) => [w, `${dez(w)} hat zwei Ziffern nach dem Punkt. Bei Zehnteln bleibt nur eine.`]) : []) as [number, string][],
      ...(i === 2 ? [[runde(x, 100), 'Du hast auf Zehntel gerundet. Gesucht sind Hundertstel.']] : []) as [number, string][],
      [runde(x, 1000), `Du hast auf Ganze gerundet. Gesucht sind ${AUF[i]}.`],
    ]
  return {
    schluessel: `${x}|${i}`, sorte: AUF[i], frage: `Runde ${dez(x)} auf ${AUF[i]}.`,
    spiel: { art: 'dZahl', wert, einheit: '', stellen: i, fehler: fehler(wert, [...l, [x, `${dez(x)} ist noch nicht gerundet.`]]), tipp: 'Zwischen welchen zwei Zahlen liegt die Kugel?', ...(g === 1 ? { huegel: { a: unten, b: unten + s, x } } : {}) },
    weg: `${zeile}, also rundest du ${auf ? 'auf' : 'ab'}. ${dez(x)} gibt ${dezMind(wert, i)}.`,
    hinweise: ['Welche Ziffer entscheidet, wohin die Kugel rollt?', H_KUGEL2, `${zeile}.${g === 3 ? (i === 1 ? ' Und 10 Zehntel sind 1 Ganzes.' : ' Und 10 Hundertstel sind 1 Zehntel.') : ''}`],
    schritte: () => [huegel(unten, unten + s, { x, zu: wert }), ...(g > 1 ? [eineZiffer(x, i + 1)] : [])],
  }
})

/* ═══════ 2. Runden rückwärts ═══════ */
const H_RUECK1 = 'Wie weit darf die Zahl vom gerundeten Ergebnis weg sein?', H_RUECK2 = 'Ab der Mitte wird aufgerundet. Vor der Mitte wird abgerundet.'
const rueckwaerts: DErzeuger = (g) => sammle(13000 + g, (z) => {
  if (g === 1) {
    const ziel = von(z, 12, 98) * 100, drei = von(z, 0, 1) > 0
    if (ziel % 1000 === 0) return null
    const gut = [...mische(z, [-50, -40, -30, -20, -10]).slice(0, 1), ...mische(z, [10, 20, 30, 40]).slice(0, drei ? 2 : 1)], nein = drei ? [waehle(z, [-100, -60, 50, 60])] : [waehle(z, [-100, -60, -70]), waehle(z, [50, 60, 70, 100])]
    const l = mische(z, [...gut, ...nein]).map((d) => ziel + d)
    const rueck = (x: number) => { const r = runde(x, 100); return r === ziel ? '' : x === r ? `${dez(x)} bleibt beim Runden auf Zehntel ${dez(x)}.` : x === ziel + 50 ? `${dez(x)} liegt genau in der Mitte. Dann wird aufgerundet.` : `${dez(x)} liegt näher bei ${dezMit(r, 1)} als bei ${dez(ziel)}.` }
    const passt = l.filter((x) => !rueck(x)).sort((a, b) => a - b), start = l.find((x) => rueck(x))!
    return {
      schluessel: [...l].sort().join(), frage: `Welche Zahlen ergeben auf Zehntel gerundet ${dez(ziel)}? Tippe alle an.`, spiel: { art: 'dWaehle', karten: l.map(dez), rueck: l.map(rueck), fehlt: 'Das stimmt, aber es gibt noch eine andere Zahl.' },
      weg: `Zu ${dez(ziel)} gehören alle Zahlen von ${dez(ziel - 50)} bis kurz vor ${dez(ziel + 50)}. Das sind ${undListe(passt.map(dez))}.`,
      hinweise: [H_RUECK1, H_RUECK2, `Beginne mit ${dez(start)}. Was gibt das auf Zehntel gerundet?`], schritte: () => [huegel(ziel - 100, ziel), bereich(ziel, 100, 1)],
    }
  }
  const klein = von(z, 0, 1) > 0, wort = klein ? 'kleinste' : 'grösste', art = klein ? 'kleinere' : 'grössere'
  if (g === 2) {
    const i = von(z, 0, 2) ? 1 : 2, s = STELLENWERT[i], ziel = i === 1 ? von(z, 11, 98) * 100 : von(z, 101, 989) * 10, wert = klein ? ziel - s / 2 : ziel + s / 2 - s / 10
    if (ziel % (10 * s) === 0) return null
    const passt = Array.from({ length: 10 }, (_, k) => ziel - s / 2 + (k * s) / 10), aussen = klein ? wert - s / 10 : wert + s / 10
    return {
      schluessel: `${ziel}|${wort}`, sorte: wort, frage: `Eine Zahl hat ${i === 1 ? 'zwei' : 'drei'} Ziffern nach dem Punkt. Auf ${AUF[i]} gerundet ergibt sie ${dez(ziel)}. Welches ist die ${wort} solche Zahl?`,
      spiel: { art: 'dZahl', wert, einheit: '', tipp: `Runde deine Zahl auf ${AUF[i]}. Kommt ${dez(ziel)} heraus?`, fehler: fehler(wert, [
        [aussen, `${dez(aussen)} ergibt auf ${AUF[i]} gerundet ${dezMit(runde(aussen, s), i)}.`], ...[ziel, ...(klein ? passt : [...passt].reverse())].map((x): [number, string] => [x, `${dezMind(x, i + 1)} passt. Es gibt aber eine ${art} Zahl, die auch passt.`]),
        [klein ? ziel - s : ziel + s, `${dez(klein ? ziel - s : ziel + s)} bleibt beim Runden auf ${AUF[i]} gleich.`], ...(i === 1 && !klein ? [[ziel + 49, `${dez(ziel + 49)} hat drei Ziffern nach dem Punkt. Erlaubt sind nur zwei.`]] : []) as [number, string][],
      ]) },
      weg: klein ? `${dez(wert)} liegt genau in der Mitte zwischen ${dezMind(ziel - s, i)} und ${dez(ziel)} und wird aufgerundet. ${dez(aussen)} wird schon abgerundet.` : `${dez(wert)} wird noch auf ${dez(ziel)} abgerundet. ${dez(aussen)} wird schon aufgerundet.`,
      hinweise: [H_RUECK1, H_RUECK2, klein ? `Die Zahl liegt zwischen ${dezMind(ziel - s, i)} und ${dez(ziel)}.` : `Die Zahl liegt zwischen ${dez(ziel)} und ${dezMind(ziel + s, i)}.`],
      schritte: () => [klein ? huegel(ziel - s, ziel) : huegel(ziel, ziel + s), bereich(ziel, s, i, !klein)],
    }
  }
  /* Die Zahl muss auf beide Arten gerundet stimmen. Bei h = +50 schneidet das Zehntel die Hälfte weg */
  const Z = von(z, 12, 98) * 100, h = von(z, 0, 1) ? 50 : waehle(z, [-40, -30, -20, -10, 10, 20, 30, 40]), H = Z + h
  if (Z % 1000 === 0) return null
  const passt = Array.from({ length: 200 }, (_, k) => Z - 100 + k).filter((x) => runde(x, 100) === Z && runde(x, 10) === H), wert = klein ? passt[0] : passt[passt.length - 1]
  if (nachPunkt(wert) !== 3) return null
  const text = (x: number) => (runde(x, 10) !== H ? `${dezMit(x, 3)} ergibt auf Hundertstel gerundet ${dezMit(runde(x, 10), 2)}.` : runde(x, 100) !== Z ? `${dez(x)} ergibt auf Zehntel gerundet ${dezMit(runde(x, 100), 1)}.` : `${dezMit(x, 3)} passt. Es gibt aber eine ${art} Zahl, die auch passt.`)
  const nah = klein ? [wert - 1, H, wert + 1, wert + 2, wert + 3, wert + 4] : [wert + 1, H, H + 4, wert - 1, wert - 2, wert - 3, wert - 4]
  return {
    schluessel: `${Z}|${H}|${wort}`, sorte: `${wort}${h === 50}`, frage: `Eine Zahl hat drei Ziffern nach dem Punkt. Auf Zehntel gerundet ergibt sie ${dez(Z)}, auf Hundertstel gerundet ${dez(H)}. Welches ist die ${wort} solche Zahl?`,
    spiel: { art: 'dZahl', wert, einheit: '', tipp: 'Runde deine Zahl zuerst auf Hundertstel, dann noch einmal von vorne auf Zehntel. Stimmt beides?', fehler: fehler(wert, nah.map((x): [number, string] => [x, text(x)])) },
    weg: `Von ${dez(passt[0])} bis ${dez(passt[passt.length - 1])} passt beides. ${text(klein ? wert - 1 : wert + 1)} Die ${wort} Zahl ist also ${dez(wert)}.`,
    hinweise: [H_RUECK1, H_RUECK2, `Suche zuerst Zahlen, die auf Hundertstel gerundet ${dez(H)} ergeben. Runde sie dann auf Zehntel.`],
    schritte: () => (klein ? [huegel(H - 10, H), bereich(H, 10, 2)] : h === 50 ? [huegel(Z, Z + 100), bereich(Z, 100, 1, true)] : [huegel(H, H + 10), bereich(H, 10, 2, true)]),
  }
})

/* ═══════ Karten der Erklärungen: Umwandeln ═══════ */
const bruch = (z: number, n: number) => `{${z}|${n}}`
const proz = (t: number) => `${dez(t * 100)}%`
/** So viele Kästchen (oder Tausendstel) hat ein Teil. Achtel und Vierzigstel haben keine ganzen Kästchen */
function einTeil(n: number): ErkKarte {
  const t = 1000 / n, ganz = t % 10 === 0
  return zk('Ein Teil vom Ganzen', ganz ? `Das Feld hat 100 Kästchen. Es wird in ${n} gleiche Teile geteilt. Wie viele Kästchen hat ein Teil?` : `Das ganze Feld sind 1'000 Tausendstel. Es wird in ${n} gleiche Teile geteilt. Wie viele Tausendstel hat ein Teil?`,
    ganz ? 'Kästchen:' : 'Tausendstel:', ganz ? t * 100 : t * 1000, n === 10 ? 'Das Feld hat auch so viele Reihen, wie es Teile gibt.' : ganz ? `Teile 100 durch ${n}.` : `Teile 1'000 durch ${n}.`, ganz ? `100 ÷ ${n} = ${t / 10}. Ein Teil hat ${t / 10} Kästchen.` : `1'000 ÷ ${n} = ${t}. Ein Teil ist ${dez(t)}.`, { art: 'feld', n: t / 10, teil: t / 10, namen: [bruch(1, n), dez(t), proz(t)] })
}
function dreiNamen(t: number, z: number, n: number): ErkKarte {
  const ganz = t % 10 === 0, teil = 1000 / n
  return zk('Ein Feld, drei Namen', n === 100 || n === 1 ? `Vom Feld ${t === 10 || t === 100 ? 'ist' : 'sind'} ${dez(t)} gefärbt. Wie viele Kästchen sind das?` : `Jetzt sind ${z} solche Teile gefärbt. Wie viele ${ganz ? 'Kästchen' : 'Tausendstel'} sind das zusammen?`, ganz ? 'Kästchen:' : 'Tausendstel:', ganz ? t * 100 : t * 1000,
    n === 100 ? 'Eine ganze Reihe ist 0.1, ein Kästchen ist 0.01.' : `Ein Teil hat ${ganz ? `${teil / 10} Kästchen` : `${teil} Tausendstel`}. Rechne mal ${z}.`, `${ganz ? `${t / 10} Kästchen` : `${t} Tausendstel`} sind ${dez(t)}, ${bruch(z, n)} oder ${proz(t)}. Alles ist gleich viel.`, { art: 'feld', n: t / 10, teil: n === 100 ? undefined : teil / 10, namen: [dez(t), bruch(z, n), proz(t)] })
}
const umwandeln = (z: number, n: number): ErkKarte[] => [einTeil(n), ...(z > 1 ? [dreiNamen((z * 1000) / n, z, n)] : [])]
/** Dezimalzahl als gekürzter Bruch */
const alsBruch = (t: number): [number, number] => { const k = ggt(t, 1000); return [t / k, 1000 / k] }

/* ═══════ 3. Hunderterfeld färben ═══════ */
const H_FELD1 = 'Wie viele Kästchen hat das ganze Feld?', H_FELD2 = 'Ein Kästchen ist ein Hundertstel. Eine ganze Reihe ist ein Zehntel.'
const feld: DErzeuger = (g) => sammle(13100 + g, (z) => {
  if (g === 1) {
    const n = waehle(z, [von(z, 1, 9) * 10, von(z, 2, 9), von(z, 11, 99), von(z, 11, 99)]), w = dez(n * 10), a = Math.floor(n / 10), b = n % 10
    return {
      schluessel: String(n), frage: `Färbe ${w} des Feldes.`, spiel: { art: 'dFeld', n }, weg: `${w} ${n === 10 ? 'ist' : 'sind'} ${n} von 100 Kästchen${a ? `, also ${a} ${a === 1 ? 'ganze Reihe' : 'ganze Reihen'}${b ? ` und ${b} Kästchen` : ''}` : ''}.`,
      hinweise: [H_FELD1, H_FELD2, n < 10 ? `${w} ist weniger als 0.1, also weniger als eine ganze Reihe.` : b ? `${w} sind ${a} Zehntel und ${b} Hundertstel.` : '0.1 ist eine ganze Reihe.'], schritte: () => [dreiNamen(n * 10, n, 100)],
    }
  }
  if (g === 2) {
    const n = waehle(z, [4, 5, 10, 20, 20, 25, 25, 50]), k = von(z, 2, n - 1), t = (k * 1000) / n, teil = 100 / n
    if (ggt(k, n) > 1) return null
    return {
      schluessel: `${k}/${n}`, frage: `Färbe ${bruch(k, n)} des Feldes. Welche Dezimalzahl ist das?`, spiel: { art: 'dFeld', n: t / 10, teile: { z: k, n } },
      weg: `${bruch(1, n)} des Feldes sind ${teil} Kästchen. ${k} ⋅ ${teil} = ${t / 10} Kästchen, das sind ${dez(t)}.`, hinweise: [H_FELD1, H_FELD2, `${bruch(1, n)} des Feldes sind ${teil} Kästchen.`], schritte: () => umwandeln(k, n),
    }
  }
  const blau = von(z, 0, 1) ? von(z, 2, 7) * 100 : von(z, 5, 70) * 10, n = waehle(z, [2, 4, 4, 5, 5, 10, 20]), k = von(z, 1, n - 1), gelb = (k * 1000) / n, rest = 1000 - blau - gelb
  if (ggt(k, n) > 1 || rest < 50 || blau === gelb || blau + gelb === rest || rest === blau || rest === gelb) return null
  const gelesen = liesT(`0.${k}${n}`)
  if (gelesen === rest) return null
  return {
    schluessel: `${blau}|${k}/${n}`, frage: `Von einem Hunderterfeld sind ${dez(blau)} blau und ${bruch(k, n)} ${k === 1 ? 'ist' : 'sind'} gelb. Der Rest ist leer. Wie gross ist der Rest als Dezimalzahl und in Prozent?`,
    spiel: { art: 'dProzent', wert: rest, tipp: 'Wie viele Kästchen sind blau, wie viele sind gelb?', fehler: fehler(rest, [
      [1000 - rest, 'So viel ist gefärbt. Gesucht ist der Rest.'], [1000 - blau - gelesen, `${bruch(k, n)} ist nicht ${dez(gelesen)}. Wie viele von 100 Kästchen sind es?`], [1000 - blau, 'Du hast nur das Blaue weggenommen. Das Gelbe gehört auch dazu.'], [1000 - gelb, 'Du hast nur das Gelbe weggenommen. Das Blaue gehört auch dazu.'],
    ]) },
    weg: `Blau sind ${blau / 10}, gelb sind ${gelb / 10} Kästchen. 100 − ${blau / 10} − ${gelb / 10} = ${rest / 10} Kästchen bleiben leer. Das sind ${dez(rest)} oder ${proz(rest)}.`,
    hinweise: [H_FELD1, H_FELD2, `${bruch(1, n)} des Feldes sind ${100 / n} Kästchen.`],
    schritte: () => [einTeil(n), zk('Was bleibt leer?', `Vom Feld sind ${dez(blau)} blau und ${bruch(k, n)} gelb. Wie viele Kästchen sind noch leer?`, 'Kästchen:', rest * 100, `Blau sind ${blau / 10} Kästchen, gelb sind ${gelb / 10}.`, `${rest / 10} von 100 Kästchen sind ${dez(rest)} oder ${proz(rest)}.`, { art: 'feld', n: blau / 10, dazu: gelb / 10, namen: [dez(rest), proz(rest)] })],
  }
})

/* ═══════ 4. Drei Kleider, eine Zahl ═══════ */
const H_KLEID1 = 'Welche Schreibweise hilft dir, alle Karten zu vergleichen?', H_KLEID2 = 'Prozent heisst: von hundert. Beim Bruch teilst du den Zähler durch den Nenner.'
const FEHLT = 'Das stimmt, aber es fehlt noch eine Karte.'
const EINFACH: [number, number][] = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10]]
/** Mit diesem Bruch wird die Dezimalzahl oft verwechselt: 0.5 und 1/5 */
const VERWECHSELT: Record<number, number> = { 500: 200, 200: 500, 400: 250, 250: 400 }
const mehr = (a: number, b: number) => (a < b ? 'weniger' : 'mehr')
function trio(z: Zufall): (DRoh & { schluessel: string }) | null {
  const [k, n] = waehle(z, EINFACH), t = (k * 1000) / n, prozent = von(z, 0, 1) > 0, gegeben = prozent ? proz(t) : dez(t), text = (w: number) => (prozent ? dez(w) : proz(w))
  const andere = mische(z, EINFACH.map(([a, b]) => (a * 1000) / b).filter((w) => w !== t)), bruchFalsch = [VERWECHSELT[t] ?? andere[0], andere.find((w) => w !== (VERWECHSELT[t] ?? andere[0]))!], falsch = [t / 10, andere[andere.length - 1]]
  const l = [
    { t: bruch(k, n), r: '' }, { t: text(t), r: '' },
    ...bruchFalsch.map((w) => { const [a, b] = alsBruch(w); return { t: bruch(a, b), r: `${bruch(a, b)} ist ${prozent ? proz(w) : dez(w)}. Das ist ${mehr(w, t)} als ${gegeben}.` } }),
    ...falsch.map((w) => ({ t: text(w), r: prozent ? `${dez(w)} ${w === 10 ? 'ist' : 'sind'} ${dez(w * 100)} von 100, also ${proz(w)}.` : `${proz(w)} ${w === 10 ? 'ist' : 'sind'} ${dez(w * 100)} von 100. Das ist ${dez(w)}.` })),
  ]
  const karten = mische(z, l)
  return {
    schluessel: `${gegeben}|${l.map((x) => x.t).sort().join()}`, sorte: prozent ? 'prozent' : 'dezimal', frage: `Welche zwei Karten sind gleich viel wie ${gegeben}?`, spiel: { art: 'dWaehle', karten: karten.map((x) => x.t), rueck: karten.map((x) => x.r), fehlt: FEHLT },
    weg: `${dez(t)} sind ${t / 10} von 100, also ${proz(t)}. Als Bruch ist das ${bruch(k, n)}.`, hinweise: [H_KLEID1, H_KLEID2, prozent ? `${gegeben} sind ${t / 10} von 100 Kästchen.` : `${gegeben} sind ${nachPunkt(t) === 1 ? `${t / 100} Zehntel` : `${t / 10} Hundertstel`}.`], schritte: () => umwandeln(k, n),
  }
}
const kleider: DErzeuger = (g) => sammle(13200 + g, (z) => {
  if (g === 1) return trio(z)
  if (g === 2) {
    const n = waehle(z, [8, 8, 8, 20, 20, 25, 40, 5]), k = von(z, 2, n - 1), t = (k * 1000) / n
    if (ggt(k, n) > 1) return null
    const krumm = t % 10 > 0, nahe = runde(t, 10), b = bruch(k, n)
    const l = [
      { t: dez(t), r: '' }, { t: proz(t), r: '' }, { t: `${k}.${n}`, r: `${k}.${n} ist grösser als 1. ${b} ist kleiner als 1.` }, { t: proz(t / 10), r: `${proz(t / 10)} sind nur ${dez(t * 10)} von 100. Das ist ${dez(t / 10)}.` },
      ...(krumm ? [{ t: dez(nahe), r: `${dez(nahe)} ist nur gerundet. Gesucht ist der genaue Wert.` }, { t: proz(nahe), r: `${proz(nahe)} ist nur gerundet. Gesucht ist der genaue Wert.` }]
        : [{ t: dez(k * 10), r: `${dez(k * 10)} sind ${k} von 100. Gesucht sind ${k} von ${n}.` }, { t: `${k}%`, r: `${k}% sind ${k} von 100. Gesucht sind ${k} von ${n}.` }]),
    ]
    if (new Set(l.map((x) => x.t)).size < 6 || k === 1) return null
    const karten = mische(z, l)
    return {
      schluessel: b, sorte: krumm ? 'krumm' : 'ganz', frage: `Welche zwei Karten sind gleich viel wie ${b}?`, spiel: { art: 'dWaehle', karten: karten.map((x) => x.t), rueck: karten.map((x) => x.r), fehlt: FEHLT },
      weg: `${bruch(1, n)} ist ${dez(1000 / n)}. ${k} ⋅ ${dez(1000 / n)} = ${dez(t)}, das sind ${proz(t)}.`, hinweise: [H_KLEID1, H_KLEID2, `${bruch(1, n)} ist ${dez(1000 / n)}.`], schritte: () => umwandeln(k, n),
    }
  }
  /* Zwei Brüche, eine Dezimalzahl und eine Prozentzahl, alle nahe beieinander */
  const paar = () => { const n = waehle(z, [4, 5, 8, 8, 20, 20, 25]), k = von(z, 1, n - 1); return { k, n, w: (k * 1000) / n } }, a = paar(), b = paar(), d = runde(a.w + von(z, -8, 8) * 10, waehle(z, [10, 100])), p = runde(a.w + von(z, -8, 8) * 10, 10)
  const zahlen = [a.w, b.w, d, p], sortiert = [...zahlen].sort((x, y) => x - y)
  if (ggt(a.k, a.n) > 1 || ggt(b.k, b.n) > 1 || a.n === b.n || sortiert[0] < 50 || sortiert[3] > 980 || sortiert[3] - sortiert[0] > 160 || sortiert.some((x, i) => i > 0 && x - sortiert[i - 1] < 5)) return null
  const l = mische(z, [{ w: a.w, t: bruch(a.k, a.n) }, { w: b.w, t: bruch(b.k, b.n) }, { w: d, t: dez(d) }, { w: p, t: proz(p) }])
  if (l.every((x, i) => x.w === sortiert[i])) return null
  const reihe = [...l].sort((x, y) => x.w - y.w), s: DezimalSpiel = { art: 'dOrdnen', zahlen: l.map((x) => x.w), texte: l.map((x) => x.t) }
  return {
    schluessel: reihe.map((x) => x.t).join(), frage: 'Ordne die Karten. Beginne mit der kleinsten.', spiel: s, weg: `Als Dezimalzahlen: ${reihe.map((x) => (x.t === dez(x.w) ? x.t : `${x.t} = ${dez(x.w)}`)).join(', ')}.`,
    hinweise: [H_KLEID1, H_KLEID2, `${proz(p)} sind ${dez(p)}.`], schritte: () => umwandeln(a.k, a.n),
  }
})

export const DEZIMAL3: Record<string, DErzeuger> = { 'dezimal3-kugel': kugel, 'dezimal3-rueckwaerts': rueckwaerts, 'dezimal3-feld': feld, 'dezimal3-kleider': kleider }
