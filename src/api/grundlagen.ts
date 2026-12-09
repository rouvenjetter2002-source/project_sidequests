/* Die Grundlagen (Mini-Lektionen, Schritt für Schritt). Die Zahlen sind für jedes Kind anders (Samen). */
import { hoelzchenAnzahl, hoelzchenZuwachs } from './hoelzchen'
import type { GrundlageFolge, GrundlageSchritt, Haeppchen, Niveau } from './types'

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

type HForm = 'quadrate' | 'dreiecke' | 'sechsecke'
type FrageDazu = Extract<GrundlageSchritt, { art: 'frage' }>
type Legen = Extract<GrundlageSchritt, { art: 'legen' }>
type Zahl = Extract<GrundlageSchritt, { art: 'zahl' }>
type Luecken = Extract<GrundlageSchritt, { art: 'luecken' }>
const H = hoelzchenAnzahl
/** Erklär-Schritt in Häppchen: jeder Satz erscheint mit «Weiter», dazu wird im Bild etwas markiert */
const zeigenIn = (id: string, oben: string, haeppchen: Haeppchen[], folge: GrundlageFolge): GrundlageSchritt => ({ id, art: 'zeigen', oben, unten: haeppchen.map((h) => h.text).join(' '), folge, haeppchen })
const nochmalZeigen = (id: string, unten: string, folge: GrundlageFolge): GrundlageSchritt => ({ id, art: 'zeigen', oben: 'Schauen wir es noch einmal an.', unten, folge })

/** Frage «Wie viele Hölzchen kommen von Figur a zu Figur a+1 dazu?» mit den drei Antworten */
const frageDazu = (z: Zufall, id: string, form: HForm, a: number): FrageDazu => {
  const plus = hoelzchenZuwachs(form)
  return {
    id,
    art: 'frage',
    frage: `Wie viele Hölzchen kommen von Figur ${a} zu Figur ${a + 1} dazu?`,
    folge: { form, bis: a + 1 },
    optionen: mische(z, [
      { text: String(plus), richtig: true },
      { text: String(H(form, a)), richtig: false, warum: `So viele Hölzchen hat Figur ${a}.` },
      { text: String(H(form, a + 1)), richtig: false, warum: `So viele Hölzchen hat Figur ${a + 1} insgesamt.` },
    ]),
    hinweise: [`Vergleiche Figur ${a} und Figur ${a + 1}: Welche Hölzchen sind neu?`, 'Die neuen Hölzchen leuchten. Zähle sie.'],
    hinweisLeuchten: a + 1,
    richtigText: `Genau! Es kommen ${plus} Hölzchen dazu.`,
  }
}

/** «Stimmt das?»: eine Aussage über eine Figur, Antwort Ja oder Nein. Die ersten drei Figuren sind zu sehen, die Aussage betrifft eine weiter entfernte. */
const stimmtDas = (id: string, form: HForm, n: number, wahr: boolean, art: number): FrageDazu => {
  const plus = hoelzchenZuwachs(form)
  const richtig = H(form, n)
  /* Falsche Zahlen: die typischen Fehler */
  const falschWerte = [plus * n, H(form, n - 1), richtig - 1]
  const falsch = falschWerte[art % falschWerte.length]
  const behauptet = wahr ? richtig : falsch
  const weg = `Figur ${n} hat ${richtig} Hölzchen.`
  return {
    id,
    art: 'frage',
    frage: `Stimmt das? Figur ${n} hat ${behauptet} Hölzchen.`,
    folge: { form, bis: 3 },
    optionen: wahr
      ? [{ text: 'Ja', richtig: true }, { text: 'Nein', richtig: false, warum: `Doch, das stimmt: ${richtig} Hölzchen.` }]
      : [{ text: 'Ja', richtig: false, warum: `Nein. ${weg}` }, { text: 'Nein', richtig: true }],
    hinweise: [`Rechne zuerst aus, wie viele Hölzchen Figur ${n} hat.`, `Figur 3 hat ${H(form, 3)}. Immer +${plus}. Rechne weiter bis Figur ${n}.`],
    hinweisLeuchten: 3,
    richtigText: wahr ? `Ja, das stimmt: ${richtig} Hölzchen.` : `Richtig. ${weg}`,
  }
}

/** Figur t legen. «felder» = bis zu welcher Figur Plätze da sind: mehr als nötig, damit man selber entscheiden muss, wo man aufhört. */
const legenFigur = (id: string, form: HForm, t: number): Legen => {
  const plus = hoelzchenZuwachs(form)
  return {
    id,
    art: 'legen',
    frage: `Lege Figur ${t}. Es kommen wieder ${plus} Hölzchen dazu.`,
    folge: { form, bis: t - 1 },
    ziel: t,
    felder: t + 1,
    soll: 1,
    hinweise: ['Wie viele Hölzchen kommen von Figur zu Figur dazu?', `Figur ${t - 1} hat ${H(form, t - 1)} Hölzchen. Es kommen ${plus} dazu.`],
    richtigText: `Genau! Figur ${t} hat ${H(form, t)} Hölzchen.`,
  }
}

/** Figur legen, wenn nur die ersten drei Figuren zu sehen sind. Zwei Arten: «Lege Figur t» oder «Lege die Figur mit N Hölzchen». Es ist eine Figur mehr da, als man braucht. */
const legenFern = (id: string, form: HForm, t: number, nachZahl: boolean): Legen => {
  const plus = hoelzchenZuwachs(form)
  return {
    id,
    art: 'legen',
    frage: nachZahl ? `Lege die Figur mit ${H(form, t)} Hölzchen. Es kommen immer ${plus} dazu.` : `Lege Figur ${t}. Es kommen immer ${plus} Hölzchen dazu.`,
    folge: { form, bis: 3 },
    ziel: t,
    felder: t + 1,
    soll: 1,
    hinweise: nachZahl
      ? [`Figur 3: ${H(form, 3)}. Immer +${plus}. Bis ${H(form, t)}.`, `Figur 3: ${H(form, 3)}, Figur 4: ${H(form, 4)}, Figur 5: ${H(form, 5)} … Welche Figur hat ${H(form, t)}?`]
      : [`Figur 3 hat ${H(form, 3)} Hölzchen. Wie viele hat Figur 4?`, `Figur ${t - 1} hat ${H(form, t - 1)} Hölzchen. Es kommen ${plus} dazu.`],
    richtigText: `Genau! Figur ${t} hat ${H(form, t)} Hölzchen.`,
  }
}

/** Figur g ausrechnen: schwerer, darum nach einem Fehler dreimal hintereinander richtig nötig.
    «zeige»: wie viele Figuren gezeigt werden (kleiner als g − 1 = die gesuchte Figur liegt weiter weg, man muss selber weiterrechnen) */
