/*
  Die Fragen des Check-Ins einer Lektion, pro Niveau. Der Check-In prüft, was man schon kann.
  Es gibt keine Hinweise, keine Erklärung und keine Rückmeldung während der Fragen.
  Jede Frage gehört zu einem Lernziel (Nummern aus lernziele.ts). Pro Niveau sind es andere Fragen:
  leicht = 4 Fragen, mittel = 5 Fragen, schwer = 6 Fragen.
*/
import type { CheckInFrage, CheckInRueckblick, Niveau } from './types'
import { hoelzchenAnzahl, hoelzchenPlaetze, hoelzchenZuwachs, TERM_FORMEN, WEITER_FORMEN, type HoelzchenForm } from './hoelzchen'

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

/* Leicht (für C-Schüler): nur Quadrate und Dreiecke, alle Zahlen höchstens 20, keine Buchstaben, kurze Texte.
   Nur die Lernziele A und B, je 3 Fragen. Rechnungen stehen immer als Zeichen («4 ⋅ 3 + 1»), nie in Worten.
   Wahlfragen haben 4 Antworten. Jede falsche Antwort ist ein anderer typischer Fehler, keine ist auf den ersten Blick falsch.
   Reihenfolge: leicht anfangen, langsam steigen. Jede Person bekommt andere Aufgaben (Form, Figurnummern, Reihenfolge der Antworten). */
const leicht = (z: Zufall): CheckInFrage[] => {
  /* Jede Frage hat ihre eigene Folge, auch mit anderen Zahlen: Weiterführen (Frage 1 und 2) mit Treppe, Zickzack oder Rechtecken, Rechnung (Frage 3 und 4) mit Quadraten und Dreiecken */
  const [f1, f2, f5] = mische<HoelzchenForm>(z, WEITER_FORMEN)
  const [f3, f4] = mische<HoelzchenForm>(z, TERM_FORMEN)
  const f6 = f3 === f4 ? f3 : f4 === 'quadrate' ? 'dreiecke' : 'quadrate'
  const w1 = hoelzchenZuwachs(f1)
  const w2 = hoelzchenZuwachs(f2)
  const w3 = hoelzchenZuwachs(f3)
  const w4 = hoelzchenZuwachs(f4)
  const w5 = hoelzchenZuwachs(f5)
  /* 3 (Lernziel A). Zahlenfolge ohne Bild: Wie viele Hölzchen hat die nächste Figur? Falsch: eins zu wenig, eins zu viel, zwei zu viel */
  const zahlen5 = [1, 2, 3].map((k) => hoelzchenAnzahl(f5, k))
  const c5 = hoelzchenAnzahl(f5, 4)
  const letzte5 = zahlen5[2]
  const antworten5 = mische(z, [c5, c5 - 1, c5 + 1, c5 + 2])
  /* 6 (Lernziel B). Die Rechnung zu einer Figur mit gegebenen Gruppen. Falsch: das graue Hölzchen vergessen, plus statt mal, falsche Gruppenzahl */
  const w6 = hoelzchenZuwachs(f6)
  const n6 = zwischen(z, 3, 5)
  const richtig6 = `${n6}\u00a0⋅\u00a0${w6}\u00a0+\u00a01`
  const antworten6 = mische(z, [richtig6, `${n6}\u00a0⋅\u00a0${w6}`, `${n6}\u00a0+\u00a0${w6}\u00a0+\u00a01`, `${n6 - 1}\u00a0⋅\u00a0${w6}\u00a0+\u00a01`])
  /* 1. Figur legen (4 oder 5) */
  const n1 = zwischen(z, 4, 5)
  /* 2. Wie viele Hölzchen hat Figur 5 oder 6? Falsch: die Figur davor, die Figur danach, eins zu wenig */
  const n2 = zwischen(z, 5, 6)
  const c2 = hoelzchenAnzahl(f2, n2)
  const zahlen2 = mische(z, [c2, c2 - w2, c2 + w2, c2 - 1])
  /* 3. «n ⋅ w + 1» ausrechnen (n = 4 bis 6). Falsch: das +1 vergessen, plus statt mal, eine Gruppe zu viel */
  const n3 = zwischen(z, 4, 6)
  const r3 = w3 * n3 + 1
  const zahlen3 = mische(z, [r3, w3 * n3, n3 + w3 + 1, r3 + w3])
  /* 4. Welche Rechnung gehört zur Figur (Bild mit farbigen Gruppen)? Falsch: das graue Hölzchen vergessen, plus statt mal, falsche Gruppengrösse */
  const n4 = zwischen(z, 4, 5)
  const rechnung = (n: number, w: number, plus: boolean) => (plus ? `${n}\u00a0+\u00a0${w}\u00a0+\u00a01` : `${n}\u00a0⋅\u00a0${w}\u00a0+\u00a01`)
  const richtig4 = rechnung(n4, w4, false)
  const antworten4 = mische(z, [richtig4, `${n4}\u00a0⋅\u00a0${w4}`, rechnung(n4, w4, true), `${n4}\u00a0⋅\u00a0${w4 + 1}\u00a0+\u00a01`])
  return [
    { id: 'l1', lernziel: A, text: `Lege Figur ${n1}.`, legen: true, folge: { form: f1, n: n1, zeige: [1, 2, 3] }, weg: `Figur ${n1} hat ${hoelzchenAnzahl(f1, n1)} Hölzchen. Es kommen immer ${w1} dazu.` },
    {
      id: 'l2',
      lernziel: A,
      text: `Wie viele Hölzchen hat Figur ${n2}?`,
      folge: { form: f2, n: n2, zeige: [1, 2, 3] },
      wahl: { antworten: zahlen2.map(String), richtig: zahlen2.indexOf(c2) },
      weg: `Figur ${n2} hat ${c2}. Immer +${w2}.`,
    },
    {
      id: 'l5',
      lernziel: A,
      text: `Die Hölzchen einer Folge: ${zahlen5.join(', ')}, … Wie viele Hölzchen hat die nächste Figur?`,
      wahl: { antworten: antworten5.map(String), richtig: antworten5.indexOf(c5) },
      weg: `${zahlen5.join(' → ')}: immer +${w5}. Darum ${letzte5} + ${w5} = ${c5}.`,
    },
    {
      id: 'l3',
      lernziel: B,
      text: `Figur ${n3}: ${n3}\u00a0⋅\u00a0${w3}\u00a0+\u00a01. Wie viele Hölzchen sind das?`,
      folge: { form: f3, n: 0, zeige: [1, 2, 3] },
      wahl: { antworten: zahlen3.map(String), richtig: zahlen3.indexOf(r3) },
      weg: `${n3} ⋅ ${w3} = ${w3 * n3}. Dazu + 1 gibt ${r3}.`,
    },
    {
      id: 'l4',
      lernziel: B,
      text: `Welche Rechnung gibt die Hölzchen von Figur ${n4}?`,
      reihe: { form: f4, bis: 3, gruppen: true, anzahl: false },
      wahl: { antworten: antworten4, richtig: antworten4.indexOf(richtig4) },
      weg: `Figur ${n4} hat ${n4} Gruppen mit je ${w4} Hölzchen, dazu 1 graues Hölzchen: ${n4} ⋅ ${w4} + 1.`,
    },
    {
      id: 'l6',
      lernziel: B,
      text: `Figur ${n6} hat ${n6} Gruppen mit je ${w6} Hölzchen und 1 graues Hölzchen. Welche Rechnung passt?`,
      reihe: { form: f6, bis: 3, gruppen: true, anzahl: false },
      wahl: { antworten: antworten6, richtig: antworten6.indexOf(richtig6) },
      weg: `${n6} Gruppen mit je ${w6} Hölzchen: ${n6} ⋅ ${w6}. Dazu das graue Hölzchen: + 1.`,
    },
  ]
}

