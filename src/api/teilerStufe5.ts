/* «Teilbarkeit und Primzahlen», Level 5: Gemeinsame Teiler und Vielfache (docs/STUFENPLAN-TEILBARKEIT.md). */
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { fehler, mische, sammle, waehle, wk, zk, type TErzeuger } from './teilerBau'
import { ggt, kgv, teilerVon, uhrText, type TFehler } from './teilerSpiel'
import { liste, sortiert } from './teilerStufe2'

const bis = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
const wenigTeiler = (l: number[]) => l.every((n) => teilerVon(n).length <= 12)
/** Kein Tipp darf die gesuchte Zahl nennen */
const verraet = (l: TFehler[], wert: number) => l.some((f) => (f.text.match(/\d+/g) as string[] | null)?.includes(String(wert)))

/* ---------- Gemeinsame Schritte der Erklärungen ---------- */
const ggtKarte = (l: number[]): ErkKarte => zk(
  'Gemeinsame Teiler', `Hier stehen alle Teiler von ${liste(l)}. Welche Zahl ist der grösste gemeinsame Teiler?`, 'Zahl:', ggt(...l), `Beginne bei der ${Math.min(...l)} hinten. Welche Zahl steht in jeder Zeile?`,
  `Die gemeinsamen Teiler leuchten. Der grösste ist ${ggt(...l)}. Er heisst grösster gemeinsamer Teiler, kurz ggT.`, { art: 'listen', zahlen: l })
/** Der nächste grössere Teiler der kleinsten Zahl geht nicht mehr auf */
function groesser(l: number[]): ErkKarte {
  const klein = Math.min(...l), rest = teilerVon(klein).filter((t) => t > ggt(...l)), x = rest[0], n = l.find((m) => m % x)!, a = Math.floor(n / x) * x
  return wk('Geht es noch grösser?', `${x} teilt ${klein}. Teilt ${x} auch ${n}?`, ['ja', 'nein'], 'nein', `Zähle von ${a} aus ${x} weiter. Triffst du ${n}?`, `${n} liegt zwischen ${a} und ${a + x}. ${rest.length > 1 ? `Auch die grösseren Teiler von ${klein} gehen nicht auf.` : 'Grösser geht es also nicht.'}`, { art: 'zwischen', a, b: a + x, x: n })
}
/** Zwei Reihen hüpfen bis zum ersten Treffpunkt */
const kgvKarte = (a: number, b: number): ErkKarte => zk(
  'Zwei Reihen hüpfen', `Ein Punkt hüpft in ${a}er-Schritten, der andere in ${b}er-Schritten. Bei welcher Zahl treffen sie sich zum ersten Mal?`, 'Zahl:', kgv(a, b), `Geh die ${b}er-Reihe durch. Welche Zahl liegt auch in der ${a}er-Reihe?`,
  `${kgv(a, b)} liegt in beiden Reihen. Sie heisst kleinstes gemeinsames Vielfaches, kurz kgV.`, { art: 'huepfen', takte: [a, b] })
/** Reicht schon die erste Zahl der grösseren Reihe? */
const ersterVersuch = (a: number, b: number): ErkKarte => {
  const u = Math.floor(b / a) * a
  return wk('Der erste Versuch', `${b} ist die erste Zahl der ${b}er-Reihe. Liegt ${b} auch in der ${a}er-Reihe?`, ['ja', 'nein'], 'nein', `Zähle von ${u} aus ${a} weiter. Triffst du ${b}?`, `${b} liegt zwischen ${u} und ${u + a}. Prüfe also die nächste Zahl der ${b}er-Reihe.`, { art: 'zwischen', a: u, b: u + a, x: b })
}

