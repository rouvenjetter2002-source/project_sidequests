/* Winkel, Level 3 (Nebenwinkel, voller Winkel, Scheitelwinkel) und Level 4 (Winkelsumme im Dreieck, Viereck und Vieleck). */
import { mische, von } from './grundStufe1'
import { sammle, eins, inSchritten, spielZahl, winkelBild, wk, zk, type WErzeuger, type WRoh, type Zufall } from './winkelBau'
import { dorthin, dreieckPunkte, ecke, einpassen, gerade, namen, seiten, viereckPunkte, type P, type WBogen, type WFarbe, type WFigur, type WLinie } from './winkelFigur'
import type { WFeld } from './winkelSpiel'

const G = 'αβγδε'
const F: WFarbe[] = ['a', 'b', 'c', 'g']
const plus = (l: number[]) => l.map((x) => `${x}°`).join(' + ')

/* ---------- Winkel zusammenlegen ---------- */
const legen: WErzeuger = (s) => sammle<WRoh>(4100 + s, (z, i) => {
  const ziel = s === 1 ? 180 : s === 2 ? (i % 2 ? 360 : 180) : 360, d = s === 1 ? 10 : 5, n = s === 1 ? 2 : 3
  const schon = s === 3 ? inSchritten(z, 65, 170, 5) : undefined
  const rest = ziel - (schon ?? 0)
  const l = Array.from({ length: n - 1 }, () => inSchritten(z, 25, ziel === 360 && !schon ? 160 : Math.min(150, rest - 30), d))
  const letzte = rest - spielZahl(l)
  if (letzte < 20 || letzte > 170) return null
  l.push(letzte)
  while (l.length < (s === 1 ? 4 : 5)) l.push(inSchritten(z, 25, 160, d))
  if (new Set(l).size !== l.length) return null
  const teile = mische(z, l), loesung = l.slice(0, n).map((x) => teile.indexOf(x)), gut = l.slice(0, n)
  const kreis = winkelBild(0, ziel, { dreh: true, h: 210, d: `${ziel}°` })
  const start = schon ?? gut[0], fehlt = ziel - start
  return {
    spiel: { art: 'wLegen', ziel, teile, loesung, ...(schon ? { schon } : {}), ...(s < 3 ? { anzahl: n } : {}) },
    frage: schon ? `Der graue Winkel von ${schon}° liegt schon da. Ergänze ihn mit Plättchen zu einem vollen Winkel.` : `Wähle ${n === 2 ? 'zwei' : 'drei'} Plättchen, die zusammen einen ${ziel === 180 ? 'gestreckten' : 'vollen'} Winkel ergeben.`,
    weg: `Zum Beispiel ${plus([...(schon ? [schon] : []), ...gut])} = ${ziel}°.`,
    hinweise: [ziel === 180 ? 'Wie viele Grad hat eine gerade Linie?' : 'Wie viele Grad hat eine ganze Drehung?', ziel === 180 ? 'Ein gestreckter Winkel hat 180°.' : 'Ein voller Winkel hat 360°.', schon ? `Rechne zuerst 360° − ${schon}°.` : 'Nimm zuerst ein grosses Plättchen. Rechne aus, was noch fehlt.'],
    schritte: () => [
      zk('Das Ziel', ziel === 180 ? 'Ein gestreckter Winkel besteht aus zwei rechten Winkeln. Wie viele Grad sind das?' : 'Ein voller Winkel besteht aus vier rechten Winkeln. Wie viele Grad sind das?', 'Grad:', ziel, 'Ein rechter Winkel hat 90°.', `${ziel / 90} ⋅ 90 = ${ziel}`, kreis),
      zk('Was fehlt?', `${schon ? 'Der graue Winkel hat' : 'Angenommen, du nimmst zuerst das Plättchen mit'} ${start}°. Wie viele Grad fehlen dann noch?`, 'Es fehlen:', fehlt, `Ziehe ${start} von ${ziel} ab.`, `${ziel} − ${start} = ${fehlt}`, { ...winkelBild(0, start, { h: 210, t: `${start}°` }), ...(() => { const m: P = [150, ziel === 180 ? 140 : 105]; return { linien: [{ a: m, b: dorthin(m, 0, 95) }, { a: m, b: dorthin(m, start, 95) }, ...(ziel === 180 ? [{ a: m, b: dorthin(m, 180, 95) }] : [])], punkte: [{ p: m }], boegen: [{ x: m[0], y: m[1], von: 0, bis: start, r: 44, t: `${start}°`, f: 'g' as const }, { x: m[0], y: m[1], von: start, bis: ziel, r: 44, t: '?', d: `${fehlt}°`, f: 'b' as const }] } })() }),
    ],
  }
})

