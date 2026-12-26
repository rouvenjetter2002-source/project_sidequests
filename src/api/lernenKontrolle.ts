/* Lernkontrolle der Lektion «Muster und Terme» (alle drei Niveaus). Keine Sterne, keine Coins.
   Pro Lernziel (Reihe weiterbauen, Regel, Term, Zahl einsetzen) gibt es zwei Aufgaben:
   A = bekannte Art mit neuen Zahlen, B = neue Form (zum Beispiel einen Fehler finden). Bei «leicht» nur eine Aufgabe pro Lernziel.
   Jede Aufgabe hat mehrere Teile, fast nur Eingaben. In der Kontrolle gibt es einen Versuch und keinen Tipp (siehe TeileAufgabe, Prop «kontrolle»).
   Jedes Kind bekommt andere Zahlen: Der Platz in der Klasse wählt aus allen Zahlenpaaren (Startstück s, Zuwachs k) ein eigenes aus. */
import type { AufgabeTeil } from './types'
import type { KontrollAufgabe } from './lernenL1'
import { hash, zufall } from './plaettchen'

/** Was das Kind nach dem Lernziel kann (Auswertung) */
export const ICH_KANN: Record<string, string> = {
  'tv-1-1': 'Ich kann eine Reihe weiterbauen und zählen, wie viele es sind.',
  'tv-1-2': 'Ich kann die Regel einer Reihe beschreiben, auch rückwärts.',
  'tv-3-2': 'Ich kann zu einer Reihe den Term aufstellen.',
  'tv-2-4': 'Ich kann Zahlen in einen Term einsetzen.',
  'tv-1-3': 'Ich kann eine Tabelle zu einer Reihe ausfüllen und Fehler darin finden.',
  'tv-3-1': 'Ich kann berechnen, wie viele Plättchen eine weit entfernte Figur hat.',
  'tv-3-3': 'Ich kann mit einem Term vorwärts und rückwärts rechnen und sagen, ob es eine Figur gibt.',
  'tv-6-5-fibonacci': 'Ich kann eine Fibonacci-Folge weiterführen und fehlende Zahlen finden.',
  'tv-6-5-treppen': 'Ich kann berechnen, wie viele Kästchen eine Treppe hat.',
  'tv-6-5-regeln': 'Ich kann herausfinden, nach welcher Regel eine Folge wächst.',
  'tv-5-3': 'Ich kann Terme mit Zahlen in der richtigen Reihenfolge berechnen.',
  'tv-5-4-flaeche': 'Ich kann die Fläche einer Figur aus mehreren Teilen als Term schreiben.',
  'tv-5-4-raum': 'Ich kann den Rauminhalt von Quadern als Term schreiben.',
  'tv-6-4-schraeg': 'Ich kann die Fläche von Dreieck, Parallelogramm und Trapez als Term schreiben.',
  'tv-5-4-umfang': 'Ich kann den Umfang einer Figur als Term schreiben.',
  'tv-7-2-einsetzen': 'Ich kann Terme mit zwei Buchstaben aufschreiben und berechnen.',
  'tv-7-2-zusammen': 'Ich kann Terme mit zwei Buchstaben zusammenfassen.',
  'tv-7-2-klammer': 'Ich kann Klammern mit zwei Buchstaben auflösen.',
  'tv-6-2-klammern': 'Ich kann zwei Klammern multiplizieren und das Ergebnis an einem Rechteck erklären.',
  'tv-6-2-quadrat': 'Ich kann eine Klammer im Quadrat ausmultiplizieren und zu einer Fläche die Seite finden.',
  'tv-6-2-formeln': 'Ich kann mit den drei Formeln geschickt rechnen, auch im Kopf.',
  'tv-7-5-hochzahl': 'Ich kann eine Potenz als Kette schreiben und ausrechnen.',
  'tv-5-5': 'Ich kann eine Formel lesen, Zahlen einsetzen und zu einer Geschichte die Formel schreiben.',
  'tv-6-4-quadrat': 'Ich kann eine zusammengesetzte Fläche mit n² als Term schreiben und ein Loch abziehen.',
  'sa1-personalform': 'Ich kann in einem Satz alle Personalformen finden.',
  'sa1-einfach': 'Ich kann einfache und zusammengesetzte Sätze unterscheiden und die Teilsätze zählen.',
  'sa1-hauptneben': 'Ich kann Hauptsätze und Nebensätze an der Stelle der Personalform erkennen.',
  'sa1-bauplan': 'Ich kann sagen, aus welchen Hauptsätzen und Nebensätzen ein Satz gebaut ist.',
  'tv-7-1-zahlen': 'Ich kann gerade, ungerade und benachbarte Zahlen als Term schreiben.',
  'tv-7-1-gerade': 'Ich kann mit einem Term zeigen, ob eine Summe immer gerade oder ungerade ist.',
  'tv-7-1-ziffern': 'Ich kann eine Zahl mit den Ziffern a und b als Term schreiben und damit begründen.',
  'tv-7-1-quadrat': 'Ich kann den Unterschied von zwei Quadratzahlen mit Bild und Term erklären.',
  'tv-6-4-kreis': 'Ich kann Flächen mit Kreisen und Halbkreisen als Term schreiben und π stehen lassen.',
  'tv-7-5-raum': 'Ich kann den Rauminhalt von Prisma und Zylinder als Term schreiben.',
  'tv-7-5-doppelt': 'Ich kann mit einem Term erklären, wie Fläche und Rauminhalt wachsen.',
  'tv-7-6-plusminus': 'Ich kann eine Formel mit + oder − nach einem Buchstaben umstellen.',
  'tv-7-6-maldurch': 'Ich kann eine Formel mit ⋅ oder : nach einem Buchstaben umstellen.',
  'tv-7-6-schritte': 'Ich kann eine Formel in mehreren Schritten umstellen und weiss, wann eine Klammer nötig ist.',
  'tv-7-4-einsetzen': 'Ich kann in einen Term mit Bruchstrich eine Zahl einsetzen und ihn ausrechnen.',
  'tv-7-4-kuerzen': 'Ich kann einen Bruch mit Buchstaben so weit wie möglich kürzen.',
  'tv-7-4-zusammen': 'Ich kann Brüche mit Buchstaben auf denselben Nenner bringen und zusammenfassen.',
  'tv-7-4-nenner': 'Ich kann mit einem Buchstaben im Nenner rechnen und weiss, welche Zahl verboten ist.',
  'tv-7-5-mal': 'Ich kann Potenzen mit demselben Buchstaben malnehmen.',
  'tv-7-5-hoch': 'Ich kann eine Potenz in der Klammer, zum Beispiel (a²)³, als eine Potenz schreiben.',
  'tv-7-5-teilen': 'Ich kann Potenzen mit demselben Buchstaben teilen und mit einer Zahl prüfen, ob es stimmt.',
  'tv-6-3': 'Ich kann die grösste gemeinsame Zahl aus einem Term herausziehen.',
  'tv-7-3': 'Ich kann ausrechnen, wie viele Kleinwürfel ein Würfel hat, und Terme mit n³ schreiben.',
  'tv-3-4': 'Ich kann eine Reihe als Bild, Tabelle, Term und Graph zeigen und die Darstellungen einander zuordnen.',
  'tv-1-5': 'Ich erkenne, ob eine Reihe linear oder quadratisch wächst.',
  'tv-6-8': 'Ich erkenne, ob eine Reihe linear oder quadratisch wächst.',
  'tv-3-6': 'Ich kann einen Preis pro Stück als Term schreiben.',
  'tv-3-7': 'Ich kann Preise mit Grundpreis als Term schreiben und erklären, was jede Zahl bedeutet.',
  'tv-3-8': 'Ich kann mit einem Term den Preis berechnen und aus dem Preis die Anzahl herausfinden.',
  'tv-3-9': 'Ich kann zwei Angebote mit Termen vergleichen und sagen, wann welches günstiger ist.',
  'tv-4-3': 'Ich kann eine Länge mit einem Term beschreiben.',
  'tv-4-1': 'Ich erkenne, ob zwei Terme immer gleich viel ergeben, und finde ein Gegenbeispiel.',
  'tv-4-2': 'Ich kann einen Term zusammenfassen.',
  'tv-5-1': 'Ich kann Klammern auflösen und danach zusammenfassen.',
  'tv-5-6': 'Ich kann die Fläche eines Rechtecks als Term schreiben.',
  'tv-5-2': 'Ich kann ein Rechteck zerlegen und den Term mit und ohne Klammer schreiben.',
  'tv-7-7': 'Ich kann mit einem Term erklären, warum ein Zahlentrick klappt.',
  'tv-7-1': 'Ich kann eine Behauptung widerlegen oder mit einem Term beweisen.',
  'tv-6-1': 'Ich kann Quadrate aus Plättchen weiterbauen und zählen.',
  'tv-6-6': 'Ich kann den Term n² für die Quadrate finden und einsetzen.',
  'tv-6-7': 'Ich kann Quadrate mit Zusatzreihen mit einem Term beschreiben.',
}

