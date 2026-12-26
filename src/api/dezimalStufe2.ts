/* «Dezimalzahlen», Level 2: Vergleichen und dazwischen (docs/STUFENPLAN-DEZIMALZAHLEN.md). */
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { fehler, sammle, wk, zk, type DErzeuger } from './dezimalBau'
import { DEN } from './dezimalStufe1'
import { dez, dezMit, fleckWert, kartenZahlen, liesT, nachPunkt, spielLoesungD, STELLEN, STELLENWERT, undListe, type DezimalSpiel } from './dezimalSpiel'
import { mische, waehle } from './teilerBau'

/* ═══════ Karten der Erklärungen ═══════ */
/** Die erste Stelle, in der sich zwei Zahlen unterscheiden */
const ersteStelle = (a: number, b: number) => STELLENWERT.findIndex((w) => Math.floor(a / w) !== Math.floor(b / w))
function stelleFuerStelle(a: number, b: number): ErkKarte {
  const i = ersteStelle(a, b), n = Math.max(2, nachPunkt(a), nachPunkt(b), i)
  return wk('Stelle für Stelle', `${dez(a)} und ${dez(b)} stehen untereinander. Geh von links nach rechts: In welcher Spalte unterscheiden sie sich zuerst?`, STELLEN.slice(0, n + 1), STELLEN[i],
    'Beginne ganz links. Sind die zwei Ziffern gleich, gehst du eine Spalte weiter.', `Die ${STELLEN[i]} entscheiden. ${i < n ? 'Die Ziffern danach zählen nicht mehr.' : ''}`.trim(), { art: 'vergleich', zahlen: [a, b], hell: i, stellen: n })
}
/** Die kürzere Zahl a bekommt eine Null, dann vergleicht das Kind gleich viele Ziffern */
function gleichViele(a: number, b: number): ErkKarte {
  const n = nachPunkt(b), r = Math.round((a % 1000) / STELLENWERT[n]), rb = Math.round((b % 1000) / STELLENWERT[n])
  return zk('Gleich viele Ziffern', `Hänge bei ${dez(a)} eine 0 an. Die Zahl bleibt gleich gross. Wie viele ${STELLEN[n]} stehen jetzt nach dem Punkt?`, `${STELLEN[n]}:`, 1000 * r,
    `1 ${STELLEN[n - 1]} sind 10 ${STELLEN[n]}.`, `${dezMit(a, n)} hat ${r} ${STELLEN[n]} nach dem Punkt, ${dez(b)} hat ${rb}. Also ist ${dez(a)} ${r > rb ? 'grösser' : 'kleiner'}.`, { art: 'vergleich', zahlen: [a, b], stellen: n })
}

