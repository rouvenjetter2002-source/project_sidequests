/* Mitmach-Erklärungen für «Terme und Variablen», Level 1 bis 4: Hölzchen-Folgen, Terme lesen, vergleichen, Klammern, Figuren, Formeln.
   Jeder Weg rechnet die Aufgabe, die das Kind gerade gemacht hat, und endet bei ihrer Frage. */
import type { Aufgabe } from './types'
import type { ErkKarte } from './erklaerungKarte'
import { aufgabenSvg, type HeftBild } from './erklaerungHeft'
import { hoelzchenAnzahl, type HoelzchenForm } from './hoelzchen'
import { B, L, abstand, ohneDoppelte, einsetzWahl, einsetzWeg, ende, fasseKarte, gleichKarten, gruppen, gruppenKarten, idZahlen, istFertig, klammerWeg, klammern, ohneKlammern, person, rechenTipp, teileDerId, und, w, welcheKarte, wertKarte, z, zusammenKarten, zusammenWegText, type Weg } from './erklaerungTermBasis'
import { bausteine, buchstaben, fasseZusammen, rechenschritte, rechnung, schreibeTerm, wertVon, type Werte } from './termRechner'

const richtigText = (a: Aufgabe) => a.antworten[a.richtig].text
const rueck = (a: Aufgabe) => a.zahl?.weg ?? a.antworten[a.richtig].feedback ?? ''
const formVon = (a: Aufgabe) => /(quadrate|dreiecke|sechsecke|treppe|zickzack|rechtecke|winkel|gitter)/.exec(a.id)?.[1] as HoelzchenForm | undefined
const mal = (x: number, y: number) => `${x} ⋅ ${y} = ${x * y}`
const malKarte = (titel: string, auftrag: string, x: number, y: number, h: HeftBild | null = null, label = 'Ergebnis:') => z(titel, auftrag, label, x * y, rechenTipp('⋅', x, y), mal(x, y), h)

/* ═══════ Hölzchen-Folgen ═══════ */

/** Tabelle mit höchstens sechs Spalten rund um die gesuchte. weiss: Welche Spalten schon ausgefüllt sind */
function tabelle(figuren: number[], werte: (number | string)[], weiss: (i: number) => boolean, gesucht = -1): HeftBild {
  const n = Math.min(6, figuren.length)
  const von = Math.max(0, Math.min(figuren.length - n, (gesucht < 0 ? 0 : gesucht) - 3))
  const ix = Array.from({ length: n }, (_, i) => von + i)
  return { tabelle: { namen: ix.map((i) => String(figuren[i])), werte: ix.map((i) => (i === gesucht ? '?' : weiss(i) ? String(werte[i]) : '')), ...(gesucht >= 0 ? { dann: String(werte[gesucht]) } : {}) } }
}
const tabelleAusfuellen: Weg = (a) => {
  const { figuren, werte, gegeben } = a.tabelle!
  const zu = werte[1] - werte[0]
  const da = gegeben.map(Boolean)
  const karten: ErkKarte[] = []
  const [i, j] = da.map((g, k) => (g ? k : -1)).filter((k) => k >= 0)
  if (j !== undefined) {
    const s = j - i
    if (s > 1) karten.push(z('Der ganze Zuwachs', `Figur ${figuren[i]} hat ${werte[i]}, Figur ${figuren[j]} hat ${werte[j]} Hölzchen. Wie viele kommen insgesamt dazu?`, 'Dazu:', werte[j] - werte[i], `Rechne ${werte[j]} minus ${werte[i]}.`, `${werte[j]} − ${werte[i]} = ${werte[j] - werte[i]}`, tabelle(figuren, werte, (k) => da[k])))
    karten.push(z('Der Zuwachs', s > 1 ? `Von Figur ${figuren[i]} bis Figur ${figuren[j]} sind es ${s} Schritte. Wie viele Hölzchen kommen bei jedem Schritt dazu?` : `Wie viele Hölzchen kommen von Figur ${figuren[i]} zu Figur ${figuren[j]} dazu?`, 'Dazu:', zu, s > 1 ? `Verteile ${werte[j] - werte[i]} Hölzchen auf ${s} Schritte.` : `Rechne ${werte[j]} minus ${werte[i]}.`, s > 1 ? `${werte[j] - werte[i]} : ${s} = ${zu}` : `${werte[j]} − ${werte[i]} = ${zu}`, tabelle(figuren, werte, (k) => da[k])))
  }
  /* Eine Zelle nach rechts, dann zurück nach links oder noch eine nach rechts */
  const zelle = (k: number) => {
    const rechts = k > 0 && da[k - 1]
    const nachbar = rechts ? k - 1 : k + 1
    const op = rechts ? '+' : '−'
    const karte = z(rechts ? 'Nach rechts' : 'Nach links', `Bei jeder neuen Figur kommen ${zu} Hölzchen dazu. Wie viele Hölzchen hat Figur ${figuren[k]}?`, `Figur ${figuren[k]}:`, werte[k], rechts ? `Figur ${figuren[k]} ist die nächste nach Figur ${figuren[nachbar]}. Rechne ${werte[nachbar]} plus ${zu}.` : `Figur ${figuren[k]} kommt vor Figur ${figuren[nachbar]}. Geh zurück: Rechne ${werte[nachbar]} minus ${zu}.`, `${werte[nachbar]} ${op} ${zu} = ${werte[k]}`, tabelle(figuren, werte, (x) => da[x], k))
    da[k] = true
    return karte
  }
  const naechste = (rechts: boolean) => da.findIndex((g, k) => !g && (rechts ? da[k - 1] : da[k + 1]))
  for (const r of [true, false, true]) { const k = naechste(r); if (k >= 0 && karten.length < 4) karten.push(zelle(k)) }
  return karten.map((k, n) => (n === karten.length - 1 ? { ...k, titel: 'Weiter ausfüllen' } : k))
}
const tabelleFehler: Weg = (a) => {
  const { figuren, werte, angezeigt, fehler, zuwachs } = a.tabelleFehler!
  const gut = werte.map((x, i) => x === angezeigt[i])
  const i = gut.findIndex((g, k) => g && gut[k + 1])
  const alle = () => true
  return [
    z('Der Zuwachs', `Figur ${figuren[i]} hat ${werte[i]}, Figur ${figuren[i + 1]} hat ${werte[i + 1]} Hölzchen. Wie viele kommen bei jeder Figur dazu?`, 'Dazu:', zuwachs, `Rechne ${werte[i + 1]} minus ${werte[i]}.`, `${werte[i + 1]} − ${werte[i]} = ${zuwachs}`, tabelle(figuren, angezeigt, alle)),
    w('Den Fehler finden', `Geh von links nach rechts. Bei welcher Figur passt «plus ${zuwachs}» zum ersten Mal nicht?`, [fehler, ...[fehler + 1, fehler - 1, fehler + 2, fehler - 2].filter((k) => k >= 0 && k < figuren.length)].map((k) => `Figur ${figuren[k]}`), `Rechne bei jeder Zahl plus ${zuwachs} und vergleiche mit der nächsten Zahl.`, `Bei Figur ${figuren[fehler]} steht ${angezeigt[fehler]}. Das passt nicht.`, { ...tabelle(figuren, angezeigt, alle), ...(fehler > 5 ? tabelle(figuren, angezeigt, alle, -1) : {}) }),
    z('Die richtige Zahl', `Welche Zahl gehört zu Figur ${figuren[fehler]}?`, `Figur ${figuren[fehler]}:`, werte[fehler], fehler ? `Rechne von Figur ${figuren[fehler - 1]} aus: ${werte[fehler - 1]} plus ${zuwachs}.` : `Rechne von Figur ${figuren[1]} zurück: ${werte[1]} minus ${zuwachs}.`, fehler ? `${werte[fehler - 1]} + ${zuwachs} = ${werte[fehler]}` : `${werte[1]} − ${zuwachs} = ${werte[fehler]}`, tabelle(figuren, werte, (k) => gut[k], fehler)),
  ]
}
const schritteTipp = (n: number) => `Von Figur 1 bis Figur 2 ist es 1 Schritt, bis Figur 3 sind es 2. Und bis Figur ${n}?`
const schrittKarte1 = (n: number, h: HeftBild | null) => z('Die Schritte', `Wie viele Schritte sind es von Figur 1 bis Figur ${n}?`, 'Schritte:', n - 1, schritteTipp(n), `${n} − 1 = ${n - 1}`, h)
const rechnungLuecke: Weg = (a) => {
  const r = a.zahl!.rechnung!
  const [start, k, zu, total] = (`${r.vor}${a.zahl!.wert}${r.nach}`.match(/\d+/g) ?? []).map(Number)
  const nr = (r.vor.match(/\d+/g) ?? []).length
  const n = k + 1
  const text = `${r.vor}?${r.nach}`
  const namen = ['die Hölzchen von Figur 1', 'die Anzahl der Schritte', 'die Hölzchen, die bei jedem Schritt dazukommen']
  const erste = w('Die Lücke verstehen', 'Wofür steht die Lücke in der Rechnung?', [namen[nr], ...namen.filter((_, i) => i !== nr)], 'Die Rechnung beginnt bei Figur 1. Dann kommt bei jedem Schritt gleich viel dazu: Start + Schritte ⋅ Zuwachs.', `Die Lücke ist für ${namen[nr]}.`, B(a, text))
  const zweite = nr === 0 ? malKarte('Was dazukommt', `Bis Figur ${n} sind es ${k} Schritte mit je ${zu} Hölzchen. Wie viele kommen dazu?`, k, zu, L(text), 'Dazu:')
    : z('Was dazukommt', `Figur 1 hat ${start}, Figur ${n} hat ${total} Hölzchen. Wie viele sind insgesamt dazugekommen?`, 'Dazu:', total - start, `Rechne ${total} minus ${start}.`, `${total} − ${start} = ${total - start}`, L(text))
  return [erste, zweite, ende(a, nr === 0 ? `${k * zu} sind dazugekommen. Wie viele waren es vorher, wenn es am Schluss ${total} sind?` : nr === 1 ? `Jeder Schritt bringt ${zu} Hölzchen. Wie oft passt ${zu} in ${total - start}?` : `Verteile ${total - start} Hölzchen auf ${k} Schritte.`, L([text, `${r.vor}${a.zahl!.wert}${r.nach}`]))]
}
const wachstumErkennen: Weg = (a) => {
  const f = formVon(a)!
  const n = (/Die Sprünge sind ([\d, ]+)\./.exec(rueck(a))![1].match(/\d+/g) ?? []).length + 1
  /* Die Folge beginnt in der Frage nicht immer bei Figur 1 */
  const ab = a.folge?.zeige?.[0] ?? Number(/Figur (\d+) hat/.exec(a.frage)?.[1] ?? 1)
  const H = Array.from({ length: n }, (_, i) => hoelzchenAnzahl(f, i + ab))
  const t = tabelle(H.map((_, i) => i + ab), H, () => true)
  const sprung = (i: number, titel: string) => z(titel, `Wie viele Hölzchen kommen von Figur ${i + ab - 1} zu Figur ${i + ab} dazu?`, 'Dazu:', H[i] - H[i - 1], `Rechne ${H[i]} minus ${H[i - 1]}.`, `${H[i]} − ${H[i - 1]} = ${H[i] - H[i - 1]}`, t)
  return [sprung(1, 'Der erste Sprung'), sprung(n - 1, n > 3 ? 'Der letzte Sprung' : 'Der zweite Sprung'), ende(a, 'Vergleiche deine beiden Sprünge: Sind sie gleich gross?', { folge: undefined, ...t })]
}
const wachstumZuwachs: Weg = (a) => {
  const f = formVon(a)!
  const [i, j] = (a.frage.match(/\d+/g) ?? []).map(Number)
  const h = (n: number) => z(`Figur ${n}`, `Wie viele Hölzchen hat Figur ${n}?`, 'Hölzchen:', hoelzchenAnzahl(f, n), 'Schau das Bild an und zähle jedes Hölzchen genau einmal.', `Figur ${n} hat ${hoelzchenAnzahl(f, n)} Hölzchen.`, bild)
  const bild: HeftBild = a.folge ? { folge: { folge: { ...a.folge, zeige: [i, j], n: 0, zahlen: false }, ohneGesucht: true } } : {}
  return [h(i), h(j), ende(a, `Rechne ${hoelzchenAnzahl(f, j)} minus ${hoelzchenAnzahl(f, i)}.`, bild)]
}
/** Start + Schritte ⋅ Zuwachs: für weite Figuren und den Fehler von Mia oder Tim */
const weiteFigur: Weg = (a) => {
  const m = /(\d+) \+ (\d+) ⋅ (\d+)/.exec(rueck(a))
  if (!m) return []
  const [start, k, zu] = m.slice(1).map(Number)
  const n = k + 1
  const bild = B(a)
  const t = { ...tabelle([1, 2, 3, 4], [start, start + zu, start + 2 * zu], (i) => i < 3), ...(a.folge ? { folge: aufgabenSvg(a).folge, tabelle: undefined } : {}) }
  const schwer = a.antworten.length > 1
  const karten = [
    ...(/kommen (jedes Mal )?\d/.test(a.frage) ? [] : [z('Der Zuwachs', a.folge ? 'Wie viele Hölzchen kommen bei jeder neuen Figur dazu?' : `Figur 1 hat ${start}, Figur 2 hat ${start + zu} Hölzchen. Wie viele kommen bei jeder neuen Figur dazu?`, 'Dazu:', zu, a.folge ? 'Vergleiche zwei Figuren nebeneinander. Zähle nur die neuen Hölzchen.' : `Rechne ${start + zu} minus ${start}.`, `Es kommen immer ${zu} dazu.`, t)]),
    schrittKarte1(n, bild),
    malKarte('Was dazukommt', `Es sind ${k} Schritte mit je ${zu} Hölzchen. Wie viele kommen insgesamt dazu?`, k, zu, L(`Start: ${start}`), 'Dazu:'),
  ]
  const zeileE = `${start} + ${k} ⋅ ${zu}`
  return [...(a.id.includes('-wahl-') ? karten.slice(0, -1) : karten), ende(a, a.id.includes('-wahl-') ? `Beginne bei Figur 1 mit ${start} Hölzchen. Dann kommen ${k}-mal gleich viele dazu.` : `Figur 1 hat schon ${start} Hölzchen. Zähle sie zu den ${k * zu} dazu${schwer ? ` und vergleiche mit ${person(a)}` : ''}.`, a.id.includes('-wahl-') ? null : { folge: undefined, ...L([`${start} + ${k * zu} = ?`, `${zeileE} = ${start + k * zu}`]) }, `${zeileE} = ${start + k * zu}`)]
}
const folgenVergleichen: Weg = (a) => {
  const { a: A, b: C, antwort } = a.zahl!.vergleich!
  const zA = A[1] - A[0], zB = C[1] - C[0]
  const v = antwort - 1
  return [
    z('Der Vorsprung', `Figur 1: Folge A hat ${A[0]}, Folge B hat ${C[0]} Hölzchen. Wie gross ist der Vorsprung von A?`, 'Vorsprung:', A[0] - C[0], `Rechne ${A[0]} minus ${C[0]}.`, `${A[0]} − ${C[0]} = ${A[0] - C[0]}`, L(`A: ${A[0]}, immer + ${zA}`, `B: ${C[0]}, immer + ${zB}`)),
    z('B holt auf', `Bei jeder neuen Figur bekommt A ${zA} dazu und B ${zB}. Wie viel holt B jedes Mal auf?`, 'Holt auf:', zB - zA, `Rechne ${zB} minus ${zA}.`, `${zB} − ${zA} = ${zB - zA}`, L(`Vorsprung von A: ${A[0] - C[0]}`)),
    z('Zur Kontrolle', `Wie viele Hölzchen hat Folge B bei Figur ${v}?`, `Figur ${v}:`, C[v - 1], `Zähle weiter: ${C.slice(0, Math.max(1, Math.min(2, v - 1))).join(', ')} … immer plus ${zB}.`, `Figur ${v}: B hat ${C[v - 1]}, A hat ${A[v - 1]}. ${C[v - 1] === A[v - 1] ? 'Sie sind gleich gross.' : 'B hat noch nicht mehr.'}`, L(`B: ${C[0]}, immer + ${zB}`)),
    ende(a, 'Rechne beide Folgen noch eine Figur weiter und vergleiche.', L(`Figur ${v}: A hat ${A[v - 1]}, B hat ${C[v - 1]}`)),
  ]
}

