/*
  Die Fragen des Check-Ins einer Lektion, pro Niveau. Der Check-In prüft, was man schon kann.
  Es gibt keine Hinweise, keine Erklärung und keine Rückmeldung während der Fragen.
  Jede Frage gehört zu einem Lernziel (Nummern aus lernziele.ts). Pro Niveau sind es andere Fragen:
  leicht = 4 Fragen, mittel = 5 Fragen, schwer = 6 Fragen.
*/
import type { CheckInFrage, CheckInRueckblick, Niveau } from './types'
import { hoelzchenAnzahl, hoelzchenPlaetze, hoelzchenZuwachs, type HoelzchenForm } from './hoelzchen'

const A = 'tv-figurenfolgen-weiter'
const B = 'tv-figurenfolgen-term'
const C = 'tv-terme-x'

/* Die Zahlen sind für jedes Kind und jeden Durchgang anders. Der «Samen» wird beim Starten gewürfelt und gespeichert,
   so sind die Fragen beim Zurückblättern und Neuladen gleich. */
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
const FORMEN: HoelzchenForm[] = ['quadrate', 'dreiecke', 'sechsecke']

const zeile = (w: number, n: number) => `Jede Figur hat ${w} Hölzchen mehr als die vorige. Figur ${n}: ${w} · ${n} + 1 = ${w * n + 1}.`

const mittel = (z: Zufall): CheckInFrage[] => {
  const formen = mische(z, FORMEN)
  const [f1, f2, f3] = formen
  const f4 = formen[zwischen(z, 0, 1)]
  /* 1. Figur legen (nicht zu gross, damit das Feld auf jedem Gerät Platz hat) */
  const n1 = zwischen(z, 5, 6)
  /* 2. Zahl für eine grosse Figur ausrechnen */
  const n2 = zwischen(z, 9, 14)
  /* 3. Den richtigen Term wählen. Falsch sind die typischen Fehler: das +1 vergessen, addieren statt malnehmen, die Klammer falsch setzen. */
  const w3 = hoelzchenZuwachs(f3)
  const antworten3 = mische(z, [`${w3}n+1`, `${w3}n`, `n+${w3}`, `${w3}(n+1)`])
  /* 4. Einen gegebenen Term einsetzen */
  const w4 = hoelzchenZuwachs(f4)
  const n4 = zwischen(z, 7, 12)
  /* 5. Eine Zahl für x einsetzen */
  const a5 = zwischen(z, 2, 5)
  const k5 = zwischen(z, 3, 9)
  /* 6. Aus einer Gleichung x berechnen (eine andere Zahl vor dem x als in Frage 5) */
  const a6 = mische(z, [2, 3, 4, 5].filter((x) => x !== a5))[0]
  const x6 = zwischen(z, 3, 9)
  const g6 = a6 * x6 + 1
  return [
    { id: 'm1', lernziel: A, text: `Lege Figur ${n1}.`, legen: true, folge: { form: f1, n: n1, zeige: [1, 2, 3] }, weg: zeile(hoelzchenZuwachs(f1), n1) },
    { id: 'm2', lernziel: A, text: `Wie viele Hölzchen hat Figur ${n2}?`, zahl: hoelzchenAnzahl(f2, n2), folge: { form: f2, n: n2, zeige: [1, 2, 3] }, weg: zeile(hoelzchenZuwachs(f2), n2) },
    {
      id: 'm3',
      lernziel: B,
      text: 'Welcher Term sagt, wie viele Hölzchen Figur n hat?',
      folge: { form: f3, n: 0, zeige: [1, 2, 3] },
      wahl: { antworten: antworten3, richtig: antworten3.indexOf(`${w3}n+1`) },
      weg: `Jede Figur hat ${w3} Hölzchen mehr als die vorige, und am Anfang kommt 1 Hölzchen dazu. Darum ist der Term ${w3}n+1.`,
    },
    { id: 'm4', lernziel: B, text: `Der Term ist ${w4}n+1. Wie viele Hölzchen hat Figur ${n4}?`, zahl: w4 * n4 + 1, folge: { form: f4, n: n4, zeige: [1, 2, 3] }, weg: `Für n setzt du ${n4} ein: ${w4} · ${n4} + 1 = ${w4 * n4} + 1 = ${w4 * n4 + 1}.` },
    { id: 'm5', lernziel: C, text: `Wie viel ist ${a5}x+1, wenn x = ${k5} ist?`, zahl: a5 * k5 + 1, weg: `Für x setzt du ${k5} ein: ${a5} · ${k5} + 1 = ${a5 * k5} + 1 = ${a5 * k5 + 1}.` },
    { id: 'm6', lernziel: C, text: `Eine Figur hat ${a6}x+1 Hölzchen. Es sind ${g6} Hölzchen. Wie gross ist x?`, zahl: x6, weg: `${a6}x+1 = ${g6}. Zuerst 1 abziehen: ${a6}x = ${g6 - 1}. Dann durch ${a6} teilen: x = ${x6}.` },
  ]
}

