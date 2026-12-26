/* «Potenzen und Wurzeln», Level 1: Quadratzahlen (docs/STUFENPLAN-WURZELN.md). */
import { von } from './grundStufe1'
import { fehler, mische, waehle } from './teilerBau'
import { sammle, wk, zk, type PErzeuger } from './wurzelBau'
import type { PKarte } from './wurzelSpiel'
import { tausender } from './zahlAnzeige'

const q = (n: number) => n * n
const t = tausender
const istQuadrat = (n: number) => Number.isInteger(Math.sqrt(n))
const feld = (name: string, wert: number, l: [number, string][], einheit = '') => ({ name, wert, einheit, fehler: fehler(wert, l) })
const VOLL = 'Ein Quadrat hat gleich viele Reihen wie Plättchen in einer Reihe.'

/* ═══════ 1. Quadrat legen ═══════ */
const legen: PErzeuger = (s) => sammle(15100 + s, (z) => {
  if (s === 1) {
    const n = von(z, 3, 10), kurz = wk('Welche Rechnung passt?', `Du hast ${n} Reihen mit je ${n} Plättchen. Welche Rechnung passt?`, mische(z, [`${n} ⋅ ${n}`, `${n} + ${n}`, `${n} ⋅ 2`]), `${n} ⋅ ${n}`, 'Reihen mal Plättchen pro Reihe ergibt alle Plättchen.', `Statt ${n} ⋅ ${n} schreibt man kurz ${n}². Das liest man «${n} hoch 2» oder «${n} im Quadrat».`, { art: 'kurz', n, punkte: true })
    const reihen = zk('Aus Reihen wird ein Quadrat', `Eine Reihe mit ${n} Plättchen liegt schon da. Wie viele Reihen braucht es für ein Quadrat?`, 'Reihen:', n, 'Ein Quadrat ist gleich hoch wie breit.', `${n} Plättchen breit und ${n} Reihen hoch: Das ist ein Quadrat.`, { art: 'reihen', n, da: 1 })
    if (z() < 0.5) return {
      schluessel: `v${n}`, sorte: 'vor', frage: `Lege ein Quadrat mit ${n} Plättchen in jeder Reihe. Wie viele Plättchen brauchst du?`,
      spiel: { art: 'pQuadrat', seite: n, fehler: fehler(q(n), [
        [2 * n, `Du hast ${n} + ${n} gerechnet. Wie viele Reihen hat das Quadrat?`], [n * (n - 1), `So viele Plättchen liegen in ${n - 1} Reihen. Ein Quadrat ist gleich hoch wie breit.`],
        [4 * n - 4, 'Du hast nur den Rand gezählt. Innen liegen auch Plättchen.'], [4 * n, 'Du hast viermal eine Seite gezählt. Gesucht sind alle Plättchen, auch die im Innern.'], [n, 'So viele liegen in einer Reihe. Gesucht sind alle Plättchen.'],
      ]) },
      weg: `${n} ⋅ ${n} = ${q(n)}. Du brauchst ${q(n)} Plättchen.`,
      hinweise: ['Was ist bei einem Quadrat immer gleich?', VOLL, `In 2 Reihen liegen ${2 * n} Plättchen.`],
      schritte: () => [reihen, kurz],
    }
    return {
      schluessel: `r${n}`, sorte: 'rueck', frage: `Mit ${q(n)} Plättchen legst du ein volles Quadrat. Wie viele Plättchen liegen in einer Reihe?`,
      spiel: { art: 'pQuadrat', seite: n, plaettchen: true, fehler: fehler(n, [[q(n), 'So viele Plättchen sind es im ganzen Quadrat. Gesucht ist eine Reihe.'], ...[2, 4].filter((d) => q(n) % d === 0).map((d): [number, string] => [q(n) / d, `Du hast ${q(n)} durch ${d} geteilt. Gesucht ist die Länge einer Reihe.`])]) },
      weg: `${n} ⋅ ${n} = ${q(n)}. In einer Reihe liegen ${n} Plättchen.`,
      hinweise: ['Was ist bei einem Quadrat immer gleich?', VOLL, `Ein Quadrat mit 2 Plättchen in jeder Reihe hat erst 4 Plättchen. Lege es grösser.`],
      schritte: () => [
        wk('Welche Rechnung passt?', `Das Quadrat hat ${q(n)} Plättchen und gleich viele Reihen wie Plättchen in einer Reihe. Welche Rechnung passt?`, mische(z, [`□ ⋅ □ = ${q(n)}`, `□ + □ = ${q(n)}`, `2 ⋅ □ = ${q(n)}`]), `□ ⋅ □ = ${q(n)}`, 'Reihen mal Plättchen pro Reihe ergibt alle Plättchen.', 'In beiden Kästchen steht die gleiche Zahl.', { art: 'leer', n: q(n) }),
        zk('Ein Quadrat ausprobieren', `Probiere ${n - 1} Plättchen in jeder Reihe. Wie viele Plättchen hat dieses Quadrat?`, 'Plättchen:', q(n - 1), `Rechne ${n - 1} ⋅ ${n - 1}.`, `${n - 1} ⋅ ${n - 1} = ${q(n - 1)}. Es bleiben noch ${q(n) - q(n - 1)} Plättchen übrig.`, { art: 'rest', n: q(n), seite: n - 1 }),
      ],
    }
  }
  if (s === 2) {
    const w = mische(z, [4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, von(z, 2, 3)), gut = w.map(q)
    /* Falsche Zahlen: knapp neben einer Quadratzahl oder ein bekanntes Rechteck */
    const falsch = mische(z, w.flatMap((n) => [q(n) - 1, q(n) + n, q(n) - n, q(n) + 1])).filter((x, i, l) => !istQuadrat(x) && x > 14 && l.indexOf(x) === i).slice(0, 5 - w.length)
    const zahlen = [...gut, ...falsch].sort((a, b) => a - b), f = [...falsch].sort((a, b) => a - b)[0], r = Math.floor(Math.sqrt(f)), g = Math.max(...gut), k = Math.sqrt(g)
    return {
      schluessel: `${zahlen}`, frage: 'Mit welchen Anzahlen von Plättchen kannst du ein volles Quadrat legen?',
      spiel: { art: 'tWaehlen', mehr: 'Alle gewählten Zahlen stimmen. Es gibt aber noch mehr.', karten: zahlen.map((x) => ({ text: String(x), gut: istQuadrat(x), tipp: `Mit ${x} Plättchen gibt es kein volles Quadrat. Suche eine Zahl, die mit sich selbst multipliziert ${x} ergibt.` })) },
      weg: `${[...w].sort((a, b) => a - b).map((n) => `${n} ⋅ ${n} = ${q(n)}`).join(', ')}. Die anderen Zahlen sind keine Quadratzahlen.`,
      hinweise: ['Was ist bei einem Quadrat immer gleich?', VOLL, `${r} ⋅ ${r} = ${q(r)}. Bei ${f} bleiben also Plättchen übrig.`],
      schritte: () => [
        zk('Bleibt etwas übrig?', `Du hast ${f} Plättchen und legst ein Quadrat mit ${r} Plättchen in jeder Reihe. Wie viele Plättchen bleiben übrig?`, 'Übrig:', f - q(r), 'Rechne zuerst aus, wie viele Plättchen im Quadrat liegen.', `${r} ⋅ ${r} = ${q(r)}, und ${r + 1} ⋅ ${r + 1} = ${q(r + 1)} ist zu viel. Also ist ${f} keine Quadratzahl.`, { art: 'rest', n: f, seite: r }),
        zk('Zweimal die gleiche Zahl', `${g} ist eine Quadratzahl. Welche Zahl gehört in beide Kästchen? □\u00a0⋅\u00a0□\u00a0=\u00a0${g}`, 'Zahl:', k, `Mit ${k - 1} wären es erst ${q(k - 1)}.`, `${k} ⋅ ${k} = ${g}. Darum gibt es mit ${g} Plättchen ein volles Quadrat.`, { art: 'rest', n: g, seite: k }),
      ],
    }
  }
  const n = von(z, 20, 150), r = Math.floor(Math.sqrt(n)), rest = n - q(r)
  if (!rest) return null
  const h = [r - 2, r - 3, r - 1].find((x) => x > 1 && x !== rest && q(x) !== rest)!
  return {
    schluessel: `${n}`, frage: `Du hast ${n} Plättchen und legst das grösste volle Quadrat. Wie viele Plättchen liegen in einer Reihe? Wie viele bleiben übrig?`,
    spiel: { art: 'tZahlen', tipp: 'Rechne Reihen mal Plättchen pro Reihe. Bei einem Quadrat sind beide Zahlen gleich.', felder: [
      feld('In einer Reihe', r, Array.from({ length: 24 }, (_, i): [number, string] => [i + 1, i + 1 < r ? 'Das geht, aber es gibt ein grösseres Quadrat.' : `Dafür brauchst du ${q(i + 1)} Plättchen. So viele hast du nicht.`])),
      { ...feld('Übrig', rest, []), sonst: 'Die Reihe stimmt. Wie viele Plättchen liegen im ganzen Quadrat?' },
    ] },
    weg: `${r} ⋅ ${r} = ${q(r)}, und ${r + 1} ⋅ ${r + 1} = ${q(r + 1)} ist zu viel. ${n} − ${q(r)} = ${rest}, also ${rest === 1 ? 'bleibt 1 Plättchen' : `bleiben ${rest} Plättchen`} übrig.`,
    hinweise: ['Was ist bei einem Quadrat immer gleich?', `Suche die grösste Quadratzahl, die nicht über ${n} liegt.`, `${h} ⋅ ${h} = ${q(h)}. Es hat noch Platz für mehr.`],
    schritte: () => [
      zk('Zu klein', `Probiere ${r - 1} Plättchen in jeder Reihe. Wie viele Plättchen hat dieses Quadrat?`, 'Plättchen:', q(r - 1), `Rechne ${r - 1} ⋅ ${r - 1}.`, `${q(r - 1)} Plättchen liegen im Quadrat, ${n - q(r - 1)} bleiben übrig. Das reicht für ein grösseres Quadrat.`, { art: 'rest', n, seite: r - 1 }),
      wk('Zu gross', `${r + 1} ⋅ ${r + 1} = ${q(r + 1)}. Reichen deine ${n} Plättchen dafür?`, ['ja', 'nein'], 'nein', `Vergleiche ${q(r + 1)} mit ${n}.`, `Es fehlen ${q(r + 1) - n} Plättchen. Das Quadrat muss kleiner sein.`, { art: 'balken', a: { text: 'deine Plättchen', wert: n }, b: { text: `${r + 1} ⋅ ${r + 1}`, wert: q(r + 1) } }),
    ],
  }
})

/* ═══════ 2. Quadrat-Karten ═══════ */
const KLEINE_ZWEI = 'Was bedeutet die kleine Hochzahl oben rechts?', HOCH2 = 'Hoch 2 heisst: Die Zahl wird mit sich selbst multipliziert.'
const kurzeForm = (z: Parameters<typeof mische>[0], n: number) => wk('Die kurze Form lesen', `Was bedeutet ${n}²?`, mische(z, [`${n} ⋅ ${n}`, `${n} ⋅ 2`, `${n} + 2`]), `${n} ⋅ ${n}`, `Die kleine 2 sagt, wie oft die ${n} in der Malrechnung steht.`, `${n}² ist die kurze Form von ${n} ⋅ ${n}.`, { art: 'kurz', n })
/** Eine Quadratzahl in zwei Schritten: zuerst 10 oder 5 Reihen */
const zerlegt = (n: number) => { const r = n > 10 ? 10 : n > 5 ? 5 : 2; return zk('In Schritten rechnen', `Rechne zuerst nur ${r} Reihen: Wie viel ist ${r} ⋅ ${n}?`, 'Ergebnis:', r * n, `Zähle ${r}-mal die ${n}.`, `${r} ⋅ ${n} = ${r * n}. Es ${n - r === 1 ? 'fehlt noch 1 Reihe' : `fehlen noch ${n - r} Reihen`} mit je ${n}.`, { art: 'reihen', n, da: n, hell: r }) }
const karten: PErzeuger = (s) => sammle(15200 + s, (z) => {
  if (s === 1) {
    const n = von(z, 3, 20)
    if (z() < 0.5) {
      const l: [number, string][] = [
        [2 * n, `Das ist ${n} ⋅ 2. Die kleine 2 sagt aber, wie oft die ${n} in der Malrechnung steht.`], [10 * n + 2, 'Die kleine 2 ist eine Hochzahl, keine zweite Ziffer.'],
        ...(n < 10 ? [[11 * n, `Schreibe zwischen die zwei ${n} ein Malzeichen.`] as [number, string]] : []), [n * (n + 1), `Das ist ${n} ⋅ ${n + 1}. Bei hoch 2 sind beide Zahlen gleich.`],
      ]
      const falsch = l.filter(([w], i) => w !== q(n) && l.findIndex((x) => x[0] === w) === i).slice(0, 3)
      return {
        schluessel: `v${n}`, sorte: 'vor', frage: `Welche Zahl ist gleich viel wie ${n}²?`,
        wahl: { antworten: [{ text: String(q(n)), feedback: `${n}² = ${n} ⋅ ${n} = ${q(n)}.` }, ...falsch.map(([w, feedback]) => ({ text: String(w), feedback }))], richtig: 0, tipp: HOCH2 },
        weg: `${n}² = ${n} ⋅ ${n} = ${q(n)}.`, hinweise: [KLEINE_ZWEI, HOCH2, `Schreibe ${n}² als Malrechnung.`],
        schritte: () => [kurzeForm(z, n), zerlegt(n)],
      }
    }
    if (n < 4) return null
    return {
      schluessel: `r${n}`, sorte: 'rueck', frage: `Welche Rechnung ist gleich viel wie ${q(n)}?`,
      wahl: { antworten: [
        { text: `${n}²`, feedback: `${n}² = ${n} ⋅ ${n} = ${q(n)}.` }, { text: `${n} ⋅ 2`, feedback: `${n} ⋅ 2 heisst ${n} + ${n}. Das ist zu wenig.` },
        { text: `${n + 1}²`, feedback: `${n + 1}² heisst ${n + 1} ⋅ ${n + 1}. Das ist zu viel.` }, { text: `${n - 1}²`, feedback: `${n - 1}² heisst ${n - 1} ⋅ ${n - 1}. Das ist zu wenig.` },
      ], richtig: 0, tipp: HOCH2 },
      weg: `${n}² = ${n} ⋅ ${n} = ${q(n)}.`, hinweise: [KLEINE_ZWEI, HOCH2, 'Schreibe jede kurze Form als Malrechnung.'],
      schritte: () => [kurzeForm(z, n - 1), zk('Eine Reihe mehr', `${n - 1}² = ${q(n - 1)}. Wie viele Plättchen fehlen noch bis ${q(n)}?`, 'Es fehlen:', q(n) - q(n - 1), `Rechne ${q(n)} − ${q(n - 1)}.`, `Es fehlen ${q(n) - q(n - 1)} Plättchen. Das nächste Quadrat hat eine Reihe mehr.`, { art: 'rest', n: q(n), seite: n - 1 })],
    }
  }
  if (s === 2) {
    const l = mische(z, [4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 20]).slice(0, 4).sort((a, b) => a - b)
    const m = l.find((n) => n > 10 && n % 10 > 1)
    if (l[0] > 9 || !m) return null
    const e = m % 10
    return {
      schluessel: `${l}`, frage: 'Welche Karten gehören zusammen? Verbinde immer zwei Karten.',
      spiel: { art: 'pPaare', karten: [...mische(z, l).map((n): PKarte => ({ text: `${n}²`, wert: q(n), n })), ...mische(z, l).map((n): PKarte => ({ text: String(q(n)), wert: q(n) }))] },
      weg: `${l.map((n) => `${n}² = ${q(n)}`).join(', ')}.`,
      hinweise: [KLEINE_ZWEI, `${HOCH2} Die letzte Ziffer hilft dir beim Suchen.`, `Beginne mit der kleinsten Karte: ${l[0]} ⋅ ${l[0]}.`],
      schritte: () => [
        kurzeForm(z, l[0]),
        zk('Die letzte Ziffer', `${m} endet auf ${e}. Darum endet ${m}² auf die gleiche Ziffer wie ${e} ⋅ ${e}. Welche Ziffer ist das?`, 'Letzte Ziffer:', q(e) % 10, 'Rechne die kleine Malrechnung aus. Die letzte Ziffer steht ganz rechts.', `${e} ⋅ ${e} = ${q(e)}. Darum endet auch ${m}² auf ${q(e) % 10}.`, { art: 'endet', n: m }),
      ],
    }
  }
  const a = von(z, 5, 17), l = [a, a + 1, a + 2], neben = [q(a) + von(z, 2, 2 * a - 1), q(a + 1) + von(z, 2, 2 * a + 1), q(a + 2) + von(z, 2, 9), q(a) - von(z, 2, 7)]
  const zahlen = mische(z, neben).slice(0, 2), alle: PKarte[] = [...l.map((n) => ({ text: `${n}²`, wert: q(n), n })), ...zahlen.map((x) => ({ text: String(x), wert: x }))]
  const sort = [...alle].sort((x, y) => x.wert - y.wert), r = a + 1 > 10 ? 10 : 5, m = a + 1, nah = zahlen.reduce((x, y) => (Math.abs(x - q(m)) <= Math.abs(y - q(m)) ? x : y))
  return {
    schluessel: `${sort.map((k) => k.wert)}`, frage: 'Ordne vom kleinsten zum grössten Wert.', spiel: { art: 'pOrdnen', karten: mische(z, alle) },
    weg: `${l.map((n) => `${n}² = ${q(n)}`).join(', ')}. Die Reihenfolge ist ${sort.map((k) => k.text).join(', ')}.`,
    hinweise: [KLEINE_ZWEI, HOCH2, `${m} ⋅ ${m} = ${r} ⋅ ${m} + ${m - r} ⋅ ${m}.`],
    schritte: () => [
      zerlegt(m),
      wk('Vergleichen', `${m}² = ${q(m)}. Was ist grösser?`, mische(z, [`${m}²`, String(nah)]), q(m) > nah ? `${m}²` : String(nah), `${m}² ist ${q(m)} wert. Liegt die andere Zahl darüber oder darunter?`, `${Math.max(q(m), nah)} ist grösser als ${Math.min(q(m), nah)}.`, { art: 'balken', a: { text: `${m}²`, wert: q(m) }, b: { text: String(nah), wert: nah } }),
    ],
  }
})

/* ═══════ 3. Winkel anlegen ═══════ */
const ECKE = 'Rechts und unten stimmt es. Schau noch in die Ecke.', DOPPELT = 'Du hast die Ecke zweimal gezählt.'
const VIELE = [11, 12, 13, 14, 15, 16, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90]
const W2 = 'Der Winkel besteht aus einem Stück rechts, einem Stück unten und einer Ecke.'
const winkel: PErzeuger = (s) => sammle(15300 + s, (z) => {
  if (s === 1) {
    /* n: das kleinere Quadrat. «weg»: Vom grösseren wird der Winkel weggenommen */
    const n = von(z, 2, 14), weg = z() < 0.45, g = n + 1
    if (n > 13 && weg) return null
    return {
      schluessel: `${n}|${weg}`, sorte: weg ? 'weg' : 'dazu',
      frage: weg ? `Hier liegt ein Quadrat mit ${g} Plättchen in jeder Reihe. Es soll ein Quadrat mit ${n} Plättchen in jeder Reihe werden. Wie viele Plättchen nimmst du weg?` : `Hier liegt ein Quadrat mit ${n} Plättchen in jeder Reihe. Es soll ein Quadrat mit ${g} Plättchen in jeder Reihe werden. Wie viele Plättchen kommen dazu?`,
      spiel: {
        art: 'pZahl', figur: { art: 'winkel', n: weg ? g : n, ...(weg ? { weg: true } : {}) }, tipp: weg ? 'Decke rechts eine Spalte und unten eine Reihe zu. Zähle, was zugedeckt ist.' : 'Zeichne das Quadrat und lege rechts und unten eine Reihe an.',
        feld: feld('Plättchen', 2 * n + 1, [
          [1, weg ? 'Jede Reihe wird um 1 Plättchen kürzer, und unten fällt eine ganze Reihe weg.' : 'Jede Reihe wird um 1 Plättchen länger, und unten kommt eine neue Reihe dazu.'], [2 * n, ECKE], [2 * n + 2, DOPPELT],
          [weg ? q(n) : q(g), weg ? 'So viele bleiben liegen. Gesucht sind die Plättchen, die wegkommen.' : 'So viele sind es am Schluss. Gesucht sind nur die neuen.'],
          [weg ? q(g) : q(n), weg ? 'So viele liegen am Anfang. Gesucht sind die Plättchen, die wegkommen.' : 'So viele liegen schon da. Gesucht sind nur die neuen.'], [n, weg ? 'Du hast nur eine Seite gezählt.' : 'Du hast nur auf einer Seite Plättchen angelegt.'], [g, weg ? 'Du hast nur eine Seite gezählt.' : 'Du hast nur auf einer Seite Plättchen angelegt.'],
        ]),
      },
      weg: `Rechts ${n}, unten ${n} und 1 in der Ecke: ${n} + ${n} + 1 = ${2 * n + 1}.`,
      hinweise: [weg ? 'Wo verschwinden Plättchen, wenn das Quadrat kleiner wird?' : 'Wo kommen beim grösseren Quadrat Plättchen dazu?', W2, weg ? `Rechts neben dem kleineren Quadrat liegen ${n} Plättchen.` : `Rechts kommen ${n} Plättchen dazu.`],
      schritte: () => [
        zk('Rechts und unten', `Das kleinere Quadrat hat ${n} Plättchen in jeder Reihe. Rechts und unten liegen gleich viele Plättchen an. Wie viele sind das zusammen, ohne die Ecke?`, 'Plättchen:', 2 * n, `Rechts sind es ${n}, unten sind es ${n}.`, `${n} + ${n} = ${2 * n}. Die Ecke ist noch leer.`, { art: 'winkel', n }),
        wk('Ist das Quadrat voll?', 'Rechts und unten liegen die Plättchen schon. Was fehlt noch?', mische(z, ['die Ecke', 'eine Reihe', 'nichts']), 'die Ecke', 'Schau ganz unten rechts.', 'In die Ecke kommt genau 1 Plättchen. Der Winkel ist fertig.', { art: 'winkel', n, ecke: true }),
      ],
    }
  }
  if (s === 2) {
    const art = von(z, 1, 3), n = art === 1 ? von(z, 5, 10) : von(z, 5, 20), letzte = 2 * n - 1, m = Math.min(6, n - 1)
    const summe = art === 1 ? Array.from({ length: n }, (_, i) => 2 * i + 1).join(' + ') : `1 + 3 + 5 + … + ${art === 2 ? letzte : '□'}`
    const muster = zk('Jede Zahl ist ein Winkel', `1 + 3 = 4. Das ist ein Quadrat mit 2 Plättchen in jeder Reihe. Jetzt kommt der Winkel mit 5 Plättchen dazu. Wie viele Plättchen liegen dann in jeder Reihe?`, 'In jeder Reihe:', 3, 'Mit jedem Winkel wird das Quadrat um eine Reihe grösser.', '1 + 3 + 5 = 9. Das ist 3 ⋅ 3, also 3².', { art: 'schichten', n: 3 })
    const W = 'Jede Zahl der Summe ist ein Winkel. Das Quadrat wächst jedes Mal um eine Reihe.', H1 = 'Welches Quadrat entsteht, wenn du die Winkel ineinander legst?'
    if (art === 3) return {
      schluessel: `l${n}`, sorte: 'letzte', frage: `${summe} = ${n}². Hier werden ungerade Zahlen der Reihe nach addiert. Welche Zahl ist die letzte?`,
      spiel: { art: 'tZahlen', tipp: 'Schreibe auf, wie gross der 1., der 2. und der 3. Winkel ist.', felder: [feld('Letzte Zahl', letzte, [[n, `Es sind ${n} Zahlen. Gesucht ist die letzte davon.`], [letzte + 2, 'Das ist ein Winkel zu viel.'], [letzte - 2, 'Es fehlt noch ein Winkel.'], [2 * n, 'Das ist eine gerade Zahl. Hier werden nur ungerade Zahlen addiert.'], [q(n), 'Das ist die ganze Summe. Gesucht ist nur die letzte Zahl.']])] },
      weg: `Es sind ${n} Winkel. Der letzte hat 2 ⋅ ${n} − 1 = ${letzte} Plättchen.`,
      hinweise: [H1, W, 'Der 2. Winkel hat 3 Plättchen, der 3. hat 5.'],
      schritte: () => [muster, wk('Wie gross ist ein Winkel?', `Der ${m}. Winkel hat ${2 * m - 1} Plättchen. Welche Rechnung passt?`, mische(z, [`2 ⋅ ${m} − 1`, `2 ⋅ ${m} + 1`, `${m} + 2`]), `2 ⋅ ${m} − 1`, 'Rechne alle drei aus.', `Rechts ${m} und unten ${m}, aber die Ecke zählt nur einmal: 2 ⋅ ${m} − 1 = ${2 * m - 1}.`, { art: 'schichten', n: m })],
    }
    return {
      schluessel: `${art}|${n}`, sorte: art === 1 ? 'alle' : 'punkte', frage: `${summe} = □². ${art === 1 ? '' : 'Hier werden ungerade Zahlen der Reihe nach addiert. '}Welche Zahl gehört ins Kästchen?`,
      spiel: { art: 'tZahlen', tipp: 'Zähle, wie viele Zahlen addiert werden.', felder: [feld('Zahl', n, [[q(n), 'Das ist die Summe. Welche Zahl mal sich selbst ergibt so viel?'], [letzte, `${letzte} ist nur der letzte Winkel. Wie viele Zahlen werden addiert?`], [n - 1, 'Hast du die 1 am Anfang auch gezählt?'], [n + 1, 'Das ist eine Reihe zu viel. Zähle die Zahlen noch einmal.']])] },
      weg: `Es sind ${n} Zahlen, also ${n} Winkel. Die Summe ist ${n}² = ${q(n)}.`,
      hinweise: [H1, W, art === 1 ? '1 + 3 = 4. Das ist 2².' : 'Der 2. Winkel hat 3 Plättchen, der 3. hat 5.'],
      schritte: () => [muster, art === 1
        ? zk('Der nächste Winkel', 'Die Winkel haben 1, 3 und 5 Plättchen. Wie viele Plättchen hat der nächste Winkel?', 'Plättchen:', 7, 'Von Winkel zu Winkel kommen immer 2 Plättchen dazu.', 'Der 4. Winkel hat 7 Plättchen. Vier Winkel geben das Quadrat 4².', { art: 'schichten', n: 4 })
        : wk('Der wievielte Winkel ist es?', `Der Winkel mit ${2 * m - 1} Plättchen hat rechts und unten je ${m}, aber die Ecke zählt nur einmal. Welche Rechnung passt?`, mische(z, [`2 ⋅ ${m} − 1`, `2 ⋅ ${m} + 1`, `${m} + 2`]), `2 ⋅ ${m} − 1`, 'Rechne alle drei aus.', `2 ⋅ ${m} − 1 = ${2 * m - 1}. Es ist also der ${m}. Winkel.`, { art: 'schichten', n: m })],
    }
  }
  const n = waehle(z, VIELE), ab = n > 11 && z() < 0.5, w = ab ? q(n - 1) : q(n + 1)
  if (ab) return {
    schluessel: `ab${n}`, sorte: 'ab', frage: `${n}² = ${q(n)}. Wie viel ist ${n - 1}²?`,
    spiel: { art: 'tZahlen', tipp: 'Zeichne das Quadrat. Nimm rechts eine Spalte und unten eine Reihe weg.', felder: [feld('Ergebnis', w, [
      [q(n) - 1, 'Es fällt mehr als ein Plättchen weg. Denke an den ganzen Winkel.'], [q(n) - n, `Du hast nur auf einer Seite ${n} Plättchen weggenommen.`], [q(n) - 2 * n, 'Du hast die Ecke zweimal weggenommen.'], [q(n) - 2 * n + 2, 'Die Ecke liegt noch da. Sie gehört auch zum Winkel.'],
    ])] },
    weg: `Rechts fallen ${n} Plättchen weg, unten noch ${n - 1}: ${t(q(n))} − ${n} − ${n - 1} = ${t(w)}.`,
    hinweise: ['Wo verschwinden Plättchen, wenn das Quadrat kleiner wird?', 'Nimm zuerst die ganze Spalte rechts weg. Unten ist die Reihe dann um 1 kürzer.', `Rechts fallen ${n} Plättchen weg: ${t(q(n))} − ${n}.`],
    schritte: () => [
      zk('Zuerst rechts', `Das Quadrat hat ${n} Reihen. Rechts fällt eine Spalte mit ${n} Plättchen weg. Wie viele bleiben?`, 'Plättchen:', q(n) - n, `Rechne ${t(q(n))} − ${n}.`, `${t(q(n))} − ${n} = ${t(q(n) - n)}. Jetzt ist jede Reihe um 1 kürzer.`, { art: 'flaeche', n, teile: 1, weg: true }),
      zk('Dann unten', `Jetzt fällt unten eine Reihe weg. Wie viele Plättchen hat diese Reihe noch?`, 'Plättchen:', n - 1, `Am Anfang waren es ${n}. Die Ecke ist aber schon weg.`, `Es sind ${n - 1}, denn die Ecke ist schon weg.`, { art: 'flaeche', n, teile: 2, weg: true }),
    ],
  }
  return {
    schluessel: `auf${n}`, sorte: 'auf', frage: `${n}² = ${q(n)}. Wie viel ist ${n + 1}²?`,
    spiel: { art: 'tZahlen', tipp: 'Zeichne das Quadrat und lege rechts und unten eine Reihe an.', felder: [feld('Ergebnis', w, [
      [q(n) + 1, 'Es kommt mehr als ein Plättchen dazu. Denke an den ganzen Winkel.'], [q(n) + n, `Du hast nur auf einer Seite ${n} Plättchen angelegt.`], [q(n) + 2 * n, ECKE], [q(n) + 2 * n + 2, DOPPELT],
    ])] },
    weg: `Rechts kommen ${n} dazu, unten ${n} und in der Ecke 1: ${t(q(n))} + ${n} + ${n} + 1 = ${t(w)}.`,
    hinweise: ['Wo kommen beim grösseren Quadrat Plättchen dazu?', W2, `Rechts kommen ${n} Plättchen dazu: ${t(q(n))} + ${n}.`],
    schritte: () => [
      zk('Zuerst rechts', `Das Quadrat hat ${n} Reihen. Rechts kommt eine Spalte mit ${n} Plättchen dazu. Wie viele sind es jetzt?`, 'Plättchen:', q(n) + n, `Rechne ${t(q(n))} + ${n}.`, `${t(q(n))} + ${n} = ${t(q(n) + n)}. Unten fehlt noch eine Reihe.`, { art: 'flaeche', n, teile: 1 }),
      zk('Dann unten', `Jetzt kommen auch unten ${n} Plättchen dazu. Wie viele sind es jetzt?`, 'Plättchen:', q(n) + 2 * n, `Rechne ${t(q(n) + n)} + ${n}.`, `${t(q(n) + n)} + ${n} = ${t(q(n) + 2 * n)}. Nur die Ecke ist noch leer.`, { art: 'flaeche', n, teile: 2 }),
    ],
  }
})

/* ═══════ 4. Reihe umlegen ═══════ */
const HU = 'Welches Quadrat ist fast gleich gross wie das Rechteck?'
const umlegen: PErzeuger = (s) => sammle(15400 + s, (z) => {
  if (s === 1) {
    const n = von(z, 3, 13), quer = z() < 0.5, a = quer ? n + 1 : n - 1, b = quer ? n - 1 : n + 1, alt = quer ? 'unterste Reihe' : 'rechte Spalte', neu = quer ? 'neue Spalte' : 'neue Reihe'
    return {
      schluessel: `${n}|${quer}`, sorte: quer ? 'quer' : 'hoch', frage: `Hier liegt ein Quadrat: ${n} ⋅ ${n} = ${q(n)}. Lege die ${alt} als ${neu} nach ${quer ? 'rechts' : 'unten'}. Wie viel ist ${a} ⋅ ${b}?`,
      spiel: { art: 'pZahl', figur: { art: 'umlegen', n, ...(quer ? { quer: true } : {}) }, tipp: `Vergleiche mit dem Quadrat ${n} ⋅ ${n}.`, feld: feld('Ergebnis', q(n) - 1, [
        [q(n), `Haben alle Plättchen in der ${quer ? 'neuen Spalte' : 'neuen Reihe'} Platz? Schau genau hin.`], [2 * n, `Du hast ${a} + ${b} gerechnet. Gesucht ist ${a} ⋅ ${b}.`], [q(n) + 1, 'Beim Umlegen kommt kein Plättchen dazu.'], [n * (n - 1), `Das ist ${n - 1} ⋅ ${n}. Es fehlt noch die ${neu}.`],
      ]) },
      weg: `Beim Umlegen bleibt 1 Plättchen übrig: ${q(n)} − 1 = ${q(n) - 1}. Also ist ${a} ⋅ ${b} = ${q(n) - 1}.`,
      hinweise: [HU, `Lege die ${alt} um. Haben alle Plättchen Platz?`, `Die ${alt} hat ${n} Plättchen. Die ${neu} hat nur ${n - 1} Plätze.`],
      schritte: () => [
        zk(quer ? 'Die Reihe wandert' : 'Die Spalte wandert', `Die ${alt} hat ${n} Plättchen. Die ${neu} hat ${n - 1} Plätze. Wie viele Plättchen haben keinen Platz?`, 'Ohne Platz:', 1, `Rechne ${n} − ${n - 1}.`, 'Genau 1 Plättchen hat keinen Platz.', { art: 'umlegen', n, ...(quer ? { quer: true } : {}) }),
        wk('Mehr oder weniger?', `Das Quadrat hat ${q(n)} Plättchen. Welche Rechnung passt zum Rechteck?`, mische(z, [`${q(n)} − 1`, `${q(n)} + 1`, `${q(n)} − ${n}`]), `${q(n)} − 1`, 'Nur 1 Plättchen gehört nicht zum Rechteck.', 'Das Rechteck hat 1 Plättchen weniger als das Quadrat.', { art: 'umlegen', n, ...(quer ? { quer: true } : {}) }),
      ],
    }
  }
  const dreh = z() < 0.5
  if (s === 2) {
    const n = waehle(z, [11, 12, 13, 14, 15, 16, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100]), [a, b] = dreh ? [n + 1, n - 1] : [n - 1, n + 1]
    return {
      schluessel: `${n}|${dreh}`, sorte: 'eins', frage: `${n} ⋅ ${n} = ${q(n)}. Wie viel ist ${a} ⋅ ${b}?`,
      spiel: { art: 'tZahlen', tipp: `Vergleiche mit dem Quadrat ${n} ⋅ ${n}.`, felder: [feld('Ergebnis', q(n) - 1, [
        [q(n), `Das ist ${n} ⋅ ${n}. In der neuen Reihe haben nicht alle Plättchen Platz.`], [q(n) + 1, 'Beim Umlegen kommt kein Plättchen dazu.'], [n * (n - 1), `Das ist ${n - 1} ⋅ ${n}. Es fehlt noch eine Reihe.`], [n * (n + 1), `Das ist ${n} ⋅ ${n + 1}. Das ist eine Reihe zu viel.`],
      ])] },
      weg: `Lege eine Spalte des Quadrats als Reihe um. 1 Plättchen bleibt übrig: ${t(q(n))} − 1 = ${t(q(n) - 1)}.`,
      hinweise: [HU, 'Lege die rechte Spalte des Quadrats als neue Reihe nach unten. Haben alle Plättchen Platz?', `Die rechte Spalte hat ${n} Plättchen. Die neue Reihe hat ${n - 1} Plätze.`],
      schritte: () => [
        zk('Die Spalte wandert', `Die rechte Spalte hat ${n} Plättchen. Die neue Reihe hat ${n - 1} Plätze. Wie viele Plättchen haben keinen Platz?`, 'Ohne Platz:', 1, `Rechne ${n} − ${n - 1}.`, 'Genau 1 Plättchen hat keinen Platz.', { art: 'spalten', n, k: 1 }),
        wk('Mehr oder weniger?', `Das Quadrat hat ${t(q(n))} Plättchen. Welche Rechnung passt zum Rechteck?`, mische(z, [`${t(q(n))} − 1`, `${t(q(n))} + 1`, `${t(q(n))} − ${n}`]), `${t(q(n))} − 1`, 'Nur 1 Plättchen gehört nicht zum Rechteck.', 'Das Rechteck hat 1 Plättchen weniger als das Quadrat.', { art: 'spalten', n, k: 1 }),
      ],
    }
  }
  const n = waehle(z, [15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100]), k = von(z, 1, 2), [a, b] = dreh ? [n + k, n - k] : [n - k, n + k], x = n - k, y = n + k
  const halb = Math.floor(x / 10) * Math.floor(y / 10) * 100 + (x % 10) * (y % 10)
  return {
    schluessel: `${n}|${k}|${dreh}`, sorte: `${k}`, frage: `Rechne geschickt: ${a} ⋅ ${b}`,
    spiel: { art: 'tZahlen', tipp: 'Vergleiche mit dem Quadrat, das am nächsten liegt.', felder: [feld('Ergebnis', q(n) - k * k, [
      [q(n), `Das ist ${n} ⋅ ${n}. Lege in Gedanken ${k === 1 ? 'eine Spalte' : 'zwei Spalten'} um.`], [halb, 'Du hast nur Zehner mal Zehner und Einer mal Einer gerechnet.'], [q(n) + k * k, 'Beim Umlegen kommt kein Plättchen dazu.'],
      ...(k === 2 ? [q(n) - 1, q(n) - 2].map((w): [number, string] => [w, 'Du legst zwei Spalten um. Wie viele Plättchen haben in den zwei neuen Reihen keinen Platz?']) : []),
      [n * x, `Das ist ${x} ⋅ ${n}. Es ${k === 1 ? 'fehlt noch eine Reihe' : 'fehlen noch zwei Reihen'}.`],
    ])] },
    weg: `Die Mitte ist ${n}: ${n} ⋅ ${n} = ${t(q(n))}. Beim Umlegen ${k === 1 ? 'bleibt 1 Plättchen' : 'bleiben 2 ⋅ 2 = 4 Plättchen'} übrig: ${t(q(n))} − ${k * k} = ${t(q(n) - k * k)}.`,
    hinweise: [HU, `Lege ${k === 1 ? 'die rechte Spalte' : 'die zwei rechten Spalten'} des Quadrats nach unten. Haben alle Plättchen Platz?`, `Beginne mit ${n} ⋅ ${n}.`],
    schritte: () => [
      zk('Das Quadrat in der Mitte', `Welche Zahl liegt genau in der Mitte zwischen ${x} und ${y}?`, 'Mitte:', n, `Zähle von beiden Zahlen gleich weit nach innen.`, `${n} liegt in der Mitte. Das passende Quadrat ist ${n} ⋅ ${n}.`, { art: 'mitte', n, k }),
      zk(k === 1 ? 'Die Spalte wandert' : 'Zwei Spalten wandern', k === 1 ? `Die rechte Spalte hat ${n} Plättchen. Die neue Reihe hat ${x} Plätze. Wie viele Plättchen haben keinen Platz?` : `Die zwei rechten Spalten haben je ${n} Plättchen. Die zwei neuen Reihen haben je ${x} Plätze. Wie viele Plättchen haben zusammen keinen Platz?`, 'Ohne Platz:', k * k, k === 1 ? `Rechne ${n} − ${x}.` : `Pro Spalte sind es ${n} − ${x}. Es sind zwei Spalten.`, k === 1 ? 'Genau 1 Plättchen hat keinen Platz.' : 'Pro Spalte haben 2 Plättchen keinen Platz. Zusammen sind es 4.', { art: 'spalten', n, k }),
    ],
  }
})

export const WURZEL1: Record<string, PErzeuger> = { 'wurzel1-legen': legen, 'wurzel1-karten': karten, 'wurzel1-winkel': winkel, 'wurzel1-umlegen': umlegen }
