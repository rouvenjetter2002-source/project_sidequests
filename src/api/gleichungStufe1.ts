/* «Gleichungen», Level 1: Gleich schwer, gleich viel (docs/STUFENPLAN-GLEICHUNGEN.md). Noch ohne Buchstaben. */
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { fehler, mische, sammle, waehle, wk, zk, type GErzeuger, type GlBild } from './gleichungBau'
import { summe, waageLoesungen, type GBand } from './gleichungSpiel'

const kg = (l: number[]) => (l.length < 2 ? `${l[0]} kg` : `${l.slice(0, -1).map((x) => `${x} kg`).join(', ')} und ${l[l.length - 1]} kg`)
const verschieden = (l: number[]) => new Set(l).size === l.length
/** Die Karte zum Gleichheitszeichen: Die Waage steht gerade, das Zeichen erscheint in der Mitte */
const zeichenKarte = (b: GlBild): ErkKarte => wk('Was heisst das Zeichen =?', 'Steht die Waage gerade, darf in der Mitte ein = stehen. Was bedeutet es?', ['das gibt', 'gleich viel', 'mehr'], 'gleich viel',
  'Vergleiche die beiden Seiten der Waage.', 'Links und rechts ist gleich viel. Das heisst nicht, dass rechts ein Ergebnis steht.', b)

