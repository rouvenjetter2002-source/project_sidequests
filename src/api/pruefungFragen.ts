/*
  Abschlussprüfung: 10 Aufgaben pro Schuljahr, zu jeder Lektion zwei. Entscheid der Lehrperson: keine Teilfragen, zu jeder Aufgabe genau eine Antwort.
  Jede Aufgabe prüft ein Lernziel, es steht als Titel darüber. Die Aufgabenarten sind gemischt: Aussagen ankreuzen, begründen, Term, Zahl.
  Jedes Kind bekommt andere Zahlen.
  NUR FÜR DIE LEHRPERSON: Diese Datei wird nie von einer Kinderseite geladen. Das Kind bekommt nur «PruefungFrage» (ohne Lösung).
*/
import { teilNochNicht, teilStimmt } from './teilPruefen'
import { hoelzchenAnzahl, hoelzchenZuwachs } from './hoelzchen'
import type { AufgabeTeil, Niveau } from './types'
import type { PruefungFrage, PruefungLoesung } from './pruefung'

/* ---------- Zufall ---------- */
interface Wuerfel { zahl: (von: number, bis: number) => number; aus: <T>(liste: readonly T[]) => T }
function wuerfel(samen: number): Wuerfel {
  let a = samen >>> 0
  const zufall = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const zahl = (von: number, bis: number) => von + Math.floor(zufall() * (bis - von + 1))
  return { zahl, aus: (liste) => liste[zahl(0, liste.length - 1)] }
}
const NAMEN = ['Lena', 'Ben', 'Mia', 'Luca', 'Nina', 'Jonas', 'Sara', 'Elif'] as const
/** «3n+4», «n−2», «5n» */
const T = (a: number, b: number) => `${a === 1 ? '' : a}n${b > 0 ? `+${b}` : b < 0 ? `−${-b}` : ''}`

/* ---------- Bauplan ---------- */
/** Der Lösungsweg ist nur für die Korrektur und für die Rückgabe */
type Aufgabe = PruefungLoesung & Pick<PruefungFrage, 'stimmen' | 'hoelzchen' | 'strecke' | 'beispiel'> & { weg: string }
/** Der Titel nennt das Lernziel, das die Aufgabe prüft. Er ist auf allen Niveaus gleich, damit die Übersicht der Klasse stimmt. */
interface FrageBauplan { titel: string; bauen: Record<Niveau, (w: Wuerfel) => Aufgabe> }
interface LektionBauplan { lektion: string; fragen: [FrageBauplan, FrageBauplan] }
type Mehr = Partial<Aufgabe>
type Aussage = string

const zahl = (frage: string, richtig: number, etikett: string, weg: string, mehr: Mehr = {}): Aufgabe => ({ frage, art: 'zahl', richtig: String(richtig), etikett, weg, beispiel: '7', ...mehr })
const term = (frage: string, richtig: string, weg: string, mehr: Mehr = {}): Aufgabe => ({ frage, art: 'term', richtig, etikett: 'Term:', weg, kurz: true, beispiel: '2n+1', ...mehr })
const begruenden = (frage: string, richtig: string, mehr: Mehr = {}): Aufgabe => ({ frage, art: 'text', richtig, weg: '1 Punkt für die richtige Entscheidung, 1 Punkt für die passende Rechnung.', ...mehr })
/** Aussagen ankreuzen: so viele richtige und falsche ziehen, mischen. Jede falsche Aussage ist ein typischer Fehler. */
function ankreuzen(w: Wuerfel, niveau: Niveau, frage: string, wahr: Aussage[], falsch: Aussage[], weg: string, mehr: Mehr = {}): Aufgabe {
  const mischen = <T,>(l: T[]) => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = w.zahl(0, i); [r[i], r[j]] = [r[j], r[i]] } return r }
  const richtige = niveau === 'leicht' ? 2 : w.zahl(2, 3)
  const alle = mischen([...mischen(wahr).slice(0, richtige).map((t) => ({ t, ja: true })), ...mischen(falsch).slice(0, (niveau === 'leicht' ? 4 : 5) - richtige).map((t) => ({ t, ja: false }))])
  return { frage: `${frage}\nWelche Aussagen stimmen?`, art: 'mehrfach', antworten: alle.map((x) => x.t), richtig: alle.flatMap((x, i) => (x.ja ? [i] : [])).join(','), stimmen: richtige, weg, ...mehr }
}
const jeNiveau = (bauen: (w: Wuerfel, niveau: Niveau) => Aufgabe): FrageBauplan['bauen'] => ({ leicht: (w) => bauen(w, 'leicht'), mittel: (w) => bauen(w, 'mittel'), schwer: (w) => bauen(w, 'schwer') })