/** Mehrere Winkel nebeneinander um einen Punkt: auf einer Geraden (180) oder rundherum (360) */
function faecher(l: number[], ganz: 180 | 360, text: (string | undefined)[], loes?: (string | undefined)[], dreh = 0): WFigur {
  const m: P = [170, ganz === 180 && dreh % 180 === 0 ? 160 : 120], linien: WLinie[] = [], boegen: WBogen[] = []
  let w = dreh
  l.forEach((g, i) => { linien.push({ a: m, b: dorthin(m, w, 108) }); boegen.push({ x: m[0], y: m[1], von: w, bis: w + g, r: 42, t: text[i], d: loes?.[i], f: F[i % 4] }); w += g })
  if (ganz === 180) linien.push({ a: m, b: dorthin(m, w, 108) })
  return { b: 340, h: ganz === 180 && dreh % 180 === 0 ? 200 : 240, alt: ganz === 180 ? 'Winkel an einer Geraden' : 'Winkel rund um einen Punkt', linien, boegen, punkte: [{ p: m }] }
}
const rechnen: WErzeuger = (s) => sammle<WRoh>(4200 + s, (z, i) => {
  if (s === 3 && i % 2) {
    /* β ist k-mal so gross wie α */
    const k = von(z, 2, 5), ganz = eins(z, [180, 360] as const), a = ganz === 180 ? von(z, 12, 44) : von(z, 20, 50), rest = ganz - (k + 1) * a
    if (rest < 25 || rest > 170 || k * a > 170) return null
    const l = [rest, a, k * a], zwei = (k + 1) * a, wort = ['doppelt', 'dreimal', 'viermal', 'fünfmal'][k - 2]
    const f = (t: string[], d?: string[]) => faecher(l, ganz, t, d, ganz === 180 ? 0 : 15)
    return {
      spiel: { art: 'wZahlen', figur: f([`${rest}°`, 'α', 'β']), felder: [{ name: 'α', wert: a, tipp: `Rechne zuerst, wie viele Grad α und β zusammen haben. β ist ${k} gleiche Teile, α ist einer.`, fehler: [{ wert: zwei, text: 'So gross sind α und β zusammen.' }, { wert: zwei / k, text: `β besteht aus ${k} Teilen, dazu kommt noch α. Zähle alle Teile.` }] }, { name: 'β', wert: k * a, tipp: `β ist ${wort} so gross wie α.` }] },
      frage: `β ist ${wort} so gross wie α. Wie gross sind α und β?`, weg: `α und β zusammen: ${ganz}° − ${rest}° = ${zwei}°. Das sind ${k + 1} gleiche Teile: α = ${zwei}° : ${k + 1} = ${a}°, β = ${k} ⋅ ${a}° = ${k * a}°.`,
      hinweise: ['Wie viele Grad haben alle drei Winkel zusammen?', ganz === 180 ? 'Winkel an einer Geraden ergeben zusammen 180°.' : 'Winkel rund um einen Punkt ergeben zusammen 360°.', `α ist ein Teil, β sind ${k} gleiche Teile. Rechne zuerst ${ganz}° − ${rest}°.`],
      schritte: () => [zk('Zusammen', `Alle drei Winkel ergeben ${ganz}°. Einer hat ${rest}°. Wie viele Grad haben α und β zusammen?`, 'α und β:', zwei, `Ziehe ${rest} von ${ganz} ab.`, `${ganz} − ${rest} = ${zwei}`, f([`${rest}°`, 'α', 'β'])), zk('Gleiche Teile', `α ist ein Teil. β ist ${wort} so gross. Wie viele gleiche Teile sind das zusammen?`, 'Teile:', k + 1, `β hat ${k} Teile. Dazu kommt α.`, `${k} + 1 = ${k + 1}`, f([`${rest}°`, '1 Teil', `${k} Teile`])), zk('Ein Teil', `${k + 1} Teile haben zusammen ${zwei}°. Wie gross ist ein Teil, also α?`, 'α in Grad:', a, `Teile ${zwei} durch ${k + 1}.`, `${zwei} : ${k + 1} = ${a}`, f([`${rest}°`, '?', 'β'], [`${rest}°`, `${a}°`, 'β']))],
    }
  }
  const ganz: 180 | 360 = s === 1 ? 180 : i % 2 ? 360 : 180, n = s === 1 ? 2 : s === 2 ? (ganz === 180 ? 3 : 3) : 4
  const l = Array.from({ length: n - 1 }, () => (s === 1 ? inSchritten(z, 20, 160, 5) : s === 2 ? inSchritten(z, 25, ganz === 180 ? 100 : 160, 5) : von(z, 35, 130)))
  const x = (s === 3 ? 360 : ganz) - spielZahl(l), g2: 180 | 360 = s === 3 ? 360 : ganz
  if (x < 20 || x > 165 || (s === 1 && x === 90)) return null
  const wo = von(z, 0, n - 1), alle = [...l.slice(0, wo), x, ...l.slice(wo)], summe = spielZahl(l), dreh = g2 === 360 ? inSchritten(z, 0, 90, 15) : 0
  const t = (q: string) => alle.map((y, k) => (k === wo ? q : `${y}°`))
  const falsch = 540 - g2 - summe
  const fehler = [{ wert: summe, text: 'Das ist die Summe der bekannten Winkel. Gefragt ist, was noch fehlt.' }, ...(falsch > 0 ? [{ wert: falsch, text: g2 === 180 ? 'Hier geht es nur um eine gerade Linie, nicht um eine ganze Drehung.' : 'Rund um den Punkt ist es eine ganze Drehung, nicht nur eine gerade Linie.' }] : []), ...(s === 1 ? [{ wert: l[0], text: 'Die beiden Winkel sind nicht gleich gross. Zusammen bilden sie eine gerade Linie.' }] : [])]
  return {
    spiel: { art: 'wZahlen', figur: faecher(alle, g2, t('α'), undefined, dreh), felder: [{ name: 'α', wert: x, fehler: fehler.filter((f) => f.wert !== x), tipp: g2 === 180 ? 'Alle Winkel an der Geraden ergeben zusammen einen gestreckten Winkel.' : 'Alle Winkel rund um den Punkt ergeben zusammen einen vollen Winkel.' }] },
    frage: 'Wie gross ist der Winkel α?', weg: `${g2}° − ${l.map((y) => `${y}°`).join(' − ')} = ${x}°.`,
    hinweise: [g2 === 180 ? 'Was für ein Winkel entsteht, wenn du alle zusammennimmst?' : 'Wie weit drehst du dich, wenn du einmal ganz herumgehst?', g2 === 180 ? (n === 2 ? 'Nebenwinkel ergeben zusammen 180°.' : 'Winkel an einer Geraden ergeben zusammen 180°.') : 'Winkel rund um einen Punkt ergeben zusammen 360°.', n === 2 ? 'Ziehe den bekannten Winkel vom gestreckten Winkel ab.' : 'Zähle zuerst die bekannten Winkel zusammen.'],
    schritte: () => [
      wk('Alle zusammen', g2 === 180 ? 'Alle Winkel zusammen bilden eine gerade Linie. Wie viele Grad sind das?' : 'Alle Winkel zusammen gehen einmal ganz herum. Wie viele Grad sind das?', ['90°', '180°', '360°'], `${g2}°`, 'Ein rechter Winkel hat 90°. Wie viele rechte Winkel passen hinein?', g2 === 180 ? 'Eine gerade Linie hat 180°.' : 'Eine ganze Drehung hat 360°.', faecher(alle, g2, t('α'), undefined, dreh)),
      ...(n > 2 ? [zk('Die bekannten', 'Wie viele Grad haben die bekannten Winkel zusammen?', 'Zusammen:', summe, `Rechne ${l.join(' + ')}.`, `${l.join(' + ')} = ${summe}`, faecher(alle, g2, t('α'), undefined, dreh))] : []),
      zk('Der Rest', `Zusammen sind es ${g2}°. ${summe}° sind bekannt. Wie gross ist α?`, 'α in Grad:', x, `Ziehe ${summe} von ${g2} ab.`, `${g2} − ${summe} = ${x}`, faecher(alle, g2, t('?'), t(`${x}°`), dreh)),
    ],
  }
})