/* Schwer: kein Bild, Zahlen und Tabellen, ungewöhnliche Folgen (zum Beispiel 4n+3), Terme selber schreiben und vergleichen, Gleichungen. */
const schwer = (z: Zufall): CheckInFrage[] => {
  const werte = (d: number, c: number) => [1, 2, 3].map((n) => d * n + c)
  const aufzaehlung = (d: number, c: number) => {
    const [a, b, e] = werte(d, c)
    return `Figur 1 hat ${a} Hölzchen, Figur 2 hat ${b} und Figur 3 hat ${e}.`
  }
  /* 1. Weitergehen: eine grosse Figur ausrechnen */
  const d1 = zwischen(z, 3, 6)
  const c1 = zwischen(z, 2, 5)
  const n1 = zwischen(z, 8, 12)
  /* 2. Rückwärts: welche Figur hat so viele Hölzchen? */
  const d2 = zwischen(z, 3, 6)
  const c2 = zwischen(z, 2, 5)
  const k2 = zwischen(z, 12, 20)
  /* 3. Den Term selber schreiben */
  const d3 = zwischen(z, 3, 6)
  const c3 = zwischen(z, 1, 4)
  /* 4. Zwei Terme vergleichen. Richtig sind  dn+c  und  d(n−1)+(d+c);  falsch sind  dn+(d+c)  und  d(n−1)+c. */
  const d4 = zwischen(z, 3, 6)
  const c4 = zwischen(z, 2, 5)
  const annaRichtig = z() < 0.5
  const benRichtig = z() < 0.5
  const richtigerTerm = (stil: number) => (stil === 0 ? `${d4}n+${c4}` : `${d4}(n−1)+${d4 + c4}`)
  const falscherTerm = (stil: number) => (stil === 0 ? `${d4}n+${d4 + c4}` : `${d4}(n−1)+${c4}`)
  const annaStil = zwischen(z, 0, 1)
  const anna = annaRichtig ? richtigerTerm(annaStil) : falscherTerm(annaStil)
  const ben = benRichtig ? richtigerTerm(1 - annaStil) : falscherTerm(1 - annaStil)
  const antwort4 = annaRichtig && benRichtig ? 'Beide' : annaRichtig ? 'Nur Anna' : benRichtig ? 'Nur Ben' : 'Keiner'
  const antworten4 = mische(z, ['Nur Anna', 'Nur Ben', 'Beide', 'Keiner'])
  /* 5. Gleichung lösen */
  const d5 = zwischen(z, 3, 8)
  const c5 = zwischen(z, 2, 9)
  const x5 = zwischen(z, 12, 25)
  /* 6. Ab welcher Figur sind es mehr als 100 Hölzchen? */
  const d6 = zwischen(z, 4, 9)
  const c6 = zwischen(z, 1, 8)
  const x6 = Math.floor((100 - c6) / d6) + 1
  return [
    { id: 's1', lernziel: A, text: `${aufzaehlung(d1, c1)} Wie viele Hölzchen hat Figur ${n1}?`, zahl: d1 * n1 + c1, weg: `Von Figur zu Figur kommen ${d1} Hölzchen dazu. Figur 1 hat ${d1 + c1}, also ${c1} mehr als ${d1}. Figur ${n1}: ${d1} · ${n1} + ${c1} = ${d1 * n1 + c1}.` },
    { id: 's2', lernziel: A, text: `${aufzaehlung(d2, c2)} Welche Figur hat ${d2 * k2 + c2} Hölzchen?`, zahl: k2, weg: `Die Figur mit ${d2 * k2 + c2} Hölzchen: zuerst ${c2} abziehen, ${d2 * k2 + c2} − ${c2} = ${d2 * k2}. Dann durch ${d2} teilen: ${d2 * k2} : ${d2} = ${k2}.` },
    {
      id: 's3',
      lernziel: B,
      text: `Figur 2 hat ${2 * d3 + c3} Hölzchen, Figur 3 hat ${3 * d3 + c3} und Figur 4 hat ${4 * d3 + c3}. Schreibe einen Term für die Anzahl Hölzchen bei Figur n.`,
      term: { a: d3, b: c3, variable: 'n' },
      weg: `Es kommen ${d3} Hölzchen pro Figur dazu, also ${d3}n. Figur 1 hat ${d3 + c3}, das sind ${c3} mehr als ${d3}. Der Term ist ${d3}n+${c3}.`,
    },
    {
      id: 's4',
      lernziel: B,
      text: `Die Folge hat die Hölzchen ${werte(d4, c4).join(', ')}, … Anna schreibt den Term ${anna}. Ben schreibt den Term ${ben}. Wer hat recht?`,
      wahl: { antworten: antworten4, richtig: antworten4.indexOf(antwort4) },
      weg: `Der richtige Term ist ${d4}n+${c4}, denn Figur 1 hat ${d4 + c4}. ${d4}(n−1)+${d4 + c4} ist dasselbe: Man rechnet ${d4}n − ${d4} + ${d4 + c4} = ${d4}n+${c4}.`,
    },
    { id: 's5', lernziel: C, text: `${d5}x+${c5} = ${d5 * x5 + c5}. Wie gross ist x?`, zahl: x5, weg: `Zuerst ${c5} abziehen: ${d5}x = ${d5 * x5}. Dann durch ${d5} teilen: x = ${x5}.` },
    {
      id: 's6',
      lernziel: C,
      text: `Eine Figur hat ${d6}x+${c6} Hölzchen. Ab welcher Figur sind es mehr als 100 Hölzchen?`,
      zahl: x6,
      weg: `Figur ${x6 - 1} hat ${d6 * (x6 - 1) + c6} Hölzchen (nicht mehr als 100). Figur ${x6} hat ${d6 * x6 + c6} Hölzchen (mehr als 100).`,
    },
  ]
}

