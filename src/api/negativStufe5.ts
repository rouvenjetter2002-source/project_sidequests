/* «Negative Zahlen», Level 5: Mal und geteilt (docs/STUFENPLAN-NEGATIVE-ZAHLEN.md).
   Warum minus mal minus plus gibt, zeigt eine Reihe von Rechnungen, die über die Null weitergeht. */
import { mischen } from './arten'
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { sammle, waehle, wk, zk, type NBild, type NErzeuger, type Zufall } from './negativBau'
import { klammer, mz } from './negativSpiel'
import { fest, nennt, sauber, term } from './negativStufe4'

const mal = (...l: number[]) => fest(l.map((n, i) => (i ? klammer(n) : mz(n))).join(' ⋅ '))
const produkt = (l: number[]) => l.reduce((a, b) => a * b, 1)
const negative = (l: number[]) => l.filter((n) => n < 0).length
const vz = (n: number) => (n < 0 ? 'Minus' : 'Plus')
const mals = (n: number) => (n === 1 ? 'einmal' : `${n}-mal`)
const OHNE = 'Rechne zuerst ohne Vorzeichen. Überlege dann, ob Plus oder Minus.'

/* ═══════ 1. Die Reihe geht weiter ═══════ */
/** n Sprünge von je −b */
const sprungKarten = (n: number, b: number): ErkKarte[] => {
  const huepf = (ziel: number, schrift: number[]): NBild => ({ art: 'huepfen', von: -(n + 1) * b, bis: b, strich: b, schrift, start: 0, ziel })
  return [
    zk('Ein Sprung', `Der Frosch startet bei 0. Er macht einen Sprung von ${mz(-b)}. Wo sitzt er dann?`, 'Zahl:', -b, 'Bei Minus springt der Frosch nach links.', `Er sitzt bei ${mz(-b)}.`, huepf(-b, [0])),
    zk('Zwei Sprünge', `Der Frosch macht 2 Sprünge von je ${mz(-b)}. Wo sitzt er dann?`, 'Zahl:', -2 * b, `Vom ersten Landeplatz geht es noch einmal ${b} nach links.`, `Er sitzt bei ${mz(-2 * b)}.`, huepf(-2 * b, [0, -b])),
    zk('Alle Sprünge', `Es sind ${n} Sprünge. Rechne zuerst ohne Vorzeichen: Wie viel ist ${mal(n, b)}?`, 'Zahl:', n * b, `Zähle ${b} immer wieder dazu, ${n}-mal.`, `${mal(n, b)} = ${n * b}. Der Frosch landet links der Null, also bei ${mz(-n * b)}.`, huepf(-n * b, [0, -b])),
  ]
}
/** Die Reihe mit −b, die über die Null weitergeht. a: So oft kommt am Schluss −b vor (negativ) */
const reiheKarten = (oben: number, b: number, a: number): ErkKarte[] => {
  const zeile = (n: number): [string, string] => [mal(n, -b), mz(-b * n)], bis = (unten: number) => Array.from({ length: oben - unten + 1 }, (_, i) => zeile(oben - i))
  return [
    zk('Von Zeile zu Zeile', 'Schau die Ergebnisse von oben nach unten an. Wie viel kommt jedes Mal dazu?', 'Dazu:', b, `Wie weit ist es von ${mz(-b)} bis 0?`, `Es kommen jedes Mal ${b} dazu.`, { art: 'tafel', zeilen: bis(0), plus: `+${b}` }),
    wk('Über die Null', `Nach 0 kommen wieder ${b} dazu. Wie sind die nächsten Ergebnisse?`, ['positiv', 'negativ'], 'positiv', 'Wohin kommst du, wenn du von 0 aus etwas dazuzählst?', `${mal(-1, -b)} = ${b}. Minus mal minus gibt plus.`, { art: 'tafel', zeilen: bis(-1), ab: oben + 1 }),
    a === -2 ? zk('Noch eine Zeile', `Die Reihe geht weiter. Wie viel ist ${mal(-2, -b)}?`, 'Zahl:', 2 * b, `Es kommen wieder ${b} dazu.`, `${mal(-2, -b)} = ${2 * b}.`, { art: 'tafel', zeilen: bis(-2), ab: oben + 2 })
      : zk('Ohne Vorzeichen', `Minus mal minus gibt plus. Rechne ohne Vorzeichen: Wie viel ist ${mal(-a, b)}?`, 'Zahl:', -a * b, `Zähle ${b} immer wieder dazu, ${-a}-mal.`, `${mal(-a, b)} = ${-a * b}. Also ist auch ${mal(a, -b)} = ${-a * b}.`, { art: 'tafel', zeilen: [...bis(-2).slice(-3), ['…', ''], zeile(a)], ab: 3 }),
  ]
}
const reihe: NErzeuger = (s) => sammle(9700 + s, (z, i) => {
  const b = von(z, 2, s === 2 ? 15 : s === 1 ? 10 : 12)
  if (s === 1) {
    const n = von(z, 3, 7), wert = -n * b
    return {
      schluessel: `${n}|${b}`, frage: `Der Frosch startet bei 0 und macht ${n} Sprünge von je ${mz(-b)}. Rechne ${mal(n, -b)}.`,
      spiel: { art: 'nZahlen', strahl: { von: -8 * b, bis: b, schrift: [0, -b], sprung: [0, -b], strich: b }, tipp: `Mach alle ${n} Sprünge. Jeder Sprung ist gleich lang.`, felder: [sauber('Ergebnis', wert, 'Der Frosch springt nach links. Auf welcher Seite der Null landet er?', [[n - b, `Das ist ${fest(term(n, '+', -b))}. Hier macht der Frosch ${n} Sprünge von je ${mz(-b)}.`], [wert + b, 'Ein Sprung fehlt noch.'], [wert - b, 'Das ist ein Sprung zu viel.']])] },
      weg: `${n} Sprünge von je ${mz(-b)}: ${mal(n, -b)} = ${mz(wert)}.`,
      hinweise: ['In welche Richtung springt der Frosch?', 'Mal heisst: mehrere gleiche Sprünge.', `Nach dem ersten Sprung sitzt der Frosch bei ${mz(-b)}.`], schritte: () => sprungKarten(n, b),
    }
  }
  if (s === 2) {
    const oben = von(z, 2, 3), da = Array.from({ length: oben + 1 }, (_, j) => oben - j)
    const wachsen = 'Schau die Ergebnisse von oben nach unten an. Werden sie grösser oder kleiner?'
    return {
      schluessel: `${oben}|${b}`, frage: 'Setze die Reihe fort.',
      spiel: { art: 'nZahlen', reihe: [...da.map((n): [string, number] => [mal(n, -b), -n * b]), [mal(-1, -b), null], [mal(-2, -b), null]], tipp: 'Von Zeile zu Zeile kommt immer gleich viel dazu.', felder: [sauber(mal(-1, -b), b, wachsen, []), sauber(mal(-2, -b), 2 * b, wachsen, [[b, 'Auch in dieser Zeile kommt wieder gleich viel dazu.']])] },
      weg: `Es kommen immer ${b} dazu. ${mal(-1, -b)} = ${b} und ${mal(-2, -b)} = ${2 * b}.`,
      hinweise: ['Was passiert von Zeile zu Zeile?', 'Es kommt immer gleich viel dazu.', `Vergleiche ${mz(-2 * b)} und ${mz(-b)}. Wie viel ist dazugekommen?`], schritte: () => reiheKarten(oben, b, -2),
    }
  }
  const beide = i % 3 > 0, a = von(z, 3, 12), wert = beide ? a * b : -a * b, x = beide ? -a : a
  if (b < 3 || a * b < 18) return null
  return {
    schluessel: `${x}|${b}`, sorte: beide ? 'beide' : 'eins', frage: `Rechne ${mal(x, -b)}.`,
    spiel: { art: 'nZahlen', tipp: `Ohne Vorzeichen ist es ${mal(a, b)}. Rechne das noch einmal nach.`, felder: [sauber('Ergebnis', wert, beide ? 'Wie geht die Reihe unter der Null weiter: mit Plus oder mit Minus?' : `Das sind ${a} Sprünge von je ${mz(-b)}. Auf welcher Seite der Null landest du?`, [[x - b, `Das ist ${fest(term(x, '+', -b))}. Hier wird multipliziert.`], [x + b, 'Hier wird multipliziert, nicht addiert und nicht subtrahiert.']])] },
    weg: beide ? `Ohne Vorzeichen: ${mal(a, b)} = ${a * b}. Minus mal minus gibt plus, also ${wert}.` : `${a} Sprünge von je ${mz(-b)}: ${mal(a, -b)} = ${mz(wert)}.`,
    hinweise: ['Welches Vorzeichen hat das Ergebnis?', OHNE, beide ? `${mal(0, -b)} = 0, und ${mal(-1, -b)} ist um ${b} grösser.` : `Nach dem ersten Sprung bist du bei ${mz(-b)}.`],
    schritte: () => (beide ? reiheKarten(2, b, -a) : sprungKarten(a, b)),
  }
})

