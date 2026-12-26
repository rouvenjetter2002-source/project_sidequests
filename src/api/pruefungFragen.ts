/*
  Abschlussprüfung: 10 Aufgaben pro Schuljahr, zu jeder Lektion zwei. Entscheid der Lehrperson: keine Teilfragen, zu jeder Aufgabe genau eine Antwort.
  Es sind Transferaufgaben: Bis zur Antwort braucht es mehrere Schritte. Jedes Kind bekommt andere Zahlen.
  NUR FÜR DIE LEHRPERSON: Diese Datei wird nie von einer Kinderseite geladen. Das Kind bekommt nur «PruefungFrage» (ohne Lösung).
*/
import { teilNochNicht, teilStimmt } from './teilPruefen'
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
type Aufgabe = Omit<AufgabeTeil, 'hinweise' | 'tipp' | 'fehler'> & { weg: string }
interface FrageBauplan { titel: string; bauen: Record<Niveau, (w: Wuerfel) => Aufgabe> }
interface LektionBauplan { lektion: string; fragen: [FrageBauplan, FrageBauplan] }

const zahl = (frage: string, richtig: number, etikett: string, weg: string, mehr: Partial<Aufgabe> = {}): Aufgabe => ({ frage, art: 'zahl', richtig: String(richtig), etikett, weg, ...mehr })
const term = (frage: string, richtig: string, etikett: string, weg: string, mehr: Partial<Aufgabe> = {}): Aufgabe => ({ frage, art: 'term', richtig, etikett, weg, kurz: true, ...mehr })
const KURZ = 'Schreibe einen möglichst kurzen Term.'
const GLEICH_VIELE = 'Eine Reihe von Figuren besteht aus Plättchen. Bei jeder neuen Figur kommen gleich viele dazu.'

/* ---------- Lektion 1: Muster und Terme ---------- */
const reihe: FrageBauplan = {
  titel: 'Eine Reihe aus Plättchen',
  bauen: {
    leicht: (w) => {
      const k = w.zahl(3, 7), s = w.zahl(1, 6), N = w.zahl(6, 10), f = (n: number) => k * n + s
      return zahl(`${GLEICH_VIELE} Figur 1 hat ${f(1)} Plättchen, Figur 3 hat ${f(3)} Plättchen. Wie viele Plättchen hat Figur ${N}?`, f(N), 'Plättchen:',
        `Von Figur 1 bis Figur 3 kommen ${2 * k} dazu, also ${k} pro Figur. Figur ${N}: ${f(3)} + ${N - 3} ⋅ ${k} = ${f(N)}.`)
    },
    mittel: (w) => {
      const k = w.zahl(4, 9), s = w.zahl(2, 9), N = w.zahl(12, 25), rest = w.zahl(1, k - 1), f = (n: number) => k * n + s, wer = w.aus(NAMEN)
      return zahl(`${GLEICH_VIELE} Figur 1 hat ${f(1)} Plättchen, Figur 2 hat ${f(2)} Plättchen. ${wer} hat ${f(N) + rest} Plättchen und legt damit eine einzige Figur, so gross wie möglich. Welche Figur ist das?`, N, 'Figur:',
        `Der Term ist ${T(k, s)}. Figur ${N} braucht ${f(N)} Plättchen, Figur ${N + 1} schon ${f(N + 1)}.`)
    },
    schwer: (w) => {
      const n = w.zahl(9, 24), a = w.zahl(4, 8), d = w.zahl(2, 4), t = w.zahl(2, 9), k = a + d, s = t + d * n
      return zahl(`Zwei Reihen von Figuren bestehen aus Plättchen. Reihe A hat den Term ${T(a, s)}. Bei Reihe B hat Figur 1 genau ${k + t} Plättchen und Figur 2 genau ${2 * k + t} Plättchen. Auch dort kommen immer gleich viele dazu. Welche Figur hat in beiden Reihen gleich viele Plättchen?`, n, 'Figur:',
        `Reihe B hat den Term ${T(k, t)}. Pro Figur holt sie ${d} auf, am Anfang fehlen ${s - t}. ${s - t} : ${d} = ${n}.`)
    },
  },
}
const reihenTerm: FrageBauplan = {
  titel: 'Der Term einer Reihe',
  bauen: {
    leicht: (w) => {
      const k = w.zahl(3, 8), s = w.zahl(1, 9), wer = w.aus(NAMEN)
      return zahl(`Eine Reihe von Figuren aus Plättchen hat den Term ${T(k, s)}. ${wer} legt Figur 1, Figur 2 und Figur 3 nebeneinander. Wie viele Plättchen braucht es für alle drei Figuren zusammen?`, 6 * k + 3 * s, 'Plättchen:',
        `Einsetzen: ${k + s}, ${2 * k + s} und ${3 * k + s}. Zusammen ${6 * k + 3 * s}.`)
    },
    mittel: (w) => {
      const k = w.zahl(3, 9), s = w.zahl(2, 12), f = (n: number) => k * n + s
      return term(`${GLEICH_VIELE} Figur 2 hat ${f(2)} Plättchen, Figur 5 hat ${f(5)} Plättchen. Schreibe den Term für Figur n.`, T(k, s), 'Term:',
        `In 3 Schritten kommen ${3 * k} dazu, also ${k} pro Figur. Startstück: ${f(2)} − 2 ⋅ ${k} = ${s}. Term: ${T(k, s)}.`)
    },
    schwer: (w) => {
      const k = w.zahl(4, 13), s = w.zahl(3, 19), a = w.zahl(4, 7), sprung = w.zahl(5, 9), f = (n: number) => k * n + s
      return term(`${GLEICH_VIELE} Figur ${a} hat ${f(a)} Plättchen, Figur ${a + sprung} hat ${f(a + sprung)} Plättchen. Du legst Figur n und die Figur direkt danach nebeneinander. Wie viele Plättchen braucht es für beide zusammen? ${KURZ}`, T(2 * k, k + 2 * s), 'Term:',
        `In ${sprung} Schritten kommen ${sprung * k} dazu, also ${k} pro Figur. Startstück: ${f(a)} − ${a} ⋅ ${k} = ${s}. Figur n: ${T(k, s)}. Die Figur danach: ${T(k, s + k)}. Zusammen ${T(2 * k, k + 2 * s)}.`)
    },
  },
}

