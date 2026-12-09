/*
  Die Übung nach der Lernkontrolle («Üben»): endlos, der Computer wählt die Schwierigkeit wie im Solo-Modus.
  Pro Lernziel gibt es 3 Stufen (1 leicht, 2 mittel, 3 schwer). Alle Zahlen sind höchstens 20.
  Regel: 2 richtig hintereinander → eine Stufe höher. 2 falsch hintereinander → eine Stufe tiefer.
  4 richtig hintereinander auf Stufe 3 → «Du kannst das».
  «Richtig» heisst: gleich beim ersten Versuch richtig (ohne Tipp).
*/
import type { CheckInFrage, Erklaerung } from './types'
import { hoelzchenAnzahl, hoelzchenZuwachs, einNeuesWort, LEICHTE_FORMEN, TERM_FORMEN, type HoelzchenForm } from './hoelzchen'

const A = 'tv-figurenfolgen-weiter'
const B = 'tv-figurenfolgen-term'

export type UebungStufe = 1 | 2 | 3
export interface UebungStand {
  stufe: UebungStufe
  /** richtige Antworten hintereinander (auf dieser Stufe) */
  serie: number
  /** falsche Antworten hintereinander */
  fehler: number
  /** richtige Antworten hintereinander auf Stufe 3 */
  serie3: number
  /** wie viele Fragen schon dran waren */
  n: number
  /** Zufallszahl dieser Übung */
  samen: number
  /** Der Computer meint, das Kind kann es (4 richtig auf Stufe 3) */
  kann: boolean
}

/** Womit die Übung anfängt: wer in der Lernkontrolle «noch» hatte, startet leicht, wer «fast» hatte, mittel */
export const uebungStart = (ergebnis: 'gut' | 'fast' | 'noch' | undefined, samen: number): UebungStand => ({ stufe: ergebnis === 'fast' ? 2 : 1, serie: 0, fehler: 0, serie3: 0, n: 0, samen, kann: false })

/** Nach einer Antwort: neue Stufe und neue Serien */
export function uebungWeiter(s: UebungStand, richtig: boolean): UebungStand {
  let { stufe, serie, fehler, serie3 } = s
  if (richtig) {
    serie++
    fehler = 0
    serie3 = stufe === 3 ? serie3 + 1 : 0
    if (serie >= 2 && stufe < 3) {
      stufe = (stufe + 1) as UebungStufe
      serie = 0
    }
  } else {
    fehler++
    serie = 0
    serie3 = 0
    if (fehler >= 2 && stufe > 1) {
      stufe = (stufe - 1) as UebungStufe
      fehler = 0
    }
  }
  return { ...s, stufe, serie, fehler, serie3, n: s.n + 1, kann: s.kann || serie3 >= 4 }
}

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
const NBSP = ' '

/** Eine Übungsfrage ist eine Frage wie im Check-In, dazu Tipps und eine Erklärung */
export interface UebungsFrage extends CheckInFrage {
  uebung: { hinweise: string[]; erklaerung?: Erklaerung; art: number }
}

/** Wahlfrage mit 4 oder mehr Antworten: die richtige steht nach dem Mischen irgendwo, doppelte Antworten fallen weg */
const wahl = (z: Zufall, richtig: string, falsch: string[]) => {
  const alle = [richtig, ...falsch.filter((f, i) => f !== richtig && falsch.indexOf(f) === i)].slice(0, 4)
  const antworten = mische(z, alle)
  return { antworten, richtig: antworten.indexOf(richtig) }
}

