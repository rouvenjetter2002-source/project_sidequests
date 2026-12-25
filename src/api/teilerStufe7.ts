/* «Teilbarkeit und Primzahlen», Level 7: Knobeln und begründen (docs/STUFENPLAN-TEILBARKEIT.md). */
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { fehler, mische, sammle, waehle, wk, zk, type TBild, type TErzeuger, type Zufall } from './teilerBau'
import { GRUENDE, istPrim, passtRegel, primfaktoren, regelRechnung, regelStimmt, summenPaare, teilerVon, type TFehler, type TRegel } from './teilerSpiel'
import { liste, sortiert } from './teilerStufe2'

const bis = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i)
const zahlenIn = (t: string) => (t.replace(/'/g, '').match(/\d+/g) ?? [] as string[]).map(Number)
/** Kein Tipp und kein Hinweis darf die gesuchte Zahl nennen */
const verraet = (wert: number, l: TFehler[], hinweise: string[]) => [...l.map((f) => f.text), ...hinweise].some((t) => zahlenIn(t).includes(wert))
/** 9 = 3 ⋅ 3 */
const alsProdukt = (n: number) => { const p = primfaktoren(n)[0]; return `${n} = ${p} ⋅ ${n / p}` }

/* ═══════ 1. Die verrückten Schränke ═══════ */
const REGEL = 'Kind 1 dreht jede Tür, Kind 2 jede zweite, Kind 3 jede dritte und so weiter. Aus zu wird offen, aus offen wird zu.'
const kinder = (k: number) => (k === 2 ? 'Die Kinder 1 und 2' : `Die Kinder 1 bis ${k}`)
/** Kinder 1 bis k gehen an einer Tür vorbei */
function werDreht(nr: number, k: number): ErkKarte {
  const l = teilerVon(nr).filter((t) => t <= k)
  return zk('Wer dreht hier?', `${kinder(k)} gehen an Schrank ${nr} vorbei. Wie viele davon drehen an der Tür?`, 'Kinder:', l.length, 'Ein Kind dreht nur, wenn die Schranknummer in seiner Reihe vorkommt. Prüfe ein Kind nach dem anderen.', l.length > 1 ? `Es drehen die Kinder ${liste(l)}. Ihre Nummern sind Teiler von ${nr}.` : `Nur Kind 1 dreht. Die anderen Nummern sind keine Teiler von ${nr}.`, { art: 'tuer', nr, k })
}
const offenZu = (n: number, titel: string, frage: string): ErkKarte => wk(titel, frage, ['offen', 'zu'], n % 2 ? 'offen' : 'zu', 'Nach einmal Drehen ist die Tür offen, nach zweimal ist sie wieder zu.', `Bei ${n % 2 ? 'einer ungeraden' : 'einer geraden'} Anzahl ist die Tür am Schluss ${n % 2 ? 'offen' : 'zu'}.`, { art: 'drehen', mal: n })
const schraenke: TErzeuger = (s) => sammle(12100 + s, (z) => {
  if (s === 1) {
    const n = von(z, 8, 12), k = von(z, 2, n), t = waehle(z, bis(2, n).filter((x) => teilerVon(x).filter((y) => y <= k).length > 1)), d = teilerVon(t).filter((y) => y <= k).length
    const offen = bis(1, n).filter((x) => teilerVon(x).filter((y) => y <= k).length % 2)
    return {
      schluessel: `${n}|${k}`, frage: `Es gibt ${n} Schränke, alle sind zu. ${REGEL} ${kinder(k)} waren da. Welche Schränke sind jetzt offen?`,
      spiel: { art: 'tSchraenke', n, k }, weg: `Offen sind die Schränke ${liste(offen)}. An diesen Türen hat eine ungerade Anzahl Kinder gedreht.`,
      hinweise: ['Welche Kinder drehen an welcher Tür?', 'Eine Tür ist offen, wenn eine ungerade Anzahl Kinder daran gedreht hat.', 'Kind 1 öffnet alle Türen. Kind 2 schliesst die Türen 2, 4, 6 und so weiter.'],
      schritte: () => [werDreht(t, k), offenZu(d, 'Offen oder zu?', `An Schrank ${t} drehen ${d} Kinder. Zuerst ist er zu. Wie ist er danach?`)],
    }
  }
  if (s === 2) {
    const n = von(z, 0, 3) ? von(z, 8, 100) : von(z, 3, 10) ** 2, l = teilerVon(n), m = Math.floor((l.length - 1) / 2), quadrat = l.length % 2 === 1
    if (l.length < 3 || l.length > 10) return null
    const [p, q] = quadrat ? [l[m - 1], l[m + 1]] : [l[m], l[m + 1]]
    return {
      schluessel: String(n), frage: `Es gibt 100 Schränke, alle sind zu. ${REGEL} 100 Kinder gehen vorbei. Wie viele Kinder drehen an Schrank ${n}? Ist er am Schluss offen oder zu?`,
      spiel: { art: 'tTuer', n }, weg: `Es drehen die Kinder ${liste(l)}. Das sind ${l.length} Kinder, also ist die Tür am Schluss ${quadrat ? 'offen' : 'zu'}.`,
      hinweise: ['Welche Kinder kommen bei diesem Schrank an die Reihe?', 'Ein Kind dreht, wenn seine Nummer ein Teiler der Schranknummer ist.', `Beginne mit den Kindern 1 und ${n}.`],
      schritte: () => [
        werDreht(n, 6),
        zk('Immer zu zweit', `Teiler kommen in Paaren vor. Zu Kind ${p} gehört Kind □, denn ${p} ⋅ □ ergibt ${n}.`, 'Kind:', q, `Rechne ${n} ÷ ${p}.`, quadrat ? `${p} ⋅ ${q} = ${n}. Kind ${l[m]} bleibt allein, denn ${l[m]} ⋅ ${l[m]} = ${n}.` : `${p} ⋅ ${q} = ${n}. Hier hat jedes Kind einen Partner.`, { art: 'bogen', zahlen: l, zu: [l.indexOf(q)], neu: l.indexOf(q), ...(quadrat ? { hell: m } : {}) }),
        wk('Offen oder zu?', `An Schrank ${n} drehen ${l.length} Kinder. Wie ist er am Schluss?`, ['offen', 'zu'], quadrat ? 'offen' : 'zu', 'Zwei Kinder zusammen ändern nichts: Das erste öffnet, das zweite schliesst.', quadrat ? 'Ein Kind bleibt ohne Partner. Darum ist die Tür am Schluss offen.' : 'Alle Kinder gehen in Paaren auf. Darum ist die Tür am Schluss zu.', { art: 'drehen', mal: l.length }),
      ],
    }
  }
  const n = von(z, 25, 200), r = Math.floor(Math.sqrt(n)), prim = bis(2, n).filter(istPrim).length
  const viel = 'So viele sind es nicht. Schrank 2 und Schrank 3 sind am Schluss zum Beispiel zu.'
  const f = fehler(r, [
    [r + 1, `${r + 1} ⋅ ${r + 1} = ${(r + 1) ** 2}. So viele Schränke gibt es nicht.`], [r - 1, 'Es ist noch ein Schrank mehr offen. Suche weitere Quadratzahlen.'], [r - 2, 'Es sind noch mehr Schränke offen. Suche weitere Quadratzahlen.'],
    [prim, `So viele Primzahlen gibt es bis ${n}. An diesen Türen drehen genau zwei Kinder, also sind sie am Schluss zu.`], [Math.floor(n / 2), viel], [Math.ceil(n / 2), viel], [n, viel], [r * r, `Das ist die Nummer des letzten offenen Schranks. Gefragt ist, wie viele offen sind.`],
  ])
  const hinweise: [string, string, string] = ['Bei welchen Schränken dreht eine ungerade Anzahl Kinder?', 'Teiler kommen in Paaren vor. Nur bei Quadratzahlen bleibt ein Teiler allein.', 'Schrank 1 und Schrank 4 sind offen. Wie geht es weiter?']
  if (verraet(r, f, hinweise)) return null
  return {
    schluessel: String(n), frage: `Es gibt ${n} Schränke, alle sind zu. ${REGEL} ${n} Kinder gehen vorbei. Wie viele Schränke sind am Schluss offen?`,
    spiel: { art: 'tZahlen', tipp: 'Prüfe zuerst wenige Schränke. Bei welchen dreht eine ungerade Anzahl Kinder?', felder: [{ name: 'Offene Schränke', wert: r, einheit: '', fehler: f }] },
    weg: `Offen sind die Quadratzahlen: ${liste(bis(1, r).map((x) => x * x))}. Das sind ${r} Schränke.`, hinweise,
    schritte: () => [
      werDreht(9, 9),
      zk('Einer bleibt allein', 'Teiler kommen in Paaren vor. Welcher Teiler von 16 hat keinen Partner?', 'Zahl:', 4, 'Welche Zahl musst du mit sich selbst multiplizieren, damit es 16 gibt?', '4 ⋅ 4 = 16. Die 4 bleibt allein, also dreht eine ungerade Anzahl Kinder.', { art: 'bogen', zahlen: [1, 2, 4, 8, 16], zu: [2], neu: 2 }),
      zk('Das Muster', 'Offen sind die Schränke 1, 4 und 9. Welcher Schrank ist als nächster offen?', 'Schrank:', 16, '1 ⋅ 1, 2 ⋅ 2, 3 ⋅ 3: Wie geht es weiter?', `Offen sind die Quadratzahlen. Zähle alle Quadratzahlen bis ${n}.`, { art: 'schraenke', n: 20, offen: [1, 4, 9], neu: 16 }),
    ],
  }
})

/* ═══════ 2. Summe aus zwei Primzahlen ═══════ */
/** Diese Primzahl passt nicht: Der Rest ist keine Primzahl */
const passtNicht = (n: number) => bis(3, n - 2).find((p) => istPrim(p) && !istPrim(n - p) && n - p > 1) ?? 2
const probieren = (titel: string, n: number, p: number): ErkKarte => {
  const r = n - p
  return zk(titel, `Nimm die Primzahl ${p}. Wie viel fehlt noch bis ${n}?`, 'Zahl:', r, `Rechne ${n} − ${p}.`, istPrim(r) ? `${n} − ${p} = ${r}, und ${r} ist eine Primzahl. Das Paar passt.` : `${n} − ${p} = ${r}. Das ist keine Primzahl, denn ${alsProdukt(r)}.`, { art: 'summe', n, p })
}
const summe: TErzeuger = (s) => sammle(12200 + s, (z) => {
  if (s === 3) {
    const alle = bis(8, 49).map((x) => 2 * x + 1), x = waehle(z, alle.filter((n) => !istPrim(n - 2))), gut = mische(z, alle.filter((n) => istPrim(n - 2))).slice(0, 3)
    const antworten = sortiert([...gut, x]), weg = `${x} ist ungerade, also muss eine der Primzahlen 2 sein. ${x} − 2 = ${x - 2}, und ${alsProdukt(x - 2)} ist keine Primzahl.`
    return {
      schluessel: String(antworten), frage: 'Eine dieser Zahlen ist nicht die Summe von zwei Primzahlen. Welche?', weg,
      wahl: { antworten: antworten.map((n) => ({ text: String(n), feedback: n === x ? weg : `${n} = 2 + ${n - 2}. Beide sind Primzahlen, also geht es bei ${n}.` })), richtig: antworten.indexOf(x), tipp: 'Eine der beiden Primzahlen muss 2 sein.' },
      hinweise: ['Alle Zahlen sind ungerade. Wann ist eine Summe ungerade?', 'Eine der beiden Primzahlen muss gerade sein. Es gibt nur eine gerade Primzahl.', `Prüfe ${gut[0]}: Ist ${gut[0]} − 2 eine Primzahl?`],
      schritte: () => [
        wk('Gerade oder ungerade?', 'Du addierst zwei ungerade Zahlen, zum Beispiel 5 + 7. Ist die Summe gerade oder ungerade?', ['gerade', 'ungerade'], 'gerade', 'Bei jeder ungeraden Zahl bleibt ein Plättchen allein. Was passiert mit den beiden?', 'Die zwei einzelnen Plättchen werden ein Paar. Für eine ungerade Summe brauchst du also eine gerade Primzahl, und das ist nur die 2.', { art: 'einzeln', a: 5, b: 7 }),
        probieren('Mit der 2 prüfen', x, 2),
      ],
    }
  }
  const n = s === 1 ? von(z, 8, 60) : 2 * von(z, 8, 29), l = summenPaare(n), q = passtNicht(n)
  if (!l.length || (s === 2 && (l.length < 2 || l.length > 4))) return null
  return {
    schluessel: String(n), frage: s === 1 ? `Schreibe ${n} als Summe von zwei Primzahlen.` : `Schreibe ${n} als Summe von zwei Primzahlen. Es gibt ${l.length} Möglichkeiten. Finde alle.`,
    spiel: { art: 'tSumme', n, paare: s === 1 ? 1 : l.length }, weg: s === 1 ? `Zum Beispiel ${l[0][0]} + ${l[0][1]} = ${n}. Beide sind Primzahlen.` : `${liste(l.map(([a, b]) => `${a} + ${b}`))}.`,
    hinweise: ['Welche Primzahlen sind kleiner als die Summe?', 'Nimm eine Primzahl und rechne aus, was noch fehlt. Ist das auch eine Primzahl?', `Mit ${q} geht es nicht, denn ${n} − ${q} = ${n - q}.`],
    schritte: () => [probieren('Eine Primzahl probieren', n, q), probieren('Noch ein Versuch', n, l[0][0])],
  }
})

/* ═══════ 3. Immer, manchmal, nie ═══════ */
type Korb = 'immer' | 'manchmal' | 'nie'
/** Ein Beispiel: Was das Kind prüft («tu»), was in der Spalte steht («t»), und ob die Behauptung dort stimmt */
interface Beispiel { tu: string; t: string; ok: boolean; karte: (titel: string, davor: string, b: TBild) => ErkKarte }
const URTEIL = (ok: boolean) => (ok ? 'Hier stimmt die Behauptung.' : 'Hier stimmt die Behauptung nicht.')
function jaNein(ok: boolean, frage: string, ja: boolean, t: string, tipp: string): Beispiel {
  return { tu: frage, t, ok, karte: (titel, davor, b) => wk(titel, `${davor}${frage}`, ['ja', 'nein'], ja ? 'ja' : 'nein', tipp, `${t}. ${URTEIL(ok)}`, b) }
}
const teilt = (ok: boolean, n: number, k: number): Beispiel => { const ja = n % k === 0; return jaNein(ok, `Ist ${n} durch ${k} teilbar?`, ja, `${n} ist ${ja ? '' : 'nicht '}durch ${k} teilbar`, `Kommt ${n} in der ${k}er-Reihe vor?`) }
const prim = (ok: boolean, n: number): Beispiel => { const ja = istPrim(n); return jaNein(ok, `Ist ${n} eine Primzahl?`, ja, `${n} ist ${ja ? 'eine' : 'keine'} Primzahl`, `Hat ${n} genau zwei Teiler?`) }
const gerade = (ok: boolean, n: number): Beispiel => { const ja = n % 2 === 0; return jaNein(ok, `Ist ${n} gerade?`, ja, `${n} ist ${ja ? 'gerade' : 'ungerade'}`, 'Schau die letzte Ziffer an.') }
const rechne = (ok: boolean, t: string, w: number, danach = ''): Beispiel => ({ tu: `Rechne ${t}.`, t: `${t} = ${w}`, ok, karte: (titel, davor, b) => zk(titel, `${davor}Wie viel ist ${t}?`, 'Zahl:', w, 'Rechne Schritt für Schritt.', `${t} = ${w}. ${danach}${URTEIL(ok)}`, b) })
const anzahl = (ok: boolean, n: number): Beispiel => { const l = teilerVon(n); return { tu: `Zähle die Teiler von ${n}.`, t: `${n} hat ${l.length} Teiler`, ok, karte: (titel, davor, b) => zk(titel, `${davor}Wie viele Teiler hat ${n}?`, 'Anzahl:', l.length, `Denke auch an 1 und an ${n}.`, `Teiler von ${n}: ${liste(l)}. ${URTEIL(ok)}`, b) } }
export interface TBehauptung { text: string; korb: Korb; grund: string; b: [Beispiel, Beispiel] }
export const TEILER_BEHAUPTUNGEN: Record<1 | 2, TBehauptung[]> = {
  1: [
    { text: 'Eine Zahl, die auf 0 endet, ist durch 5 teilbar.', korb: 'immer', grund: 'Zahlen mit 0 oder 5 am Schluss liegen in der 5er-Reihe.', b: [teilt(true, 20, 5), teilt(true, 70, 5)] },
    { text: 'Eine Zahl ist durch 1 teilbar.', korb: 'immer', grund: 'Teilst du durch 1, bleibt kein Rest.', b: [teilt(true, 7, 1), teilt(true, 24, 1)] },
    { text: 'Ein Vielfaches von 10 ist gerade.', korb: 'immer', grund: 'Vielfache von 10 enden auf 0, und 0 ist eine gerade Ziffer.', b: [gerade(true, 30), gerade(true, 110)] },
    { text: 'Ein Vielfaches von 6 ist durch 3 teilbar.', korb: 'immer', grund: 'In jeder 6 stecken zwei 3.', b: [teilt(true, 12, 3), teilt(true, 30, 3)] },
    { text: 'Ein Vielfaches von 3 ist ungerade.', korb: 'manchmal', grund: '9 ist ungerade, aber 12 ist gerade.', b: [gerade(true, 9), gerade(false, 12)] },
    { text: 'Eine Primzahl ist ungerade.', korb: 'manchmal', grund: '2 ist eine gerade Primzahl. Alle anderen Primzahlen sind ungerade.', b: [gerade(true, 7), gerade(false, 2)] },
    { text: 'Eine gerade Zahl ist durch 4 teilbar.', korb: 'manchmal', grund: 'Bei 8 stimmt es, bei 6 nicht.', b: [teilt(true, 8, 4), teilt(false, 6, 4)] },
    { text: 'Eine Zahl, die auf 5 endet, ist durch 3 teilbar.', korb: 'manchmal', grund: 'Bei 15 stimmt es, bei 25 nicht.', b: [teilt(true, 15, 3), teilt(false, 25, 3)] },
    { text: 'Eine Zahl, die auf 3 endet, ist eine Primzahl.', korb: 'manchmal', grund: '13 ist eine Primzahl, 33 nicht.', b: [prim(true, 13), prim(false, 33)] },
    { text: 'Eine Quadratzahl ist eine Primzahl.', korb: 'nie', grund: '1 hat nur einen Teiler. Jede andere Quadratzahl hat mindestens drei Teiler.', b: [prim(false, 9), prim(false, 25)] },
    { text: 'Eine Zahl, die auf 5 endet, ist gerade.', korb: 'nie', grund: 'Gerade Zahlen enden auf 0, 2, 4, 6 oder 8.', b: [gerade(false, 15), gerade(false, 45)] },
    { text: 'Eine Primzahl hat genau drei Teiler.', korb: 'nie', grund: 'Eine Primzahl hat genau zwei Teiler: 1 und sich selbst.', b: [anzahl(false, 7), anzahl(false, 13)] },
    { text: 'Eine ungerade Zahl ist durch 4 teilbar.', korb: 'nie', grund: 'Alle Zahlen der 4er-Reihe sind gerade.', b: [teilt(false, 9, 4), teilt(false, 21, 4)] },
  ],
  2: [
    { text: 'Das Produkt von vier aufeinanderfolgenden Zahlen ist durch 24 teilbar.', korb: 'immer', grund: 'Unter vier solchen Zahlen sind eine durch 4, noch eine gerade und mindestens eine durch 3 teilbar.', b: [rechne(true, '1 ⋅ 2 ⋅ 3 ⋅ 4', 24, '24 ist durch 24 teilbar. '), rechne(true, '2 ⋅ 3 ⋅ 4 ⋅ 5', 120, '120 ist durch 24 teilbar. ')] },
    { text: 'Eine Quadratzahl hat eine ungerade Anzahl Teiler.', korb: 'immer', grund: 'Teiler kommen in Paaren vor. Bei Quadratzahlen bleibt einer allein.', b: [anzahl(true, 9), anzahl(true, 16)] },
    { text: 'Die Summe von drei aufeinanderfolgenden Zahlen ist durch 3 teilbar.', korb: 'immer', grund: 'Die Summe ist dreimal so gross wie die mittlere Zahl.', b: [rechne(true, '4 + 5 + 6', 15, '15 ist durch 3 teilbar. '), rechne(true, '7 + 8 + 9', 24, '24 ist durch 3 teilbar. ')] },
    { text: 'Das Produkt von zwei aufeinanderfolgenden Zahlen ist gerade.', korb: 'immer', grund: 'Eine der beiden Zahlen ist gerade.', b: [rechne(true, '3 ⋅ 4', 12), rechne(true, '6 ⋅ 7', 42)] },
    { text: 'Eine Zahl, die durch 2 und durch 3 teilbar ist, ist auch durch 6 teilbar.', korb: 'immer', grund: 'Die Bausteine 2 und 3 stecken beide in der Zahl, also auch 2 ⋅ 3 = 6.', b: [teilt(true, 12, 6), teilt(true, 30, 6)] },
    { text: 'Die Summe von zwei Primzahlen ist gerade.', korb: 'manchmal', grund: '3 + 5 = 8 ist gerade, aber 2 + 3 = 5 ist ungerade.', b: [rechne(true, '3 + 5', 8), rechne(false, '2 + 3', 5)] },
    { text: 'Eine Zahl, die durch 2 und durch 4 teilbar ist, ist auch durch 8 teilbar.', korb: 'manchmal', grund: 'Bei 16 stimmt es, bei 12 nicht.', b: [teilt(true, 16, 8), teilt(false, 12, 8)] },
    { text: 'Die Summe von zwei ungeraden Zahlen ist durch 4 teilbar.', korb: 'manchmal', grund: '3 + 5 = 8 ist durch 4 teilbar, 3 + 7 = 10 nicht.', b: [rechne(true, '3 + 5', 8), rechne(false, '3 + 7', 10)] },
    { text: 'Eine Zahl mit genau vier Teilern ist gerade.', korb: 'manchmal', grund: '10 und 15 haben beide vier Teiler. 10 ist gerade, 15 nicht.', b: [gerade(true, 10), gerade(false, 15)] },
    { text: 'Die Quersumme einer Primzahl ist auch eine Primzahl.', korb: 'manchmal', grund: 'Bei 23 ist die Quersumme 5, eine Primzahl. Bei 13 ist sie 4, keine Primzahl.', b: [{ ...rechne(true, '2 + 3', 5), tu: 'Berechne die Quersumme von 23.', t: '23: Quersumme 5' }, { ...rechne(false, '1 + 3', 4), tu: 'Berechne die Quersumme von 13.', t: '13: Quersumme 4' }] },
    { text: 'Das Produkt von zwei Primzahlen ist eine Primzahl.', korb: 'nie', grund: 'Das Produkt ist durch beide Primzahlen teilbar. Es hat also mehr als zwei Teiler.', b: [rechne(false, '3 ⋅ 5', 15), rechne(false, '2 ⋅ 7', 14)] },
    { text: 'Die Summe von einer geraden und einer ungeraden Zahl ist gerade.', korb: 'nie', grund: 'Ein Plättchen bleibt immer allein.', b: [rechne(false, '4 + 3', 7), rechne(false, '8 + 5', 13)] },
    { text: 'Die Summe von zwei aufeinanderfolgenden Zahlen ist durch 2 teilbar.', korb: 'nie', grund: 'Eine der Zahlen ist gerade, die andere ungerade. Die Summe ist ungerade.', b: [rechne(false, '3 + 4', 7), rechne(false, '6 + 7', 13)] },
    { text: 'Eine Primzahl, die grösser als 10 ist, ist durch 3 teilbar.', korb: 'nie', grund: 'Eine Primzahl ist nur durch 1 und durch sich selbst teilbar.', b: [teilt(false, 11, 3), teilt(false, 23, 3)] },
  ],
}
const KOERBE: Korb[] = ['immer', 'manchmal', 'nie']
const SUCHE = { immer: 'Suche ein Beispiel, bei dem es nicht stimmt. Findest du eines?', nie: 'Suche ein Beispiel, bei dem es stimmt. Findest du eines?' }
const gross = (t: string) => t[0].toUpperCase() + t.slice(1)
/** Behauptungen, die bei einigen Zahlen stimmen und bei anderen nicht */
function regel(z: Zufall): TRegel {
  const w = von(z, 0, 9)
  if (w < 3) return { art: 'primPlus', d: 2 * von(z, 1, 10) }
  if (w < 5) return { art: 'primDoppelt', d: waehle(z, [1, 3, 5, 7, 9]) }
  if (w < 8) return { art: 'teilbar', a: von(z, 2, 9), b: von(z, 2, 10) }
  return { art: 'endet', e: von(z, 1, 9), k: waehle(z, [3, 4, 6, 7, 8, 9]) }
}
function regelText(r: TRegel): string {
  switch (r.art) {
    case 'primPlus': return `Eine Primzahl plus ${r.d} ergibt wieder eine Primzahl.`
    case 'primDoppelt': return `Das Doppelte einer Primzahl plus ${r.d} ergibt wieder eine Primzahl.`
    case 'teilbar': return `Eine Zahl, die durch ${r.a} teilbar ist, ist auch durch ${r.b} teilbar.`
    case 'endet': return `Eine Zahl, die auf ${r.e} endet, ist durch ${r.k} teilbar.`
  }
}
const immer: TErzeuger = (s) => sammle(12300 + s, (z, i) => {
  if (s < 3) {
    const x = TEILER_BEHAUPTUNGEN[s as 1 | 2][i]
    if (!x) return null
    const [e, f] = x.b, spalten = (neu: number): TBild => ({ art: 'spalten', l: x.b.map(({ t, ok }) => ({ t, ok })), neu }), weg = `${gross(x.korb)}: ${x.grund}`
    const feedback = (k: Korb) => (x.korb === 'manchmal' ? `${(k === 'immer' ? f : e).tu} Was fällt dir auf?` : k === 'manchmal' ? SUCHE[x.korb] : `${e.tu} Stimmt die Behauptung dort?`)
    return {
      schluessel: x.text, frage: `Stimmt das immer, manchmal oder nie? «${x.text}»`, weg,
      wahl: { richtig: KOERBE.indexOf(x.korb), tipp: 'Probiere zwei verschiedene Beispiele aus.', antworten: KOERBE.map((k) => ({ text: k, feedback: k === x.korb ? weg : feedback(k) })) },
      hinweise: ['Probiere die Behauptung mit einer einfachen Zahl aus.', 'Suche ein Beispiel, das passt, und eines, das nicht passt.', e.tu],
      schritte: () => [
        e.karte('Ausprobieren', `Behauptung: «${x.text}» Hier ist ein Beispiel. `, spalten(0)), f.karte('Noch ein Beispiel', '', spalten(1)),
        wk('Entscheiden', `Behauptung: «${x.text}» Schau beide Beispiele an. Wann stimmt sie?`, [...KOERBE], x.korb, x.korb === 'manchmal' ? 'Ein Beispiel passt, das andere nicht.' : 'Beide Beispiele liegen in der gleichen Spalte. Überlege, ob es auch anders sein kann.', weg, spalten(2)),
      ],
    }
  }
  const r = regel(z), text = regelText(r), probe = bis(1, 150).filter((n) => passtRegel(r, n)), ja = probe.filter((n) => regelStimmt(r, n)), nein = probe.filter((n) => !regelStimmt(r, n))
  if (ja.length < 2 || nein.length < 2) return null
  const erste = probe[0], [j, k] = [ja[1], nein[1]], l = [j, k].map((n) => ({ t: regelRechnung(r, n), ok: regelStimmt(r, n) }))
  const pruefe = (n: number) => (r.art === 'primPlus' ? `Ist ${n} + ${r.d} eine Primzahl?` : r.art === 'primDoppelt' ? `Ist 2 ⋅ ${n} + ${r.d} eine Primzahl?` : `Ist ${n} durch ${r.art === 'teilbar' ? r.b : r.art === 'endet' ? r.k : 0} teilbar?`)
  const karte = (titel: string, n: number, neu: number) => wk(titel, `Behauptung: «${text}» Prüfe ${n}. ${pruefe(n)}`, ['ja', 'nein'], regelStimmt(r, n) ? 'ja' : 'nein', r.art === 'primPlus' || r.art === 'primDoppelt' ? 'Rechne zuerst. Hat das Ergebnis genau zwei Teiler?' : `Kommt ${n} in dieser Reihe vor?`, `${regelRechnung(r, n)}. ${URTEIL(regelStimmt(r, n))}`, { art: 'spalten', l, neu })
  const was = r.art === 'teilbar' || r.art === 'endet' ? 'Zahl' : 'Primzahl'
  return {
    schluessel: text, sorte: r.art, frage: `Behauptung: «${text}» Finde eine ${was}, bei der das stimmt, und eine, bei der es nicht stimmt.`, spiel: { art: 'tBeispiel', regel: r },
    weg: `Zum Beispiel stimmt es bei ${ja[0]}: ${regelRechnung(r, ja[0])}. Es stimmt nicht bei ${nein[0]}: ${regelRechnung(r, nein[0])}.`,
    hinweise: ['Probiere die Behauptung mit einer einfachen Zahl aus.', r.art === 'teilbar' ? `Prüfe die Zahlen der ${r.a}er-Reihe der Reihe nach.` : r.art === 'endet' ? `Prüfe die Zahlen mit ${r.e} am Schluss der Reihe nach.` : 'Prüfe die Primzahlen der Reihe nach.', `Beginne mit ${erste}: ${pruefe(erste)}`],
    schritte: () => [karte('Ein Beispiel prüfen', j, 0), karte('Noch ein Beispiel', k, 1)],
  }
})

/* ═══════ 4. Ziffern tauschen ═══════ */
const vomZehner = (a: number, b: number | null): ErkKarte => zk('Vom Zehner zum Einer', `Die ${a} steht zuerst bei den Zehnern und zählt ${10 * a}. Nach dem Tauschen steht sie bei den Einern und zählt ${a}. Wie viel weniger ist das?`, 'Weniger:', 9 * a, `Rechne ${10 * a} − ${a}.`, `${10 * a} − ${a} = ${9 * a}. Das sind 9 ⋅ ${a} weniger.`, { art: 'tausch', a, b, wer: 'a' })
const tauschen: TErzeuger = (s) => sammle(12400 + s, (z) => {
  const a = von(z, 2, 9), b = von(z, 1, a - 1), n = 10 * a + b, m = 10 * b + a, d = n - m, k = a - b
  const zumZehner = () => zk('Und die andere Ziffer', `Die ${b} steht zuerst bei den Einern und zählt ${b}. Nach dem Tauschen zählt sie ${10 * b}. Wie viel mehr ist das?`, 'Mehr:', 9 * b, `Rechne ${10 * b} − ${b}.`, `${10 * b} − ${b} = ${9 * b}. Zusammen: ${9 * a} − ${9 * b} = ${d}, und das ist 9 ⋅ ${k}.`, { art: 'tausch', a, b, wer: 'b' })
  const schritte = () => [vomZehner(a, b), zumZehner()], ziffer = 'Welche Ziffer steht nach dem Tauschen bei den Zehnern, welche bei den Einern?'
  const erster = `Ziehe zuerst die Zehner ab: ${n} − ${10 * b} = ${n - 10 * b}. Was fehlt noch?`
  if (s === 1) {
    const probe = (w: number): [number, string] => [w, `Mach die Probe: ${m} + ${w} = ${m + w}. Es sollte ${n} geben.`]
    const f = fehler(d, [[m, `Das ist die Zahl nach dem Tauschen. Rechne jetzt ${n} − ${m}.`], probe(11 * k), [n + m, 'Du hast addiert. Gesucht ist der Unterschied.'], probe(d + 10), probe(d - 10), probe(d + 1), probe(d - 1)]), hinweise: [string, string, string] = [ziffer, 'Ziehe die kleinere Zahl von der grösseren ab.', erster]
    if (verraet(d, f, hinweise)) return null
    return {
      schluessel: String(n), frage: `Tausche bei ${n} die Ziffern. Wie gross ist der Unterschied zwischen den beiden Zahlen?`, weg: `${n} − ${m} = ${d}.`, hinweise, schritte,
      spiel: { art: 'tZahlen', tausch: n, tipp: 'Mach die Probe: Zähle deinen Unterschied zur kleineren Zahl dazu. Kommst du auf die grössere?', felder: [{ name: 'Unterschied', wert: d, einheit: '', fehler: f }] },
    }
  }
  if (s === 2) {
    const mal = (w: number, t: string): [number, string] => [w, `9 ⋅ ${w} = ${9 * w}. ${t}`]
    const f = fehler(k, [[d, 'Das ist der Unterschied. Mit welcher Zahl musst du 9 multiplizieren?'], ...(9 * (a + b) > n ? [mal(a + b, `Das ist mehr als ${n}.`)] : []), mal(k + 1, 'Der Unterschied ist kleiner.'), mal(k - 1, 'Der Unterschied ist grösser.')]), hinweise: [string, string, string] = [ziffer, 'Rechne zuerst den Unterschied aus. Teile ihn dann durch 9.', erster]
    if (verraet(k, f, hinweise)) return null
    return {
      schluessel: String(n), frage: `Tausche bei ${n} die Ziffern und rechne den Unterschied der beiden Zahlen aus. Er ist ein Vielfaches von 9. Mit welcher Zahl musst du 9 multiplizieren, damit es stimmt?`, weg: `${n} − ${m} = ${d} und 9 ⋅ ${k} = ${d}.`, hinweise, schritte,
      spiel: { art: 'tZahlen', tipp: `Rechne zuerst ${n} − ${m}. Teile dann durch 9.`, felder: [{ name: 'Zahl', wert: k, einheit: '', fehler: f }] },
    }
  }
  if (a < 3 || a + b === 9) return null
  const p = b === 1 ? a - 1 : 1, u = 9 * (a - p)
  return {
    schluessel: String(n), frage: `Eine zweistellige Zahl beginnt mit ${a}. Tauschst du die Ziffern, wird sie um ${d} kleiner. Wie heisst die Zahl? Und warum ist der Unterschied ein Vielfaches von 9?`,
    spiel: { art: 'tTausch', a, b, gruende: mische(z, GRUENDE.map((_, i) => i)) }, weg: `${n} − ${m} = ${d}. ${GRUENDE[0]}`,
    hinweise: ['Welche Ziffer kennst du schon?', 'Probiere verschiedene Einer aus und vergleiche den Unterschied.', `Probiere mit ${10 * a + p}: ${10 * a + p} − ${10 * p + a} = ${u}. Das ist zu ${u > d ? 'viel' : 'wenig'}.`],
    schritte: () => [vomZehner(a, null), zk('Wie weit auseinander?', `Der Unterschied ist immer 9-mal der Abstand der beiden Ziffern. Hier ist er ${d}. Wie gross ist der Abstand?`, 'Abstand:', k, `Rechne ${d} ÷ 9.`, `${d} ÷ 9 = ${k}. Die zweite Ziffer ist also um ${k} kleiner als ${a}.`, { art: 'abstand', a, b })],
  }
})

export const TEILER7: Record<string, TErzeuger> = { 'teiler7-schraenke': schraenke, 'teiler7-summe': summe, 'teiler7-immer': immer, 'teiler7-tauschen': tauschen }
