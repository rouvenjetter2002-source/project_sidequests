/* «Teilbarkeit und Primzahlen», Level 6: Primfaktoren und Reste nutzen (docs/STUFENPLAN-TEILBARKEIT.md). */
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { fehler, mische, sammle, waehle, wk, zk, type TBild, type TErzeuger } from './teilerBau'
import { baumAus, ggt, istPrim, kgv, MAL, primfaktoren, produkt, stein, teilerVon, WOCHENTAGE, type TFehler } from './teilerSpiel'
import { liste, sortiert } from './teilerStufe2'
import { tausender } from './zahlAnzeige'

const bis = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
const mal = (l: number[]) => l.join(' ⋅ ')
/** 12 = 2 ⋅ 2 ⋅ 3 */
const zerlegt = (n: number) => `${n} = ${mal(primfaktoren(n))}`
const wieOft = (l: number[], p: number) => l.filter((x) => x === p).length
/** Kein Tipp darf eine gesuchte Zahl nennen */
const verraet = (l: TFehler[], ...werte: number[]) => l.some((f) => (f.text.replace(/'/g, '').match(/\d+/g) as string[] | null)?.some((z) => werte.includes(Number(z))))

/** So viele Bausteine von x fehlen im Vorrat */
const fehlend = (x: number, vorrat: number[]) => { const l = [...vorrat]; return primfaktoren(x).filter((p) => { const i = l.indexOf(p); if (i >= 0) l.splice(i, 1); return i < 0 }).length }
/** Fast ein Teiler: höchstens drei Bausteine, genau einer passt nicht */
const beinahe = (x: number, vorrat: number[]) => !istPrim(x) && primfaktoren(x).length < 4 && primfaktoren(x).every((p) => p < 12) && fehlend(x, vorrat) === 1
/* ---------- Gemeinsame Schritte der Erklärungen ---------- */
/** Der Zahlenbaum aus Level 4, der letzte Primfaktor fehlt noch */
function zerlegen(n: number): ErkKarte {
  const f = primfaktoren(n), p = f[f.length - 1], baum = baumAus(f, f.length > 4 ? 15 : 7), da = f.slice(0, -1)
  let i = 0
  while (baum[2 * i + 2]) i = 2 * i + 2
  return zk('Zerlegen', `${n} = ${mal(da)} ⋅ □. Welcher Primfaktor fehlt?`, 'Zahl:', p, `Teile ${n} durch ${produkt(da)}.`, `${zerlegt(n)}. Das sind die Primfaktoren von ${n}.`, { art: 'baum', baum, neu: [i] })
}

/* ═══════ 1. Zwei Kreise ═══════ */
function gemeinsam(a: number, b: number): ErkKarte {
  const p = primfaktoren(ggt(a, b))[0], [u, v] = [a, b].map((n) => wieOft(primfaktoren(n), p)), k = Math.min(u, v)
  return zk('Was ist gemeinsam?', `Die ${p} steckt in ${a} ${MAL[u]} und in ${b} ${MAL[v]}. Wie oft kommt sie in die Mitte?`, 'Anzahl:', k, 'In die Mitte kommt nur, was in beiden Zahlen steckt.', `Die ${p} kommt ${MAL[k]} in die Mitte. Alle gemeinsamen Primfaktoren rutschen dorthin.`, { art: 'kreise', a, b })
}
const kreise: TErzeuger = (s) => sammle(11100 + s, (z) => {
  if (s === 3) {
    const prim = [2, 2, 2, 3, 3, 5, 5, 7], [m, l, r] = [[1, 3], [1, 2], [1, 2]].map(([k, g]) => sortiert(mische(z, prim).slice(0, von(z, k, g))))
    const a = produkt([...m, ...l]), b = produkt([...m, ...r]), g = produkt(m)
    if (l.some((p) => r.includes(p)) || m.length + l.length + r.length < 4 || a > 150 || b > 150 || a % b === 0 || b % a === 0) return null
    const liegt = (x: number[], noch = '') => (x.length > 1 ? `liegen${noch} ${liste(x)}` : `liegt${noch} die ${x[0]}`), alles = 'Das ist das Produkt aus allen Primfaktoren. Jeder Kreis ist eine eigene Zahl.'
    const falsch = (aussen: number[], wert: number, andere: number, seite: string): [number, string][] => [
      [produkt(aussen), 'Das sind nur die äusseren Primfaktoren. Die Mitte gehört zu beiden Zahlen.'], [g, `Das ist nur die Mitte. Was liegt noch im ${seite} Kreis?`], [produkt([...m, ...l, ...r]), alles], [andere, 'Das ist die Zahl des anderen Kreises.'],
      ...aussen.filter((p) => wieOft(aussen, p) === 2).map((p): [number, string] => [wert / p, `Im ${seite} Kreis liegt aussen die ${p} zweimal.`]),
    ]
    const fl = fehler(a, falsch(l, a, b, 'linken')), fr = fehler(b, falsch(r, b, a, 'rechten').filter(([w]) => w !== a)).map((f) => ({ ...f, text: `Die linke Zahl stimmt. ${f.text}` }))
    if (verraet([...fl, ...fr], a, b) || [...m, ...l, ...r].some((p) => p === a || p === b)) return null
    return {
      schluessel: `${m}|${l}|${r}`, frage: `In der Mitte ${liegt(m)}. Links ${liegt(l, ' noch')}, rechts ${liegt(r, ' noch')}. Wie heissen die beiden Zahlen?`,
      spiel: { art: 'tZahlen', kreise: { a, b }, tipp: 'Multipliziere alle Primfaktoren im linken Kreis. Die Mitte gehört dazu.', felder: [{ name: 'Linke Zahl', wert: a, einheit: '', fehler: fl }, { name: 'Rechte Zahl', wert: b, einheit: '', fehler: fr, sonst: 'Die linke Zahl stimmt. Multipliziere rechts auch alle Primfaktoren im Kreis.' }] },
      weg: `Links: ${mal([...m, ...l])} = ${a}. Rechts: ${mal([...m, ...r])} = ${b}.`,
      hinweise: ['Welche Primfaktoren liegen im linken Kreis? Zähle die Mitte mit.', 'Multipliziere alle Primfaktoren in einem Kreis.', m.length > 1 ? `Beginne mit der Mitte: Rechne ${mal(m)}.` : `Die ${m[0]} in der Mitte gehört zu beiden Zahlen.`],
      schritte: () => [
        zk('Ein Kreis, eine Zahl', 'Wie viele Primfaktoren liegen im linken Kreis? Zähle die Mitte mit.', 'Anzahl:', m.length + l.length, 'Die Mitte gehört auch zum linken Kreis.', `Links liegen ${m.length + l.length} Primfaktoren. Ihr Produkt ist die linke Zahl.`, { art: 'kreise', a, b, voll: true, namen: false, hell: 'links' }),
        zk('Die andere Zahl', 'Wie viele Primfaktoren liegen im rechten Kreis? Zähle die Mitte wieder mit.', 'Anzahl:', m.length + r.length, 'Die Mitte gehört zu beiden Kreisen.', `Rechts liegen ${m.length + r.length} Primfaktoren. Multipliziere auch sie.`, { art: 'kreise', a, b, voll: true, namen: false, hell: 'rechts' }),
      ],
    }
  }
  const a = von(z, 8, s === 1 ? 60 : 99), b = von(z, 8, s === 1 ? 60 : 99), [f, h] = [primfaktoren(a), primfaktoren(b)], g = ggt(a, b), k = kgv(a, b), m = primfaktoren(g)
  if (a >= b || b % a === 0 || [f, h].some((l) => l.length < 2 || l.length > 4 || Math.max(...l) > 11)) return null
  const eins = 'Welche Primfaktoren kommen in beiden Zahlen vor?'
  if (s === 1) {
    const p = m[0]
    if (g === 1 || (m.length === 1 && von(z, 0, 2)) || wieOft(f, p) + wieOft(h, p) < 2) return null
    return {
      schluessel: `${a}|${b}`, frage: `${zerlegt(a)} und ${zerlegt(b)}. Welche Primfaktoren haben beide Zahlen gemeinsam? Lege sie in die Mitte.`, spiel: { art: 'tKreise', a, b },
      weg: `In die Mitte ${m.length > 1 ? 'gehören' : 'gehört die'} ${liste(m)}. Sie ${m.length > 1 ? 'stecken' : 'steckt'} in ${a} und in ${b}.`,
      hinweise: [eins, 'Ein Primfaktor kommt so oft in die Mitte, wie er in beiden Zahlen vorkommt.', `Beginne mit der ${f[0]}: Wie oft steckt sie in ${a}, wie oft in ${b}?`],
      schritte: () => [zerlegen(a), gemeinsam(a, b)],
    }
  }
  if (g < 6 || k > 500 || m.length < 2 || a / f[0] === g) return null
  const aussen = (a / g) * (b / g)
  const ft = fehler(g, [
    [k, 'Ein Teiler ist nie grösser als die Zahl selbst. Was ist der Teiler, was das Vielfache?'], ...teilerVon(g).slice(0, -1).reverse().map((t): [number, string] => [t, `${t} teilt beide Zahlen. Es gibt aber einen grösseren gemeinsamen Teiler.`]),
    ...bis(1, b).map((t): [number, string] => [t, a % t === 0 ? `${t} teilt ${a}, aber nicht ${b}.` : b % t === 0 ? `${t} teilt ${b}, aber nicht ${a}.` : `${t} teilt ${a} nicht.`]),
  ])
  const fv = fehler(k, [
    [a * b, `${tausender(a * b)} ist ein gemeinsames Vielfaches. Es gibt aber ein kleineres.`], [aussen, 'Du hast nur die äusseren Primfaktoren multipliziert. Die Mitte gehört auch dazu.'], [2 * k, `${tausender(2 * k)} ist ein gemeinsames Vielfaches. Es gibt aber ein kleineres.`],
    [3 * k, `${tausender(3 * k)} ist ein gemeinsames Vielfaches. Es gibt aber ein kleineres.`], [g, 'Ein Vielfaches ist nie kleiner als die Zahl selbst.'], [b, `${b} ist kein Vielfaches von ${a}.`], [a, `${a} ist kein Vielfaches von ${b}.`],
  ])
  if (verraet([...ft, ...fv], g, k)) return null
  return {
    schluessel: `${a}|${b}`, frage: `Zerlege ${a} und ${b} in Primfaktoren. Wie heisst der grösste gemeinsame Teiler? Wie heisst das kleinste gemeinsame Vielfache?`,
    spiel: { art: 'tZahlen', tipp: 'Dieser Teiler ist zu gross. Multipliziere nur die gemeinsamen Primfaktoren.', felder: [{ name: 'Grösster gemeinsamer Teiler', wert: g, einheit: '', fehler: ft }, { name: 'Kleinstes gemeinsames Vielfaches', wert: k, einheit: '', fehler: fv, sonst: `Der Teiler stimmt. Dein Vielfaches muss in der ${a}er- und in der ${b}er-Reihe liegen.` }] },
    weg: `${zerlegt(a)} und ${zerlegt(b)}. Die Mitte: ${mal(m)} = ${g}. Alles zusammen: ${mal(primfaktoren(k))} = ${k}.`,
    hinweise: [eins, 'Für den Teiler multiplizierst du die Mitte. Für das Vielfache multiplizierst du alles, was in den Kreisen liegt.', `Beginne mit ${a} = ${f[0]} ⋅ ${a / f[0]}.`],
    schritte: () => [
      zerlegen(a), gemeinsam(a, b),
      zk('Die Mitte', `Multipliziere die Mitte: ${mal(m)} = □.`, 'Zahl:', g, 'Multipliziere Schritt für Schritt.', `${g} ist der grösste gemeinsame Teiler, kurz ggT.`, { art: 'kreise', a, b, voll: true, hell: 'mitte' }),
      zk('Alles zusammen', `Multipliziere alles, was in den Kreisen liegt: ${mal(primfaktoren(k))} = □.`, 'Zahl:', k, `Die Mitte ist ${g}. Rechne von dort aus weiter.`, `${k} ist das kleinste gemeinsame Vielfache, kurz kgV.`, { art: 'kreise', a, b, voll: true, hell: 'alles' }),
    ],
  }
})

/* ═══════ 2. Teiler aus Bausteinen ═══════ */
const verbinden = (l: number[]): ErkKarte => {
  const j = l.length - 1, n = l[0] * l[j]
  return zk('Bausteine verbinden', `Verbinde die Bausteine ${l[0]} und ${l[j]}. Welcher Teiler entsteht?`, 'Teiler:', n, `Rechne ${l[0]} ⋅ ${l[j]}.`, `${l[0]} ⋅ ${l[j]} = ${n}. Aus jeder Auswahl von Bausteinen entsteht ein Teiler.`, { art: 'steine', steine: l, hell: [0, j] })
}
const bausteine: TErzeuger = (s) => sammle(11200 + s, (z) => {
  const eins = 'Aus welchen Bausteinen besteht die Zahl?', zwei = 'Ein Teiler braucht nur Bausteine, die in der Zahl vorkommen. Keinen darf er öfter brauchen.'
  if (s === 3) {
    const l = sortiert(mische(z, [2, 2, 3, 3, 5, 5, 7, 11]).slice(0, von(z, 4, 5))), n = produkt(l), alle = bis(4, 80).filter((x) => !istPrim(x) && Math.max(...primfaktoren(x)) <= 11)
    if (n < 150) return null
    const gut = mische(z, alle.filter((x) => n % x === 0)).slice(0, 2), knapp = alle.filter((x) => beinahe(x, l) && primfaktoren(x).every((p) => l.includes(p))), fremd = alle.filter((x) => beinahe(x, l) && !knapp.includes(x))
    if (gut.length < 2 || !knapp.length) return null
    const k = waehle(z, knapp), zweite = mische(z, [...knapp, ...fremd]).find((x) => x !== k)
    if (!zweite) return null
    const [g, h] = sortiert(gut), q = primfaktoren(g).find((p) => wieOft(primfaktoren(g), p) > 1) ?? primfaktoren(g)[0], da = wieOft(l, q), braucht = wieOft(primfaktoren(g), q)
    const tipp = (x: number) => { const p = stein(x, l)!; return `${zerlegt(x)}. ${l.includes(p) ? `Wie oft kommt die ${p} im Produkt vor?` : `Kommt die ${p} im Produkt vor?`}` }
    return {
      schluessel: `${l}|${sortiert([...gut, k, zweite])}`, frage: `Eine Zahl ist ${mal(l)}. Welche Zahlen sind Teiler davon? Du musst das Produkt nicht ausrechnen.`,
      spiel: { art: 'tWaehlen', karten: sortiert([...gut, k, zweite]).map((x) => ({ text: String(x), gut: n % x === 0, tipp: n % x ? tipp(x) : '' })), mehr: 'Es fehlt noch ein Teiler. Zerlege jede Zahl in Primfaktoren.' },
      weg: `${zerlegt(g)} und ${zerlegt(h)}. Alle diese Bausteine kommen im Produkt vor.`,
      hinweise: ['Aus welchen Bausteinen bestehen die Zahlen auf den Karten?', zwei, `Zerlege ${k}: ${mal(primfaktoren(k))}. Hat das Produkt alle diese Bausteine?`],
      schritte: () => [zerlegen(g), zk('Reichen die Bausteine?', `${g} braucht die ${q} ${MAL[braucht]}. Wie oft kommt die ${q} im Produkt vor?`, 'Anzahl:', da, `Zähle jede ${q} im Produkt.`, `Die ${q} kommt ${MAL[da]} vor. Das reicht. Prüfe so jeden Baustein.`, { art: 'steine', steine: l, hell: l.flatMap((x, i) => (x === q ? [i] : [])), ohne: true })],
    }
  }
  const n = von(z, 12, 130), l = primfaktoren(n), t = teilerVon(n)
  if (l.length < 3 || l.length > 4 || Math.max(...l) > 13 || t.length < 6 || t.length > 10) return null
  const schritte = () => [zerlegen(n), verbinden(l)]
  if (s === 2) {
    const paare = t.slice(1, -1).filter((x) => !istPrim(x)).map((x) => `${mal(primfaktoren(x))} = ${x}`)
    return {
      schluessel: String(n), frage: `${zerlegt(n)}. Finde alle Teiler von ${n}.`, spiel: { art: 'tTeiler', n },
      weg: `Die Bausteine sind ${liste([...new Set(l)])}. Dazu ${paare.length > 1 ? 'kommen' : 'kommt'} ${liste(paare)}. Auch 1 und ${n} sind Teiler.`,
      hinweise: [eins, `${zwei} Auch 1 und die Zahl selbst sind Teiler.`, 'Beginne mit 1 und mit den einzelnen Bausteinen.'], schritte,
    }
  }
  const gut = mische(z, t.slice(1, -1)).slice(0, 3), kein = bis(4, Math.min(60, n - 1)).filter((x) => beinahe(x, l)), x = waehle(z, kein)
  const probe = gut.find((y) => !istPrim(y))
  if (!probe || gut.length < 3 || !x) return null
  const antworten = sortiert([...gut, x]), p = stein(x, l)!, weg = `${zerlegt(x)}. Die ${p} kommt in ${n} ${l.includes(p) ? `nur ${MAL[wieOft(l, p)]}` : 'nicht'} vor. Darum ist ${x} kein Teiler.`
  return {
    schluessel: `${n}|${antworten}`, frage: `${zerlegt(n)}. Welche Zahl ist kein Teiler von ${n}?`, weg,
    wahl: { antworten: antworten.map((y) => ({ text: String(y), feedback: y === x ? weg : istPrim(y) ? `${y} ist ein Baustein von ${n}, also ist ${y} ein Teiler.` : `${zerlegt(y)}. Diese Bausteine hat ${n}, also ist ${y} ein Teiler.` })), richtig: antworten.indexOf(x), tipp: 'Zerlege jede Antwort in Primfaktoren.' },
    hinweise: [eins, zwei, `Zerlege ${probe}: ${mal(primfaktoren(probe))}. Hat ${n} diese Bausteine?`], schritte,
  }
})

/* ═══════ 3. Was wiederholt sich? ═══════ */
/** Volle Runden, dann der Rest. «start»: Hier steht der Punkt bei 0 */
function runden(teile: string[], start: number, n: number, ding: string): ErkKarte[] {
  const k = teile.length, rest = n % k, voll = n - rest, tage = ding === 'Tage', b = (x: number, y: number): TBild => ({ art: 'runde', teile, start, von: x, bis: y, ding })
  return [
    zk('Volle Runden', `Du zählst ${n} ${ding}. Eine Runde hat ${k} ${ding}. Wie viele ${ding} sind in den vollen Runden?`, `${ding}:`, voll, `Suche die grösste Zahl der ${k}er-Reihe, die in ${n} Platz hat.`, tage ? `Nach ${voll} Tagen ist wieder ${teile[start]}.` : `Nach ${voll} ${ding === 'Tiere' ? 'Tieren' : ding} ist die Reihe gerade fertig.`, b(0, voll)),
    zk('Der Rest zählt', `Bis ${voll} sind die Runden voll. Wie viele ${ding} kommen noch bis ${n}?`, `${ding}:`, rest, `Rechne ${n} − ${voll}.`, tage ? `${n} − ${voll} = ${rest}. Zähle von ${teile[start]} aus noch ${rest === 1 ? '1 Tag' : `${rest} Tage`} weiter.` : `${n} − ${voll} = ${rest}. Gesucht ist also die ${rest}. Stelle der Reihe.`, b(voll, n)),
  ]
}
/* Keine Farben: Auf den farbigen Antwort-Knöpfen stünde sonst zum Beispiel «Blau» auf Orange */
const FOLGEN = [
  { vor: 'An einer Kette hängen Anhänger immer in dieser Reihenfolge', ding: 'Anhänger', frage: (n: number) => `Welche Form hat der ${n}. Anhänger?`, teile: ['Stern', 'Herz', 'Mond', 'Blume', 'Fisch', 'Sonne', 'Blatt'] },
  { vor: 'Auf einem langen Band stehen Tiere immer in dieser Reihenfolge', ding: 'Tiere', frage: (n: number) => `Welches ist das ${n}. Tier?`, teile: ['Hund', 'Katze', 'Fuchs', 'Igel', 'Hase', 'Pferd', 'Ente'] },
]
const wiederholt: TErzeuger = (s) => sammle(11300 + s, (z) => {
  if (s === 3) {
    const k = von(z, 4, 6), n = von(z, 90, 400), f = waehle(z, FOLGEN), teile = mische(z, f.teile).slice(0, k), soll = (n % k) - 1, m = Math.floor((n - k) / (10 * k)) * 10 * k
    if (soll < 0 || soll === k - 1 || !m) return null
    const weg = `${n} ÷ ${k} geht ${Math.floor(n / k)}-mal, Rest ${soll + 1}. An der ${soll + 1}. Stelle der Reihe steht: ${teile[soll]}.`, reihe = (i: number) => `${teile[i]} steht an den Stellen ${i + 1}, ${i + 1 + k}, ${i + 1 + 2 * k} und so weiter.`
    const antworten = sortiert([...new Set([soll, k - 1, (soll + 1) % k, ...mische(z, bis(0, k - 1))])].slice(0, 4))
    return {
      schluessel: `${teile}|${n}`, sorte: f.ding, frage: `${f.vor}: ${teile.join(', ')}. Dann beginnt es wieder von vorn. ${f.frage(n)}`, weg,
      wahl: { antworten: antworten.map((i) => ({ text: teile[i], feedback: i === soll ? weg : i === k - 1 ? `${reihe(i)} Liegt ${n} in der ${k}er-Reihe?` : i === soll + 1 ? 'Du bist um eine Stelle verrutscht. Die erste Stelle der Reihe zählt als 1.' : `${reihe(i)} Kommst du so auf ${n}?` })), richtig: antworten.indexOf(soll), tipp: `Teile ${n} durch ${k}. Welcher Rest bleibt?` },
      hinweise: ['Nach wie vielen Bildern beginnt es wieder von vorn?', 'Teile durch diese Anzahl. Der Rest sagt dir, wie weit du noch zählen musst.', `An der Stelle ${m} steht: ${teile[k - 1]}. Wie viele Stellen fehlen noch?`],
      schritte: () => runden(teile, k - 1, n, f.ding),
    }
  }
  const start = von(z, 0, 6), n = s === 1 ? von(z, 8, 20) : von(z, 30, 200), rest = n % 7, soll = (start + n) % 7, heute = WOCHENTAGE[start]
  if (!rest) return null
  const weg = `${n} ÷ 7 geht ${Math.floor(n / 7)}-mal, Rest ${rest}. Von ${heute} aus ${rest === 1 ? '1 Tag' : `${rest} Tage`} weiter ist ${WOCHENTAGE[soll]}.`, m = [140, 70, 28, 14, 7].find((x) => n - x >= 7) ?? 7
  const gemeinsam = {
    schluessel: `${start}|${n}`, frage: `Heute ist ${heute}. Welcher Wochentag ist in ${n} Tagen?`, weg, schritte: () => runden(WOCHENTAGE, start, n, 'Tage'),
    hinweise: ['Nach wie vielen Tagen beginnt es wieder von vorn?', 'Teile durch diese Anzahl. Der Rest sagt dir, wie weit du noch zählen musst.', s === 1 ? `Nach 7 Tagen ist wieder ${heute}.` : `Nach ${m} Tagen ist wieder ${heute}. Wie viele Tage fehlen noch?`] as [string, string, string],
  }
  if (s === 1) return { ...gemeinsam, spiel: { art: 'tRunde', start, n } }
  const antworten = sortiert([...new Set([soll, start, (soll + 6) % 7, (soll + 1) % 7, ...mische(z, bis(0, 6))])].slice(0, 5))
  return {
    ...gemeinsam,
    wahl: { antworten: antworten.map((i) => ({ text: WOCHENTAGE[i], feedback: i === soll ? weg : i === start ? `${heute} ist nach 7, 14, 21 Tagen und so weiter. Liegt ${n} in der 7er-Reihe?` : (i + 1) % 7 === soll ? 'Zähle heute nicht mit. Morgen ist Tag 1.' : 'Prüfe den Rest beim Teilen durch 7. So viele Tage zählst du von heute aus weiter.' })), richtig: antworten.indexOf(soll), tipp: `Teile ${n} durch 7. Welcher Rest bleibt?` },
  }
})

/* ═══════ 4. Es bleibt etwas übrig ═══════ */
/** Name, Name nach «mit», so viele passen in eine Schachtel */
const PACKEN: [string, string, number[]][] = [['Eier', 'Eiern', [4, 6, 10]], ['Farbstifte', 'Farbstiften', [6, 8, 10]], ['Pralinen', 'Pralinen', [5, 6, 8, 9]], ['Tennisbälle', 'Tennisbällen', [4, 5, 6]], ['Muffins', 'Muffins', [4, 6, 9]]]
/** «durch 2, 3, 4 oder 5» */
const oder = (l: number[]) => `${l.slice(0, -1).join(', ')} oder ${l[l.length - 1]}`
const uebrig: TErzeuger = (s) => sammle(11400 + s, (z) => {
  if (s === 1) {
    const [name, mit, groessen] = waehle(z, PACKEN), k = waehle(z, groessen), n = von(z, 20, 60), q = Math.floor(n / k), r = n % k, m = q - 2
    if (!r || q < 3 || q > 8 || r === q || r === m || r === m * k) return null
    const f = fehler(r, [[q, `Das ist die Anzahl voller Schachteln. Gefragt sind die übrigen ${name}.`], [r + k, `Mit ${r + k} ${mit} kannst du noch eine Schachtel füllen.`], [k - r, 'So viele fehlen noch für eine weitere volle Schachtel. Gefragt ist, was übrig bleibt.'], [k, 'Das ist eine volle Schachtel.'], [q * k, `So viele ${name} liegen in den vollen Schachteln. Wie viele bleiben übrig?`]])
    if (verraet(f, r)) return null
    return {
      schluessel: `${name}|${n}|${k}`, frage: `${n} ${name} kommen in Schachteln. In jede Schachtel passen ${k} ${name}. Es werden so viele Schachteln wie möglich gefüllt. Wie viele ${name} bleiben übrig?`,
      spiel: { art: 'tZahlen', schachteln: { name, n, k }, tipp: `Zähle, wie viele ${name} in den vollen Schachteln liegen. Wie viele sind dann noch übrig?`, felder: [{ name: 'Übrig', wert: r, einheit: '', fehler: f }] },
      weg: `${q} ⋅ ${k} = ${q * k} und ${n} − ${q * k} = ${r}.`,
      hinweise: ['Wie viele Schachteln werden ganz voll?', `Suche die grösste Zahl der ${k}er-Reihe, die in ${n} Platz hat.`, m === 1 ? `In einer Schachtel sind ${k} ${name}.` : `In ${m} Schachteln sind ${m * k} ${name}.`],
      schritte: () => [
        zk('Volle Schachteln', `In eine Schachtel passen ${k} ${name}. Wie viele Schachteln werden mit ${n} ${mit} ganz voll?`, 'Schachteln:', q, `Zähle in ${k}er-Schritten, solange du nicht über ${n} kommst.`, `${q} Schachteln werden voll. Für eine weitere reicht es nicht.`, { art: 'schachteln', name, n, k, vorher: 0 }),
        zk('Was ist drin?', `${q} Schachteln sind voll. Wie viele ${name} liegen darin?`, `${name}:`, q * k, `Rechne ${q} ⋅ ${k}.`, `${q} ⋅ ${k} = ${q * k}. Was jetzt noch bis ${n} fehlt, bleibt übrig.`, { art: 'schachteln', name, n, k, vorher: q }),
      ],
    }
  }
  const teiler = sortiert(mische(z, bis(2, 10)).slice(0, s === 2 ? 2 : von(z, 3, 4))), r = von(z, 1, 3), k = kgv(...teiler), n = k + r, lo = Math.floor(n / 10) * 10
  if (r >= teiler[0] || k === teiler[teiler.length - 1] || (s === 2 ? k > 95 || k < 12 || n % 10 === 0 || bis(lo + 1, lo + 9).filter((x) => teiler.every((t) => x % t === r)).length !== 1 : k < 20 || k > 120)) return null
  const [a, b] = teiler, [c, d] = teiler.slice(-2)
  const reihen = s === 2 ? `in der ${a}er- und in der ${b}er-Reihe` : `in allen ${teiler.length === 3 ? 'drei' : 'vier'} Reihen`
  return {
    schluessel: `${teiler}|${r}`, spiel: { art: 'tRest', teiler, rest: r, ...(s === 2 ? { von: lo, bis: lo + 10 } : {}) },
    frage: s === 2 ? `Eine Zahl liegt zwischen ${lo} und ${lo + 10}. Teilst du sie durch ${a}, bleibt der Rest ${r}. Teilst du sie durch ${b}, bleibt auch der Rest ${r}. Wie heisst die Zahl?` : `Teilst du eine Zahl durch ${oder(teiler)}, bleibt immer der Rest ${r}. Wie heisst die kleinste solche Zahl, die grösser als ${r} ist?`,
    weg: `${k} liegt ${reihen}. ${k} + ${r} = ${n}.`,
    hinweise: ['Welche Zahl wäre ohne Rest teilbar?', 'Suche ein gemeinsames Vielfaches. Zähle dann den Rest dazu.', s === 2 ? `Welche Zahl liegt in der ${a}er- und in der ${b}er-Reihe?` : `Suche zuerst nur für die ${c}er- und die ${d}er-Reihe.`],
    schritte: () => [
      zk('Zuerst ohne Rest', s === 2 ? `Ein Punkt hüpft in ${a}er-Schritten, der andere in ${b}er-Schritten. Bei welcher Zahl treffen sie sich zum ersten Mal?` : `Die Punkte hüpfen in ${liste(teiler.map((t) => `${t}er-`))}Schritten. Bei welcher Zahl treffen sich alle zum ersten Mal?`, 'Zahl:', k, `Geh die ${d}er-Reihe durch. Welche Zahl liegt ${reihen}?`, `${k} liegt ${reihen}. Beim Teilen bleibt kein Rest.`, { art: 'huepfen', takte: teiler }),
      wk('Der Rest kommt dazu', `Bei ${k} bleibt kein Rest. Wie kommst du zum Rest ${r}?`, [`${k} + ${r}`, `${k} − ${r}`], `${k} + ${r}`, 'Der Rest ist das, was über die Reihe hinausgeht.', `Du gehst ${r === 1 ? '1 Schritt' : `${r} Schritte`} über ${k} hinaus. So bleibt überall der Rest ${r}.`, { art: 'zwischen', a: k, b: k + a, x: n }),
    ],
  }
})

export const TEILER6: Record<string, TErzeuger> = { 'teiler6-kreise': kreise, 'teiler6-bausteine': bausteine, 'teiler6-runden': wiederholt, 'teiler6-rest': uebrig }