/* ---------- Geraden, die sich kreuzen ---------- */
/** n Geraden durch einen Punkt: 2n Winkel, je zwei gleich gross */
function kreuzung(l: number[], dreh: number, t: (string | undefined)[], d?: (string | undefined)[], farben?: WFarbe[]): WFigur {
  const m: P = [170, 125], w = [dreh]
  l.forEach((g, i) => w.push(w[i] + g))
  l.forEach((_, i) => w.push(w[i] + 180))
  const n = l.length, r = n === 2 ? 40 : 46
  const winkel = [...l, ...l]
  let start = dreh
  return { b: 340, h: 250, alt: `${n === 2 ? 'Zwei' : 'Drei'} Geraden kreuzen sich`, linien: l.map((_, i) => gerade(m, w[i], 118)), punkte: [{ p: m }], boegen: winkel.map((g, i) => { const b: WBogen = { x: m[0], y: m[1], von: start, bis: start + g, r: i % 2 ? r + 5 : r, t: t[i], d: d?.[i], f: farben?.[i] ?? F[i % n] }; start += g; return b }) }
}
const kreuz: WErzeuger = (s) => sammle<WRoh>(4300 + s, (z, i) => {
  if (s === 2) {
    const a = inSchritten(z, 25, 100, 5), b = inSchritten(z, 25, 100, 5), c = 180 - a - b, dreh = inSchritten(z, 0, 150, 15)
    if (c < 25 || new Set([a, b, c]).size < 3) return null
    const t = [`${a}°`, `${b}°`, 'α', 'β', 'γ', undefined], v = (d1: string, d2: string, d3: string) => [`${a}°`, `${b}°`, d1, d2, d3, undefined]
    return {
      spiel: { art: 'wZahlen', figur: kreuzung([a, b, c], dreh, t), felder: [{ name: 'α', wert: c, tipp: `Die Winkel ${a}°, ${b}° und α bilden zusammen eine gerade Linie.`, fehler: [{ wert: a + b, text: 'Das ist die Summe der bekannten Winkel. Gesucht ist, was bis zur geraden Linie fehlt.' }] }, { name: 'β', wert: a, tipp: 'Schau, welcher Winkel genau gegenüber liegt.' }, { name: 'γ', wert: b, tipp: 'Schau, welcher Winkel genau gegenüber liegt.' }] },
      frage: 'Drei Geraden kreuzen sich in einem Punkt. Wie gross sind α, β und γ?', weg: `α = 180° − ${a}° − ${b}° = ${c}°. Gegenüberliegende Winkel sind gleich gross: β = ${a}°, γ = ${b}°.`,
      hinweise: ['Welche Winkel liegen sich genau gegenüber?', 'Scheitelwinkel liegen sich gegenüber und sind gleich gross. Winkel an einer Geraden ergeben 180°.', `Für α: Zähle zuerst ${a}° und ${b}° zusammen.`],
      schritte: () => [wk('Gegenüber', 'Welcher Winkel liegt β genau gegenüber?', [`${a}°`, `${b}°`, 'α'], `${a}°`, 'Verlängere die Schenkel von β über den Punkt hinaus.', 'Scheitelwinkel liegen sich gegenüber und sind gleich gross.', kreuzung([a, b, c], dreh, t, v('α', `${a}°`, 'γ'))), wk('Und γ?', 'Wie gross ist γ?', [`${a}°`, `${b}°`].sort(), `${b}°`, 'Auch γ hat einen Winkel genau gegenüber.', 'γ und sein Gegenüber sind Scheitelwinkel.', kreuzung([a, b, c], dreh, v('α', `${a}°`, 'γ'), v('α', `${a}°`, `${b}°`))), zk('An der Geraden', `${a}°, ${b}° und α bilden zusammen eine gerade Linie. Wie gross ist α?`, 'α in Grad:', c, `Ziehe ${a} und ${b} von 180 ab.`, `180 − ${a} − ${b} = ${c}`, kreuzung([a, b, c], dreh, v('?', `${a}°`, `${b}°`), v(`${c}°`, `${a}°`, `${b}°`)))],
    }
  }
  const a = s === 1 ? inSchritten(z, 25, 155, 5) : von(z, 22, 80), b = 180 - a, dreh = inSchritten(z, 0, 165, 15)
  if (a === 90) return null
  if (s === 1) {
    const N = ['α', 'β', 'γ', 'δ'], t = [`${a}°`, 'β', 'γ', 'δ']
    const neben: WFeld['fehler'] = [{ wert: a, text: 'Dieser Winkel liegt daneben, nicht gegenüber.' }, { wert: 360 - a, text: 'Zusammen bilden die beiden nur eine gerade Linie, keine ganze Drehung.' }]
    return {
      spiel: { art: 'wZahlen', figur: kreuzung([a, b], dreh, t), felder: [{ name: 'β', wert: b, fehler: neben, tipp: 'β und der bekannte Winkel sind Nebenwinkel. Zusammen bilden sie eine gerade Linie.' }, { name: 'γ', wert: a, fehler: [{ wert: b, text: 'Dieser Winkel liegt gegenüber, nicht daneben.' }], tipp: 'γ liegt dem bekannten Winkel genau gegenüber.' }, { name: 'δ', wert: b, fehler: neben, tipp: 'δ liegt β genau gegenüber.' }] },
      frage: 'Zwei Geraden kreuzen sich. Wie gross sind β, γ und δ?', weg: `Nebenwinkel: β = 180° − ${a}° = ${b}°. Scheitelwinkel sind gleich gross: γ = ${a}° und δ = ${b}°.`,
      hinweise: ['Welche Winkel liegen nebeneinander, welche gegenüber?', 'Nebenwinkel ergeben zusammen 180°. Scheitelwinkel liegen sich gegenüber und sind gleich gross.', 'Beginne mit β: Ziehe den bekannten Winkel vom gestreckten Winkel ab.'],
      schritte: () => [zk('Daneben', `β liegt neben dem Winkel von ${a}°. Zusammen bilden sie eine gerade Linie. Wie gross ist β?`, 'β in Grad:', b, `Eine gerade Linie hat 180°. Ziehe ${a} ab.`, `180 − ${a} = ${b}`, kreuzung([a, b], dreh, [`${a}°`, '?', N[2], N[3]], [`${a}°`, `${b}°`, N[2], N[3]])), zk('Gegenüber', `γ liegt neben β. Auch sie bilden zusammen eine gerade Linie, und β hat ${b}°. Wie gross ist γ?`, 'γ in Grad:', a, `Ziehe ${b} von 180 ab.`, `180 − ${b} = ${a}`, kreuzung([a, b], dreh, [`${a}°`, `${b}°`, '?', N[3]], [`${a}°`, `${b}°`, `${a}°`, N[3]])), wk('Die Regel', 'Was gilt für zwei Winkel, die sich gegenüberliegen?', ['Sie sind gleich gross.', 'Sie ergeben zusammen 180°.', 'Einer ist immer grösser.'], 'Sie sind gleich gross.', `Vergleiche γ mit dem Winkel von ${a}°, der gegenüberliegt.`, 'Scheitelwinkel sind gleich gross.', kreuzung([a, b], dreh, [`${a}°`, `${b}°`, `${a}°`, '?'], [`${a}°`, `${b}°`, `${a}°`, `${b}°`]))],
    }
  }
  const summe = i % 2 === 0, d = b - a, t = ['α', 'β', 'γ', 'δ']
  if (!summe && d < 10) return null
  const text = summe ? `α und γ sind zusammen ${2 * a}°. Wie gross sind α und β?` : `β ist um ${d}° grösser als α. Wie gross sind α und β?`
  return {
    spiel: { art: 'wZahlen', figur: kreuzung([a, b], dreh, t), felder: [{ name: 'α', wert: a, tipp: summe ? 'α und γ liegen sich gegenüber. Was weisst du darum über ihre Grösse?' : `α und β ergeben zusammen eine gerade Linie. Nimm den Unterschied von ${d}° zuerst weg.`, fehler: [{ wert: summe ? 2 * a : 90, text: summe ? 'So gross sind α und γ zusammen.' : 'Dann wären α und β gleich gross. β ist aber grösser.' }, { wert: summe ? b : 180 - d, text: summe ? 'So gross ist der Nebenwinkel.' : 'Das ist noch das Doppelte. Teile es auf zwei gleiche Teile auf.' }] }, { name: 'β', wert: b, tipp: 'α und β sind Nebenwinkel. Zusammen bilden sie eine gerade Linie.' }] },
    frage: `Zwei Geraden kreuzen sich. ${text}`, weg: summe ? `α und γ sind gleich gross: α = ${2 * a}° : 2 = ${a}°. Nebenwinkel: β = 180° − ${a}° = ${b}°.` : `Ohne den Unterschied bleiben 180° − ${d}° = ${2 * a}°. Das ist zweimal α: α = ${2 * a}° : 2 = ${a}°, β = ${a}° + ${d}° = ${b}°.`,
    hinweise: [summe ? 'Wie liegen α und γ zueinander?' : 'Was ergeben α und β zusammen?', summe ? 'Scheitelwinkel sind gleich gross. Nebenwinkel ergeben zusammen 180°.' : 'Nebenwinkel ergeben zusammen 180°.', summe ? 'Teile die Summe auf zwei gleich grosse Winkel auf.' : `Rechne zuerst 180° − ${d}°. Dann sind beide Teile gleich gross.`],
    schritte: () => summe
      ? [wk('Gegenüber', 'α und γ liegen sich gegenüber. Was gilt?', ['Sie sind gleich gross.', 'Sie ergeben zusammen 180°.', 'α ist kleiner als γ.'], 'Sie sind gleich gross.', 'α und γ haben denselben Nebenwinkel β.', 'Scheitelwinkel sind gleich gross.', kreuzung([a, b], dreh, t)), zk('Halbieren', `Zusammen sind es ${2 * a}°. Wie gross ist α?`, 'α in Grad:', a, `Teile ${2 * a} durch 2.`, `${2 * a} : 2 = ${a}`, kreuzung([a, b], dreh, ['?', 'β', 'γ', 'δ'], [`${a}°`, 'β', `${a}°`, 'δ'])), zk('Daneben', `α hat ${a}°. Wie gross ist der Nebenwinkel β?`, 'β in Grad:', b, `Ziehe ${a} von 180 ab.`, `180 − ${a} = ${b}`, kreuzung([a, b], dreh, [`${a}°`, '?', `${a}°`, 'δ'], [`${a}°`, `${b}°`, `${a}°`, 'δ']))]
      : [zk('Ohne den Unterschied', `α und β ergeben zusammen 180°. β ist um ${d}° grösser. Wie viel bleibt, wenn du diese ${d}° wegnimmst?`, 'Es bleiben:', 2 * a, `Ziehe ${d} von 180 ab.`, `180 − ${d} = ${2 * a}`, kreuzung([a, b], dreh, t)), zk('Zwei gleiche Teile', `Diese ${2 * a}° sind zweimal α. Wie gross ist α?`, 'α in Grad:', a, `Teile ${2 * a} durch 2.`, `${2 * a} : 2 = ${a}`, kreuzung([a, b], dreh, ['?', 'β', 'γ', 'δ'], [`${a}°`, 'β', 'γ', 'δ'])), zk('Und β?', `β ist um ${d}° grösser als α. Wie gross ist β?`, 'β in Grad:', b, `Zähle ${d} zu α dazu.`, `${a} + ${d} = ${b}`, kreuzung([a, b], dreh, [`${a}°`, '?', 'γ', 'δ'], [`${a}°`, `${b}°`, 'γ', 'δ']))],
  }
})

