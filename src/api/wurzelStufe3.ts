/* «Potenzen und Wurzeln», Level 3: Zehnerpotenzen und riesige Zahlen (docs/STUFENPLAN-WURZELN.md). */
import { von } from './grundStufe1'
import { fehler, mische, waehle, type Zufall } from './teilerBau'
import { sammle, zk, type PErzeuger } from './wurzelBau'
import { hoch, type PKarte } from './wurzelSpiel'
import { tausender } from './zahlAnzeige'

const t = tausender
/** Zehnerpotenz als Text */
const z10 = (h: number) => `10${hoch(h)}`
/** Rundet winzige Rechenfehler weg: 0.1 + 0.2 → 0.3 */
const glatt = (x: number) => Number(x.toPrecision(12))
/** «1.32 ⋅ 10⁸» bleibt auf einer Zeile */
const kurz = (m: number, h: number) => `${m}\u00a0⋅\u00a0${z10(h)}`
const zehner = (h: number) => Array(h).fill(10).join(h > 5 ? ' ⋅ ' : '\u00a0⋅\u00a0')
const feld = (name: string, wert: number, l: [number, string][], einheit = '') => ({ name, wert, einheit, fehler: fehler(wert, l.map(([w, text]) => [glatt(w), text])) })
const nullen = (n: number) => `${n} ${n === 1 ? 'Null' : 'Nullen'}`
const stellen = (n: number) => `${n} ${n === 1 ? 'Stelle' : 'Stellen'}`

/* ---------- Schritte der Erklärungen ---------- */
/** Eine Stufe mehr, eine Null mehr */
const eineStufe = (ab: number) => zk('Eine Stufe weiter', `${ab ? `Nach ${ab} ${ab === 1 ? 'Stufe' : 'Stufen'}` : 'Am Start'} steht ${t(10 ** ab)} da. Welche Zahl steht nach der nächsten Stufe da?`, 'Zahl:', 10 ** (ab + 1), 'Jede Stufe hängt eine Null an.', `${t(10 ** ab)} ⋅ 10 = ${t(10 ** (ab + 1))}. Es ist eine Null dazugekommen.`, { art: 'stufe', von: ab })
const nullenZaehlen = (h: number) => zk('Nullen zählen', `${zehner(h)} = ${t(10 ** h)}. Wie viele Nullen hat die Zahl?`, 'Nullen:', h, 'Zähle nur die Nullen, die 1 zählt nicht mit.', `Es sind ${nullen(h)}. Darum schreibt man kurz ${z10(h)}.`, { art: 'nullen', h })
const einmalZoomen = (ab: number) => zk('Einmal hinauszoomen', `Bild ${ab} ist ${t(10 ** ab)} m breit. Wie viele Meter breit ist Bild ${ab + 1}?`, 'Meter:', 10 ** (ab + 1), 'Das nächste Bild ist 10-mal so breit.', `${t(10 ** ab)} ⋅ 10 = ${t(10 ** (ab + 1))}. Bild ${ab + 1} ist ${t(10 ** (ab + 1))} m breit.`, { art: 'zoomen', von: ab })
/** Der Dezimalpunkt rückt. «m» hat «nach» Stellen nach dem Punkt */
const punktWandert = (m: number, nach: number, h: number) => zk('Der Punkt wandert', `${kurz(m, h)}: Um wie viele Stellen rückt der Dezimalpunkt nach rechts?`, 'Stellen:', h, 'Die Hochzahl sagt es dir.', `Der Punkt rückt ${h}\u00a0Mal. Leere Plätze werden mit Nullen gefüllt: ${t(glatt(m * 10 ** h))}.`, { art: 'punkt', ziffern: String(Math.round(m * 10 ** nach)), nach, h })
/** Eine andere Hochzahl als in der Aufgabe */
const andere = (h: number) => (h > 4 ? h - 2 : h + 1)