/* ═══════ Schachteln und Terme lesen ═══════ */

const S = (n: number) => (n === 1 ? '1 Schachtel' : `${n} Schachteln`)
const St = (n: number) => (n === 1 ? '1 einzelner Stift' : `${n} einzelne Stifte`)
const schachtel: Weg = (a) => {
  const [k, l, n] = idZahlen(a).slice(-3)
  const total = Number(/(\d+) Stifte(?:\.|$| W)/.exec(a.frage)?.[1] ?? 0)
  if (a.id.includes('-n-') || a.id.includes('schwer-wahl')) {
    return [
      w('Der Term', `Wie schreibt man alle Stifte als Term, wenn in jeder Schachtel n Stifte sind?`, [`${k}n${l ? `+${l}` : ''}`, l ? `${l}n+${k}` : `n+${k}`, `${k + l}n`, l ? `${k}n−${l}` : `${k}`], `Jede Schachtel zählt n Stifte. Es sind ${S(k)}.`, `${k}n${l ? `+${l}` : ''} = ${total}`, L(`${S(k)} mit je n Stiften${l ? ` und ${St(l)}` : ''}`)),
      ...(l ? [z('Nur die Schachteln', `Es sind ${total} Stifte. ${l === 1 ? '1 davon liegt' : `${l} davon liegen`} einzeln da. Wie viele sind in den Schachteln?`, 'Stifte:', total - l, `Nimm die einzelnen weg: ${total} minus ${l}.`, `${total} − ${l} = ${total - l}`, L(`${k}n+${l} = ${total}`, [`${k}n = ?`, `${k}n = ${total - l}`]))] : []),
      ende(a, `Verteile ${total - l} Stifte gleichmässig auf ${S(k)}.`, L(`${k}n = ${total - l}`), `${total - l} : ${k} = ${n}, also n = ${n}.`),
    ]
  }
  const weg = a.id.includes('-weg-')
  return [
    w('Die Schachteln', `${S(k)} mit je ${n} Stiften. Welche Rechnung passt?`, [`${k} ⋅ ${n}`, `${k} + ${n}`, `${n} − ${k}`], 'In jeder Schachtel liegen gleich viele Stifte. Das ist eine Mal-Rechnung.', `${k} ⋅ ${n}`, B(a)),
    ...(l ? [malKarte('Stifte in den Schachteln', `Wie viele Stifte sind in den ${k} Schachteln?`, k, n, B(a), 'Stifte:')] : []),
    ende(a, l ? (weg ? `Von ${k * n} Stiften kommen ${l} weg.` : `Zu ${k * n} Stiften kommen noch ${l} dazu.`) : rechenTipp('⋅', k, n)),
  ]
}
const bausteinKarten = (a: Aufgabe, k: number, l: number, minus: boolean, bild: HeftBild): ErkKarte[] => [
  w('Die Schachteln', `In jeder Schachtel sind n Stifte. Wie schreibt man ${S(k)}?`, [`${k}n`, `n+${k}`, `${k}`, `${l}n`], `Eine Schachtel ist n. Zwei Schachteln sind 2n. Und ${S(k)}?`, `${S(k)}: ${k}n`, bild),
  w('Die einzelnen Stifte', minus ? `${l === 1 ? '1 Stift kommt' : `${l} Stifte kommen`} weg. Was schreibst du dazu?` : `Dazu ${l === 1 ? 'kommt 1 einzelner Stift' : `kommen ${l} einzelne Stifte`}. Was schreibst du dazu?`, minus ? [`−${l}`, `+${l}`, `−${l}n`] : [`+${l}`, `−${l}`, `+${l}n`], minus ? 'Wenn etwas wegkommt, steht ein Minus. Einzelne Stifte haben kein n.' : 'Wenn etwas dazukommt, steht ein Plus. Einzelne Stifte haben kein n.', minus ? `${l === 1 ? '1 Stift' : `${l} Stifte`} weg: −${l}` : `Dazu ${St(l)}: +${l}`, { ...bild, ...L([`${k}n ?`, `${k}n${minus ? '−' : '+'}${l}`]) }),
  ende(a, `Setze beide Stücke zusammen: zuerst ${k}n, dann die Stifte.`, bild),
]
const satzTerm: Weg = (a) => {
  const [k, l] = idZahlen(a).slice(-2)
  if (a.id.includes('schwer-satz')) return termLesen(a)
  return bausteinKarten(a, k, l, a.id.includes('-schwer-'), B(a))
}
function termLesen(a: Aufgabe): ErkKarte[] {
  const [k, l] = idZahlen(a).slice(-2)
  const minus = /−/.test(/\d+n[+−]\d+/.exec(a.frage)?.[0] ?? '')
  if (/leicht|reihenfolge/.test(a.id)) return bausteinKarten(a, k, l, false, B(a))
  const t = `${k}n${minus ? '−' : '+'}${l}`
  const teil1 = w(`Was ist ${k}n?`, `n sind die Stifte in einer Schachtel. Was bedeutet ${k}n?`, [`${S(k)} mit je n Stiften`, `${St(k)}`, `n Schachteln mit je ${k} Stiften`], `${k}n heisst ${k} mal n. Was hat n Stifte?`, `${k}n: ${S(k)} mit je n Stiften`, L(t))
  const teil2 = w(`Was ist ${minus ? '−' : '+'}${l}?`, `Was bedeutet ${minus ? '−' : '+'}${l} in ${t}?`, minus ? [`${l === 1 ? '1 Stift kommt' : `${l} Stifte kommen`} weg`, `${l === 1 ? '1 Schachtel kommt' : `${l} Schachteln kommen`} weg`, `${l === 1 ? '1 Stift kommt' : `${l} Stifte kommen`} dazu`] : [`${l === 1 ? '1 einzelner Stift kommt' : `${l} einzelne Stifte kommen`} dazu`, `${l === 1 ? '1 Schachtel kommt' : `${l} Schachteln kommen`} dazu`, `${l === 1 ? '1 Stift kommt' : `${l} Stifte kommen`} weg`], `Bei der ${l} steht kein n. Das sind keine ganzen Schachteln. Achte auch auf das Zeichen.`, minus ? `−${l}: So viele Stifte kommen weg.` : `+${l}: So viele einzelne Stifte kommen dazu.`, L(t))
  return [teil1, teil2, ende(a, a.id.includes('fehler') ? `Vergleiche deine beiden Antworten mit dem, was ${person(a)} sagt.` : 'Nimm deine beiden Antworten zusammen. Mit n sind es Schachteln, ohne n einzelne Stifte.', L(t))]
}