const paare: WErzeuger = (s) => sammle<WRoh>(4400 + s, (z, i) => {
  const dreh = inSchritten(z, 0, 170, 10)
  const REGEL_S = 'Scheitelwinkel liegen sich genau gegenüber.', REGEL_N = 'Nebenwinkel liegen nebeneinander und bilden zusammen eine gerade Linie.'
  const n = s === 1 ? 2 : 3, l = n === 2 ? (() => { const a = inSchritten(z, 35, 145, 5); return [a, 180 - a] })() : (() => { const a = inSchritten(z, 35, 90, 5), b = inSchritten(z, 35, 90, 5); return [a, b, 180 - a - b] })()
  if (l[n - 1] < 35 || new Set(l).size < n) return null
  const m = von(z, 0, 2 * n - 1), text = Array.from({ length: 2 * n }, (_, k) => (k === m ? 'α' : undefined))
  const f = kreuzung(l, dreh, text, undefined, text.map((x) => (x ? 'b' : 'a'))), ziele = text.map((_, k) => k).filter((k) => k !== m)
  const gegen = (m + n) % (2 * n), r = (k: number) => (m + k + 2 * n) % (2 * n)
  const neu = (k: number[]): WFigur => ({ ...f, boegen: f.boegen!.map((b, x) => (x === m ? b : k.includes(x) ? { ...b, neu: true } : { ...b, neu: false, r: 0.1 })).filter((b) => b.r !== 0.1) })
  const scheitelSchritt = wk('Gegenüber', `Welche Linien begrenzen den Winkel genau gegenüber von α?`, ['dieselben Geraden wie α', 'nur eine der Geraden von α', 'ganz andere Geraden'], 'dieselben Geraden wie α', 'Verlängere beide Schenkel von α über den Punkt hinaus.', REGEL_S, neu([gegen]))
  if (s === 1 && i % 2) return {
    spiel: { art: 'wTippen', figur: f, was: 'winkel', ziele, richtig: [[r(1), r(-1)].sort()], zuWenig: 'Es gibt noch einen zweiten.', falsch: 'Dieser Winkel liegt α gegenüber, nicht daneben.' },
    frage: 'Tippe auf beide Nebenwinkel von α.', weg: `${REGEL_N} Es gibt links und rechts von α je einen.`, hinweise: ['Welche Winkel haben mit α einen Schenkel gemeinsam?', REGEL_N, 'Suche auf beiden Seiten von α.'],
    schritte: () => [wk('Daneben', 'Was bilden α und ein Nebenwinkel zusammen?', ['einen rechten Winkel', 'eine gerade Linie', 'eine ganze Drehung'], 'eine gerade Linie', 'Schau auf die Gerade, die beide Winkel begrenzt.', REGEL_N, neu([r(1)]))],
  }
  if (s === 1 || (s === 2 && i % 2)) return {
    spiel: { art: 'wTippen', figur: f, was: 'winkel', ziele, richtig: [[gegen]], zuWenig: 'Tippe genau einen Winkel an.', falsch: 'Dieser Winkel liegt α nicht genau gegenüber.' },
    frage: 'Tippe auf den Scheitelwinkel von α.', weg: `${REGEL_S} Er wird von denselben Geraden gebildet wie α.`, hinweise: ['Was liegt auf der anderen Seite des Punkts?', REGEL_S, 'Verlängere beide Schenkel von α über den Punkt hinaus.'],
    schritte: () => [scheitelSchritt],
  }
  if (s === 2) {
    const k = m % n, sum = `${l[k]}°`
    const f2 = { ...f, boegen: f.boegen!.map((b, x) => (x === m ? { ...b, t: sum } : b)) }
    return {
      spiel: { art: 'wTippen', figur: f2, was: 'winkel', ziele, richtig: [[gegen]], zuWenig: 'Tippe genau einen Winkel an.', falsch: 'Dieser Winkel ist nicht gleich gross. Er liegt nicht genau gegenüber.' },
      frage: `Welcher Winkel hat sicher auch ${sum}? Tippe ihn an.`, weg: `Scheitelwinkel sind gleich gross. Der Winkel genau gegenüber hat auch ${sum}.`, hinweise: ['Welcher Winkel wird von denselben zwei Geraden gebildet?', 'Scheitelwinkel liegen sich gegenüber und sind gleich gross.', 'Verlängere beide Schenkel des bekannten Winkels über den Punkt hinaus.'],
      schritte: () => [wk('Gleich gross', 'Welche Winkel sind an einer Kreuzung immer gleich gross?', ['Winkel, die sich gegenüberliegen', 'Winkel, die nebeneinander liegen', 'alle Winkel'], 'Winkel, die sich gegenüberliegen', 'Drehe die Kreuzung in Gedanken um einen halben Kreis. Was passt aufeinander?', 'Scheitelwinkel sind gleich gross.', { ...neu([gegen]), boegen: neu([gegen]).boegen!.map((b) => (b.t ? { ...b, t: sum } : { ...b, d: sum, t: ' ' })) })],
    }
  }
  /* Schwer: zwei Winkel, die mit α eine gerade Linie ergeben. Gegenüberliegende sind gleich gross, darum gibt es vier Lösungen */
  const zwei = i % 2 === 0
  if (!zwei) {
    const nb = r(1), fz = { ...f, boegen: f.boegen!.map((b, x) => (x === nb ? { ...b, t: 'β', f: 'c' as const } : b)) }, soll = [gegen, r(1 + n)].sort()
    return {
      spiel: { art: 'wTippen', figur: fz, was: 'winkel', ziele: ziele.filter((k) => k !== nb), richtig: [soll], zuWenig: 'Es gibt noch einen. Denke an α und an β.', falsch: 'Dieser Winkel liegt weder α noch β genau gegenüber.' },
      frage: 'Tippe auf alle Winkel, die sicher gleich gross sind wie α oder wie β.', weg: 'Scheitelwinkel sind gleich gross. Gegenüber von α und gegenüber von β liegt je einer.',
      hinweise: ['Was liegt α gegenüber, und was liegt β gegenüber?', 'Scheitelwinkel liegen sich gegenüber und sind gleich gross.', 'Verlängere zuerst beide Schenkel von α über den Punkt hinaus.'],
      schritte: () => [scheitelSchritt],
    }
  }
  const richtig = [r(1), r(1 + n)].flatMap((x) => [r(2), r(2 + n)].map((y) => [x, y].sort()))
  return {
    spiel: { art: 'wTippen', figur: f, was: 'winkel', ziele, richtig, zuWenig: 'Es braucht zwei Winkel.', falsch: 'Diese Winkel ergeben mit α nicht 180°. Achte darauf, dass du nicht zweimal denselben nimmst.' },
    frage: 'Tippe auf zwei Winkel, die zusammen mit α genau 180° ergeben.', weg: 'Zum Beispiel die zwei Winkel, die neben α folgen: Zusammen bilden die drei eine gerade Linie.',
    hinweise: ['Wo siehst du eine gerade Linie?', 'Winkel an einer Geraden ergeben zusammen 180°.', 'Beginne bei α und gehe rundherum weiter, bis du bei einer geraden Linie ankommst.'],
    schritte: () => [wk('Die Gerade', 'Drei Winkel liegen nebeneinander an einer Geraden. Wie gross sind sie zusammen?', ['90°', '180°', '360°'], '180°', 'Eine gerade Linie besteht aus zwei rechten Winkeln.', 'Winkel an einer Geraden ergeben zusammen 180°.', neu([r(1), r(2)]))],
  }
})
export const WINKEL3 = { 'winkel3-legen': legen, 'winkel3-rechnen': rechnen, 'winkel3-kreuzung': kreuz, 'winkel3-paare': paare }