/* ═══════ 1. Siegerpodest ═══════ */
const NAMEN = ['Lea', 'Tim', 'Nora', 'Jan', 'Mia', 'Luca', 'Elif', 'Noah', 'Sara', 'Ben', 'Lina', 'Amir']
const H_POD1 = 'Welche Stelle vergleichst du zuerst?', H_POD2 = 'Vergleiche von links nach rechts: zuerst die Einer, dann die Zehntel, dann die Hundertstel.'
const podest: DErzeuger = (g) => sammle(12500 + g, (z) => {
  if (g === 1) {
    /* Bei «kurz» gewinnt die Zahl mit den wenigsten Ziffern, sonst eine Zahl mit Hundertsteln */
    const E = von(z, 2, 4) * 1000, t = von(z, 3, 8), kurz = von(z, 0, 2) > 0, s = von(z, 1, 4), sieg = E + 100 * t + (kurz ? 0 : 10 * s)
    const l = [sieg, kurz ? E + 100 * (t - 2) + 10 * von(z, 1, 6) : E + 100 * t, E + 100 * (t - 1) + 10 * von(z, 7, 9), E + 10 * von(z, 8, 9)]
    const namen = mische(z, NAMEN).slice(0, 4), text = (i: number) => `${namen[i]}, ${dez(l[i])} m`
    const tipp = 'Vergleiche zuerst die Zehntel, dann die Hundertstel.'
    const rueck = (i: number) => (i === 3 ? `Die ${(l[3] / 10) % 10} steht bei den Hundertsteln. Vergleiche zuerst die Zehntel.` : nachPunkt(l[i]) > nachPunkt(sieg) ? `${dez(l[i])} hat mehr Ziffern. Das macht die Zahl aber nicht grösser. Vergleiche zuerst die Zehntel.` : i === 1 ? 'Jemand hat gleich viele Zehntel und dazu noch Hundertstel.' : 'Jemand hat mehr Zehntel.')
    const nah = kurz ? l[2] : l[1], weg = `${kurz ? `${dez(sieg)} hat am meisten Zehntel, nämlich ${t}.` : `${dez(sieg)} und ${dez(l[1])} haben am meisten Zehntel. ${dez(sieg)} hat dazu noch ${s} Hundertstel.`} Am weitesten springt also ${namen[0]}.`
    return {
      schluessel: l.join(), frage: 'Wer springt am weitesten?', weg,
      wahl: { antworten: l.map((_, i) => ({ text: text(i), feedback: i ? rueck(i) : weg })), richtig: 0, tipp },
      hinweise: [H_POD1, H_POD2, 'Die Einer sind überall gleich. Vergleiche jetzt die Zehntel.'],
      schritte: () => [stelleFuerStelle(sieg, nah), kurz ? gleichViele(sieg, nah) : gleichViele(nah, sieg)],
    }
  }
  if (g === 2) {
    const E = von(z, 1, 9), a = von(z, 3, 9), b = von(z, 1, a - 1), T = E * 1000, l = [T + 10 * b + 9, T + 10 * a, T + 100 * b + a, T + 100 * b + 10 * a, T + 100 * a]
    const gemischt = mische(z, l)
    if (gemischt.every((x, i) => x === l[i])) return null
    return {
      schluessel: l.join(), frage: 'Ordne die Zahlen. Beginne mit der kleinsten.', spiel: { art: 'dOrdnen', zahlen: gemischt }, weg: `Von der kleinsten zur grössten: ${l.map(dez).join(', ')}.`,
      hinweise: [H_POD1, H_POD2, 'Zwei Zahlen haben 0 Zehntel. Sie kommen zuerst.'],
      schritte: () => [stelleFuerStelle(l[3], l[4]), gleichViele(l[1], l[0])],
    }
  }
  const E = von(z, 3, 5), u = von(z, 1, 6), o = u + von(z, 1, 3), h = von(z, 1, 9), hu = von(z, 1, 9), ho = von(z, 1, 9)
  if (h === hu || h === ho || hu === ho || o > 8) return null
  const s: DezimalSpiel = { art: 'dFleck', oben: 1000 * E + 100 * o + 10 * ho, unten: 1000 * E + 100 * u + 10 * hu, vor: `${E}.`, nach: String(h) }
  const passt = spielLoesungD(s).flatMap((x, i) => (x ? [i] : []))
  if (passt.length < 2 || passt.length > 3) return null
  /* Die erste Ziffer, die zu gross ist: Damit beginnt der dritte Hinweis */
  const zuGross = passt[passt.length - 1] + 1
  return {
    schluessel: `${s.oben}|${s.unten}|${h}`, frage: `Platz 1 springt ${dez(s.oben)} m, Platz 3 springt ${dez(s.unten)} m. Bei Platz 2 ist eine Ziffer verschmiert: ${E}.□${h}\u00a0m. Welche Ziffern sind möglich?`, spiel: s,
    weg: `${undListe(passt.map((d) => `${dez(fleckWert(s, d))} m`))} liegen zwischen ${dez(s.unten)} m und ${dez(s.oben)} m. Möglich sind also ${undListe(passt)}.`,
    hinweise: [H_POD1, 'Setze eine Ziffer nach der anderen ein und vergleiche.', `Probiere zuerst die ${zuGross}. Ist ${dez(fleckWert(s, zuGross))} kleiner als ${dez(s.oben)}?`],
    schritte: () => [stelleFuerStelle(fleckWert(s, zuGross), s.oben), stelleFuerStelle(fleckWert(s, passt[0] - 1), s.unten)],
  }
})