/* ═══════ 2. Vorzeichen-Schalter ═══════ */
/** Minus zählen, umschalten, ohne Vorzeichen rechnen */
const schalterKarten = (l: number[]): ErkKarte[] => {
  const t = mal(...l), n = negative(l), w = produkt(l), ohne = l.map(Math.abs)
  return [
    zk('Minus zählen', `Wie viele Minus stehen in ${t}?`, 'Minus:', n, 'Schau bei jeder Zahl, ob ein Minus davorsteht.', `${n === 1 ? 'Es ist 1 Minus' : `Es sind ${n} Minus`}. Jedes Minus schaltet die Lampe um.`, { art: 'schalter', term: t, n, tut: 'zaehlen' }),
    wk('Umschalten', `Am Anfang steht die Lampe auf Plus. Sie schaltet ${mals(n)} um. Wo steht sie am Schluss?`, ['Plus', 'Minus'], vz(w), 'Schalte Schritt für Schritt um: Aus Plus wird Minus, aus Minus wird Plus.', `Die Lampe steht auf ${vz(w)}. Das Ergebnis ist ${w < 0 ? 'negativ' : 'positiv'}.`, { art: 'schalter', term: t, n, tut: 'schalten' }),
    zk('Ohne Vorzeichen', `Rechne jetzt ohne Vorzeichen: Wie viel ist ${mal(...ohne)}?`, 'Zahl:', Math.abs(w), l.length > 2 ? `Beginne mit ${mal(ohne[0], ohne[1])}.` : `Zähle ${ohne[1]} immer wieder dazu, ${ohne[0]}-mal.`, `${mal(...ohne)} = ${Math.abs(w)}. Mit dem Vorzeichen ist es ${mz(w)}.`, { art: 'schalter', term: t, n, tut: 'fertig' }),
  ]
}
const anzahlKarte = (titel: string, n: number): ErkKarte => {
  const gut = n % 2 === 0
  return wk(titel, `${n === 0 ? 'Keine Zahl ist' : n === 1 ? 'Eine Zahl ist' : `${n} Zahlen sind`} negativ. Wie ist das Ergebnis?`, ['positiv', 'negativ'], gut ? 'positiv' : 'negativ', n ? `Die Lampe beginnt bei Plus. Schalte ${mals(n)} um.` : 'Die Lampe beginnt bei Plus. Schaltet sie um?', n ? `Die Lampe schaltet ${mals(n)} um. Das Ergebnis ist ${gut ? 'positiv' : 'negativ'}.` : 'Die Lampe schaltet nicht um. Das Ergebnis ist positiv.', { art: 'schalter', term: n ? Array(n).fill('−').join(' ') : '', n, tut: 'schalten' })
}
const mitZeichen = (z: Zufall, l: number[], n: number) => { const m = mischen(l.map((_, i) => i), z).slice(0, n); return l.map((x, i) => (m.includes(i) ? -x : x)) }
const schalter: NErzeuger = (s) => sammle(9800 + s, (z, i) => {
  if (s === 3 && i % 2) {
    const anzahl = von(z, 3, 8), positiv = z() < 0.5, l = Array.from({ length: anzahl + 1 }, (_, n) => n).filter((n) => (n % 2 === 0) === positiv)
    return {
      schluessel: `anzahl|${anzahl}|${positiv}`, sorte: 'anzahl', frage: `Du multiplizierst ${anzahl} Zahlen. Keine davon ist null. Wie viele dürfen negativ sein, damit das Ergebnis ${positiv ? 'positiv' : 'negativ'} ist? Tippe alle passenden Anzahlen an.`,
      spiel: { art: 'nAnzahl', anzahl, positiv }, weg: `Jede negative Zahl schaltet das Vorzeichen um. ${positiv ? 'Positiv' : 'Negativ'} ist das Ergebnis bei ${l.slice(0, -1).join(', ')} oder ${l[l.length - 1]} negativen Zahlen.`,
      hinweise: ['Was passiert bei jeder negativen Zahl mit dem Vorzeichen?', 'Jedes Minus schaltet das Vorzeichen um. Am Anfang steht Plus.', 'Probiere mit kleinen Zahlen: zuerst ohne Minus, dann mit immer einem Minus mehr.'],
      schritte: () => [anzahlKarte('Kein Minus', 0), anzahlKarte('Ein Minus', 1), anzahlKarte('Zwei Minus', 2)],
    }
  }
  if (s === 3) {
    const [a, x, c] = mitZeichen(z, [von(z, 2, 6), von(z, 2, 9), von(z, 2, 6)], von(z, 1, 3)), w = a * x * c, ac = a * c, t = fest(`${mz(a)} ⋅ □ ⋅ ${klammer(c)} = ${mz(w)}`), minus = x < 0
    const nach = (n: number) => `Rechne nach: ${mal(a, n, c)} gibt ${mz(a * n * c)}.`
    if (Math.abs(w) > 150 || [Math.abs(a), Math.abs(c)].includes(Math.abs(x)) || nennt(nach(-x), x) || Math.abs(ac) === Math.abs(x)) return null
    return {
      schluessel: `luecke|${a}|${x}|${c}`, sorte: `luecke|${minus}`, frage: `Welche Zahl fehlt? ${t}`,
      spiel: { art: 'nZahlen', tipp: `Rechne zuerst ${mal(a, c)}. Womit musst du dann noch multiplizieren?`, felder: [sauber('Fehlende Zahl', x, nach(-x), [[w / a, `Du hast erst durch ${mz(a)} geteilt. Es steht noch eine Zahl da.`], [w / c, `Du hast erst durch ${mz(c)} geteilt. Es steht noch eine Zahl da.`]])] },
      weg: `${mal(a, c)} = ${mz(ac)}. Und ${mal(ac, x)} = ${mz(w)}. Es fehlt ${mz(x)}.`,
      hinweise: ['Wie viele Minus stehen in der Rechnung?', 'Jedes Minus schaltet das Vorzeichen um. Am Anfang steht Plus.', `${mal(a, c)} = ${mz(ac)}.`],
      schritte: () => [
        zk('Zuerst die zwei Zahlen', `Zwei Zahlen kennst du schon. Wie viel ist ${mal(a, c)}?`, 'Zahl:', ac, `Ohne Vorzeichen ist es ${mal(Math.abs(a), Math.abs(c))}. Zähle dann die Minus.`, `${mal(a, c)} = ${mz(ac)}.`, { art: 'schalter', term: mal(a, c), n: negative([a, c]), tut: 'schalten' }),
        ...rueckKarten(ac, x, w),
      ],
    }
  }
  const l = s === 1 ? mitZeichen(z, [von(z, 2, 10), von(z, 2, 10)], i % 3 === 2 ? 2 : 1) : mitZeichen(z, [von(z, 2, 6), von(z, 2, 6), von(z, 2, 6)], waehle(z, [1, 2, 3, 3])), w = produkt(l), t = mal(...l), summe = l.reduce((a, b) => a + b, 0)
  if (Math.abs(w) < 8 || Math.abs(w) > 120 || (s === 1 && l[0] === l[1])) return null
  const zaehl = s === 1 ? 'Zähle die Minus und schalte die Lampe um. Steht sie am Schluss auf Plus oder auf Minus?' : 'Zähle die Minus. Wie oft wird umgeschaltet?'
  return {
    schluessel: l.join('|'), sorte: String(negative(l)), frage: s === 1 ? `Rechne ${t}. Schalte die Lampe bei jedem Minus um.` : `Rechne ${t}.`,
    spiel: { art: 'nZahlen', ...(s === 1 ? { schalter: negative(l) } : {}), tipp: `Ohne Vorzeichen ist es ${mal(...l.map(Math.abs))}. Rechne das noch einmal nach.`, felder: [sauber('Ergebnis', w, zaehl, [[summe, s === 1 ? `Das ist ${fest(term(l[0], '+', l[1]))}. Hier wird multipliziert.` : 'Hier wird multipliziert, nicht addiert.'], ...(s === 2 ? [l[0] * l[1], -l[0] * l[1]].map((n): [number, string] => [n, 'Es sind drei Zahlen. Hast du alle multipliziert?']) : [])])] },
    weg: `Ohne Vorzeichen: ${mal(...l.map(Math.abs))} = ${Math.abs(w)}. Die Lampe schaltet ${mals(negative(l))} um, also ${mz(w)}.`,
    hinweise: ['Wie viele Minus stehen in der Rechnung?', 'Jedes Minus schaltet das Vorzeichen um. Am Anfang steht Plus.', s === 1 ? `Rechne zuerst ohne Vorzeichen: ${mal(...l.map(Math.abs))}.` : `${mal(l[0], l[1])} = ${mz(l[0] * l[1])}.`],
    schritte: () => schalterKarten(l),
  }
})