/* ═══════ Level 4 ═══════ */
const dreieckFigur = (l: P[], t: (string | undefined)[], x: { d?: (string | undefined)[]; recht?: number; ecken?: string; extra?: Partial<WFigur>; h?: number; r?: number } = {}): WFigur => ({
  b: 340, h: x.h ?? 230, alt: l.length === 3 ? 'Dreieck' : l.length === 4 ? 'Viereck' : 'Vieleck', linien: [...seiten(l), ...(x.extra?.linien ?? [])],
  boegen: [...l.map((_, i) => ecke(l, i, { r: x.r ?? 36, t: t[i], d: x.d?.[i], f: t[i] && !/\d/.test(t[i]!) ? 'b' as const : 'a' as const, ...(x.recht === i ? { recht: true } : {}) })), ...(x.extra?.boegen ?? [])], punkte: x.ecken ? namen(l, x.ecken) : [],
})
const mitWert = (t: (string | undefined)[], i: number, w: string) => t.map((x, k) => (k === i ? w : x))

const dreieck: WErzeuger = (s) => sammle<WRoh>(4500 + s, (z, i) => {
  const dreh = 30 * von(z, 0, 11)
  if (s === 3 && i % 2 === 0) {
    const a = von(z, 28, 85), b = von(z, 35, 100), c = 180 - a - b, aus = 180 - b
    if (c < 25 || a === c || b === 90) return null
    const l = dreieckPunkte(a, b, 0, 280, 230, 30), t = [`${a}°`, 'β', 'γ'], ende = dorthin(l[1], 0, 62)
    const f = (tt: string[], d?: string[]) => dreieckFigur(l, tt, { d, extra: { linien: [{ a: l[1], b: ende }], boegen: [{ x: l[1][0], y: l[1][1], von: 0, bis: aus, r: 24, t: `${aus}°`, f: 'g' }] } })
    return {
      spiel: { art: 'wZahlen', figur: f(t), felder: [{ name: 'β', wert: b, tipp: `β und der graue Winkel von ${aus}° sind Nebenwinkel.`, fehler: [{ wert: aus, text: 'Der graue Winkel liegt ausserhalb des Dreiecks. β ist der Winkel innen.' }] }, { name: 'γ', wert: c, tipp: 'Die drei Winkel im Dreieck ergeben zusammen 180°.', fehler: [{ wert: a + b, text: 'Das ist die Summe der beiden anderen Winkel.' }] }] },
      frage: 'Eine Seite des Dreiecks ist verlängert. Wie gross sind β und γ?', weg: `Nebenwinkel: β = 180° − ${aus}° = ${b}°. Winkelsumme: γ = 180° − ${a}° − ${b}° = ${c}°.`,
      hinweise: ['Welche zwei Winkel liegen nebeneinander an einer Geraden?', 'Nebenwinkel ergeben 180°. Die drei Winkel im Dreieck ergeben auch 180°.', 'Rechne zuerst β aus. Dafür brauchst du nur den grauen Winkel.'],
      schritte: () => [zk('Der Nebenwinkel', `Der graue Winkel hat ${aus}°. Er und β bilden eine gerade Linie. Wie gross ist β?`, 'β in Grad:', b, `Ziehe ${aus} von 180 ab.`, `180 − ${aus} = ${b}`, f([t[0], '?', 'γ'], [t[0], `${b}°`, 'γ'])), zk('Zwei zusammen', `Im Dreieck kennst du jetzt ${a}° und ${b}°. Wie viel ist das zusammen?`, 'Zusammen:', a + b, 'Zähle die beiden Winkel zusammen.', `${a} + ${b} = ${a + b}`, f([t[0], `${b}°`, 'γ'])), zk('Der dritte Winkel', 'Alle drei Winkel im Dreieck ergeben 180°. Wie gross ist γ?', 'γ in Grad:', c, `Ziehe ${a + b} von 180 ab.`, `180 − ${a + b} = ${c}`, f([t[0], `${b}°`, '?'], [t[0], `${b}°`, `${c}°`]))],
    }
  }
  if (s === 3) {
    const k = von(z, 2, 4), a = von(z, 14, 48), b = k * a, c = 180 - a - b, wort = ['doppelt', 'dreimal', 'viermal'][k - 2]
    if (c < 20 || c > 130 || b > 130) return null
    const l = dreieckPunkte(a, b, dreh, 340, 230, 34), rest = a + b
    return {
      spiel: { art: 'wZahlen', figur: dreieckFigur(l, ['α', 'β', `${c}°`]), felder: [{ name: 'α', wert: a, tipp: `Rechne zuerst, wie gross α und β zusammen sind. Das sind ${k + 1} gleiche Teile.`, fehler: [{ wert: rest, text: 'So gross sind α und β zusammen.' }, { wert: rest / k, text: 'Zähle alle Teile: die von β und den einen von α.' }] }, { name: 'β', wert: b, tipp: `β ist ${wort} so gross wie α.` }] },
      frage: `Im Dreieck ist β ${wort} so gross wie α. Wie gross sind α und β?`, weg: `α und β zusammen: 180° − ${c}° = ${rest}°. Das sind ${k + 1} gleiche Teile: α = ${rest}° : ${k + 1} = ${a}°, β = ${k} ⋅ ${a}° = ${b}°.`,
      hinweise: ['Wie viele Grad bleiben für α und β zusammen?', 'Die drei Winkel im Dreieck ergeben zusammen 180°.', `α ist ein Teil, β sind ${k} gleiche Teile. Rechne zuerst 180° − ${c}°.`],
      schritte: () => [zk('Zusammen', `Die drei Winkel ergeben 180°. Einer hat ${c}°. Wie viele Grad haben α und β zusammen?`, 'α und β:', rest, `Ziehe ${c} von 180 ab.`, `180 − ${c} = ${rest}`, dreieckFigur(l, ['α', 'β', `${c}°`])), zk('Gleiche Teile', `α ist ein Teil, β ist ${wort} so gross. Wie viele gleiche Teile sind das zusammen?`, 'Teile:', k + 1, `β hat ${k} Teile. Dazu kommt α.`, `${k} + 1 = ${k + 1}`, dreieckFigur(l, ['α', 'β', `${c}°`])), zk('Ein Teil', `${k + 1} Teile haben zusammen ${rest}°. Wie gross ist α?`, 'α in Grad:', a, `Teile ${rest} durch ${k + 1}.`, `${rest} : ${k + 1} = ${a}`, dreieckFigur(l, ['?', 'β', `${c}°`], { d: [`${a}°`, 'β', `${c}°`] }))],
    }
  }
  const recht = s === 2 && i % 2 === 0
  const a = recht ? 90 : s === 1 ? inSchritten(z, 25, 110, 5) : von(z, 24, 110), b = s === 1 ? inSchritten(z, 25, 100, 5) : von(z, 24, 75), c = 180 - a - b
  if (c < 22 || (!recht && (a === 90 || b === 90))) return null
  const l = dreieckPunkte(a, b, dreh), wo = recht ? 1 + von(z, 0, 1) : von(z, 0, 2), w = [a, b, c], x = w[wo], N = 'αβγ'[wo], bekannt = w.filter((_, k) => k !== wo)
  const t = w.map((y, k) => (k === wo ? N : recht && k === 0 ? undefined : `${y}°`)), summe = 180 - x
  const f = (tt = t, d?: (string | undefined)[]) => dreieckFigur(l, tt, { d, ...(recht ? { recht: 0 } : {}) })
  return {
    spiel: { art: 'wZahlen', figur: f(), felder: [{ name: N, wert: x, tipp: 'Die drei Winkel im Dreieck ergeben zusammen 180°.', fehler: [{ wert: summe, text: 'Das ist die Summe der beiden anderen Winkel. Gefragt ist der dritte.' }, { wert: 360 - summe, text: 'Im Dreieck ergeben die Winkel zusammen nur 180°, nicht 360°.' }, ...(recht ? [{ wert: 180 - bekannt[1], text: 'Das Zeichen im Winkel bedeutet: Er ist recht. Auch er gehört dazu.' }] : [])].filter((q) => q.wert !== x) }] },
    frage: `Wie gross ist der Winkel ${N} im Dreieck?`, weg: `180° − ${bekannt.map((y) => `${y}°`).join(' − ')} = ${x}°.`,
    hinweise: [recht ? 'Was bedeutet das kleine Quadrat im Winkel?' : 'Reisse in Gedanken die drei Ecken ab und lege sie nebeneinander. Was entsteht?', 'Die drei Winkel im Dreieck ergeben zusammen 180°.', recht ? `Zähle den rechten Winkel und die ${bekannt[1]}° zusammen.` : 'Zähle zuerst die beiden bekannten Winkel zusammen.'],
    schritte: () => [
      wk('Drei Ecken', 'Hier liegen die drei Ecken des Dreiecks nebeneinander. Wie viele Grad sind es zusammen?', ['90°', '180°', '360°'], '180°', 'Die drei Ecken bilden zusammen eine gerade Linie.', 'In jedem Dreieck ergeben die Winkel zusammen 180°.', faecher(w, 180, w.map((y, k) => (k === wo ? N : `${y}°`)))),
      zk('Zwei zusammen', recht ? `Der rechte Winkel hat 90°, der andere ${bekannt[1]}°. Wie viel ist das zusammen?` : `Du kennst ${bekannt[0]}° und ${bekannt[1]}°. Wie viel ist das zusammen?`, 'Zusammen:', summe, 'Zähle die beiden Winkel zusammen.', `${bekannt.join(' + ')} = ${summe}`, f()),
      zk('Der dritte Winkel', `Alle drei ergeben 180°. ${summe}° sind schon weg. Wie gross ist ${N}?`, `${N} in Grad:`, x, `Ziehe ${summe} von 180 ab.`, `180 − ${summe} = ${x}`, f(mitWert(t, wo, '?') as string[], mitWert(t, wo, `${x}°`))),
    ],
  }
})

