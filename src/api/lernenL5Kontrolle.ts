/* Lernkontrolle der Lektion 5: leicht eine Aufgabe pro Schritt, mittel und schwer je zwei (gleicher Aufbau wie Lektion 4) */
import { type KontrollAufgabe } from './lernenL1'
import { immerGleich, schrittText, standTerm, trickStaende, trickWert, type TrickSchritt } from './lernenL5'
import type { AufgabeTeil } from './types'

interface Zufall { int: (a: number, b: number) => number; wahl: <T>(l: T[]) => T; mischen: <T>(l: T[]) => T[] }
export interface KontrollBeet { breit: number; kurz: number }
/** Alle Beete für die erste Frage: Jeder Platz in der Klasse bekommt ein eigenes */
export const KONTROLL_BEETE: KontrollBeet[] = [3, 4, 5, 6, 7, 8].flatMap((breit) => [2, 3, 4, 5, 6, 7, 8, 9].filter((k) => k !== breit).map((kurz) => ({ breit, kurz })))

export function kontrolleBauenL5(r: Zufall, niveau: 'leicht' | 'mittel' | 'schwer', erstes: KontrollBeet): KontrollAufgabe[] {
  const schwer = niveau === 'schwer', leicht = niveau === 'leicht'
  const term = (frage: string, richtig: string, hinweise: string[], etikett = 'Term:'): AufgabeTeil => ({ frage, art: 'term', kurz: true, richtig, etikett, fehler: [], hinweise })
  const klammer = (frage: string, richtig: string, hinweise: string[]): AufgabeTeil => ({ frage, art: 'term', klammer: true, richtig, etikett: 'Term:', fehler: [], hinweise })
  const zahl = (frage: string, richtig: number, hinweise: string[], etikett: string): AufgabeTeil => ({ frage, art: 'zahl', richtig: String(richtig), etikett, hinweise })
  const wahl = (frage: string, richtig: string, falsche: string[], hinweise: string[]): AufgabeTeil => { const l = r.mischen([richtig, ...falsche]); return { frage, art: 'wahl', antworten: l, richtig: String(l.indexOf(richtig)), hinweise } }
  const T = (a: number, b: number) => standTerm({ a, b })

  /* Schritt 1: Flächen als Term */
  const { breit: k1, kurz: c1 } = erstes
  const flaecheT: AufgabeTeil = { frage: `Ein Beet ist ${k1} m breit und n+${c1} m lang. Wie gross ist seine Fläche in Quadratmetern? Schreibe einen Term.`, art: 'term', gleichwertig: true, richtig: `${k1}(n+${c1})`, etikett: 'Term:', fehler: [], hinweise: ['Wie rechnest du die Fläche eines Rechtecks aus?', 'Die Länge besteht aus zwei Teilen. Beide Teile gehören zur Länge.', 'Die ganze Länge kommt in eine Klammer.'] }
  const k2 = r.int(3, 6), c2 = r.int(2, 6), n2 = leicht ? r.int(4, 9) : r.int(11, 19), a2 = schwer ? 2 : 1
  const einsetzen = zahl(`Ein anderes Beet hat die Fläche ${k2}(${T(a2, c2)}) Quadratmeter. Wie gross ist es, wenn n = ${n2} ist?`, k2 * (a2 * n2 + c2), ['Was sagt dir die Klammer?', 'Setze die Zahl für n ein. Rechne zuerst die Klammer aus.', a2 === 1 ? `In der Klammer steht ${n2} + ${c2}.` : `In der Klammer steht 2 ⋅ ${n2} + ${c2}.`], 'Quadratmeter:')
  const k3 = r.int(2, 6), c3 = r.wahl([1, 2, 3, 4, 5, 7].filter((x) => x !== k3))
  const randT = term(`Ein Beet ist ${k3} m breit und n+${c3} m lang. Rundherum kommt ein Zaun. Wie viele Meter Zaun braucht es? Schreibe einen kurzen Term.`, T(2, 2 * (k3 + c3)), ['Brauchst du hier den Rand oder die Fläche?', 'Zähle alle vier Seiten zusammen. Jede Seite kommt zweimal vor.', `Schreibe zuerst alle Seiten auf: ${k3}+n+${c3}+${k3}+n+${c3}.`])
  const [k4, c4] = r.mischen([2, 3, 4, 5, 6])
  const wozu = wahl(`Wozu passt der Term ${k4}(n+${c4})?`, `Fläche eines Beets: ${k4} m breit, n+${c4} m lang`, [`Zaun um ein Beet: ${k4} m breit, n+${c4} m lang`, `Fläche eines Beets: ${k4} m breit, n m lang, dazu ${c4} m² Weg`, `Fläche eines Beets: ${k4}+${c4} m breit, n m lang`], ['Was wird hier mit der ganzen Klammer gemacht?', 'Schreibe zu jeder Antwort selbst den Term und vergleiche.', 'Bei einem Zaun zählst du Längen zusammen, bei einer Fläche rechnest du Breite mal Länge.'])

  /* Schritt 2: Rechtecke zerlegen */
  const k5 = r.int(3, 8), i5 = { a: schwer ? r.int(2, 4) : 1, b: r.int(2, 7) }
  const ohneT = term(`Ein Beet hat die Fläche ${k5}(${standTerm(i5)}) Quadratmeter. Schreibe den Term ohne Klammer.`, T(k5 * i5.a, k5 * i5.b), ['Stell dir vor, du teilst das Beet in zwei Teile. Wie gross ist jeder Teil?', 'Die Zahl vor der Klammer gilt für beide Teile.', `Der erste Teil ist ${k5} ⋅ ${T(i5.a, 0)}.`])
  /* Auf leicht hilft das Beet als Bild */
  if (leicht) { flaecheT.beet = { breit: k1, lang: 1, kurz: c1 }; ohneT.beet = { breit: k5, lang: 1, kurz: i5.b } }
  const k6 = r.int(3, 7), i6 = { a: schwer ? r.int(2, 3) : 1, b: r.wahl([2, 3, 4, 5, 6, 7, 8].filter((x) => x !== k6)) }, s6 = T(k6 * i6.a, k6 * i6.b)
  const laengeT = term(`Ein Beet ist ${s6} Quadratmeter gross und ${k6} m breit. Wie lang ist es? Schreibe einen Term.`, standTerm(i6), ['Fläche und Breite kennst du. Wie findest du die Länge?', 'Teile beide Teile der Fläche durch die Breite.', `Beim Teil mit n rechnest du ${T(k6 * i6.a, 0)} ÷ ${k6}.`], 'Länge:')
  const k7 = r.wahl([3, 5, 7]), c7 = r.int(2, 9), mitT = klammer(`Schreibe ${T(k7, k7 * c7)} als Zahl mal Klammer.`, `${k7}(n+${c7})`, ['Welche Zahl steckt in beiden Teilen?', 'Diese gemeinsame Zahl kommt vor die Klammer.', `Teile auch die ${k7 * c7} durch die gemeinsame Zahl.`])
  const k8 = r.int(4, 8), e8 = r.wahl([3, 4, 6, 7, 8].filter((x) => x !== k8)), l8 = 10 + e8
  const zerlegW = wahl(`Welche Rechnung ergibt gleich viel wie ${k8} ⋅ ${l8}?`, `${k8} ⋅ 10 + ${k8} ⋅ ${e8}`, [`${k8} ⋅ 10 + ${e8}`, `${k8} ⋅ 10 + 10 ⋅ ${e8}`, `${k8} ⋅ 20 − ${10 - e8}`], ['Stell dir ein Beet vor, das du in zwei Teile teilst.', 'Beide Teile sind gleich breit wie das ganze Beet.', `Aus der Länge ${l8} werden zum Beispiel 10 und ${e8}.`])

  /* Schritt 3: Zahlentricks */
  const a9 = r.int(3, 7), m9 = leicht ? 2 : r.int(2, 4), w9 = r.int(1, a9 * m9 - 2)
  const s9: TrickSchritt[] = [{ art: 'plus', z: a9 }, { art: 'mal', z: m9 }, { art: 'minus', z: w9 }], e9 = trickStaende(s9).at(-1)!
  const trick = (s: TrickSchritt[]) => `Denk dir eine Zahl. ${s.map(schrittText).join(' ')}`
  const trickT = term(`${trick(s9)} Nenne die gedachte Zahl n. Wie heisst der Term für das Ergebnis?`, standTerm(e9), ['Schreibe zu jeder Anweisung einen Term, der Reihe nach.', 'Das Mal gilt für beide Teile: für den Teil mit n und für die Zahl.', `Nach der ersten Anweisung ist es n+${a9}.`])
  const n9 = r.wahl([6, 7, 8, 9, 11, 12, 13, 14].filter((x) => x !== a9 && x !== m9 + 1))
  const geheimT = zahl(`Bei einem anderen Trick heisst das Ergebnis ${T(m9 + 1, a9)}. Jemand bekommt ${(m9 + 1) * n9 + a9} heraus. Welche Zahl hat sich die Person gedacht?`, n9, ['Kennst du den Anfang oder das Ergebnis?', 'Gehe rückwärts: zuerst die einzelne Zahl weg, dann teilen.', `Rechne zuerst ${(m9 + 1) * n9 + a9} − ${a9}.`], 'Zahl:')
  const a10 = r.int(3, 9), m10 = r.int(2, 4)
  const lueckeT = zahl(`Denk dir eine Zahl. Zähle ${a10} dazu. Rechne mal ${m10}. Zähle etwas weg. Teile durch ${m10}. Am Schluss soll immer die gedachte Zahl herauskommen. Wie viel musst du wegzählen?`, a10 * m10, ['Was kam zur gedachten Zahl dazu und muss wieder verschwinden?', `Schreibe den Term nach «Rechne mal ${m10}» auf.`, `Auch die ${a10} wird mal ${m10} gerechnet.`], 'Wegzählen:')
  const c11 = r.int(4, 7), d11 = r.wahl([1, 2, 3, 4, 5].filter((x) => x <= c11 - 2 && 2 * x !== c11)), s11 = immerGleich({ c: c11, d: d11, k: 2 }), e11 = trickWert(trickStaende(s11).at(-1)!, 1)
  const warumW = wahl(`${trick(s11)} Warum kommt immer ${e11} heraus?`, 'Am Schluss kommt im Term kein n mehr vor.', ['Man hat es mit vielen Zahlen ausprobiert.', 'Man zählt gleich viel dazu, wie man wegzählt.', 'Es klappt nur, wenn man eine gerade Zahl wählt.'], ['Welche Antwort gilt für jede gedachte Zahl?', 'Schreibe zu jeder Anweisung den Term, bis zum Schluss.', 'Achte darauf, was die letzte Anweisung mit dem Term macht.'])

  /** Was zusammengehört, bleibt auf derselben Zeile: «7 m», «n = 7», «3 ⋅ 10» */
  const fest = (s: string) => s.replace(/ m(?=[ ,²]|$)/g, '\u00a0m').replace(/ ([=⋅÷]) (?=[\dn])/g, '\u00a0$1\u00a0')
  const auf = (id: string, station: string, lernziel: string, titel: string, ...teile: AufgabeTeil[]): KontrollAufgabe => ({ id, station, lernziel, titel, teile: teile.map((x) => ({ ...x, frage: fest(x.frage), hinweise: x.hinweise?.map(fest), ...(x.antworten ? { antworten: x.antworten.map(fest) } : {}) })) })
  if (leicht) return [
    auf('k1', 'f1', 'tv-5-6', 'Flächen als Term', flaecheT, einsetzen),
    auf('k2', 'h1', 'tv-5-2', 'Rechtecke zerlegen', ohneT, zerlegW),
    auf('k3', 't2', 'tv-7-7', 'Zahlentricks erklären', trickT, geheimT),
  ]

  /* Schritt 4: Stimmt das immer? */
  const a12 = r.wahl([3, 5]), b12 = r.wahl([1, 3, 5, 7])
  const gegenT: AufgabeTeil = { frage: `Jemand behauptet: «${T(a12, b12)} ist für jede ganze Zahl n gerade.» Schreibe eine Zahl für n auf, mit der du das widerlegst.`, art: 'zahl', nichtTeilbar: [T(a12, b12), 2], richtig: '2', etikett: 'n =', hinweise: ['Was muss passieren, damit eine Behauptung mit «jede» falsch ist?', 'Suche eine Zahl, bei der das Ergebnis ungerade ist.', `Für n = 1 ist das Ergebnis ${a12 + b12}, also gerade. Probiere eine andere Zahl.`] }
  const g = 2 * r.int(1, 4), u = 2 * r.int(1, 4) + 1
  const geradeW = wahl('Welcher Term ergibt für jede ganze Zahl n eine gerade Zahl?', T(4, g), [T(2, u), T(3, g), T(1, u)], ['Reicht es, eine einzige Zahl einzusetzen?', 'Setze eine gerade und eine ungerade Zahl ein.', 'Bei zwei geraden Teilen ist auch die Summe gerade.'])
  const anz = schwer ? r.wahl([3, 5]) : 3, d13 = r.int(1, 3), wort = anz === 3 ? 'drei' : 'fünf', reihe = Array.from({ length: anz }, (_, i) => T(1, i * d13)).join(', '), mitte = d13 * (anz - 1) / 2
  const summeT = term(`Hier sind ${wort} Zahlen: ${reihe}. Zähle sie zusammen. Schreibe einen kurzen Term.`, T(anz, anz * mitte), ['Wie viele n kommen vor? Welche Zahlen kommen dazu?', 'Zähle zuerst die n, dann die Zahlen ohne n.', `Schreibe die Zahlen ohne n auf: ${Array.from({ length: anz - 1 }, (_, i) => (i + 1) * d13).join(' + ')}.`])
  const t14 = r.wahl([4, 6, 7, 9]), c14 = r.int(2, 8)
  const beweisT = klammer(`Zeige, dass ${T(t14, t14 * c14)} immer durch ${t14} teilbar ist. Schreibe den Term dafür als Zahl mal Klammer.`, `${t14}(n+${c14})`, [`Woran sieht man sofort, dass etwas durch ${t14} teilbar ist?`, `Vor der Klammer muss die ${t14} stehen.`, `Teile beide Teile durch ${t14}. Der erste Teil ist dann n.`])
  return [
    auf('k1', 'f1', 'tv-5-6', 'Flächen als Term', flaecheT, einsetzen),
    auf('k2', 'f4', 'tv-5-6', 'Rand oder Fläche?', randT, wozu),
    auf('k3', 'h1', 'tv-5-2', 'Beete teilen', ohneT, zerlegW),
    auf('k4', 'h4', 'tv-5-2', 'Die Länge finden', laengeT, mitT),
    auf('k5', 't3', 'tv-7-7', 'Gedanken lesen', trickT, geheimT),
    auf('k6', 't4', 'tv-7-7', 'Warum klappt der Trick?', lueckeT, warumW),
    auf('k7', 'b1', 'tv-7-1', 'Behauptungen prüfen', gegenT, geradeW),
    auf('k8', 'b4', 'tv-7-1', 'Der Beweis', summeT, beweisT),
  ]
}
