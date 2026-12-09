/*
  Die Fragen der Lernkontrolle einer Lektion, pro Niveau. Die Lernkontrolle kommt nach den Grundlagen und prüft, ob das Kind es wirklich verstanden hat.
  Wie im Check-In gibt es keine Hinweise und keine Rückmeldung während der Fragen. Jede Frage gehört zu einem Lernziel.
  Niveau «leicht» (Lektion 1): drei Fragen pro Lernziel. Neue Zahlen und Formen, dazu zwei kleine Transfer-Fragen pro Lernziel.
*/
import type { CheckInFrage, Niveau } from './types'
import { hoelzchenAnzahl, hoelzchenZuwachs, TERM_FORMEN, WEITER_FORMEN, type HoelzchenForm } from './hoelzchen'

const A = 'tv-figurenfolgen-weiter'
const B = 'tv-figurenfolgen-term'

type Zufall = () => number
const zufallVon = (samen: number): Zufall => {
  let a = samen >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const zwischen = (z: Zufall, von: number, bis: number) => von + Math.floor(z() * (bis - von + 1))
const mische = <T>(z: Zufall, liste: T[]): T[] => {
  const l = [...liste]
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(z() * (i + 1))
    ;[l[i], l[j]] = [l[j], l[i]]
  }
  return l
}
const H = hoelzchenAnzahl

/** Eine Wahlfrage: die richtige Antwort steht nach dem Mischen an einer zufälligen Stelle */
const wahl = (z: Zufall, richtig: string, falsch: string[]) => {
  const antworten = mische(z, [richtig, ...falsch])
  return { antworten, richtig: antworten.indexOf(richtig) }
}