const abreissen: WErzeuger = (s) => sammle<WRoh>(4600 + s, (z) => {
  const wurf = () => (s === 1 ? inSchritten(z, 20, 120, 10) : s === 2 ? inSchritten(z, 20, 125, 5) : von(z, 18, 130))
  const a = wurf(), b = wurf(), c = 180 - a - b
  if (c < 18 || c > 140) return null
  const l = [a, b, c]
  while (l.length < s + 3) l.push(wurf())
  if (new Set(l).size !== l.length) return null
  const teile = mische(z, l), loesung = l.slice(0, 3).map((x) => teile.indexOf(x))
  let anzahl = 0
  teile.forEach((x, i) => teile.forEach((y, j) => teile.forEach((w, k) => { if (i < j && j < k && x + y + w === 180) anzahl++ })))
  if (anzahl !== 1) return null
  return {
    spiel: { art: 'wLegen', ziel: 180, teile, loesung, anzahl: 3 }, frage: 'Drei dieser Ecken stammen vom selben Dreieck. Welche? Lege sie aneinander.', weg: `${plus(l.slice(0, 3))} = 180°.`,
    hinweise: ['Was entsteht, wenn du alle drei Ecken eines Dreiecks nebeneinanderlegst?', 'Die drei Winkel eines Dreiecks ergeben zusammen 180°.', 'Nimm zwei Ecken und rechne aus, was bis 180° fehlt. Gibt es diese Ecke?'],
    schritte: () => [
      wk('Ecken abreissen', 'Die drei Ecken eines Dreiecks liegen nebeneinander. Was entsteht?', ['eine gerade Linie', 'ein rechter Winkel', 'ein ganzer Kreis'], 'eine gerade Linie', 'Schau auf den ersten und den letzten Schenkel.', 'Zusammen sind es immer 180°.', faecher([50, 60, 70], 180, [undefined, undefined, undefined])),
      zk('Was fehlt?', `Angenommen, du nimmst ${a}° und ${b}°. Wie viele Grad fehlen bis 180°?`, 'Es fehlen:', c, `Ziehe beide Zahlen von 180 ab.`, `180 − ${a} − ${b} = ${c}`, faecher([a, b, c], 180, [`${a}°`, `${b}°`, '?'], [`${a}°`, `${b}°`, `${c}°`])),
      wk('Gibt es sie?', `Gesucht ist eine Ecke mit ${c}°. Liegt sie bei den Karten?`, ['ja', 'nein'], 'ja', `Suche die Zahl ${c}: ${teile.map((x) => `${x}°`).join(', ')}.`, `Ja: ${plus([a, b, c])} = 180°.`),
    ],
  }
})

const viereck: WErzeuger = (s) => sammle<WRoh>(4700 + s, (z, i) => {
  if (s === 2 && i % 2) {
    const a = inSchritten(z, 40, 140, 5), b = 180 - a
    if (Math.abs(a - 90) < 10) return null
    const l = viereckPunkte(a, b, a, eins(z, [0.6, 0.7]), 15 * von(z, 0, 3))
    if (!l) return null
    const f = (t: string[], d?: string[]) => dreieckFigur(l, t, { d }), t = [`${a}°`, 'β', 'γ', 'δ']
    return {
      spiel: { art: 'wZahlen', figur: f(t), felder: [{ name: 'β', wert: b, tipp: 'Zwei Winkel nebeneinander ergeben im Parallelogramm zusammen 180°.', fehler: [{ wert: a, text: 'Gleich gross sind nur die Winkel, die sich gegenüberliegen.' }] }, { name: 'γ', wert: a, tipp: 'γ liegt dem bekannten Winkel gegenüber.' }, { name: 'δ', wert: b, tipp: 'δ liegt β gegenüber.' }] },
      frage: 'Das ist ein Parallelogramm. Wie gross sind β, γ und δ?', weg: `Gegenüberliegende Winkel sind gleich gross: γ = ${a}°. Für β und δ bleiben 360° − 2 ⋅ ${a}° = ${2 * b}°, also je ${b}°.`,
      hinweise: ['Drehe das Parallelogramm in Gedanken um einen halben Kreis. Welche Ecken passen aufeinander?', 'Gegenüberliegende Winkel sind gleich gross. Alle vier ergeben zusammen 360°.', 'Beginne mit γ. Rechne dann aus, was für β und δ übrig bleibt.'],
      schritte: () => [wk('Gegenüber', 'Welcher Winkel ist gleich gross wie der bekannte?', ['β', 'γ', 'δ'], 'γ', 'Im Parallelogramm sind die gegenüberliegenden Winkel gleich gross.', 'Gegenüberliegende Winkel sind gleich gross.', f(t, [t[0], 'β', `${a}°`, 'δ'])), zk('Der Rest', `Zwei Winkel haben je ${a}°. Alle vier ergeben 360°. Wie viele Grad bleiben für β und δ zusammen?`, 'β und δ:', 2 * b, `Ziehe zweimal ${a} von 360 ab.`, `360 − 2 ⋅ ${a} = ${2 * b}`, f([t[0], 'β', `${a}°`, 'δ'])), zk('Halbieren', `β und δ sind gleich gross und haben zusammen ${2 * b}°. Wie gross ist β?`, 'β in Grad:', b, `Teile ${2 * b} durch 2.`, `${2 * b} : 2 = ${b}`, f([t[0], '?', `${a}°`, 'δ'], [t[0], `${b}°`, `${a}°`, `${b}°`]))],
    }
  }
  const gleich = s === 3
  const wurf = () => (s === 1 ? inSchritten(z, 60, 130, 10) : von(z, 50, 135))
  const a = wurf(), b = wurf(), g = gleich ? wurf() : wurf(), w = gleich ? [a, b, g, b] : [a, b, g, 360 - a - b - g]
  if (gleich && a + 2 * b + g !== 360) { w[2] = 360 - a - 2 * b; if (w[2] < 45 || w[2] > 140 || w[2] === a || Math.abs(a - b) < 6) return null }
  if (w[3] < 45 || w[3] > 145) return null
  const l = viereckPunkte(w[0], w[1], w[2], gleich ? 1 : eins(z, [0.7, 0.85, 1]), 15 * von(z, 0, 5))
  if (!l) return null
  if (gleich) {
    const c = w[2], zwei = 2 * b, t = [`${a}°`, 'β', `${c}°`, 'δ'], f = (tt: string[], d?: string[]) => dreieckFigur(l, tt, { d })
    return {
      spiel: { art: 'wZahlen', figur: f(t), felder: [{ name: 'β', wert: b, tipp: 'Rechne zuerst, was für β und δ zusammen übrig bleibt.', fehler: [{ wert: zwei, text: 'So gross sind β und δ zusammen.' }, { wert: a + c, text: 'Das ist die Summe der bekannten Winkel.' }] }] },
      frage: 'Im Viereck sind β und δ gleich gross. Wie gross ist β?', weg: `β und δ zusammen: 360° − ${a}° − ${c}° = ${zwei}°. Also β = ${zwei}° : 2 = ${b}°.`,
      hinweise: ['Wie viele Grad haben alle vier Winkel zusammen?', 'Die vier Winkel im Viereck ergeben zusammen 360°.', `Zähle zuerst ${a}° und ${c}° zusammen.`],
      schritte: () => [zk('Die bekannten', `Wie viel sind ${a}° und ${c}° zusammen?`, 'Zusammen:', a + c, 'Zähle die beiden Winkel zusammen.', `${a} + ${c} = ${a + c}`, f(t)), zk('Der Rest', 'Alle vier Winkel ergeben 360°. Wie viele Grad bleiben für β und δ?', 'β und δ:', zwei, `Ziehe ${a + c} von 360 ab.`, `360 − ${a + c} = ${zwei}`, f(t)), zk('Halbieren', `β und δ sind gleich gross. Wie gross ist β?`, 'β in Grad:', b, `Teile ${zwei} durch 2.`, `${zwei} : 2 = ${b}`, f([t[0], '?', t[2], 'δ'], [t[0], `${b}°`, t[2], `${b}°`]))],
    }
  }
  const wo = von(z, 0, 3), x = w[wo], N = G[wo], bekannt = w.filter((_, k) => k !== wo), summe = 360 - x, t = w.map((y, k) => (k === wo ? N : `${y}°`))
  const j = (wo + 1) % 4
  const diag: WLinie[] = [{ a: l[j], b: l[(j + 2) % 4], s: 'bunt', neu: true }]
  return {
    spiel: { art: 'wZahlen', figur: dreieckFigur(l, t), felder: [{ name: N, wert: x, tipp: 'Die vier Winkel im Viereck ergeben zusammen 360°.', fehler: [{ wert: summe, text: 'Das ist die Summe der drei anderen Winkel. Gefragt ist der vierte.' }] }] },
    frage: `Wie gross ist der Winkel ${N} im Viereck?`, weg: `360° − ${bekannt.map((y) => `${y}°`).join(' − ')} = ${x}°.`,
    hinweise: ['Teile das Viereck mit einer Diagonale. Was für Figuren entstehen?', 'Ein Viereck besteht aus zwei Dreiecken. Seine Winkel ergeben zusammen 360°.', 'Zähle zuerst die drei bekannten Winkel zusammen.'],
    schritte: () => [zk('Zwei Dreiecke', 'Eine Diagonale teilt das Viereck in zwei Dreiecke. Jedes hat 180°. Wie viele Grad hat das ganze Viereck?', 'Winkelsumme:', 360, 'Rechne zweimal 180.', '2 ⋅ 180 = 360', { b: 340, h: 230, alt: 'Viereck mit Diagonale', linien: [...seiten(l), ...diag] }), zk('Die bekannten', 'Wie viel sind die drei bekannten Winkel zusammen?', 'Zusammen:', summe, `Rechne ${bekannt.join(' + ')}.`, `${bekannt.join(' + ')} = ${summe}`, dreieckFigur(l, t)), zk('Der vierte Winkel', `Alle vier ergeben 360°. Wie gross ist ${N}?`, `${N} in Grad:`, x, `Ziehe ${summe} von 360 ab.`, `360 − ${summe} = ${x}`, dreieckFigur(l, mitWert(t, wo, '?'), { d: mitWert(t, wo, `${x}°`) }))],
  }
})