/* ═══════ Mit dem Term rechnen, Graphen ═══════ */

const termRechnen: Weg = (a) => {
  const art = teileDerId(a)[1]
  const term = /\d*n[+−]\d+|\d+n(?!\+)/.exec(a.frage)?.[0] ?? ''
  const [k, b] = [gruppen(term)[0].k, gruppen(term).find((g) => g.v === '')?.k ?? 0]
  const text = b < 0 ? `minus ${-b}` : `plus ${b}`
  const gegen = b < 0 ? `plus ${-b}` : `minus ${b}`
  if (/leicht|vor/.test(`${teileDerId(a)[0]} ${art}`) || (/Wie viele Hölzchen hat Figur/.test(a.frage) && /Term/.test(a.frage))) return einsetzWeg(a, term, { n: Number(/Figur (\d+)/.exec(a.frage)![1]) })
  if (art === 'gleich') {
    const [t1, t2] = [...a.frage.matchAll(/hat (\d*n(?:[+−]\d+)?)/g)].map((m) => m[1])
    const g = gleichKarten(t1, t2)
    return [...g.karten, ende(a, g.tipp, L(...g.zeilen), `Bei ${g.v || 'n'} = ${g.n} sind beide gleich gross.`)]
  }
  const total = Number(/(\d+) Hölzchen/.exec(a.frage)?.[1] ?? 0)
  const r = total - b
  const minusK = z('Zuerst rückwärts', `${art === 'grenze' ? `Der Term ${term} soll grösser als ${total} werden.` : `Im Term ${term} kommt am Schluss ${text}. Es sind ${total} Hölzchen.`} Wie viel bleibt für ${k}n?`, `${k}n:`, r, `Mach ${text} rückgängig: Rechne ${total} ${gegen}.`, `${total} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${r}`, L(`${term} ${art === 'grenze' ? '>' : '='} ${total}`, [`${k}n ${art === 'grenze' ? '>' : '='} ?`, `${k}n ${art === 'grenze' ? '>' : '='} ${r}`]))
  if (art === 'wahl') return [
    w('Vorwärts', `So rechnet der Term ${term}: In welcher Reihenfolge?`, [`zuerst mal ${k}, dann ${text}`, `zuerst ${text}, dann mal ${k}`], 'Mal kommt vor Plus und Minus.', `Zuerst mal ${k}, dann ${text}.`, L(term)),
    w('Rückwärts', 'Jetzt gehst du rückwärts von den Hölzchen zu n. Was machst du zuerst?', [gegen, `durch ${k}`, text], 'Rückwärts beginnst du mit dem letzten Schritt und machst das Gegenteil.', `Zuerst ${gegen}, danach durch ${k}.`, L(`n → mal ${k} → ${text} → ${total}`)),
    ende(a, `Zuerst ${gegen}. Das muss vor dem Teilen passieren, darum steht es in einer Klammer.`, L(`n → mal ${k} → ${text} → ${total}`)),
  ]
  if (art === 'grenze') {
    const q = Math.floor(r / k)
    return [minusK, z('Teilen', `Wie oft passt ${k} ganz in ${r}?`, 'So oft:', q, `Suche in der ${k}er-Reihe die Zahl, die gerade noch in ${r} passt.`, r % k ? `${q} ⋅ ${k} = ${q * k}, es bleibt ein Rest.` : `${r} : ${k} = ${q}`, L(`${k}n > ${r}`)), ende(a, `Figur ${q} hat ${k * q + b} Hölzchen. Es müssen mehr als ${total} sein.`, L(`Figur ${q}: ${k} ⋅ ${q} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${k * q + b}`))]
  }
  if (art === 'gibt') {
    const geht = r % k === 0
    return [minusK, w('Teilen', `Steht ${r} in der ${k}er-Reihe?`, geht ? ['Ja', 'Nein'] : ['Nein', 'Ja'], `Gehe die ${k}er-Reihe durch: ${Math.floor(r / k) - 1} ⋅ ${k} = ${(Math.floor(r / k) - 1) * k}. Und dann?`, geht ? `${r} : ${k} = ${r / k}` : `${mal(Math.floor(r / k), k)} und ${mal(Math.floor(r / k) + 1, k)}. ${r} liegt dazwischen.`, L(`${k}n = ${r}`)), ende(a, 'Die Figurnummer n muss eine ganze Zahl sein.', L(`${k}n = ${r}`))]
  }
  if (art === 'tim') return [minusK, z('Dann teilen', `${k}n sind ${r}. Wie gross ist n?`, 'n =', r / k, rechenTipp(':', r, k), `${r} : ${k} = ${r / k}`, L(`${k}n = ${r}`)), ende(a, 'Vergleiche deine Figurnummer mit der von Tim.', L(`n = ${r / k}`))]
  return [
    w('Rückwärts denken', `Im Term ${term} wird zuerst mal ${k} gerechnet, dann ${text}. Womit beginnst du rückwärts?`, [gegen, `durch ${k}`, text], 'Rückwärts beginnst du mit dem letzten Schritt und machst das Gegenteil.', `Zuerst ${gegen}, danach durch ${k}.`, L(`n → mal ${k} → ${text} → ${total}`)),
    minusK, ende(a, `Zuletzt durch ${k}: ${rechenTipp(':', r, k)}`, L([`${k}n = ${r}, also n = ?`, `${k}n = ${r}, also n = ${r / k}`]), `${r} : ${k} = ${r / k}`),
  ]
}
const graphWaehlen: Weg = (a) => {
  const [f1, zu] = (/Figur 1 hat (\d+) Hölzchen,.* immer (\d+)/.exec(rueck(a)) ?? []).slice(1).map(Number)
  const term = /Folge (\d*n(?:[+−]\d+)?)/.exec(a.frage)?.[1]
  const h = term ? L(term) : B(a)
  return [
    term ? wertKarte(term, { n: 1 }, 'Figur 1') : z('Figur 1', 'Wie viele Hölzchen hat Figur 1?', 'Hölzchen:', f1, 'Zähle jedes Hölzchen der ersten Figur genau einmal.', `Figur 1 hat ${f1} Hölzchen.`, h),
    z('Der Zuwachs', term ? `Bei der nächsten Figur ist n um 1 grösser. Um wie viel wächst ${term}?` : 'Wie viele Hölzchen kommen bei jeder neuen Figur dazu?', 'Zuwachs:', zu, term ? 'Schau auf die Zahl vor dem n. Jedes neue n zählt so viel.' : 'Vergleiche Figur 1 und Figur 2.', `Es kommen immer ${zu} dazu.`, h),
    ende(a, `Suche den Graphen, der bei ${f1} beginnt. Prüfe dann, ob er immer um ${zu} steigt.`, { folge: undefined }, `Figur 1 liegt bei ${f1}, danach steigt es immer um ${zu}.`),
  ]
}
const angabePasst: Weg = (a) => {
  const l = a.antworten.map((x) => (/Figur 1 hat (\d+) Hölzchen, dann kommen immer (\d+)/.exec(x.feedback ?? '') ?? []).slice(1).map(Number))
  const i = a.richtig === 0 ? 1 : 0
  const name = `Bild ${'ABCD'[i]}`
  const [s, zu] = l[i]
  const h = { bilder: aufgabenSvg(a).bilder }
  return [
    z('Eine Angabe genau lesen', `Schau ${name} an. Wie viele Hölzchen hat dort Figur 1?`, 'Figur 1:', s, 'Bei einem Term setzt du n = 1 ein. Im Graphen liest du beim ersten Punkt ab.', `${name}: Figur 1 hat ${s} Hölzchen.`, h),
    z('Der Zuwachs', `Wie viele Hölzchen kommen in ${name} bei jeder neuen Figur dazu?`, 'Dazu:', zu, 'Vergleiche Figur 1 und Figur 2. Bei einem Term ist es die Zahl vor dem n.', `${name}: Es kommen immer ${zu} dazu.`, h),
    ende(a, `${name} beginnt bei ${s} und wächst immer um ${zu}. Prüfe die anderen Bilder genauso.`, h),
  ]
}
const graphWeiter: Weg = (a) => {
  const [letzte, k, zu] = (/(\d+) \+ (\d+) ⋅ (\d+)/.exec(rueck(a)) ?? []).slice(1).map(Number)
  const n = Number(/Figur (\d+)\?/.exec(a.frage)![1])
  const p = n - k
  return [
    z('Der letzte Punkt', `Der letzte Punkt gehört zu Figur ${p}. Wie viele Hölzchen hat sie?`, 'Hölzchen:', letzte, `Gehe von der ${p} unten senkrecht hoch zum Punkt und lies links die Zahl ab.`, `Figur ${p} hat ${letzte} Hölzchen.`, B(a)),
    z('Der Zuwachs', 'Um wie viel steigt es von einem Punkt zum nächsten?', 'Zuwachs:', zu, 'Lies zwei Punkte nebeneinander ab und vergleiche.', `Es steigt immer um ${zu}.`, B(a)),
    ...(k > 1 ? [malKarte('Bis zur gesuchten Figur', `Von Figur ${p} bis Figur ${n} sind es ${k} Schritte. Wie viele Hölzchen kommen dazu?`, k, zu, B(a), 'Dazu:')] : []),
    ende(a, `Figur ${p} hat ${letzte} Hölzchen. Bis Figur ${n} kommen ${k * zu} dazu.`, null, `${letzte} + ${k * zu} = ${letzte + k * zu}`),
  ]
}