const leicht = (z: Zufall): CheckInFrage[] => {
  /* Jede Frage mit Bild hat ihre eigene Form: keine Folge kommt in der Lernkontrolle zweimal vor */
  const [f1, f2] = mische<HoelzchenForm>(z, WEITER_FORMEN)
  const [f3, f4] = mische<HoelzchenForm>(z, TERM_FORMEN)
  const f5 = TERM_FORMEN[zwischen(z, 0, 1)]
  const p1 = hoelzchenZuwachs(f1)
  const p2 = hoelzchenZuwachs(f2)
  const p3 = hoelzchenZuwachs(f3)
  const p4 = hoelzchenZuwachs(f4)
  const p5 = hoelzchenZuwachs(f5)

  /* A1: eine Figur weiter weg (Figur 5), neue Zahlen und Form */
  const a1: CheckInFrage = {
    id: 'k-a1',
    lernziel: A,
    text: 'Wie viele Hölzchen hat Figur 5?',
    reihe: { form: f1, bis: 3, anzahl: true, gesucht: 5 },
    zahl: H(f1, 5),
    weg: `Von Figur zu Figur kommen immer ${p1} Hölzchen dazu. Figur 3: ${H(f1, 3)}, Figur 4: ${H(f1, 4)}, Figur 5: ${H(f1, 5)}.`,
  }

  /* A2: Zahlenfolge ohne Bild */
  /* Die Zahlenfolge ist eine andere als die Folgen mit Bild */
  const bekannt = new Set([f1, f2, f3, f4].map((f) => [1, 2, 3].map((n) => H(f, n)).join(',')))
  const wuerfeln = () => {
    const dd = zwischen(z, 2, 3)
    return { d: dd, s: dd === 3 ? zwischen(z, 3, 5) : zwischen(z, 3, 9) }
  }
  let { d, s } = wuerfeln()
  for (let k = 0; k < 40 && bekannt.has([s, s + d, s + 2 * d].join(',')); k++) ({ d, s } = wuerfeln())
  const werte = [s, s + d, s + 2 * d]
  const a2: CheckInFrage = {
    id: 'k-a2',
    lernziel: A,
    text: 'Das ist eine Zahlenfolge. Welche Zahl steht bei Figur 5?',
    reihe: { form: 'quadrate', bis: 3, werte, gesucht: 5 },
    zahl: s + 4 * d,
    weg: `Von Zahl zu Zahl kommen immer ${d} dazu: ${werte.join(', ')}, ${s + 3 * d}, ${s + 4 * d}. Bei Figur 5 steht ${s + 4 * d}.`,
  }

  /* A3: rückwärts. Die Zahl der Hölzchen ist gegeben, gesucht ist die Nummer der Figur (andere Form als A1) */
  const n3 = zwischen(z, 5, 6)
  const a3: CheckInFrage = {
    id: 'k-a3',
    lernziel: A,
    text: `Eine Figur hat ${H(f2, n3)} Hölzchen. Welche Figur ist das?`,
    reihe: { form: f2, bis: 3, anzahl: true },
    zahl: n3,
    weg: `Figur 3 hat ${H(f2, 3)}. Immer +${p2}: Figur 4 hat ${H(f2, 4)}, Figur 5 hat ${H(f2, 5)}, Figur 6 hat ${H(f2, 6)}. Gesucht ist Figur ${n3}.`,
  }

  /* B1: die Rechnung zu einer Figur (Bild mit farbigen Gruppen) */
  const n1 = zwischen(z, 5, 6)
  const rechnung = (w: number, n: number) => `${w} · ${n} + 1`
  const b1: CheckInFrage = {
    id: 'k-b1',
    lernziel: B,
    text: `Welche Rechnung gibt die Hölzchen von Figur ${n1}?`,
    reihe: { form: f3, bis: 3, gruppen: true, anzahl: false },
    wahl: wahl(z, rechnung(p3, n1), [`${p3} · ${n1}`, `${p3} · ${n1 + 1}`, `${p3 + 1} · ${n1} + 1`, `${p3} + ${n1} + 1`]),
    weg: `Figur ${n1} hat ${n1} Gruppen mit je ${p3} Hölzchen, dazu 1 graues Hölzchen: ${rechnung(p3, n1)} = ${p3 * n1} + 1 = ${H(f3, n1)}.`,
  }

  /* B2: der Term zu einer Folge, ohne Farben (die Gruppen muss man selbst sehen) */
  const b2: CheckInFrage = {
    id: 'k-b2',
    lernziel: B,
    text: 'Welcher Term passt zu dieser Folge?',
    reihe: { form: f4, bis: 3, gruppen: false, anzahl: false },
    wahl: wahl(z, `${p4}n+1`, [`${p4}n`, `${p4 + 1}n+1`, `${p4}+n+1`, `n+${p4 + 1}`]),
    weg: `Eine Gruppe hat ${p4} Hölzchen, und es sind n Gruppen: ${p4}n. Dazu kommt 1 graues Hölzchen: ${p4}n+1.`,
  }

  /* B3: den Term benutzen (andere Nummer als in B1) */
  const n3b = n1 === 5 ? 6 : 5
  const b3: CheckInFrage = {
    id: 'k-b3',
    lernziel: B,
    text: `Für eine Figurenfolge gilt der Term ${p5}n+1. Wie viele Hölzchen hat Figur ${n3b}?`,
    zahl: H(f5, n3b),
    weg: `Für n kommt ${n3b}: ${p5} · ${n3b} + 1 = ${p5 * n3b} + 1 = ${H(f5, n3b)}.`,
  }

  return [a1, b1, a2, b2, a3, b3]
}

const LERNKONTROLLE: Record<string, Partial<Record<Niveau, (z: Zufall) => CheckInFrage[]>>> = {
  'm6-1-figurenfolgen-terme': { leicht },
}

/** Die Fragen der Lernkontrolle (leer, wenn es dafür noch keine gibt) */
export const lernkontrolleFragen = (lektionId: string, niveau: Niveau, samen: number): CheckInFrage[] => LERNKONTROLLE[lektionId]?.[niveau]?.(zufallVon(samen)) ?? []