export type KontrollNiveau = 'leicht' | 'mittel' | 'schwer'

/** Zahlenbereiche: Startstück s, Zuwachs k, grosse Figurnummer, Figurnummer für die Aufgabe B */
const BEREICH = {
  leicht: { s: [1, 6], k: [2, 7], gross: [8, 10], mittel: [5, 9] },
  mittel: { s: [1, 9], k: [2, 9], gross: [12, 25], mittel: [10, 20] },
  schwer: { s: [2, 14], k: [3, 13], gross: [30, 80], mittel: [20, 50] },
} as const

const H = (s: number, k: number, n: number) => s + k * n

interface Paar { s: number; k: number }
/** Alle Zahlenpaare eines Niveaus; der Platz springt in Fünferschritten durch die Liste (5 hat mit keiner Länge einen Teiler gemeinsam), also bekommt jeder Platz ein anderes Paar. */
function paar(niveau: KontrollNiveau, ziel: string, slot: 'a' | 'b', o: Opt, sMin: number, sNichtGleichK = false): Paar {
  const b = BEREICH[niveau]
  const liste: Paar[] = []
  for (let s = sMin; s <= b.s[1]; s++) for (let k = b.k[0]; k <= b.k[1]; k++) if (!sNichtGleichK || s !== k) liste.push({ s, k })
  const wurzel = o.platz !== undefined && o.klasse ? `klasse-${o.klasse}` : o.kind
  const basis = hash(`${wurzel}#kontrolle#${o.samen}#${ziel}`)
  const i = (basis + (o.platz ?? 0) * 5 + (slot === 'b' ? 11 : 0)) % liste.length
  return liste[i]
}
interface Opt { kind: string; samen: number; platz?: number; klasse?: string }