/* ═══════ 3. Maschine rückwärts ═══════ */
/** □ ⋅ b = c: zuerst ohne Vorzeichen, dann die Probe. x ist die Lösung */
function rueckKarten(b: number, x: number, c: number): ErkKarte[] {
  const [bb, xx, cc] = [b, x, c].map(Math.abs), m = { art: 'maschine' as const, rechnung: `⋅ ${klammer(b)}`, ein: x, aus: c, gesucht: 'ein' as const }
  return [
    zk('Ohne Vorzeichen', `Rechne rückwärts und zuerst ohne Vorzeichen: Wie viel ist ${fest(`${cc} ÷ ${bb}`)}?`, 'Zahl:', xx, `Welche Zahl mal ${bb} gibt ${cc}?`, `${fest(`${cc} ÷ ${bb}`)} = ${xx}. Jetzt fehlt noch das Vorzeichen.`, { ...m, lauf: 'still' }),
    wk('Die Probe', `Welche Rechnung gibt ${mz(c)}?`, [mal(xx, b), mal(-xx, b)], mal(x, b), 'Zähle die Minus. Jedes Minus schaltet um.', `${mal(x, b)} = ${mz(c)}. Die gesuchte Zahl ist ${mz(x)}.`, { ...m, lauf: 'vor' }),
  ]
}
const maschine: NErzeuger = (s) => sammle(9900 + s, (z, i) => {
  const [b, x] = mitZeichen(z, [von(z, 2, s === 3 ? 12 : 10), von(z, 2, s === 1 ? 10 : 12)], i % 3 === 0 ? 2 : 1), c = b * x
  if (Math.abs(b) === Math.abs(x) || (s === 1 && b > 0 && x > 0)) return null
  const PROBE = 'Rechne zuerst ohne Vorzeichen. Bestimme dann das Vorzeichen mit der Probe.', mb = `⋅ ${klammer(b)}`
  if (s === 1) return {
    schluessel: `${b}|${x}`, sorte: `${b < 0}|${x < 0}`, frage: `Die Maschine rechnet mal ${klammer(b)}. Heraus kommt ${mz(c)}. Welche Zahl ging hinein?`,
    spiel: { art: 'nZahlen', maschine: { rechnung: mb, ein: null, aus: c }, tipp: `Welche Zahl mal ${klammer(b)} gibt ${mz(c)}?`, felder: [sauber('Zahl', x, `Rechne nach: ${mal(-x, b)} gibt ${mz(-c)} und nicht ${mz(c)}.`, [[c * b, `Die Maschine hat schon mal ${klammer(b)} gerechnet. Du gehst jetzt zurück.`], [c - b, 'Die Maschine rechnet mal. Wie machst du das rückgängig?']])] },
    weg: `Rückwärts: ${fest(term(c, '÷', b))} = ${mz(x)}. Probe: ${mal(x, b)} = ${mz(c)}.`,
    hinweise: ['Wie kommst du von hinten nach vorne?', 'Teilen macht das Malnehmen rückgängig.', `Gesucht ist: ${fest(`□ ${mb} = ${mz(c)}`)}.`],
    schritte: () => [wk('Umkehren', `Die Maschine rechnet mal ${klammer(b)}. Was rechnet sie rückwärts?`, [`geteilt durch ${klammer(b)}`, `mal ${klammer(b)}`, `minus ${klammer(b)}`], `geteilt durch ${klammer(b)}`, 'Womit machst du das Malnehmen rückgängig?', `Rückwärts rechnet sie geteilt durch ${klammer(b)}.`, { art: 'maschine', rechnung: mb, ein: x, aus: c, gesucht: 'ein', lauf: 'rueck' }), ...rueckKarten(b, x, c)],
  }
  if (s === 2) {
    const t = fest(term(c, '÷', b))
    return {
      schluessel: `${b}|${x}`, sorte: `${b < 0}|${x < 0}`, frage: `Rechne ${t}.`,
      spiel: { art: 'nZahlen', tipp: `Welche Zahl mal ${klammer(b)} gibt ${mz(c)}?`, felder: [sauber('Ergebnis', x, `Mach die Probe: ${mal(-x, b)} gibt ${mz(-c)} und nicht ${mz(c)}.`, [[c - b, 'Das ist subtrahiert. Hier wird geteilt.'], [c + b, 'Das ist addiert. Hier wird geteilt.']])] },
      weg: `${t} = ${mz(x)}, denn ${mal(x, b)} = ${mz(c)}.`,
      hinweise: ['Welche Mal-Rechnung hilft dir?', PROBE, `Gesucht ist: ${fest(`□ ${mb} = ${mz(c)}`)}.`],
      schritte: () => [wk('Umkehren', `Teilen macht das Malnehmen rückgängig. Welche Mal-Rechnung passt zu ${t}?`, [fest(`□ ${mb} = ${mz(c)}`), fest(`□ ⋅ ${klammer(c)} = ${mz(b)}`)], fest(`□ ${mb} = ${mz(c)}`), 'Beim Zurückrechnen muss die erste Zahl wieder herauskommen.', `Die Maschine rechnet mal ${klammer(b)}, und ${mz(c)} kommt heraus.`, { art: 'maschine', rechnung: mb, ein: x, aus: c, gesucht: 'ein', lauf: 'still' }), ...rueckKarten(b, x, c)],
    }
  }
  if (i % 2) {
    /* □ ÷ b = x: gesucht ist c */
    const t = fest(`□ ÷ ${klammer(b)} = ${mz(x)}`), [bb, xx, cc] = [b, x, c].map(Math.abs), m = { art: 'maschine' as const, rechnung: `÷ ${klammer(b)}`, ein: c, aus: x, gesucht: 'ein' as const }
    return {
      schluessel: `anfang|${b}|${x}`, sorte: 'anfang', frage: `Welche Zahl fehlt? ${t}`,
      spiel: { art: 'nZahlen', tipp: 'Rechne rückwärts: Womit machst du das Teilen rückgängig?', felder: [sauber('Fehlende Zahl', c, `Rechne nach: ${fest(term(-c, '÷', b))} gibt ${mz(-x)}.`, [])] },
      weg: `Rückwärts: ${mal(x, b)} = ${mz(c)}. Probe: ${fest(term(c, '÷', b))} = ${mz(x)}.`,
      hinweise: ['Mit welcher Rechnung kannst du die Probe machen?', PROBE, `Gesucht ist: ${mal(x, b)}.`],
      schritte: () => [
        wk('Umkehren', `Gesucht ist die erste Zahl. Was machst du, um das Teilen durch ${klammer(b)} rückgängig zu machen?`, [`mal ${klammer(b)}`, `geteilt durch ${klammer(b)}`], `mal ${klammer(b)}`, 'Welche Rechnung ist das Gegenteil von Teilen?', `Du rechnest mal ${klammer(b)}.`, { ...m, lauf: 'rueck' }),
        zk('Ohne Vorzeichen', `Rechne zuerst ohne Vorzeichen: Wie viel ist ${mal(xx, bb)}?`, 'Zahl:', cc, `Zähle ${bb} immer wieder dazu, ${xx}-mal.`, `${mal(xx, bb)} = ${cc}. Jetzt fehlt noch das Vorzeichen.`, { ...m, lauf: 'still' }),
        wk('Die Probe', `Welche Rechnung gibt ${mz(x)}?`, [fest(term(cc, '÷', b)), fest(term(-cc, '÷', b))], fest(term(c, '÷', b)), 'Bei geteilt ist es wie bei mal: Jedes Minus schaltet um.', `${fest(term(c, '÷', b))} = ${mz(x)}. Die gesuchte Zahl ist ${mz(c)}.`, { ...m, lauf: 'vor' }),
      ],
    }
  }
  /* c ÷ □ = b: gesucht ist x */
  const t = fest(`${mz(c)} ÷ □ = ${mz(b)}`), passt = fest(`□ ${mb} = ${mz(c)}`)
  return {
    schluessel: `mitte|${b}|${x}`, sorte: 'mitte', frage: `Welche Zahl fehlt? ${t}`,
    spiel: { art: 'nZahlen', tipp: `Welche Zahl mal ${klammer(b)} gibt ${mz(c)}?`, felder: [sauber('Fehlende Zahl', x, `Rechne nach: ${fest(term(c, '÷', -x))} gibt ${mz(-b)}.`, [[c * b, `Rechne nach: ${mz(c)} geteilt durch diese Zahl gibt nicht ${mz(b)}.`]])] },
    weg: `${mal(x, b)} = ${mz(c)}, also ist ${fest(term(c, '÷', x))} = ${mz(b)}.`,
    hinweise: ['Mit welcher Rechnung kannst du die Probe machen?', PROBE, `Gesucht ist: ${passt}.`],
    schritte: () => [wk('Umkehren', `Welche Mal-Rechnung passt zu ${t}?`, [passt, fest(`□ ⋅ ${klammer(c)} = ${mz(b)}`)], passt, 'Beim Zurückrechnen muss die erste Zahl wieder herauskommen.', `Die gesuchte Zahl mal ${klammer(b)} gibt ${mz(c)}.`, { art: 'maschine', rechnung: mb, ein: x, aus: c, gesucht: 'ein', lauf: 'still' }), ...rueckKarten(b, x, c)],
  }
})