/* ═══════ 1. Chlaussäckli ═══════ */
const INHALT = [['Mandarinen', 'Nüsse', 'Guetzli'], ['Nüsse', 'Schöggeli', 'Mandarinen'], ['Guetzli', 'Mandarinen', 'Nüsse'], ['Schöggeli', 'Guetzli', 'Lebkuchen']]
const fuellen = (namen: string[], l: number[], k: number): ErkKarte => zk(
  'Säckli füllen', `Verteile ${l[0]} ${namen[0]} auf ${k} Säckli. Wie viele kommen in ein Säckli?`, `${namen[0]}:`, l[0] / k, `Rechne ${l[0]} ÷ ${k}.`,
  `${l[0]} ÷ ${k} = ${l[0] / k}. Auch bei den anderen bleibt nichts übrig, denn ${k} teilt ${liste(l)}.`, { art: 'fuellen', namen: namen.slice(0, l.length), mengen: l, k })
const saeckli: TErzeuger = (s) => sammle(10700 + s, (z) => {
  const namen = waehle(z, INHALT)
  if (s === 1) {
    const k = von(z, 2, 6), l = [k * von(z, 2, 8), k * von(z, 2, 8)]
    if (l[0] === l[1] || Math.max(...l) > 36 || Math.max(...l) < 12) return null
    const [x, y] = l.map((n) => n / k), [m, n] = namen
    return {
      schluessel: `${l.join()}|${k}`, frage: `${l[0]} ${m} und ${l[1]} ${n} kommen in ${k} Säckli. Alle Säckli haben den gleichen Inhalt, und nichts bleibt übrig. Was ist in einem Säckli?`,
      spiel: {
        art: 'tZahlen', saeckli: { namen: [m, n], mengen: l, k }, tipp: 'Teile jede Menge durch die Anzahl Säckli.', felder: [
          { name: m, wert: x, einheit: '', fehler: fehler(x, [[l[0], `Das sind alle ${m} zusammen. Verteile sie auf ${k} Säckli.`], [l[0] - k, 'Du hast subtrahiert. Beim Verteilen wird geteilt.'], [y, `So viele ${n} sind es. Gefragt sind hier die ${m}.`]]) },
          { name: n, wert: y, einheit: '', fehler: [], sonst: `Die ${m} stimmen. Verteile auch die ${l[1]} ${n} auf ${k} Säckli.` },
        ],
      },
      weg: `${l[0]} ÷ ${k} = ${x} und ${l[1]} ÷ ${k} = ${y}. In jedem Säckli sind ${x} ${m} und ${y} ${n}.`,
      hinweise: ['Wie verteilst du gerecht?', 'Teile jede Menge durch die Anzahl Säckli.', `Beginne mit ${l[0]} ÷ ${k}.`],
      schritte: () => [
        fuellen(namen, l, k),
        wk('Bleibt etwas übrig?', `Du nimmst ${k + 1} Säckli statt ${k}. Kannst du die ${l[0]} ${m} dann auch gerecht verteilen?`, ['ja', 'nein'], l[0] % (k + 1) ? 'nein' : 'ja', `Liegt ${l[0]} in der ${k + 1}er-Reihe?`,
          l[0] % (k + 1) ? `${l[0]} liegt nicht in der ${k + 1}er-Reihe. Es bleibt etwas übrig.` : `${l[0]} ÷ ${k + 1} = ${l[0] / (k + 1)}. Es geht auf.`,
          { art: 'zwischen', a: l[0] % (k + 1) ? Math.floor(l[0] / (k + 1)) * (k + 1) : l[0] - k - 1, b: l[0] % (k + 1) ? Math.ceil(l[0] / (k + 1)) * (k + 1) : l[0], x: l[0] }),
      ],
    }
  }
  const drei = s === 3, g = drei ? waehle(z, [5, 6, 7, 8, 9, 10, 12, 15]) : waehle(z, [4, 6, 8, 9, 10, 12, 14, 15, 18]), l = mische(z, bis(2, 7)).slice(0, drei ? 3 : 2).map((x) => x * g)
  if (ggt(...l) !== g || Math.max(...l) > (drei ? 90 : 72) || !wenigTeiler(l) || (drei && ggt(l[0], l[1]) === g && von(z, 0, 2))) return null
  const klein = Math.min(...l), da = namen.slice(0, l.length), gemeinsam = teilerVon(g), start = gemeinsam.find((t) => t > 1)!
  const f = fehler(g, [
    ...gemeinsam.slice(1, -1).reverse().map((x): [number, string] => [x, `${x} Säckli gehen auf. Es gibt aber eine grössere Zahl.`]),
    [kgv(...l), `So viele ${da[l.indexOf(klein)]} hast du nicht. Suche einen gemeinsamen Teiler.`],
    ...teilerVon(klein).filter((x) => g % x).map((x): [number, string] => { const i = l.findIndex((n) => n % x); return [x, `${klein} ÷ ${x} geht auf, aber ${l[i]} ÷ ${x} nicht. Es bleiben ${da[i]} übrig.`] }),
    ...bis(1, klein).map((x): [number, string] => { const i = l.findIndex((n) => n % x); return i < 0 ? [x, 'Das geht auf. Es gibt aber eine grössere Zahl.'] : [x, `${l[i]} ÷ ${x} geht nicht auf. Es bleiben ${da[i]} übrig.`] }),
  ])
  if (verraet(f, g)) return null
  const d = gemeinsam.filter((t) => t > 1 && t <= 6).pop()
  if (!d) return null
  return {
    schluessel: sortiert(l).join(), frage: `Du hast ${liste(l.map((n, i) => `${n} ${da[i]}`))}. Alle Säckli haben den gleichen Inhalt, und nichts bleibt übrig. Wie viele Säckli gibt es höchstens?`,
    spiel: { art: 'tZahlen', tipp: `So viele Säckli gehen nicht. Suche einen gemeinsamen Teiler von ${liste(l)}.`, felder: [{ name: 'Säckli', wert: g, einheit: '', fehler: f }] },
    weg: `Der grösste gemeinsame Teiler von ${liste(l)} ist ${g}. In jedem Säckli sind ${liste(l.map((n, i) => `${n / g} ${da[i]}`))}.`,
    hinweise: ['Durch welche Zahlen kannst du alle Mengen teilen?', 'Suche die Teiler der kleinsten Menge. Prüfe dann, welche auch die anderen Mengen teilen.', start === 2 ? 'Beginne mit 2: Alle Mengen sind gerade.' : start === 3 ? `Beginne mit 3: Rechne die Quersumme von ${klein}.` : start === 5 ? 'Beginne mit 5: Alle Mengen enden auf 0 oder 5.' : `Beginne mit der ${klein}: Welche Teiler hat sie?`],
    schritte: () => [ggtKarte(l), fuellen(da, l, d), groesser(l)],
  }
})