/* ---------- Lektion 1: Muster und Terme ---------- */
const weiterfuehren: FrageBauplan = {
  titel: 'Figurenfolgen weiterführen',
  bauen: jeNiveau((w, niveau) => {
    const form = w.aus(niveau === 'leicht' ? ['quadrate', 'dreiecke'] as const : ['quadrate', 'dreiecke', 'sechsecke'] as const)
    const f = (n: number) => hoelzchenAnzahl(form, n), z = hoelzchenZuwachs(form)
    const [A, B, C] = niveau === 'leicht' ? [w.zahl(4, 6), w.zahl(7, 8), w.zahl(9, 10)] : niveau === 'mittel' ? [w.zahl(6, 9), w.zahl(10, 13), w.zahl(14, 17)] : [w.zahl(11, 19), w.zahl(20, 34), w.zahl(35, 50)]
    return ankreuzen(w, niveau, 'Die Figuren sind aus Hölzchen. Die Folge geht immer so weiter.',
      [`Bei jeder neuen Figur kommen ${z} Hölzchen dazu.`, `Figur ${A} hat ${f(A)} Hölzchen.`, `Mit ${f(B)} Hölzchen kann man genau Figur ${B} legen.`],
      [`Bei jeder neuen Figur kommen ${z + 1} Hölzchen dazu.`, `Figur ${C} hat ${z * C} Hölzchen.`, 'Figur 2 hat doppelt so viele Hölzchen wie Figur 1.'],
      `Figur 1 hat ${f(1)} Hölzchen, danach kommen immer ${z} dazu. Figur ${A} hat ${f(A)}, Figur ${B} hat ${f(B)} und Figur ${C} hat ${f(C)} Hölzchen.`, { hoelzchen: { form, bis: 3 } })
  }),
}
const folgenTerm: FrageBauplan = {
  titel: 'Figurenfolgen mit einem Term beschreiben',
  bauen: jeNiveau((w, niveau) => {
    const [k, s] = niveau === 'leicht' ? [w.zahl(2, 7), w.zahl(1, 6)] : niveau === 'mittel' ? [w.zahl(3, 9), w.zahl(2, 12)] : [w.zahl(4, 13), w.zahl(3, 19)]
    const f = (n: number) => k * n + s, a = niveau === 'leicht' ? 1 : niveau === 'mittel' ? w.zahl(2, 4) : w.zahl(3, 6), was = w.aus(['Würfel', 'Plättchen'] as const)
    const start = `Startstück: ${f(a)} − ${a} ⋅ ${k} = ${s}. Term: ${T(k, s)}.`, bitte = `\nSchreibe einen Term für die Anzahl ${was} von Figur n.`
    if (niveau === 'schwer') {
      const d = w.zahl(4, 7)
      return term(`Eine Folge besteht aus ${was === 'Würfel' ? 'Würfeln' : was}. Bei jeder neuen Figur kommen gleich viele dazu.\nFigur ${a} hat ${f(a)} ${was}. Figur ${a + d} hat ${f(a + d)} ${was}.${bitte}`, T(k, s), `In ${d} Schritten kommen ${d * k} dazu, also ${k} pro Figur. ${start}`)
    }
    return term(`Die Figuren ${a} bis ${a + 3} einer Folge haben ${f(a)}, ${f(a + 1)}, ${f(a + 2)} und ${f(a + 3)} ${was}. Die Folge geht immer so weiter.${bitte}`, T(k, s), `Es kommen immer ${k} dazu. ${start}`)
  }),
}