/* ═══════ 1. Waage ausgleichen ═══════ */
const waage: GErzeuger = (s) => sammle(12100 + s, (z) => {
  if (s === 1) {
    const l = [von(z, 3, 19), von(z, 3, 19)], r = von(z, 3, 19), L = summe(l), w = L - r
    if (w < 2 || !verschieden([...l, r, w, L])) return null
    return {
      schluessel: `${[...l].sort()}|${r}`, frage: `Links liegen ${kg(l)}. Rechts liegen ${r} kg. Welches Gewicht fehlt rechts, damit die Waage gerade steht?`,
      spiel: { art: 'gZahl', name: 'Gewicht', wert: w, einheit: 'kg', waage: { links: l, rechts: [r] }, tipp: 'Rechne aus, wie schwer die rechte Seite mit deinem Gewicht ist.', fehler: fehler(w, [
        [L, 'So schwer ist die linke Seite. Rechts liegt aber schon etwas.'], [L + r, 'Du hast alle Gewichte zusammengezählt. Vergleiche zuerst links und rechts.'],
      ]) },
      weg: `Links sind es ${l[0]} + ${l[1]} = ${L} kg. ${L} − ${r} = ${w} kg fehlen rechts.`,
      hinweise: ['Wie schwer ist jede Seite?', 'Die Waage steht gerade, wenn beide Seiten gleich schwer sind.', `Links sind es ${l[0]} + ${l[1]} = ${L} kg.`],
      schritte: () => [
        zk('Beide Seiten vergleichen', `Links liegen ${kg(l)}. Wie schwer ist die linke Seite?`, 'Links:', L, `Zähle ${l[0]} und ${l[1]} zusammen.`, `${l[0]} + ${l[1]} = ${L}. Links sind es ${L} kg, rechts erst ${r} kg.`, { art: 'waage', links: l, rechts: [r], summen: [`${L} kg`, `${r} kg`], neigung: [null, L - r] }),
        zeichenKarte({ art: 'waage', links: l, rechts: [r, '?'], davor: [`${L} kg`, `${L} kg`], neigung: [null, 0] }),
        wk('Die passende Rechnung', `Rechts liegen schon ${r} kg. Zusammen müssen es ${L} kg werden. Welche Rechnung passt?`, mische(z, [`${r} + □ = ${L}`, `${L} + ${r} = □`, `${r} + ${L} = □`].slice(0, 2).concat(`□ − ${r} = ${L}`)), `${r} + □ = ${L}`, 'Rechts liegen schon Gewichte, und eines kommt dazu.', `${r} kg und das fehlende Gewicht sind zusammen ${L} kg.`, { art: 'waage', links: l, rechts: [r], neu: '?', neigung: [L - r, 0] }),
      ],
    }
  }
  if (s === 2) {
    const l = [von(z, 8, 24), von(z, 5, 19)], a = von(z, 3, 14), b = von(z, 3, 14), L = summe(l), r = L - a - b, dazu = [von(z, 3, 16), von(z, 3, 16)]
    const auswahl = [a, b, ...dazu].sort((x, y) => x - y)
    if (r < 5 || !verschieden(auswahl) || !verschieden([...l, r]) || auswahl.includes(L - r) || L - r === r) return null
    const spiel = { art: 'gLegen' as const, links: l, rechts: [r], auswahl }
    if (waageLoesungen(spiel).length !== 1) return null
    const [g1, g2] = [Math.min(a, b), Math.max(a, b)], rest = L - r
    return {
      schluessel: `${l}|${auswahl}`, frage: `Links liegen ${kg(l)}, rechts ${r} kg. Lege rechts zwei Gewichte dazu, damit die Waage gerade steht.`, spiel,
      weg: `Links sind es ${L} kg. Rechts fehlen ${L} − ${r} = ${rest} kg, und ${g1} + ${g2} = ${rest}.`,
      hinweise: ['Wie schwer ist jede Seite?', 'Die Waage steht gerade, wenn beide Seiten gleich schwer sind.', `Links sind es ${l[0]} + ${l[1]} = ${L} kg.`],
      schritte: () => [
        zk('Beide Seiten vergleichen', `Links liegen ${kg(l)}. Wie schwer ist die linke Seite?`, 'Links:', L, `Zähle ${l[0]} und ${l[1]} zusammen.`, `${l[0]} + ${l[1]} = ${L}. Links sind es ${L} kg, rechts erst ${r} kg.`, { art: 'waage', links: l, rechts: [r], summen: [`${L} kg`, `${r} kg`], neigung: [null, rest] }),
        zeichenKarte({ art: 'waage', links: l, rechts: [r, '?'], davor: [`${L} kg`, `${L} kg`], neigung: [null, 0] }),
        zk('Wie viel fehlt noch?', `Rechts liegen erst ${r} kg. Wie viele kg fehlen noch bis ${L} kg?`, 'Es fehlen:', rest, `Rechne ${L} − ${r}.`, `${r} + ${rest} = ${L}. Suche jetzt zwei Gewichte, die zusammen ${rest} kg schwer sind.`, { art: 'waage', links: l, rechts: [r], neu: rest, neigung: [rest, 0] }),
      ],
    }
  }
  const w = von(z, 3, 12), d = 2 * w, x = von(z, 3, 15), links = mische(z, [d, w, x]), L = summe(links), r = L - d
  if (!verschieden([d, w, x, r]) || r > 40) return null
  return {
    schluessel: `${w}|${x}`, frage: `Links liegen ${kg(links)}, rechts ${r} kg. Lege ein Gewicht von links nach rechts, damit die Waage gerade steht.`, spiel: { art: 'gSchieben', links, rechts: [r] },
    weg: `Links ${L} − ${w} = ${L - w} kg, rechts ${r} + ${w} = ${r + w} kg. Beide Seiten sind gleich schwer.`,
    hinweise: ['Wie schwer ist jede Seite?', 'Was du verschiebst, fehlt links und kommt rechts dazu.', `Links sind es ${L} kg, rechts ${r} kg.`],
    schritte: () => [
      zk('Beide Seiten vergleichen', `Links liegen ${kg(links)}, rechts ${r} kg. Um wie viele kg ist links schwerer?`, 'Unterschied:', d, `Links sind es zusammen ${L} kg.`, `${L} − ${r} = ${d}. Links ist ${d} kg schwerer.`, { art: 'waage', links, rechts: [r], summen: [`${L} kg`, `${r} kg`], neigung: [null, d] }),
      wk('Was passiert beim Verschieben?', 'Probiere es mit 1 kg: Es rutscht von links nach rechts. Um wie viel wird der Unterschied kleiner?', ['gar nicht', 'um 1 kg', 'um 2 kg'], 'um 2 kg', 'Links wird es leichter. Was passiert gleichzeitig rechts?', `Links fehlt 1 kg, und rechts kommt 1 kg dazu. Der Unterschied ist noch ${d - 2} kg.`, { art: 'waage', links: [L - 1, 1], rechts: [r], weg: 1, davor: [`${L} kg`, `${r} kg`], summen: [`${L - 1} kg`, `${r + 1} kg`], neigung: [d, d - 2] }),
    ],
  }
})