/* ═══════ 2. Boden mit Platten ═══════ */
const platten = (b: number, l: number, seite: number, einheit: string): ErkKarte => zk(
  'Platten legen', `Eine Platte ist ${seite} ${einheit} lang, der Boden ${l} ${einheit}. Wie viele Platten liegen in einer Reihe?`, 'Platten:', l / seite, `Rechne ${l} ÷ ${seite}.`,
  `${l} ÷ ${seite} = ${l / seite}. Auch die Breite geht auf: ${b} ÷ ${seite} = ${b / seite}.`, { art: 'boden', b, l, seite })
const boden: TErzeuger = (s) => sammle(10800 + s, (z) => {
  const g = s === 1 ? von(z, 2, 6) : s === 2 ? waehle(z, [6, 8, 9, 12, 14, 15, 16, 18, 20, 21, 24, 25, 30]) : waehle(z, [8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 25, 30])
  const p = von(z, 2, s === 1 ? 5 : 7), q = p + von(z, 1, 4), b = p * g, l = q * g
  if (ggt(b, l) !== g || (s === 1 ? b > 12 || l > 20 : l > 150 || b < 24) || !wenigTeiler([b, l])) return null
  const gemeinsam = teilerVon(g), einheit = s === 1 ? 'Kästchen' : 'cm', start = gemeinsam.find((t) => t > 1)!, boxen = `Der Boden ist ${b} ${einheit} breit und ${l} ${einheit} lang.`
  const schritte = () => [ggtKarte([b, l]), platten(b, l, g, einheit), groesser([b, l])]
  const erster = start === 2 ? 'Prüfe zuerst die Seite 2.' : start === 3 ? `Rechne die Quersummen von ${b} und ${l}. Sind sie durch 3 teilbar?` : start === 5 ? `${b} und ${l} enden auf 0 oder 5.` : `Beginne mit der Breite: Welche Teiler hat ${b}?`
  if (s === 3) {
    const n = p * q, f = fehler(n, [
      [g, 'Das ist die Seite der Platte in cm. Wie viele Platten liegen in einer Reihe?'], [p + q, 'Du hast addiert. Multipliziere die Platten in der Breite und in der Länge.'],
      ...gemeinsam.slice(1, -1).reverse().map((t): [number, string] => [(b / t) * (l / t), `So viele Platten mit ${t} cm braucht es. Es gibt aber grössere Platten.`]),
      [p, 'So viele Platten liegen in der Breite. Wie viele sind es auf dem ganzen Boden?'], [q, 'So viele Platten liegen in der Länge. Wie viele sind es auf dem ganzen Boden?'],
    ])
    if (g === p + q || g === p || g === q || g === n || verraet(f, n) || b === n || l === n) return null
    return {
      schluessel: `${b}|${l}`, frage: `${boxen} Er wird mit möglichst grossen, quadratischen Platten belegt. Alle Platten sind gleich gross, und keine wird zerschnitten. Wie viele Platten braucht es?`,
      spiel: { art: 'tZahlen', tipp: 'Bestimme zuerst die Seite der grössten Platte. Rechne dann, wie viele Platten in der Breite und in der Länge liegen.', felder: [{ name: 'Platten', wert: n, einheit: '', fehler: f }] },
      weg: `Die Seite der grössten Platte ist ${g} cm. ${b} ÷ ${g} = ${p} und ${l} ÷ ${g} = ${q}. ${p} ⋅ ${q} = ${n}.`,
      hinweise: ['Wann passt eine Platte genau in die Breite und in die Länge?', 'Die Seite der Platte muss die Breite und die Länge teilen. Bestimme zuerst die Seite der grössten Platte.', erster], schritte,
    }
  }
  const passt = (t: number) => (s === 1 ? `Platten mit der Seite ${t} passen.` : `Platten mit ${t} cm passen.`)
  const f = fehler(g, [
    ...gemeinsam.slice(1, -1).reverse().map((t): [number, string] => [t, `${passt(t)} Es gibt aber grössere.`]),
    ...teilerVon(b).filter((t) => g % t).map((t): [number, string] => [t, `${t} passt in die Breite. Aber ${l} ÷ ${t} geht nicht auf.`]),
    ...bis(1, b).map((t): [number, string] => [t, t === 1 ? `${passt(1)} Es gibt aber grössere.` : l % t === 0 ? `${t} passt in die Länge. Aber ${b} ÷ ${t} geht nicht auf.` : `${b} ÷ ${t} geht nicht auf.`]),
  ])
  if (verraet(f, g)) return null
  return {
    schluessel: `${b}|${l}`, frage: `${boxen} Er wird mit gleich grossen, quadratischen Platten belegt, und keine wird zerschnitten. Wie lang ist die Seite der grössten Platte?`,
    spiel: { art: 'tZahlen', ...(s === 1 ? { boden: { b, l } } : {}), tipp: 'Diese Platte ist zu gross. Sie muss in die Breite und in die Länge passen.', felder: [{ name: 'Seite', wert: g, einheit, fehler: f }] },
    weg: `${b} ÷ ${g} = ${p} und ${l} ÷ ${g} = ${q}. ${g} ist der grösste gemeinsame Teiler von ${b} und ${l}.`,
    hinweise: ['Wann passt eine Platte genau in die Breite und in die Länge?', 'Die Seite der Platte muss die Breite und die Länge teilen.', g === start && s === 1 ? `Beginne mit der Breite: Welche Teiler hat ${b}?` : erster], schritte,
  }
})