/* ---------- Lektion 2: Quadratische Muster ---------- */
const mal = (f: number) => (f === 2 ? 'doppelt' : `${f}-mal`)
const quadratisch: FrageBauplan = {
  titel: 'Quadratisch wachsende Figurenfolgen',
  bauen: jeNiveau((w, niveau) => {
    const f = niveau === 'schwer' ? w.zahl(2, 5) : w.zahl(2, 3), m = niveau === 'leicht' ? w.zahl(2, f === 2 ? 5 : 4) : niveau === 'mittel' ? w.zahl(3, f === 2 ? 10 : 6) : w.zahl(4, f < 4 ? 12 : 8)
    const stimmt = w.zahl(1, 3) === 1, gesagt = stimmt ? f * f : f, wer = w.aus(NAMEN), n = f * m
    return begruenden(`Figur 1 ist ein Plättchen. Figur 2 ist ein Quadrat aus 2 mal 2 Plättchen, Figur 3 aus 3 mal 3 Plättchen und so weiter.\n${wer} sagt: «Figur ${n} hat ${mal(gesagt)} so viele Plättchen wie Figur ${m}.»\nStimmt das? Begründe mit einer Rechnung.`,
      `${stimmt ? 'Ja' : 'Nein'}. Figur ${m} hat ${m} ⋅ ${m} = ${m * m} Plättchen. Figur ${n} hat ${n} ⋅ ${n} = ${n * n} Plättchen. Das sind ${f * f}-mal so viele.`, { quadrate: { bis: 3 } })
  }),
}
const quadratzahlen: FrageBauplan = {
  titel: 'Mit Quadratzahlen rechnen',
  bauen: {
    leicht: (w) => {
      const m = w.zahl(4, 9), d = w.zahl(1, 3)
      return zahl(`Die Figuren sind Quadrate aus Plättchen.\nDu hast Figur ${m} gelegt. Jetzt machst du daraus Figur ${m + d}.\nWie viele Plättchen musst du noch dazulegen?`, (m + d) ** 2 - m * m, 'Plättchen:',
        `Figur ${m + d} hat ${(m + d) ** 2} Plättchen, Figur ${m} hat ${m * m}. ${(m + d) ** 2} − ${m * m} = ${(m + d) ** 2 - m * m}.`, { quadrate: { bis: 3 } })
    },
    mittel: (w) => {
      const z = w.zahl(1, 4), n = w.zahl(7, 14)
      return zahl(`Jede Figur besteht aus einem türkisen Quadrat und ${z === 1 ? 'einer gelben Reihe' : `${z} gelben Reihen`} darunter. Die Folge geht immer so weiter.\nWie viele Plättchen hat Figur ${n} im Ganzen?`, n * n + z * n, 'Plättchen:',
        `Quadrat: ${n} ⋅ ${n} = ${n * n}. Gelbe Reihen: ${z} ⋅ ${n} = ${z * n}. Zusammen ${n * n + z * n}.`, { quadrate: { bis: 3, zusatz: z } })
    },
    schwer: (w) => {
      const z = w.zahl(1, 5), n = w.zahl(7, 16)
      return zahl(`Jede Figur besteht aus einem türkisen Quadrat und ${z === 1 ? 'einer gelben Reihe' : `${z} gelben Reihen`} darunter. Die Folge geht immer so weiter.\nWelche Figur hat im Ganzen genau ${n * n + z * n} Plättchen?`, n, 'Figur:',
        `Ausprobieren mit Quadrat und gelben Reihen: ${n} ⋅ ${n} + ${z} ⋅ ${n} = ${n * n + z * n}. Es ist Figur ${n}.`, { quadrate: { bis: 3, zusatz: z } })
    },
  },
}