/* ═══════ 1. Nullen-Rakete ═══════ */
const WORT: Record<number, string> = { 2: 'hundert', 3: 'tausend', 4: 'zehntausend', 5: 'hunderttausend', 6: 'eine Million', 7: 'zehn Millionen', 8: 'hundert Millionen', 9: 'eine Milliarde', 10: 'zehn Milliarden', 11: 'hundert Milliarden', 12: 'eine Billion' }
const HOCHNULL = 'Die Hochzahl sagt, wie viele Nullen nach der 1 kommen.', ZEIGT = 'Was zeigt die Hochzahl bei einer Zehnerpotenz?'
const rakete: PErzeuger = (s) => sammle(15900 + s, (z) => {
  if (s === 1) {
    const wie = von(z, 0, 2), h = von(z, 2, 9), ziel = wie === 0 ? `${z10(h)} dasteht` : wie === 1 ? `${WORT[h]} dasteht` : `die Zahl ${h + 1} Ziffern hat`
    return {
      schluessel: `${wie}|${h}`, sorte: String(wie), frage: `Die Rakete startet bei 1. Zünde so viele Stufen, bis ${ziel}.`, spiel: { art: 'pRakete', ziel: h },
      weg: `Nach ${h} Stufen steht ${t(10 ** h)} da. Das sind ${nullen(h)}, also ${z10(h)}.`,
      hinweise: ['Was macht jede Stufe der Rakete mit der Zahl?', wie === 2 ? 'Jede Stufe hängt eine Null an. Die 1 ist auch eine Ziffer.' : HOCHNULL, h > 2 ? 'Nach 2 Stufen steht 100 da.' : 'Nach 1 Stufe steht 10 da.'],
      schritte: () => [eineStufe(h - 2), nullenZaehlen(h > 3 ? h - 1 : h + 1)],
    }
  }
  if (s === 2) {
    const wie = von(z, 0, 2), h = von(z, 2, wie === 2 ? 8 : 12), v = 10 ** h
    return {
      schluessel: `${wie}|${h}`, sorte: String(wie), frage: `Schreibe ${wie === 0 ? t(v) : wie === 1 ? WORT[h] : zehner(h)} als Zehnerpotenz.`,
      spiel: { art: 'pPotenz', basis: 10, hoch: h, zehner: true, tipp: wie === 2 ? 'Zähle, wie oft die 10 dasteht.' : 'Schreibe die Zahl aus und zähle die Nullen.' },
      weg: wie === 2 ? `Die 10 steht ${h}\u00a0Mal da, also ${z10(h)}. Ausgeschrieben sind das ${nullen(h)}: ${t(v)}.` : `${wie ? `${WORT[h][0].toUpperCase()}${WORT[h].slice(1)} ist ${t(v)}. Die Zahl` : t(v)} hat ${nullen(h)}, also ${z10(h)}.`,
      hinweise: [ZEIGT, HOCHNULL, h > 3 ? `1'000 = ${z10(3)}. Diese Zahl hat mehr Nullen.` : h > 2 ? `100 = ${z10(2)}. Diese Zahl hat mehr Nullen.` : `1'000 = ${z10(3)}. Diese Zahl hat weniger Nullen.`],
      schritte: () => [eineStufe(h > 4 ? von(z, 2, h - 2) : 1), nullenZaehlen(h > 4 ? von(z, 3, Math.min(8, h - 1)) : h + 1)],
    }
  }
  const a = von(z, 2, 7), b = von(z, 2, 7), ende = a + b, luecke = z() < 0.35
  if (ende > 12 || (luecke && a === b)) return null
  const [gesucht, frage] = luecke ? [a, `10 hoch □ ⋅ ${z10(b)} = ${z10(ende)}`] : [ende, `${z10(a)} ⋅ ${z10(b)} = 10 hoch □`]
  return {
    schluessel: `${a}|${b}|${luecke}`, sorte: String(luecke), frage: `${frage}. Welche Zahl gehört ins Kästchen?`,
    spiel: { art: 'tZahlen', tipp: 'Schreibe die Zahlen aus und zähle die Nullen.', felder: [feld('Zahl', gesucht, ((luecke ? [
      [ende + b, 'Du hast addiert. Die Nullen auf der linken Seite geben zusammen aber erst die Nullen rechts.'], [ende / b, `Du hast ${ende} : ${b} gerechnet. Beim Multiplizieren kommen aber Nullen dazu.`], [ende, 'So viele Nullen sind es am Schluss. Ein Teil davon ist schon da.'], [b, `Diese ${nullen(b)} sind schon da. Wie viele fehlen noch?`],
    ] : [
      [a * b, `Du hast ${a} ⋅ ${b} gerechnet. Es sind aber zuerst ${nullen(a)}, dann kommen ${b} dazu.`], [Math.abs(a - b), 'Du hast subtrahiert. Beim Multiplizieren kommen aber Nullen dazu.'], [a, `Diese ${nullen(a)} hat die erste Zahl. Es kommen noch Nullen dazu.`], [b, `Diese ${nullen(b)} hat die zweite Zahl. Es kommen noch Nullen dazu.`],
    ]) as [number, string][]).filter(([w, text]) => Number.isInteger(w) && !text.match(/\d+/g)?.includes(String(gesucht))))] },
    weg: luecke ? `${ende} − ${b} = ${a}. Es fehlen noch ${nullen(a)}: ${z10(a)} ⋅ ${z10(b)} = ${z10(ende)}.` : `Zuerst sind es ${nullen(a)}, dann kommen ${b} dazu: ${a} + ${b} = ${ende}. Das ist ${z10(ende)}.`,
    hinweise: [ZEIGT, HOCHNULL, `${z10(luecke ? b : a)} = ${t(10 ** (luecke ? b : a))}. Das sind ${nullen(luecke ? b : a)}.`],
    schritte: () => [eineStufe(luecke ? b : a), nullenZaehlen(b === gesucht ? b + 1 : b)],
  }
})

