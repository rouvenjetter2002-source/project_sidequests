/* «Negative Zahlen», Level 4: Plus und minus mit negativen Zahlen (docs/STUFENPLAN-NEGATIVE-ZAHLEN.md).
   Alles wird mit Plättchen erklärt: Ein Plus und ein Minus ergeben zusammen null. */
import { mischen } from './arten'
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { feld, sammle, waehle, wk, zahlwort, zk, type NBild, type NErzeuger } from './negativBau'
import { sicht } from './negativStufe3'
import { mz, type NFeld } from './negativSpiel'

/** Nach dem Rechenzeichen stehen negative Zahlen in Klammern: 5 + (−3). Die Rechnung bricht am Zeilenende nicht um */
const k = (n: number) => (n < 0 ? `(${mz(n)})` : String(n))
const term = (a: number, op: '+' | '−', b: number) => `${mz(a)} ${op} ${k(b)}`
const fest = (t: string) => t.replace(/ /g, '\u00a0')
const paare = (n: number) => zahlwort(n, 'Paar', 'Paare')
const minusP = (n: number) => zahlwort(n, 'Minus-Plättchen', 'Minus-Plättchen')
const plusP = (n: number) => zahlwort(n, 'Plus-Plättchen', 'Plus-Plättchen')
/** Kommt die Zahl im Text vor? Dann würde der Tipp die Lösung verraten */
const nennt = (t: string, n: number) => ((t.match(/−?\d+/g) ?? []) as string[]).includes(mz(n))
/** Tipps, in denen die Lösung stehen würde, fallen weg */
const sauber = (name: string, wert: number, vorzeichen: string, l: [number, string][]) => feld(name, wert, vorzeichen, l.filter(([, t]) => !nennt(t, wert)))
/** Plättchen einer Zahl: [Plus, Minus] */
const legt = (n: number): [number, number] => [Math.max(n, 0), Math.max(-n, 0)]
const pl = (plus: number, minus: number, tut: Extract<NBild, { art: 'plaettchen' }>['tut'], p = 0, m = 0): NBild => ({ art: 'plaettchen', plus, minus, tut, p, m })
const SORTE = 'Welche Sorte bleibt übrig, wenn alle Paare weg sind?'