/* ---------- Lektion 3: Terme im Alltag ---------- */
/** Ein Ort mit Grundpreis («einmal») und einem Preis pro Stück */
const ORTE = [
  { grund: (g: number, p: number) => `Auf der Rodelbahn kostet der Schlitten einmal ${g} Franken. Jede Fahrt kostet ${p} Franken.`, viele: 'Fahrten', eine: 'Fahrt' },
  { grund: (g: number, p: number) => `Beim Bowling kosten die Schuhe einmal ${g} Franken. Jede Runde kostet ${p} Franken.`, viele: 'Runden', eine: 'Runde' },
  { grund: (g: number, p: number) => `Beim Minigolf kosten die Schläger einmal ${g} Franken. Jede Runde kostet ${p} Franken.`, viele: 'Runden', eine: 'Runde' },
] as const
const WAREN = ['Pullover', 'Tassen', 'Taschen', 'Mützen'] as const
const preisTerme: FrageBauplan = {
  titel: 'Preise mit Termen beschreiben',
  bauen: jeNiveau((w, niveau) => {
    const o = w.aus(ORTE), p = niveau === 'leicht' ? w.zahl(2, 5) : w.zahl(3, 9), d = w.zahl(1, 5), g = p + d, [a, b, c] = niveau === 'leicht' ? [w.zahl(2, 4), w.zahl(5, 7), w.zahl(8, 10)] : [w.zahl(3, 6), w.zahl(7, 11), w.zahl(12, 15)], f = (n: number) => p * n + g
    return ankreuzen(w, niveau, o.grund(g, p),
      [`Für n ${o.viele} bezahlt man ${T(p, g)} Franken.`, `Für ${a} ${o.viele} bezahlt man im Ganzen ${f(a)} Franken.`, `Mit ${f(b)} Franken kann man genau ${b} ${o.viele} machen.`],
      [`Für n ${o.viele} bezahlt man ${T(g, p)} Franken.`, `Für ${c} ${o.viele} bezahlt man im Ganzen ${p * c} Franken.`, `Für ${2 * a} ${o.viele} bezahlt man doppelt so viel wie für ${a} ${o.viele}.`],
      `Der Term ist ${T(p, g)}, denn ${g} Franken bezahlt man nur einmal. ${[...new Set([a, 2 * a, b, c])].sort((x, y) => x - y).map((x) => `${x} ${o.viele}: ${f(x)} Franken.`).join(' ')}`)
  }),
}
const preisRechnen: FrageBauplan = {
  titel: 'Preise berechnen und vergleichen',
  bauen: {
    leicht: (w) => {
      const o = w.aus(ORTE), g = w.zahl(3, 9), p = w.zahl(3, 6), n = w.zahl(4, 9), wer = w.aus(NAMEN)
      return zahl(`${o.grund(g, p)}\n${wer} bezahlt im Ganzen ${p * n + g} Franken. Wie viele ${o.viele} macht ${wer}?`, n, `${o.viele}:`,
        `Zuerst die ${g} Franken wegnehmen: ${p * n + g} − ${g} = ${p * n}. Dann ${p * n} : ${p} = ${n}.`)
    },
    mittel: (w) => {
      const pa = w.zahl(3, 6), d = w.zahl(2, 4), gb = w.zahl(4, 12), wo = w.zahl(6, 12), ga = gb + d * wo, n = wo + w.aus([-3, -2, 2, 3]), was = w.aus(WAREN)
      const [A, B] = w.aus([[[pa, ga], [pa + d, gb]], [[pa + d, gb], [pa, ga]]]), a = A[0] * n + A[1], b = B[0] * n + B[1]
      return begruenden(`Zwei Firmen bedrucken ${was}. So viel kosten n ${was}:\nFirma A: ${T(A[0], A[1])} Franken\nFirma B: ${T(B[0], B[1])} Franken\nEine Klasse braucht ${n} ${was}. Welche Firma ist günstiger? Begründe mit einer Rechnung.`,
        `Firma A: ${A[0]} ⋅ ${n} + ${A[1]} = ${a} Franken. Firma B: ${B[0]} ⋅ ${n} + ${B[1]} = ${b} Franken. Firma ${a < b ? 'A' : 'B'} ist günstiger.`)
    },
    schwer: (w) => {
      const r = w.zahl(4, 9), d = w.zahl(3, 7), k = w.zahl(6, 15), g = d * k + w.zahl(1, d - 1), n = k + 1
      return begruenden(`Im Schwimmbad kostet ein Einzeleintritt ${r + d} Franken.\nMit dem Abo bezahlt man einmal ${g} Franken und dann ${r} Franken pro Besuch.\nAb wie vielen Besuchen ist das Abo günstiger? Begründe mit einer Rechnung.`,
        `Ab ${n} Besuchen. Ohne Abo: ${n} ⋅ ${r + d} = ${n * (r + d)} Franken. Mit Abo: ${g} + ${n} ⋅ ${r} = ${g + n * r} Franken. Bei ${k} Besuchen sind es ${k * (r + d)} und ${g + k * r} Franken, da ist das Abo noch teurer.`)
    },
  },
}