const zahlFigur = (id: string, form: HForm, g: number, zeige: number = g - 1): Zahl => {
  const plus = hoelzchenZuwachs(form)
  const vorher = H(form, g - 1)
  const soll = H(form, g)
  const fern = zeige < g - 1
  const weg = fern ? `Figur ${g} hat ${soll} Hölzchen. Immer +${plus}.` : `Figur ${g} hat ${vorher} + ${plus} = ${soll} Hölzchen.`
  return {
    id,
    art: 'zahl',
    frage: `Wie viele Hölzchen hat Figur ${g}?`,
    folge: { form, bis: zeige, plus, gesucht: g },
    soll,
    hinweise: fern
      ? [`Figur ${zeige} hat ${H(form, zeige)} Hölzchen. Es kommen immer ${plus} dazu.`, `Figur ${zeige + 1} hat ${H(form, zeige + 1)}, Figur ${zeige + 2} hat ${H(form, zeige + 2)}. Rechne so weiter bis Figur ${g}.`]
      : [`Es kommen immer ${plus} Hölzchen dazu. Wie viele hat Figur ${g - 1}?`, `Rechne: ${vorher} + ${plus}.`],
    richtigText: `Genau! Figur ${g} hat ${soll} Hölzchen.`,
    falsch: fern
      ? [
          { wert: plus * g, text: `Das 1 Hölzchen vom Anfang fehlt. Figur ${g} hat ${soll}.` },
          { wert: vorher, text: `Das ist Figur ${g - 1}. Es kommen ${plus} dazu: ${soll}.` },
        ]
      : [
          { wert: vorher, text: `Das ist Figur ${g - 1}. Es kommen ${plus} dazu: ${soll}.` },
          { wert: plus, text: `Das kommt dazu. Dazu zählen die Hölzchen von Figur ${g - 1}: ${soll}.` },
        ],
    falschStandard: `Nicht ganz. ${weg}`,
  }
}

/** Zahlenfolge ohne Bilder: Start und Schritt werden pro Kind und Aufgabe gewürfelt (Zahlen bleiben unter 20) */
const zfZahlen = (z: Zufall) => {
  const d = zwischen(z, 2, 3)
  const s = d === 3 ? zwischen(z, 3, 5) : zwischen(z, 3, 9)
  return { d, s, werte: [s, s + d, s + 2 * d], soll: s + 5 * d }
}
/** Transfer: «Welche Zahl steht bei Figur 6?» bei einer reinen Zahlenfolge (nur 3 Zahlen sind gegeben, also muss man weiterrechnen) */
const zahlenfolge = (z: Zufall, id: string): Zahl => {
  const { d, werte, soll } = zfZahlen(z)
  return {
    id,
    art: 'zahl',
    frage: 'Das ist eine Zahlenfolge. Welche Zahl steht bei Figur 6?',
    folge: { form: 'quadrate', bis: 3, werte, plus: d, gesucht: 6 },
    soll,
    hinweise: ['Wie viel kommt von Zahl zu Zahl dazu?', `Figur 3: ${werte[2]}. Figur 4: ${werte[2] + d}. Figur 5: ${werte[2] + 2 * d}. Und Figur 6?`],
    richtigText: `Genau! Immer +${d}. Bei Figur 6 steht ${soll}.`,
    falsch: [
      { wert: werte[2] + d, text: `Das ist Figur 4. Rechne weiter bis Figur 6: ${soll}.` },
      { wert: werte[2] + 2 * d, text: `Das ist Figur 5. Noch einmal +${d}: ${soll}.` },
    ],
    falschStandard: `Nicht ganz. Immer +${d}: ${werte[2]}, ${werte[2] + d}, ${werte[2] + 2 * d}, ${soll}.`,
  }
}
/** Transfer (umgekehrt): Die Zahl der Hölzchen ist gegeben, gesucht ist die Nummer der Figur */
const welcheFigur = (id: string, form: HForm, n: number): Zahl => {
  const plus = hoelzchenZuwachs(form)
  return {
    id,
    art: 'zahl',
    frage: `Eine Figur hat ${H(form, n)} Hölzchen. Welche Figur ist das?`,
    folge: { form, bis: 3, plus, anzahl: true },
    soll: n,
    hinweise: [`Figur 3 hat ${H(form, 3)}. Rechne immer +${plus}, bis du ${H(form, n)} erreichst.`, `Figur 4: ${H(form, 4)}, Figur 5: ${H(form, 5)}, Figur 6: ${H(form, 6)}. Welche passt?`],
    richtigText: `Genau! Figur ${n} hat ${H(form, n)} Hölzchen.`,
    falsch: [
      { wert: n - 1, text: `Figur ${n - 1} hat ${H(form, n - 1)}. Eine Figur weiter sind es ${H(form, n)}: Figur ${n}.` },
      { wert: n + 1, text: `Figur ${n + 1} hat ${H(form, n + 1)}. Gesucht sind ${H(form, n)}: Figur ${n}.` },
      { wert: H(form, n), text: `Das ist die Zahl der Hölzchen. Gesucht ist die Nummer der Figur: ${n}.` },
    ],
    falschStandard: `Nicht ganz. Figur ${n} hat ${H(form, n)} Hölzchen.`,
  }
}

/** Tabelle ergänzen: einige Zahlen fehlen. «leer» = Stellen der fehlenden Zahlen (0 = Figur 1) */
const luecken = (id: string, form: HForm, n: number, leer: number[]): Luecken => {
  const plus = hoelzchenZuwachs(form)
  const zahlen = Array.from({ length: n }, (_, k) => H(form, k + 1))
  return {
    id,
    art: 'luecken',
    frage: 'Ergänze die Tabelle. Welche Zahlen fehlen?',
    folge: { form, bis: 0 },
    form,
    zahlen,
    leer,
    plus,
    hinweise: [`Es kommen immer ${plus} Hölzchen dazu. Rechne von Zahl zu Zahl.`, `Figur 1 hat ${zahlen[0]}, Figur 2 hat ${zahlen[1]}, Figur 3 hat ${zahlen[2]}. Jedes Mal ${plus} mehr.`],
    richtigText: `Genau! Jede Zahl ist ${plus} grösser als die davor.`,
  }
}

/** Figurenfolgen weiterführen und darstellen, leicht: 12 Schritte mit Hölzchen, am Ende ein Überblick.
    Jede Frage braucht mindestens zwei richtige Antworten mit neuen Beispielen. Die Formen (Quadrate, Dreiecke, Sechsecke) wechseln. */
