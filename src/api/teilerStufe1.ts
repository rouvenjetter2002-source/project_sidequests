/* «Teilbarkeit und Primzahlen», Level 1: Vielfache und Teiler (docs/STUFENPLAN-TEILBARKEIT.md). */
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { fehler, mische, sammle, waehle, wk, zk, type TErzeuger } from './teilerBau'
import { paareVon, teilerVon } from './teilerSpiel'

const liste = (l: (number | string)[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}`)
const naechste = (k: number, ab: number, grenze?: number): ErkKarte => zk(
  'Die Reihe leuchtet auf', `Die Lampen leuchten bei den Vielfachen von ${k}. Bei welcher Zahl leuchtet die nächste?`, 'Nächste Zahl:', k * (ab + 3),
  `Von Lampe zu Lampe sind es immer ${k}.`, `${k * (ab + 2)} + ${k} = ${k * (ab + 3)}. Auch das ist ein Vielfaches von ${k}.`, { art: 'reihe', k, ab, da: 3, ...(grenze ? { grenze } : {}) })
/** Zuerst ein grosser Sprung mit einer Malrechnung, dann so viele kleine Schritte wie möglich */
function abkuerzen(k: number, m: number, ziel: number, gross: [string, string], klein: string): ErkKarte[] {
  const rest = ziel - m * k, n = Math.floor(rest / k)
  return [
    zk('Abkürzen', gross[0], gross[1], m * k, `Rechne ${m} ⋅ ${k}.`, `${m} ⋅ ${k} = ${m * k}. So musst du nicht alles zählen.`, { art: 'sprung', k, gross: m, ziel }),
    zk('Wie weit ist es noch?', `Von ${m * k} bis ${ziel} sind es noch ${rest}. ${klein}`, 'Anzahl:', n, `Suche in der ${k}er-Reihe: Welche Zahl liegt am nächsten unter ${rest}?`, `${n} ⋅ ${k} = ${n * k}. Noch ein Schritt wäre zu weit.`, { art: 'sprung', k, gross: m, ziel, klein: n }),
  ]
}

/* ═══════ 1. Vielfache fangen ═══════ */
const fangen: TErzeuger = (s) => sammle(9100 + s, (z) => {
  if (s === 1) {
    const k = von(z, 3, 9), anzahl = von(z, 3, 4), m = mische(z, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, anzahl)
    /* Falsche Zahlen liegen gleich neben einem Vielfachen, gerade und ungerade gemischt */
    const nah = mische(z, m.flatMap((x) => [x * k - 2, x * k - 1, x * k + 1, x * k + 2])).filter((x, i, l) => x % k !== 0 && x > k && l.indexOf(x) === i).slice(0, 6 - anzahl)
    if (nah.length < 6 - anzahl) return null
    const gut = m.map((x) => x * k).sort((a, b) => a - b), zahlen = [...gut, ...nah].sort((a, b) => a - b), ja = von(z, 0, 1) === 1, f = ja ? gut[1] : nah[0], u = ja ? f - k : Math.floor(f / k) * k
    return {
      schluessel: `${k}|${zahlen}`, frage: `Fange alle Vielfachen von ${k}.`, spiel: { art: 'tTippen', zahlen, teiler: k },
      weg: `${gut.map((x) => `${k} ⋅ ${x / k} = ${x}`).join(', ')}.`,
      hinweise: ['Welche Zahlen kommen in dieser Reihe vor?', 'Ein Vielfaches lässt sich ohne Rest teilen.', `Sag die ${k}er-Reihe der Reihe nach auf: ${k}, ${2 * k} und so weiter.`],
      schritte: () => [
        naechste(k, 1),
        wk('Eine Zahl prüfen', `Kommt ${f} in der ${k}er-Reihe vor?`, ['ja', 'nein'], ja ? 'ja' : 'nein', `Zähle von ${u} aus ${k} weiter. Triffst du ${f}?`, ja ? `${u} + ${k} = ${f}. Also ist auch ${f} ein Vielfaches von ${k}.` : `${f} liegt zwischen ${u} und ${u + k}. Es ist kein Vielfaches von ${k}.`, { art: 'zwischen', a: u, b: u + k, x: f }),
      ],
    }
  }
  if (s === 2) {
    const k = waehle(z, [6, 7, 8, 9, 11, 12]), a = 10 * von(z, 3, 10) + 1, b = a + 29, zahlen = Array.from({ length: 30 }, (_, i) => a + i), gut = zahlen.filter((x) => x % k === 0), m = Math.floor((a - 1) / k), letzte = gut[gut.length - 1]
    if (k < 10 && b > 12 * k + 20) return null
    return {
      schluessel: `${k}|${a}`, frage: `Fange alle Vielfachen von ${k} von ${a} bis ${b}.`, spiel: { art: 'tTippen', zahlen, teiler: k },
      weg: `${gut.map((x) => `${k} ⋅ ${x / k} = ${x}`).join(', ')}.`,
      hinweise: ['Welche Zahlen kommen in dieser Reihe vor?', 'Hast du ein Vielfaches gefunden, zählst du immer gleich weit weiter.', `${k} ⋅ ${m} = ${k * m}. Zähle von dort weiter.`],
      schritte: () => [
        zk('Vor dem Anfang beginnen', `Die Zahlen beginnen bei ${a}. Knapp davor liegt ${m} ⋅ ${k}. Wie viel gibt das?`, 'Ergebnis:', k * m, `Rechne von ${m > 10 ? 10 : m > 5 ? 5 : 2} ⋅ ${k} aus weiter.`, `${m} ⋅ ${k} = ${k * m}. Von hier aus zählst du immer ${k} weiter.`, { art: 'sprung', k, gross: m, ziel: a }),
        zk('Wann ist Schluss?', `Du bist bei ${letzte} angekommen. Welches Vielfache von ${k} kommt danach?`, 'Nächste Zahl:', letzte + k, `Zähle ${k} zu ${letzte} dazu.`, `${letzte + k} ist grösser als ${b}. Also ist ${letzte} die letzte Zahl.`, { art: 'reihe', k, ab: letzte / k - 2, da: 3, grenze: b }),
      ],
    }
  }
  const k = von(z, 6, 9), g = 10 * von(z, 11, 29), w = Math.ceil(g / k) * k
  if (g % k === 0) return null
  return {
    schluessel: `${k}|${g}`, frage: `Wie heisst das kleinste Vielfache von ${k}, das grösser als ${g} ist?`,
    spiel: {
      art: 'tZahlen', tipp: `Teile deine Zahl durch ${k}. Geht es auf?`,
      felder: [{ name: 'Zahl', wert: w, einheit: '', fehler: fehler(w, [
        ...[1, 2, 3].map((i): [number, string] => [w - i * k, `${w - i * k} ist ein Vielfaches von ${k}, aber nicht grösser als ${g}.`]),
        ...[1, 2, 3, 4, 5].map((i): [number, string] => [w + i * k, `${w + i * k} ist ein Vielfaches von ${k} und grösser als ${g}. Es gibt aber ein kleineres.`]),
        [g + k, `Du hast von ${g} aus ${k} weitergezählt. Ist ${g} ein Vielfaches von ${k}?`],
      ]) }],
    },
    weg: `${k} ⋅ ${w / k - 1} = ${w - k} ist noch zu klein. ${k} ⋅ ${w / k} = ${w} ist das nächste Vielfache.`,
    hinweise: ['Kennst du ein Vielfaches in der Nähe?', `Suche ein Vielfaches unter ${g}. Zähle dann in ${k}er-Schritten weiter.`, `${k} ⋅ 10 = ${10 * k}. Von dort sind es noch ${g - 10 * k} bis ${g}.`],
    schritte: () => abkuerzen(k, w / k - 1 > 20 ? 20 : 10, g, [`Springe mit einer Malrechnung in die Nähe von ${g}. Wie viel gibt ${w / k - 1 > 20 ? 20 : 10} ⋅ ${k}?`, 'Ergebnis:'], `Wie viele Schritte von ${k} passen ganz hinein?`),
  }
})

/* ═══════ 2. Blinklicht ═══════ */
const LICHTER = [
  { wer: 'Die Lampe', er: 'sie' }, { wer: 'Der Leuchtturm', er: 'er' }, { wer: 'Das Velolicht', er: 'es' }, { wer: 'Das Licht am Flugzeug', er: 'es' }, { wer: 'Die Boje im See', er: 'sie' },
] as const
const blinken: TErzeuger = (s) => sammle(9200 + s, (z) => {
  const { wer, er } = waehle(z, LICHTER), Er = er[0].toUpperCase() + er.slice(1)
  const k = s === 1 ? von(z, 3, 9) : s === 2 ? waehle(z, [4, 6, 7, 8, 9, 12]) : von(z, 6, 9), anfang = `${wer} blinkt alle ${k} Sekunden, zum ersten Mal bei Sekunde ${k}.`
  const h1 = `Bei welchen Sekunden blinkt ${er}?`, tipp = `Schreibe auf, bei welchen Sekunden ${er} blinkt.`
  if (s === 1) {
    const m = von(z, 5, 9), w = k * m
    return {
      schluessel: `${k}|${m}`, frage: `${anfang} Bei welcher Sekunde blinkt ${er} zum ${m}. Mal?`,
      spiel: { art: 'tZahlen', licht: k, tipp, felder: [{ name: 'Sekunde', wert: w, einheit: '', fehler: fehler(w, [
        [w - k, `Bei Sekunde ${w - k} blinkt ${er} erst zum ${m - 1}. Mal.`], [w + k, `Bei Sekunde ${w + k} blinkt ${er} schon zum ${m + 1}. Mal.`],
        [k + m, `Bis zu jedem Blinken vergehen wieder ${k} Sekunden. Wie viele Male ${k} Sekunden sind es?`],
      ]) }] },
      weg: `${m} ⋅ ${k} = ${w}. Zum ${m}. Mal blinkt ${er} bei Sekunde ${w}.`,
      hinweise: [h1, `${Er} blinkt immer bei einem Vielfachen.`, `Das zweite Mal blinkt ${er} bei Sekunde ${2 * k}.`],
      schritte: () => [
        naechste(k, 1),
        wk('Welche Rechnung passt?', `Zum 3. Mal blinkt ${er} nach 3 ⋅ ${k} Sekunden. Welche Rechnung passt zum ${m}. Mal?`, mische(z, [`${m} ⋅ ${k}`, `${m} + ${k}`, `${m - 1} ⋅ ${k}`]), `${m} ⋅ ${k}`, `Beim 3. Mal sind 3-mal ${k} Sekunden vergangen. Wie ist es beim ${m}. Mal?`, `Beim ${m}. Mal sind ${m}-mal ${k} Sekunden vergangen.`, { art: 'sprung', k, gross: m, ziel: w }),
      ],
    }
  }
  if (s === 2) {
    const g = 10 * von(z, 5, 11), w = Math.floor(g / k) * k, m = w / k > 10 ? 10 : w / k > 5 ? 5 : 2
    if (g % k === 0 || w / k > 19) return null
    return {
      schluessel: `${k}|${g}`, frage: `${anfang} Bei welcher Sekunde blinkt ${er} zum letzten Mal vor Sekunde ${g}?`,
      spiel: { art: 'tZahlen', tipp, felder: [{ name: 'Sekunde', wert: w, einheit: '', fehler: fehler(w, [
        [w + k, `Bei Sekunde ${w + k} blinkt ${er}, aber das ist nach Sekunde ${g}.`], [w - k, `Bei Sekunde ${w - k} blinkt ${er}. Danach blinkt ${er} aber noch einmal vor Sekunde ${g}.`],
        [g - k, `Du hast von ${g} aus zurückgezählt. Blinkt ${er} bei Sekunde ${g}?`], [w / k, `So oft hat ${er} geblinkt. Gesucht ist die Sekunde.`],
      ]) }] },
      weg: `${w / k} ⋅ ${k} = ${w}. Das nächste Mal wäre bei Sekunde ${w + k}, also nach Sekunde ${g}.`,
      hinweise: [h1, `${Er} blinkt immer bei einem Vielfachen.`, `Bei Sekunde ${m * k} blinkt ${er} zum ${m}. Mal.`],
      schritte: () => abkuerzen(k, m, g, [`Bei welcher Sekunde blinkt ${er} zum ${m}. Mal?`, 'Sekunde:'], `Wie oft blinkt ${er} in dieser Zeit noch?`),
    }
  }
  const g = 10 * von(z, 10, 19), n = Math.floor(g / k)
  if (g % k === 0 || n <= 10) return null
  return {
    schluessel: `${k}|${g}`, frage: `${anfang} Wie oft blinkt ${er} bis Sekunde ${g}?`,
    spiel: { art: 'tZahlen', tipp, felder: [{ name: 'Anzahl', wert: n, einheit: 'Mal', fehler: fehler(n, [
      [n * k, `Das ist die Sekunde, bei der ${er} zum letzten Mal blinkt. Gesucht ist, wie oft ${er} blinkt.`], [n + 1, `Das ${n + 1}. Mal wäre erst nach Sekunde ${g}.`], [n - 1, `Danach blinkt ${er} noch einmal vor Sekunde ${g}.`],
    ]) }] },
    weg: `${n} ⋅ ${k} = ${n * k} und ${n + 1} ⋅ ${k} = ${(n + 1) * k}. ${Er} blinkt also ${n}-mal.`,
    hinweise: [h1, `Wie viele Male passen ${k} Sekunden in ${g} Sekunden?`, `In ${10 * k} Sekunden blinkt ${er} 10-mal.`],
    schritte: () => abkuerzen(k, 10, g, [`Nach wie vielen Sekunden hat ${er} 10-mal geblinkt?`, 'Sekunden:'], `Wie oft blinkt ${er} in dieser Zeit noch?`),
  }
})

/* ═══════ 3. Rechtecke legen ═══════ */
const malText = (n: number) => liste(paareVon(n).map(([a, b]) => `${a} ⋅ ${b}`))
/** Die Zahl mit den meisten Rechtecken, oder null, wenn es mehrere gibt */
function sieger(a: number, b: number): number | null {
  const l = Array.from({ length: b - a + 1 }, (_, i) => a + i), m = Math.max(...l.map((x) => paareVon(x).length)), beste = l.filter((x) => paareVon(x).length === m)
  return beste.length === 1 ? beste[0] : null
}
const rechtecke: TErzeuger = (s) => sammle(9300 + s, (z) => {
  if (s === 1) {
    const r = von(z, 2, 6), c = von(z, 3, 9), n = r * c
    if (n > 40 || r === c) return null
    return {
      schluessel: `${n}|${r}`, frage: `Hier liegen ${n} Plättchen. Du legst sie in ${r} gleich lange Reihen. Wie viele Plättchen liegen in einer Reihe?`,
      spiel: { art: 'tZahlen', haufen: { n, reihen: r }, tipp: `Alle ${r} Reihen zusammen müssen ${n} Plättchen haben.`, felder: [{ name: 'In einer Reihe', wert: c, einheit: '', fehler: fehler(c, [
        [n - r, `Du hast ${r} weggenommen. Verteile alle ${n} Plättchen auf die ${r} Reihen.`], [n * r, `So viele Plättchen hast du gar nicht. Alle Reihen zusammen haben ${n}.`], [r, `${r} ist die Anzahl Reihen. Wie lang ist eine Reihe?`],
      ]) }] },
      weg: `${r} ⋅ ${c} = ${n}. In jeder Reihe liegen ${c} Plättchen.`,
      hinweise: ['Bleiben Plättchen übrig, wenn alle Reihen gleich lang sind?', 'Reihen mal Plättchen pro Reihe ergibt alle Plättchen.', `Lege zuerst in jede der ${r} Reihen 2 Plättchen. Wie viele hast du noch?`],
      schritte: () => [
        zk('Reihe um Reihe', `Lege in jede der ${r} Reihen ein Plättchen. Wie viele Plättchen brauchst du dafür?`, 'Plättchen:', r, 'Zähle die Reihen: Jede bekommt ein Plättchen.', `Für jede Runde brauchst du ${r} Plättchen.`, { art: 'platten', n, reihen: r, erste: true }),
        wk('Welche Rechnung passt?', `Alle ${n} Plättchen liegen in ${r} gleich langen Reihen. Welche Rechnung passt?`, mische(z, [`${r} ⋅ □ = ${n}`, `${r} + □ = ${n}`, `${n} ⋅ ${r} = □`]), `${r} ⋅ □ = ${n}`, 'Reihen mal Plättchen pro Reihe ergibt alle Plättchen.', `${r} und die Länge einer Reihe sind zwei Teiler von ${n}.`, { art: 'platten', n, reihen: r }),
      ],
    }
  }
  if (s === 2) {
    const n = von(z, 12, 36), p = paareVon(n)
    if (p.length < 2) return null
    const [a, b] = p[p.length - 1], nicht = [3, 4, 5, 6, 7].filter((x) => n % x !== 0)[0]
    return {
      schluessel: `${n}`, frage: `Finde alle Rechtecke mit ${n} Plättchen. Ein gedrehtes Rechteck zählt nicht noch einmal.`, spiel: { art: 'tRechtecke', n },
      weg: `Es gibt ${p.length} Rechtecke: ${malText(n)}.`,
      hinweise: ['Bleiben Plättchen übrig, wenn alle Reihen gleich lang sind?', 'Probiere der Reihe nach: 1 Reihe, 2 Reihen, 3 Reihen und so weiter.', 'Mit einer einzigen Reihe geht es immer.'],
      schritte: () => [
        wk('Geht es auf?', `Du legst ${n} Plättchen in ${nicht} gleich lange Reihen. Geht es auf?`, ['ja', 'nein'], 'nein', `Kommt ${n} in der ${nicht}er-Reihe vor?`, `${nicht} ⋅ ${Math.floor(n / nicht)} = ${nicht * Math.floor(n / nicht)}. ${n % nicht === 1 ? 'Ein Plättchen bleibt' : `${n % nicht} Plättchen bleiben`} übrig.`, { art: 'platten', n, reihen: nicht }),
        zk('Ein volles Rechteck', `Mit ${a} Reihen geht es auf. Wie viele Plättchen liegen in einer Reihe?`, 'In einer Reihe:', b, `Rechne ${n} ÷ ${a}.`, `${a} ⋅ ${b} = ${n}. ${a === b ? `${a} ist ein Teiler von ${n}.` : `${a} und ${b} sind zwei Teiler von ${n}.`}`, { art: 'platten', n, reihen: a }),
        wk('Wann bist du fertig?', a === b ? `Mit ${a} Reihen ist es ein Quadrat. Musst du noch mehr Reihen prüfen?` : `Jetzt legst du ${b} Reihen mit je ${a} Plättchen. Ist das ein neues Rechteck?`, a === b ? ['ja', 'nein'] : ['ja, es ist neu', 'nein, es ist nur gedreht'], a === b ? 'nein' : 'nein, es ist nur gedreht',
          a === b ? 'Mit mehr Reihen werden die Reihen kürzer. Kennst du diese Rechtecke schon?' : `Vergleiche es mit ${a} Reihen zu ${b} Plättchen.`, 'Ab hier kommen nur noch gedrehte Rechtecke. Du bist fertig.', { art: 'platten', n, reihen: b }),
      ],
    }
  }
  const a = von(z, 11, 45), b = a + von(z, 6, 9), w = sieger(a, b)
  if (w === null || b > 50) return null
  const andere = Array.from({ length: b - a + 1 }, (_, i) => a + i).filter((x) => x !== w).sort((x, y) => paareVon(y).length - paareVon(x).length || y - x), c = andere[0], pc = paareVon(c), [i, j] = pc[pc.length - 1], t = teilerVon(c)
  return {
    schluessel: `${a}|${b}`, frage: `Mit welcher Anzahl von ${a} bis ${b} Plättchen kannst du die meisten verschiedenen Rechtecke legen? Ein gedrehtes Rechteck zählt nicht noch einmal.`,
    spiel: { art: 'tZahlen', tipp: `Gesucht ist eine Zahl von ${a} bis ${b}.`, felder: [{ name: 'Anzahl', wert: w, einheit: 'Plättchen', fehler: fehler(w, andere.map((x): [number, string] => [x, paareVon(x).length === 1 ? `Mit ${x} Plättchen gibt es nur eine einzige lange Reihe.` : `Mit ${x} Plättchen gibt es ${paareVon(x).length} Rechtecke. Mit einer anderen Zahl gibt es mehr.`])) }] },
    weg: `Mit ${w} Plättchen gibt es ${paareVon(w).length} Rechtecke: ${malText(w)}. Jede andere Zahl hat weniger.`,
    hinweise: ['Welche Zahlen kommen in vielen Reihen des Einmaleins vor?', 'Suche eine Zahl, die sich durch viele Zahlen ohne Rest teilen lässt.', 'Prüfe zuerst die geraden Zahlen.'],
    schritte: () => [
      zk('Eine Zahl prüfen', `Welche Rechtecke gibt es mit ${c} Plättchen? Eines hat ${i} ${i === 1 ? 'Reihe' : 'Reihen'}. Wie viele Plättchen liegen in einer Reihe?`, 'In einer Reihe:', j, `Rechne ${c} ÷ ${i}.`, `${i} ⋅ ${j} = ${c}. ${i === j ? `${i} ist ein Teiler von ${c}` : `${i} und ${j} sind zwei Teiler von ${c}`}.`, { art: 'platten', n: c, reihen: i }),
      zk('Bögen zählen', `Hier stehen alle Teiler von ${c}. Zu jedem Rechteck gehören zwei Teiler${i === j ? `, beim Quadrat ist es zweimal ${i}` : ''}. Wie viele Rechtecke sind es?`, 'Rechtecke:', pc.length, 'Verbinde die erste Zahl mit der letzten, die zweite mit der zweitletzten.', `Mit ${c} Plättchen gibt es ${pc.length === 1 ? '1 Rechteck' : `${pc.length} Rechtecke`}. Prüfe so auch die anderen Zahlen.`, { art: 'bogen', zahlen: t, zu: [] }),
    ],
  }
})

/* ═══════ 4. Teiler-Regenbogen ═══════ */
const h1 = 'Welche zwei Zahlen gehören zum gleichen Bogen?', h2 = 'Die zwei Zahlen an einem Bogen ergeben multipliziert immer die gleiche Zahl.'
const PRODUKT = 'Multipliziere die zwei Zahlen an einem Bogen. Bei allen Bögen muss das Gleiche herauskommen.'
const regenbogen: TErzeuger = (s) => sammle(9400 + s, (z) => {
  const n = von(z, s === 1 ? 12 : 10, s === 3 ? 99 : s === 2 ? 60 : 70), t = teilerVon(n), quadrat = t.length % 2 === 1
  if (s === 1) {
    if (t.length < 6 || t.length > 8 || quadrat) return null
    const i = von(z, 1, t.length - 2), w = t[i], p = n / w, zeigt = t.map((x, k) => (k === i ? null : x)), g = [1, t.length - 2].includes(i) ? 2 : 1, gross = t.length - 1 - g
    return {
      schluessel: `${n}|${i}`, frage: `Hier stehen alle Teiler von ${n}. Welcher fehlt?`,
      spiel: { art: 'tZahlen', bogen: zeigt, tipp: PRODUKT, felder: [{ name: 'Fehlender Teiler', wert: w, einheit: '', fehler: fehler(w, Array.from({ length: n }, (_, x) => x + 1).filter((x) => x !== w).map((x): [number, string] => [x, n % x === 0 ? `${x} steht schon da. Welche Zahl fehlt?` : `Geht ${n} ÷ ${x} auf?`])) }] },
      weg: `${Math.min(w, p)} ⋅ ${Math.max(w, p)} = ${n}. Zu ${p} gehört ${w}.`,
      hinweise: [h1, h2, `Die fehlende Zahl gehört zum gleichen Bogen wie ${p}.`],
      schritte: () => [
        zk('Vom Rechteck zum Bogen', `Jeder Bogen gehört zu einem Rechteck mit ${n} Plättchen. Welche Zahl gehört zu ${t[g]}?`, 'Partner:', t[gross], `Rechne ${n} ÷ ${t[g]}.`, `${t[g]} ⋅ ${t[gross]} = ${n}. Darum verbindet ein Bogen ${t[g]} und ${t[gross]}.`, { art: 'bogen', zahlen: t, zu: [i, gross], neu: gross }),
        wk('Die Lücke', 'Welche Zahl gehört zum gleichen Bogen wie die Lücke?', mische(z, [p, ...t.filter((x) => x !== p && x !== w && x !== t[g] && x !== t[gross]).slice(0, 2)]).map(String), String(p), 'Zähle von aussen: Die erste Zahl gehört zur letzten, die zweite zur zweitletzten.', `Die Lücke und ${p} ergeben multipliziert ${n}.`, { art: 'bogen', zahlen: t, zu: [i], hell: Math.min(i, t.length - 1 - i) }),
      ],
    }
  }
  if (s === 2) {
    if (t.length < 4 || t.length > 8) return null
    const p = paareVon(n), [a, b] = p[p.length - 1], kein = Array.from({ length: n }, (_, x) => x + 2).find((x) => n % x !== 0)!, zeigt = t.join(', ')
    return {
      schluessel: `${n}`, frage: `Finde alle Teiler von ${n}. Schreibe immer zwei auf, die zusammen eine Malrechnung mit dem Ergebnis ${n} geben.`, spiel: { art: 'tPaare', n },
      weg: `${p.map(([x, y]) => `${x} ⋅ ${y} = ${n}`).join(', ')}. Die Teiler sind ${zeigt}.`,
      hinweise: ['Welche zwei Zahlen ergeben multipliziert diese Zahl?', 'Prüfe der Reihe nach 1, 2, 3 und so weiter. Zu jedem Teiler gehört ein Partner.', `Der äusserste Bogen verbindet 1 und ${n}.`],
      schritte: () => [
        zk('Der äusserste Bogen', '1 teilt jede Zahl. Welcher Partner gehört hier zu 1?', 'Partner:', n, 'Multiplizierst du eine Zahl mit 1, bleibt sie gleich.', `1 ⋅ ${n} = ${n}. Jede Zahl hat 1 und sich selbst als Teiler.`, { art: 'bogen', zahlen: [1, n], zu: [1], neu: 1 }),
        zk('Der Reihe nach prüfen', `Teile ${n} durch ${kein}. Welcher Rest bleibt?`, 'Rest:', n % kein, `Suche in der ${kein}er-Reihe die Zahl knapp unter ${n}.`, `${n} = ${kein} ⋅ ${Math.floor(n / kein)} + ${n % kein}. Es bleibt ein Rest, also ist ${kein} kein Teiler.`, { art: 'platten', n, reihen: kein }),
        wk('Wann bist du fertig?', a === b ? `In der Mitte steht ${a}, denn ${a} ⋅ ${a} = ${n}. Musst du noch grössere Zahlen prüfen?` : `Der innerste Bogen verbindet ${a} und ${b}. Musst du nach ${b} noch weiter prüfen?`, ['ja, bis zum Schluss', 'nein, ich bin fertig'], 'nein, ich bin fertig', 'Jeder grössere Teiler hat einen kleineren Partner. Hast du die kleineren schon geprüft?', 'Die Partner treffen sich in der Mitte. Alle grösseren Teiler hast du schon als Partner gefunden.', { art: 'bogen', zahlen: t, zu: [], hell: p.length - 1 }),
      ],
    }
  }
  if ((t.length !== 6 && t.length !== 8) || quadrat) return null
  const l = t.length, [x, y] = [t[l - 2], n], a = t[l / 2 - 1], b = t[l / 2], da = t.slice(0, l - 2), doppelt = da[l - 3] * 2
  return {
    schluessel: `${n}`, sorte: `${l}`, frage: 'Hier stehen alle Teiler einer Zahl der Grösse nach. Welche zwei fehlen?',
    spiel: { art: 'tZahlen', bogen: [...da, null, null], tipp: PRODUKT, felder: [
      { name: 'Erste Lücke', wert: x, einheit: '', fehler: fehler(x, doppelt === y ? [] : [[doppelt, 'Die Teiler werden nicht immer doppelt so gross. Verbinde sie zu Paaren.']]) }, { name: 'Zweite Lücke', wert: y, einheit: '', fehler: [] },
    ] },
    weg: `${a} ⋅ ${b} = ${n}, also ist die Zahl ${n}. Zu 1 gehört ${n}, zu ${t[1]} gehört ${x}.`,
    hinweise: [h1, h2, `Es sind ${l === 6 ? 'sechs Teiler, also drei' : 'acht Teiler, also vier'} Bögen. Der innerste verbindet ${a} und ${b}.`],
    schritte: () => [
      zk('Von aussen nach innen', `Verbinde die erste Zahl mit der letzten, die zweite mit der zweitletzten. Welche Zahl gehört zu ${a}?`, 'Partner:', b, 'Der innerste Bogen liegt genau in der Mitte.', `Der innerste Bogen verbindet ${a} und ${b}.`, { art: 'bogen', zahlen: t, zu: [l - 2, l - 1], hell: l / 2 - 1 }),
      zk('Die Zahl selbst', `Alle Bögen geben das gleiche Produkt. Wie viel ist ${a} ⋅ ${b}?`, 'Produkt:', n, `Das findest du in der ${a}er-Reihe.`, `Es sind die Teiler von ${n}. Der grösste Teiler ist die Zahl selbst.`, { art: 'bogen', zahlen: t, zu: [l - 2, l - 1], neu: l - 1 }),
    ],
  }
})

export const TEILER1: Record<string, TErzeuger> = { 'teiler1-fangen': fangen, 'teiler1-blinken': blinken, 'teiler1-rechtecke': rechtecke, 'teiler1-regenbogen': regenbogen }