/* ═══════ 2. Zahlen legen ═══════ */
const H_KARTE1 = 'Welcher Platz ist am wichtigsten?'
const karten: DErzeuger = (g) => sammle(12600 + g, (z) => {
  if (g === 1) {
    const l = mische(z, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), ziel = waehle(z, ['groesste', 'kleinste'] as const), gross = ziel === 'groesste', alle = kartenZahlen({ ziffern: l, ziel }), wert = alle[0]
    const wort = gross ? 'grösste' : 'kleinste', falsch = alle.find((x) => Math.floor(x / 1000) !== Math.floor(wert / 1000))!
    return {
      schluessel: `${[...l].sort().join('')}${ziel}`, frage: `Lege mit den Karten ${undListe([...l].sort())} die ${wort} Zahl.`, spiel: { art: 'dKarten', ziffern: [...l].sort(), ziel },
      weg: `Die ${wort} Karte kommt zu den Einern, die nächste zu den Zehnteln. Das gibt ${dez(wert)}.`,
      hinweise: [H_KARTE1, 'Der Platz ganz links zählt am meisten. Danach kommen die Zehntel.', `Lege die ${wort} Karte zu den Einern.`],
      schritte: () => [stelleFuerStelle(alle[1], falsch)],
    }
  }
  const n = g === 2 ? 3 : 4, T = von(z, 2, 9), l = mische(z, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== T && (g === 2 || x !== T - 1))).slice(0, n - (g === 2 ? 1 : 2)), ziffern = [T, ...(g === 2 ? [] : [T - 1]), ...l].sort(), ziel = T * 1000
  const s: DezimalSpiel = { art: 'dKarten', ziffern, ziel }, [beste, zweite] = kartenZahlen(s), ab = (x: number) => Math.abs(x - ziel), drunter = ziffern.includes(T - 1)
  if (ab(beste) === ab(zweite) || beste % 10 !== 0 && g === 2) return null
  /* Zwei gute Kandidaten: möglichst einer darüber und einer darunter */
  const alle = kartenZahlen(s), andere = alle.find((x) => x > ziel !== beste > ziel && Math.abs(x - ziel) < 1000) ?? zweite
  return {
    schluessel: `${ziffern.join('')}|${T}`, frage: `Lege mit den Karten ${undListe(ziffern)} die Zahl, die am nächsten bei ${T} liegt.`, spiel: s,
    weg: `${dez(beste)} ist nur ${dez(ab(beste))} von ${T} entfernt. ${dez(andere)} ist ${dez(ab(andere))} entfernt.`,
    hinweise: [H_KARTE1, 'Die Zahl darf etwas grösser oder etwas kleiner als das Ziel sein.', drunter ? `Lege eine Zahl mit ${T} Einern und eine mit ${T - 1 === 1 ? '1 Einer' : `${T - 1} Einern`}. Welche ist näher?` : `Beginne mit der ${T} bei den Einern.`],
    schritte: () => {
      const paar = [beste, andere].sort((a, b) => a - b) as [number, number]
      return [wk(beste > ziel === andere > ziel ? 'Welche ist näher?' : 'Darüber oder darunter?', `${dez(paar[0])} und ${dez(paar[1])} kannst du mit den Karten legen. Welche Zahl liegt näher bei ${T}?`, paar.map(dez), dez(beste),
        `Wie weit ist es von jeder Zahl bis ${T}?`, `Von ${dez(beste)} bis ${T} ist es ${dez(ab(beste))}, von ${dez(andere)} bis ${T} ist es ${dez(ab(andere))}.`, { art: 'naehe', ziel, zahlen: paar })]
    },
  }
})