const figurenWeiterLeicht = (z: Zufall): GrundlageSchritt[] => {
  /* Pro Kind: die Formen werden gemischt. «form» ist die der Erklärung am Anfang, die anderen kommen in den weiteren Beispielen. */
  const [form, form2] = mische<HForm>(z, ['quadrate', 'dreiecke'])
  const form3 = form
  const reihenfolge: HForm[] = [form2, form, form2]
  const plus = hoelzchenZuwachs(form)
  const plus2 = hoelzchenZuwachs(form2)
  const a1 = zwischen(z, 2, 3)

  /* Weitere Beispiele: jedes ist neu (andere Figurnummer, andere Form als das davor). Zuerst jede Nummer einmal, vom Leichten zum Schwereren,
     danach noch einmal mit vertauschten Formen. «ausser» ist die Nummer der Hauptfrage. */
  const nochmalReihe = (einleitung: GrundlageSchritt, nummern: number[], ausser: number, bau: (k: number, f: HForm, nr: number) => GrundlageSchritt): GrundlageSchritt[] => {
    const aus: GrundlageSchritt[] = [einleitung]
    const nrn = nummern.filter((n) => n !== ausser).sort((x, y) => x - y)
    let k = 0
    for (let runde = 0; runde < 2; runde++) {
      nrn.forEach((nr, j) => {
        k++
        aus.push(bau(k, reihenfolge[(j + runde) % 3], nr))
      })
    }
    return aus
  }

  const f1 = frageDazu(z, 'f1', form2, a1)
  f1.nochmal = nochmalReihe(
    nochmalZeigen('f1-z', `Von Figur 1 zu Figur 2 kommen ${plus} Hölzchen dazu. Von Figur 2 zu Figur 3 wieder ${plus}.`, { form, bis: 3, hell: 2 }),
    [1, 2, 3, 4],
    a1,
    (k, f, nr) => frageDazu(z, `f1-n${k}`, f, nr),
  )

  const t5 = zwischen(z, 4, 5)
  const l5 = legenFigur('l5', form2, t5)
  l5.nochmal = nochmalReihe(
    nochmalZeigen('l5-z', `Figur 3 hat ${H(form, 3)} Hölzchen. Es kommen ${plus} dazu. Figur 4 hat ${H(form, 4)} Hölzchen.`, { form, bis: 4, hell: 4 }),
    [3, 4, 5],
    t5,
    (k, f, nr) => legenFigur(`l5-n${k}`, f, nr),
  )

  const g7 = zwischen(z, 4, 5)
  const z7 = zahlFigur('z7', form, g7)
  z7.nochmal = nochmalReihe(
    nochmalZeigen('z7-z', `Figur 4 hat ${H(form2, 4)} Hölzchen. Es kommen ${plus2} dazu: ${H(form2, 4)} + ${plus2} = ${H(form2, 5)}.`, { form: form2, bis: 5, hell: 5, plus: plus2 }),
    [4, 5, 6],
    g7,
    (k, f, nr) => zahlFigur(`z7-n${k}`, f, nr, 3),
  )

  /* 8: Stimmt das? Wahr und falsch wechseln sich ab, damit man nicht raten kann */
  const wahr8 = z() < 0.5
  const n8 = zwischen(z, 4, 6)
  const s8 = stimmtDas('s8', form2, n8, wahr8, zwischen(z, 0, 2))
  s8.nochmal = nochmalReihe(
    nochmalZeigen('s8-z', `Du kannst auch rechnen. Figur 3 hat ${H(form3, 3)}. Dann immer +${hoelzchenZuwachs(form3)}.`, { form: form3, bis: 3, plus: hoelzchenZuwachs(form3), anzahl: true }),
    [4, 5, 6],
    n8,
    (k, f, nr) => stimmtDas(`s8-n${k}`, f, nr, k % 2 === 1 ? !wahr8 : wahr8, k + 1),
  )

  /* 9: Figur legen, wenn nur drei Figuren da sind. Es sind mehr Plätze da als nötig. */
  const t9 = 6
  const l9 = legenFern('l9', form2, t9, false)
  l9.nochmal = nochmalReihe(
    nochmalZeigen('l9-z', `Figur 3 hat ${H(form3, 3)} Hölzchen. Es kommen immer ${hoelzchenZuwachs(form3)} dazu. Figur 4 hat ${H(form3, 4)}, Figur 5 hat ${H(form3, 5)}.`, { form: form3, bis: 5, plus: hoelzchenZuwachs(form3), hell: 5 }),
    [4, 5, 6],
    t9,
    (k, f, nr) => legenFern(`l9-n${k}`, f, nr, k % 2 === 0),
  )

  /* 10: Eine weit entfernte Figur ausrechnen */
  const g10 = 6
  const z10 = zahlFigur('z10', form3, g10, 3)
  z10.nochmal = nochmalReihe(
    nochmalZeigen('z10-z', `Du musst nicht alle legen. Figur 3: ${H(form, 3)}. Dann immer +${plus}.`, { form, bis: 3, plus, anzahl: true }),
    [4, 5, 6],
    g10,
    (k, f, nr) => zahlFigur(`z10-n${k}`, f, nr, 3),
  )

  /* 11: Transfer. Eine reine Zahlenfolge und die umgekehrte Frage (die Zahl ist gegeben, die Figur gesucht) */
  const zf = zahlenfolge(z, 'zf')
  const zfBsp = zfZahlen(z)
  zf.nochmal = [
    nochmalZeigen('zf-z', `Von Zahl zu Zahl kommt immer gleich viel dazu. Hier: +${zfBsp.d}. Rechne weiter, Schritt für Schritt.`, { form: 'quadrate', bis: 3, werte: zfBsp.werte, plus: zfBsp.d }),
    zahlenfolge(z, 'zf-n1'),
    zahlenfolge(z, 'zf-n2'),
    zahlenfolge(z, 'zf-n3'),
  ]
  const nf = zwischen(z, 4, 6)
  const wf = welcheFigur('wf', form2, nf)
  wf.nochmal = nochmalReihe(
    nochmalZeigen('wf-z', `Figur 3 hat ${H(form, 3)} Hölzchen. Immer +${plus}. So findest du, bei welcher Figur du ankommst.`, { form, bis: 3, plus, anzahl: true }),
    [4, 5, 6],
    nf,
    (k, f, nr) => welcheFigur(`wf-n${k}`, f, nr),
  )

  /* 12: Tabelle ergänzen (die Erklärung der Tabelle steht direkt davor, in Schritt 11) */
  const luecken3 = (): number[] => mische(z, [3, 4, 5]).slice(0, 2).sort((x, y) => x - y)
  const t12 = luecken('t12', form, 5, luecken3())
  const tNochmal: GrundlageSchritt[] = [nochmalZeigen('t12-z', `Von Zahl zu Zahl immer +${plus2}. So findest du die fehlende Zahl.`, { form: form2, bis: 3, plus: plus2, anzahl: true })]
  for (let k = 1; k <= 4; k++) tNochmal.push(luecken(`t12-n${k}`, reihenfolge[k % 3], 5, luecken3()))
  t12.nochmal = tNochmal

  return [
    zeigenIn('g1', 'Eine Figurenfolge aus Hölzchen', [
      { text: 'Hier siehst du Figur 1.', folge: { bis: 1 } },
      { text: 'Daneben steht Figur 2.', folge: { bis: 2 } },
      { text: 'Und daneben Figur 3.', folge: { bis: 3 } },
      { text: 'Zusammen sind das eine Figurenfolge.', neu: true },
      { text: 'Jede Figur ist ein bisschen grösser als die davor.' },
      { text: 'Es kommen immer neue Hölzchen dazu.', folge: { hell: [2, 3] } },
      {
        text: 'Zähle die Hölzchen von Figur 3.',
        neu: true,
        folge: { fokus: [3], anzahl: false },
        folgeRichtig: { anzahl: true },
        eingabe: { soll: H(form, 3), einheit: 'Hölzchen', richtig: `Genau, Figur 3 hat ${H(form, 3)} Hölzchen.`, falsch: 'Nicht ganz. Zähle jedes einzelne Hölzchen von Figur 3.', loesung: `Figur 3 hat ${H(form, 3)} Hölzchen.` },
      },
    ], { form, bis: 1, platz: 3, anzahl: true }),
    zeigenIn('g2', 'Wie viele Hölzchen kommen dazu?', [
      { text: 'Vergleiche Figur 1 und Figur 2.', folge: { bis: 2, fokus: [1, 2] } },
      {
        text: 'Welche Hölzchen sind neu? Zähle sie.',
        neu: true,
        folge: { bis: 2, fokus: [1, 2] },
        folgeRichtig: { hell: 2 },
        eingabe: { soll: plus, einheit: 'neue Hölzchen', richtig: `Genau, es sind ${plus} neue Hölzchen.`, falsch: 'Nicht ganz. Zähle nur die Hölzchen, die bei Figur 2 dazugekommen sind.', loesung: `Es sind ${plus} neue Hölzchen. Sie leuchten.` },
      },
      {
        text: 'Jetzt vergleichst du Figur 2 und Figur 3.\nWie viele Hölzchen kommen dazu?',
        neu: true,
        folge: { bis: 3, fokus: [2, 3] },
        folgeRichtig: { hell: 3 },
        eingabe: { soll: plus, einheit: 'neue Hölzchen', richtig: `Genau, auch hier kommen ${plus} Hölzchen dazu.`, falsch: 'Nicht ganz. Zähle nur die Hölzchen, die bei Figur 3 dazugekommen sind.', loesung: `Es sind ${plus} neue Hölzchen. Sie leuchten.` },
      },
      { text: `Es kommen jedes Mal ${plus} Hölzchen dazu.`, neu: true, folge: { bis: 3, plus, hell: [2, 3], plusHell: true } },
      { text: 'Das ist die Regel der Figurenfolge.' },
      { text: 'Mit der Regel bestimmst du jede nächste Figur.' },
    ], { form, bis: 2, platz: 3, anzahl: true }),
    f1,
    zeigenIn('g6', 'Wie viele Hölzchen hat Figur 4?', [
      { text: `Figur 3 hat ${H(form, 3)} Hölzchen.`, folge: { bis: 3, fokus: [3] } },
      { text: `Bei Figur 4 kommen ${plus} Hölzchen dazu.`, folge: { bis: 4, fokus: [3, 4], hell: 4 } },
      {
        text: `Rechne ${H(form, 3)} + ${plus}.`,
        neu: true,
        folge: { bis: 4, fokus: [3, 4], hell: 4 },
        eingabe: { soll: H(form, 4), einheit: 'Hölzchen', richtig: `Genau: ${H(form, 3)} + ${plus} = ${H(form, 4)}. Figur 4 hat ${H(form, 4)} Hölzchen.`, falsch: `Nicht ganz. Figur 3 hat ${H(form, 3)}, dazu kommen ${plus}.`, loesung: `${H(form, 3)} + ${plus} = ${H(form, 4)}. Figur 4 hat ${H(form, 4)} Hölzchen.` },
      },
    ], { form, bis: 3, platz: 4, anzahl: true }),
    l5,
    z7,
    s8,
    zeigenIn('g9b', 'Eine Figur weit weg', [
      { text: 'Du musst nicht alle Figuren legen.' },
      { text: `Figur 3 hat ${H(form2, 3)} Hölzchen.`, folge: { fokus: [3] } },
      { text: `Von Figur zu Figur kommen immer ${plus2} dazu.`, folge: { hell: [2, 3], plusHell: true } },
      {
        text: `Wie viele Hölzchen hat Figur 4?\nRechne ${H(form2, 3)} + ${plus2}.`,
        neu: true,
        folge: { bis: 4, fokus: [3, 4] },
        folgeRichtig: { hell: 4 },
        eingabe: { soll: H(form2, 4), einheit: 'Hölzchen', richtig: `Genau: ${H(form2, 3)} + ${plus2} = ${H(form2, 4)}.`, falsch: `Nicht ganz. Figur 3 hat ${H(form2, 3)}, dazu kommen ${plus2}.`, loesung: `${H(form2, 3)} + ${plus2} = ${H(form2, 4)}. Figur 4 hat ${H(form2, 4)} Hölzchen.` },
      },
      {
        text: `Und Figur 5?\nRechne ${H(form2, 4)} + ${plus2}.`,
        neu: true,
        folge: { bis: 5, fokus: [4, 5] },
        folgeRichtig: { hell: 5 },
        eingabe: { soll: H(form2, 5), einheit: 'Hölzchen', richtig: `Genau: ${H(form2, 4)} + ${plus2} = ${H(form2, 5)}.`, falsch: `Nicht ganz. Figur 4 hat ${H(form2, 4)}, dazu kommen ${plus2}.`, loesung: `${H(form2, 4)} + ${plus2} = ${H(form2, 5)}. Figur 5 hat ${H(form2, 5)} Hölzchen.` },
      },
      { text: 'So rechnest du Schritt für Schritt weiter.', neu: true, folge: { bis: 5 } },
    ], { form: form2, bis: 3, platz: 5, plus: plus2, anzahl: true }),
    l9,
    z10,
    zf,
    wf,
    {
      id: 'g11',
      art: 'tabelle',
      oben: 'Eine Tabelle zeigt dasselbe wie die Bilder.',
      unten: `Oben steht die Figur. Darunter steht die Zahl der Hölzchen. Von Zahl zu Zahl kommen immer ${plus} dazu. Mit dieser Regel ergänzt du fehlende Zahlen. Das machst du gleich selbst.`,
      haeppchen: [
        { text: 'Oben steht die Figur.', mark: ['figur'] },
        { text: 'Darunter steht die Zahl der Hölzchen.', mark: ['zahl'] },
        { text: `Von Zahl zu Zahl kommen immer ${plus} dazu.`, neu: true, mark: ['dazu'] },
        { text: 'Mit dieser Regel ergänzt du fehlende Zahlen.' },
        { text: 'Das machst du gleich selbst.', neu: true },
      ],
      form,
      name: 'Hölzchen',
      zahlen: [1, 2, 3, 4, 5].map((n) => H(form, n)),
      plus,
    },
    t12,
    {
      id: 'ende',
      art: 'zeigen',
      oben: 'Geschafft! Das hast du gelernt:',
      blatt: 'tv-figurenfolgen-weiter',
      unten: 'Jetzt kannst du die Aufgaben machen.',
    },
  ]
}