const wahlTeil = (frage: string, antworten: string[], richtig: string, hinweise: string[]): AufgabeTeil => ({
  frage, art: 'wahl', antworten, richtig: String(antworten.indexOf(richtig)), hinweise,
})
const zahlTeil = (frage: string, richtig: number, etikett: string, hinweise: string[], streifen?: AufgabeTeil['streifen']): AufgabeTeil => ({
  frage, art: 'zahl', richtig: String(richtig), etikett, hinweise, ...(streifen ? { streifen } : {}),
})
const termTeil = (frage: string, richtig: string, hinweise: string[]): AufgabeTeil => ({
  frage, art: 'term', richtig, etikett: 'Term:', hinweise, fehler: [],
})
const rechnung = (s: number, k: number, n: number) => `${s} + ${n} ⋅ ${k}`
const termText = (s: number, k: number) => `${k}n+${s}`

/* ---------- Lernziel 1: Eine Reihe weiterbauen und zählen (tv-1-1) ---------- */
function reihe(niveau: KontrollNiveau, o: Opt): { a: AufgabeTeil[]; b: AufgabeTeil[] } {
  const bw = BEREICH[niveau]
  const leicht = niveau === 'leicht'
  const pa = paar(niveau, 'tv-1-1', 'a', o, leicht ? 0 : 1)
  const ra = zufall(hash(`${o.kind}|${o.platz}|ka|${pa.s}|${pa.k}|${o.samen}`))
  const nGross = ra.int(bw.gross[0], bw.gross[1])
  const { s, k } = pa
  const zuwachs = leicht
    ? zahlTeil('Wie viele Plättchen kommen bei jeder neuen Figur dazu?', k, 'Dazu:',
      ['Schau auf zwei Figuren nacheinander.', 'Der Zuwachs sind die Plättchen, die neu dazukommen.', 'Zähle bei der nächsten Figur die neuen Plättchen.'], { s, k, n: 3 })
    : zahlTeil(`Figur 1 hat ${H(s, k, 1)}, Figur 2 hat ${H(s, k, 2)} und Figur 3 hat ${H(s, k, 3)} Plättchen. Wie viele Plättchen kommen bei jeder neuen Figur dazu?`, k, 'Dazu:',
      ['Vergleiche zwei Figuren nacheinander.', 'Der Zuwachs ist der Unterschied zwischen zwei Figuren nacheinander.', 'Wie gross ist der Unterschied zwischen Figur 1 und Figur 2?'])
  const figur4 = zahlTeil('Wie viele Plättchen hat Figur 4?', H(s, k, 4), 'Plättchen:',
    ['Wie ist Figur 4 aus Figur 3 entstanden?', 'Zu Figur 3 kommt eine Gruppe dazu.', 'Zähle die Plättchen von Figur 3 und die der neuen Gruppe zusammen.'], leicht ? { s, k, n: 4, neu: true } : undefined)
  const gross = zahlTeil(`Wie viele Plättchen hat Figur ${nGross}?`, H(s, k, nGross), 'Plättchen:',
    [`Wie viele Gruppen hat Figur ${nGross}?`, s === 0 ? `Figur ${nGross} besteht nur aus Gruppen. Alle Gruppen sind gleich gross.` : `Figur ${nGross} hat das Startstück und so viele Gruppen, wie die Figurnummer sagt.`, 'Rechne zuerst die Plättchen aller Gruppen zusammen.'])

  /* B: Mias Rechnung (Fehler finden) */
  const pb = paar(niveau, 'tv-1-1', 'b', o, 1)
  const rb = zufall(hash(`${o.kind}|${o.platz}|kb|${pb.s}|${pb.k}|${o.samen}`))
  const n = rb.int(bw.mittel[0], bw.mittel[1])
  const wahr = H(pb.s, pb.k, n)
  const kandidaten = [
    { t: `${n} ⋅ ${pb.k}`, v: n * pb.k },
    { t: rechnung(pb.s, pb.k, n + 1), v: H(pb.s, pb.k, n + 1) },
    { t: rechnung(pb.s, pb.k, n - 1), v: H(pb.s, pb.k, n - 1) },
    { t: `${pb.s + pb.k} ⋅ ${n}`, v: (pb.s + pb.k) * n },
    { t: `${pb.s} + ${n} + ${pb.k}`, v: pb.s + n + pb.k },
    { t: `${pb.s} ⋅ ${n} + ${pb.k}`, v: pb.s * n + pb.k },
    { t: `${pb.s} ⋅ ${pb.k} + ${n}`, v: pb.s * pb.k + n },
  ]
  const gesehen = new Set<number>([wahr])
  const eindeutig = kandidaten.filter((c) => { if (gesehen.has(c.v)) return false; gesehen.add(c.v); return true })
  const gemischt = rb.mischen(eindeutig).slice(0, 4)
  const mia = gemischt[0]
  const optionen = rb.mischen(gemischt.map((c) => c.t))
  const miaTeil = wahlTeil(`Figur 1 hat ${H(pb.s, pb.k, 1)}, Figur 2 hat ${H(pb.s, pb.k, 2)} Plättchen. Ein Kind sagt: «Figur ${n} hat ${mia.v} Plättchen.» Welche Rechnung hat das Kind gemacht?`, optionen, mia.t,
    ['Rechne jede Rechnung aus.', 'Genau eine Rechnung ergibt Mias Zahl.', 'Rechne bei jeder Rechnung zuerst die Aufgabe mit ⋅.'])
  const wirklich = zahlTeil(`Wie viele Plättchen hat Figur ${n} wirklich?`, wahr, 'Plättchen:',
    [`Wie viele Gruppen hat Figur ${n}?`, `Figur ${n} hat das Startstück und ${n} gleiche Gruppen.`, 'Rechne zuerst die Plättchen aller Gruppen zusammen.'])
  return { a: [zuwachs, figur4, gross], b: [miaTeil, wirklich] }
}