const CHECKIN: Record<string, Partial<Record<Niveau, (z: Zufall) => CheckInFrage[]>>> = {
  'm6-1-figurenfolgen-terme': { leicht, mittel, schwer },
}

/** Die Check-In-Fragen eines Niveaus für einen Samen (leer, wenn es dafür noch keinen Check-In gibt) */
export const checkInFragen = (lektionId: string, niveau: Niveau, samen: number): CheckInFrage[] => CHECKIN[lektionId]?.[niveau]?.(zufallVon(samen)) ?? []

/* Einen eingetippten Term auswerten (ohne eval). Erlaubt sind Zahlen, die Variable, + − · * und Klammern, auch «4n» und «4(n+1)». */
function termWert(text: string, variable: string, v: number): number | null {
  const t = text.toLowerCase().replace(/\s+/g, '').replace(/[·×]/g, '*').replace(/[−–]/g, '-').replace(/,/g, '.')
  if (!t || !new RegExp(`^[0-9${variable}+\\-*().]+$`).test(t)) return null
  const s = t.replace(new RegExp(`(\\d|\\)|${variable})(?=[${variable}(])`, 'g'), '$1*').replace(new RegExp(`(${variable}|\\))(?=\\d)`, 'g'), '$1*')
  let i = 0
  const ausdruck = (): number => {
    let w = produkt()
    while (s[i] === '+' || s[i] === '-') w = s[i++] === '+' ? w + produkt() : w - produkt()
    return w
  }
  const produkt = (): number => {
    let w = faktor()
    while (s[i] === '*') {
      i++
      w *= faktor()
    }
    return w
  }
  const faktor = (): number => {
    if (s[i] === '-') {
      i++
      return -faktor()
    }
    if (s[i] === '(') {
      i++
      const w = ausdruck()
      if (s[i++] !== ')') throw new Error('Klammer')
      return w
    }
    if (s[i] === variable) {
      i++
      return v
    }
    const m = /^\d+(\.\d+)?/.exec(s.slice(i))
    if (!m) throw new Error('Zahl')
    i += m[0].length
    return Number(m[0])
  }
  try {
    const w = ausdruck()
    return i === s.length && Number.isFinite(w) ? w : null
  } catch {
    return null
  }
}
const termStimmt = (text: string, f: NonNullable<CheckInFrage['term']>) => [1, 2, 3, 5, 8].every((v) => termWert(text, f.variable, v) === f.a * v + f.b)