/** Die Erklärung zur Figurenfolge (Karten mit Hölzchen-Bild) */
const erklaerungA = (form: HoelzchenForm): Erklaerung => {
  const w = hoelzchenZuwachs(form)
  return {
    schritte: [
      { titel: 'Figur 1', text: `Figur 1 hat ${H(form, 1)} Hölzchen.`, bild: null, hoelzchen: { form, figur: 1 } },
      { titel: 'Figur 2 entsteht', text: `Für ${einNeuesWort(form)} kommen ${w} Hölzchen dazu. Figur 2 hat ${H(form, 2)} Hölzchen.`, bild: null, hoelzchen: { form, figur: 2, neu: true } },
      { titel: 'Figur 3 entsteht', text: `Wieder kommen ${w} Hölzchen dazu. Es kommt jedes Mal gleich viel dazu. Figur 3 hat ${H(form, 3)} Hölzchen.`, bild: null, hoelzchen: { form, figur: 3, neu: true } },
    ],
    merkeTitel: 'Figurenfolge weiterführen',
    merkeBild: null,
    merkeHoelzchen: { form, reihe: [1, 2, 3] },
    merke: `Bei jeder neuen Figur kommt gleich viel dazu.\nHier sind es immer ${w} Hölzchen mehr.`,
    kontrolle: null,
  }
}

/** Die Erklärung zum Term (4 Karten mit Gruppen-Bild und Rechnung, am Ende der Merksatz) */
const erklaerungB = (form: HoelzchenForm): Erklaerung => {
  const w = hoelzchenZuwachs(form)
  const r = (n: number) => `${n} mal${NBSP}${w}, plus${NBSP}1`
  return {
    schritte: [
      { titel: 'Gruppen zählen', text: 'Figur 4 besteht aus 4 Gruppen. Jede Gruppe hat eine eigene Farbe. Dazu kommt 1 graues Hölzchen.', bild: null, hoelzchen: { form, figur: 4, gruppen: true, zaehlen: true } },
      { titel: 'Die Rechnung', text: `Jede Gruppe hat ${w} Hölzchen. 4 Gruppen sind 4 mal ${w}. Dazu kommt das graue Hölzchen: ${r(4)}. Das sind ${H(form, 4)} Hölzchen.`, bild: null, hoelzchen: { form, figur: 4, gruppen: true, zeilen: [`4 mal${NBSP}${w}`, 'plus 1', `= ${H(form, 4)}`] } },
      { titel: 'Für jede Figur', text: `Bei jeder Figur ist es dieselbe Rechnung. Nur die Zahl der Gruppen ändert sich. Für diese Zahl schreiben wir n. So entsteht der Term ${w}n+1.`, bild: null, hoelzchen: { form, reihe: [1, 2, 3], gruppen: true, beschriftung: [r(1), r(2), r(3)], zeilen: [`n mal${NBSP}${w}, plus${NBSP}1`, `${w}n+1`] } },
      { titel: 'Zahl einsetzen', text: `Wie viele Hölzchen hat Figur 6? Für n setzen wir 6 ein: ${r(6)}. Das sind ${H(form, 6)} Hölzchen.`, bild: null, hoelzchen: { form, ohneBild: true, zeilen: [`${w}n+1`, 'n = 6', r(6), `= ${H(form, 6)}`] } },
    ],
    merkeTitel: 'Term einer Figurenfolge',
    merkeBild: null,
    merkeHoelzchen: { form, ohneBild: true, zeilen: [`${w}n+1`] },
    merke: `Die Zahl vor dem n sagt, wie viele Hölzchen eine Gruppe hat: ${w}.\nDas +1 ist das graue Hölzchen.\nFür n setzt du die Nummer der Figur ein.`,
    kontrolle: null,
  }
}

type Erzeuger = (z: Zufall, nr: number) => UebungsFrage

const aForm = (z: Zufall) => LEICHTE_FORMEN[zwischen(z, 0, LEICHTE_FORMEN.length - 1)]
const bForm = (z: Zufall) => TERM_FORMEN[zwischen(z, 0, TERM_FORMEN.length - 1)]