/* ---------- Lernziel 2: Die Regel beschreiben, auch rückwärts (tv-1-2) ---------- */
function regel(niveau: KontrollNiveau, o: Opt): { a: AufgabeTeil[]; b: AufgabeTeil[] } {
  const bw = BEREICH[niveau]
  const pa = paar(niveau, 'tv-1-2', 'a', o, 1, true)
  const ra = zufall(hash(`${o.kind}|${o.platz}|ra|${pa.s}|${pa.k}|${o.samen}`))
  const { s, k } = pa
  const v = [1, 2, 3, 4, 5].map((n) => H(s, k, n))
  const luecke = ra.int(3, 4)
  const zeile = v.map((x, i) => (i === luecke ? '▢' : String(x))).join(', ')
  const fehlt = zahlTeil(`Das sind die Plättchen von Figur 1 bis Figur 5: ${zeile}. Welche Zahl fehlt?`, v[luecke], 'Fehlende Zahl:',
    ['Wie gross ist der Sprung von Zahl zu Zahl?', 'Von Figur zu Figur kommt immer gleich viel dazu.', 'Rechne von der Zahl vor der Lücke einen Sprung weiter.'])
  const alt = [
    `Das Startstück hat ${s} Plättchen. Der Zuwachs ist ${k}.`,
    `Das Startstück hat ${k} Plättchen. Der Zuwachs ist ${s}.`,
    `Das Startstück hat ${s + k} Plättchen. Der Zuwachs ist ${k}.`,
    `Das Startstück hat ${s} Plättchen. Der Zuwachs ist ${s + k}.`,
  ]
  const regelWahl = wahlTeil(`Welche Regel passt zur Reihe ${v.slice(0, 3).join(', ')}, …?`, ra.mischen(alt), alt[0],
    ['Wie viel kommt von Figur zu Figur dazu?', 'Das Startstück ist der Teil, der in jeder Figur gleich bleibt.', 'Die erste Figur besteht aus dem Startstück und einer Gruppe.'])
  const zuwachs = zahlTeil('Wie viele Plättchen kommen von Figur zu Figur dazu?', k, 'Zuwachs:',
    ['Vergleiche zwei Figuren nacheinander.', 'Der Zuwachs ist der Unterschied zwischen zwei Figuren nacheinander.', 'Nimm zwei Zahlen, die nebeneinander stehen. Wie gross ist der Unterschied?'])

  /* B: rückwärts */
  const pb = paar(niveau, 'tv-1-2', 'b', o, 1, true)
  const rb = zufall(hash(`${o.kind}|${o.platz}|rb|${pb.s}|${pb.k}|${o.samen}`))
  const m = rb.int(bw.mittel[0], bw.mittel[1])
  const T = H(pb.s, pb.k, m)
  const welche = zahlTeil(`Figur 1 hat ${H(pb.s, pb.k, 1)}, Figur 2 hat ${H(pb.s, pb.k, 2)} Plättchen. Welche Figur hat ${T} Plättchen?`, m, 'Figur:',
    ['Wie viele Plättchen sind es ohne das Startstück?', 'Ohne das Startstück bleiben nur gleiche Gruppen. Teile durch die Plättchen pro Gruppe.', `Ziehe zuerst das Startstück ab. Es hat ${pb.s} Plättchen.`])
  const ja = rb.next() < 0.5
  const m2 = rb.int(Math.max(3, bw.mittel[0] - 2), bw.mittel[1] + 3)
  let X: number
  let opt: string[]
  let richtig: string
  if (ja) {
    X = H(pb.s, pb.k, m2)
    richtig = `Ja, Figur ${m2}`
    opt = [richtig, `Ja, Figur ${m2 + 1}`, `Ja, Figur ${m2 - 1}`, 'Nein, keine Figur']
  } else {
    X = H(pb.s, pb.k, m2) - rb.int(1, pb.k - 1)
    richtig = 'Nein, keine Figur'
    opt = [richtig, `Ja, Figur ${m2}`, `Ja, Figur ${m2 - 1}`, `Ja, Figur ${m2 + 1}`]
  }
  const gibt = wahlTeil(`Gibt es bei derselben Reihe eine Figur mit genau ${X} Plättchen?`, rb.mischen(opt), richtig,
    ['Zeichne die Reihe weiter oder rechne rückwärts.', 'Ziehe das Startstück ab und teile durch den Zuwachs. Geht es ohne Rest auf?', `Rechne ${X} − ${pb.s}. Teile dann durch ${pb.k}.`])
  return { a: [fehlt, zuwachs, regelWahl], b: [welche, gibt] }
}