/* ═══════ 3. Es hat immer noch Platz ═══════ */
const H_ZW1 = 'Was siehst du, wenn du in den Zahlenstrahl hineinzoomst?', H_ZW2 = 'Du kannst am Schluss eine 0 anhängen. Die Zahl bleibt gleich gross.'
const hineinzoomen = (a: number, b: number): ErkKarte => zk(
  'Hineinzoomen', `Die Lupe zeigt das Stück zwischen ${dez(a)} und ${dez(b)}. Es hat 10 neue Teile. Welche Zahl steht beim ersten neuen Strich?`, 'Zahl:', a + (b - a) / 10,
  `Von ${dez(a)} bis ${dez(b)} ist es ${dez(b - a)}. Ein Teil davon ist 10-mal kleiner.`, `Ein Teil ist ${dez((b - a) / 10)}. Beim ersten Strich steht ${dez(a + (b - a) / 10)}.`,
  { art: 'lupe', skala: { art: 'band', von: a, gross: b - a, teile: 10, wert: a }, zeig: 'strich', ohne: true })
const zwischen: DErzeuger = (g) => sammle(12700 + g, (z) => {
  if (g === 1) {
    const a = von(z, 1, 98) * 100, b = a + 100
    return {
      schluessel: String(a), frage: `Nenne eine Zahl zwischen ${dez(a)} und ${dez(b)}.`, spiel: { art: 'dZwischen', a, b },
      weg: `Schreibe ${dezMit(a, 2)} und ${dezMit(b, 2)}. Dazwischen liegt zum Beispiel ${dez(a + 50)}.`,
      hinweise: [H_ZW1, H_ZW2, `Schreibe ${dezMit(a, 2)} und ${dezMit(b, 2)}.`], schritte: () => [hineinzoomen(a, b)],
    }
  }
  if (g === 2) {
    const d = waehle(z, [10, 30, 50, 50, 70, 90]), a = von(z, 1, 95) * (d === 50 ? waehle(z, [100, 50]) : 10), b = a + d, m = (a + b) / 2
    return {
      schluessel: `${a}|${b}`, frage: `Welche Zahl liegt genau in der Mitte zwischen ${dez(a)} und ${dez(b)}?`,
      spiel: { art: 'dZahl', wert: m, einheit: '', tipp: 'Die Mitte ist von beiden Zahlen gleich weit weg.', fehler: fehler(m, [
        [a, 'Das ist die Grenze selbst. Gesucht ist die Mitte.'], [b, 'Das ist die Grenze selbst. Gesucht ist die Mitte.'],
        [d, `${dez(d)} ist der Abstand. Gehe von ${dez(a)} aus die Hälfte davon weiter.`], [d / 2, `${dez(d / 2)} ist der halbe Abstand. Gehe von ${dez(a)} aus so weit.`],
        [m - 5, `${dez(m - 5)} ist von ${dez(b)} weiter weg als von ${dez(a)}.`], [m + 5, `${dez(m + 5)} ist von ${dez(a)} weiter weg als von ${dez(b)}.`],
      ]) },
      weg: `Von ${dez(a)} bis ${dez(b)} ist es ${dez(d)}. Die Hälfte davon ist ${dez(d / 2)}. ${dez(a)} + ${dez(d / 2)} = ${dez(m)}.`,
      hinweise: [H_ZW1, H_ZW2, `Schreibe ${dezMit(a, 3)} und ${dezMit(b, 3)}.`], schritte: () => [hineinzoomen(Math.floor(m / 10) * 10, Math.floor(m / 10) * 10 + 10)],
    }
  }
  const d = waehle(z, [10, 10, 20, 30, 0, 0]), b = von(z, 11, 989) * 10, a = b - (d || von(z, 3, 8)), n = Array.from({ length: b - a - 1 }, (_, i) => a + 1 + i).filter((x) => x % 10).length
  const von3 = Math.floor(a / 10) * 10
  return {
    schluessel: `${a}|${b}`, sorte: d ? 'ganz' : 'teil', frage: `Wie viele Zahlen mit genau drei Ziffern nach dem Punkt liegen zwischen ${dez(a)} und ${dez(b)}? Die letzte Ziffer darf nicht 0 sein.`,
    spiel: { art: 'dZahl', wert: 1000 * n, einheit: '', tipp: 'Schreibe die Zahlen der Reihe nach auf und zähle sie.', fehler: fehler(1000 * n, [
      [1000 * (b - a), d ? 'Zahlen mit einer 0 am Schluss zählen nicht.' : 'Die Grenzen selbst zählen nicht.'], [1000 * (b - a - 1), 'Zahlen mit einer 0 am Schluss zählen nicht.'], [1000 * (b - a + 1), 'Die Grenzen selbst zählen nicht.'],
    ]) },
    weg: `Die erste Zahl ist ${dez(a + 1)}, die letzte ist ${dez(b - 1)}. ${d > 10 ? `Pro Hundertstel sind es 9 Zahlen, zusammen ${n}.` : `Das sind ${n} Zahlen.`}`,
    hinweise: [H_ZW1, H_ZW2, `Schreibe ${dezMit(a, 3)} und ${dezMit(b, 3)}. Welche Zahl kommt direkt nach ${dezMit(a, 3)}?`], schritte: () => [hineinzoomen(von3, von3 + 10)],
  }
})