/* ═══════ 1. Plus trifft Minus ═══════ */
/** Paare finden und zählen, was bleibt */
const paarKarten = (p: number, m: number): ErkKarte[] => {
  const n = Math.min(p, m), wert = p - m
  return [
    zk('Paare finden', `Es liegen ${p} Plus und ${m} Minus da. Ein Plus und ein Minus ergeben zusammen null. Wie viele solche Paare gibt es?`, 'Paare:', n, 'Jedes Paar braucht ein Plus und ein Minus. Von welcher Sorte gibt es weniger?', `Es gibt ${paare(n)}. Sie ergeben null und verschwinden.`, pl(p, m, 'paare')),
    zk('Was bleibt?', `${paare(n)} ${n === 1 ? 'ist' : 'sind'} weg. Welche Zahl zeigen die übrigen Plättchen?`, 'Zahl:', wert, 'Zähle die Plättchen. Schau auch, welche Sorte es ist.', `Es ${Math.abs(wert) === 1 ? 'bleibt' : 'bleiben'} ${wert > 0 ? plusP(wert) : minusP(-wert)}. Das ist ${mz(wert)}.`, pl(...legt(wert), 'ruhig')),
  ]
}
const treffen: NErzeuger = (s) => sammle(9300 + s, (z, i) => {
  if (s === 1) {
    const p = von(z, 2, 10), m = von(z, 2, 10), n = Math.min(p, m), wert = p - m
    if (!wert || Math.abs(wert) === n) return null
    return {
      schluessel: `${p}|${m}`, sorte: wert > 0 ? 'plus' : 'minus', frage: `Hier liegen ${p} Plus-Plättchen und ${m} Minus-Plättchen. Welche Zahl ergeben sie zusammen?`,
      spiel: { art: 'nZahlen', plaettchen: { plus: p, minus: m, tut: 'paare' }, tipp: 'Nimm alle Paare aus Plus und Minus weg und zähle, was übrig bleibt.', felder: [sauber('Zahl', wert, SORTE, [[p + m, 'Ein Plus und ein Minus ergeben zusammen null. Suche solche Paare.']])] },
      weg: `Es gibt ${paare(n)}, sie ergeben null. Es ${Math.abs(wert) === 1 ? 'bleibt' : 'bleiben'} ${wert > 0 ? plusP(wert) : minusP(-wert)}: ${mz(wert)}.`,
      hinweise: ['Welche Plättchen heben sich auf?', 'Nimm alle Paare weg. Was übrig bleibt, ist das Ergebnis.', `Es gibt ${paare(n)}.`], schritte: () => paarKarten(p, m),
    }
  }
  if (s === 2) {
    const beide = i % 5 > 2, a = beide ? -von(z, 2, 12) : von(z, 2, 15), m = von(z, 2, beide ? 12 : 15), wert = a - m, n = Math.min(a, m)
    if (!wert || Math.abs(wert) === n || (beide && -wert > 20) || Math.abs(a) === m) return null
    const da = zk('Was liegt da?', `${mz(a)} ist schon gelegt. Dazu kommt ${mz(-m)}. Wie viele Minus-Plättchen legst du dazu?`, 'Minus-Plättchen:', m, 'Ein Minus-Plättchen zählt −1.', `${mz(-m)} sind ${minusP(m)}.`, pl(...legt(a), 'dazu', 0, m))
    return {
      schluessel: `${a}|${m}`, sorte: beide ? 'beide' : wert > 0 ? 'plus' : 'minus', frage: `Rechne ${fest(term(a, '+', -m))}.`,
      spiel: { art: 'nZahlen', tipp: beide ? 'Lege alle Minus-Plättchen zusammen und zähle sie.' : 'Nimm alle Paare aus Plus und Minus weg und zähle, was übrig bleibt.', felder: [beide
        ? sauber('Ergebnis', wert, 'Welche Sorte Plättchen liegt da?', [[a + m, 'Beide Zahlen sind negativ. Gibt es da überhaupt Paare?'], [-a - m, 'Beide Zahlen sind negativ. Gibt es da überhaupt Paare?']])
        : sauber('Ergebnis', wert, SORTE, [[-a - m, 'Hier liegen Plus und Minus. Welche Plättchen ergeben zusammen null?'], [a + m, `Es kommt ${mz(-m)} dazu und nicht ${m}.`]])] },
      weg: beide ? `${minusP(-a)} und ${minusP(m)} sind zusammen ${minusP(-wert)}: ${mz(wert)}.` : `Es gibt ${paare(n)}, sie ergeben null. Es ${Math.abs(wert) === 1 ? 'bleibt' : 'bleiben'} ${wert > 0 ? plusP(wert) : minusP(-wert)}: ${mz(wert)}.`,
      hinweise: beide ? ['Welche Sorte Plättchen liegt da?', 'Lege alle Minus-Plättchen zusammen.', `Zuerst liegen ${minusP(-a)} da.`] : ['Welche Plättchen heben sich auf?', 'Nimm alle Paare weg. Was übrig bleibt, ist das Ergebnis.', `Es gibt ${paare(n)}.`],
      schritte: () => beide ? [
        da, wk('Gibt es Paare?', `Es liegen ${-a} und ${m} Minus-Plättchen da. Gibt es Paare, die zusammen null ergeben?`, ['ja', 'nein'], 'nein', 'Ein Paar braucht ein Plus und ein Minus.', 'Nein. Es liegt nur eine Sorte da. Kein Plättchen verschwindet.', pl(0, m - a, 'ruhig')),
        zk('Alle zusammen', 'Welche Zahl zeigen alle Minus-Plättchen zusammen?', 'Zahl:', wert, 'Zähle beide Gruppen zusammen. Schau auch, welche Sorte es ist.', `${-a} + ${m} = ${-wert}. Es sind ${minusP(-wert)}, also ${mz(wert)}.`, pl(0, m - a, 'ruhig')),
      ] : [da, ...paarKarten(a, m)],
    }
  }
  const wert = von(z, 1, 7) * (i % 3 ? -1 : 1), n = von(z, 1, 5), b = Math.abs(wert), anzahl = b + 2 * n, p = Math.max(wert, 0) + n, m = Math.max(-wert, 0) + n, sorte = wert > 0 ? 'Plus-Plättchen' : 'Minus-Plättchen'
  if (Math.max(p, m) > 10) return null
  return {
    schluessel: `${wert}|${n}`, sorte: wert > 0 ? 'plus' : 'minus', frage: `Lege mit genau ${anzahl} Plättchen die Zahl ${mz(wert)}.`, spiel: { art: 'nLegen', anzahl, wert },
    weg: `${b} ${sorte} ergeben ${mz(wert)}. Dazu kommen ${paare(n)}, sie ändern die Zahl nicht. Das sind ${p} Plus und ${m} Minus.`.replace('1 Minus-Plättchen ergeben', '1 Minus-Plättchen ergibt').replace('1 Plus-Plättchen ergeben', '1 Plus-Plättchen ergibt').replace('Dazu kommen 1 Paar, sie ändern', 'Dazu kommt 1 Paar, es ändert'),
    hinweise: ['Von welcher Sorte braucht es mehr?', 'Ein Paar aus Plus und Minus ändert die Zahl nicht.', `Beginne mit ${b} ${sorte}. Lege dann Paare dazu.`],
    schritte: () => [
      zk('Zuerst die Zahl', `Wie viele ${sorte} ergeben ${mz(wert)}?`, `${sorte}:`, b, wert > 0 ? 'Ein Plus-Plättchen zählt 1.' : 'Ein Minus-Plättchen zählt −1.', `${mz(wert)} ist mit ${b} Plättchen gelegt.`, pl(0, 0, 'dazu', ...legt(wert))),
      zk('Wie viele fehlen?', `Es sollen ${anzahl} Plättchen sein. ${b} ${b === 1 ? 'liegt' : 'liegen'} schon da. Wie viele fehlen noch?`, 'Plättchen:', 2 * n, `Zieh ${b} von ${anzahl} ab.`, `${anzahl} − ${b} = ${2 * n}. Die Zahl soll dabei gleich bleiben.`, pl(...legt(wert), 'ruhig')),
      zk('Paare dazulegen', `${2 * n} Plättchen fehlen. Ein Paar aus Plus und Minus ändert die Zahl nicht. Wie viele Paare legst du dazu?`, 'Paare:', n, 'Ein Paar sind 2 Plättchen.', `Du legst ${paare(n)} dazu. Die Zahl ist immer noch ${mz(wert)}.`, pl(...legt(wert), 'dazu', n, n)),
    ],
  }
})