/* ═══════ 3. Zwei Busse ═══════ */
const busse: TErzeuger = (s) => sammle(10900 + s, (z) => {
  const takte = sortiert(s === 1 ? [von(z, 2, 9), von(z, 3, 12)] : s === 2 ? [von(z, 6, 24), von(z, 8, 30)] : [von(z, 3, 12), von(z, 4, 15), von(z, 6, 24)]), [a, b, c = 0] = takte, n = kgv(...takte), start = 60 * von(z, 6, 18)
  if (s < 3 ? a === b || b % a === 0 : a === b || b === c || c % b === 0 || b % a === 0 || kgv(a, b) === n) return null
  if (s === 1 ? n > 40 : s === 2 ? n > 59 || ggt(a, b) === 1 : n < 24 || n > 150 || n % 60 === 0) return null
  const erste = 'zum ersten Mal wieder gleichzeitig ab'
  if (s === 1) return {
    schluessel: takte.join(), frage: `Bus A fährt alle ${a} Minuten, Bus B alle ${b} Minuten. Jetzt fahren beide gleichzeitig ab. Nach wie vielen Minuten fahren sie ${erste}?`, spiel: { art: 'tTreffen', takte, sache: 'bus', bild: true },
    weg: `${n} ist die kleinste Zahl, die in der ${a}er- und in der ${b}er-Reihe liegt.`,
    hinweise: ['Wann fährt jeder Bus? Schreibe die Zeiten auf.', 'Suche die kleinste Zahl, die in beiden Reihen vorkommt.', `Bus B fährt nach ${b} Minuten. Fährt dann auch Bus A?`], schritte: () => [ersterVersuch(a, b), kgvKarte(a, b)],
  }
  if (s === 2) return {
    schluessel: takte.join(), frage: `Bus A fährt alle ${a} Minuten, Bus B alle ${b} Minuten. Um ${uhrText(start)} Uhr fahren beide gleichzeitig ab. Um welche Zeit fahren sie ${erste}?`, spiel: { art: 'tTreffen', takte, sache: 'bus', uhr: start },
    weg: `${n} ist die kleinste Zahl, die in der ${a}er- und in der ${b}er-Reihe liegt. ${n} Minuten nach ${uhrText(start)} Uhr ist es ${uhrText(start + n)} Uhr.`,
    hinweise: ['Wann fährt jeder Bus? Schreibe die Zeiten auf.', 'Suche die kleinste Zahl, die in beiden Reihen vorkommt.', `Bus B fährt nach ${b} Minuten. Fährt dann auch Bus A?`], schritte: () => [ersterVersuch(a, b), kgvKarte(a, b)],
  }
  const std = Math.floor(n / 60)
  return {
    schluessel: takte.join(), frage: `Drei Busse fahren alle ${liste(takte)} Minuten. Um ${uhrText(start)} Uhr fahren alle gleichzeitig ab. Um welche Zeit fahren alle drei ${erste}?`, spiel: { art: 'tTreffen', takte, sache: 'bus', uhr: start },
    weg: `${n} ist die kleinste Zahl, die in allen drei Reihen liegt. ${n} Minuten nach ${uhrText(start)} Uhr ist es ${uhrText(start + n)} Uhr.`,
    hinweise: ['Wann fährt jeder Bus? Schreibe die Zeiten auf.', 'Suche die kleinste Zahl, die in allen Reihen vorkommt.', `Suche zuerst nur für die ${b}er- und die ${c}er-Reihe.`],
    schritte: () => [
      kgvKarte(a, b),
      zk('Drei Reihen', `${kgv(a, b)} liegt in der ${a}er- und in der ${b}er-Reihe, aber nicht in der ${c}er-Reihe. Bei welcher Zahl treffen sich alle drei?`, 'Zahl:', n, `Prüfe die Vielfachen von ${kgv(a, b)}: Welches liegt auch in der ${c}er-Reihe?`, `${n} liegt in allen drei Reihen.`, { art: 'huepfen', takte }),
      ...(std ? [zk('Von den Minuten zur Uhrzeit', `${n} Minuten sind ${std === 1 ? '1 Stunde' : `${std} Stunden`} und wie viele Minuten?`, 'Minuten:', n - 60 * std, 'Eine Stunde hat 60 Minuten.', `${n} − ${60 * std} = ${n - 60 * std}. Zähle jetzt Stunden und Minuten zur Startzeit.`, { art: 'uhr', start, dazu: n })] : []),
    ],
  }
})