/* ---------- Lektion 2: Quadratische Muster ---------- */
const QUADRATE = 'Die Figuren sind Quadrate aus Plättchen.'
const quadrate: FrageBauplan = {
  titel: 'Quadrate aus Plättchen',
  bauen: {
    leicht: (w) => {
      const m = w.zahl(4, 9), d = w.zahl(2, 3)
      return zahl(`${QUADRATE} Du hast Figur ${m} gelegt. Jetzt willst du daraus Figur ${m + d} machen. Wie viele Plättchen musst du noch dazulegen?`, (m + d) ** 2 - m * m, 'Plättchen:',
        `Figur ${m + d} hat ${(m + d) ** 2}, Figur ${m} hat ${m * m} Plättchen. ${(m + d) ** 2} − ${m * m} = ${(m + d) ** 2 - m * m}.`, { quadrate: { bis: 3 } })
    },
    mittel: (w) => {
      const m = w.zahl(6, 13), d = w.zahl(2, 4)
      return zahl(`${QUADRATE} Du hast eine Figur mit ${m * m} Plättchen gelegt. Jetzt willst du daraus die Figur machen, die ${d} Figuren weiter kommt. Wie viele Plättchen musst du noch dazulegen?`, (m + d) ** 2 - m * m, 'Plättchen:',
        `${m * m} = ${m} ⋅ ${m}, das ist Figur ${m}. Figur ${m + d} hat ${(m + d) ** 2} Plättchen. ${(m + d) ** 2} − ${m * m} = ${(m + d) ** 2 - m * m}.`, { quadrate: { bis: 3 } })
    },
    schwer: (w) => {
      const m = w.zahl(8, 20), d = w.zahl(0, 2)
      const wohin = ['Wie viele Plättchen hat die zweite Figur?', 'Wie viele Plättchen hat die Figur, die danach kommt?', 'Wie viele Plättchen hat die erste Figur?'][d], ziel = [m, m + 1, m - 1][d]
      return zahl(`${QUADRATE} Zwei Figuren kommen direkt nacheinander. Die zweite Figur hat genau ${2 * m - 1} Plättchen mehr als die erste. ${wohin}`, ziel * ziel, 'Plättchen:',
        `Der neue Rand hat ${2 * m - 1} Plättchen: (${2 * m - 1} + 1) : 2 = ${m}. Es geht also von Figur ${m - 1} zu Figur ${m}. Gesucht ist Figur ${ziel}: ${ziel} ⋅ ${ziel} = ${ziel * ziel}.`, { quadrate: { bis: 3 } })
    },
  },
}
const zusatzText = (z: number) => `Unter jedem Quadrat liegen ${z} Zusatzreihen. Eine Zusatzreihe ist so lang wie das Quadrat.`
const wachstum: FrageBauplan = {
  titel: 'Wachsende Muster',
  bauen: {
    leicht: (w) => {
      const k = w.zahl(3, 7), N = w.zahl(k + 2, 12)
      return zahl(`Zwei Reihen von Figuren bestehen aus Plättchen. Die Figuren der Reihe A haben ${k}, ${2 * k}, ${3 * k}, … Plättchen. Die Figuren der Reihe B haben 1, 4, 9, … Plättchen. Beide Reihen gehen immer so weiter. Bei Figur ${N} hat Reihe B mehr Plättchen als Reihe A. Wie viele Plättchen mehr sind es?`, N * N - k * N, 'Plättchen:',
        `Reihe B: ${N} ⋅ ${N} = ${N * N}. Reihe A: ${N} ⋅ ${k} = ${N * k}. ${N * N} − ${N * k} = ${N * N - N * k}.`)
    },
    mittel: (w) => {
      const z = w.zahl(2, 5), n = w.zahl(6, 13)
      return zahl(`Die Figuren sind aus Plättchen. ${zusatzText(z)} Welche Figur hat zusammen genau ${n * n + z * n} Plättchen?`, n, 'Figur:',
        `Der Term ist n²+${z}n. Ausprobieren: ${n} ⋅ ${n} + ${z} ⋅ ${n} = ${n * n + z * n}.`, { quadrate: { bis: 3, zusatz: z } })
    },
    schwer: (w) => {
      const z = w.zahl(2, 5), n = w.zahl(7, 16), k = z + n
      return zahl(`Zwei Reihen von Figuren bestehen aus Plättchen. Die Bilder zeigen Reihe A. ${zusatzText(z)} Reihe B hat den Term ${k}n. Welche Figur hat in beiden Reihen gleich viele Plättchen?`, n, 'Figur:',
        `Reihe A hat den Term n²+${z}n. Für n = ${n}: ${n * n} + ${z * n} = ${n * n + z * n}, und ${k} ⋅ ${n} = ${k * n}.`, { quadrate: { bis: 3, zusatz: z } })
    },
  },
}