/* ═══════ 4. Zwei Zahlen gesucht ═══════ */
/** Alle Paare aus positiven Zahlen mit diesem Produkt, die kleinere zuerst */
const teilerPaare = (p: number) => Array.from({ length: Math.floor(Math.sqrt(p)) }, (_, i) => i + 1).filter((n) => p % n === 0).map((n): [number, number] => [n, p / n])
const paarKarten = (a: number, b: number, grund: (p: number, q: number) => string, letzte: () => ErkKarte): ErkKarte[] => {
  const w = a * b, [p, q] = [Math.abs(a), Math.abs(b)].sort((m, n) => m - n), l = teilerPaare(p * q), nr = l.findIndex((x) => x[0] === p), gleich = w > 0
  return [
    wk('Welche Vorzeichen?', `Das Produkt ist ${mz(w)}. Haben die zwei Zahlen gleiche oder verschiedene Vorzeichen?`, ['gleiche', 'verschiedene'], gleich ? 'gleiche' : 'verschiedene', `Wie oft muss die Lampe umschalten, damit sie am Schluss auf ${vz(w)} steht?`, gleich ? 'Beide haben das gleiche Vorzeichen. Sonst wäre das Produkt negativ.' : 'Genau eine Zahl ist negativ. Die Lampe schaltet einmal um.', { art: 'schalter', zu: true, term: gleich && a > 0 ? '+ +' : gleich ? '− −' : '+ −', n: negative([a, b]), tut: 'schalten' }),
    zk('Paare suchen', `Suche ohne Vorzeichen Paare mit dem Produkt ${p * q}. Welche Zahl gehört zu ${p}?`, 'Zahl:', q, `Teile ${p * q} durch ${p}.`, `${mal(p, q)} = ${p * q}. ${grund(p, q)}`, { art: 'tafel', zeilen: l.map(([m, n]) => [mal(m, n), String(p * q)]), loch: [nr, fest(`${p} ⋅ □`)], gut: nr }),
    letzte(),
  ]
}
const paar: NErzeuger = (s) => sammle(10000 + s, (z, i) => {
  const VZ = 'Haben die zwei Zahlen das gleiche Vorzeichen oder verschiedene?', REGEL = 'Ist das Produkt negativ, dann ist genau eine Zahl negativ. Ist es positiv, dann haben beide das gleiche Vorzeichen.'
  if (s === 1) {
    const [a, b] = mitZeichen(z, [von(z, 2, 9), von(z, 2, 9)], i % 3 === 0 ? 2 : 1), w = a * b, c = waehle(z, [2, 3, 4, 5, 6, 8, 9, -2, -5, -6]), l = [a, b, waehle(z, [-a, -b]), c]
    if (new Set(l).size < 4 || Math.abs(a) === Math.abs(b) || Math.abs(c) === Math.abs(a) || Math.abs(c) === Math.abs(b) || l.flatMap((m, j) => l.slice(j + 1).map((n) => m * n)).filter((m) => m === w).length !== 1) return null
    const karten = [...l].sort((m, n) => m - n), [g, h] = [a, b].sort((m, n) => m - n)
    return {
      schluessel: `${karten.join('|')}|${w}`, sorte: String(w > 0), frage: `Welche zwei Karten haben zusammen das Produkt ${mz(w)}?`, spiel: { art: 'nKarten', karten, produkt: w },
      weg: `${mal(g, h)} = ${mz(w)}.`, hinweise: [VZ, REGEL, `Suche zuerst zwei Zahlen mit dem Produkt ${Math.abs(w)}, ohne Vorzeichen.`],
      schritte: () => paarKarten(a, b, (p, q) => `Karten mit ${p} und ${q} liegen da. Jetzt fehlt noch das Vorzeichen.`, () => {
        const anders = mal(-g, h), r = mischen([mal(g, h), anders], z)
        return wk('Die Probe', `Welche Rechnung gibt ${mz(w)}?`, r, mal(g, h), 'Zähle die Minus. Jedes Minus schaltet um.', `${mal(g, h)} = ${mz(w)}.`, { art: 'tafel', zeilen: r.map((t) => [t, mz(t === anders ? -w : w)]), zu: true, gut: r.indexOf(mal(g, h)) })
      }),
    }
  }
  const beide = s === 3 && i % 2 === 0, [a, b] = mitZeichen(z, [von(z, s === 3 ? 2 : 1, s === 3 ? 12 : 9), von(z, 2, s === 3 ? 12 : 9)], beide ? 2 : 1).sort((m, n) => m - n), w = a * b, summe = a + b
  if (!summe || a === b || Math.abs(w) < (s === 3 ? 18 : 6) || Math.abs(w) > 100) return null
  return {
    schluessel: `${a}|${b}`, sorte: String(beide), frage: `Zwei Zahlen haben das Produkt ${mz(w)} und die Summe ${mz(summe)}. Welche sind es?`,
    spiel: { art: 'nPaar', werte: [a, b], produkt: w, fehler: [], einzeln: '', tipp: '' }, weg: `${mal(a, b)} = ${mz(w)} und ${fest(term(a, '+', b))} = ${mz(summe)}.`,
    hinweise: [VZ, REGEL, `Schreibe alle Paare mit dem Produkt ${Math.abs(w)} auf, ohne Vorzeichen.`],
    schritte: () => paarKarten(a, b, (p, q) => (w > 0 ? `Und ${p} + ${q} = ${p + q}. Das passt zur Summe ${mz(summe)}.` : `Und ${q} − ${p} = ${q - p}. Das passt zur Summe ${mz(summe)}.`), () => {
      const [g, h] = [-a, -b].sort((m, n) => m - n), t = (m: number, n: number) => `${mz(m)} und ${mz(n)}`, r = mischen([[a, b], [g, h]], z)
      return wk('Die Summe', `Beide Möglichkeiten haben das Produkt ${mz(w)}. Welche hat die Summe ${mz(summe)}?`, r.map(([m, n]) => t(m, n)), t(a, b), 'Rechne bei beiden die Summe aus.', `${fest(term(a, '+', b))} = ${mz(summe)}.`, { art: 'tafel', zeilen: r.map(([m, n]) => [fest(term(m, '+', n)), mz(m + n)]), zu: true, gut: r.findIndex((x) => x[0] === a) })
    }),
  }
})

export const NEGATIV5: Record<string, NErzeuger> = { 'negativ5-reihe': reihe, 'negativ5-schalter': schalter, 'negativ5-maschine': maschine, 'negativ5-paar': paar }