/* ═══════ Terme vergleichen und zusammenfassen ═══════ */

const zweiTerme = (t: string) => (/([\dn+−]*n[\dn+−]*) (?:und|von|zwischen) ([\dn+−]*n[\dn+−]*)/.exec(t) ?? []).slice(1)
const termeGleich: Weg = (a) => {
  const [t1, t2] = zweiTerme(a.frage)
  const n = Number(/bei n = (\d+) sind/.exec(richtigText(a))?.[1] ?? 2)
  const v = [wertVon(t1, { n }), wertVon(t2, { n })]
  const f = [fasseZusammen(t1), fasseZusammen(t2)]
  return [wertKarte(t1, { n }, 'Der erste Term'), wertKarte(t2, { n }, 'Der zweite Term', [`${t1} = ${v[0]}`]), ...(istFertig(t2) ? [] : [fasseKarte(t2, 'Kürzer schreiben')]),
    ende(a, v[0] === v[1] ? `Bei n = ${n} kommt beide Male dasselbe heraus. Vergleiche nun die Bausteine: gleich viele n und gleiche Zahl?` : 'Vergleiche deine beiden Ergebnisse. Gleich heisst: Es muss für jede Zahl stimmen.', L(`${t1} = ${v[0]} bei n = ${n}`, `${t2} = ${v[1]} bei n = ${n}`), f[0] === f[1] ? `Beide sind zusammengefasst ${f[0]}.` : `Bei n = ${n} ergibt der erste ${v[0]}, der zweite ${v[1]}.`)]
}
const gegenbeispiel: Weg = (a) => {
  if (a.id.includes('gegenbeispiel-g')) {
    const g = gleichKarten(...(zweiTerme(a.frage) as [string, string]))
    return [...g.karten, ende(a, g.tipp, L(...g.zeilen), `Bei ${g.v || 'n'} = ${g.n} sind beide gleich gross.`)]
  }
  const n = Number(/n = (\d+)/.exec(a.frage)![1])
  const i = a.richtig === 0 ? 1 : 0
  const [t1, t2] = zweiTerme(a.antworten[i].text)
  const [r1, r2] = zweiTerme(richtigText(a))
  return [wertKarte(t1, { n }, 'Eine Behauptung prüfen'), wertKarte(t2, { n }, 'Der zweite Term', [`${t1} = ${wertVon(t1, { n })}`]),
    w('Vergleichen', `${t1} und ${t2}: Stimmt diese Behauptung bei n = ${n}?`, ['Ja, beide sind gleich gross.', 'Nein, sie sind verschieden.'], 'Vergleiche die beiden Ergebnisse.', `Beide ergeben ${wertVon(t1, { n })}.`, L(`${t1} = ${wertVon(t1, { n })}`, `${t2} = ${wertVon(t2, { n })}`)),
    ende(a, 'Prüfe die anderen drei Behauptungen genauso: beide Terme ausrechnen und vergleichen.', null, `Bei n = ${n} ergibt ${r1} den Wert ${wertVon(r1, { n })} und ${r2} den Wert ${wertVon(r2, { n })}.`)]
}
const behauptung: Weg = (a) => {
  const [t1, t2] = zweiTerme(a.frage)
  const gleich = fasseZusammen(t1) === fasseZusammen(t2)
  /* Ein n, das zeigt, worum es geht: verschieden, wenn es das gibt */
  const genannt = [...a.frage.matchAll(/n = (\d+)/g)].map((m) => Number(m[1]))
  const n = a.id.includes('-1-') && /^1/.test(teileDerId(a)[0]) ? genannt[genannt.length - 1] : genannt.find((x) => wertVon(t1, { n: x }) !== wertVon(t2, { n: x })) ?? [1, 2, 3, 4, 5, 6].find((x) => !genannt.includes(x) && (gleich || wertVon(t1, { n: x }) !== wertVon(t2, { n: x })))!
  const v = [wertVon(t1, { n }), wertVon(t2, { n })]
  return [wertKarte(t1, { n }, gleich ? 'Eine Zahl prüfen' : 'Eine andere Zahl prüfen'), wertKarte(t2, { n }, 'Der zweite Term', [`${t1} = ${v[0]}`]),
    v[0] === v[1] ? w('Was weisst du jetzt?', `Bei n = ${n} sind beide gleich gross. Hast du damit alle Zahlen geprüft?`, ['Nein, nur diese eine.', 'Ja, alle.'], 'Für n gibt es unendlich viele Zahlen.', 'Eine geprüfte Zahl sagt nur etwas über diese Zahl.', L(`n = ${n}: ${v[0]} und ${v[1]}`))
      : w('Was weisst du jetzt?', `Bei n = ${n} sind die Ergebnisse verschieden. Wie viele solche Zahlen braucht es, damit «immer gleich» falsch ist?`, ['Eine genügt.', 'Mindestens zwei.', 'Man muss alle prüfen.'], '«Immer» heisst: ohne eine einzige Ausnahme.', 'Eine Ausnahme genügt.', L(`n = ${n}: ${v[0]} und ${v[1]}`)),
    ende(a, v[0] === v[1] ? 'Trenne: Was wurde geprüft, und was gilt für alle Zahlen?' : `Bei n = ${n} hast du ${v[0]} und ${v[1]} erhalten. Was heisst das für «immer gleich»?`, L(`n = ${n}: ${v[0]} und ${v[1]}`), v[0] === v[1] ? undefined : `Bei n = ${n} sind sie verschieden: ${v[0]} und ${v[1]}.`)]
}
const gleicheStelle: Weg = (a) => {
  if (a.id.includes('unterschied')) {
    const [t1, t2] = zweiTerme(a.frage.replace('zwischen ', ''))
    const n = Number(/n = (\d+)/.exec(a.frage)![1])
    return [wertKarte(t1, { n }, 'Der erste Term'), wertKarte(t2, { n }, 'Der zweite Term', [`${t1} = ${wertVon(t1, { n })}`]), ende(a, 'Ziehe das kleinere Ergebnis vom grösseren ab.', L(`${t1} = ${wertVon(t1, { n })}`, `${t2} = ${wertVon(t2, { n })}`))]
  }
  const [t1, t2] = zweiTerme(a.frage)
  const g = gleichKarten(t1, t2)
  if (!a.id.includes('-wert')) return [...g.karten, ende(a, g.tipp, L(...g.zeilen), `Bei ${g.v || 'n'} = ${g.n} sind beide gleich gross.`)]
  const f = fasseZusammen(t1)
  return [...g.karten.slice(-3), z('Die gleiche Stelle', 'Bei welchem n sind beide Terme gleich?', 'n =', g.n, g.tipp, `Bei n = ${g.n} sind beide gleich gross.`, L(...g.zeilen)), ende(a, `Setze n = ${g.n} in einen der beiden Terme ein: ${rechnung(f, { n: g.n })}.`, L(`${f} mit n = ${g.n}`))]
}
const zusammenWelche: Weg = (a) => {
  const term = /(?:in|bei) ([\dn+−]+)/.exec(a.frage)![1]
  if (/Wie viele n/.test(a.frage)) { const g = gruppenKarten(term); return [welcheKarte(term), ...g, ende(a, 'Zähle nur die n zusammen. Die Zahl ohne n bleibt für sich.', L(abstand(term)), zusammenWegText(term))] }
  const mitN = bausteine(term).filter((b) => b.v)
  return [
    z('Bausteine mit n', `Schau ${term} an. Wie viele Bausteine haben ein n?`, 'Anzahl:', mitN.length, 'Ein Baustein ist eine Zahl mit n oder eine Zahl allein. Zähle nur die mit n.', `Mit n: ${und(mitN.map((b) => b.text))}`, B(a, abstand(term))),
    w('Was passt zusammen?', 'Stell dir n als Schachtel vor. Was kannst du zusammenzählen?', ['Schachteln mit Schachteln', 'Schachteln mit einzelnen Stiften'], 'Nur gleiche Dinge kann man zusammenzählen.', 'Nur gleiche Dinge: n mit n, Zahlen mit Zahlen.', B(a, abstand(term))),
    ende(a, 'Nimm alle Bausteine, die ein n haben, und keine anderen.', L(abstand(term)), `${und(mitN.map((b) => b.text))} haben alle ein n.`),
  ]
}
const fassen: Weg = (a) => {
  const term = /(?:zusammen: |Fasse )([\dn+−]+)/.exec(a.frage)![1]
  const f = fasseZusammen(term)
  if (a.id.includes('-zahl-')) return [welcheKarte(term), ...gruppenKarten(term).filter((k) => !k.titel.startsWith('Alle n')), ende(a, `Rechne mit den Zahlen vor dem n: ${gruppen(term)[0].l.map((b, i) => (i ? `${b.k < 0 ? '− ' : '+ '}${Math.abs(b.k)}` : String(b.k))).join(' ')}.`, L(abstand(term)), zusammenWegText(term))]
  if (a.id.includes('-wert-')) { const n = Number(/n = (\d+)/.exec(a.frage)![1]); const s = rechenschritte(f, { n }); return [...gruppenKarten(term), ...s.slice(0, -1).map((x) => malKarte('Einsetzen', `Zusammengefasst ist es ${f}. Setze n = ${n} ein: Wie viel ist ${x.text}?`, x.a, x.b, L(`${f} mit n = ${n}`))), ende(a, rechenTipp(s[s.length - 1].op, s[s.length - 1].a, s[s.length - 1].b), L(`${f} mit n = ${n}`, [`${s[s.length - 1].vorher} = ?`, `${s[s.length - 1].vorher} = ${wertVon(f, { n })}`]))] }
  return [...zusammenKarten(term), ende(a, 'Schreibe zuerst die n, dann die Zahl ohne n.', L(abstand(term)), zusammenWegText(term))]
}
const zusammenFehler: Weg = (a) => {
  const [, term, falsch] = /fasst ([\dn+−]+) zu ([\dn+−]+) zusammen/.exec(a.frage)!
  return [...zusammenKarten(term), ende(a, `Schreibe dein Ergebnis auf und vergleiche es mit ${falsch}. Stimmen die n? Stimmt die Zahl?`, L(`${person(a)}: ${falsch}`), `Richtig ist ${zusammenWegText(term)}.`)]
}

