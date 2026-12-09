/*
  Die Fragen der Lernkontrolle einer Lektion, pro Niveau. Die Lernkontrolle kommt nach den Grundlagen und prüft, ob das Kind es wirklich verstanden hat.
  Wie im Check-In gibt es keine Hinweise und keine Rückmeldung während der Fragen. Jede Frage gehört zu einem Lernziel.
  Niveau «leicht» (Lektion 1): drei Fragen pro Lernziel. Neue Zahlen und Formen, dazu zwei kleine Transfer-Fragen pro Lernziel.
*/
import type { CheckInFrage, Niveau } from './types'
import { hoelzchenAnzahl, hoelzchenZuwachs, type HoelzchenForm } from './hoelzchen'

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
  const [fa, fb] = mische<HoelzchenForm>(z, ['quadrate', 'dreiecke'])
  const pa = hoelzchenZuwachs(fa)
  const pb = hoelzchenZuwachs(fb)

  /* A1: eine Figur weiter weg (Figur 5), neue Zahlen und Form */
  const a1: CheckInFrage = {
    id: 'k-a1',
    lernziel: A,
    text: 'Wie viele Hölzchen hat Figur 5?',
    reihe: { form: fa, bis: 3, anzahl: true, gesucht: 5 },
    zahl: H(fa, 5),
    weg: `Von Figur zu Figur kommen immer ${pa} Hölzchen dazu. Figur 3: ${H(fa, 3)}, Figur 4: ${H(fa, 4)}, Figur 5: ${H(fa, 5)}.`,
  }

  /* A2: Zahlenfolge ohne Bild */
  const d = zwischen(z, 2, 3)
  const s = d === 3 ? zwischen(z, 3, 5) : zwischen(z, 3, 9)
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
    text: `Eine Figur hat ${H(fb, n3)} Hölzchen. Welche Figur ist das?`,
    reihe: { form: fb, bis: 3, anzahl: true },
    zahl: n3,
    weg: `Figur 3 hat ${H(fb, 3)}. Immer +${pb}: Figur 4 hat ${H(fb, 4)}, Figur 5 hat ${H(fb, 5)}, Figur 6 hat ${H(fb, 6)}. Gesucht ist Figur ${n3}.`,
  }

  /* B1: die Rechnung zu einer Figur (Bild mit farbigen Gruppen) */
  const n1 = zwischen(z, 5, 6)
  const rechnung = (w: number, n: number) => `${w} · ${n} + 1`
  const b1: CheckInFrage = {
    id: 'k-b1',
    lernziel: B,
    text: `Welche Rechnung gibt die Hölzchen von Figur ${n1}?`,
    reihe: { form: fb, bis: 3, gruppen: true, anzahl: false },
    wahl: wahl(z, rechnung(pb, n1), [`${pb} · ${n1}`, `${pb} · ${n1 + 1}`, `${pb + 1} · ${n1} + 1`, `${pb} + ${n1} + 1`]),
    weg: `Figur ${n1} hat ${n1} Gruppen mit je ${pb} Hölzchen, dazu 1 graues Hölzchen: ${rechnung(pb, n1)} = ${pb * n1} + 1 = ${H(fb, n1)}.`,
  }

  /* B2: der Term zu einer Folge, ohne Farben (die Gruppen muss man selbst sehen) */
  const b2: CheckInFrage = {
    id: 'k-b2',
    lernziel: B,
    text: 'Welcher Term passt zu dieser Folge?',
    reihe: { form: fa, bis: 3, gruppen: false, anzahl: false },
    wahl: wahl(z, `${pa}n+1`, [`${pa}n`, `${pa + 1}n+1`, `${pa}+n+1`, `n+${pa + 1}`]),
    weg: `Eine Gruppe hat ${pa} Hölzchen, und es sind n Gruppen: ${pa}n. Dazu kommt 1 graues Hölzchen: ${pa}n+1.`,
  }

  /* B3: den Term benutzen (andere Nummer als in B1) */
  const n3b = n1 === 5 ? 6 : 5
  const b3: CheckInFrage = {
    id: 'k-b3',
    lernziel: B,
    text: `Der Term ${pb}n+1 gehört zu dieser Folge. Wie viele Hölzchen hat Figur ${n3b}?`,
    reihe: { form: fb, bis: 3, gruppen: false, anzahl: false },
    zahl: H(fb, n3b),
    weg: `Für n kommt ${n3b}: ${pb} · ${n3b} + 1 = ${pb * n3b} + 1 = ${H(fb, n3b)}.`,
  }

  return [a1, b1, a2, b2, a3, b3]
}

const LERNKONTROLLE: Record<string, Partial<Record<Niveau, (z: Zufall) => CheckInFrage[]>>> = {
  'm6-1-figurenfolgen-terme': { leicht },
}

/** Die Fragen der Lernkontrolle (leer, wenn es dafür noch keine gibt) */
export const lernkontrolleFragen = (lektionId: string, niveau: Niveau, samen: number): CheckInFrage[] => LERNKONTROLLE[lektionId]?.[niveau]?.(zufallVon(samen)) ?? []