/* ═══════ 2. Links wie rechts ═══════ */
const EINSETZEN = 'Setze deine Zahl ein und rechne beide Seiten aus. Sind sie gleich?', WAS = 'Was bedeutet das Zeichen = zwischen den zwei Rechnungen?', VOLL = 'Links und rechts muss gleich viel herauskommen. Rechne zuerst die Seite aus, auf der nichts fehlt.'
const gleich: GErzeuger = (s) => sammle(12200 + s, (z, i) => {
  if (s === 1) {
    if (i % 2) {
      const a = von(z, 3, 9), b = von(z, 3, 9), L = a * b, k = von(z, 2, 9), links = `${a} ⋅ ${b}`
      if (a === b || L < 15 || a + b === L || L - k <= 10 || k === b) return null
      const gut = `${L - k} + ${k}`
      return {
        schluessel: links, sorte: 'mal', frage: `Welche Rechnung passt rechts vom Gleichheitszeichen? ${links} = …`,
        wahl: { richtig: 0, tipp: 'Rechne beide Seiten aus und vergleiche.', antworten: [
          { text: gut, feedback: `Links sind es ${links} = ${L}, rechts ${gut} = ${L}.` }, { text: `${a} + ${b}`, feedback: 'Die Zahlen sind gleich, das Zeichen aber nicht. Rechne beide Seiten aus.' },
          { text: `${L} + ${b}`, feedback: `${L} ist schon die ganze linke Seite. Rechts kommt noch ${b} dazu.` }, { text: `${a - 1} ⋅ ${b}`, feedback: `Links ist es ${a}-mal die ${b}, rechts nur ${a - 1}-mal.` },
        ] },
        weg: `Links sind es ${links} = ${L}, rechts ${gut} = ${L}.`, hinweise: [WAS, 'Rechne beide Seiten aus und vergleiche.', `Links sind es ${L}.`],
        schritte: () => linkeSeite(links, L),
      }
    }
    const a = von(z, 3, 15), b = von(z, 3, 15), L = a + b, p = waehle(z, [2, 3, 4, 5, 6]), q = L / p, links = `${a} + ${b}`
    if (a === b || !Number.isInteger(q) || q < 2 || q > 10 || L < 10 || a * b === L || [a, b].includes(p) && [a, b].includes(q)) return null
    const gut = `${p} ⋅ ${q}`
    return {
      schluessel: `${links}`, sorte: 'plus', frage: `Welche Rechnung passt rechts vom Gleichheitszeichen? ${links} = …`,
      wahl: { richtig: 0, tipp: 'Rechne beide Seiten aus und vergleiche.', antworten: [
        { text: gut, feedback: `Links sind es ${links} = ${L}, rechts ${gut} = ${L}.` }, { text: `${a} ⋅ ${b}`, feedback: 'Die Zahlen sind gleich, das Zeichen aber nicht. Rechne beide Seiten aus.' },
        { text: `${L} + ${b}`, feedback: `${L} ist schon die ganze linke Seite. Rechts kommt noch ${b} dazu.` }, { text: `${a - 1} + ${b}`, feedback: `Links sind es ${a} und ${b}, rechts nur ${a - 1} und ${b}.` },
      ] },
      weg: `Links sind es ${links} = ${L}, rechts ${gut} = ${L}.`, hinweise: [WAS, 'Rechne beide Seiten aus und vergleiche.', `Links sind es ${L}.`],
      schritte: () => linkeSeite(links, L),
    }
  }
  if (s === 2) {
    const form = i % 3, a = von(z, 6, 38), b = von(z, 3, 19), c = von(z, 3, 19), minus = form === 2, L = minus ? a - b : a + b, w = minus ? L + c : L - c
    if (L < 5 || w < 2 || !verschieden([a, b, c]) || [a, b, c, L].includes(w) || c === L) return null
    const links = `${a} ${minus ? '−' : '+'} ${b}`, rechts = form === 0 ? `□ + ${c}` : form === 1 ? `${c} + □` : `□ − ${c}`
    return {
      schluessel: `${links}|${c}`, sorte: `${form}`, frage: 'Welche Zahl fehlt in der Lücke?',
      spiel: { art: 'gZahl', name: 'Fehlende Zahl', wert: w, einheit: '', rechnung: `${links} = ${rechts}`, tipp: EINSETZEN, fehler: fehler(w, minus
        ? [[L, `So viel ist die linke Seite. Rechts kommen aber noch ${c} weg.`], [L - c, `Rechts kommen noch ${c} weg. Ist deine Zahl dafür gross genug?`]]
        : [[L, `So viel ist die linke Seite. Rechts ${form ? `stehen aber schon ${c}` : `kommen aber noch ${c} dazu`}.`], [L + c, 'Du hast alle Zahlen zusammengezählt. Links und rechts sind zwei eigene Rechnungen.']]) },
      weg: `Links sind es ${links} = ${L}. Rechts passt ${rechts.replace('□', String(w))} = ${L}.`, hinweise: [WAS, VOLL, `Links sind es ${L}.`],
      schritte: () => [...linkeSeite(links, L, rechts), wk('Die passende Rechnung', `Auch rechts müssen es ${L} sein. Welche Rechnung passt?`, mische(z, [`${rechts} = ${L}`, `${L} + ${c} = □`, `${c} + ${L} = □`].slice(0, 2).concat(`□ = ${L}`)).filter((x, k, l) => l.indexOf(x) === k), `${rechts} = ${L}`, 'Schreibe die rechte Seite ab und dahinter, wie viel es sein muss.', minus ? `Von der gesuchten Zahl kommen ${c} weg. Dann bleiben ${L}.` : `Zur gesuchten Zahl kommen ${c}. Dann sind es ${L}.`, { art: 'waage', links: [links], rechts: [rechts], davor: [String(L), '?'], summen: [String(L), String(L)], neigung: [null, 0] })],
    }
  }
  const teilen = i % 2 === 0, d = von(z, 3, 9), w = von(z, 3, 12), L = d * w, b = von(z, 3, 9), c = von(z, 2, 12), zuerst = teilen ? L - c : L + c, a = teilen ? zuerst * b : zuerst / b
  if (zuerst < 3 || zuerst > 60 || !Number.isInteger(a) || a < 3 || a > (teilen ? 100 : 12) || (teilen && zuerst > 12) || [a, b, c, d, L, zuerst].includes(w) || b === d) return null
  const links = teilen ? `${a} ÷ ${b} + ${c}` : `${a} ⋅ ${b} − ${c}`, rechts = `□ ⋅ ${d}`, erst = teilen ? `${a} ÷ ${b}` : `${a} ⋅ ${b}`
  return {
    schluessel: `${links}|${d}`, sorte: teilen ? 'geteilt' : 'mal', frage: 'Welche Zahl fehlt in der Lücke?',
    spiel: { art: 'gZahl', name: 'Fehlende Zahl', wert: w, einheit: '', rechnung: `${links} = ${rechts}`, tipp: EINSETZEN, fehler: fehler(w, [
      [L, `So viel ist die linke Seite. Rechts wird deine Zahl aber noch mit ${d} multipliziert.`], [zuerst / d, `Links steht noch ${teilen ? '+' : '−'} ${c}. Rechne die ganze linke Seite aus.`], [zuerst, `Links steht noch ${teilen ? '+' : '−'} ${c}. Rechne die ganze linke Seite aus.`],
      [L * d, `Du hast mit ${d} multipliziert. Rechne nach: Sind beide Seiten gleich?`], [L - d, `Rechts steht ein Mal, kein Plus.`],
    ]) },
    weg: `Links sind es ${zuerst} ${teilen ? '+' : '−'} ${c} = ${L}. Rechts passt ${w} ⋅ ${d} = ${L}.`, hinweise: [WAS, VOLL, `${erst} = ${zuerst}. Dann ${teilen ? `kommen noch ${c} dazu` : `kommen noch ${c} weg`}.`],
    schritte: () => [
      zk('Der erste Schritt', `Links steht ${links}. Rechne zuerst ${erst}. Wie viel gibt das?`, 'Ergebnis:', zuerst, teilen ? `Suche in der ${b}er-Reihe.` : `Das findest du in der ${b}er-Reihe.`, `${erst} = ${zuerst}. ${teilen ? 'Geteilt' : 'Mal'} kommt vor ${teilen ? 'plus' : 'minus'}.`, { art: 'waage', links: [links], rechts: [rechts], neigung: [null, null], summen: [`${zuerst} ${teilen ? '+' : '−'} ${c}`, ''] }),
      zk('Die ganze linke Seite', `Rechne ${zuerst} ${teilen ? '+' : '−'} ${c}. Wie viel ist die ganze linke Seite?`, 'Links:', L, `${teilen ? 'Zähle' : 'Ziehe'} ${c} ${teilen ? 'dazu' : 'ab'}.`, `Links sind es ${L}.`, { art: 'waage', links: [links], rechts: [rechts], davor: [`${zuerst} ${teilen ? '+' : '−'} ${c}`, ''], summen: [String(L), ''], neigung: [null, null] }),
      zeichenKarte({ art: 'waage', links: [links], rechts: [rechts], davor: [String(L), '?'], summen: [String(L), String(L)], neigung: [null, 0] }),
    ],
  }
})
function linkeSeite(links: string, L: number, rechts = '?'): ErkKarte[] {
  return [
    zk('Die linke Seite', `Links steht ${links}. Wie viel ist das?`, 'Links:', L, 'Rechne nur die linke Seite aus.', `${links} = ${L}.`, { art: 'waage', links: [links], rechts: [rechts], summen: [String(L), ''], neigung: [null, null] }),
    zeichenKarte({ art: 'waage', links: [links], rechts: [rechts], davor: [String(L), '?'], summen: [String(L), String(L)], neigung: [null, 0] }),
  ]
}