/* ---------- Lernziel 3: Die Regel als Term schreiben (tv-3-2) ---------- */
function term(niveau: KontrollNiveau, o: Opt): { a: AufgabeTeil[]; b: AufgabeTeil[] } {
  const bw = BEREICH[niveau]
  const leicht = niveau === 'leicht'
  const pa = paar(niveau, 'tv-3-2', 'a', o, 1, true)
  const ra = zufall(hash(`${o.kind}|${o.platz}|ta|${pa.s}|${pa.k}|${o.samen}`))
  const { s, k } = pa
  const T = termText(s, k)
  const hw = ['Was bleibt gleich, und was wächst von Figur zu Figur?', 'Zuerst kommt der Zuwachs mit dem n, danach das Startstück.', 'Das Startstück steht hinten und hat kein n.']
  let erst: AufgabeTeil
  if (leicht) {
    const alt = [T, `${s === 1 ? '' : s}n+${k}`, `${k}n`, `${s + k}n`]
    erst = { ...wahlTeil(`Figur 1 hat ${H(s, k, 1)}, Figur 2 hat ${H(s, k, 2)} und Figur 3 hat ${H(s, k, 3)} Plättchen. Welcher Term gehört zu dieser Reihe? Dabei ist n die Figurnummer.`, ra.mischen(alt), T, hw), streifen: { s, k, n: 3 } }
  } else if (niveau === 'mittel') {
    erst = termTeil(`Eine Reihe hat ein Startstück mit ${s} Plättchen. Bei jeder neuen Figur kommen ${k} Plättchen dazu. Schreibe den Term für Figur n.`, T, hw)
  } else {
    erst = termTeil(`Figur 1 hat ${H(s, k, 1)}, Figur 2 hat ${H(s, k, 2)} und Figur 3 hat ${H(s, k, 3)} Plättchen. Schreibe den Term für Figur n.`, T,
      ['Wie viel kommt von Figur zu Figur dazu?', 'Die Zahl vor dem n ist der Zuwachs. Das Startstück steht hinten.', `Der Zuwachs ist der Unterschied zweier Figuren nacheinander. Er steht vor dem n.`])
  }
  const bedeutungen = ['Die Plättchen, die mit jeder Figur dazukommen', 'Die Plättchen des Startstücks', 'Die Nummer der Figur', 'Die Plättchen aller Figuren zusammen']
  const bedeutung = wahlTeil('Was bedeutet im richtigen Term die Zahl vor dem n?', ra.mischen(bedeutungen), bedeutungen[0],
    ['Was ändert sich von Figur zu Figur?', 'Das n ändert sich. Die Zahl vor dem n sagt, wie stark es wächst.', 'Die Zahl vor dem n gehört zu jeder Gruppe.'])
  const a = [erst, bedeutung]

  /* B: Wer hat den richtigen Term? (nur mittel und schwer) */
  const pb = paar(niveau, 'tv-3-2', 'b', o, 1, true)
  const rb = zufall(hash(`${o.kind}|${o.platz}|tb|${pb.s}|${pb.k}|${o.samen}`))
  const Tb = termText(pb.s, pb.k)
  const gleich = `${pb.s}+${pb.k}n`
  const falsche = rb.mischen([`${pb.s}n+${pb.k}`, `${pb.k}n`, `${pb.s + pb.k}n`, `${pb.k}n+${pb.s + pb.k}`])
  const fall = rb.wahl(['L', 'B', 'beide', 'keiner'] as const)
  const lena = fall === 'L' ? Tb : fall === 'beide' ? Tb : falsche[0]
  const ben = fall === 'B' ? Tb : fall === 'beide' ? gleich : falsche[1]
  const antwort = fall === 'L' ? 'Nur das erste Kind' : fall === 'B' ? 'Nur das zweite Kind' : fall === 'beide' ? 'Beide' : 'Keines'
  const wer = wahlTeil(`Figur 1 hat ${H(pb.s, pb.k, 1)}, Figur 2 hat ${H(pb.s, pb.k, 2)} und Figur 3 hat ${H(pb.s, pb.k, 3)} Plättchen. Das erste Kind schreibt den Term «${lena}». Das zweite Kind schreibt den Term «${ben}». Wer hat recht?`,
    ['Nur das erste Kind', 'Nur das zweite Kind', 'Beide', 'Keines'], antwort,
    ['Prüfe jeden Term mit Figur 1, Figur 2 und Figur 3.', 'Ein Term stimmt nur, wenn er bei allen drei Figuren die richtige Zahl gibt.', 'Setze für n zuerst 2 ein und rechne.'])
  const nb = rb.int(bw.gross[0], bw.gross[1])
  const weit = zahlTeil(`Wie viele Plättchen hat Figur ${nb} bei dieser Reihe?`, H(pb.s, pb.k, nb), 'Plättchen:',
    ['Nimm den richtigen Term.', 'Setze für n die Figurnummer ein.', `Rechne zuerst ${pb.k} ⋅ ${nb}.`])
  const b = leicht ? [] : [wer, weit]
  return { a, b }
}