/* ═══════ 4. Zahnräder ═══════ */
const raeder: TErzeuger = (s) => sammle(11000 + s, (z) => {
  const [a, b] = sortiert(s === 1 ? [von(z, 6, 12), von(z, 8, 16)] : [von(z, 8, 28), von(z, 10, 40)]), n = kgv(a, b), k = n / a, g = n / b
  if (a === b || b % a === 0 || (s === 1 ? n > 60 : n > 150 || k > 9 || ggt(a, b) < 2)) return null
  const vorspann = `Zwei Zahnräder greifen ineinander. Das kleine hat ${a} Zähne, das grosse ${b}. Auf jedem Rad ist ein Punkt.`, eins = 'Wann steht der Punkt auf dem kleinen Rad wieder am Anfang? Und der Punkt auf dem grossen?', liegt = `Liegt ${b} in der ${a}er-Reihe?`
  if (s === 1) return {
    schluessel: `${a}|${b}`, frage: `${vorspann} Nach wie vielen Zähnen stehen beide Punkte zum ersten Mal wieder am Anfang?`, spiel: { art: 'tTreffen', takte: [a, b], sache: 'rad', bild: true },
    weg: `${n} ist die kleinste Zahl, die in der ${a}er- und in der ${b}er-Reihe liegt.`,
    hinweise: [eins, 'Suche die kleinste Zahl, die in beiden Reihen vorkommt.', `Das grosse Rad ist nach ${b} Zähnen wieder am Anfang. ${liegt}`],
    schritte: () => [ersterVersuch(a, b), kgvKarte(a, b)],
  }
  const drehen = 'Beide drehen sich, bis die Punkte zum ersten Mal wieder am Anfang stehen.', frueh = 'Dann stehen beide Punkte am Anfang. Es geht aber schon früher.', zaehne = (rad: string) => `Das ist die Anzahl Zähne. Wie viele Drehungen sind das für das ${rad} Rad?`
  const klein = fehler(k, [[g, s === 2 ? 'So oft dreht sich das grosse Rad. Gefragt ist das kleine.' : 'Welches Rad dreht sich öfter, das kleine oder das grosse?'], [n, zaehne('kleine')], [2 * k, frueh], [3 * k, frueh]])
  const dreh = zk('Die Räder drehen', `Beide Punkte stehen nach ${n} Zähnen wieder am Anfang. Wie oft dreht sich dabei das grosse Rad mit ${b} Zähnen?`, 'Drehungen:', g, `Rechne ${n} ÷ ${b}.`, `${n} ÷ ${b} = ${g}. Beim kleinen Rad rechnest du genauso.`, { art: 'raeder', a, b })
  return {
    schluessel: `${a}|${b}`, frage: `${vorspann} ${drehen} Wie oft dreht sich ${s === 2 ? 'das kleine Rad' : 'jedes Rad'}?`,
    spiel: { art: 'tZahlen', tipp: 'Suche zuerst die kleinste Zahl, die in beiden Reihen vorkommt. Teile sie dann durch die Zähne des Rades.', felder: s === 2 ? [{ name: 'Drehungen', wert: k, einheit: '', fehler: klein }] : [{ name: 'Kleines Rad', wert: k, einheit: '-mal', fehler: klein }, { name: 'Grosses Rad', wert: g, einheit: '-mal', fehler: fehler(g, [[n, zaehne('grosse')], [2 * g, frueh], [3 * g, frueh]]) }] },
    weg: `Nach ${n} Zähnen stehen beide Punkte am Anfang. ${n} ÷ ${a} = ${k}${s === 3 ? ` und ${n} ÷ ${b} = ${g}` : ''}.`,
    hinweise: [eins, `Suche die kleinste Zahl, die in beiden Reihen vorkommt. Teile sie dann durch die Zähne ${s === 2 ? 'des kleinen Rades' : 'jedes Rades'}.`, liegt],
    schritte: () => [kgvKarte(a, b), dreh],
  }
})

export const TEILER5: Record<string, TErzeuger> = { 'teiler5-saeckli': saeckli, 'teiler5-boden': boden, 'teiler5-busse': busse, 'teiler5-raeder': raeder }