/* ---------- Lektion 3: Terme im Alltag ---------- */
/** Ein Ort mit Grundpreis («einmal») und einem Preis pro Stück */
const ORTE = [
  { grund: (g: number, p: number) => `Auf der Rodelbahn kostet der Schlitten einmal ${g} Franken und jede Fahrt ${p} Franken.`, ort: 'Auf der Rodelbahn', einmal: 'den Schlitten', viele: 'Fahrten', eine: 'Fahrt' },
  { grund: (g: number, p: number) => `Beim Bowling kosten die Schuhe einmal ${g} Franken und jede Runde ${p} Franken.`, ort: 'Beim Bowling', einmal: 'die Schuhe', viele: 'Runden', eine: 'Runde' },
  { grund: (g: number, p: number) => `Beim Minigolf kosten die Schläger einmal ${g} Franken und jede Runde ${p} Franken.`, ort: 'Beim Minigolf', einmal: 'die Schläger', viele: 'Runden', eine: 'Runde' },
] as const
const preise: FrageBauplan = {
  titel: 'Geld ausgeben',
  bauen: {
    leicht: (w) => {
      const o = w.aus(ORTE), g = w.zahl(4, 9), p = w.zahl(3, 6), n = w.zahl(3, 7), kosten = g + p * n, hat = Math.ceil((kosten + w.zahl(2, 9)) / 5) * 5, wer = w.aus(NAMEN)
      return zahl(`${o.grund(g, p)} ${wer} hat ${hat} Franken dabei und macht ${n} ${o.viele}. Wie viele Franken bleiben übrig?`, hat - kosten, 'Franken:',
        `${n} ⋅ ${p} + ${g} = ${kosten}. ${hat} − ${kosten} = ${hat - kosten}.`)
    },
    mittel: (w) => {
      const o = w.aus(ORTE), g = w.zahl(4, 14), p = w.zahl(3, 9), a = w.zahl(2, 4), d = w.zahl(2, 4), n = w.zahl(9, 14), f = (x: number) => g + p * x
      return zahl(`${o.ort} bezahlt man einmal für ${o.einmal} und dann für jede ${o.eine} gleich viel. Mit ${a} ${o.viele} bezahlt man im Ganzen ${f(a)} Franken, mit ${a + d} ${o.viele} im Ganzen ${f(a + d)} Franken. Wie viele Franken bezahlt man im Ganzen für ${n} ${o.viele}?`, f(n), 'Franken:',
        `${d} ${o.viele} mehr kosten ${d * p} Franken, also ${p} Franken pro ${o.eine}. Einmal bezahlt man ${f(a)} − ${a} ⋅ ${p} = ${g}. Term: ${T(p, g)}, für n = ${n}: ${f(n)}.`)
    },
    schwer: (w) => {
      const o = w.aus(ORTE), g = w.zahl(8, 22), p = w.zahl(4, 12), a = w.zahl(3, 5), d = w.zahl(3, 5), n = w.zahl(11, 19), f = (x: number) => g + p * x, hat = f(n) + w.zahl(1, p - 1), wer = w.aus(NAMEN)
      return zahl(`${o.ort} bezahlt man einmal für ${o.einmal} und dann für jede ${o.eine} gleich viel. Mit ${a} ${o.viele} bezahlt man im Ganzen ${f(a)} Franken, mit ${a + d} ${o.viele} im Ganzen ${f(a + d)} Franken. ${wer} hat ${hat} Franken. Für wie viele ${o.viele} reicht das Geld höchstens?`, n, `${o.viele}:`,
        `${d} ${o.viele} mehr kosten ${d * p} Franken, also ${p} Franken pro ${o.eine}. Term: ${T(p, g)}. (${hat} − ${g}) : ${p} gibt ${n} und einen Rest.`)
    },
  },
}
const WAREN = ['T-Shirts', 'Tassen', 'Taschen', 'Mützen'] as const
const angebote: FrageBauplan = {
  titel: 'Bestellen und vergleichen',
  bauen: {
    leicht: (w) => {
      const p = w.zahl(3, 8), g = w.zahl(4, 12), a = w.zahl(2, 4), b = w.zahl(5, 8), was = w.aus(WAREN)
      return zahl(`Eine Firma bedruckt ${was}. Eine Bestellung mit n ${was} kostet ${T(p, g)} Franken. Eine Klasse bestellt zuerst ${a} ${was}. Eine Woche später macht sie eine zweite Bestellung mit ${b} ${was}. Wie viele Franken kosten die beiden Bestellungen zusammen?`, p * (a + b) + 2 * g, 'Franken:',
        `Erste Bestellung: ${p * a + g}. Zweite Bestellung: ${p * b + g}. Zusammen ${p * (a + b) + 2 * g}. Den Grundpreis ${g} bezahlt man zweimal.`)
    },
    mittel: (w) => {
      const pa = w.zahl(3, 6), d = w.zahl(2, 4), gb = w.zahl(4, 12), n = w.zahl(10, 16), vor = w.zahl(5, 9), ga = gb + d * vor, sparen = d * n - (ga - gb), was = w.aus(WAREN)
      const [A, B] = w.aus([[[pa, ga], [pa + d, gb]], [[pa + d, gb], [pa, ga]]])
      return zahl(`Zwei Firmen bedrucken ${was}. Bei Firma A kosten n ${was} ${T(A[0], A[1])} Franken, bei Firma B ${T(B[0], B[1])} Franken. Eine Klasse braucht ${n} ${was} und bestellt bei der günstigeren Firma. Wie viele Franken spart sie gegenüber der anderen Firma?`, sparen, 'Franken:',
        `Firma A: ${A[0] * n + A[1]}. Firma B: ${B[0] * n + B[1]}. Unterschied: ${sparen}.`)
    },
    schwer: (w) => {
      const r = w.zahl(4, 9), d = w.zahl(3, 7), n = w.zahl(9, 18), ziel = w.aus([10, 15, 20, 25, 30]), g = d * n - ziel - w.zahl(0, d - 1), wer = w.aus(NAMEN)
      if (g < 12) return angebote.bauen.schwer(w)
      return zahl(`Im Schwimmbad kostet der Einzeleintritt ${r + d} Franken. Mit dem Abo bezahlst du einmal ${g} Franken und dann nur noch ${r} Franken pro Besuch. ${wer} will mit dem Abo mindestens ${ziel} Franken sparen. Wie viele Besuche braucht es dafür mindestens?`, n, 'Besuche:',
        `Pro Besuch spart man ${d} Franken. Zuerst müssen ${g} Franken fürs Abo zurückkommen, dann nochmals ${ziel}: ${g + ziel}. ${n} ⋅ ${d} = ${n * d} reicht, ${n - 1} ⋅ ${d} = ${(n - 1) * d} noch nicht.`)
    },
  },
}