/* ---------- Lernziel 4: Zahlen einsetzen (tv-2-4, nur mittel und schwer) ---------- */
function einsetzen(niveau: KontrollNiveau, o: Opt): { a: AufgabeTeil[]; b: AufgabeTeil[] } {
  const bw = BEREICH[niveau]
  const pa = paar(niveau, 'tv-2-4', 'a', o, 1, true)
  const ra = zufall(hash(`${o.kind}|${o.platz}|ea|${pa.s}|${pa.k}|${o.samen}`))
  const { s, k } = pa
  const N = ra.int(bw.gross[0], bw.gross[1])
  const m = ra.int(bw.mittel[0], bw.mittel[1])
  const T = termText(s, k)
  const einsatz = zahlTeil(`Der Term ${T} beschreibt eine Reihe. Wie viele Plättchen hat Figur ${N}?`, H(s, k, N), 'Plättchen:',
    ['Für n setzt du die Nummer der Figur ein.', 'Die Zahl vor dem n wird mit der Figurnummer multipliziert. Dann kommt die andere Zahl dazu.', `Rechne zuerst ${k} ⋅ ${N}.`])
  const rueck = zahlTeil(`Welche Figur dieser Reihe hat genau ${H(s, k, m)} Plättchen?`, m, 'Figur:',
    ['Wie viele Plättchen gehören nur zu den Gruppen?', 'Ziehe zuerst das Startstück ab. Der Rest besteht aus lauter gleichen Gruppen.', `Rechne ${H(s, k, m)} − ${s}.`])

  const pb = paar(niveau, 'tv-2-4', 'b', o, 1, true)
  const rb = zufall(hash(`${o.kind}|${o.platz}|eb|${pb.s}|${pb.k}|${o.samen}`))
  const Tb = termText(pb.s, pb.k)
  const N2 = rb.int(bw.mittel[0], bw.mittel[1])
  const richtig = `${pb.k} ⋅ ${N2} + ${pb.s}`
  const falsch = rb.mischen([`${pb.k} ⋅ ${pb.s} + ${N2}`, `${pb.k}${N2} + ${pb.s}`, `${pb.k} + ${N2} + ${pb.s}`, `(${pb.k} + ${pb.s}) ⋅ ${N2}`]).slice(0, 3)
  const rechn = wahlTeil(`Der Term ist ${Tb}. Welche Rechnung gehört zu Figur ${N2}?`, rb.mischen([richtig, ...falsch]), richtig,
    ['Was steht in der Rechnung an der Stelle von n?', 'Für n kommt die Figurnummer. Die Zahl vor dem n wird damit multipliziert.', 'Der Term sagt: erst multiplizieren, dann das Startstück dazu.'])
  const ergebnis = zahlTeil(`Wie viele Plättchen hat Figur ${N2}?`, H(pb.s, pb.k, N2), 'Plättchen:',
    ['Nimm die richtige Rechnung von oben.', 'Rechne zuerst die Multiplikation.', `Rechne zuerst ${pb.k} ⋅ ${N2}.`])
  return { a: [einsatz, rueck], b: [rechn, ergebnis] }
}