/* ═══════ 3. Murmelschachteln ═══════ */
const KINDER = [['Mia', 'Tim'], ['Lea', 'Nico'], ['Ana', 'Ben'], ['Sara', 'Luan'], ['Jana', 'Elia'], ['Nora', 'Leo']] as const
/** Mit dieser falschen Zahl zeigt die Karte «Die Probe», wie man prüft */
const daneben = (w: number) => (w % 3 === 0 ? w - 1 : w % 3 === 1 ? w - 2 : w + 1)
const NACH = 'Lege in Gedanken deine Anzahl in jede Schachtel und zähle nach.'
const einzelne = (n: number) => (n === 1 ? '1 einzelne Murmel' : `${n} einzelne Murmeln`)
const schachteln = (n: number) => (n === 1 ? '1 Schachtel' : `${n} Schachteln`)
const murmeln: GErzeuger = (s) => sammle(12300 + s, (z) => {
  const [p, q] = waehle(z, KINDER)
  if (s === 1) {
    const k = von(z, 2, 6), w = von(z, 3, 12), n = k * w
    if (k === w || n > 48) return null
    return {
      schluessel: `${k}|${w}`, frage: `In ${k} Schachteln sind zusammen ${n} Murmeln. In jeder Schachtel sind gleich viele. Wie viele Murmeln sind in einer Schachtel?`,
      spiel: { art: 'gZahl', name: 'In einer Schachtel', wert: w, einheit: '', murmeln: { k, ganz: n }, tipp: NACH, fehler: fehler(w, [
        [n - k, `Du hast ${k} weggenommen. Verteile alle ${n} Murmeln auf die ${k} Schachteln.`], [n * k, `So viele Murmeln gibt es gar nicht. Alle Schachteln zusammen haben ${n}.`], [n, 'So viele sind in allen Schachteln zusammen. Gesucht ist eine Schachtel.'],
      ]) },
      weg: `${n} ÷ ${k} = ${w}. Denn ${k} ⋅ ${w} = ${n}.`,
      hinweise: ['Was weisst du über alle Schachteln?', 'Alle Schachteln haben gleich viele. Verteile die Murmeln gerecht.', 'Lege zuerst in jede Schachtel 2 Murmeln. Wie viele hast du noch?'],
      schritte: () => [
        zk('Gerecht verteilen', 'Lege zuerst in jede Schachtel eine Murmel. Wie viele Murmeln brauchst du dafür?', 'Murmeln:', k, 'Zähle die Schachteln: Jede bekommt eine Murmel.', `Für jede Runde brauchst du ${k} Murmeln. Wie viele Runden gibt es mit ${n} Murmeln?`, { art: 'murmeln', reihen: [{ k, lose: 0 }], ganz: n, verteilen: true }),
        malKarte(z, k, n, 'Schachteln', { art: 'murmeln', reihen: [{ k, lose: 0 }], ganz: n, zaehlen: true }),
      ],
    }
  }
  if (s === 2) {
    const k = von(z, 2, 6), w = von(z, 3, 12), l = von(z, 2, 9), n = k * w + l, p0 = daneben(w)
    if (n > 60 || w === l || w === k || k * w === l) return null
    return {
      schluessel: `${k}|${w}|${l}`, frage: `${p} hat ${schachteln(k)} und dazu ${einzelne(l)}. Zusammen sind es ${n} Murmeln. In jeder Schachtel sind gleich viele. Wie viele Murmeln sind in einer Schachtel?`,
      spiel: { art: 'gZahl', name: 'In einer Schachtel', wert: w, einheit: '', tipp: NACH, fehler: fehler(w, [
        [k * w, 'So viele sind in allen Schachteln zusammen. Gesucht ist eine Schachtel.'], [(n + l) / k, `Die ${l} einzelnen Murmeln sind in den ${n} schon dabei.`], [n / k, `Neben den Schachteln liegen noch ${l} einzelne Murmeln.`], [n - k - l, `Du hast ${k} weggenommen. Verteile die Murmeln auf die ${k} Schachteln.`],
      ]) },
      weg: `${n} − ${l} = ${k * w} Murmeln sind in den Schachteln. ${k * w} ÷ ${k} = ${w}.`,
      hinweise: ['Welche Murmeln sind nicht in einer Schachtel?', 'Nimm zuerst die einzelnen Murmeln weg.', `${n} − ${l} = ${k * w} Murmeln sind in den Schachteln.`],
      schritte: () => [
        zk('Zuerst das Einzelne weg', `Zusammen sind es ${n} Murmeln. Nimm die ${l} einzelnen weg. Wie viele sind in den Schachteln?`, 'Murmeln:', k * w, `Rechne ${n} − ${l}.`, `${n} − ${l} = ${k * w}. So viele sind in den ${k} Schachteln zusammen.`, { art: 'murmeln', reihen: [{ k, lose: l }], ganz: n, weg: { k: 0, lose: l } }),
        malKarte(z, k, k * w, 'Schachteln', { art: 'murmeln', reihen: [{ k, lose: 0 }], ganz: k * w, zaehlen: true }),
        zk('Die Probe', `So prüfst du eine Zahl: Wären es ${p0} pro Schachtel, wie viele Murmeln wären es dann mit den ${l} einzelnen?`, 'Zusammen:', k * p0 + l, `Rechne ${k} ⋅ ${p0} + ${l}.`, `${k} ⋅ ${p0} + ${l} = ${k * p0 + l}. Es müssen aber ${n} sein. Also stimmt ${p0} nicht.`, { art: 'murmeln', reihen: [{ k, lose: l }], offen: p0 }),
      ],
    }
  }
  const kb = von(z, 1, 3), m = von(z, 2, 3), ka = kb + m, w = von(z, 3, 12), la = von(z, 1, 6), lb = la + m * w, mehr = m * w
  if (ka > 5 || lb > 24 || mehr === la || [ka, kb, la, m].includes(w)) return null
  return {
    schluessel: `${ka}|${kb}|${w}|${la}`, frage: `${p} hat ${schachteln(ka)} und ${einzelne(la)}. ${q} hat ${schachteln(kb)} und ${einzelne(lb)}. Beide haben gleich viele Murmeln, und in jeder Schachtel sind gleich viele. Wie viele Murmeln sind in einer Schachtel?`,
    spiel: { art: 'gZahl', name: 'In einer Schachtel', wert: w, einheit: '', tipp: NACH, fehler: fehler(w, [
      [mehr, `So viele sind in ${m} Schachteln zusammen. Gesucht ist eine Schachtel.`], [mehr / (ka + kb), `Zähle die Schachteln von ${p} und ${q} nicht zusammen. Vergleiche, wer wie viele Schachteln mehr hat.`],
      [(lb + la) / m, `Beide haben einzelne Murmeln. Wie viele hat ${q} mehr als ${p}?`], [lb / m, `Auch ${p} hat einzelne Murmeln. Wie viele hat ${q} mehr?`], [mehr / ka, `Auch ${q} hat Schachteln. Vergleiche, wer wie viele Schachteln mehr hat.`],
    ]) },
    weg: `Nimm bei beiden ${schachteln(kb)} und ${einzelne(la)} weg. ${m} Schachteln sind gleich viel wie ${mehr} Murmeln. ${mehr} ÷ ${m} = ${w}.`,
    hinweise: ['Was haben beide Kinder gemeinsam?', 'Nimm bei beiden gleich viel weg. Dann haben sie immer noch gleich viel.', `Nimm bei beiden ${schachteln(kb)} weg. ${p} hat noch ${schachteln(m)} und ${einzelne(la)}.`],
    schritte: () => [
      zk('Bei beiden Schachteln weg', `Nimm bei beiden ${schachteln(kb)} weg. Dann haben sie immer noch gleich viel. Wie viele Schachteln hat ${p} noch?`, 'Schachteln:', m, `Rechne ${ka} − ${kb}.`, `${p} hat noch ${m} Schachteln, ${q} hat keine mehr.`, { art: 'murmeln', reihen: [{ name: p, k: ka, lose: la }, { name: q, k: kb, lose: lb }], weg: { k: kb, lose: 0 } }),
      zk('Bei beiden Murmeln weg', `Nimm bei beiden ${einzelne(la)} weg. Wie viele einzelne Murmeln hat ${q} noch?`, 'Murmeln:', mehr, `Rechne ${lb} − ${la}.`, `${m} Schachteln sind gleich viel wie ${mehr} Murmeln.`, { art: 'murmeln', reihen: [{ name: p, k: m, lose: la }, { name: q, k: 0, lose: lb }], weg: { k: 0, lose: la } }),
      malKarte(z, m, mehr, 'Schachteln', { art: 'murmeln', reihen: [{ name: p, k: m, lose: 0 }, { name: q, k: 0, lose: mehr }], zaehlen: true }),
    ],
  }
})
/** «3 ⋅ □ = 12»: k gleiche Dinge sind zusammen n */
function malKarte(z: Parameters<typeof mische>[0], k: number, n: number, was: string, b: GlBild): ErkKarte {
  return wk('Gleichmässig verteilen', `${k} ${was} sind zusammen ${n}${was === 'Schachteln' ? ' Murmeln' : ' cm'}. Welche Rechnung passt?`, mische(z, [`${k} ⋅ □ = ${n}`, `${k} + □ = ${n}`, `${n} ⋅ ${k} = □`]), `${k} ⋅ □ = ${n}`,
    was === 'Schachteln' ? `In jeder Schachtel sind gleich viele. Es sind ${k} Schachteln.` : `Alle Stücke sind gleich lang. Es sind ${k} Stücke.`, `${k}-mal das Gleiche ist ${n}. Rechne also ${n} ÷ ${k}.`, b)
}