/* ---------- Lektion 4: Terme umformen ---------- */
const laengen: FrageBauplan = {
  titel: 'Längen',
  bauen: {
    leicht: (w) => {
      const a = w.zahl(2, 6), b = w.zahl(3, 14), k = w.zahl(2, 3), wort = k === 2 ? 'zwei' : 'drei'
      return term(`Für ein Stück Zaun liegen ${a} lange Bretter und ein kurzes Brett hintereinander. Jedes lange Brett ist n cm lang, das kurze Brett ist ${b} cm lang. Der ganze Zaun besteht aus ${wort} solchen Stücken. Wie viele Zentimeter lang ist der ganze Zaun? ${KURZ}`, T(a * k, b * k), 'Term:',
        `Ein Stück: ${T(a, b)}. Der ganze Zaun: ${k} ⋅ ${a} lange Bretter und ${k} ⋅ ${b} cm, also ${T(a * k, b * k)}.`)
    },
    mittel: (w) => {
      const h = w.zahl(3, 19), mehr = w.aus([2, 3])
      return mehr === 2
        ? term(`Ein Bilderrahmen ist n cm breit. Seine Höhe ist ${h} cm grösser als seine Breite. Wie viele Zentimeter Leiste braucht es rundherum? ${KURZ}`, T(4, 2 * h), 'Term:', `Höhe: ${T(1, h)}. Rundherum: n+n und zweimal ${T(1, h)}, also ${T(4, 2 * h)}.`)
        : term(`Ein Bilderrahmen ist n cm breit. Seine Höhe ist doppelt so gross wie seine Breite und dazu noch ${h} cm. Wie viele Zentimeter Leiste braucht es rundherum? ${KURZ}`, T(6, 2 * h), 'Term:', `Höhe: ${T(2, h)}. Rundherum: n+n und zweimal ${T(2, h)}, also ${T(6, 2 * h)}.`)
    },
    schwer: (w) => {
      const k = w.zahl(2, 4), b = w.zahl(2, 7), a = w.zahl(1, 2), ra = w.zahl(2, 5), rb = w.zahl(1, 9), wer = w.aus(NAMEN), wort = ['', '', 'zwei', 'drei', 'vier'][k]
      if (ra === a && rb === b) return laengen.bauen.schwer(w)
      return term(`Eine Latte ist ${T(k * a + ra, k * b + rb)} cm lang. ${wer} sägt davon ${wort} Stücke ab. Jedes Stück ist ${T(a, b)} cm lang. Wie viele Zentimeter lang ist der Rest? ${KURZ}`, T(ra, rb), 'Term:',
        `Abgesägt: ${k}(${T(a, b)}) = ${T(k * a, k * b)}. ${T(k * a + ra, k * b + rb)}−(${T(k * a, k * b)}) = ${T(ra, rb)}.`)
    },
  },
}
const umformen: FrageBauplan = {
  titel: 'Terme umformen',
  bauen: {
    leicht: (w) => {
      const c = w.zahl(2, 4), a = c + w.zahl(2, 5), b = w.zahl(5, 9), d = w.zahl(1, 4), n = w.zahl(4, 9), k = a - c
      return zahl(`Der Term ${a}n+${b}−${c === 1 ? '' : c}n−${d} ergibt ${k * n + b - d}. Welche Zahl wurde für n eingesetzt?`, n, 'n =',
        `Zusammengefasst: ${T(k, b - d)}. ${k * n + b - d} − ${b - d} = ${k * n}, und ${k * n} : ${k} = ${n}.`)
    },
    mittel: (w) => {
      const [a, b, c] = [w.zahl(1, 5), w.zahl(1, 4), w.zahl(1, 5)], [x, y, z] = [w.zahl(1, 9), w.zahl(1, 9), w.zahl(1, 9)]
      return term(`In einer Termmauer ist jeder Stein so viel wie die beiden Steine darunter zusammen. Unten liegen von links nach rechts drei Steine: ${T(a, x)}, ${T(b, y)} und ${T(c, z)}. Darüber liegen zwei Steine und ganz oben einer. Welcher Term steht ganz oben? ${KURZ}`, T(a + 2 * b + c, x + 2 * y + z), 'Term:',
        `In der Mitte: ${T(a + b, x + y)} und ${T(b + c, y + z)}. Ganz oben: ${T(a + 2 * b + c, x + 2 * y + z)}.`)
    },
    schwer: (w) => {
      const k = w.zahl(2, 5), a = w.zahl(2, 4), b = w.zahl(2, 6), n = w.zahl(4, 12), d = w.zahl(1, 3), c = k * a - d
      if (c < 2) return umformen.bauen.schwer(w)
      return zahl(`Die Terme ${k}(${T(a, b)}) und ${T(c, k * b + d * n)} ergeben nur für eine einzige Zahl n gleich viel. Welche Zahl ist das?`, n, 'n =',
        `Ohne Klammer: ${T(k * a, k * b)}. Der andere Term hat ${d === 1 ? 'ein n' : `${d}n`} weniger, dafür ${d * n} mehr. ${d * n} : ${d} = ${n}.`)
    },
  },
}