/* Leicht: nur Quadrate und Dreiecke, kleine Zahlen, keine Buchstaben. Nur die Lernziele A und B (je 2 Fragen). */
const leicht = (z: Zufall): CheckInFrage[] => {
  const [fa, fb] = mische(z, ['quadrate', 'dreiecke'] as HoelzchenForm[])
  const wa = hoelzchenZuwachs(fa)
  const wb = hoelzchenZuwachs(fb)
  /* 1. Figur legen */
  const n1 = zwischen(z, 4, 6)
  /* 2. Anzahl Hölzchen auswählen. Falsch: das +1 vergessen, die Figuren einzeln zählen, ein Hölzchen zu viel gerechnet. */
  const n2 = zwischen(z, 4, 8)
  const c2 = hoelzchenAnzahl(fb, n2)
  const zahlen2 = [c2, c2 - 1, (wb + 1) * n2, c2 + 2].sort((x, y) => x - y)
  /* 3. Wie viele kommen dazu? Falsch ist vor allem «eine ganze Figur» (4 bei Quadraten, 3 bei Dreiecken). */
  const zahlen3 = ['2', '3', '4', '5']
  /* 4. Die passende Rechnung für eine Figur auswählen */
  const n4 = zwischen(z, 5, 9)
  const r4 = `${wb} · ${n4} + 1`
  const antworten4 = mische(z, [r4, `${wb + 1} · ${n4}`, `${n4} + ${wb}`, `${wb} + ${n4} + 1`])
  return [
    { id: 'l1', lernziel: A, text: `Lege Figur ${n1}.`, legen: true, folge: { form: fa, n: n1, zeige: [1, 2, 3] }, weg: zeile(wa, n1) },
    {
      id: 'l2',
      lernziel: A,
      text: `Wie viele Hölzchen hat Figur ${n2}?`,
      folge: { form: fb, n: n2, zeige: [1, 2, 3] },
      wahl: { antworten: zahlen2.map(String), richtig: zahlen2.indexOf(c2) },
      weg: zeile(wb, n2),
    },
    {
      id: 'l3',
      lernziel: B,
      text: 'Wie viele Hölzchen kommen von einer Figur zur nächsten dazu?',
      folge: { form: fa, n: 0, zeige: [1, 2, 3] },
      wahl: { antworten: zahlen3, richtig: zahlen3.indexOf(String(wa)) },
      weg: `Von Figur 1 zu Figur 2 kommen ${wa} Hölzchen dazu: ${hoelzchenAnzahl(fa, 1)} + ${wa} = ${hoelzchenAnzahl(fa, 2)}. Das ist bei jeder neuen Figur so.`,
    },
    {
      id: 'l4',
      lernziel: B,
      text: `Welche Rechnung gibt die Hölzchen von Figur ${n4}?`,
      folge: { form: fb, n: 0, zeige: [1, 2, 3] },
      wahl: { antworten: antworten4, richtig: antworten4.indexOf(r4) },
      weg: `Figur ${n4} hat ${r4} = ${wb * n4} + 1 = ${wb * n4 + 1} Hölzchen. Zuerst malnehmen, dann 1 dazu.`,
    },
  ]
}

const CHECKIN: Record<string, Partial<Record<Niveau, (z: Zufall) => CheckInFrage[]>>> = {
  'm6-1-figurenfolgen-terme': { leicht, mittel },
}

/** Die Check-In-Fragen eines Niveaus für einen Samen (leer, wenn es dafür noch keinen Check-In gibt) */
export const checkInFragen = (lektionId: string, niveau: Niveau, samen: number): CheckInFrage[] => CHECKIN[lektionId]?.[niveau]?.(zufallVon(samen)) ?? []

/** Antwort «Weiss ich nicht»: zählt als nicht gekonnt */
export const WEISS_NICHT = 'weiss'

/** Eine Antwort ist ein Text: bei «legen» eine Reihe aus 0 und 1 (ein Zeichen pro Platz), bei «wahl» die Nummer, bei «zahl» die Zahl */
export function istRichtig(f: CheckInFrage, antwort: string | undefined): boolean {
  if (antwort === undefined || antwort === '') return false
  if (f.legen && f.folge) {
    const plaetze = hoelzchenPlaetze(f.folge.form, f.folge.n + 1)
    return plaetze.length === antwort.length && plaetze.every((p, i) => (antwort[i] === '1') === (p.fig <= f.folge!.n))
  }
  if (f.wahl) return Number(antwort) === f.wahl.richtig
  if (f.zahl !== undefined) {
    const z = Number(antwort.trim().replace(',', '.'))
    return Number.isFinite(z) && z === f.zahl
  }
  return false
}

/** Ob die Frage beantwortet ist (auch «Weiss ich nicht» zählt als Antwort). Beim Legen müssen Hölzchen liegen. */
export function istBeantwortet(f: CheckInFrage, antwort: string | undefined): boolean {
  if (antwort === undefined || antwort.trim() === '') return false
  if (antwort === WEISS_NICHT) return true
  return f.legen ? antwort.includes('1') : true
}

/** Was im Feedback zu einer Frage steht */
export function rueckblickVon(f: CheckInFrage, antwort: string | undefined): CheckInRueckblick {
  let deine = 'Nicht beantwortet'
  if (antwort === WEISS_NICHT) deine = 'Weiss ich nicht'
  else if (istBeantwortet(f, antwort)) {
    const a = antwort as string
    deine = f.legen ? `${a.split('1').length - 1} Hölzchen gelegt` : f.wahl ? (f.wahl.antworten[Number(a)] ?? a) : a.trim()
  }
  const figur = f.legen && f.folge ? { form: f.folge.form, n: f.folge.n } : undefined
  const richtig = f.legen && f.folge ? `Figur ${f.folge.n} hat ${hoelzchenAnzahl(f.folge.form, f.folge.n)} Hölzchen` : f.wahl ? f.wahl.antworten[f.wahl.richtig] : String(f.zahl)
  return { id: f.id, lernziel: f.lernziel, text: f.text, deine, richtig, weg: f.weg, ok: istRichtig(f, antwort), figur, frage: f, antwort: antwort ?? '' }
}