/* ═══════ 2. Zahlenmauer ═══════ */
const NAMEN = ['Unten links', 'Unten Mitte', 'Unten rechts', 'Mitte links', 'Mitte rechts', 'Oben']
/** Stein über a und b */
const summe = (nr: number, a: number, b: number): NFeld => {
  const wert = a + b, neg = a < 0 && b < 0, falsch = (n: number): [number, string] => [n === b ? a - b : b - a, `Schau das Vorzeichen an: Darunter steht ${mz(n)} und nicht ${-n}.`]
  return sauber(NAMEN[nr], wert, neg ? 'Beide Steine darunter sind negativ. Welche Sorte Plättchen liegt da?' : a > 0 && b > 0 ? 'Beide Steine darunter sind positiv. Welche Sorte Plättchen liegt da?' : 'Hebe alle Paare auf. Bleibt Plus oder Minus übrig?',
    neg ? [a - b, b - a].map((x) => [x, 'Beide Steine darunter sind negativ. Gibt es da überhaupt Paare?']) : [a, b].filter((n) => n < 0).map(falsch))
}
/** Karte: Ein Stein wird aus den zwei darunter berechnet */
const steinKarte = (titel: string, steine: (number | null)[], nr: number, i: number, j: number): ErkKarte => {
  const a = steine[i]!, b = steine[j]!, w = a + b, neg = a < 0 && b < 0
  return zk(titel, `Darunter stehen ${mz(a)} und ${mz(b)}. Welche Zahl kommt in den Stein mit dem Fragezeichen?`, 'Zahl:', w, neg ? 'Beide Zahlen sind negativ. Lege alle Minus-Plättchen zusammen.' : a > 0 && b > 0 ? 'Zähle die zwei Zahlen zusammen.' : 'Nimm alle Paare aus Plus und Minus weg. Was bleibt?', `${fest(term(a, '+', b))} = ${mz(w)}.`, { art: 'mauer', steine, neu: nr, wert: w, dabei: [i, j] })
}
const mauer: NErzeuger = (s) => sammle(9400 + s, (z) => {
  const [a, x, c] = [von(z, -9, 9), von(z, -9, 9), von(z, -9, 9)], l = a + x, r = x + c, oben = l + r, alle = [a, x, c, l, r, oben]
  if (alle.includes(0) || !(x < 0 || (a < 0 && c < 0)) || Math.abs(oben) > 20 || new Set([a, x, c]).size < 3 || alle.filter((n) => n < 0).length > 5) return null
  const REGEL = 'Fülle die Mauer aus. In jedem Stein steht die Summe der zwei Steine darunter.', kennt = 'Bei welchem Stein kennst du schon zwei von drei Zahlen?', rauf = 'Nach oben wird addiert. Nach unten suchst du die Zahl, die noch fehlt.'
  const schluessel = `${a}|${x}|${c}`, oberster = (st: (number | null)[]) => steinKarte('Ganz oben', st, 5, 3, 4)
  if (s === 1) return {
    schluessel, frage: REGEL, spiel: { art: 'nZahlen', mauer: [a, x, c, null, null, null], tipp: 'Rechne Stein für Stein von unten nach oben.', felder: [summe(3, a, x), summe(4, x, c), summe(5, l, r)] },
    weg: `Mitte: ${fest(term(a, '+', x))} = ${mz(l)} und ${fest(term(x, '+', c))} = ${mz(r)}. Oben: ${fest(term(l, '+', r))} = ${mz(oben)}.`,
    hinweise: [kennt, rauf, `Beginne links: ${fest(term(a, '+', x))}.`],
    schritte: () => [steinKarte('Links beginnen', [a, x, c, null, null, null], 3, 0, 1), steinKarte('Der Stein rechts', [a, x, c, l, null, null], 4, 1, 2), oberster([a, x, c, l, r, null])],
  }
  if (s === 2) {
    if (x === l) return null
    const mehr = l > a, um = Math.abs(x)
    return {
      schluessel, frage: REGEL, spiel: { art: 'nZahlen', mauer: [a, null, c, l, null, null], tipp: 'Beginne links. Dort kennst du schon zwei von drei Zahlen.', felder: [
        sauber(NAMEN[1], x, `Der Stein darüber ist ${mehr ? 'grösser' : 'kleiner'} als ${mz(a)}. Muss etwas Positives oder etwas Negatives dazukommen?`, [[a + l, `Rechne nach: ${fest(term(a, '+', a + l))} gibt nicht ${mz(l)}.`], [l, 'Das ist der Stein darüber. Welche Zahl fehlt unten?']]), summe(4, x, c), summe(5, l, r)] },
      weg: `Unten: ${fest(term(a, '+', x))} = ${mz(l)}. Mitte: ${fest(term(x, '+', c))} = ${mz(r)}. Oben: ${fest(term(l, '+', r))} = ${mz(oben)}.`,
      hinweise: [kennt, rauf, `Beginne links: ${fest(`${mz(a)} + □ = ${mz(l)}`)}.`],
      schritte: () => [
        zk('Zurückrechnen', `Unten links steht ${mz(a)}, darüber ${mz(l)}. Welche Zahl kommt zu ${mz(a)} dazu?`, 'Zahl:', x, `Von ${mz(a)} bis ${mz(l)} wird die Zahl ${mehr ? 'grösser' : 'kleiner'}. Muss etwas Positives oder etwas Negatives dazukommen?`, `Die Zahl wird um ${um} ${mehr ? 'grösser' : 'kleiner'}. Unten steht ${mz(x)}.`, { art: 'mauer', steine: [a, null, c, l, null, null], neu: 1, wert: x, dabei: [0, 3] }),
        steinKarte('Der Stein rechts', [a, x, c, l, null, null], 4, 1, 2), oberster([a, x, c, l, r, null]),
      ],
    }
  }
  const ohne = a + c, d = Math.abs(oben - ohne), mehr = x > 0
  if (!ohne || Math.abs(x) < 2 && z() < 0.6) return null
  return {
    schluessel, frage: REGEL, spiel: { art: 'nZahlen', mauer: [a, null, c, null, null, oben], tipp: 'Probiere in der Mitte unten eine Zahl aus und rechne nach oben.', felder: [
      sauber(NAMEN[1], x, 'Rechne mit deiner Zahl nach oben. Muss es eine positive oder eine negative Zahl sein?', [[2 * x, 'Der Stein in der Mitte unten zählt zweimal mit: links und rechts.']]), summe(3, a, x), summe(4, x, c)] },
    weg: `Mit 0 in der Mitte unten wäre oben ${mz(ohne)}. Oben steht ${mz(oben)}, das ist ${d} ${mehr ? 'mehr' : 'weniger'}. Der mittlere Stein zählt zweimal, also steht dort ${mz(x)}. Darüber stehen ${mz(l)} und ${mz(r)}.`,
    hinweise: ['Wie oft zählt der Stein in der Mitte unten?', 'Probiere eine Zahl aus und schau, ob es oben passt.', `Mit 0 in der Mitte unten steht ganz oben ${mz(ohne)}.`],
    schritte: () => [
      zk('Mit null probieren', `Wir probieren in der Mitte unten 0. Dann stehen darüber ${mz(a)} und ${mz(c)}. Welche Zahl steht ganz oben?`, 'Zahl:', ohne, 'Addiere die zwei Steine in der Mitte.', `${fest(term(a, '+', c))} = ${mz(ohne)}. Es sollte aber ${mz(oben)} sein.`, { art: 'mauer', steine: [a, 0, c, a, c, null], neu: 5, wert: ohne, dabei: [3, 4] }),
      zk('Wie viel fehlt?', `Oben ist jetzt ${mz(ohne)}, es sollte ${mz(oben)} sein. Um wie viel muss der oberste Stein ${mehr ? 'grösser' : 'kleiner'} werden?`, 'Um:', d, `Wie weit ist es von ${mz(ohne)} bis ${mz(oben)}?`, `Er muss um ${d} ${mehr ? 'grösser' : 'kleiner'} werden.`, { art: 'strecke', a: ohne, b: oben, von: Math.min(0, ohne, oben), bis: Math.max(0, ohne, oben), schrift: [ohne, oben] }),
      zk('Zweimal dabei', `Der mittlere Stein zählt links und rechts mit. Jedes 1 ${mehr ? 'mehr' : 'weniger'} macht den obersten Stein um 2 ${mehr ? 'grösser' : 'kleiner'}. Welche Zahl steht in der Mitte unten?`, 'Zahl:', x, `Der oberste Stein muss um ${d} ${mehr ? 'grösser' : 'kleiner'} werden. Teile durch 2 und denke ans Vorzeichen.`, `Die Hälfte von ${d} ist ${d / 2}. In der Mitte unten steht ${mz(x)}.`, { art: 'mauer', steine: [a, null, c, null, null, oben], neu: 1, wert: x, dabei: [] }),
    ],
  }
})