/* ---------- Grundlage B (leicht): Figurenfolgen mit einer Rechnung beschreiben ----------
   Erklärt wie eine Lehrperson: erst die Frage stellen, dann gemeinsam entdecken (Gruppen im Bild), dann die Rechnung. */

type Frage = Extract<GrundlageSchritt, { art: 'frage' }>
const rechnungsText = (form: HForm, n: number) => `${hoelzchenZuwachs(form)} · ${n} + 1`
const gruppenBild = (form: HForm, bis = 3): GrundlageFolge => ({ form, bis, gruppen: true, anzahl: false })

/** Frage «Wie viele Gruppen hat Figur n?» */
const frageGruppen = (z: Zufall, id: string, form: HForm, n: number): Frage => {
  const d = hoelzchenZuwachs(form)
  return {
    id,
    art: 'frage',
    frage: `Wie viele Gruppen hat Figur ${n}?`,
    folge: gruppenBild(form),
    optionen: mische(z, [
      { text: String(n), richtig: true },
      { text: String(n - 1), richtig: false, warum: `Das ist Figur ${n - 1}. Es kommt eine Gruppe dazu.` },
      { text: String(n + 1), richtig: false, warum: `Eine zu viel. Figur ${n} hat ${n} Gruppen.` },
    ]),
    hinweise: ['Zähle die Gruppen bei den Figuren.', 'Figur 1: 1 Gruppe. Figur 2: 2 Gruppen. Figur 3: 3 Gruppen.'],
    hinweisLeuchten: 3,
    richtigText: `Genau! Figur ${n} hat ${n} Gruppen. Jede Gruppe hat ${d} Hölzchen.`,
  }
}