/* ---------- Lektion 4: Terme umformen ---------- */
const strecken: FrageBauplan = {
  titel: 'Summen mit Variablen auf Strecken darstellen',
  bauen: jeNiveau((w, niveau) => {
    const [x, y] = w.aus([[3, 2], [2, 3], [4, 2], [2, 4], ...(niveau === 'leicht' ? [[3, 1], [1, 3]] : [[4, 3], [3, 4]])]), c = niveau === 'leicht' ? 0 : niveau === 'mittel' ? 1 : w.zahl(1, 2)
    const summe = (za: number, zb: number, zc: number) => [[za, 'a'], [zb, 'b'], [zc, 'c']].filter(([z]) => z).map(([z, b]) => `${z === 1 ? '' : z}${b}`).join('+')
    const stuecke: string[] = [...Array<string>(x).fill('a'), ...Array<string>(y).fill('b'), ...Array<string>(c).fill('c')]
    /* mischen, aber nicht schon sortiert zeigen */
    for (let i = stuecke.length - 1; i > 0; i--) { const j = w.zahl(0, i); [stuecke[i], stuecke[j]] = [stuecke[j], stuecke[i]] }
    const [A, B, C] = [w.zahl(4, 6), w.zahl(2, 3), 1], wert = x * A + y * B + c * C, einsetzen = c ? `a = ${A}, b = ${B} und c = ${C}` : `a = ${A} und b = ${B}`
    const lang = [...Array<string>(c).fill('c'), ...Array<string>(y).fill('b'), ...Array<string>(x).fill('a')].join('+')
    return ankreuzen(w, niveau, `Die Strecke besteht aus Teilstücken ${c ? 'a, b und c' : 'a und b'}.`,
      [`Die Strecke hat den Term ${summe(x, y, c)}.`, `Die Strecke ist gleich lang wie ${lang}.`, ...(niveau === 'leicht' ? [`Für ${einsetzen} ist die Strecke ${wert} lang.`] : [`Wird jedes Teilstück doppelt so lang, hat die Strecke den Term ${summe(2 * x, 2 * y, 2 * c)}.`])],
      [`Die Strecke hat den Term ${x + y + c}${c ? 'abc' : 'ab'}.`, `Die Strecke hat den Term ${summe(y, x, c)}.`, niveau === 'leicht' ? `Die Strecke ist gleich lang wie ${summe(1, 1, 0)}.` : `Für ${einsetzen} ist die Strecke ${wert - A} lang.`],
      `Gleiche Teilstücke zählt man zusammen: ${summe(x, y, c)}. Für ${einsetzen} ist die Strecke ${wert} lang.`, { strecke: stuecke })
  }),
}
const zusammenfassen: FrageBauplan = {
  titel: 'Terme umformen',
  bauen: {
    leicht: (w) => {
      const a = w.zahl(3, 9), c = w.zahl(2, 6), b = w.zahl(5, 12), d = w.zahl(1, b - 2)
      return term(`Schreibe den Term so kurz wie möglich:\n${T(a, b)}+${c}n−${d}`, T(a + c, b - d), `n zusammenzählen: ${a}n+${c}n = ${a + c}n. Zahlen: ${b} − ${d} = ${b - d}. Ergebnis: ${T(a + c, b - d)}.`)
    },
    mittel: (w) => {
      const k = w.zahl(2, 6), b = w.zahl(2, 7), c = w.zahl(2, 6), d = w.zahl(1, 9)
      return term(`Schreibe den Term ohne Klammer und so kurz wie möglich:\n${k}(${T(1, b)})+${T(c, d)}`, T(k + c, k * b + d), `Klammer auflösen: ${T(k, k * b)}. Zusammenfassen: ${T(k, k * b)}+${T(c, d)} = ${T(k + c, k * b + d)}.`)
    },
    schwer: (w) => {
      const k = w.zahl(3, 6), a = w.zahl(2, 4), b = w.zahl(3, 7), c = w.zahl(2, k * a - 2), d = w.zahl(2, k * b - 2)
      return term(`Schreibe den Term ohne Klammer und so kurz wie möglich:\n${k}(${T(a, b)})−${c}n−${d}`, T(k * a - c, k * b - d), `Klammer auflösen: ${T(k * a, k * b)}. Zusammenfassen: ${T(k * a, k * b)}−${c}n−${d} = ${T(k * a - c, k * b - d)}.`)
    },
  },
}