/* ═══════ 4. Gleich lange Streifen ═══════ */
const SACHEN = [{ ein: 'Ein Band', zwei: 'Zwei Bänder' }, { ein: 'Ein Seil', zwei: 'Zwei Seile' }, { ein: 'Eine Schnur', zwei: 'Zwei Schnüre' }, { ein: 'Ein Papierstreifen', zwei: 'Zwei Papierstreifen' }] as const
const NACHRECHNEN = 'Rechne mit deiner Zahl alle Stücke aus und zähle sie zusammen.'
const streifen: GErzeuger = (s) => sammle(12400 + s, (z) => {
  const { ein, zwei } = waehle(z, SACHEN), Er = ein === 'Eine Schnur' ? 'Sie' : ein === 'Ein Papierstreifen' ? 'Er' : 'Es'
  const x = (w: number, n = 1) => Array.from({ length: n }, () => ({ w, x: true }))
  if (s === 1) {
    const k = von(z, 2, 5), w = von(z, 4, 15), f = von(z, 3, 14), n = k * w + f, p0 = daneben(w)
    if (n > 60 || f / n < 0.14 || w / n < 0.14 || w === f || k * w === f || w === k) return null
    const oben = zwei === 'Zwei Seile' || zwei === 'Zwei Bänder' ? ['Das obere', 'Das untere'] : zwei === 'Zwei Schnüre' ? ['Die obere', 'Die untere'] : ['Der obere', 'Der untere']
    const zeilen: GBand[] = [{ stuecke: [...x(w, k), { w: f }] }, { stuecke: [{ w: n }] }]
    return {
      schluessel: `${k}|${w}|${f}`, frage: `${zwei} sind gleich lang. ${oben[0]} besteht aus ${k} gleich langen Stücken und einem Stück von ${f} cm. ${oben[1]} ist ${n} cm lang. Wie lang ist eines der ${k} gleichen Stücke?`,
      spiel: { art: 'gZahl', name: 'Ein Stück', wert: w, einheit: 'cm', band: { zeilen }, tipp: NACHRECHNEN, fehler: fehler(w, [
        [k * w, `So lang sind die ${k} gleichen Stücke zusammen. Gesucht ist ein Stück.`], [(n + f) / k, `Das Stück von ${f} cm gehört schon zu den ${n} cm.`], [n / k, `Oben ist noch ein Stück von ${f} cm. Es gehört nicht zu den gleichen Stücken.`], [n / (k + 1), 'Nicht alle Stücke oben sind gleich lang.'],
      ]) },
      weg: `${n} − ${f} = ${k * w} cm. ${k * w} ÷ ${k} = ${w} cm.`,
      hinweise: ['Welche Stücke sind gleich lang?', 'Nimm das Stück weg, das nicht dazupasst. Dann bleiben nur gleich lange Stücke.', `${n} − ${f} = ${k * w} cm für die gleichen Stücke.`],
      schritte: () => [
        zk('Zuerst das Einzelne weg', `Schneide oben das Stück von ${f} cm ab und unten gleich viel. Wie viele cm bleiben unten?`, 'Es bleiben:', k * w, `Rechne ${n} − ${f}.`, `${n} − ${f} = ${k * w}. Jetzt sind oben nur noch gleiche Stücke.`, { art: 'band', zeilen: [{ stuecke: [...x(w, k), { w: f }] }, { name: `${n} cm`, stuecke: [{ w: k * w, offen: true }, { w: f }] }], ohne: true }),
        malKarte(z, k, k * w, 'Stücke', { art: 'band', zeilen: [{ stuecke: x(w, k) }, { stuecke: [{ w: k * w }] }], teilen: true }),
        probeKarte(p0, `${k} ⋅ ${p0} + ${f}`, k * p0 + f, n, `Rechne ${k} ⋅ ${p0} und zähle ${f} dazu.`, { art: 'band', zeilen: [{ stuecke: [...x(p0, k), { w: f }] }, { stuecke: [{ w: n }] }], wert: p0 }),
      ],
    }
  }
  if (s === 2) {
    const w = von(z, 9, 35), d = von(z, 4, 24), n = 2 * w + d, p0 = daneben(w)
    if (n > 90 || 2 * w === d || d / (w + d) < 0.17 || w === d || n / 2 === d) return null
    const zeilen: GBand[] = [{ name: 'kurz', stuecke: x(w) }, { name: 'lang', stuecke: [...x(w), { w: d }] }]
    return {
      schluessel: `${w}|${d}`, frage: `${ein} ist ${n} cm lang. ${Er} wird in zwei Stücke geschnitten. Das lange Stück ist ${d} cm länger als das kurze. Wie lang ist das kurze Stück?`,
      spiel: { art: 'gZahl', name: 'Kurzes Stück', wert: w, einheit: 'cm', band: { zeilen, zusammen: n }, tipp: NACHRECHNEN, fehler: fehler(w, [
        [n / 2, `Dann wären beide Stücke gleich lang. Eines ist aber ${d} cm länger.`], [2 * w, `Ohne die ${d} cm bleiben zwei gleich lange Stücke übrig. Gesucht ist eines davon.`], [n / 2 - d, `Ist das lange Stück bei dir wirklich nur ${d} cm länger? Rechne nach.`], [w + d, 'So lang ist das lange Stück. Gesucht ist das kurze.'],
      ]) },
      weg: `${n} − ${d} = ${2 * w} cm. ${2 * w} ÷ 2 = ${w} cm. Das lange Stück ist ${w + d} cm lang.`,
      hinweise: ['Welche Stücke sind gleich lang?', 'Nimm das Stück weg, das nicht dazupasst. Dann bleiben nur gleich lange Stücke.', `${n} − ${d} = ${2 * w} cm.`],
      schritte: () => [
        zk('Gleich lang machen', `Schneide beim langen Stück die ${d} cm ab. Wie lang sind beide Stücke jetzt zusammen?`, 'Zusammen:', 2 * w, `Rechne ${n} − ${d}.`, `${n} − ${d} = ${2 * w}. Jetzt sind beide Stücke gleich lang.`, { art: 'band', zeilen, zusammen: n, ohne: true }),
        malKarte(z, 2, 2 * w, 'Stücke', { art: 'band', zeilen: zeilen.map((r) => ({ ...r, stuecke: x(w) })), zusammen: 2 * w, teilen: true }),
        probeKarte(p0, `${p0} + ${p0 + d}`, 2 * p0 + d, n, `Das lange Stück wäre dann ${p0 + d} cm lang.`, { art: 'band', zeilen: [{ name: 'kurz', stuecke: x(p0) }, { name: 'lang', stuecke: [...x(p0), { w: d }] }], wert: p0 }),
      ],
    }
  }
  const w = von(z, 6, 24), d = von(z, 3, 18), mal = von(z, 2, 3), n = (mal + 2) * w + d, wort = mal === 2 ? 'doppelt' : 'dreimal'
  if (n > 99 || n - d === d || w === d || d / Math.max(w + d, mal * w) < 0.17 || d >= mal * w) return null
  const zeilen: GBand[] = [{ name: '1.', stuecke: x(w) }, { name: '2.', stuecke: x(w, mal) }, { name: '3.', stuecke: [...x(w), { w: d }] }]
  return {
    schluessel: `${w}|${d}|${mal}`, sorte: wort, frage: `${ein} ist ${n} cm lang. ${Er} wird in drei Stücke geschnitten. Das zweite Stück ist ${wort} so lang wie das erste. Das dritte Stück ist ${d} cm länger als das erste. Wie lang ist das erste Stück?`,
    spiel: { art: 'gZahl', name: 'Erstes Stück', wert: w, einheit: 'cm', tipp: NACHRECHNEN, fehler: fehler(w, [
      [n / 3, 'Die drei Stücke sind nicht gleich lang.'], [(n - d) / 3, `Das zweite Stück ist so lang wie ${mal === 2 ? 'zwei' : 'drei'} erste Stücke.`], [(n + d) / (mal + 2), `Die ${d} cm gehören schon zu den ${n} cm.`], [n / (mal + 2), `Beim dritten Stück sind noch ${d} cm mehr.`],
      [mal * w, 'So lang ist das zweite Stück. Gesucht ist das erste.'], [w + d, 'So lang ist das dritte Stück. Gesucht ist das erste.'],
    ]) },
    weg: `${n} − ${d} = ${n - d} cm. Das sind ${mal + 2} gleich lange Stücke. ${n - d} ÷ ${mal + 2} = ${w} cm.`,
    hinweise: ['Zeichne die drei Stücke untereinander auf.', `Zerlege das zweite Stück in ${mal === 2 ? 'zwei' : 'drei'} gleiche Teile.`, `${n} − ${d} = ${n - d} cm.`],
    schritte: () => [
      zk('Gleiche Stücke zählen', `Das zweite Stück ist ${wort} so lang wie das erste. Wie viele Teile sind so lang wie das erste Stück? Zähle das erste mit.`, 'Gleiche Teile:', mal + 2, 'Zähle in jeder Zeile die orangen Teile.', `Es sind ${mal + 2} gleiche Teile und dazu ${d} cm.`, { art: 'band', zeilen, zusammen: n, teilen: true }),
      zk('Zuerst das Einzelne weg', `Schneide beim dritten Stück die ${d} cm ab. Wie viele cm bleiben zusammen?`, 'Es bleiben:', n - d, `Rechne ${n} − ${d}.`, `${n} − ${d} = ${n - d}. Jetzt sind alle Teile gleich lang.`, { art: 'band', zeilen, zusammen: n, ohne: true }),
      malKarte(z, mal + 2, n - d, 'Stücke', { art: 'band', zeilen: zeilen.map((r) => ({ ...r, stuecke: r.stuecke.filter((t) => t.x) })), zusammen: n - d, teilen: true }),
    ],
  }
})
function probeKarte(p0: number, rechnung: string, gibt: number, soll: number, tipp: string, b: GlBild): ErkKarte {
  return zk('Die Probe', `So prüfst du eine Zahl: Wären die gleichen Stücke ${p0} cm lang, wie viele cm wären es zusammen?`, 'Zusammen:', gibt, tipp, `${rechnung} = ${gibt}. Es müssen aber ${soll} cm sein. Also stimmt ${p0} nicht.`, b)
}

export const GLEICHUNG1: Record<string, GErzeuger> = { 'gleichung1-waage': waage, 'gleichung1-gleich': gleich, 'gleichung1-murmeln': murmeln, 'gleichung1-streifen': streifen }