/* ═══════ Strecken ═══════ */

function streckenKarten(a: Aufgabe, v: string, k: number, c: number): ErkKarte[] {
  /* Ohne Bild steht der Anfang der Aufgabe dabei, damit klar ist, um welche Stücke es geht */
  const worum = a.bild ? '' : `${a.frage.split(/(?<=\.) /)[0]} `
  return [
    z('Die Stücke mit Buchstaben', `${worum}Wie viele Stücke sind ${v} lang?`, 'Anzahl:', k, `Suche alle Stücke mit dem Buchstaben ${v}. Stehen mehrere zusammen, zählen alle.`, k === 1 ? `1 Stück ist ${v} lang: ${v}` : `${k} Stücke sind ${v} lang: ${k}${v}`, B(a)),
    z('Die anderen Stücke', `${worum}Wie lang sind die Stücke ohne Buchstaben zusammen?`, 'Länge:', c, 'Zähle alle Längen zusammen, bei denen nur eine Zahl steht.', `Ohne Buchstaben: ${c}`, B(a)),
  ]
}
const seitenKarten = (v: string, k: number, summe: string, c: number, h: HeftBild): ErkKarte[] => [
  z(`Die Seiten mit ${v}`, `Der Umfang geht einmal ganz herum. Wie oft kommt ${v} vor?`, 'So oft:', k, 'Gehe mit dem Finger einmal um die ganze Figur. Gegenüberliegende Seiten sind gleich lang.', k === 1 ? `Einmal: ${v}` : `${k}-mal ${v}: ${k}${v}`, h),
  z('Die Seiten mit Zahlen', `Rechne ${summe}. Das sind alle anderen Stücke am Rand.`, 'Zusammen:', c, 'Zähle Schritt für Schritt zusammen.', `${summe} = ${c}`, h),
]
const streckeGanze: Weg = (a) => {
  const t = a.zahl?.term?.richtig ?? richtigText(a)
  const g = gruppen(t)
  return [...streckenKarten(a, g[0].v, g[0].k, g[1]?.k ?? 0), ende(a, `Lege alles aneinander: zuerst die Stücke mit ${g[0].v}, dann plus die Zahl.`, null, `Zusammen: ${t}`)]
}
const streckeFehlt: Weg = (a) => {
  const ganz = /Strecke ist ([\da-z+]+) lang/.exec(a.frage)![1]
  const weg = (/(?:Ein Stück ist|Zwei Stücke sind) (.+?) lang/.exec(a.frage)![1]).split(' und ')
  const v = buchstaben(ganz)[0]
  const [k, c] = [gruppen(ganz)[0].k, gruppen(ganz)[1]?.k ?? 0]
  const wk = weg.flatMap(bausteine).filter((b) => b.v).reduce((s, b) => s + b.k, 0), wc = weg.flatMap(bausteine).filter((b) => !b.v).reduce((s, b) => s + b.k, 0)
  const r = schreibeTerm([[k - wk, v], [c - wc, '']])
  const h = B(a, `${ganz} ohne ${und(weg)}`)
  return [
    z(`Wie viele ${v} bleiben?`, `Die ganze Strecke ${ganz} besteht aus ${k === 1 ? `einem ${v}` : `${k} Stücken ${v}`} und der Zahl ${c}. ${wk ? `Weg kommt ${wk === 1 ? `ein ${v}` : `${wk}${v}`}.` : `Weg kommt kein ${v}.`} Wie viele ${v} bleiben?`, `Anzahl ${v}:`, k - wk, wk ? `Rechne ${k} minus ${wk}.` : `Es wird kein ${v} weggenommen.`, `${k} − ${wk} = ${k - wk}`, h),
    z('Welche Zahl bleibt?', wc ? `Die Zahl in ${ganz} ist ${c}. Weg ${wc === 1 ? 'kommt' : 'kommen'} ${wc}. Wie viel bleibt?` : `Die Zahl in ${ganz} ist ${c}. Von der Zahl kommt nichts weg. Wie viel bleibt?`, 'Zahl:', c - wc, wc ? `Rechne ${c} minus ${wc}.` : 'Es wird keine Zahl weggenommen.', `${c} − ${wc} = ${c - wc}`, h),
    ende(a, `Setze deine beiden Ergebnisse zusammen: was mit ${v} bleibt und was ohne ${v} bleibt.`, L(`${ganz} ohne ${und(weg)}`), `Es bleibt ${r}.`),
  ]
}
const streckeWert: Weg = (a) => {
  if (/Strecke A/.test(a.frage)) {
    const [t1, t2] = [...a.frage.matchAll(/ist ([\da-z+]*[a-z][\da-z+]*) cm/g)].map((m) => m[1])
    if (a.id.includes('gleich')) { const g = gleichKarten(t1, t2); return [...g.karten, ende(a, g.tipp, L(...g.zeilen), `Bei ${g.v || 'n'} = ${g.n} sind beide gleich gross.`)] }
    const m = /Bei ([a-z]) = (\d+)/.exec(a.frage)!
    const e = { [m[1]]: Number(m[2]) }
    return [wertKarte(t1, e, 'Strecke A'), wertKarte(t2, e, 'Strecke B', [`A: ${wertVon(t1, e)} cm`]), ende(a, 'Ziehe die kürzere Länge von der längeren ab.', L(`A: ${wertVon(t1, e)} cm`, `B: ${wertVon(t2, e)} cm`))]
  }
  const ganz = / ist ([\da-z+]+\+\d+) c?m lang/.exec(a.frage)
  if (ganz) { const m = /bei ([a-z]) = (\d+)/.exec(a.frage)!; return einsetzWeg(a, ganz[1], { [m[1]]: Number(m[2]) }) }
  const m = /Stück ([a-z]) ist (\d+) cm/.exec(a.frage)!
  const n = Number(m[2]), r = a.zahl!.wert - n
  return [
    w('Was bedeutet der Buchstabe?', `Das Stück ${m[1]} ist ${n} cm lang. Welche Länge gehört im Bild zu ${m[1]}?`, [`${n} cm`, `${r} cm`, `${n + r} cm`].filter((x, i, l) => l.indexOf(x) === i), `Lies noch einmal: Wie lang ist das Stück ${m[1]}?`, `${m[1]} = ${n}`, B(a)),
    z('Das andere Stück', `Wie lang ist das Stück ohne Buchstaben?`, 'Länge:', r, 'Lies die Zahl im Bild ab.', `Es ist ${r} cm lang.`, B(a)),
    ende(a, `Lege beide Stücke aneinander: ${n} cm und ${r} cm.`, null, `${n} + ${r} = ${n + r}`),
  ]
}
const streckeFehler: Weg = (a) => {
  const id = teileDerId(a)
  const tip = () => { const f = /ist (\S+?)(?: c?m)?(?: lang)?\.»/.exec(a.frage)?.[1]; return f ? `Vergleiche deine beiden Ergebnisse mit ${f}. Achte auf jedes Zeichen.` : '' }
  if (id.includes('umfang')) {
    const v = /\b([abnx])\b(?= (?:cm|und))/.exec(a.frage)![1]
    const c = Number(/Seite ist (\d+)|(?:Seiten [a-z] und )(\d+)/.exec(a.frage)!.slice(1).find(Boolean))
    const drei = /Dreieck/.test(a.frage), t = schreibeTerm([[2, v], [drei ? c : 2 * c, '']])
    return [...seitenKarten(v, 2, drei ? `${c} + 0` : `${c} + ${c}`, drei ? c : 2 * c, L(drei ? `Dreieck mit den Seiten ${v}, ${v} und ${c}` : `Rechteck mit den Seiten ${v} und ${c}`)).map((k) => (drei && k.titel === 'Die Seiten mit Zahlen' ? z('Die dritte Seite', `Wie lang ist die Seite ohne ${v}?`, 'Länge:', c, 'Lies die Länge im Text nach.', `Sie ist ${c} cm lang.`, L(`Dreieck mit den Seiten ${v}, ${v} und ${c}`)) : k)), ende(a, tip() || 'Setze beide Ergebnisse mit Plus zusammen.', null, `Der ganze Rand: ${t}`)]
  }
  /* Kennung: Schwierigkeit 1 «Buchstabe-Zahl-…», 2 «Buchstabe-Zahl-Anzahl-…», 3 «Buchstabe-Anzahl-Zahl-…» */
  const v = id[2], [x, y] = [Number(id[3]), Number(id[4])]
  const [k, c] = id[0] === '1' ? [1, x] : id[0] === '2' ? [y, x] : [x, y]
  return [...streckenKarten(a, v, k, c), ende(a, tip(), null, `Richtig ist ${schreibeTerm([[k, v], [c, '']])}.`)]
}