/* ═══════ 3. Minus wegnehmen ═══════ */
/** a − (−m): Zuerst genug Minus-Plättchen, dann wegnehmen */
const wegKarten = (a: number, m: number): ErkKarte[] => {
  const [p0, m0] = legt(a), fehlt = Math.max(0, m - m0), wert = a + m, bleibt = `Es ${Math.abs(wert) === 1 ? 'bleibt' : 'bleiben'} ${wert > 0 ? plusP(wert) : minusP(-wert)}. Das ist ${mz(wert)}.`
  const letzte = zk('Wegnehmen', `${minusP(m)} ${m === 1 ? 'geht' : 'gehen'} weg. Welche Zahl bleibt übrig?`, 'Zahl:', wert, 'Zähle, was liegen bleibt. Schau auch, welche Sorte es ist.', bleibt, pl(p0 + fehlt, m0 + fehlt, 'weg', 0, m))
  if (!fehlt) return [zk('Was liegt da?', `${mz(a)} ist gelegt. Du sollst ${mz(-m)} wegnehmen. Wie viele Minus-Plättchen sind das?`, 'Minus-Plättchen:', m, 'Ein Minus-Plättchen zählt −1.', `Du nimmst ${minusP(m)} weg. Es liegen genug da.`, pl(p0, m0, 'ruhig')), letzte]
  return [
    zk('Was liegt da?', `Du sollst ${minusP(m)} wegnehmen. Es ${m0 === 1 ? 'liegt' : 'liegen'} ${m0 ? `${m0} da` : 'keine da'}. Wie viele Minus-Plättchen fehlen?`, 'Minus-Plättchen:', fehlt, 'Vergleiche, wie viele da sind und wie viele du brauchst.', `${fehlt === 1 ? 'Es fehlt 1' : `Es fehlen ${fehlt}`}.`, pl(p0, m0, 'ruhig')),
    wk('Paare dazulegen', `Jetzt kommen ${paare(fehlt)} aus Plus und Minus dazu. Wie ändert sich die Zahl?`.replace('kommen 1 Paar', 'kommt 1 Paar'), ['grösser', 'kleiner', 'gleich'], 'gleich', 'Ein Plus und ein Minus ergeben zusammen null.', 'Die Zahl bleibt gleich. Jetzt liegen genug Minus-Plättchen da.', pl(p0, m0, 'dazu', fehlt, fehlt)), letzte,
  ]
}
const wegnehmen: NErzeuger = (s) => sammle(9500 + s, (z, i) => {
  const genug = s === 1 || (s === 3 && i % 5 === 4), a = genug ? -von(z, 3, s === 1 ? 10 : 18) : i % 2 ? von(z, 1, s === 2 ? 8 : 12) : -von(z, 1, s === 2 ? 8 : 12), m = von(z, 2, s === 3 ? 15 : 10), wert = a + m, [p0, m0] = legt(a), fehlt = Math.max(0, m - m0)
  if (!wert || (genug ? wert > 0 : !fehlt) || p0 + fehlt > (s === 3 ? 20 : 10) || Math.abs(wert) === m || (a < 0 && fehlt === Math.abs(wert) && s === 2 && z() < 0.1)) return null
  if (s === 3 && Math.max(Math.abs(a), m) < 5) return null
  const rechnung = fest(term(a, '−', -m))
  return {
    schluessel: `${a}|${m}`, sorte: genug ? 'genug' : a > 0 ? 'plus' : 'minus', frage: s === 1 ? `Rechne ${rechnung}. Nimm Plättchen weg und schreibe das Ergebnis auf.` : s === 2 ? `Rechne ${rechnung}. Lege zuerst Paare dazu.` : `Rechne ${rechnung}.`,
    spiel: {
      art: 'nZahlen', ...(s < 3 ? { plaettchen: { plus: p0, minus: m0, tut: 'weg' as const, dazu: fehlt, nimm: m } } : {}), tipp: genug ? 'Nimm nur Minus-Plättchen weg und zähle, was übrig bleibt.' : 'Lege Paare dazu, bis genug Minus-Plättchen da sind. Nimm sie dann weg.',
      felder: [sauber('Ergebnis', wert, genug ? 'Welche Sorte Plättchen bleibt liegen?' : 'Du nimmst Minus-Plättchen weg. Welche Sorte bleibt dann übrig?', [
        [a - m, a > 0 ? `Das ist ${fest(`${a} − ${m}`)}. Hier wird aber ${mz(-m)} weggenommen.` : genug ? `Hier wird ${mz(-m)} weggenommen. Werden es mehr oder weniger Minus-Plättchen?` : `Du hast ${mz(-m)} dazugelegt. Hier wird ${mz(-m)} weggenommen.`],
        [-a + m, `Schau auf die erste Zahl: Sie ist ${mz(a)} und nicht ${mz(-a)}.`],
      ])],
    },
    weg: genug ? `Von ${minusP(-a)} gehen ${m} weg. Es ${wert === -1 ? 'bleibt' : 'bleiben'} ${minusP(-wert)}: ${mz(wert)}.` : `Lege ${paare(fehlt)} dazu und nimm ${minusP(m)} weg. Es ${wert === 1 ? 'bleibt' : 'bleiben'} ${plusP(wert)}: ${mz(wert)}.`,
    hinweise: ['Welche Sorte Plättchen nimmst du weg?', genug ? 'Nimm Minus-Plättchen weg und zähle, was übrig bleibt.' : 'Fehlen Minus-Plättchen, dann lege Paare aus Plus und Minus dazu.',
      genug ? `Am Anfang liegen ${minusP(-a)} da.` : a > 0 ? `Lege ${paare(m)} dazu.` : `Es ${m0 === 1 ? 'liegt' : 'liegen'} erst ${minusP(m0)} da. Du brauchst ${m}.`],
    schritte: () => wegKarten(a, m),
  }
})