/** Die Lernkontrolle zum Niveau: leicht 3 Aufgaben (je Lernziel eine, gemischt aus A und B), mittel und schwer 8 (je Lernziel A und B). */
export function kontrolleNiveau(niveau: KontrollNiveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const o: Opt = { kind, samen, platz, klasse }
  const r1 = reihe(niveau, o)
  const r2 = regel(niveau, o)
  const r3 = term(niveau, o)
  if (niveau === 'leicht') {
    return [
      { id: 'k1', station: 'b3', lernziel: 'tv-1-1', titel: 'Weiterbauen und zählen', teile: r1.a },
      { id: 'k2', station: 'c2', lernziel: 'tv-1-2', titel: 'Die Regel', teile: [r2.a[0], r2.a[2], r2.b[0]] },
      { id: 'k3', station: 'd3', lernziel: 'tv-3-2', titel: 'Der Term', teile: r3.a },
    ]
  }
  const r4 = einsetzen(niveau, o)
  return [
    { id: 'k1', station: 'b3', lernziel: 'tv-1-1', titel: 'Weiterbauen und zählen', teile: r1.a },
    { id: 'k2', station: 'b6', lernziel: 'tv-1-1', titel: 'Eine Rechnung prüfen', teile: r1.b },
    { id: 'k3', station: 'c2', lernziel: 'tv-1-2', titel: 'Die Regel', teile: r2.a },
    { id: 'k4', station: 'c5', lernziel: 'tv-1-2', titel: 'Rückwärts denken', teile: r2.b },
    { id: 'k5', station: 'd3', lernziel: 'tv-3-2', titel: 'Den Term schreiben', teile: r3.a },
    { id: 'k6', station: 'd5', lernziel: 'tv-3-2', titel: 'Wer hat den richtigen Term?', teile: r3.b },
    { id: 'k7', station: 'e2', lernziel: 'tv-2-4', titel: 'Zahlen einsetzen', teile: r4.a },
    { id: 'k8', station: 'e5', lernziel: 'tv-2-4', titel: 'Die richtige Rechnung', teile: r4.b },
  ]
}

