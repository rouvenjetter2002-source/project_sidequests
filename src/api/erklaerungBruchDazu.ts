/* Mitmach-Erklärungen zu den Aufgaben aus vorlagenBruchDazu.ts (Kennung mit «-neu-») */
import type { Aufgabe } from './types'
import type { ErkKarte } from './erklaerungKarte'
import { bruch, brueche, F, frage, ggt, kgv, teilName, wahl, zahl, zeile } from './erklaerungHeft'
import { aufNennerWeg, kgvKarte } from './erklaerungBruch2'
import { DENKFEHLER, PASSIERT } from './vorlagenBruchDazu'

type B = [number, number]
type Weg = (a: Aufgabe) => ErkKarte[]
const f = (b: B) => F(b[0], b[1])
const mal = (a: number, b: number) => `${a} ⋅ ${b} = ${a * b}`
const kurz = ([z, n]: B): B => [z / ggt(z, n), n / ggt(z, n)]
export const istDazu = (a: Aufgabe) => a.id.includes('-neu-')

const sprechen: Weg = (a) => {
  const { zaehler: z, nenner: n } = a.eingabe!
  const [erstes, zweites] = /«(\S+) (\S+)»/.exec(a.frage)!.slice(1)
  return [
    zahl('Das zweite Wort', `Du hörst «${zweites}». In wie viele gleich grosse Teile ist das Ganze geteilt?`, 'Teile:', n, `Welche Zahl steckt in «${zweites}»?`, `«${zweites}» heisst: ${n} Teile. Das ist der Nenner.`, { zeilen: [zeile(`${erstes} ${zweites} = ${F('?', '?')}`, `${erstes} ${zweites} = ${F('?', n)}`)] }),
    zahl('Das erste Wort', `Du hörst «${erstes}». Wie viele Teile sind gemeint?`, 'Teile:', z, 'Schreibe das Zahlwort als Zahl.', `«${erstes}» ist der Zähler.`, { zeilen: [zeile(`${erstes} ${zweites} = ${F('?', n)}`, `${erstes} ${zweites} = ${F(z, n)}`)] }),
    frage(a, 'Das erste Wort steht oben, das zweite unten.', {}),
  ]
}
/** Die beiden bekannten Brüche als Streifen, der kleinere zuerst */
const streifen = (l: B[]) => ({ streifen: [...l].sort((x, y) => x[0] / x[1] - y[0] / y[1]).map((b) => ({ n: b[1], k: b[0], name: f(b) })) })
const GLEICH_N = 'Der Nenner: Die Teile sind gleich gross.', GLEICH_Z = 'Der Zähler: Es sind gleich viele Teile.'
const dazwischen: Weg = (a) => {
  const l = brueche(a.frage)
  const nenner = a.vorlage === 'bruch-vergleichen'
  const gleich = wahl('Was ist gleich?', 'Schau dir die drei Brüche an. Was ist bei allen gleich?', [GLEICH_N, GLEICH_Z], nenner ? GLEICH_N : GLEICH_Z, 'Der Zähler steht oben, der Nenner unten.', nenner ? `Alle Teile sind ${teilName(l[0][1])}.` : `Oben steht überall ${l[0][0]}.`, streifen(l))
  if (nenner) {
    const mehr = `Er hat mehr Teile als ${f(l[0])}.`, weniger = `Er hat weniger Teile als ${f(l[0])}.`, auf = l[1][0] > l[0][0]
    return [gleich, wahl('Mehr oder weniger?', `Der gesuchte Bruch ist ${auf ? 'grösser' : 'kleiner'} als ${f(l[0])}. Was heisst das?`, [mehr, weniger], auf ? mehr : weniger, 'Die Teile sind gleich gross. Es kommt nur auf die Anzahl an.', auf ? 'Mehr gleich grosse Teile sind zusammen mehr.' : 'Weniger gleich grosse Teile sind zusammen weniger.', streifen(l)), frage(a, 'Welche Zahl liegt zwischen den beiden Zählern?', streifen(l))]
  }
  const gross = teilName(Math.min(l[0][1], l[1][1]))
  return [gleich, wahl('Wie gross sind die Teile?', `Welche Teile sind grösser: ${teilName(l[0][1])} oder ${teilName(l[1][1])}?`, l.map((b) => teilName(b[1])), gross, 'Je mehr Teile das Ganze hat, desto kleiner ist jedes Teil.', `${gross} sind grösser: Das Ganze ist in weniger Teile geteilt.`, streifen(l)), frage(a, 'Welche Zahl liegt zwischen den beiden Nennern?', streifen(l))]
}
const gleichwertig: Weg = (a) => {
  const p = brueche(a.frage)[0], N = Number(/\{\?\|(\d+)\}/.exec(a.frage)![1])
  const b = kurz(p), m = N / b[1]
  return [
    bruch('Zuerst kürzen', `${p[1]} passt nicht genau in ${N} und ${N} nicht genau in ${p[1]}. Kürze darum ${f(p)} so weit wie möglich.`, b[0], b[1], 'Suche eine Zahl, durch die du oben und unten teilen kannst.', `${f(p)} = ${f(b)}`, { zeilen: [zeile(`${f(p)} = ${F('?', '?')}`, `${f(p)} = ${f(b)}`)] }, undefined, { tippZu: (e) => { const [x, y] = e.split('|').map(Number); return x * b[1] === y * b[0] ? 'Der Wert stimmt. Kürze noch weiter.' : 'Suche eine Zahl, durch die du oben und unten teilen kannst.' } }),
    zahl('Mal wie viel?', `Unten soll aus ${b[1]} die Zahl ${N} werden. Mal wie viel ist das?`, 'Mal:', m, `Wie oft passt ${b[1]} in ${N}?`, mal(b[1], m), { zeilen: [zeile(`${f(b)} = ${F('?', N)}`)] }),
    frage(a, `Rechne bei ${f(b)} auch oben mal deine Zahl.`, { zeilen: [zeile(`${f(p)} = ${f(b)} = ${F('?', N)}`, `${f(p)} = ${f(b)} = ${F(b[0] * m, N)}`)] }),
  ]
}
const grenze: Weg = (a) => {
  const b = brueche(a.frage)[0], N = Number(/\{\?\|(\d+)\}/.exec(a.frage)![1])
  const m = N / b[1], g = b[0] * m, kleiner = a.id.includes('-kleiner-')
  return [
    zahl('Mal wie viel?', `Mache die Nenner gleich. Mal wie viel wird aus ${b[1]} die Zahl ${N}?`, 'Mal:', m, `Wie oft passt ${b[1]} in ${N}?`, mal(b[1], m), { zeilen: [zeile(`${f(b)} = ${F('?', N)}`)] }),
    zahl('Gleich gross', `Rechne oben dasselbe. Bei welchem Zähler sind beide Brüche genau gleich gross?`, 'Zähler:', g, `Rechne ${b[0]} mal ${m}.`, mal(b[0], m), { zeilen: [zeile(`${f(b)} = ${F('?', N)}`, `${f(b)} = ${F(g, N)}`)] }),
    frage(a, `${F(g, N)} ist genau gleich gross. Du suchst den nächsten ${kleiner ? 'kleineren' : 'grösseren'} Zähler.`, { zeilen: [zeile(`${F('?', N)} ${kleiner ? '<' : '>'} ${F(g, N)}`, `${F(kleiner ? g - 1 : g + 1, N)} ${kleiner ? '<' : '>'} ${F(g, N)}`)] }),
  ]
}
const kehrRueckwaerts: Weg = (a) => {
  const [p, q] = brueche(a.frage)
  const erster = `Der erste: ${f(p)}`, zweiter = `Der zweite: ${f(q)}`
  return [
    wahl('Was wurde umgedreht?', 'Beim Umschreiben wird aus geteilt mal. Welcher Bruch wurde dabei umgedreht?', [erster, zweiter, 'Beide'], zweiter, 'Umgedreht wird der Bruch, durch den man teilt.', `${f(p)} blieb gleich. ${f(q)} ist der Kehrbruch.`, { zeilen: [zeile(`${f(p)} : ${F('?', '?')} = ${f(p)} ⋅ ${f(q)}`)] }),
    zahl('Zurückdrehen', `Drehe ${f(q)} zurück. Welche Zahl kommt nach oben?`, 'Oben:', q[1], 'Es ist die Zahl, die jetzt unten steht.', `Die ${q[1]} kommt nach oben.`, { zeilen: [zeile(`${f(p)} : ${F('?', '?')} = ${f(p)} ⋅ ${f(q)}`, `${f(p)} : ${F(q[1], '?')} = ${f(p)} ⋅ ${f(q)}`)] }),
    frage(a, 'Zähler und Nenner tauschen den Platz.', {}),
  ]
}
const geschichte: Weg = (a) => {
  const art = /-neu-(\w+)-/.exec(a.id)![1] as 'mal' | 'geteilt' | 'minus' | 'plus'
  const z = ({ mal: '·', geteilt: ':', minus: '−', plus: '+' } as const)[art]
  const einfach = { mal: 'Mit einfachen Zahlen: Die Hälfte von 10. Mit welchem Zeichen rechnest du {1|2} und 10?', geteilt: 'Mit einfachen Zahlen: Wie oft passt 2 in 10? Mit welchem Zeichen rechnest du 10 und 2?', minus: 'Mit einfachen Zahlen: Von 10 gehen 2 weg. Mit welchem Zeichen rechnest du 10 und 2?', plus: 'Mit einfachen Zahlen: Zu 10 kommen 2 dazu. Mit welchem Zeichen rechnest du 10 und 2?' }[art]
  const loesung = { mal: '{1|2} ⋅ 10 = 5', geteilt: '10 : 2 = 5', minus: '10 − 2 = 8', plus: '10 + 2 = 12' }[art]
  const text = a.frage.replace(' Welche Rechnung passt?', '')
  return [
    wahl('Was passiert?', `${text} Was passiert hier?`, Object.values(PASSIERT), PASSIERT[z], 'Stell dir die Geschichte wie einen Film vor.', PASSIERT[z]),
    wahl('Das Rechenzeichen', einfach, ['+', '−', '⋅', ':'], z === '·' ? '⋅' : z, 'Probiere die Zeichen der Reihe nach aus. Welches Ergebnis passt?', loesung),
    frage(a, art === 'geteilt' ? 'Vorne steht das, was aufgeteilt wird.' : 'Nimm dein Rechenzeichen und die Brüche aus der Geschichte.', {}),
  ]
}
const verbessern: Weg = (a) => {
  const art = /-neu-(\w+?)-/.exec(a.id)![1]
  const [, wer, gleich] = /^(\w+) rechnet: (.*?)\. Das/.exec(a.frage.replace(/·/g, '⋅'))!
  const [p, q] = brueche(gleich)
  const sagt = zeile(`${wer}: ${gleich}`)
  const tipp = { plus: 'Vergleiche die drei Nenner.', mal: 'Vergleiche die drei Nenner.', geteilt: `${wer} hat oben mal oben und unten mal unten gerechnet.` }[art]!
  const erste = wahl('Wo liegt der Fehler?', `Was hat ${wer} falsch gemacht?`, Object.values(DENKFEHLER), DENKFEHLER[art], tipp, DENKFEHLER[art], { zeilen: [sagt] })
  const KURZ = 'Kürze am Schluss, wenn es geht.'
  if (art === 'plus') {
    const N = kgv(p[1], q[1]), auf = (b: B) => F((b[0] * N) / b[1], N)
    return [erste, kgvKarte([p[1], q[1]]), ...aufNennerWeg([p, q], N, ['Der erste Bruch', 'Der zweite Bruch']), frage(a, `Zähle nur die Zähler zusammen. ${KURZ}`, { zeilen: [zeile(`${auf(p)} + ${auf(q)} = ?`)] })]
  }
  if (art === 'mal') return [erste, zahl('Unten rechnen', `Rechne bei ${f(p)} ⋅ ${f(q)} zuerst unten.`, 'Nenner:', p[1] * q[1], 'Rechne Nenner mal Nenner.', mal(p[1], q[1]), { zeilen: [zeile(`${f(p)} ⋅ ${f(q)} = ${F('?', '?')}`, `${f(p)} ⋅ ${f(q)} = ${F('?', p[1] * q[1])}`)] }), frage(a, `Oben rechnest du Zähler mal Zähler. ${KURZ}`, {})]
  return [erste, bruch('Der Kehrbruch', `Schreibe den Kehrbruch von ${f(q)}.`, q[1], q[0], 'Vertausche oben und unten.', `${f(p)} : ${f(q)} = ${f(p)} ⋅ ${F(q[1], q[0])}`, { zeilen: [zeile(`${f(p)} : ${f(q)} = ${f(p)} ⋅ ${F('?', '?')}`, `${f(p)} : ${f(q)} = ${f(p)} ⋅ ${F(q[1], q[0])}`)] }, undefined, { tippZu: () => 'Vertausche oben und unten.' }), frage(a, `Rechne oben mal oben und unten mal unten. ${KURZ}`, { zeilen: [zeile(`${f(p)} ⋅ ${F(q[1], q[0])} = ?`)] })]
}
const prozent: Weg = (a) => {
  const p = brueche(a.frage)[0], b = kurz(p), m = 100 / b[1]
  return [
    bruch('Zuerst kürzen', `Mit dem Nenner ${p[1]} kommst du nicht direkt auf 100. Kürze ${f(p)} so weit wie möglich.`, b[0], b[1], 'Suche eine Zahl, durch die du oben und unten teilen kannst.', `${f(p)} = ${f(b)}`, { zeilen: [zeile(`${f(p)} = ${F('?', '?')}`, `${f(p)} = ${f(b)}`)] }, undefined, { tippZu: (e) => { const [x, y] = e.split('|').map(Number); return x * b[1] === y * b[0] ? 'Der Wert stimmt. Kürze noch weiter.' : 'Suche eine Zahl, durch die du oben und unten teilen kannst.' } }),
    zahl('Auf 100 bringen', `Prozent heisst «von hundert». Mal wie viel wird aus ${b[1]} die Zahl 100?`, 'Mal:', m, `Wie oft passt ${b[1]} in 100?`, mal(b[1], m), { zeilen: [zeile(`${f(b)} = ${F('?', 100)}`)] }),
    frage(a, `Rechne auch oben mal deine Zahl: ${b[0]} mal ${m}. So viele Hundertstel sind so viele Prozent.`, { zeilen: [zeile(`${f(p)} = ${f(b)} = ${F('?', 100)}`, `${f(p)} = ${f(b)} = ${F(b[0] * m, 100)}`)] }),
  ]
}
/** Fehlt hier eine Vorlage, passt der bestehende Weg (zum Beispiel «Ergebnis kürzen» oder «Prozent in Bruch») */
const WEGE: Record<string, Weg> = {
  'bruch-sprechen': sprechen, 'bruch-vergleichen': dazwischen, 'bruch-vergleichen-zaehler': dazwischen, gleichwertig, 'bruch-vergleichen-verschieden': grenze, 'teilen-kehrbruch-wahl': kehrRueckwaerts, 'rechenart-erkennen': geschichte, 'fehler-finden': verbessern, 'bruch-dezimal-prozent': prozent,
}
export function dazuWeg(a: Aufgabe): ErkKarte[] | null {
  if (!istDazu(a) || (a.vorlage === 'bruch-dezimal-prozent' && a.eingabe)) return null
  return WEGE[a.vorlage ?? '']?.(a) ?? null
}