/* ---------- Lektion 5: Rechtecke und Zahlentricks ---------- */
const beete: FrageBauplan = {
  titel: 'Beete',
  bauen: {
    leicht: (w) => {
      const a = w.zahl(3, 8), b = w.zahl(2, 7), c = w.zahl(2, 6)
      return term(`Ein Beet ist ${a} m breit und ${T(1, b)} m lang. Ein zweites Beet ist ${c} m breit und n m lang. Wie viele Quadratmeter gross sind beide Beete zusammen? ${KURZ}`, T(a + c, a * b), 'Term:',
        `Erstes Beet: ${a}(${T(1, b)}) = ${T(a, a * b)}. Zweites Beet: ${c}n. Zusammen ${T(a + c, a * b)}.`)
    },
    mittel: (w) => {
      const a = w.zahl(3, 9), b = w.zahl(2, 9)
      return term(`Ein rechteckiges Beet ist ${T(a, a * b)} Quadratmeter gross und ${a} m breit. Rundherum kommt ein Zaun. Wie viele Meter Zaun braucht es? ${KURZ}`, T(2, 2 * b + 2 * a), 'Term:',
        `Länge: ${T(a, a * b)} geteilt durch ${a} ist ${T(1, b)}. Zaun: zweimal ${T(1, b)} und zweimal ${a}, also ${T(2, 2 * b + 2 * a)}.`)
    },
    schwer: (w) => {
      const c = w.zahl(2, 4), a = c + w.zahl(2, 5), d = w.zahl(1, 4), b = d + w.zahl(1, 5)
      return term(`Ein Garten ist ${a} m breit und ${T(1, b)} m lang. Darin liegt ein rechteckiger Platz, ${c} m breit und ${T(1, d)} m lang. Der Rest ist Wiese. Wie viele Quadratmeter Wiese sind es? ${KURZ}`, T(a - c, a * b - c * d), 'Term:',
        `Garten: ${T(a, a * b)}. Platz: ${T(c, c * d)}. ${T(a, a * b)}−(${T(c, c * d)}) = ${T(a - c, a * b - c * d)}.`)
    },
  },
}
const tricks: FrageBauplan = {
  titel: 'Zahlentricks',
  bauen: {
    leicht: (w) => {
      const a = w.zahl(2, 9), k = w.zahl(2, 5), c = w.zahl(1, 9), n = w.zahl(3, 12), wer = w.aus(NAMEN), e = (n + a) * k - c
      return zahl(`${wer} denkt sich eine Zahl. Zuerst kommen ${a} dazu. Das Ergebnis wird mal ${k} gerechnet. Dann werden ${c} weggezählt. Am Schluss kommt ${e} heraus. Welche Zahl hat sich ${wer} gedacht?`, n, 'Zahl:',
        `Rückwärts: ${e} + ${c} = ${e + c}, ${e + c} : ${k} = ${n + a}, ${n + a} − ${a} = ${n}.`)
    },
    mittel: (w) => {
      const k = w.zahl(2, 6), a = w.zahl(4, 12), m = w.zahl(1, a - 2)
      return term(`Denk dir eine Zahl n. Zähle ${a} dazu. Rechne das Ergebnis mal ${k}. Zähle ${k * m} weg. Teile alles durch ${k}. Welcher Term beschreibt das Ergebnis am Schluss? ${KURZ}`, T(1, a - m), 'Term:',
        `${k}(${T(1, a)}) = ${T(k, k * a)}. Minus ${k * m}: ${T(k, k * (a - m))}. Geteilt durch ${k}: ${T(1, a - m)}.`)
    },
    schwer: (w) => {
      const d = w.zahl(1, 9), k = w.zahl(2, 6)
      return term(`Hier sind drei Zahlen: n, ${T(1, d)} und ${T(1, 2 * d)}. Zähle sie zusammen und rechne das Ergebnis mal ${k}. Schreibe am Schluss alles als Zahl mal Klammer. Vor der Klammer soll die grösste mögliche Zahl stehen.`, `${3 * k}(${T(1, d)})`, 'Term:',
        `Zusammen: ${T(3, 3 * d)}. Mal ${k}: ${T(3 * k, 3 * k * d)}. Beide Teile sind durch ${3 * k} teilbar: ${3 * k}(${T(1, d)}).`, { kurz: undefined, klammer: true })
    },
  },
}