const VIELECK: Record<number, string> = { 5: 'Fünfeck', 6: 'Sechseck', 7: 'Siebeneck', 8: 'Achteck', 9: 'Neuneck', 10: 'Zehneck', 12: 'Zwölfeck' }
/** Ein rundes, leicht unregelmässiges Vieleck */
function vieleckPunkte(z: Zufall | null, n: number, dreh: number, h = 250, rand = 34): P[] {
  const w = Array.from({ length: n }, (_, i) => 90 + dreh - (360 / n) * i + (z ? von(z, -Math.floor(70 / n), Math.floor(70 / n)) : 0))
  return einpassen(w.map((x) => dorthin([0, 0], x, 100)), 340, h, rand)
}
const winkelVon = (l: P[], i: number) => { const b = ecke(l, i); return b.bis - b.von }
const zerlegen: WErzeuger = (s) => sammle<WRoh>(4800 + s, (z, i) => {
  const anteil = (n: number) => `${n - 2} ⋅ 180 = ${(n - 2) * 180}`
  if (s === 1) {
    const n = von(z, 5, 10), l = vieleckPunkte(z, n, inSchritten(z, 0, 60, 10)), N = VIELECK[n], sum = (n - 2) * 180
    const zu = l.slice(2, n - 1), f: WFigur = { b: 340, h: 250, alt: N, linien: seiten(l), punkte: namen(l, 'ABCDEFGHIJ') }
    const mitDiagonalen = (neu: boolean): WFigur => ({ ...f, linien: [...f.linien!, ...zu.map((p): WLinie => ({ a: l[0], b: p, s: 'bunt', ...(neu ? { neu } : {}) }))] })
    const nurZaehlen = [zk('Diagonalen', `Von A aus gehen die Diagonalen zu allen Ecken, die nicht neben A liegen. Wie viele sind das im ${N}?`, 'Diagonalen:', n - 3, `Das ${N} hat ${n} Ecken. A selbst und die zwei Nachbarn zählen nicht.`, `${n} − 3 = ${n - 3}`, mitDiagonalen(true)), zk('Dreiecke', 'Wie viele Dreiecke sind entstanden?', 'Dreiecke:', n - 2, 'Zähle die Flächen zwischen den Linien.', `Es sind ${n - 2} Dreiecke.`, mitDiagonalen(false))]
    if (i % 2) return {
      spiel: { art: 'wZahlen', figur: { ...f, punkte: [f.punkte![0]] }, ziehen: { von: l[0], zu }, felder: [{ name: 'Diagonalen', wert: n - 3, einheit: '', tipp: 'Ziehe von A aus eine Linie zu jeder Ecke, die nicht neben A liegt. Zähle die Linien.', fehler: [{ wert: n - 2, text: 'So viele Dreiecke sind es. Gefragt sind die Linien dazwischen.' }, { wert: n - 1, text: 'Zu den zwei Nachbarn von A führen Seiten, keine Diagonalen.' }] }, { name: 'Dreiecke', wert: n - 2, einheit: '', tipp: 'Zähle die Flächen zwischen den Linien.', fehler: [{ wert: n, text: 'So viele Ecken sind es. Gefragt sind die Dreiecke.' }] }] },
      frage: `Ziehe im ${N} alle Diagonalen von A aus. Wie viele Diagonalen sind es, und wie viele Dreiecke entstehen?`, weg: `Es sind ${n - 3} Diagonalen und ${n - 2} Dreiecke.`,
      hinweise: ['Zu welchen Ecken kannst du von A aus eine Linie durch die Figur ziehen?', 'Zu den zwei Nachbarn von A führen Seiten. Sie zählen nicht als Diagonalen.', 'Beginne mit der übernächsten Ecke und gehe rundherum.'],
      schritte: () => nurZaehlen,
    }
    return {
      spiel: { art: 'wZahlen', figur: { ...f, punkte: [f.punkte![0]] }, ziehen: { von: l[0], zu }, felder: [{ name: 'Dreiecke', wert: n - 2, einheit: '', tipp: 'Ziehe von A aus alle Diagonalen. Zähle dann die Dreiecke.', fehler: [{ wert: n - 3, text: 'So viele Diagonalen sind es. Gefragt sind die Dreiecke dazwischen.' }, { wert: n, text: 'So viele Ecken sind es. Gefragt sind die Dreiecke.' }] }, { name: 'Winkelsumme', wert: sum, tipp: 'Jedes Dreieck hat 180°. Nimm das mal die Anzahl Dreiecke.', fehler: [{ wert: n * 180, text: 'Rechne mit der Anzahl Dreiecke, nicht mit der Anzahl Ecken.' }, { wert: 360, text: '360° gilt für das Viereck.' }] }] },
      frage: `Zerlege das ${N} von A aus in Dreiecke. Wie viele gibt es, und wie gross ist die Winkelsumme?`, weg: `Es sind ${n - 2} Dreiecke. Winkelsumme: ${n - 2} ⋅ 180° = ${sum}°.`,
      hinweise: ['Zu welchen Ecken kannst du von A aus eine Linie ziehen?', 'Jedes Dreieck hat eine Winkelsumme von 180°.', 'Zähle zuerst die Dreiecke und rechne dann mal 180.'],
      schritte: () => [zk('Diagonalen', `Von A aus gehen die Diagonalen zu allen Ecken, die nicht neben A liegen. Wie viele sind das im ${N}?`, 'Diagonalen:', n - 3, `Das ${N} hat ${n} Ecken. A selbst und die zwei Nachbarn zählen nicht.`, `${n} − 3 = ${n - 3}`, { ...f, linien: [...f.linien!, ...zu.map((p): WLinie => ({ a: l[0], b: p, s: 'bunt', neu: true }))] }), zk('Dreiecke', 'Wie viele Dreiecke sind entstanden?', 'Dreiecke:', n - 2, 'Zähle die Flächen zwischen den Linien.', `Es sind ${n - 2} Dreiecke.`, { ...f, linien: [...f.linien!, ...zu.map((p): WLinie => ({ a: l[0], b: p, s: 'bunt' }))] }), zk('Winkelsumme', `Jedes der ${n - 2} Dreiecke hat 180°. Wie gross ist die Winkelsumme?`, 'Grad:', sum, `Rechne ${n - 2} mal 180.`, anteil(n), { ...f, linien: [...f.linien!, ...zu.map((p): WLinie => ({ a: l[0], b: p, s: 'bunt' }))] })],
    }
  }
  if (s === 3 && i % 3 === 0) {
    const n = [5, 6, 8, 9, 10, 12][(i / 3) % 6], N = VIELECK[n], sum = (n - 2) * 180, w = sum / n, l = vieleckPunkte(null, n, 15 * von(z, 0, 5)), k = von(z, 0, n - 1)
    const f: WFigur = { b: 340, h: 250, alt: `Regelmässiges ${N}`, linien: seiten(l), boegen: [ecke(l, k, { t: 'α', f: 'b', r: 34 })] }
    return {
      spiel: { art: 'wZahlen', figur: f, felder: [{ name: 'α', wert: w, tipp: `Rechne zuerst die Winkelsumme aus. Teile sie dann auf ${n} Ecken auf.`, fehler: [{ wert: sum, text: 'Das ist die Winkelsumme. Gefragt ist nur eine Ecke.' }, { wert: 360 / n, text: '360° ist nicht die Winkelsumme dieser Figur.' }] }] },
      frage: `In diesem ${N} sind alle Winkel gleich gross. Wie gross ist α?`, weg: `Winkelsumme: ${n - 2} ⋅ 180° = ${sum}°. Ein Winkel: ${sum}° : ${n} = ${w}°.`,
      hinweise: ['In wie viele Dreiecke lässt sich die Figur zerlegen?', `Die Anzahl Dreiecke ist um 2 kleiner als die Anzahl Ecken. Jedes hat 180°.`, `Berechne zuerst die Winkelsumme. Das ${N} hat ${n} Ecken.`],
      schritte: () => [zk('Dreiecke', `Das ${N} hat ${n} Ecken. In wie viele Dreiecke lässt es sich von einer Ecke aus zerlegen?`, 'Dreiecke:', n - 2, 'Es sind immer 2 weniger als Ecken.', `${n} − 2 = ${n - 2}`, { ...f, boegen: [], linien: [...f.linien!, ...l.slice(2, n - 1).map((p): WLinie => ({ a: l[0], b: p, s: 'bunt', neu: true }))] }), zk('Winkelsumme', `Jedes der ${n - 2} Dreiecke hat 180°. Wie gross ist die Winkelsumme?`, 'Grad:', sum, `Rechne ${n - 2} mal 180.`, anteil(n), f), zk('Eine Ecke', `Die ${sum}° verteilen sich auf ${n} gleiche Winkel. Wie gross ist α?`, 'α in Grad:', w, `Teile ${sum} durch ${n}.`, `${sum} : ${n} = ${w}`, { ...f, boegen: [ecke(l, k, { t: '?', d: `${w}°`, f: 'b', r: 34 })] })],
    }
  }
  /* Ein fehlender Winkel im Fünfeck oder Sechseck */
  const n = s === 2 ? 5 + (i % 2) : eins(z, [6, 7]), N = VIELECK[n], sum = (n - 2) * 180
  /* Ohne Buchstaben an den Ecken darf die Figur bis an den Rand gehen. Die Bögen sind so gross, dass die Zahlen darin Platz haben, und berühren sich nicht. */
  const l = vieleckPunkte(z, n, inSchritten(z, 0, 60, 10), 250, 8), echt = l.map((_, k) => Math.round(winkelVon(l, k)))
  const bogen = Math.min(44, ...l.map((p, k) => Math.hypot(p[0] - l[(k + 1) % n][0], p[1] - l[(k + 1) % n][1]) / 2 - 1))
  const wo = von(z, 0, n - 1), bekannt = echt.filter((_, k) => k !== wo), x = sum - spielZahl(bekannt)
  if (Math.abs(x - winkelVon(l, wo)) > 4 || x > 172 || x < 60 || bekannt.some((q) => q > 172)) return null
  const t = echt.map((q, k) => (k === wo ? 'α' : `${q}°`)), f = (tt: string[], d?: string[]) => ({ ...dreieckFigur(l, tt, { d, h: 250, r: bogen }), alt: N }), sb = sum - x
  return {
    spiel: { art: 'wZahlen', figur: f(t), felder: [{ name: 'α', wert: x, tipp: `Rechne zuerst die Winkelsumme im ${N} aus.`, fehler: [{ wert: sb, text: 'Das ist die Summe der bekannten Winkel.' }] }] },
    frage: `Wie gross ist der Winkel α im ${N}?`, weg: `Winkelsumme: ${n - 2} ⋅ 180° = ${sum}°. Die bekannten Winkel sind zusammen ${sb}°. α = ${sum}° − ${sb}° = ${x}°.`,
    hinweise: ['In wie viele Dreiecke lässt sich die Figur zerlegen?', 'Die Anzahl Dreiecke ist um 2 kleiner als die Anzahl Ecken. Jedes hat 180°.', 'Rechne zuerst die Winkelsumme aus und zähle dann die bekannten Winkel zusammen.'],
    schritte: () => [zk('Winkelsumme', `Das ${N} lässt sich in ${n - 2} Dreiecke zerlegen. Jedes hat 180°. Wie gross ist die Winkelsumme?`, 'Grad:', sum, `Rechne ${n - 2} mal 180.`, anteil(n), { b: 340, h: 250, alt: N, linien: [...seiten(l), ...l.slice(2, n - 1).map((p): WLinie => ({ a: l[0], b: p, s: 'bunt', neu: true }))] }), zk('Die bekannten', 'Wie viel sind die bekannten Winkel zusammen?', 'Zusammen:', sb, `Rechne ${bekannt.join(' + ')}.`, `${bekannt.join(' + ')} = ${sb}`, f(t)), zk('Der Rest', `Die Winkelsumme ist ${sum}°. Wie gross ist α?`, 'α in Grad:', x, `Ziehe ${sb} von ${sum} ab.`, `${sum} − ${sb} = ${x}`, f(mitWert(t, wo, '?') as string[], mitWert(t, wo, `${x}°`) as string[]))],
  }
})
export const WINKEL4 = { 'winkel4-dreieck': dreieck, 'winkel4-abreissen': abreissen, 'winkel4-viereck': viereck, 'winkel4-zerlegen': zerlegen }
export { faecher, dreieckFigur }
