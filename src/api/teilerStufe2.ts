/* «Teilbarkeit und Primzahlen», Level 2: Auf die letzten Ziffern schauen (docs/STUFENPLAN-TEILBARKEIT.md). */
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { fehler, mische, sammle, waehle, wk, zk, type TErzeuger } from './teilerBau'
import { besteZahl, ausKarten, kisteVon, KISTEN } from './teilerSpiel'
import { tausender } from './zahlAnzeige'

export const T = tausender
export const liste = (l: (number | string)[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}`)
export const sortiert = (l: number[]) => [...l].sort((a, b) => a - b)
export const REGEL: Record<number, string> = {
  2: 'Durch 2: Die letzte Ziffer ist gerade.', 5: 'Durch 5: Die letzte Ziffer ist 0 oder 5.', 10: 'Durch 10: Die letzte Ziffer ist 0.',
  4: 'Durch 4: Die letzten zwei Ziffern bilden eine Zahl, die durch 4 teilbar ist.', 25: 'Durch 25: Am Schluss stehen 00, 25, 50 oder 75.', 50: 'Durch 50: Am Schluss stehen 00 oder 50.',
  3: 'Durch 3: Die Quersumme ist durch 3 teilbar.', 9: 'Durch 9: Die Quersumme ist durch 9 teilbar.',
  6: 'Durch 6: Die letzte Ziffer ist gerade, und die Quersumme ist durch 3 teilbar.', 8: 'Durch 8: Du kannst die Zahl dreimal halbieren, und es geht jedes Mal auf.',
}
/* ---------- Gemeinsame Schritte der Erklärungen ---------- */
/** Ein Zehner geht immer auf, darum zählt nur die letzte Ziffer */
const zehner = (d: 2 | 5): ErkKarte => zk(
  'Ein Zehner geht auf', `Du legst 10 Plättchen in ${d}er-Reihen. Wie viele Reihen gibt es?`, 'Reihen:', 10 / d, `Zähle in ${d}er-Schritten bis 10.`,
  `Kein Plättchen bleibt übrig. Jeder Zehner geht auf, darum zählt nur die letzte Ziffer.`, { art: 'platten', n: 10, reihen: 10 / d })
/** 100 = 4 ⋅ 25, darum zählen nur die letzten zwei Ziffern */
const hunderter: ErkKarte = zk(
  'Ein Hunderter geht auf', 'Du legst 100 Plättchen in 4 gleich lange Reihen. Wie viele liegen in einer Reihe?', 'In einer Reihe:', 25, 'Halbiere 100 und halbiere noch einmal.',
  '4 ⋅ 25 = 100. Jeder Hunderter ist durch 4, durch 25 und auch durch 50 teilbar.', { art: 'platten', n: 100, reihen: 4 })
const trennen = (n: number, stellen: 1 | 2, z: (x: number) => string, danach: string): ErkKarte => {
  const p = 10 ** stellen, r = n % p
  return zk(stellen === 1 ? 'Zehner und Einer trennen' : 'Abschneiden', `${z(n)} = ${z(n - r)} + □. Was fehlt?`, 'Fehlendes Stück:', r, stellen === 1 ? 'Es ist die letzte Ziffer.' : 'Schau auf die letzten zwei Ziffern.', `${z(n)} = ${z(n - r)} + ${r}. ${danach}`, { art: 'ziffern', zahl: n, hinten: stellen, weg: true })
}
/** Liegt das hintere Stück in der Reihe? */
export function inReihe(x: number, d: number): ErkKarte {
  const gut = x % d === 0, a = gut ? x - d : Math.floor(x / d) * d
  return wk('Das Stück prüfen', `Ist ${x} durch ${d} teilbar?`, ['ja', 'nein'], gut ? 'ja' : 'nein', `Zähle von ${a} aus ${d} weiter. Triffst du ${x}?`, gut ? `${x} ÷ ${d} = ${x / d}. Es geht auf.` : `${x} liegt zwischen ${a} und ${a + d}. Es geht nicht auf.`, { art: 'zwischen', a, b: a + d, x })
}

/* ═══════ 1. Sortiermaschine ═══════ */
const TEILER = [2, 5, 10, 100, 1000]
const nullen = (n: number) => /0*$/.exec(String(n))![0].length
const sortieren: TErzeuger = (s) => sammle(9500 + s, (z, i) => {
  if (s === 1) {
    const g = () => 10 * von(z, 1, 19), l = [g() + waehle(z, [2, 4, 6, 8]), g() + waehle(z, [2, 4, 6, 8]), g() + 5, g() + 5, g() + 10, g() + 10]
    if (new Set(l).size < 6) return null
    const zahlen = mische(z, l), n = zahlen.find((x) => x % 10 !== 0)!, teile = KISTEN.map((k, j) => `${k}: ${liste(sortiert(l.filter((x) => kisteVon(x) === j)))}`)
    return {
      schluessel: sortiert(l).join(), frage: 'Lege jede Zahl in die richtige Kiste. Ist sie durch 2, durch 5 oder durch beide teilbar?', spiel: { art: 'tKisten', zahlen },
      weg: `Die letzte Ziffer verrät es. ${teile.map((t) => `${t[0].toUpperCase()}${t.slice(1)}.`).join(' ')}`,
      hinweise: ['Welche Ziffer ist hier wichtig?', `${REGEL[2]} ${REGEL[5]}`, `Beginne mit ${zahlen[0]}. Die letzte Ziffer ist ${zahlen[0] % 10}.`],
      schritte: () => [trennen(n, 1, T, 'Vorne stehen nur ganze Zehner.'), zehner(2), zehner(5)],
    }
  }
  if (s === 2) {
    const art = i % 5, n = art === 0 ? 1000 * von(z, 2, 9) : art === 1 ? 100 * von(z, 11, 99) : art === 2 ? 10 * von(z, 101, 999) : art === 3 ? 10 * von(z, 101, 999) + 5 : 2 * von(z, 501, 4999)
    if (nullen(n) !== [3, 2, 1, 0, 0][art]) return null
    const e = n % 10, da = TEILER.filter((d) => n % d === 0)
    const tipp = (d: number) => (d === 2 ? `Die letzte Ziffer ist ${e}. Ist sie gerade?` : d === 5 ? `Endet eine Zahl der 5er-Reihe auf ${e}?` : d === 10 ? 'Wie enden alle Zahlen der 10er-Reihe?' : `${T(d)} hat ${d === 100 ? 'zwei' : 'drei'} Nullen. Zähle die Nullen am Schluss von ${T(n)}.`)
    return {
      schluessel: `${n}`, frage: `Durch welche Zahlen ist ${T(n)} teilbar? Tippe alle an.`,
      spiel: { art: 'tWaehlen', mehr: 'Deine Zahlen stimmen. Es gibt aber noch mehr.', karten: TEILER.map((d) => ({ text: T(d), gut: n % d === 0, tipp: tipp(d) })) },
      weg: `${T(n)} endet auf ${nullen(n) > 1 ? '0'.repeat(nullen(n)) : e}. Die Zahl ist durch ${liste(da.map(T))} teilbar.`,
      hinweise: ['Wie viele Nullen stehen am Schluss?', "Durch 2 und 5: Schau auf die letzte Ziffer. Durch 10, 100 und 1'000: Zähle die Nullen am Schluss.", 'Prüfe zuerst die 2: Ist die letzte Ziffer gerade?'],
      schritte: () => [
        zehner(e === 5 ? 5 : 2),
        zk('Nullen zählen', `Wie viele Nullen stehen am Schluss von ${T(n)}?`, 'Nullen:', nullen(n), 'Beginne ganz rechts. Zähle, bis eine andere Ziffer kommt.', "10 hat eine Null, 100 hat zwei und 1'000 hat drei. So viele Nullen braucht die Zahl mindestens.", { art: 'ziffern', zahl: n, hinten: nullen(n) }),
      ],
    }
  }
  const d = waehle(z, [2, 5, 5, 5, 10, 100, 100]), n = von(z, 1100, 9899), r = n % d, e = n % 10, anker = n - r - d
  if (!r || (d === 100 && r < 11)) return null
  const zwei = d === 100
  return {
    schluessel: `${n}|${d}`, frage: `Du teilst ${T(n)} durch ${d}. Welcher Rest bleibt? Du musst nicht die ganze Division rechnen.`,
    spiel: { art: 'tZahlen', tipp: `Suche die nächste kleinere Zahl, die durch ${d} teilbar ist.`, felder: [{ name: 'Rest', wert: r, einheit: '', fehler: fehler(r, [
      [Math.floor(n / d), 'Das ist das Ergebnis der Division. Gesucht ist der Rest.'], ...(zwei ? [[e, 'Eine Ziffer genügt hier nicht. 100 hat zwei Nullen.'] as [number, string]] : []),
      [d - r, 'Du hast nach oben gezählt. Der Rest zählt von der kleineren Zahl aus.'], ...Array.from({ length: 10 }, (_, k): [number, string] => [d + k, `Der Rest ist immer kleiner als ${d}.`]),
    ]) }] },
    weg: `${T(n - r)} ist durch ${d} teilbar. ${T(n)} − ${T(n - r)} = ${r}. Der Rest ist ${r}.`,
    hinweise: [zwei ? 'Wie viele Ziffern am Schluss sind hier wichtig?' : 'Welche Ziffer ist hier wichtig?', `Suche die nächste kleinere Zahl, die durch ${d} teilbar ist.`, `${T(anker)} ist durch ${d} teilbar. Von dort sind es noch ${n - anker}.`],
    schritte: () => [
      ...(d === 2 || d === 5 ? [zehner(d)] : [trennen(n, zwei ? 2 : 1, T, `Vorne stehen nur ganze ${zwei ? 'Hunderter' : 'Zehner'}.`)]),
      wk('Geht das auf?', `Ist ${T(n - r)} durch ${d} teilbar?`, ['ja', 'nein'], 'ja', d < 10 ? REGEL[d] : `Wie viele Nullen hat ${d}? Vergleiche mit ${T(n - r)}.`, `${T(n - r)} geht auf. Der Rest ist, was danach noch kommt.`, { art: 'ziffern', zahl: n - r, hinten: zwei ? 2 : 1 }),
    ],
  }
})

/* ═══════ 2. Verschmierte Ziffer ═══════ */
const ZIFFERN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
const BEDINGUNG: { text: (n: number) => string; ab: 2 | 5; falsch: (n: number, grenze: number) => string | null; regel: string }[] = [
  { text: () => 'ist durch 2 teilbar, aber nicht durch 10', ab: 2, falsch: (n) => (n % 2 ? `${T(n)} ist nicht durch 2 teilbar.` : n % 10 ? null : `${T(n)} ist auch durch 10 teilbar.`), regel: `${REGEL[2]} ${REGEL[10]}` },
  { text: () => 'ist durch 5 teilbar und ungerade', ab: 5, falsch: (n) => (n % 5 ? `${T(n)} ist nicht durch 5 teilbar.` : n % 2 ? null : `${T(n)} ist gerade.`), regel: REGEL[5] },
  { text: (g) => `ist durch 2 teilbar und grösser als ${T(g)}`, ab: 2, falsch: (n, g) => (n % 2 ? `${T(n)} ist nicht durch 2 teilbar.` : n > g ? null : `${T(n)} ist nicht grösser als ${T(g)}.`), regel: REGEL[2] },
  { text: () => 'ist weder durch 2 noch durch 5 teilbar', ab: 2, falsch: (n) => (n % 2 === 0 ? `${T(n)} ist durch 2 teilbar.` : n % 5 ? null : `${T(n)} ist durch 5 teilbar.`), regel: `${REGEL[2]} ${REGEL[5]}` },
]
const TIPPE = 'Tippe alle Ziffern an, die unter dem Fleck stehen können.'
const fleck: TErzeuger = (s) => sammle(9600 + s, (z, i) => {
  if (s < 3) {
    const vorne = von(z, 12, s === 1 ? 99 : 299), d = ([2, 5, 10] as const)[i % 3], b = BEDINGUNG[i % 4], g = 10 * vorne + von(z, 3, 6), zeige = `${T(10 * vorne).slice(0, -1)}□`
    const falsch = (n: number) => (s === 2 ? b.falsch(n, g) : n % d ? `${T(n)} ist nicht durch ${d} teilbar.` : null), gut = ZIFFERN.filter((x) => !falsch(10 * vorne + x)), wahr = s === 2 ? b.ab : d
    const probe = s === 2 && i % 4 === 3 ? 2 : 1, n = 10 * vorne + probe
    return {
      schluessel: `${vorne}|${s === 1 ? d : i % 4}`, frage: `${zeige} ${s === 1 ? `ist durch ${d} teilbar` : b.text(g)}. ${TIPPE}`,
      spiel: { art: 'tWaehlen', fleck: zeige, mehr: 'Deine Ziffern stimmen. Es gibt aber noch mehr.', karten: ZIFFERN.map((x) => ({ text: String(x), gut: gut.includes(x), tipp: falsch(10 * vorne + x) ?? '' })) },
      weg: `${s === 1 ? REGEL[d] : b.regel} Es ${gut.length > 1 ? 'passen' : 'passt'} ${liste(gut)}.`,
      hinweise: ['Setze eine Ziffer ein. Stimmt der Satz dann?', s === 1 ? `Denk an die ${d}er-Reihe. Wie enden diese Zahlen?` : b.regel, `Beginne mit ${probe}: Ist ${T(n)} durch ${wahr} teilbar?`],
      schritte: () => [
        zehner(wahr === 5 ? 5 : 2),
        wk('Eine Ziffer ausprobieren', `Setze ${probe} ein: Ist ${T(n)} durch ${wahr} teilbar?`, ['ja', 'nein'], n % wahr ? 'nein' : 'ja', `Denk an die ${wahr}er-Reihe. Endet dort eine Zahl auf ${probe}?`, n % wahr ? `${REGEL[wahr]} Mit ${probe} geht es nicht.` : `${REGEL[wahr]} Mit ${probe} geht es.`, { art: 'ziffern', zahl: n, hinten: 1 }),
      ],
    }
  }
  const d = waehle(z, [2, 5, 5, 10]), gross = von(z, 0, 2) > 0, k = sortiert(mische(z, ZIFFERN.slice(1)).slice(0, 3)), karten = [0, ...k], sp = { art: 'tZiffern' as const, karten, teiler: d, gross }
  const ohne = gross ? Math.max(...ausKarten(karten)) : Math.min(...ausKarten(karten)), am = karten.filter((x) => x % d === 0)
  if (ohne % d === 0) return null
  const w = besteZahl(sp), wort = gross ? 'grösste' : 'kleinste'
  return {
    schluessel: `${karten}|${d}|${gross}`, frage: `Du hast die Karten ${liste(karten)}. Lege die ${wort} dreistellige Zahl, die durch ${d} teilbar ist.`, spiel: sp,
    weg: `${REGEL[d]} Die ${wort} passende Zahl ist ${w}.`,
    hinweise: ['Welche Stelle entscheidet, ob die Zahl teilbar ist?', REGEL[d], 'Lege zuerst die letzte Ziffer. Welche Karten passen dort?'],
    schritte: () => [
      wk('Welche Stelle entscheidet?', `${ohne} ist die ${wort} Zahl aus den Karten. Ist sie durch ${d} teilbar?`, ['ja', 'nein'], 'nein', REGEL[d], `${ohne} endet auf ${ohne % 10}. Die letzte Ziffer entscheidet.`, { art: 'ziffern', zahl: ohne, hinten: 1 }),
      zk('Zuerst die letzte Ziffer', `Wie viele der Karten ${liste(karten)} dürfen ganz rechts liegen?`, 'Anzahl Karten:', am.length, `Prüfe jede Karte einzeln: ${d === 2 ? 'Ist die Ziffer gerade? Auch 0 ist gerade.' : `Am Schluss muss ${d === 5 ? '0 oder 5' : '0'} stehen.`}`, `${liste(am)} ${am.length > 1 ? 'passen' : 'passt'} ganz rechts. ${am.length > 1 ? 'Vergleiche die Zahlen, die so entstehen.' : `Lege links davon die ${wort} Zahl aus den anderen Karten.`}`, { art: 'ziffern', zahl: ohne, hinten: 1 }),
    ],
  }
})

/* ═══════ 3. Abschneiden ═══════ */
const zwei = (n: number) => String(n % 100).padStart(2, '0')
const schneiden: TErzeuger = (s) => sammle(9700 + s, (z, i) => {
  if (s === 1) {
    const gut = i % 2 === 0, t = gut ? 4 * von(z, 3, 24) : 2 * von(z, 6, 49), n = 100 * von(z, 11, 98) + t
    if ((t % 4 === 0) !== gut || t % 10 === 0) return null
    return {
      schluessel: `${n}`, frage: `Ist ${T(n)} durch 4 teilbar? Schneide zuerst das kleinste Stück ab, das du prüfen musst.`, spiel: { art: 'tSchere', zahl: n },
      weg: `Die Hunderter gehen immer auf. ${t} ist ${gut ? '' : 'nicht '}durch 4 teilbar, also auch ${T(n)}${gut ? '' : ' nicht'}.`,
      hinweise: ['Wie viele Ziffern am Schluss sind wichtig?', '100 ist durch 4 teilbar. Alle Hunderter gehen also auf.', '10 ist nicht durch 4 teilbar. Die Zehner musst du also auch prüfen.'],
      schritte: () => [hunderter, trennen(n, 2, T, 'Die Hunderter gehen immer auf. Prüfe nur das Stück am Schluss.')],
    }
  }
  const art = s === 2 ? 0 : 1 + (i % 2), d = art === 0 ? 4 : art === 1 ? 25 : 50, h = mische(z, [1, 2, 3, 4, 5, 6, 7, 8, 9]), anzahl = von(z, 2, 3)
  const richtige = art === 0 ? Array.from({ length: anzahl }, () => 4 * von(z, 3, 24)) : art === 1 ? [25, 75, 25].slice(0, anzahl) : [50, 0, 50].slice(0, anzahl)
  const falsche = (art === 0 ? [14, 18, 22, 26, 34, 38, 42, 46, 54, 58, 62, 66, 74, 78, 82, 86, 94, 98] : art === 1 ? [50, 0, waehle(z, [45, 15, 35]), waehle(z, [20, 40, 70])] : [25, 75, waehle(z, [30, 20, 40]), waehle(z, [5, 15, 45])])
  const l = mische(z, [...richtige, ...(art === 0 ? mische(z, falsche) : falsche).slice(0, 6 - anzahl)].map((t, j) => 100 * h[j] + t))
  const stimmt = (n: number) => n % d === 0 && (art !== 1 || n % 50 !== 0), gut = sortiert(l.filter(stimmt)), falsch = l.filter((n) => !stimmt(n)), start = falsch.find((n) => n % 100 >= d) ?? falsch.find((n) => n % 100 >= 12)!
  const tipp = (n: number) => (art === 0 ? `${n} ist gerade. Aber ist ${n % 100} durch 4 teilbar?` : art === 1 && n % 50 === 0 ? `${n} ist auch durch 50 teilbar.` : art === 2 && n % 25 === 0 ? `${n} ist durch 25 teilbar, aber nicht durch 50.` : `${n} ist durch 5 teilbar. Aber endet ${n} auf ${art === 1 ? '25 oder 75' : '00 oder 50'}?`)
  return {
    schluessel: `${art}|${sortiert(l)}`, frage: art === 1 ? 'Welche Zahlen sind durch 25, aber nicht durch 50 teilbar? Tippe alle an.' : `Welche Zahlen sind durch ${d} teilbar? Tippe alle an.`,
    spiel: { art: 'tWaehlen', mehr: 'Deine Zahlen stimmen. Es gibt aber noch mehr.', karten: l.map((n) => ({ text: String(n), gut: stimmt(n), tipp: stimmt(n) ? '' : tipp(n) })) },
    weg: `${REGEL[d]} ${art === 1 ? `${REGEL[50]} ` : ''}Es passen ${liste(gut)}.`,
    hinweise: ['Wie viele Ziffern am Schluss sind wichtig?', REGEL[d], `Beginne bei ${start}. Die letzten zwei Ziffern sind ${zwei(start)}.`],
    schritte: () => [
      hunderter,
      ...(start % 100 ? [trennen(start, 2, T, 'Die Hunderter gehen immer auf. Prüfe nur das Stück am Schluss.')] : []),
      ...(start % 100 >= d ? [inReihe(start % 100, d)] : []),
    ],
  }
})

/* ═══════ 4. Schaltjahr. Jahreszahlen haben kein Apostroph ═══════ */
const J = (n: number) => String(n)
const REGEL_JAHR = 'Von 2001 bis 2099 ist jedes Jahr, das durch 4 teilbar ist, ein Schaltjahr.'
const istSchaltjahr = (y: number) => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)
const jahrTipp = (y: number) => (y % 2 ? `${y} ist ungerade. Gibt es ungerade Zahlen in der 4er-Reihe?` : `${y} ist gerade. Aber ist ${y % 100} durch 4 teilbar?`)
const schaltjahr: TErzeuger = (s) => sammle(9800 + s, (z, i) => {
  const mehr = 'Deine Jahre stimmen. Es gibt aber noch mehr.'
  if (s === 2) {
    const y = von(z, 2014, 2090), nach = i % 3 < 2, r = y % 4
    if (!r) return null
    const w = nach ? y + 4 - r : y - r, zurueck = nach ? w - 4 : w + 4
    return {
      schluessel: `${y}|${nach}`, frage: `${REGEL_JAHR} Welches ist das ${nach ? 'erste Schaltjahr nach' : 'letzte Schaltjahr vor'} ${y}?`,
      spiel: { art: 'tZahlen', tipp: 'Prüfe die letzten zwei Ziffern deiner Zahl: Sind sie durch 4 teilbar?', felder: [{ name: 'Jahr', wert: w, einheit: '', fehler: fehler(w, [
        [nach ? y + 4 : y - 4, `Du hast 4 ${nach ? 'dazugezählt' : 'weggezählt'}. Ist ${y} ein Schaltjahr?`], [zurueck, `${zurueck} ist ein Schaltjahr, aber es liegt ${nach ? 'vor' : 'nach'} ${y}.`],
        [nach ? w + 4 : w - 4, `${nach ? w + 4 : w - 4} ist ein Schaltjahr. Es gibt aber ein ${nach ? 'früheres' : 'späteres'}.`], ...[1, 2, 3].map((k): [number, string] => { const x = nach ? y + k : y - k; return [x, jahrTipp(x)] }),
      ]) }] },
      weg: `${w % 100} ÷ 4 = ${(w % 100) / 4}. Also ist ${w} ein Schaltjahr. Das Schaltjahr ${nach ? 'davor' : 'danach'} ist ${zurueck}.`,
      hinweise: ['Welches Stück der Jahreszahl musst du prüfen?', REGEL[4], `${y % 100} ist nicht durch 4 teilbar. Prüfe Jahr für Jahr ${nach ? 'weiter' : 'zurück'}.`],
      schritte: () => [hunderter, trennen(y, 2, J, 'Vorne stehen ganze Hunderter, sie gehen auf. Prüfe nur das Stück am Schluss.'), inReihe(y % 100, 4)],
    }
  }
  if (s === 1) {
    const anzahl = von(z, 2, 3), l = [...Array.from({ length: anzahl }, () => 4 * von(z, 503, 524)), ...Array.from({ length: 4 - anzahl }, () => 4 * von(z, 503, 524) + 2), 2 * von(z, 1006, 1048) + 1].sort((a, b) => a - b)
    if (new Set(l).size < 5) return null
    const gut = l.filter(istSchaltjahr), start = l.find((y) => y % 4 !== 0)!
    return {
      schluessel: l.join(), frage: `${REGEL_JAHR} Tippe alle Schaltjahre an.`, spiel: { art: 'tWaehlen', mehr, karten: l.map((y) => ({ text: J(y), gut: istSchaltjahr(y), tipp: istSchaltjahr(y) ? '' : jahrTipp(y) })) },
      weg: `${REGEL[4]} Schaltjahre sind ${liste(gut)}.`,
      hinweise: ['Welches Stück der Jahreszahl musst du prüfen?', REGEL[4], `Beginne bei ${start}. Prüfe nur die ${start % 100}.`],
      schritte: () => [hunderter, trennen(start, 2, J, 'Vorne stehen ganze Hunderter, sie gehen auf. Prüfe nur das Stück am Schluss.'), inReihe(start % 100, 4)],
    }
  }
  const ja = mische(z, [1600, 2000, 2400, 2800]).slice(0, von(z, 1, 2)), nein = mische(z, [1700, 1800, 1900, 2100, 2200, 2300, 2500]).slice(0, 4 - ja.length)
  const l = [...ja, ...nein, 4 * von(z, 476, 499), 4 * von(z, 501, 523) + 2].sort((a, b) => a - b), gut = l.filter(istSchaltjahr), n = nein[0], unten = Math.floor(n / 400)
  if (new Set(l).size < 6 || l.some((y) => y % 100 !== 0 && y % 100 < 12)) return null
  const normal = l.find((y) => y % 4 !== 0)!
  return {
    schluessel: l.join(), frage: 'Schaltjahre sind durch 4 teilbar. Endet ein Jahr auf 00, muss es sogar durch 400 teilbar sein. Tippe alle Schaltjahre an.',
    spiel: { art: 'tWaehlen', mehr, karten: l.map((y) => ({ text: J(y), gut: istSchaltjahr(y), tipp: istSchaltjahr(y) ? '' : y % 100 ? jahrTipp(y) : `${y} endet auf 00. Ist ${y} durch 400 teilbar?` })) },
    weg: `Durch 400 teilbar: ${liste(sortiert(ja))}. Durch 4 teilbar und nicht auf 00: ${liste(gut.filter((y) => y % 100))}.`,
    hinweise: ['Welche Jahre enden auf zwei Nullen?', `Jahre auf 00 prüfst du mit 400. Bei den anderen prüfst du die letzten zwei Ziffern mit 4.`, 'Zähle in 400er-Schritten: 400, 800, 1200 und so weiter.'],
    schritte: () => [
      zk('Jahre auf 00', `${n} endet auf 00. Suche ein Vielfaches von 400 in der Nähe. Wie viel gibt ${unten} ⋅ 400?`, 'Ergebnis:', unten * 400, `Rechne ${unten} ⋅ 4 und hänge zwei Nullen an.`, `Nach ${unten * 400} kommt erst ${(unten + 1) * 400}. ${n} liegt dazwischen, also ist es kein Schaltjahr.`, { art: 'sprung', k: 400, gross: unten, ziel: n }),
      trennen(normal, 2, J, 'Die Hunderter sind durch 4 teilbar. Prüfe nur das Stück am Schluss.'), inReihe(normal % 100, 4),
    ],
  }
})

export const TEILER2: Record<string, TErzeuger> = { 'teiler2-sortieren': sortieren, 'teiler2-fleck': fleck, 'teiler2-schneiden': schneiden, 'teiler2-schaltjahr': schaltjahr }