/** Frage «Welche Rechnung gibt die Hölzchen von Figur n?» (gruppen = Bild mit Farben) */
const frageRechnung = (z: Zufall, id: string, form: HForm, n: number, gruppen: boolean): Frage => {
  const d = hoelzchenZuwachs(form)
  const richtig = rechnungsText(form, n)
  return {
    id,
    art: 'frage',
    frage: `Welche Rechnung gibt die Hölzchen von Figur ${n}?`,
    folge: { ...gruppenBild(form), gruppen },
    optionen: mische(z, [
      { text: richtig, richtig: true },
      { text: `${d + 1} · ${n}`, richtig: false, warum: `Das graue Hölzchen gibt es nur einmal, es wird nicht mit gezählt. Richtig ist ${richtig}.` },
      { text: `${d} + ${n} + 1`, richtig: false, warum: `Es sind ${n} Gruppen mit je ${d} Hölzchen: ${d} mal ${n}, nicht ${d} plus ${n}. Richtig ist ${richtig}.` },
    ]),
    hinweise: ['Wie viele Gruppen hat die Figur? Wie viele Hölzchen hat eine Gruppe?', `Eine Gruppe hat ${d} Hölzchen, und es sind ${n} Gruppen: ${d} · ${n}. Dazu 1 graues Hölzchen: + 1.`],
    hinweisLeuchten: 3,
    richtigText: `Genau! ${richtig} = ${d * n} + 1 = ${hoelzchenAnzahl(form, n)} Hölzchen.`,
  }
}

/** Zahl: Hölzchen von Figur g mit der Rechnung ausrechnen */
const zahlRechnung = (id: string, form: HForm, g: number, gruppen: boolean): Zahl => {
  const d = hoelzchenZuwachs(form)
  const soll = hoelzchenAnzahl(form, g)
  const weg = `${rechnungsText(form, g)} = ${d * g} + 1 = ${soll}. Zuerst malnehmen, dann 1 dazu.`
  return {
    id,
    art: 'zahl',
    frage: `Wie viele Hölzchen hat Figur ${g}?`,
    folge: { ...gruppenBild(form), gruppen, gesucht: g },
    soll,
    hinweise: ['Wie viele Gruppen? Wie viele Hölzchen pro Gruppe?', `Eine Gruppe hat ${d} Hölzchen, und es sind ${g} Gruppen. Rechne ${d} · ${g}. Dann + 1.`],
    richtigText: `Genau! Figur ${g} hat ${soll} Hölzchen.`,
    falsch: [
      { wert: d * g, text: `Das graue Hölzchen fehlt. ${weg}` },
      { wert: (d + 1) * g, text: `Das graue Hölzchen gibt es nur einmal. ${weg}` },
    ],
    falschStandard: `Nicht ganz. ${weg}`,
  }
}

/** «Wie viele Hölzchen kommen von einer Figur zur nächsten dazu?» */
const frageDazuGruppe = (z: Zufall, id: string, form: HForm): Frage => {
  const d = hoelzchenZuwachs(form)
  return {
    id,
    art: 'frage',
    frage: 'Wie viele Hölzchen kommen von einer Figur zur nächsten dazu?',
    folge: gruppenBild(form),
    optionen: mische(z, [
      { text: String(d), richtig: true },
      { text: String(d + 1), richtig: false, warum: `Das graue Hölzchen gibt es nur einmal. Es kommt eine Gruppe dazu: ${d}.` },
      { text: '1', richtig: false, warum: `Es kommt eine ganze Gruppe dazu: ${d} Hölzchen.` },
    ]),
    hinweise: ['Vergleiche Figur 1 und 2: Was ist neu?', 'Das Neue ist eine Gruppe. Zähle ihre Hölzchen.'],
    hinweisLeuchten: 3,
    richtigText: `Genau! Es kommt eine Gruppe dazu: ${d} Hölzchen. Darum steht die ${d} vor dem Mal.`,
  }
}