/* ═══════ 4. Gleiches Ergebnis ═══════ */
/** Was passiert bei a ± (−b)? */
const passiert = (a: number, op: '+' | '−', b: number) => `Bei ${fest(term(a, op, -b))} ${op === '+' ? 'kommen Minus-Plättchen dazu' : 'werden Minus-Plättchen weggenommen'}.`
const FRAGE = 'Wird die Zahl grösser oder kleiner?'
const mehrKarte = (titel: string, a: number, op: '+' | '−', b: number) => {
  const [p, m] = legt(a), fehlt = op === '−' ? Math.max(0, b - m) : 0, mehr = op === '−'
  return wk(titel, `${passiert(a, op, b)} ${FRAGE}`, ['grösser', 'kleiner'], mehr ? 'grösser' : 'kleiner', 'Ein Minus-Plättchen zählt −1. Was passiert mit der Zahl, wenn es dazukommt oder weggeht?', `${mz(-b)} ${mehr ? 'wegnehmen' : 'dazulegen'} ist gleich wie ${b} ${mehr ? 'dazulegen' : 'wegnehmen'}: ${fest(`${mz(a)} ${mehr ? '+' : '−'} ${b}`)}.`, mehr ? pl(p + fehlt, m + fehlt, 'weg', 0, b) : pl(p, m, 'dazu', 0, b))
}
const gleich: NErzeuger = (s) => sammle(9600 + s, (z, i) => {
  if (s < 3) {
    const a = von(z, 2, 9), b = von(z, 2, 9)
    if (a === b) return null
    const formen: { v: number; op: '+' | '−'; ohne: '+' | '−' }[] = [{ v: a, op: '−', ohne: '+' }, { v: a, op: '+', ohne: '−' }, { v: -a, op: '−', ohne: '+' }, { v: -a, op: '+', ohne: '−' }]
    const einfach = (v: number, o: '+' | '−') => fest(`${mz(v)} ${o} ${b}`), wert = (f: (typeof formen)[number]) => f.v + (f.op === '−' ? b : -b)
    if (s === 1) {
      const f = formen[waehle(z, [0, 0, 1, 2, 3])], t = fest(term(f.v, f.op, -b)), loesung = `${mz(-b)} ${f.op === '−' ? 'wegnehmen' : 'dazulegen'} ist gleich wie ${b} ${f.op === '−' ? 'dazulegen' : 'wegnehmen'}. Beide Rechnungen geben ${mz(wert(f))}.`, andere = f.ohne === '+' ? '−' : '+'
      const erste = `Die erste Zahl ist ${mz(f.v)}. Liegen da Plus- oder Minus-Plättchen?`
      return {
        schluessel: `${f.v}|${f.op}|${b}`, sorte: f.op, frage: `Welche Rechnung hat das gleiche Ergebnis wie ${t}?`,
        wahl: { richtig: 0, tipp: `${passiert(f.v, f.op, b)} ${FRAGE}`, antworten: [{ text: einfach(f.v, f.ohne), feedback: loesung }, { text: einfach(f.v, andere), feedback: `${passiert(f.v, f.op, b)} ${FRAGE}` }, { text: einfach(-f.v, f.ohne), feedback: erste }, { text: einfach(-f.v, andere), feedback: erste }] },
        weg: loesung, hinweise: ['Kommen Minus-Plättchen dazu oder gehen sie weg?', 'Minus wegnehmen macht die Zahl grösser. Minus dazulegen macht sie kleiner.', `Das Ergebnis von ${t} ist ${f.op === '−' ? 'grösser' : 'kleiner'} als ${mz(f.v)}.`],
        schritte: () => f.op === '−' ? [mehrKarte('Grösser oder kleiner?', f.v, f.op, b), zk('Das Ergebnis', `Welche Zahl ist ${t}?`, 'Zahl:', wert(f), 'Geh vom Frosch aus nach rechts. Wie weit, sagt dir die zweite Zahl.', `${t} = ${mz(wert(f))}. Suche die Rechnung mit dem gleichen Ergebnis.`, { art: 'satz', ...sicht(f.v, wert(f)), schrift: [f.v], start: f.v, ziel: wert(f) })]
          : [mehrKarte('Grösser oder kleiner?', f.v, f.op, b), zk('Das Ergebnis', `Welche Zahl ist ${t}?`, 'Zahl:', wert(f), 'Geh vom Frosch aus nach links. Wie weit, sagt dir die zweite Zahl.', `${t} = ${mz(wert(f))}. Suche die Rechnung mit dem gleichen Ergebnis.`, { art: 'satz', ...sicht(f.v, wert(f)), schrift: [f.v], start: f.v, ziel: wert(f) })],
      }
    }
    const weg = von(z, 0, 3), drei = formen.filter((_, j) => j !== weg)
    const karten = mischen([...drei.map((f) => ({ text: fest(term(f.v, f.op, -b)), wert: wert(f), tipp: `${passiert(f.v, f.op, b)} ${FRAGE}` })), ...drei.map((f) => ({ text: einfach(f.v, f.ohne), wert: wert(f) }))], z)
    return {
      schluessel: `${a}|${b}`, frage: 'Welche Rechnungen haben das gleiche Ergebnis? Bilde drei Paare.', spiel: { art: 'nVerbinden', karten },
      weg: `${drei.map((f) => `${fest(term(f.v, f.op, -b))} ist gleich wie ${einfach(f.v, f.ohne)}`).join(', ')}.`,
      hinweise: ['Kommen Minus-Plättchen dazu oder gehen sie weg?', 'Minus wegnehmen macht die Zahl grösser. Minus dazulegen macht sie kleiner.', `Das Ergebnis von ${fest(term(drei[0].v, drei[0].op, -b))} ist ${drei[0].op === '−' ? 'grösser' : 'kleiner'} als ${mz(drei[0].v)}.`],
      schritte: () => drei.map((f, j) => mehrKarte(['Die erste Rechnung', 'Die zweite Rechnung', 'Die dritte Rechnung'][j], f.v, f.op, b)),
    }
  }
  /* schwer: fehlende Zahl */
  const platz = (...l: number[]) => { const p = [0, ...l].sort((q, r) => q - r), w = p[p.length - 1] - p[0]; return p.every((n, j) => !j || n - p[j - 1] >= w * 0.12) }
  if (i % 2) {
    const a = von(z, -12, 12), x = von(z, 2, 12) * (i % 8 === 7 ? 1 : -1), c = a - x, d = Math.abs(x), mehr = x < 0, t = fest(`${mz(a)} − □ = ${mz(c)}`)
    if (!a || !c || Math.abs(c) > 15 || !platz(a, c)) return null
    const nach = (w: number) => `Rechne nach: ${fest(term(a, '−', w))} gibt ${mz(a - w)}.`
    if (nennt(nach(-x), x)) return null
    const b: NBild = { art: 'strecke', a, b: c, von: Math.min(a, c, 0), bis: Math.max(a, c, 0), schrift: [a, c, 0], still: true }
    return {
      schluessel: `ende|${a}|${x}`, sorte: `ende|${mehr}`, frage: `Welche Zahl fehlt? ${t}`,
      spiel: { art: 'nZahlen', tipp: `Von ${mz(a)} bis ${mz(c)}: Um wie viel wird die Zahl ${mehr ? 'grösser' : 'kleiner'}? Welche Plättchen nimmst du dafür weg?`, felder: [sauber('Fehlende Zahl', x, nach(-x), [[a + c, nach(a + c)], [c - a, nach(c - a)]])] },
      weg: `Von ${mz(a)} bis ${mz(c)} wird die Zahl um ${d} ${mehr ? 'grösser. Dafür nimmst du Minus-Plättchen weg' : 'kleiner. Dafür nimmst du Plus-Plättchen weg'}: ${fest(term(a, '−', x))} = ${mz(c)}.`,
      hinweise: [FRAGE, 'Minus wegnehmen macht die Zahl grösser. Plus wegnehmen macht sie kleiner.', `Von ${mz(a)} bis ${mz(c)} wird die Zahl ${mehr ? 'grösser' : 'kleiner'}.`],
      schritte: () => [
        wk('Grösser oder kleiner?', `Die Rechnung geht von ${mz(a)} zu ${mz(c)}. ${FRAGE}`, ['grösser', 'kleiner'], mehr ? 'grösser' : 'kleiner', 'Auf dem Zahlenstrahl liegt die grössere Zahl weiter rechts.', `Sie wird ${mehr ? 'grösser' : 'kleiner'}. Es geht nach ${mehr ? 'rechts' : 'links'}.`, b),
        zk('Um wie viel?', `Wie weit ist es von ${mz(a)} bis ${mz(c)}?`, 'Schritte:', d, 'Ein Abstand hat nie ein Minus.', `Es sind ${d} Schritte.`, { ...b, still: false }),
        wk('Was geht weg?', `Die Zahl wird um ${d} ${mehr ? 'grösser' : 'kleiner'}. Welche Plättchen musst du dafür wegnehmen?`, ['Plus', 'Minus'], mehr ? 'Minus' : 'Plus', 'Ein Minus-Plättchen zählt −1, ein Plus-Plättchen zählt 1.', `${mehr ? 'Minus' : 'Plus'} wegnehmen macht die Zahl ${mehr ? 'grösser' : 'kleiner'}. Du nimmst ${d} ${mehr ? 'Minus' : 'Plus'} weg.`, mehr ? pl(0, d, 'weg', 0, d) : pl(d, 0, 'weg', d, 0)),
      ],
    }
  }
  const m = von(z, 2, 12), x = von(z, -14, 8), c = x + m, t = fest(`□ − (${mz(-m)}) = ${mz(c)}`)
  if (!x || !c || Math.abs(c) > 14 || !platz(x, c) || (x > 0 && z() < 0.7)) return null
  const nach = (w: number) => `Rechne nach: ${fest(term(w, '−', -m))} gibt ${mz(w + m)}.`
  if (nennt(nach(-x), x)) return null
  const b = sicht(x, c)
  return {
    schluessel: `anfang|${x}|${m}`, sorte: 'anfang', frage: `Welche Zahl fehlt? ${t}`,
    spiel: { art: 'nZahlen', tipp: `Beim Wegnehmen von ${mz(-m)} wird die Zahl grösser. War sie vorher grösser oder kleiner als ${mz(c)}?`, felder: [sauber('Fehlende Zahl', x, nach(-x), [[c + m, nach(c + m)]])] },
    weg: `${mz(-m)} wegnehmen macht die Zahl um ${m} grösser. Vorher war sie um ${m} kleiner als ${mz(c)}: ${mz(x)}.`,
    hinweise: [FRAGE, 'Minus wegnehmen macht die Zahl grösser. Minus dazulegen macht sie kleiner.', `Beim Wegnehmen von ${mz(-m)} wird die Zahl um ${m} grösser.`],
    schritte: () => [
      wk('Grösser oder kleiner?', `Hier wird ${mz(-m)} weggenommen. ${FRAGE}`, ['grösser', 'kleiner'], 'grösser', 'Ein Minus-Plättchen zählt −1. Was passiert, wenn es weggeht?', `Sie wird um ${m} grösser.`, pl(0, m, 'weg', 0, m)),
      wk('Zurück zum Anfang', `Am Schluss ist die Zahl ${mz(c)}. In welche Richtung geht es zurück zum Anfang?`, ['nach links', 'nach rechts'], 'nach links', 'Vorher war die Zahl kleiner.', `Zurück geht es ${m} Schritte nach links.`, { art: 'satz', ...b, schrift: [c, 0], start: c, ziel: x }),
    ],
  }
})

export const NEGATIV4: Record<string, NErzeuger> = { 'negativ4-paare': treffen, 'negativ4-mauer': mauer, 'negativ4-wegnehmen': wegnehmen, 'negativ4-gleich': gleich }