/* ═══════ Klammern und Reihenfolge ═══════ */

const womit = (k: number, innen: string, h: HeftBild, luecke = false) => { const t = bausteine(innen).map((b) => b.text.replace('−', '')); if (luecke) t[1] = 'die Lücke'; return w('Für wen gilt die Zahl?', `Vor der Klammer steht ${k}. Was wird mit ${k} malgenommen?`, [`${t[0]} und ${t[1]}`, `nur ${t[0]}`, `nur ${t[1]}`], `${k}(…) heisst: ${k} mal die ganze Klammer.`, `Beide Teile: ${t[0]} und ${t[1]}`, h) }
const nachDemDoppelpunkt = (a: Aufgabe) => /: ?(\S+?)\.?$/.exec(a.frage)?.[1] ?? ''
const klammerAuf: Weg = (a) => {
  const term = nachDemDoppelpunkt(a)
  const o = ohneKlammern(term), f = fasseZusammen(o)
  const [k] = klammern(term)
  if (bausteine(term).length === 1) {
    const [p, q] = bausteine(k.innen)
    return [womit(k.k, k.innen, L(term)), z('Die Zahl in der Klammer', `Rechne ${k.k} ⋅ ${Math.abs(q.k)}.`, 'Ergebnis:', k.k * Math.abs(q.k), rechenTipp('⋅', k.k, Math.abs(q.k)), mal(k.k, Math.abs(q.k)), L([`${term} = ${k.k * p.k}${p.v} ${q.k < 0 ? '−' : '+'} ?`, `${term} = ${k.k * p.k}${p.v} ${q.k < 0 ? '−' : '+'} ${k.k * Math.abs(q.k)}`])), ende(a, `Nimm beide Teile mit ${k.k} mal. Das Zeichen in der Klammer bleibt.`, L(term), `${term} = ${f}`)]
  }
  return [...klammerWeg(term), ende(a, istFertig(o) ? 'Schreibe die Teile ohne Klammer hintereinander.' : 'Schreibe zuerst, was vom Buchstaben bleibt, dann die Zahl.', L(term, `ohne Klammer: ${o}`), `${term} = ${f}`)]
}
const klammerFehler: Weg = (a) => {
  if (a.id.includes('-diff-')) {
    const [, t1, t2] = /: (\S+) = (\S+)\. Setze/.exec(a.frage)!
    const m = /Setze ([a-z]) = (\d+)/.exec(a.frage)!, e: Werte = { [m[1]]: Number(m[2]) }
    return [wertKarte(t1, e, 'Die linke Seite'), wertKarte(t2, e, 'Die rechte Seite', [`${t1} = ${wertVon(t1, e)}`]), ende(a, 'Ziehe das kleinere Ergebnis vom grösseren ab.', L(`${t1} = ${wertVon(t1, e)}`, `${t2} = ${wertVon(t2, e)}`))]
  }
  const [, term, falsch] = /: (\S+) = (\S+)\. Was/.exec(a.frage)!
  const f = fasseZusammen(ohneKlammern(term))
  return [...klammerWeg(term), ende(a, `Vergleiche dein Ergebnis mit ${falsch}. Welches Stück ist anders?`, L(`${person(a)}: ${term} = ${falsch}`), `Richtig ist ${term} = ${f}.`)]
}
const regelKarte = (term: string, e: Werte) => { const kl = term.includes('('); const r = ['Zuerst die Klammer', 'Zuerst Mal, dann Plus und Minus', 'Einfach von links nach rechts']; return w('Die Regel', `Was gilt für ${rechnung(term, e)}?`, kl ? r : [r[1], r[2], 'Zuerst Plus, dann Mal'], kl ? 'Klammern haben immer Vorrang.' : 'Es gibt keine Klammer. Mal hat Vorrang vor Plus und Minus.', kl ? 'Die Klammer kommt immer zuerst.' : 'Mal kommt vor Plus und Minus.', L(rechnung(term, e))) }
const einsatz = (t: string): Werte => Object.fromEntries([...t.matchAll(/([a-z]) = (\d+)/g)].map((m) => [m[1], Number(m[2])]))
const reihenfolgeZuerst: Weg = (a) => {
  const e = einsatz(a.frage)
  const term = /ein: (\S+?)\.? /.exec(a.frage)![1]
  const s = rechenschritte(term, e)
  const erste = einsetzWahl(term, e)!
  if (/ist schon gerechnet/.test(a.frage)) return [erste, { ...z(s[0].art === 'klammer' ? 'Die Klammer' : 'Das Mal', `Rechne ${s[0].text}.`, 'Ergebnis:', s[0].r, rechenTipp(s[0].op, s[0].a, s[0].b), `${s[0].text} = ${s[0].r}`, L([`${s[0].vorher} = ?`, `${s[0].vorher} = ${s[0].nachher}`])) }, ende(a, `Jetzt steht da: ${s[0].nachher}. ${s[1].art === 'punkt' ? 'Mal kommt vor Plus und Minus.' : 'Was ist noch übrig?'}`, L(s[0].nachher), s[0].nachher === s[1].text ? `Als Nächstes: ${s[1].text}` : `In ${s[0].nachher} kommt zuerst ${s[1].text}.`)]
  return [erste, regelKarte(term, e), ende(a, s[0].art === 'klammer' ? 'Suche die Klammer. Was steht darin?' : 'Suche das Mal in der Rechnung.', L(s[0].vorher), s[0].art === 'klammer' ? `Die Klammer kommt zuerst: ${s[0].text}` : `Das Mal kommt zuerst: ${s[0].text}`)]
}
const reihenfolgeBerechnen: Weg = (a) => einsetzWeg(a, / (?:Term )(\S+) für/.exec(a.frage)![1], einsatz(a.frage))
const reihenfolgeFehler: Weg = (a) => einsetzWeg(a, / in (\S+) ein/.exec(a.frage)![1], einsatz(a.frage), a.antworten.length > 1)
const reihenfolgeVergleich: Weg = (a) => {
  const m = /([\da-z+−()]*[a-z][\da-z+−()]*) (?:oder|und) ([\da-z+−()]*[a-z][\da-z+−()]*)(?:\?|\.| gleich)/.exec(a.frage)!
  const [t1, t2] = [m[1], m[2]]
  if (/Für welche Zahl/.test(a.frage)) { const g = gleichKarten(t1, t2); return [...g.karten, ende(a, g.tipp, L(...g.zeilen), `Bei ${g.v || 'n'} = ${g.n} sind beide gleich gross.`)] }
  const e = einsatz(a.frage)
  const v = [wertVon(t1, e), wertVon(t2, e)]
  return [wertKarte(t1, e, 'Der erste Term'), wertKarte(t2, e, 'Der zweite Term', [`${t1} = ${v[0]}`]), ende(a, a.zahl ? 'Ziehe den kleineren Wert vom grösseren ab.' : 'Vergleiche deine beiden Ergebnisse.', L(`${t1} = ${v[0]}`, `${t2} = ${v[1]}`), a.zahl ? undefined : `${t1} = ${v[0]} und ${t2} = ${v[1]}`)]
}

/* ═══════ Rechtecke und Figuren ═══════ */