/** «Stimmt das?» mit einer Rechnung */
const stimmtRechnung = (id: string, form: HForm, n: number, wahr: boolean, art: number): Frage => {
  const d = hoelzchenZuwachs(form)
  const richtig = hoelzchenAnzahl(form, n)
  const weg = `${rechnungsText(form, n)} = ${d * n} + 1 = ${richtig}.`
  const falschRechnung = art % 2 === 0 ? { r: `${d} · ${n}`, w: d * n } : { r: `${d + 1} · ${n}`, w: (d + 1) * n }
  const behauptung = wahr ? `${rechnungsText(form, n)} = ${richtig}` : `${falschRechnung.r} = ${falschRechnung.w}`
  const grund = art % 2 === 0 ? 'Das graue Hölzchen fehlt.' : 'Das graue Hölzchen gibt es nur einmal.'
  return {
    id,
    art: 'frage',
    frage: `Stimmt das? Figur ${n} hat ${behauptung} Hölzchen.`,
    folge: { form, bis: 3, anzahl: false },
    optionen: wahr
      ? [{ text: 'Ja', richtig: true }, { text: 'Nein', richtig: false, warum: `Doch, das stimmt. ${weg}` }]
      : [{ text: 'Ja', richtig: false, warum: `Nein. ${grund} Richtig: ${weg}` }, { text: 'Nein', richtig: true }],
    hinweise: [`${n} Gruppen, je ${d} Hölzchen. Dazu 1 graues Hölzchen.`, `Die richtige Rechnung ist ${rechnungsText(form, n)}. Vergleiche.`],
    hinweisLeuchten: 3,
    richtigText: wahr ? `Ja, das stimmt. ${weg}` : `Richtig. ${grund} Es ist ${weg}`,
  }
}

/** Der Term einer Figurenfolge: «Hölzchen pro Gruppe, mal Nummer der Figur, plus 1». Ohne Malzeichen: 3n+1 */
const termText = (form: HForm) => `${hoelzchenZuwachs(form)}n+1`

/** Transfer: «Welcher Term passt zur Folge?» (gruppen = Bild mit Farben, sonst Bild ohne Farben: man muss die Gruppen selber sehen) */
const frageTerm = (z: Zufall, id: string, form: HForm, gruppen: boolean): Frage => {
  const d = hoelzchenZuwachs(form)
  const richtig = termText(form)
  return {
    id,
    art: 'frage',
    frage: 'Welcher Term passt zu dieser Folge?',
    folge: { ...gruppenBild(form), gruppen },
    optionen: mische(z, [
      { text: richtig, richtig: true },
      { text: `${d}n`, richtig: false, warum: `Das graue Hölzchen fehlt. Es gibt es einmal, darum + 1. Richtig ist ${richtig}.` },
      { text: `${d}+n+1`, richtig: false, warum: `Eine Gruppe hat ${d} Hölzchen, und es sind n Gruppen: ${d} mal n, also ${d}n. Richtig ist ${richtig}.` },
    ]),
    hinweise: [`Wie viele Hölzchen hat eine Gruppe? Diese Zahl steht vor dem n.`, `Es sind n Gruppen mit je ${d} Hölzchen: ${d}n. Dazu kommt 1 graues Hölzchen: +1.`],
    hinweisLeuchten: 3,
    richtigText: `Genau! Figur n hat ${richtig} Hölzchen.`,
  }
}

/** Transfer: Den Term benutzen. Für n wird eine Zahl eingesetzt. */
const zahlTerm = (id: string, form: HForm, n: number): Zahl => {
  const d = hoelzchenZuwachs(form)
  const soll = hoelzchenAnzahl(form, n)
  const weg = `Für n kommt ${n}: ${d} · ${n} + 1 = ${d * n} + 1 = ${soll}.`
  return {
    id,
    art: 'zahl',
    frage: `Der Term ${termText(form)} gehört zu dieser Folge. Wie viele Hölzchen hat Figur ${n}?`,
    folge: { ...gruppenBild(form), gruppen: false },
    soll,
    hinweise: [`Setze für n die Zahl ${n} ein.`, `${d}n heisst ${d} mal ${n}. Dazu kommt + 1.`],
    richtigText: `Genau! ${weg}`,
    falsch: [
      { wert: d * n, text: `Das +1 fehlt. ${weg}` },
      { wert: d + n + 1, text: `${d}n heisst ${d} mal ${n}, nicht ${d} plus ${n}. ${weg}` },
    ],
    falschStandard: `Nicht ganz. ${weg}`,
  }
}

const tabelleRechnung = (id: string, form: HForm, leer: number[]): Luecken => {
  const l = luecken(id, form, 5, leer)
  l.rechnung = true
  l.hinweise = ['Rechne die Rechnung aus: zuerst malnehmen, dann + 1.', `Zum Beispiel Figur 1: ${rechnungsText(form, 1)} = ${H(form, 1)}.`]
  l.richtigText = 'Genau! Die Rechnung gibt dir die Zahl.'
  return l
}