/* ═══════ 2. Hinauszoomen ═══════ */
const REGEL = 'Bild 1 ist 10 m breit. Jedes weitere Bild ist 10-mal so breit wie das Bild davor.'
/** Name mit Artikel, Grösse in Metern, was gemessen ist, Fürwort */
const DINGE: [string, number, 'lang' | 'hoch' | 'Durchmesser' | 'breit', string][] = [
  ['Ein Blauwal', 30, 'lang', 'er'], ['Ein Gelenkbus', 18, 'lang', 'er'], ['Ein Jumbo-Jet', 76, 'lang', 'er'],
  ['Die Kapellbrücke in Luzern', 205, 'lang', 'sie'], ['Der Eiffelturm', 330, 'hoch', 'er'], ['Der höchste Wolkenkratzer der Welt', 828, 'hoch', 'er'],
  ['Der Pilatus', 2128, 'hoch', 'er'], ['Das Matterhorn', 4478, 'hoch', 'es'], ['Der Mount Everest', 8849, 'hoch', 'er'], ['Der Säntis', 2502, 'hoch', 'er'],
  ['Der Bodensee', 63000, 'lang', 'er'], ['Der Genfersee', 73000, 'lang', 'er'], ['Der Gotthard-Basistunnel', 57000, 'lang', 'er'], ['Ein Marathon', 42195, 'lang', 'er'],
  ['Die Schweiz', 350000, 'breit', 'sie'], ['Die Aare', 288000, 'lang', 'sie'], ['Die Reuss', 164000, 'lang', 'sie'],
  ['Der Rhein', 1230000, 'lang', 'er'], ['Die Donau', 2850000, 'lang', 'sie'], ['Der Nil', 6650000, 'lang', 'er'], ['Der Mond', 3500000, 'Durchmesser', 'er'], ['Der Mars', 6800000, 'Durchmesser', 'er'], ['Der Merkur', 4900000, 'Durchmesser', 'er'],
  ['Die Erde', 12700000, 'Durchmesser', 'sie'], ['Die Venus', 12100000, 'Durchmesser', 'sie'], ['Der Neptun', 49500000, 'Durchmesser', 'er'],
  ['Der Jupiter', 143000000, 'Durchmesser', 'er'], ['Der Saturn', 120500000, 'Durchmesser', 'er'],
  ['Die Sonne', 1390000000, 'Durchmesser', 'sie'],
]
const zoom: PErzeuger = (s) => sammle(16000 + s, (z, i) => {
  if (s === 1) {
    const n = von(z, 2, 8), breite = z() < 0.5, w = 10 ** n, hinweise: [string, string, string] = ['Was passiert mit der Breite von einem Bild zum nächsten?', 'Bei jedem Schritt kommt eine Null dazu.', n > 2 ? 'Bild 2 ist 100 m breit.' : 'Bild 1 ist 10 m breit. Zoome einen Schritt hinaus.']
    const gemein = { sorte: String(breite), schluessel: `${breite}|${n}`, hinweise, weg: `Bild ${n} ist ${t(w)} m breit. Bild 1 hat eine Null, und bei jedem Schritt kommt eine dazu.`, schritte: () => [einmalZoomen(n > 2 ? n - 2 : 3), nullenZaehlen(n > 3 ? n - 1 : n + 1)] }
    if (breite) return {
      ...gemein, frage: `${REGEL} Wie breit ist Bild ${n}?`,
      spiel: { art: 'pGross', figur: 'zoom', tipp: 'Gehe von Bild zu Bild und multipliziere jedes Mal mit 10.', feld: feld('Breite', w, [
        [10 * n, `Du hast ${zehner(n).replaceAll('⋅', '+')} gerechnet. Jedes Bild ist aber 10-mal so breit wie das Bild davor.`], [w / 10, `So breit ist Bild ${n - 1}. Zoome noch einmal hinaus.`], [w * 10, 'Bild 1 ist schon 10 m breit. Du bist einen Schritt zu weit gegangen.'],
      ], 'm') },
    }
    return {
      ...gemein, frage: `${REGEL} Welches Bild ist ${t(w)} m breit?`,
      spiel: { art: 'pGross', figur: 'zoom', tipp: 'Gehe von Bild zu Bild und multipliziere jedes Mal mit 10.', feld: feld('Bild', n, [
        [n - 1, `Bild ${n - 1} ist erst ${t(w / 10)} m breit. Zoome noch einmal hinaus.`], [n + 1, `Bild ${n + 1} ist schon ${t(w * 10)} m breit. Das ist zu viel.`],
      ]) },
    }
  }
  if (s === 2) {
    const a = von(z, 1, 8), d = von(z, 2, 7), b = a + d, v = 10 ** d
    if (b > 10) return null
    return {
      schluessel: `${a}|${b}`, frage: `${REGEL} Wie viel mal so breit wie Bild ${a} ist Bild ${b}?`,
      spiel: { art: 'pGross', tipp: 'Gehe von Bild zu Bild und multipliziere jedes Mal mit 10.', feld: feld('Anzahl Mal', v, [
        [d, 'So viele Schritte sind es. Bei jedem Schritt wird das Bild 10-mal so breit.'], [10 * d, `Du hast ${d} ⋅ 10 gerechnet. Es wird aber bei jedem Schritt mit 10 multipliziert.`], [10 ** b, `So breit ist Bild ${b} in Metern. Gesucht ist der Vergleich mit Bild ${a}.`], [v * 10, 'Zähle die Schritte zwischen den Bildern, nicht die Bilder.'], [v / 10, `Du bist erst bei Bild ${b - 1}. Es fehlt noch ein Schritt.`],
      ]) },
      weg: `Von Bild ${a} bis Bild ${b} sind es ${d} Schritte: ${zehner(d)} = ${t(v)}. Bild ${b} ist ${t(v)}-mal so breit.`,
      hinweise: ['Was passiert mit der Breite von einem Bild zum nächsten?', 'Bei jedem Schritt kommt eine Null dazu.', `Bild ${a + 1} ist 10-mal so breit wie Bild ${a}.`],
      schritte: () => [einmalZoomen(Math.min(7, a === d - 1 ? a + 1 : a)), nullenZaehlen(d > 3 ? d - 1 : d + 1)],
    }
  }
  const x = DINGE[i]
  if (!x) return null
  const [name, w, art, wer] = x, n = Math.ceil(Math.log10(w)), klein = name[0].toLowerCase() + name.slice(1), rund = (art === 'hoch' && w !== 330) || w === 42195 ? '' : 'rund '
  const mass = art === 'Durchmesser' ? `${name} hat einen Durchmesser von ${rund}${t(w)} m.` : art === 'breit' ? `${name} ist von Westen nach Osten ${rund}${t(w)} m breit.` : `${name} ist ${rund}${t(w)} m ${art}.`
  return {
    schluessel: name, frage: `${REGEL}${art === 'hoch' ? ' Alle Bilder sind gleich hoch wie breit.' : ''} ${mass} Auf welchem Bild hat ${wer} zum ersten Mal ganz Platz?`,
    spiel: { art: 'tZahlen', tipp: 'Gehe von Bild zu Bild und multipliziere jedes Mal mit 10.', felder: [feld('Bild', n, [
      ...Array.from({ length: n - 1 }, (_, k): [number, string] => [k + 1, `Bild ${k + 1} ist ${t(10 ** (k + 1))} m breit. Das reicht noch nicht.`]),
      ...[1, 2, 3].map((k): [number, string] => [n + k, `Dort hat ${wer} auch Platz. Es gibt aber ein früheres Bild.`]),
    ])] },
    weg: `Bild ${n} ist ${t(10 ** n)} m breit. ${n > 1 ? `Bild ${n - 1} ist mit ${t(10 ** (n - 1))} m noch zu klein.` : ''}`,
    hinweise: ['Was passiert mit der Breite von einem Bild zum nächsten?', art === 'lang' ? `Suche das erste Bild, das breiter ist, als ${klein} lang ist.` : `Suche das erste Bild, das ${art === 'hoch' ? 'höher' : 'breiter'} ist als ${klein}.`, n > 3 ? `Bild ${n - 2} ist ${t(10 ** (n - 2))} m breit. Das ist zu klein.` : 'Bild 1 ist 10 m breit. Das ist zu klein.'],
    schritte: () => [einmalZoomen(Math.min(7, n > 2 ? n - 2 : 1)), nullenZaehlen(n > 8 ? 8 : n > 3 ? n - 1 : n + 1)],
  }
})