/* ═══════ 4. Zähler läuft ═══════ */
/** Beim Zählen wird eine Stelle voll (vorwärts) oder leer (rückwärts): die grösste, bei der das passiert */
function uebergang(l: number[]): { i: number; mitte: number } | null {
  for (const i of [0, 1, 2]) for (let k = 1; k < l.length; k++) {
    const w = STELLENWERT[i], [a, b] = [l[k - 1], l[k]], m = Math.max(Math.floor(a / w), Math.floor(b / w)) * w
    if (Math.floor(a / w) !== Math.floor(b / w)) return { i, mitte: m }
  }
  return null
}
function zehnVoll(l: number[]): ErkKarte {
  const { i, mitte } = uebergang(l)!, vor = l[1] > l[0], k = STELLENWERT[i + 1], a = vor ? mitte - k : mitte, b = vor ? mitte : mitte - k, ziffer = Math.floor(b / STELLENWERT[i]) % (i ? 10 : 100)
  return zk(vor ? 'Zehn sind voll' : 'Eines in zehn wechseln', `Der Zähler steht auf ${dezMit(a, i + 1)}. Er rollt um ${dez(k)} ${vor ? 'weiter' : 'zurück'}. Welche Ziffer steht danach bei den ${DEN[i]}?`, `${STELLEN[i]}:`, 1000 * ziffer,
    vor ? `Die Rolle der ${STELLEN[i + 1]} ist voll und beginnt von vorne. Was passiert dann links davon?` : `Bei den ${DEN[i + 1]} ist nichts mehr da, das weggehen kann. Was passiert dann links davon?`,
    vor ? `10 ${STELLEN[i + 1]} sind 1 ${STELLEN[i]}. Darum kommt bei den ${DEN[i]} eins dazu.` : `1 ${STELLEN[i]} wird in 10 ${STELLEN[i + 1]} gewechselt. Eines geht weg, 9 bleiben.`,
    { art: 'zaehler', von: a, nach: b, stellen: i + 1 })
}
const zaehler: DErzeuger = (g) => sammle(12800 + g, (z) => {
  const schritt = g === 1 ? waehle(z, [100, 100, 200, 500, 10, 10, 20]) : g === 2 ? waehle(z, [20, 20, 30, 40, 50, 200, 300, 250]) : waehle(z, [5, 5, 2, 25, 50, 20]) * (von(z, 0, 3) ? -1 : 1)
  const start = von(z, 1, 9900 / Math.abs(schritt)) * Math.abs(schritt), l = Array.from({ length: g === 1 ? 4 : 5 }, (_, i) => start + i * schritt), da = l.slice(0, 3), fehlt = l.slice(3), letzte = da[2], x = fehlt[0]
  if (l.some((n) => n <= 0 || n >= 10000)) return null
  /* Die Stelle wird genau bei der ersten fehlenden Zahl (leicht) oder bei einer der fehlenden voll */
  const u = uebergang([letzte, ...fehlt]), w = STELLENWERT.find((n) => n <= Math.abs(schritt))!
  if (!u || STELLENWERT[u.i] <= w || (g === 1 && u.mitte !== x) || (g === 1 && schritt === 10 && x % 1000 && von(z, 0, 1))) return null
  /* Wer die Ziffern nach dem Punkt wie eine ganze Zahl liest, zählt 0.9, 0.10 oder 2.98, 2.100 */
  const E = Math.floor(letzte / 1000), n = Math.max(...da.map(nachPunkt)), einheit = STELLENWERT[n], roh = (letzte % 1000) / einheit + schritt / einheit, naivText = `${E}.${roh}`, naiv = liesT(naivText)
  const f = fehler(x, [
    ...(schritt > 0 && roh >= 10 ** n && Number.isInteger(roh) ? [[naiv, `${naivText} ist gleich viel wie ${dez(naiv)}. Das ist kleiner als ${dez(letzte)}.`]] : []) as [number, string][],
    [letzte - schritt, schritt > 0 ? 'Der Zähler läuft vorwärts. Die Zahlen werden grösser.' : 'Der Zähler läuft rückwärts. Die Zahlen werden kleiner.'],
    [letzte, 'Das ist die letzte Zahl, die schon dasteht.'],
    ...(Math.abs(schritt) !== einheit ? [[letzte + Math.sign(schritt) * einheit, Math.abs(schritt) > einheit ? `Der Zähler springt um mehr als ${dez(einheit)}.` : `Der Zähler springt um weniger als ${dez(einheit)}.`]] : []) as [number, string][],
  ])
  const richtung = schritt > 0 ? '' : ' zurück'
  return {
    schluessel: l.join(), sorte: schritt > 0 ? 'vor' : 'zurueck', frage: `Der Zähler springt immer gleich weit. ${g === 1 ? 'Welche Zahl kommt als Nächstes?' : 'Welche zwei Zahlen kommen als Nächstes?'}`,
    spiel: { art: 'dFolge', da, fehlt, fehler: f, tipp: 'Wie weit springt der Zähler von der ersten zur zweiten Zahl?', ...(g === 1 ? { rollt: true as const } : {}) },
    weg: `Der Zähler springt immer um ${dez(Math.abs(schritt))}${richtung}. ${fehlt.map((y, i) => `${dez(l[2 + i])} ${schritt > 0 ? '+' : '−'} ${dez(Math.abs(schritt))} = ${dez(y)}`).join(', ')}.`,
    hinweise: ['Wird die Zahl grösser oder kleiner, und um wie viel?', g === 3 ? '10 Hundertstel sind 1 Zehntel. 10 Tausendstel sind 1 Hundertstel.' : '10 Zehntel sind 1 Ganzes. 10 Hundertstel sind 1 Zehntel.', `Der Zähler springt immer um ${dez(Math.abs(schritt))}${richtung}.`],
    schritte: () => [zehnVoll([letzte, ...fehlt])],
  }
})

export const DEZIMAL2: Record<string, DErzeuger> = { 'dezimal2-podest': podest, 'dezimal2-karten': karten, 'dezimal2-zwischen': zwischen, 'dezimal2-zaehler': zaehler }