const rechteckZahlen = (a: Aufgabe) => { const v = teileDerId(a)[2]; return { v, n: idZahlen(a).slice(2) } }
const rechteckFlaeche: Weg = (a) => {
  const [h, p, q] = idZahlen(a).slice(-3)
  const b = a.id.includes('flaeche-3') ? null : B(a)
  return [
    z('Die ganze Breite', `Das Rechteck ist in zwei Teile geteilt: ${p} und ${q} breit. Wie breit ist es zusammen?`, 'Breite:', p + q, `Zähle ${p} und ${q} zusammen.`, `${p} + ${q} = ${p + q}`, b ?? L([`${p} + ${q} = ?`, `${p} + ${q} = ${p + q}`])),
    w('Die Fläche', 'Wie rechnest du die Fläche eines Rechtecks?', ['eine Seite mal die andere', 'eine Seite plus die andere', 'alle Seiten zusammenzählen'], 'In jeder Reihe liegen gleich viele Quadrate. Wie rechnet man gleich grosse Reihen?', 'Eine Seite mal die andere.', b),
    ende(a, a.zahl ? `Rechne ${h} mal ${p + q}. ${rechenTipp('⋅', h, p + q)}` : `Die Höhe ${h} gilt für die ganze Breite. Darum steht die Breite in einer Klammer.`, null, `${h} ⋅ (${p} + ${q}) = ${h * (p + q)}`),
  ]
}
const teilstuecke = (a: Aufgabe, v: string, h: number, q: number): ErkKarte[] => [
  w('Das Teilstück mit Buchstaben', `${a.bild ? '' : 'Teile das Rechteck in zwei Stücke. '}Ein Teilstück ist ${h} hoch und ${v} breit. Wie gross ist es?`, [`${h}${v}`, `${v}+${h}`, `${v}`], 'Fläche heisst Höhe mal Breite. Das Mal schreibt man vor einem Buchstaben nicht.', `${h} mal ${v}: ${h}${v}`, B(a)),
  malKarte('Das andere Teilstück', `Das andere Teilstück ist ${h} hoch und ${q} breit. Wie gross ist es?`, h, q, B(a), 'Fläche:'),
]
const rechteckSumme: Weg = (a) => {
  const { v, n: [h, q] } = rechteckZahlen(a)
  if (/-[lr]$/.test(a.id)) { const links = a.id.endsWith('l'); return [
    w('Höhe und Breite', `Schau das ${links ? 'linke' : 'rechte'} Teilstück an. Wie hoch und wie breit ist es?`, [`${h} hoch und ${links ? v : q} breit`, `${h} hoch und ${links ? q : v} breit`, `${h} hoch und ${v}+${q} breit`], 'Die Höhe steht am Rand. Bei der Breite zählt nur dieses Teilstück.', `${h} hoch und ${links ? v : q} breit`, B(a)),
    ende(a, `Fläche heisst Höhe mal Breite, nur für dieses Teilstück.${links ? ' Das Mal vor dem Buchstaben schreibt man nicht.' : ''}`, null, links ? `${h} mal ${v}: ${h}${v}` : mal(h, q)),
  ] }
  return [...teilstuecke(a, v, h, q), ende(a, 'Zähle beide Teilstücke zusammen: zuerst das mit dem Buchstaben, dann die Zahl.', null, `${h}(${v}+${q}) = ${h}${v}+${h * q}`)]
}
const rechteckRechnung: Weg = (a) => {
  const { v, n: [h, q, t] } = rechteckZahlen(a)
  const g = `${h}(${v}+${q}) = ${h}${v}+${h * q}`
  if (!a.id.includes('rechnung-3')) return [...teilstuecke(a, v, h, q), ende(a, 'Beide Teilstücke gehören dazu. Vergleiche jedes mit den Antworten.', null, g)]
  const luecke = a.frage.split('? ')[1]
  return [t === 2 ? w('Für wen gilt die Zahl?', `Vor der Klammer fehlt eine Zahl. Was wird mit ihr malgenommen?`, [`${v} und ${q}`, `nur ${v}`, `nur ${q}`], 'Die Zahl gilt für die ganze Klammer.', `Beide Teile: ${v} und ${q}`, L(luecke.replace('__', '?'))) : womit(h, `${v}+${q}`, L(luecke.replace('__', '?')), t === 0),
    w('Welches Stück hilft?', 'Womit findest du die Lücke?', t === 0 ? [`mit der Zahl ${h * q}`, `mit ${h}${v}`] : t === 1 ? [`mit ${h} mal ${v}`, `mit ${h} mal ${q}`] : [`mit ${h}${v} oder mit ${h * q}`, `mit ${v}+${q}`], t === 0 ? `Die Lücke steht neben ${v}, sie ist eine Zahl ohne Buchstaben. Suche rechts die Zahl ohne Buchstaben.` : t === 1 ? `Die Lücke steht vor dem ${v}. Woraus ist dieses Stück entstanden?` : 'Beide Stücke rechts sind durch das Mal mit der Lücke entstanden.', t === 0 ? `${h} mal die Lücke ergibt ${h * q}.` : t === 1 ? `Die Lücke ist die Zahl vor dem ${v}.` : `Die Lücke mal ${q} ergibt ${h * q}.`, L(luecke.replace('__', '?'))),
    ende(a, t === 0 ? `${h} mal welche Zahl ergibt ${h * q}?` : t === 1 ? `Wie oft kommt ${v} vor, wenn du die ganze Klammer mit der Zahl davor malnimmst?` : `Welche Zahl mal ${q} ergibt ${h * q}?`, L([luecke.replace('__', '?'), luecke.replace('__', String(a.zahl!.wert))]), g)]
}
const rechteckFehler: Weg = (a) => {
  const claim = /ist (\S+?)\.»/.exec(a.frage)![1]
  const m = /ist (\d+) hoch und ([a-z])([+−])(\d+) breit/.exec(a.frage)
  const id = rechteckZahlen(a)
  const [h, v, s, q] = m ? [Number(m[1]), m[2], m[3], Number(m[4])] : [id.n[0], id.v, '+', id.n[1]]
  const wahr = `${h}(${v}${s}${q})`
  if (a.zahl) { const e = einsatz(a.frage); return [wertKarte(wahr, e, 'Die wahre Fläche'), wertKarte(claim, e, 'Die behauptete Fläche', [`wahre Fläche: ${wertVon(wahr, e)}`]), ende(a, 'Ziehe die behauptete Fläche von der wahren ab.', L(`wahre Fläche: ${wertVon(wahr, e)}`, `behauptet: ${wertVon(claim, e)}`))] }
  const karten = s === '+' ? teilstuecke(a, v, h, q) : [womit(h, `${v}−${q}`, L(wahr)), malKarte('Was fehlt', `Das Rechteck ist um ${q} schmaler als ${v}. Wie viel Fläche fehlt?`, h, q, L(`Höhe ${h}, Breite ${v}−${q}`), 'Fläche:')]
  return [...karten, ende(a, `Vergleiche deine beiden Stücke mit ${claim}.`, null, `Richtig ist ${wahr} = ${h}${v}${s}${h * q}.`)]
}
const figurUmfang: Weg = (a) => {
  const t = a.zahl?.term?.richtig ?? richtigText(a)
  const g = gruppen(t), v = g[0].v
  const n = idZahlen(a)
  const [x, y] = a.id.includes('umfang-1') ? [n[n.length - 1], 0] : [n[n.length - 2], n[n.length - 1]]
  const zahlen = a.id.includes('umfang-1') ? [x, x] : a.id.includes('-ecke-') ? [x, x] : a.id.includes('-quadrat-') ? [y, y, y, y] : [y, y, x, x]
  const h = /umfang-3/.test(a.id) ? L(a.id.includes('-ecke-') ? `Rechteck ${v} breit, ${x} hoch, eine Ecke fehlt` : `Rechteck ${v} breit, ${y} hoch, Quadrat ${y} breit`) : B(a)
  const ecke = a.id.includes('-ecke-') ? [w('Die fehlende Ecke', 'Eine Ecke fehlt. Wird der Weg um die Figur dadurch kürzer?', ['Nein, er bleibt gleich lang.', 'Ja, er wird kürzer.', 'Er wird länger.'], 'Der Weg geht in die Ecke hinein und wieder zurück: gleich weit nach rechts und gleich weit nach unten.', 'Der Weg macht nur einen Knick, er bleibt gleich lang.', h)] : []
  return [...ecke, ...seitenKarten(v, g[0].k, zahlen.join(' + '), g[1].k, h), ende(a, `Schreibe zuerst, wie oft ${v} vorkommt, dann plus die Zahlen zusammen.`, null, `Einmal rundherum: ${t}`)]
}
/** Stücke, die aus zwei oder drei Zahlen bestehen, ausrechnen */
const produkt = (titel: string, auftrag: string, l: number[], h: HeftBild | null, label = 'Fläche:') => { const r = l.reduce((x, y) => x * y, 1), t = l.join(' ⋅ '); return z(titel, `${auftrag} Rechne ${t}.`, label, r, l.length > 2 ? 'Rechne von links nach rechts: zuerst die ersten beiden Zahlen, dann mal die dritte.' : rechenTipp('⋅', l[0], l[1]), `${t} = ${r}`, h) }
const figurFlaeche: Weg = (a) => {
  const v = teileDerId(a)[2], n = idZahlen(a).slice(2)
  const h = n[0]
  const loch = a.id.includes('flaeche-3')
  const bild = loch ? L(`Rechteck ${v} breit, ${h} hoch`) : B(a)
  const erst = w('Das Stück mit Buchstaben', loch ? `Das ganze Rechteck ist ${v} breit und ${h} hoch. Wie gross ist es?` : `Das unterste Stück ist ${v} breit und ${h} hoch. Wie gross ist es?`, [`${h}${v}`, `${v}+${h}`, `2${v}+${2 * h}`], 'Fläche heisst Breite mal Höhe.', `${h} mal ${v}: ${h}${v}`, bild)
  if (loch) { const q = n[n.length - 1]; return [erst, produkt('Das ausgeschnittene Quadrat', `Das Quadrat hat die Seite ${q}.`, [q, q], bild), ende(a, 'Das Quadrat fehlt. Ziehe es vom Rechteck ab.', null, `Übrig: ${h}${v}−${q * q}`)] }
  const l = a.id.includes('flaeche-1') ? [[n[1], n[2]]] : [[n[1], n[2]], [n[3], n[4]]]
  const s = l.reduce((x, [p, q]) => x + p * q, 0)
  return [erst, ...l.map((x, i) => produkt(l.length > 1 ? (i ? 'Das oberste Stück' : 'Das mittlere Stück') : 'Das obere Stück', `Es ist ${x[0]} breit und ${x[1]} hoch.`, x, bild)), ende(a, `Zähle alle Stücke zusammen: ${h}${v}${l.map(([p, q]) => ` und ${p * q}`).join('')}.`, null, `Zusammen: ${h}${v}+${s}`)]
}
const figurRaum: Weg = (a) => {
  const v = teileDerId(a)[2], n = idZahlen(a).slice(2)
  const bild = a.bild ? B(a) : null
  const regel = w('Der Rauminhalt', 'Wie rechnest du den Rauminhalt eines Quaders?', ['Länge mal Breite mal Höhe', 'Länge plus Breite plus Höhe', 'Länge mal Breite'], 'Eine Schicht ist Länge mal Breite. So viele Schichten, wie der Quader hoch ist.', 'Länge mal Breite mal Höhe.', bild)
  const q = (x: number, y: number, t: string) => malKarte(t, `Er ist ${v} lang, ${x} breit und ${y} hoch. Rechne zuerst die beiden Zahlen: ${x} ⋅ ${y}.`, x, y, bild)
  if (a.id.includes('raum-1')) return [regel, malKarte('Die Zahlen zuerst', `Die Kanten sind ${v}, ${n[0]} und ${n[1]}. Rechne die beiden Zahlen: ${n[0]} ⋅ ${n[1]}.`, n[0], n[1], bild), ende(a, `Jetzt noch mal ${v}. Das Mal schreibt man vor dem Buchstaben nicht.`, null, `${n[0]} ⋅ ${n[1]} mal ${v}: ${n[0] * n[1]}${v}`)]
  if (a.id.includes('raum-2')) { const [p, r] = [n[0] * n[1], n[2] * n[3]]; return [q(n[0], n[1], 'Der erste Quader'), q(n[2], n[3], 'Der zweite Quader'), ende(a, `Der erste hat ${p}${v}, der zweite ${r}${v}. Zähle die ${v} zusammen.`, L(`${p}${v} + ${r}${v}`), `${p}${v}+${r}${v} = ${p + r}${v}`)] }
  const k = n[2]
  return [q(n[0], n[1], 'Der ganze Quader'), produkt('Der ausgeschnittene Würfel', `Der Würfel hat die Kante ${k}.`, [k, k, k], null, 'Rauminhalt:'), ende(a, `Der Würfel fehlt. Ziehe ihn von ${n[0] * n[1]}${v} ab.`, null, `Übrig: ${n[0] * n[1]}${v}−${k ** 3}`)]
}
const figurWert: Weg = (a) => {
  const e = einsatz(a.frage)
  const v = Object.keys(e)[0], n = e[v]
  if (a.id.includes('wert-1')) return einsetzWeg(a, / ist (\S+)\. Wie/.exec(a.frage)![1], e)
  const w3 = idZahlen(a).slice(2)
  /* Kennung bei «schwer»: Breite A, Breite B, Quadrat */
  const [p, q, r] = a.id.includes('wert-3') ? [w3[0], w3[2], w3[1]] : w3
  if (a.id.includes('wert-2')) return [produkt('Das Rechteck', `Es ist ${v} lang und ${p} breit, und ${v} ist ${n}.`, [p, n], null), produkt('Das Quadrat', `Es hat die Seite ${q}.`, [q, q], null), ende(a, `Zähle beide Flächen zusammen: ${p * n} und ${q * q}.`, L([`${p * n} + ${q * q} = ?`, `${p * n} + ${q * q} = ${p * n + q * q}`]))]
  const A = p * n + q * q
  return [produkt('Figur A: Rechteck', `Es ist ${v} lang und ${p} breit, und ${v} ist ${n}.`, [p, n], null), z('Figur A: alles', `Dazu kommt das Quadrat mit der Seite ${q}. Wie gross ist Figur A?`, 'Fläche:', A, `Das Quadrat ist ${q} ⋅ ${q}. Zähle es zu ${p * n} dazu.`, `${p * n} + ${q} ⋅ ${q} = ${A}`, L([`${p * n} + ${q} ⋅ ${q} = ?`, `${p * n} + ${q} ⋅ ${q} = ${A}`])), produkt('Figur B', `Es ist ein Rechteck, ${v} lang und ${r} breit, und ${v} ist ${n}.`, [r, n], L(`Figur A: ${A}`)), ende(a, 'Ziehe die kleinere Fläche von der grösseren ab.', L(`Figur A: ${A}`, `Figur B: ${r * n}`))]
}