/* ═══════ 3. Post aus dem Weltraum ═══════ */
/** Zahl vorne mit «nach» Stellen nach dem Punkt, die letzte ist keine Null */
function vorne(z: Zufall, nach: number): number { for (;;) { const x = von(z, 10 ** nach + 1, 10 ** (nach + 1) - 1); if (x % 10) return x } }
const SAGT = 'Was sagt dir die Hochzahl?', RUECKT = 'Die Hochzahl sagt, um wie viele Stellen der Dezimalpunkt nach rechts rückt.'
const post: PErzeuger = (s) => sammle(16100 + s, (z) => {
  const sendet = (x: string) => `Die Sonde sendet ${x}. Schreibe die Zahl ganz aus.`
  if (s === 1) {
    const m = von(z, 2, 9), h = von(z, 2, 8), w = m * 10 ** h
    return {
      schluessel: `${m}|${h}`, frage: sendet(kurz(m, h)),
      spiel: { art: 'pGross', figur: 'tafel', tipp: 'Schreibe zuerst die Zehnerpotenz aus.', feld: feld('Zahl', w, [
        [m * 10 * h, `Du hast ${m} ⋅ 10 ⋅ ${h} gerechnet. ${z10(h)} ist aber eine 1 mit ${nullen(h)}.`], [w / 10, `Das ${h === 2 ? 'ist erst' : 'sind erst'} ${nullen(h - 1)}. Schau noch einmal auf die Hochzahl.`], [w * 10, 'Das ist eine Null zu viel. Schau noch einmal auf die Hochzahl.'], [10 ** h, `Das ist nur ${z10(h)}. Die Zahl vorne fehlt noch.`], [glatt(10 ** (h + 1) * m + 10 ** h), 'Schreibe zuerst die Zehnerpotenz aus.'],
      ]) },
      weg: `${z10(h)} = ${t(10 ** h)}. ${m} ⋅ ${t(10 ** h)} = ${t(w)}.`,
      hinweise: [SAGT, 'Die Hochzahl sagt, wie viele Nullen du anhängst.', `${z10(h)} = ${t(10 ** h)}.`],
      schritte: () => [punktWandert(m, 0, andere(h)), zehnerAus(h)],
    }
  }
  const nach = von(z, 1, 2), x = vorne(z, nach), m = x / 10 ** nach
  if (s === 2) {
    const h = von(z, nach + 2, 10), w = glatt(m * 10 ** h)
    return {
      schluessel: `${x}|${nach}|${h}`, sorte: String(nach), frage: sendet(kurz(m, h)),
      spiel: { art: 'pGross', tipp: 'Schreibe zuerst die Zehnerpotenz aus.', feld: feld('Zahl', w, [
        [x * 10 ** h, `Du hast ${nullen(h)} angehängt. Der Dezimalpunkt rückt aber ${stellen(h)} nach rechts, und ${nach === 1 ? 'eine Stelle ist' : 'zwei Stellen sind'} schon besetzt.`], [w / 10, `Das ist ${kurz(m, h - 1)}. Der Dezimalpunkt muss noch eine Stelle weiter.`], [w * 10, `Das ist ${kurz(m, h + 1)}. Der Dezimalpunkt ist eine Stelle zu weit gerückt.`],
      ]) },
      weg: `${kurz(m, h)} = ${t(w)}. Der Dezimalpunkt rückt ${stellen(h)} nach rechts.`,
      hinweise: [SAGT, RUECKT, `${kurz(m, nach)} = ${x}. Der Dezimalpunkt muss noch ${stellen(h - nach)} weiter.`],
      schritte: () => [punktWandert(m, nach, andere(h) < nach ? h + 1 : andere(h)), zehnerAus(h > 9 ? 9 : h)],
    }
  }
  const h = von(z, Math.max(3, nach + 1), 9), w = glatt(m * 10 ** h), oben = z() < 0.35, probe = (y: number) => `${y}\u00a0⋅\u00a0${z10(h)} = ${t(glatt(y * 10 ** h))}. Das ist zu ${y > m ? 'viel' : 'wenig'}.`
  return {
    schluessel: `${x}|${nach}|${h}|${oben}`, sorte: String(oben), frage: `${t(w)} = ${oben ? `${m}\u00a0⋅\u00a010 hoch □` : `□\u00a0⋅\u00a0${z10(h)}`}. Welche Zahl gehört ins Kästchen?`,
    spiel: { art: 'pGross', tipp: oben ? 'Zähle, um wie viele Stellen der Dezimalpunkt nach rechts rückt.' : 'Schreibe zuerst die Zehnerpotenz aus.', feld: oben ? feld('Zahl', h, [
      [h - nach, 'Du hast nur die Nullen gezählt. Der Dezimalpunkt rückt aber auch an den anderen Ziffern vorbei.'], [h + 1, 'Du hast alle Ziffern gezählt. Zähle nur die Stellen nach der ersten Ziffer.'], [h - 1, `${kurz(m, h - 1)} = ${t(glatt(m * 10 ** (h - 1)))}. Das ist zu wenig.`],
    ]) : feld('Zahl', m, [...(nach === 2 ? [x] : []), glatt(m * 10), glatt(m / 10), w].map((y): [number, string] => [y, y === w ? 'Das ist die ganze Zahl. Ein Teil davon steckt schon in der Zehnerpotenz.' : probe(y)])) },
    weg: oben ? `Von ${m} bis ${t(w)} rückt der Dezimalpunkt ${stellen(h)} nach rechts. Ins Kästchen gehört die ${h}.` : `${z10(h)} = ${t(10 ** h)}, und ${kurz(m, h)} = ${t(w)}. Ins Kästchen gehört ${m}.`,
    hinweise: [SAGT, RUECKT, oben ? `${kurz(m, nach)} = ${x}. Der Dezimalpunkt muss noch weiter.` : `${z10(h)} = ${t(10 ** h)}. Wie oft hat das in ${t(w)} Platz?`],
    schritte: () => { const y = m === 2.5 ? 3.6 : 2.5; return [punktWandert(y, 1, andere(h)), zehnerAus(oben ? andere(h) : h)] },
  }
})
/** Die Zehnerpotenz ausschreiben, sie erscheint danach in der Stellentafel */
const zehnerAus = (h: number) => zk('Die Zehnerpotenz ausschreiben', `Schreibe ${z10(h)} ganz aus.`, `${z10(h)} =`, 10 ** h, 'Schreibe eine 1 und hänge so viele Nullen an, wie die Hochzahl sagt.', `${z10(h)} = ${t(10 ** h)}. Das ist eine 1 mit ${nullen(h)}.`, { art: 'tafel', zu: true, zeilen: [{ text: z10(h), wert: 10 ** h }] })