export const PRUEFUNGEN: { id: string; name: string; klasse: string; lektionen: LektionBauplan[] }[] = [
  {
    id: 'm6-1', name: 'Terme und Variablen', klasse: '1. Sek',
    lektionen: [
      { lektion: 'm6-1-figurenfolgen-terme', fragen: [reihe, reihenTerm] },
      { lektion: 'm6-2-wachsende-muster', fragen: [quadrate, wachstum] },
      { lektion: 'm6-5-terme-alltag', fragen: [preise, angebote] },
      { lektion: 'm6-3-summen-klammern', fragen: [laengen, umformen] },
      { lektion: 'm6-6-rechtecke-zahlentricks', fragen: [beete, tricks] },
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
  const k: PruefungFrage = { titel, frage: t.frage, art: t.art as PruefungFrage['art'], punkte: PUNKTE }
  if (t.antworten) k.antworten = t.antworten
  if (t.etikett) k.etikett = t.etikett
  if (t.bruch) k.feld = /\/\(?\d*[a-z]/.test(t.richtig) ? 'bruch-buchstabe' : 'bruch'
  else if (t.formel) k.feld = 'formel'
  if (t.quadrate) k.quadrate = t.quadrate
  if (t.beet) k.beet = t.beet
  if (t.graph) k.graph = t.graph
  if (t.folge) k.folge = t.folge
  if (t.tabelle) k.tabelle = t.tabelle
  return k
}

const VERSUCHE = 60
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
        const wer = zuletzt.get(a.frage) ?? -1
        if (wer < bester) { gewaehlt = a; bester = wer }
      }
      zuletzt.set(gewaehlt!.frage, platz)
      return { frage: fuerKind(f.titel, gewaehlt!), loesung: gewaehlt! }
    }),
  )
}

/** Vorschlag der Korrektur: volle Punkte, halbe Punkte (stimmt, aber nicht fertig geschrieben) oder keine */
export function vorschlag(t: AufgabeTeil, punkte: number, antwort: string): { punkte: number; grund: string } {
  if (antwort.trim() === '') return { punkte: 0, grund: 'Keine Antwort' }
  const nochNicht = teilNochNicht(t, antwort)
  if (nochNicht && !t.anders) return { punkte: punkte / 2, grund: 'Gleich viel, aber nicht fertig geschrieben' }
  return !nochNicht && teilStimmt(t, antwort) ? { punkte, grund: 'Richtig' } : { punkte: 0, grund: 'Falsch' }
}