const figurenTermLeicht = (z: Zufall): GrundlageSchritt[] => {
  const [form, form2] = mische<HForm>(z, ['quadrate', 'dreiecke'])
  const form3 = form
  const reihenfolge: HForm[] = [form2, form, form2]
  const d = hoelzchenZuwachs(form)

  /* Weitere Beispiele nach einem Fehler: andere Figurnummer, andere Form (zuerst Erklärung, dann neue Aufgaben) */
  const reihe = (einleitung: GrundlageSchritt, nummern: number[], ausser: number, bau: (k: number, f: HForm, nr: number) => GrundlageSchritt): GrundlageSchritt[] => {
    const aus: GrundlageSchritt[] = [einleitung]
    const nrn = nummern.filter((n) => n !== ausser).sort((x, y) => x - y)
    let k = 0
    for (let runde = 0; runde < 2; runde++) {
      nrn.forEach((nr, j) => {
        k++
        aus.push(bau(k, reihenfolge[(j + runde) % 3], nr))
      })
    }
    return aus
  }
  const erklaerung = (id: string, f: HForm, unten: string): GrundlageSchritt => nochmalZeigen(id, unten, gruppenBild(f))
  const d2 = hoelzchenZuwachs(form2)
  const d3 = hoelzchenZuwachs(form3)

  const n3 = zwischen(z, 4, 5)
  const f3 = frageGruppen(z, 'f3', form2, n3)
  f3.nochmal = reihe(
    erklaerung('f3-z', form, `Jede Farbe ist eine Gruppe mit ${d3} Hölzchen. Figur 3 hat 3 Gruppen. Das graue Hölzchen gehört zu keiner Gruppe, es gibt es nur einmal.`),
    [3, 4, 5, 6],
    n3,
    (k, f, nr) => frageGruppen(z, `f3-n${k}`, f, nr),
  )

  const n4 = zwischen(z, 5, 6)
  const f4 = frageRechnung(z, 'f4', form, n4, true)
  f4.nochmal = reihe(
    erklaerung('f4-z', form2, `Figur 3 hat 3 Gruppen, jede mit ${d2} Hölzchen: ${d2} · 3. Dazu das graue Hölzchen: ${rechnungsText(form2, 3)}.`),
    [3, 4, 5, 6],
    n4,
    (k, f, nr) => frageRechnung(z, `f4-n${k}`, f, nr, k % 2 === 1),
  )

  const n5 = n4 === 6 ? 5 : 6
  const f5 = frageRechnung(z, 'f5', form2, n5, false)
  f5.nochmal = reihe(
    erklaerung('f5-z', form3, `Figur 4 hat 4 Gruppen, jede mit ${d3} Hölzchen: ${d3} · 4. Dazu das graue Hölzchen: ${rechnungsText(form3, 4)}.`),
    [3, 4, 5, 6],
    n5,
    (k, f, nr) => frageRechnung(z, `f5-n${k}`, f, nr, false),
  )

  const g6 = zwischen(z, 5, 6)
  const z6 = zahlRechnung('z6', form3, g6, true)
  z6.nochmal = reihe(
    erklaerung('z6-z', form, `Beispiel Figur 3: ${rechnungsText(form, 3)}. Zuerst ${d} · 3 = ${d * 3}. Dann + 1 = ${H(form, 3)}.`),
    [3, 4, 5, 6],
    g6,
    (k, f, nr) => zahlRechnung(`z6-n${k}`, f, nr, k % 2 === 1),
  )

  const f7 = frageDazuGruppe(z, 'f7', form2)
  f7.nochmal = reihe(
    erklaerung('f7-z', form3, `Bei Figur 2 ist eine Gruppe neu: ${d3} Hölzchen. So ist es bei jeder neuen Figur. Darum steht die ${d3} vor dem Mal.`),
    [1],
    0,
    (k, f) => frageDazuGruppe(z, `f7-n${k}`, f),
  ).slice(0, 4)

  const wahr8 = z() < 0.5
  const n8 = 5
  const s8 = stimmtRechnung('s8', form3, n8, wahr8, zwischen(z, 0, 1))
  s8.nochmal = reihe(
    erklaerung('s8-z', form, `So prüfst du es: Rechne selbst aus und vergleiche mit der Zahl. Figur 3: ${rechnungsText(form, 3)} = ${d * 3} + 1 = ${H(form, 3)}. Ohne das + 1 käme ${d * 3} heraus, und das wäre falsch.`),
    [3, 4, 5],
    n8,
    (k, f, nr) => stimmtRechnung(`s8-n${k}`, f, nr, k % 2 === 1 ? !wahr8 : wahr8, k),
  )

  const z9 = zahlRechnung('z9', form2, 6, false)
  z9.nochmal = reihe(
    erklaerung('z9-z', form, `Beispiel Figur 4: ${rechnungsText(form, 4)}. Zuerst ${d} · 4 = ${d * 4}. Dann + 1 = ${H(form, 4)}.`),
    [3, 4, 5, 6],
    6,
    (k, f, nr) => zahlRechnung(`z9-n${k}`, f, nr, false),
  )

  /* Term: erst die Aufgabe mit Bild (andere Form), dann einsetzen, dann noch eine Folge ohne farbiges Bild */
  const f12 = frageTerm(z, 'f12', form2, true)
  f12.nochmal = [
    erklaerung('f12-z', form, `Eine Gruppe hat ${d3} Hölzchen, und es sind n Gruppen: ${d3}n. Dazu kommt das graue Hölzchen: ${termText(form)}.`),
    frageTerm(z, 'f12-n1', form, true),
    frageTerm(z, 'f12-n2', form2, true),
    frageTerm(z, 'f12-n3', form, true),
  ]
  const n13 = zwischen(z, 5, 6)
  const z13 = zahlTerm('z13', form2, n13)
  z13.nochmal = [
    erklaerung('z13-z', form, `Setze für n die Zahl ein. Figur 4 und ${termText(form)}: ${d3} · 4 + 1 = ${d3 * 4} + 1 = ${H(form, 4)}.`),
    zahlTerm('z13-n1', form, n13 === 5 ? 6 : 5),
    zahlTerm('z13-n2', form2, n13 === 5 ? 6 : 5),
    zahlTerm('z13-n3', form, n13),
  ]
  const f14 = frageTerm(z, 'f14', form, false)
  f14.nochmal = [
    erklaerung('f14-z', form2, `Suche die Gruppen im Bild. Eine Gruppe hat ${d2} Hölzchen. Der Term heisst ${termText(form2)}.`),
    frageTerm(z, 'f14-n1', form2, false),
    frageTerm(z, 'f14-n2', form, false),
    frageTerm(z, 'f14-n3', form2, false),
  ]

  const luecken2 = (): number[] => mische(z, [2, 3, 4]).slice(0, 2).sort((x, y) => x - y)
  const t10 = tabelleRechnung('t10', form2, luecken2())
  t10.nochmal = [
    nochmalZeigen('t10-z', 'In der Tabelle steht zu jeder Figur die Rechnung. Rechne sie aus.', gruppenBild(form3)),
    ...[1, 2, 3].map((k) => tabelleRechnung(`t10-n${k}`, reihenfolge[k % 3], luecken2())),
  ]

  return [
    zeigenIn('g1', 'Wie viele Hölzchen hat Figur 6?', [
      { text: 'Gesucht ist Figur 6.', folge: { frageHell: true } },
      { text: `Du kannst immer +${d} rechnen.`, folge: { plusHell: true } },
      { text: 'Das dauert aber lange.', folge: { plusHell: true } },
      { text: 'Es gibt einen schnelleren Weg.', neu: true, folge: {} },
      { text: 'Den lernst du jetzt kennen.' },
    ], { form, bis: 3, plus: d, anzahl: true, gesucht: 6 }),
    zeigenIn('g2', 'Wie ist Figur 3 gebaut?', [
      { text: 'Hier siehst du Figur 3.', folge: { fokus: [3] } },
      { text: 'Am Anfang steht ein graues Hölzchen.', neu: true, folge: { fokus: [3], grau: true } },
      { text: `Dann folgt eine Gruppe aus ${d} Hölzchen.`, neu: true, folge: { fokus: [3], gruppe: [1] } },
      { text: 'Dann noch eine Gruppe.', neu: true, folge: { fokus: [3], gruppe: [2] } },
      { text: 'Und noch eine.', neu: true, folge: { fokus: [3], gruppe: [3] } },
      {
        text: 'Wie viele Gruppen hat Figur 3?',
        neu: true,
        folge: { fokus: [3] },
        folgeRichtig: { gruppe: [1, 2, 3] },
        eingabe: { soll: 3, einheit: 'Gruppen', richtig: 'Genau, Figur 3 hat 3 Gruppen.', falsch: 'Nicht ganz. Jede Farbe ist eine Gruppe. Zähle die Farben.', loesung: 'Figur 3 hat 3 Gruppen. Jede Farbe ist eine Gruppe.' },
      },
      {
        text: 'Wie viele Hölzchen hat eine Gruppe?',
        neu: true,
        folge: { fokus: [3], gruppe: [1] },
        eingabe: { soll: d, einheit: 'Hölzchen', richtig: `Genau, jede Gruppe hat ${d} Hölzchen.`, falsch: 'Nicht ganz. Zähle die Hölzchen einer Farbe.', loesung: `Eine Gruppe hat ${d} Hölzchen.` },
      },
      { text: `Das ist wie 3 Schachteln mit je ${d} Stiften und 1 Stift extra.`, neu: true, folge: { fokus: [3], gruppe: [1, 2, 3], grau: true } },
    ], gruppenBild(form)),
    zeigenIn('g2b', 'Wie viele Hölzchen hat Figur 4?', [
      { text: 'Figur 4 hat 4 Gruppen.', folge: { fokus: [4], gruppe: [1, 2, 3, 4] } },
      { text: `Jede Gruppe hat ${d} Hölzchen.`, folge: { fokus: [4], gruppe: [1, 2, 3, 4] } },
      {
        text: `Wie viele Hölzchen sind das zusammen?\nRechne ${d} mal 4.`,
        neu: true,
        folge: { fokus: [4] },
        folgeRichtig: { gruppe: [1, 2, 3, 4] },
        eingabe: { soll: d * 4, einheit: 'Hölzchen', richtig: `Genau: ${d} mal 4 sind ${d * 4}.`, falsch: `Nicht ganz. 4 Gruppen mit je ${d} Hölzchen: ${d} · 4.`, loesung: `${d} mal 4 sind ${d * 4}.` },
      },
      { text: 'Dazu kommt das graue Hölzchen.', neu: true, folge: { fokus: [4], grau: true } },
      {
        text: `Wie viele Hölzchen hat Figur 4 insgesamt?\nRechne ${d * 4} + 1.`,
        neu: true,
        folge: { fokus: [4] },
        folgeRichtig: { gruppe: [1, 2, 3, 4], grau: true },
        eingabe: { soll: H(form, 4), einheit: 'Hölzchen', richtig: `Genau: ${d * 4} + 1 = ${H(form, 4)}.`, falsch: `Nicht ganz. Die Gruppen haben ${d * 4} Hölzchen, dazu kommt 1.`, loesung: `${d * 4} + 1 = ${H(form, 4)}. Figur 4 hat ${H(form, 4)} Hölzchen.` },
      },
      { text: `Die Rechnung heisst ${d} · 4 + 1.`, neu: true, folge: { fokus: [4], gruppe: [1, 2, 3, 4], grau: true } },
    ], gruppenBild(form, 4)),
    f3,
    f4,
    f5,
    z6,
    f7,
    s8,
    z9,
    {
      id: 'g10',
      art: 'tabelle',
      oben: 'Eine Tabelle mit Rechnung',
      unten: 'In der Tabelle steht zu jeder Figur die Rechnung. Du rechnest sie aus und erhältst die Zahl der Hölzchen. Gleich füllst du selbst eine Tabelle aus.',
      haeppchen: [
        { text: 'In der Tabelle steht zu jeder Figur die Rechnung.', mark: ['rechnung'] },
        { text: 'Du rechnest sie aus und erhältst die Zahl der Hölzchen.', neu: true, mark: ['rechnung', 'zahl'] },
        { text: 'Gleich füllst du selbst eine Tabelle aus.', neu: true },
      ],
      form,
      name: 'Hölzchen',
      zahlen: [1, 2, 3, 4, 5].map((n) => H(form, n)),
      plus: d,
      rechnung: true,
    },
    t10,
    zeigenIn('g11', 'Eine Rechnung für jede Figur', [
      { text: `Für Figur 3 rechnest du ${d} · 3 + 1.`, folge: { fokus: [3], gruppe: [1, 2, 3], grau: true } },
      { text: `Für Figur 4 rechnest du ${d} · 4 + 1.`, neu: true, folge: { bis: 4, fokus: [4], gruppe: [1, 2, 3, 4], grau: true } },
      {
        text: `Figur 5: ${d} · ? + 1.\nWelche Zahl gehört auf das Fragezeichen?`,
        neu: true,
        folge: { bis: 4, fokus: [4] },
        eingabe: { soll: 5, richtig: 'Genau: Die Nummer der Figur steht hinter dem Mal. Bei Figur 5 ist es die 5.', falsch: 'Nicht ganz. Bei Figur 3 steht 3, bei Figur 4 steht 4. Und bei Figur 5?', loesung: 'Es ist die 5: die Nummer der Figur.' },
      },
      { text: `In Worten: Hölzchen pro Gruppe, mal Nummer der Figur, plus 1.`, neu: true, folge: { bis: 4, fokus: [3, 4], gruppe: [1, 2, 3, 4], grau: true } },
      { text: `Die ${d} und das + 1 bleiben bei jeder Figur gleich.` },
      { text: 'Nur die Nummer ändert sich. Dafür schreibt man den Buchstaben n.', neu: true },
      { text: `So lautet der Term: ${termText(form)}.` },
      {
        text: `${termText(form)} heisst ${d} mal n, plus 1.\nSetze n = 4 ein: ${d} · 4 + 1. Wie viel ist das?`,
        neu: true,
        eingabe: { soll: H(form, 4), einheit: 'Hölzchen', richtig: `Genau: ${d} · 4 + 1 = ${d * 4} + 1 = ${H(form, 4)}. Figur 4 hat ${H(form, 4)} Hölzchen.`, falsch: `Nicht ganz. Zuerst ${d} mal 4, dann + 1.`, loesung: `${d} · 4 = ${d * 4}, dazu + 1: ${H(form, 4)}.` },
      },
    ], { form, bis: 3, platz: 4, anzahl: false, gruppen: true }),
    f12,
    z13,
    f14,
    { id: 'ende', art: 'zeigen', oben: 'Geschafft! Das hast du gelernt:', unten: 'Jetzt kannst du die Aufgaben machen.', blatt: 'tv-figurenfolgen-term' },
  ]
}

const GRUNDLAGEN: Record<string, Partial<Record<Niveau, (z: Zufall) => GrundlageSchritt[]>>> = {
  'tv-figurenfolgen-weiter': { leicht: figurenWeiterLeicht },
  'tv-figurenfolgen-term': { leicht: figurenTermLeicht },
}

/** Die Schritte einer Grundlage (leer, wenn es dafür noch keine gibt) */
export const grundlageSchritte = (lernzielId: string, niveau: Niveau, samen: number): GrundlageSchritt[] => GRUNDLAGEN[lernzielId]?.[niveau]?.(zufallVon(samen)) ?? []