/* ═══════ Formeln ═══════ */

const formelTerm = (t: string) => /([A-Za-z]) = ([\da-z+−()]+)/.exec(t)!.slice(1)
const formelLesen: Weg = (a) => {
  const m = /(?:Formel|kostet) ([A-Z]) = ([\da-z+−()]+)/.exec(a.frage)!
  const [x, term] = [m[1], m[2]]
  const f = `${x} = ${term}`
  if (a.bild) {
    const [p, q] = buchstaben(term)
    const umfang = x === 'U'
    const gefragt = /bedeutet ([A-Za-z])/.exec(a.frage)![1]
    const bild = B(a, f)
    const rechnen = w('Was wird gerechnet?', `Was macht die Formel mit den Seiten ${p} und ${q}?`, umfang ? ['Sie zählt alle vier Seiten zusammen.', 'Sie nimmt die Seiten mal.'] : ['Sie nimmt die Seiten mal.', 'Sie zählt alle vier Seiten zusammen.'], umfang ? `Zwischen 2${p} und 2${q} steht ein Plus.` : 'Zwischen zwei Buchstaben ohne Zeichen steht ein Mal.', umfang ? `2${p}+2${q}: ${p}, ${p}, ${q} und ${q} zusammen` : `${term} heisst ${p} mal ${q}.`, bild)
    const seite = w('Links vom Gleichzeichen', `Was steht links vom Gleichzeichen in ${f}?`, ['das, was herauskommt', 'eine Seite des Rechtecks'], 'Rechts wird gerechnet. Was ist dann links?', `${x} ist das Ergebnis.`, bild)
    return gefragt === x ? [seite, rechnen, ende(a, umfang ? 'Alle Seiten zusammen: einmal rund um das Rechteck. Wie heisst das?' : 'Eine Seite mal die andere. Was bekommst du so beim Rechteck?', L(f), umfang ? 'Alle vier Seiten zusammen sind der Umfang.' : 'Breite mal Höhe ist die Fläche.')]
      : [seite, rechnen, ende(a, `Suche ${gefragt} im Bild. Geht diese Seite nach oben oder zur Seite?`, L(f), gefragt === p ? `${gefragt} steht an der waagrechten Seite, das ist die Breite.` : `${gefragt} steht an der senkrechten Seite, das ist die Höhe.`)]
  }
  const v = buchstaben(term)[0]
  const g = gruppen(term), k = g.find((y) => y.v === v)!.k, c = g.find((y) => y.v === '')!.k
  const was = /die Zahl der ([A-Za-zäöü]+)/.exec(a.frage)?.[1] ?? 'Male'
  const p0 = z(`Wenn ${v} = 0 ist`, `Noch keine ${was}: ${v} = 0. Wie viel ist ${k} ⋅ 0?`, 'Ergebnis:', 0, 'Mal 0: Überlege, was von keinem einzigen übrig bleibt.', `${k} ⋅ 0 = 0`, L(f))
  if (a.id.endsWith('-null')) return [p0, w('Was bleibt?', `Welcher Teil von ${term} bleibt übrig, wenn ${k}${v} null ist?`, [`die Zahl ohne ${v}`, `die Zahl vor dem ${v}`, 'nichts'], `Nur ${k}${v} verschwindet. Was steht sonst noch da?`, `Die Zahl ohne ${v} bleibt.`, L(f)), ende(a, `Rechne 0 plus die Zahl ohne ${v}.`, L(f))]
  if (a.id.endsWith('-pro')) return [wertKarte(term, { [v]: 1 }, `Der Preis bei ${v} = 1`), wertKarte(term, { [v]: 2 }, `Der Preis bei ${v} = 2`, [`bei ${v} = 1: ${k + c}`]), ende(a, 'Vergleiche die beiden Preise. Wie gross ist der Unterschied?', L(`bei ${v} = 1: ${k + c}`, `bei ${v} = 2: ${2 * k + c}`))]
  return [w('Was wächst?', `Welcher Teil von ${term} wird grösser, wenn ${v} grösser wird?`, [`${k}${v}`, `${c}`, 'beide Teile'], `Nur wo ein ${v} steht, ändert sich etwas.`, `${k}${v} wächst mit jedem Mal.`, L(f)), p0, ende(a, `Bei ${v} = 0 zahlst du trotzdem schon ${c} Franken. Wofür könnte das sein?`, L(f), `Die ${c} zahlt man einmal, egal wie gross ${v} ist.`)]
}
const formelEinsetzen: Weg = (a) => { const [, t] = formelTerm(/ein: (.+)\. Wie/.exec(a.frage)![1]); return einsetzWeg(a, t, einsatz(a.frage.split(' ein: ')[0])) }
const formelAlltag: Weg = (a) => {
  const l = [...a.frage.matchAll(/P = (\S+) Franken/g)].map((m) => m[1])
  const e = einsatz(/bei ([a-z] = \d+)/.exec(a.frage)![1])
  if (l.length === 1) return einsetzWeg(a, l[0], e)
  const v = l.map((t) => wertVon(t, e))
  return [wertKarte(l[0], e, 'Angebot A'), wertKarte(l[1], e, 'Angebot B', [`Angebot A: ${v[0]} Franken`]), ende(a, 'Ziehe den kleineren Preis vom grösseren ab.', L(`Angebot A: ${v[0]} Franken`, `Angebot B: ${v[1]} Franken`))]
}
const formelFehler: Weg = (a) => { const [, t] = formelTerm(/ in ([A-Za-z] = \S+) ein/.exec(a.frage)![1]); return einsetzWeg(a, t, einsatz(a.frage.split(' in ')[0]), a.antworten.length > 1) }

export const TERM_WEGE: Record<string, Weg> = ohneDoppelte({
  'tabelle-ausfuellen': tabelleAusfuellen, 'tabelle-fehler': tabelleFehler, 'rechnung-luecke': rechnungLuecke, 'wachstum-erkennen': wachstumErkennen, 'wachstum-zuwachs': wachstumZuwachs, 'mia-fehler': weiteFigur, 'weit-figur': weiteFigur, 'folgen-vergleichen': folgenVergleichen,
  schachtel, 'satz-term': satzTerm, 'term-lesen': termLesen, 'term-rechnen': termRechnen, 'graph-waehlen': graphWaehlen, 'angabe-passt-nicht': angabePasst, 'graph-weiter': graphWeiter,
  'terme-gleich': termeGleich, 'terme-gegenbeispiel': gegenbeispiel, 'terme-behauptung': behauptung, 'terme-gleiche-stelle': gleicheStelle,
  'zusammen-welche': zusammenWelche, 'zusammen-fassen': fassen, 'zusammen-eingabe': fassen, 'zusammen-fehler': zusammenFehler,
  'strecke-ganze': streckeGanze, 'strecke-fehlt': streckeFehlt, 'strecke-wert': streckeWert, 'strecke-fehler': streckeFehler,
  'klammer-mal': klammerAuf, 'klammer-minus': klammerAuf, 'klammer-zusammen': klammerAuf, 'klammer-fehler': klammerFehler,
  'rechteck-flaeche': rechteckFlaeche, 'rechteck-summe': rechteckSumme, 'rechteck-rechnung': rechteckRechnung, 'rechteck-fehler': rechteckFehler,
  'reihenfolge-zuerst': reihenfolgeZuerst, 'reihenfolge-berechnen': reihenfolgeBerechnen, 'reihenfolge-fehler': reihenfolgeFehler, 'reihenfolge-vergleich': reihenfolgeVergleich,
  'figur-umfang': figurUmfang, 'figur-flaeche': figurFlaeche, 'figur-raum': figurRaum, 'figur-wert': figurWert,
  'formel-lesen': formelLesen, 'formel-einsetzen': formelEinsetzen, 'formel-alltag': formelAlltag, 'formel-fehler': formelFehler,
})