/** Zahlenfolge mit Start s und Zuwachs d, die Zahl bei Figur n liegt höchstens bei 20 */
const folgeZahlen = (z: Zufall, n: number) => {
  const d = zwischen(z, 2, 3)
  const maxStart = 20 - (n - 1) * d
  const s = zwischen(z, 3, Math.max(3, Math.min(9, maxStart)))
  return { d, s }
}

const A_STUFEN: Record<UebungStufe, Erzeuger[]> = {
  1: [
    /* Figur legen */
    (z, nr) => {
      const f = aForm(z)
      const n = zwischen(z, 3, 4)
      return {
        id: `u${nr}`, lernziel: A, text: `Lege Figur ${n}.`, legen: true, folge: { form: f, n, zeige: Array.from({ length: n - 1 }, (_, i) => i + 1) },
        weg: `Figur ${n} hat ${H(f, n)} Hölzchen. Es kommen immer ${hoelzchenZuwachs(f)} dazu.`,
        uebung: { art: 1, hinweise: [`Wie viele Hölzchen kommen von Figur ${n - 2} zu Figur ${n - 1} dazu?`, `Figur ${n - 1} hat ${H(f, n - 1)} Hölzchen. Dazu kommen ${hoelzchenZuwachs(f)}.`], erklaerung: erklaerungA(f) },
      }
    },
    /* Wie viele Hölzchen hat Figur 4? */
    (z, nr) => {
      const f = aForm(z)
      return {
        id: `u${nr}`, lernziel: A, text: 'Wie viele Hölzchen hat Figur 4?', reihe: { form: f, bis: 3, anzahl: true, gesucht: 4 }, zahl: H(f, 4),
        weg: `Von Figur zu Figur kommen immer ${hoelzchenZuwachs(f)} Hölzchen dazu. Figur 3: ${H(f, 3)}, Figur 4: ${H(f, 4)}.`,
        uebung: { art: 2, hinweise: ['Wie viele Hölzchen kommen von einer Figur zur nächsten dazu?', `Figur 3 hat ${H(f, 3)} Hölzchen. Dazu kommen ${hoelzchenZuwachs(f)}.`], erklaerung: erklaerungA(f) },
      }
    },
    /* Wie viele kommen dazu? */
    (z, nr) => {
      const f = aForm(z)
      const w = hoelzchenZuwachs(f)
      return {
        id: `u${nr}`, lernziel: A, text: 'Wie viele Hölzchen kommen von Figur zu Figur dazu?', reihe: { form: f, bis: 3, anzahl: true }, wahl: wahl(z, String(w), [String(w + 1), String(w - 1), String(H(f, 2)), String(w + 2), String(H(f, 1))]),
        weg: `Von Figur zu Figur kommen immer ${w} Hölzchen dazu.`,
        uebung: { art: 3, hinweise: ['Vergleiche Figur 1 und Figur 2. Welche Hölzchen sind neu?', `Figur 1 hat ${H(f, 1)} Hölzchen, Figur 2 hat ${H(f, 2)}.`], erklaerung: erklaerungA(f) },
      }
    },
  ],
  2: [
    /* Figur 5 oder 6 */
    (z, nr) => {
      const f = aForm(z)
      const n = zwischen(z, 5, 6)
      return {
        id: `u${nr}`, lernziel: A, text: `Wie viele Hölzchen hat Figur ${n}?`, reihe: { form: f, bis: 3, anzahl: true, gesucht: n }, zahl: H(f, n),
        weg: `Von Figur zu Figur kommen immer ${hoelzchenZuwachs(f)} Hölzchen dazu. Figur 3: ${H(f, 3)}, Figur 4: ${H(f, 4)}, Figur 5: ${H(f, 5)}${n === 6 ? `, Figur 6: ${H(f, 6)}` : ''}.`,
        uebung: { art: 4, hinweise: ['Wie viele Hölzchen kommen von Figur zu Figur dazu?', `Figur 3 hat ${H(f, 3)} Hölzchen. Rechne Figur für Figur weiter.`], erklaerung: erklaerungA(f) },
      }
    },
    /* Zahlenfolge */
    (z, nr) => {
      const { d, s } = folgeZahlen(z, 5)
      const werte = [s, s + d, s + 2 * d]
      return {
        id: `u${nr}`, lernziel: A, text: 'Das ist eine Zahlenfolge. Welche Zahl steht bei Figur 5?', reihe: { form: 'quadrate', bis: 3, werte, gesucht: 5 }, zahl: s + 4 * d,
        weg: `Von Zahl zu Zahl kommen immer ${d} dazu: ${werte.join(', ')}, ${s + 3 * d}, ${s + 4 * d}.`,
        uebung: { art: 5, hinweise: ['Wie viel kommt von Zahl zu Zahl dazu?', `Figur 3: ${werte[2]}. Figur 4: ${werte[2] + d}. Und Figur 5?`], erklaerung: erklaerungA('quadrate') },
      }
    },
    /* Rückwärts */
    (z, nr) => {
      const f = aForm(z)
      const n = zwischen(z, 5, 6)
      return {
        id: `u${nr}`, lernziel: A, text: `Eine Figur hat ${H(f, n)} Hölzchen. Welche Figur ist das?`, reihe: { form: f, bis: 3, anzahl: true }, zahl: n,
        weg: `Figur 3 hat ${H(f, 3)}. Immer +${hoelzchenZuwachs(f)}: Figur 4 hat ${H(f, 4)}, Figur 5 hat ${H(f, 5)}${n === 6 ? `, Figur 6 hat ${H(f, 6)}` : ''}. Gesucht ist Figur ${n}.`,
        uebung: { art: 6, hinweise: [`Figur 3 hat ${H(f, 3)} Hölzchen. Rechne immer +${hoelzchenZuwachs(f)}, bis du ${H(f, n)} erreichst.`, `Figur 4: ${H(f, 4)}, Figur 5: ${H(f, 5)}. Wie geht es weiter?`], erklaerung: erklaerungA(f) },
      }
    },
  ],
  3: [
    /* Nur zwei Figuren zu sehen, eine weit weg */
    (z, nr) => {
      const f = aForm(z)
      const n = 6
      return {
        id: `u${nr}`, lernziel: A, text: `Wie viele Hölzchen hat Figur ${n}?`, reihe: { form: f, bis: 2, anzahl: true, gesucht: n }, zahl: H(f, n),
        weg: `Figur 2 hat ${H(f, 2)} Hölzchen. Von Figur 2 bis Figur ${n} sind es ${n - 2} Schritte mit je ${hoelzchenZuwachs(f)}: ${H(f, 2)} + ${n - 2} mal${NBSP}${hoelzchenZuwachs(f)} = ${H(f, n)}.`,
        uebung: { art: 7, hinweise: ['Wie viele Hölzchen kommen von Figur 1 zu Figur 2 dazu?', `Von Figur 2 bis Figur ${n} sind es ${n - 2} Schritte.`], erklaerung: erklaerungA(f) },
      }
    },
    /* Zahlenfolge, Figur 6 */
    (z, nr) => {
      const { d, s } = folgeZahlen(z, 6)
      const werte = [s, s + d, s + 2 * d]
      return {
        id: `u${nr}`, lernziel: A, text: 'Das ist eine Zahlenfolge. Welche Zahl steht bei Figur 6?', reihe: { form: 'quadrate', bis: 3, werte, gesucht: 6 }, zahl: s + 5 * d,
        weg: `Von Zahl zu Zahl kommen immer ${d} dazu: ${werte.join(', ')}, ${s + 3 * d}, ${s + 4 * d}, ${s + 5 * d}.`,
        uebung: { art: 8, hinweise: ['Wie viel kommt von Zahl zu Zahl dazu?', `Figur 3: ${werte[2]}. Figur 4: ${werte[2] + d}. Figur 5: ${werte[2] + 2 * d}. Und Figur 6?`], erklaerung: erklaerungA('quadrate') },
      }
    },
    /* Figur legen, nur zwei Figuren zu sehen */
    (z, nr) => {
      const f = aForm(z)
      return {
        id: `u${nr}`, lernziel: A, text: 'Lege Figur 5.', legen: true, folge: { form: f, n: 5, zeige: [1, 2] },
        weg: `Figur 5 hat ${H(f, 5)} Hölzchen. Von Figur 2 (${H(f, 2)}) kommen 3 Mal ${hoelzchenZuwachs(f)} dazu.`,
        uebung: { art: 9, hinweise: ['Wie viele Hölzchen kommen von Figur 1 zu Figur 2 dazu?', `Figur 2 hat ${H(f, 2)} Hölzchen. Bis Figur 5 sind es 3 Schritte.`], erklaerung: erklaerungA(f) },
      }
    },
    /* Rückwärts, Figur 6 oder 7 */
    (z, nr) => {
      const f = aForm(z)
      const n = 6
      return {
        id: `u${nr}`, lernziel: A, text: `Eine Figur hat ${H(f, n)} Hölzchen. Welche Figur ist das?`, reihe: { form: f, bis: 2, anzahl: true }, zahl: n,
        weg: `Figur 2 hat ${H(f, 2)}. Immer +${hoelzchenZuwachs(f)}. Figur ${n} hat ${H(f, n)}.`,
        uebung: { art: 10, hinweise: [`Wie viele Hölzchen kommen von Figur 1 zu Figur 2 dazu?`, `Rechne ab Figur 2 immer +${hoelzchenZuwachs(f)}, bis du ${H(f, n)} erreichst.`], erklaerung: erklaerungA(f) },
      }
    },
  ],
}