/** Antwort «Weiss ich nicht»: zählt als nicht gekonnt */
export const WEISS_NICHT = 'weiss'

/** Eine Antwort ist ein Text: bei «legen» eine Reihe aus 0 und 1 (ein Zeichen pro Platz), bei «wahl» die Nummer, bei «zahl» die Zahl */
export function istRichtig(f: CheckInFrage, antwort: string | undefined): boolean {
  if (antwort === undefined || antwort === '') return false
  if (f.legen && f.folge) {
    const plaetze = hoelzchenPlaetze(f.folge.form, f.folge.n + 1)
    return plaetze.length === antwort.length && plaetze.every((p, i) => (antwort[i] === '1') === (p.fig <= f.folge!.n))
  }
  if (f.term) return termStimmt(antwort, f.term)
  if (f.wahl) return Number(antwort) === f.wahl.richtig
  if (f.zahl !== undefined) {
    const z = Number(antwort.trim().replace(',', '.'))
    return Number.isFinite(z) && z === f.zahl
  }
  return false
}

/** Die richtige Antwort als Text (für die Ansicht «Lehrperson») */
export function loesungVon(f: CheckInFrage): string {
  if (f.legen && f.folge) return hoelzchenPlaetze(f.folge.form, f.folge.n + 1).map((p) => (p.fig <= f.folge!.n ? '1' : '0')).join('')
  if (f.term) return `${f.term.a}${f.term.variable}+${f.term.b}`
  if (f.wahl) return String(f.wahl.richtig)
  return f.zahl !== undefined ? String(f.zahl) : ''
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
    deine = f.legen ? `${a.split('1').length - 1} Hölzchen gelegt` : f.term ? a.trim() : f.wahl ? (f.wahl.antworten[Number(a)] ?? a) : a.trim()
  }
  const figur = f.legen && f.folge ? { form: f.folge.form, n: f.folge.n } : undefined
  const richtig = f.legen && f.folge ? `Figur ${f.folge.n} hat ${hoelzchenAnzahl(f.folge.form, f.folge.n)} Hölzchen` : f.term ? `${f.term.a}${f.term.variable}+${f.term.b}` : f.wahl ? f.wahl.antworten[f.wahl.richtig] : String(f.zahl)
  return { id: f.id, lernziel: f.lernziel, text: f.text, deine, richtig, weg: f.weg, ok: istRichtig(f, antwort), figur, frage: f, antwort: antwort ?? '' }
}