/* ═══════ 4. Rekordliste ═══════ */
const karte = (m: number, h: number): PKarte & { m: number; zehn: number } => ({ text: kurz(m, h), wert: glatt(m * 10 ** h), m, zehn: h })
const STELLENTEIL = 'Welcher Teil sagt dir, wie viele Stellen die Zahl hat?', ZUERST = 'Vergleiche zuerst die Hochzahlen, danach die Zahlen vorne.'
/** So viele Stellen hat die ausgeschriebene Zahl */
const laenge = (w: number) => String(Math.floor(w)).length
const unterStelle = (a: { text: string; wert: number }, b: { text: string; wert: number }) => {
  const [g, k] = a.wert >= b.wert ? [a, b] : [b, a], n = laenge(g.wert), gleich = laenge(k.wert) === n
  return zk('Stelle unter Stelle', gleich ? 'Beide Zahlen stehen Stelle unter Stelle. Wie viele Stellen haben sie?' : 'Die Zahlen stehen Stelle unter Stelle. Wie viele Stellen hat die längere Zahl?', 'Stellen:', n, 'Zähle alle Ziffern, auch die Nullen.', gleich ? (a.wert === b.wert ? `Beide haben ${n} Stellen und die gleichen Ziffern.` : `Beide haben ${n} Stellen. Jetzt entscheidet die erste Ziffer, die verschieden ist.`) : `${g.text} hat ${n} Stellen, ${k.text} hat nur ${laenge(k.wert)}. Mehr Stellen heisst: mehr wert.`, { art: 'tafel', zeilen: [a, b].map(({ text, wert }) => ({ text, wert })) })
}
const NAMEN = ['Kiro', 'Zuma', 'Tavi', 'Nola', 'Orbo', 'Pelu', 'Rika', 'Sumo', 'Lunis', 'Mirra']
const rekord: PErzeuger = (s) => sammle(16200 + s, (z, i) => {
  if (s === 1) {
    const h = von(z, 3, 8), gleich = z() < 0.2, m = von(z, 2, 9), weniger = [0, 0, 1, 1, 2][von(z, 0, 4)]
    const a = gleich ? karte(m * 10, h - 1) : karte(m, h), b = gleich ? karte(m, h) : karte(weniger ? von(z, m, 9) : von(z, 2, 9), h - weniger)
    /* Bei verschiedenen Hochzahlen ist die Zahl vorne bei der kleineren Karte gleich gross oder grösser */
    if (!gleich && a.wert === b.wert) return null
    const [l, r] = z() < 0.5 ? [a, b] : [b, a], gross = l.wert >= r.wert ? l : r, klein = gross === l ? r : l
    const tipp = gleich ? 'Schreibe beide Zahlen aus und zähle die Stellen.' : klein.zehn === gross.zehn ? `Beide haben ${z10(l.zehn)}. Jetzt entscheidet die Zahl vorne.` : klein.m > gross.m ? `${klein.m} ist mehr als ${gross.m}. Schau aber auch auf die Hochzahlen.` : 'Vergleiche die Hochzahlen noch einmal.'
    return {
      schluessel: [a.text, b.text].sort().join(), sorte: gleich ? 'gleich' : a.zehn === b.zehn ? 'vorne' : 'hoch', frage: 'Was ist mehr?',
      spiel: { art: 'pWaage', offen: true, a: { text: l.text, wert: l.wert }, b: { text: r.text, wert: r.wert }, tippA: tipp, tippB: tipp, tippGleich: 'Schreibe beide Zahlen aus und zähle die Stellen.' },
      weg: `${l.text} = ${t(l.wert)}, und ${r.text} = ${t(r.wert)}. ${gleich ? 'Beide sind gleich viel wert.' : `Mehr ist ${gross.text}.`}`,
      hinweise: [STELLENTEIL, gleich ? 'Schreibe beide Zahlen aus und vergleiche die Anzahl Stellen.' : ZUERST, `${klein.text} = ${t(klein.wert)}.`],
      schritte: () => [punktWandert(klein.m, 0, klein.zehn), unterStelle(l, r)],
    }
  }
  if (s === 2) {
    const h = von(z, 3, 6), hs = mische(z, [h, h + 1, h + 1, h + 2]), l = hs.map((e) => { const x = von(z, 11, 99); return karte(x / 10, e) })
    const sort = [...l].sort((x, y) => x.wert - y.wert), paar = l.filter((x) => x.zehn === h + 1)
    /* Wer nur die Zahl vorne anschaut, soll nicht zufällig richtig liegen */
    if (new Set(l.map((x) => x.m)).size < 4 || Math.abs(paar[0].m - paar[1].m) < 0.3 || sort[0].m < sort[3].m) return null
    const k = sort[0], dez = k.m % 1 ? 1 : 0
    return {
      schluessel: `${sort.map((x) => x.text)}`, frage: 'Ordne vom kleinsten zum grössten Wert.', spiel: { art: 'pOrdnen', karten: l.map(({ text, wert, zehn }) => ({ text, wert, zehn })) },
      weg: `Die Reihenfolge ist ${sort.map((x) => x.text).join(', ')}. Ausgeschrieben: ${sort.map((x) => t(x.wert)).join(', ')}.`,
      hinweise: [STELLENTEIL, ZUERST, `${k.text} = ${t(k.wert)}.`],
      schritte: () => [punktWandert(k.m, dez, k.zehn), unterStelle(sort[1], sort[2])],
    }
  }
  const echt = i === 0, q = echt ? 3 : von(z, 2, 6), d = echt ? 1 : von(z, 1, 3), m = echt ? 1.5 : waehle(z, [1.1, 1.2, 1.3, 1.5, 1.6, 2, 2.1, 2.5, 3, 4]), h = echt ? 8 : von(z, 6, 9 - d), n = glatt(m * q)
  if (n >= 10) return null
  const a = karte(m, h), b = karte(n, h + d), w = q * 10 ** d, [p1, p2] = mische(z, NAMEN)
  return {
    schluessel: echt ? 'neptun' : `${m}|${q}|${h}|${d}`, sorte: echt ? 'echt' : 'erfunden',
    frage: echt ? `Die Erde ist rund ${a.text}\u00a0km von der Sonne entfernt, der Neptun rund ${b.text}\u00a0km. Wie viel mal so weit ist das?` : `Der Planet ${p1} ist ${a.text}\u00a0km von seinem Stern entfernt, der Planet ${p2} ${b.text}\u00a0km. Wie viel mal so weit ist ${p2} vom Stern entfernt?`,
    spiel: { art: 'pGross', tipp: 'Schreibe die Zahlen ganz aus.', feld: feld('Anzahl Mal', w, [
      [q, 'Du hast nur die Zahlen vorne dividiert. Schau auch auf die Zehnerpotenzen.'], [10 ** d, `${z10(h + d)} ist ${t(10 ** d)}-mal so viel wie ${z10(h)}. Schau auch auf die Zahlen vorne.`], [b.wert - a.wert, 'Du hast subtrahiert. Gefragt ist aber, wie viel mal so weit es ist.'],
      [w * 10, 'Das ist eine Null zu viel. Vergleiche die Hochzahlen noch einmal.'], ...(d > 1 ? [[w / 10, 'Es fehlt noch eine Null. Vergleiche die Hochzahlen noch einmal.'] as [number, string]] : []), [q * d, `Der Unterschied der Hochzahlen ist ${d}. Er sagt, wie viele Nullen dazukommen.`],
    ]) },
    weg: `${n} : ${m} = ${q}, und ${z10(h + d)} ist ${t(10 ** d)}-mal so viel wie ${z10(h)}. ${q} ⋅ ${t(10 ** d)} = ${t(w)}.`,
    hinweise: [STELLENTEIL, 'Dividiere die Zahlen vorne. Vergleiche danach die Zehnerpotenzen.', `${n} : ${m} = ${q}. Jetzt fehlen noch die Zehnerpotenzen.`],
    schritte: () => [punktWandert(m, m % 1 ? 1 : 0, h), unterStelle({ text: z10(h), wert: 10 ** h }, { text: z10(h + d), wert: 10 ** (h + d) })],
  }
})

export const WURZEL3: Record<string, PErzeuger> = { 'wurzel3-rakete': rakete, 'wurzel3-zoom': zoom, 'wurzel3-post': post, 'wurzel3-rekord': rekord }