/* ---------- Lektion 5: Rechtecke und Zahlentricks ---------- */
const flaechen: FrageBauplan = {
  titel: 'Flächen mit Termen beschreiben',
  bauen: jeNiveau((w, niveau) => {
    const B = w.zahl(niveau === 'leicht' ? 2 : 3, 6), k = w.zahl(2, 6), n = niveau === 'leicht' ? w.zahl(4, 6) : w.zahl(5, 9), q = 'Quadratmeter'
    if (B === k) return flaechen.bauen[niveau](w)
    return ankreuzen(w, niveau, `Ein Beet ist ${B} m breit und ${T(1, k)} m lang.`,
      [`Das Beet ist ${B}(${T(1, k)}) ${q} gross.`, `Das Beet ist ${T(B, B * k)} ${q} gross.`, niveau === 'schwer' ? `Der Zaun rundherum ist ${T(2, 2 * k + 2 * B)} m lang.` : `Für n = ${n} ist das Beet ${B * (n + k)} ${q} gross.`],
      [`Das Beet ist ${T(B, k)} ${q} gross.`, niveau === 'schwer' ? `Der Zaun rundherum ist ${T(1, k + B)} m lang.` : `Das Beet ist ${T(1, B * k)} ${q} gross.`, niveau === 'schwer' ? `Für n = ${n} ist das Beet ${B * n + k} ${q} gross.` : `Das Beet ist ${B * k}n ${q} gross.`],
      `Breite mal Länge: ${B}(${T(1, k)}) = ${T(B, B * k)}. Für n = ${n} sind das ${B * (n + k)} ${q}.${niveau === 'schwer' ? ` Zaun: zweimal ${T(1, k)} und zweimal ${B}, also ${T(2, 2 * k + 2 * B)}.` : ''}`, { beet: { breit: B, lang: 1, kurz: k } })
  }),
}
const maschinen: FrageBauplan = {
  titel: 'Zahlenmaschinen verstehen',
  bauen: jeNiveau((w, niveau) => {
    const k = niveau === 'leicht' ? w.zahl(2, 5) : w.zahl(3, niveau === 'mittel' ? 7 : 9), s = w.zahl(1, 9), n = niveau === 'schwer' ? w.zahl(9, 20) : w.zahl(6, 12), f = (x: number) => k * x + s
    const rueck = `Rückwärts: ${f(n)} − ${s} = ${k * n}, ${k * n} : ${k} = ${n}.`
    if (niveau === 'leicht') return zahl(`Eine Maschine rechnet jede Zahl zuerst mal ${k}. Dann zählt sie ${s} dazu.\nAus welcher Zahl wird ${f(n)}?`, n, 'Zahl:', rueck)
    const a = w.zahl(1, 3), d = niveau === 'mittel' ? 1 : w.zahl(2, 4)
    return zahl(`Eine Maschine rechnet jede Zahl zuerst mal eine feste Zahl. Dann zählt sie immer gleich viel dazu.\nAus ${a} wird ${f(a)}. Aus ${a + d} wird ${f(a + d)}.\nAus welcher Zahl wird ${f(n)}?`, n, 'Zahl:',
      `${d === 1 ? `Ist die Zahl um 1 grösser, kommt ${k} mehr heraus` : `Ist die Zahl um ${d} grösser, kommt ${d * k} mehr heraus, also ${k} pro Schritt`}. Die Maschine rechnet mal ${k} und plus ${s}. ${rueck}`)
  }),
}

export const PRUEFUNGEN: { id: string; name: string; klasse: string; lektionen: LektionBauplan[] }[] = [
  {
    id: 'm6-1', name: 'Terme und Variablen', klasse: '1. Sek',
    lektionen: [
      { lektion: 'm6-1-figurenfolgen-terme', fragen: [weiterfuehren, folgenTerm] },
      { lektion: 'm6-2-wachsende-muster', fragen: [quadratisch, quadratzahlen] },
      { lektion: 'm6-5-terme-alltag', fragen: [preisTerme, preisRechnen] },
      { lektion: 'm6-3-summen-klammern', fragen: [strecken, zusammenfassen] },
      { lektion: 'm6-6-rechtecke-zahlentricks', fragen: [flaechen, maschinen] },
    ],
  },
]
export const pruefungVorlage = (id: string) => PRUEFUNGEN.find((p) => p.id === id)

/** Eine fertige Aufgabe für die Lehrperson: was das Kind sieht, dazu die Lösung */
export interface PruefungFrageMitLoesung { frage: PruefungFrage; loesung: PruefungLoesung }

/** Jede Aufgabe zählt gleich viel */
export const PUNKTE = 2