const rechnung = (n: number, w: number) => `${n} mal${NBSP}${w}, plus${NBSP}1`
const B_STUFEN: Record<UebungStufe, Erzeuger[]> = {
  1: [
    /* Gruppen zählen */
    (z, nr) => {
      const f = bForm(z)
      const n = zwischen(z, 4, 5)
      return {
        id: `u${nr}`, lernziel: B, text: `Wie viele Gruppen hat Figur ${n}?`, reihe: { form: f, bis: 3, gruppen: true, anzahl: false }, wahl: wahl(z, String(n), [String(n - 1), String(n + 1), String(hoelzchenZuwachs(f)), String(n + 2)]),
        weg: `Jede Figur hat so viele Gruppen, wie ihre Nummer sagt. Figur ${n} hat ${n} Gruppen.`,
        uebung: { art: 11, hinweise: ['Jede Farbe ist eine Gruppe. Wie viele Gruppen haben Figur 1, 2 und 3?', 'Figur 1: 1 Gruppe. Figur 2: 2 Gruppen. Figur 3: 3 Gruppen.'], erklaerung: erklaerungB(f) },
      }
    },
    /* Hölzchen pro Gruppe */
    (z, nr) => {
      const f = bForm(z)
      const w = hoelzchenZuwachs(f)
      return {
        id: `u${nr}`, lernziel: B, text: 'Wie viele Hölzchen hat eine Gruppe?', reihe: { form: f, bis: 3, gruppen: true, anzahl: false }, wahl: wahl(z, String(w), [String(w + 1), '1', String(2 * w), String(w - 1)]),
        weg: `Eine Gruppe hat ${w} Hölzchen. Das graue Hölzchen gehört zu keiner Gruppe.`,
        uebung: { art: 12, hinweise: ['Zähle die Hölzchen einer Farbe.', 'Das graue Hölzchen gehört nicht zu einer Gruppe.'], erklaerung: erklaerungB(f) },
      }
    },
    /* Rechnung ausrechnen */
    (z, nr) => {
      const f = bForm(z)
      const w = hoelzchenZuwachs(f)
      const n = zwischen(z, 4, 5)
      return {
        id: `u${nr}`, lernziel: B, text: `Figur ${n}: ${rechnung(n, w)}. Wie viele Hölzchen sind das?`, reihe: { form: f, bis: 3, anzahl: false }, zahl: w * n + 1,
        weg: `${n} mal ${w} ist ${w * n}. Plus 1 ist ${w * n + 1}.`,
        uebung: { art: 13, hinweise: [`Rechne zuerst ${n} mal ${w}.`, `${n} mal ${w} ist ${w * n}. Dazu kommt 1 graues Hölzchen.`], erklaerung: erklaerungB(f) },
      }
    },
  ],
  2: [
    /* Welche Rechnung, mit Farben */
    (z, nr) => {
      const f = bForm(z)
      const w = hoelzchenZuwachs(f)
      const n = zwischen(z, 5, 6)
      return {
        id: `u${nr}`, lernziel: B, text: `Welche Rechnung gibt die Hölzchen von Figur ${n}?`, reihe: { form: f, bis: 3, gruppen: true, anzahl: false },
        wahl: wahl(z, rechnung(n, w), [`${n} mal${NBSP}${w}`, `${n} plus ${w}, plus${NBSP}1`, `${n} mal${NBSP}${w + 1}, plus${NBSP}1`, `${n + 1} mal${NBSP}${w}, plus${NBSP}1`]),
        weg: `Figur ${n} hat ${n} Gruppen mit je ${w} Hölzchen, dazu 1 graues Hölzchen: ${rechnung(n, w)}.`,
        uebung: { art: 14, hinweise: ['Wie viele Gruppen hat die Figur? Wie viele Hölzchen hat eine Gruppe?', `Eine Gruppe hat ${w} Hölzchen. Dazu kommt 1 graues Hölzchen.`], erklaerung: erklaerungB(f) },
      }
    },
    /* Wie viele Hölzchen, mit Farben */
    (z, nr) => {
      const f = bForm(z)
      const n = zwischen(z, 5, 6)
      return {
        id: `u${nr}`, lernziel: B, text: `Wie viele Hölzchen hat Figur ${n}?`, reihe: { form: f, bis: 3, gruppen: true, anzahl: false, gesucht: n }, zahl: H(f, n),
        weg: `Figur ${n} hat ${n} Gruppen mit je ${hoelzchenZuwachs(f)} Hölzchen: ${rechnung(n, hoelzchenZuwachs(f))} = ${H(f, n)}.`,
        uebung: { art: 15, hinweise: ['Wie viele Gruppen hat Figur ' + n + '? Wie viele Hölzchen hat eine Gruppe?', `Rechne ${n} mal ${hoelzchenZuwachs(f)}. Dazu kommt das graue Hölzchen.`], erklaerung: erklaerungB(f) },
      }
    },
    /* Welche Rechnung, ohne Farben */
    (z, nr) => {
      const f = bForm(z)
      const w = hoelzchenZuwachs(f)
      const n = zwischen(z, 5, 6)
      return {
        id: `u${nr}`, lernziel: B, text: `Welche Rechnung gibt die Hölzchen von Figur ${n}?`, reihe: { form: f, bis: 3, gruppen: false, anzahl: false },
        wahl: wahl(z, rechnung(n, w), [`${n} mal${NBSP}${w}`, `${n} plus ${w}, plus${NBSP}1`, `${n} mal${NBSP}${w + 1}, plus${NBSP}1`, `${n + 1} mal${NBSP}${w}, plus${NBSP}1`]),
        weg: `Figur ${n} hat ${n} Gruppen mit je ${w} Hölzchen, dazu 1 graues Hölzchen: ${rechnung(n, w)}.`,
        uebung: { art: 16, hinweise: ['Suche die Gruppen selbst. Wie viele Hölzchen kommen von Figur zu Figur dazu?', `Eine Gruppe hat ${w} Hölzchen. Dazu kommt 1 Hölzchen am Anfang.`], erklaerung: erklaerungB(f) },
      }
    },
  ],
  3: [
    /* Welcher Term */
    (z, nr) => {
      const f = bForm(z)
      const w = hoelzchenZuwachs(f)
      return {
        id: `u${nr}`, lernziel: B, text: 'Welcher Term passt zu dieser Folge?', reihe: { form: f, bis: 3, gruppen: false, anzahl: false },
        wahl: wahl(z, `${w}n+1`, [`${w}n`, `${w + 1}n+1`, `${w}+n+1`, `n+${w + 1}`]),
        weg: `Eine Gruppe hat ${w} Hölzchen, und es sind n Gruppen: ${w}n. Dazu kommt 1 graues Hölzchen: ${w}n+1.`,
        uebung: { art: 17, hinweise: ['Wie viele Hölzchen hat eine Gruppe? Diese Zahl steht vor dem n.', `Es sind n Gruppen mit je ${w} Hölzchen: ${w}n. Dazu kommt 1 Hölzchen.`], erklaerung: erklaerungB(f) },
      }
    },
    /* Term einsetzen */
    (z, nr) => {
      const f = bForm(z)
      const w = hoelzchenZuwachs(f)
      const n = zwischen(z, 5, 6)
      return {
        id: `u${nr}`, lernziel: B, text: `Für eine Figurenfolge gilt der Term ${w}n+1. Wie viele Hölzchen hat Figur ${n}?`, zahl: H(f, n),
        weg: `Für n kommt ${n}: ${w} · ${n} + 1 = ${w * n} + 1 = ${H(f, n)}.`,
        uebung: { art: 18, hinweise: [`Setze für n die Zahl ${n} ein.`, `${w}n heisst ${w} mal ${n}. Dazu kommt + 1.`], erklaerung: erklaerungB(f) },
      }
    },
    /* Welche Figur zum Term */
    (z, nr) => {
      const f = bForm(z)
      const w = hoelzchenZuwachs(f)
      const n = zwischen(z, 5, 6)
      return {
        id: `u${nr}`, lernziel: B, text: `Für eine Figurenfolge gilt der Term ${w}n+1. Eine Figur hat ${H(f, n)} Hölzchen. Welche Figur ist das?`, zahl: n,
        weg: `Ohne das graue Hölzchen sind es ${H(f, n) - 1}. Das sind ${n} Gruppen mit je ${w}: ${w} · ${n} + 1 = ${H(f, n)}. Es ist Figur ${n}.`,
        uebung: { art: 19, hinweise: [`Ohne das +1 sind es ${H(f, n) - 1} Hölzchen. Wie viele Gruppen zu ${w} Hölzchen sind das?`, `Probiere ${w} mal 4, plus 1. Sind das zu wenig, probiere eine grössere Nummer.`], erklaerung: erklaerungB(f) },
      }
    },
  ],
}

const STUFEN: Record<string, Record<UebungStufe, Erzeuger[]>> = { [A]: A_STUFEN, [B]: B_STUFEN }

/** Die nächste Übungsfrage: zur Stufe passend, nie dieselbe Aufgabenart zweimal hintereinander */
export function uebungsFrage(lernzielId: string, stufe: UebungStufe, samen: number, nr: number, letzteArt?: number): UebungsFrage | null {
  const liste = STUFEN[lernzielId]?.[stufe]
  if (!liste) return null
  const z = zufallVon((samen + nr * 104729) % 2147483647 || 1)
  const start = zwischen(z, 0, liste.length - 1)
  for (let k = 0; k < liste.length; k++) {
    const frage = liste[(start + k) % liste.length](z, nr)
    if (frage.uebung.art !== letzteArt || liste.length === 1) return frage
  }
  return liste[start](z, nr)
}