/** Alles, was das Kind sehen darf. Neue Felder kommen nur dazu, wenn sie hier ausdrücklich stehen. */
function fuerKind(titel: string, t: Aufgabe): PruefungFrage {
  const k: PruefungFrage = { titel, frage: t.frage, art: t.art, punkte: PUNKTE }
  if (t.antworten) k.antworten = t.antworten
  if (t.etikett) k.etikett = t.etikett
  if (t.bruch) k.feld = /\/\(?\d*[a-z]/.test(t.richtig) ? 'bruch-buchstabe' : 'bruch'
  else if (t.formel) k.feld = 'formel'
  if (t.quadrate) k.quadrate = t.quadrate
  if (t.beet) k.beet = t.beet
  if (t.stimmen) k.stimmen = t.stimmen
  if (t.hoelzchen) k.hoelzchen = t.hoelzchen
  if (t.strecke) k.strecke = t.strecke
  if (t.beispiel) k.beispiel = t.beispiel
  if (t.graph) k.graph = t.graph
  if (t.folge) k.folge = t.folge
  if (t.tabelle) k.tabelle = t.tabelle
  return k
}

const VERSUCHE = 60
/** Woran man merkt, dass zwei Kinder dieselbe Aufgabe haben. Die Reihenfolge der Aussagen zählt nicht. */
const inhalt = (a: Aufgabe) => [a.frage, ...[...(a.antworten ?? [])].sort()].join('|')
/**
 * Die 10 Aufgaben für jedes Kind, in der Reihenfolge der Liste. «lauf» ist eine Zufallszahl: Ein neuer Lauf gibt neue Zahlen (Nachprüfung).
 * Jede Aufgabe wird neu gewürfelt, solange ein anderes Kind sie schon hat. Gibt es nicht genug verschiedene, bekommt sie,
 * wer in der Liste möglichst weit weg ist.
 */
export function pruefungenBauen(id: string, niveaus: Niveau[], lauf: number): PruefungFrageMitLoesung[][] {
  const vorlage = pruefungVorlage(id)
  if (!vorlage) throw new Error('Diese Prüfung gibt es nicht.')
  /** Aufgabe als Text → Platz des Kindes, das sie zuletzt bekommen hat */
  const zuletzt = new Map<string, number>()
  return niveaus.map((niveau, platz) =>
    vorlage.lektionen.flatMap((l) => l.fragen).map((f, nr) => {
      const w = wuerfel(lauf + platz * 1009 + nr * 7919)
      let gewaehlt: Aufgabe | null = null
      let bester = Infinity
      for (let v = 0; v < VERSUCHE && bester >= 0; v++) {
        const a = f.bauen[niveau](w)
        const wer = zuletzt.get(inhalt(a)) ?? -1
        if (wer < bester) { gewaehlt = a; bester = wer }
      }
      zuletzt.set(inhalt(gewaehlt!), platz)
      return { frage: fuerKind(f.titel, gewaehlt!), loesung: gewaehlt! }
    }),
  )
}

/** Vorschlag der Korrektur: volle Punkte, halbe Punkte oder keine. «null»: Das muss die Lehrperson selbst lesen. */
export function vorschlag(t: PruefungLoesung, punkte: number, antwort: string): { punkte: number | null; grund: string } {
  if (antwort.trim() === '') return { punkte: 0, grund: 'Keine Antwort' }
  if (t.art === 'text') return { punkte: null, grund: 'Bitte selbst bewerten' }
  if (t.art === 'mehrfach') {
    const soll = t.richtig.split(','), ist = antwort.split(','), treffer = ist.filter((x) => soll.includes(x)).length
    if (treffer === soll.length && ist.length === soll.length) return { punkte, grund: 'Richtig' }
    return treffer === soll.length - 1 && ist.length <= soll.length ? { punkte: punkte / 2, grund: 'Eine Aussage fehlt' } : { punkte: 0, grund: 'Falsch' }
  }
  const teil = t as AufgabeTeil
  const nochNicht = teilNochNicht(teil, antwort)
  if (nochNicht && !t.anders) return { punkte: punkte / 2, grund: 'Gleich viel, aber nicht fertig geschrieben' }
  return !nochNicht && teilStimmt(teil, antwort) ? { punkte, grund: 'Richtig' } : { punkte: 0, grund: 'Falsch' }
}
