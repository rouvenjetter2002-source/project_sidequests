/* Die Grundlagen (Mini-Lektionen, Schritt für Schritt). Die Zahlen sind für jedes Kind anders (Samen). */
import { hoelzchenAnzahl, hoelzchenZuwachs } from './hoelzchen'
import type { GrundlageFolge, GrundlageSchritt, Niveau } from './types'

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
    hinweise: [`Schau nur, welche Hölzchen in Figur ${a + 1} neu sind.`, 'Die neuen Hölzchen leuchten. Zähle sie.'],
    hinweisLeuchten: a + 1,
    richtigText: `Genau! Es kommen ${plus} Hölzchen dazu.`,
  }
}

/** «Stimmt das?»: eine Aussage über eine Figur, Antwort Ja oder Nein. Die ersten drei Figuren sind zu sehen, die Aussage betrifft eine weiter entfernte. */
const stimmtDas = (id: string, form: HForm, n: number, wahr: boolean, art: number): FrageDazu => {
  const plus = hoelzchenZuwachs(form)
  const richtig = H(form, n)
  /* Falsche Zahlen: die typischen Fehler */
  const falschWerte = [richtig + plus, plus * n, H(form, n - 1)]
  const falsch = falschWerte[art % falschWerte.length]
  const behauptet = wahr ? richtig : falsch
  const weg = `Figur ${n} hat ${plus} · ${n} + 1 = ${richtig} Hölzchen.`
  return {
    id,
    art: 'frage',
    frage: `Stimmt das? Figur ${n} hat ${behauptet} Hölzchen.`,
    folge: { form, bis: 3 },
    optionen: wahr
      ? [{ text: 'Ja', richtig: true }, { text: 'Nein', richtig: false, warum: `Doch, das stimmt. ${weg}` }]
      : [{ text: 'Ja', richtig: false, warum: `Nein, das stimmt nicht. ${weg}` }, { text: 'Nein', richtig: true }],
    hinweise: [`Rechne zuerst aus, wie viele Hölzchen Figur ${n} hat.`, `Figur 3 hat ${H(form, 3)} Hölzchen. Es kommen immer ${plus} dazu. Rechne weiter bis Figur ${n}.`],
    hinweisLeuchten: 3,
    richtigText: wahr ? `Ja, das stimmt. ${weg}` : `Richtig, das stimmt nicht. ${weg}`,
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
      ? [`Figur 3 hat ${H(form, 3)} Hölzchen. Zähle immer ${plus} dazu, bis du ${H(form, t)} erreichst.`, `Figur 3: ${H(form, 3)}, Figur 4: ${H(form, 4)}, Figur 5: ${H(form, 5)} … Welche Figur hat ${H(form, t)}?`]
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
  const weg = fern ? `Figur ${g} hat ${plus} · ${g} + 1 = ${soll} Hölzchen. Zuerst malnehmen, dann 1 dazu.` : `Figur ${g} hat ${vorher} + ${plus} = ${soll} Hölzchen.`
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
          { wert: plus * g, text: `${plus} · ${g} = ${plus * g} ist fast richtig, aber es fehlt noch das 1 Hölzchen vom Anfang. ${weg}` },
          { wert: vorher, text: `Das sind die Hölzchen von Figur ${g - 1}. ${weg}` },
        ]
      : [
          { wert: vorher, text: `Das sind die Hölzchen von Figur ${g - 1}. Für Figur ${g} kommen noch ${plus} dazu. ${weg}` },
          { wert: plus, text: `So viele kommen dazu. Figur ${g} hat aber auch die Hölzchen von Figur ${g - 1}. ${weg}` },
        ],
    falschStandard: `Nicht ganz. ${weg}`,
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
  const [form, form2, form3] = mische<HForm>(z, ['quadrate', 'dreiecke', 'sechsecke'])
  const reihenfolge: HForm[] = [form2, form3, form]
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

  const f1 = frageDazu(z, 'f1', form, a1)
  f1.nochmal = nochmalReihe(
    nochmalZeigen('f1-z', `Von Figur 1 zu Figur 2 kommen ${plus2} Hölzchen dazu. Von Figur 2 zu Figur 3 wieder ${plus2}.`, { form: form2, bis: 3, hell: 2 }),
    [1, 2, 3, 4],
    a1,
    (k, f, nr) => frageDazu(z, `f1-n${k}`, f, nr),
  )

  const l5 = legenFigur('l5', form, 4)
  l5.nochmal = nochmalReihe(
    nochmalZeigen('l5-z', `Figur 3 hat ${H(form2, 3)} Hölzchen. Es kommen ${plus2} dazu. Figur 4 hat ${H(form2, 4)} Hölzchen.`, { form: form2, bis: 4, hell: 4 }),
    [3, 4, 5],
    4,
    (k, f, nr) => legenFigur(`l5-n${k}`, f, nr),
  )

  const z7 = zahlFigur('z7', form, 5)
  z7.nochmal = nochmalReihe(
    nochmalZeigen('z7-z', `Figur 4 hat ${H(form2, 4)} Hölzchen. Es kommen ${plus2} dazu: ${H(form2, 4)} + ${plus2} = ${H(form2, 5)}.`, { form: form2, bis: 5, hell: 5, plus: plus2 }),
    [6, 7, 8, 9],
    5,
    (k, f, nr) => zahlFigur(`z7-n${k}`, f, nr, 3),
  )

  /* 8: Stimmt das? Wahr und falsch wechseln sich ab, damit man nicht raten kann */
  const wahr8 = z() < 0.5
  const s8 = stimmtDas('s8', form2, 5, wahr8, zwischen(z, 0, 2))
  s8.nochmal = nochmalReihe(
    nochmalZeigen('s8-z', `Man kann nicht nur die Hölzchen zählen, man kann sie auch ausrechnen. Figur 3 hat ${H(form3, 3)}. Dann immer +${hoelzchenZuwachs(form3)}.`, { form: form3, bis: 3, plus: hoelzchenZuwachs(form3), anzahl: true }),
    [4, 5, 6, 7, 8],
    s8.id.length === 0 ? 0 : -1,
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
  const g10 = 8
  const z10 = zahlFigur('z10', form3, g10, 3)
  z10.nochmal = nochmalReihe(
    nochmalZeigen('z10-z', `Man muss nicht alle Figuren legen. Figur 3 hat ${H(form, 3)}. Dann immer +${plus}: ${H(form, 4)}, ${H(form, 5)}, ${H(form, 6)}, ${H(form, 7)} …`, { form, bis: 3, plus, anzahl: true }),
    [6, 7, 8, 9],
    g10,
    (k, f, nr) => zahlFigur(`z10-n${k}`, f, nr, 3),
  )

  /* 12: Tabelle ergänzen (die Erklärung der Tabelle steht direkt davor, in Schritt 11) */
  const luecken3 = (): number[] => mische(z, [3, 4, 5]).slice(0, 2).sort((x, y) => x - y)
  const t12 = luecken('t12', form, 5, luecken3())
  const tNochmal: GrundlageSchritt[] = [nochmalZeigen('t12-z', `In der Tabelle kommt von Zahl zu Zahl immer ${plus2} dazu. So findest du jede fehlende Zahl.`, { form: form2, bis: 3, plus: plus2, anzahl: true })]
  for (let k = 1; k <= 4; k++) tNochmal.push(luecken(`t12-n${k}`, reihenfolge[k % 3], 5, luecken3()))
  t12.nochmal = tNochmal

  return [
    { id: 'g1', art: 'zeigen', oben: 'Das ist eine Figurenfolge aus Hölzchen.', unten: 'Jede Figur ist ein bisschen grösser als die davor.', folge: { form, bis: 3, anzahl: true } },
    { id: 'g2', art: 'zeigen', oben: `Von Figur 1 zu Figur 2 kommen ${plus} Hölzchen dazu.`, unten: 'Schau, welche Hölzchen neu sind.', folge: { form, bis: 3, hell: 2, anzahl: true } },
    f1,
    { id: 'g4', art: 'zeigen', oben: 'Es kommen immer gleich viele Hölzchen dazu.', unten: 'So kannst du die nächste Figur legen.', folge: { form, bis: 3, plus, anzahl: true } },
    l5,
    { id: 'g6', art: 'zeigen', oben: `Figur 4 hat ${H(form, 4)} Hölzchen.`, unten: `${H(form, 3)} + ${plus} = ${H(form, 4)}. Es kommen ${plus} Hölzchen dazu.`, folge: { form, bis: 4, hell: 4, anzahl: true } },
    z7,
    s8,
    l9,
    z10,
    { id: 'g11', art: 'tabelle', oben: 'Eine Tabelle zeigt dasselbe wie die Bilder.', unten: `Du siehst: Es kommen immer ${plus} Hölzchen dazu. Gleich ergänzt du selber eine Tabelle.`, form, name: 'Hölzchen', zahlen: [1, 2, 3, 4, 5].map((n) => H(form, n)), plus },
    t12,
    {
      id: 'ende',
      art: 'zeigen',
      oben: 'Geschafft! Das hast du gelernt:',
      blatt: 'tv-figurenfolgen-weiter',
      unten: 'Jetzt bist du bereit für die Aufgaben im Check-In und in der Lernkontrolle.',
    },
  ]
}

/* ---------- Grundlage B (leicht): Figurenfolgen mit einer Rechnung beschreiben ----------
   Erklärt wie eine Lehrperson: erst die Frage stellen, dann gemeinsam entdecken (Gruppen im Bild), dann die Rechnung. */

type Frage = Extract<GrundlageSchritt, { art: 'frage' }>
const rechnungsText = (form: HForm, n: number) => `${hoelzchenZuwachs(form)} · ${n} + 1`
const FORMWORT: Record<HForm, string> = { quadrate: 'Quadrat', dreiecke: 'Dreieck', sechsecke: 'Sechseck' }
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
      { text: String(n - 1), richtig: false, warum: `Das sind die Gruppen von Figur ${n - 1}. Figur ${n} hat eine Gruppe mehr, denn bei jeder neuen Figur kommt eine Gruppe dazu.` },
      { text: String(n + 1), richtig: false, warum: `Das ist eine Gruppe zu viel. Figur ${n} hat genau ${n} Gruppen.` },
    ]),
    hinweise: ['Zähle die Gruppen bei den Figuren, die du siehst. Was fällt dir auf?', `Figur 1 hat 1 Gruppe, Figur 2 hat 2 Gruppen, Figur 3 hat 3 Gruppen. Die Zahl der Gruppen ist immer gleich wie die Nummer der Figur.`],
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
      { text: `${d + 1} · ${n}`, richtig: false, warum: `Hier wird zu jeder Gruppe 1 Hölzchen dazugezählt. Das graue Hölzchen gibt es aber nur einmal, ganz am Anfang. Richtig ist ${richtig}.` },
      { text: `${d} + ${n} + 1`, richtig: false, warum: `Hier wird zusammengezählt. ${n} Gruppen mit je ${d} Hölzchen sind aber ${n} mal ${d}. Richtig ist ${richtig}.` },
    ]),
    hinweise: [`Überlege zuerst: Wie viele Gruppen hat Figur ${n}? Und wie viele Hölzchen hat eine Gruppe?`, `Figur ${n} hat ${n} Gruppen zu je ${d} Hölzchen. Das schreibst du als ${n} · ${d}. Dazu kommt das eine graue Hölzchen: + 1.`],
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
    hinweise: [`Wie viele Gruppen hat Figur ${g}? Wie viele Hölzchen hat jede Gruppe? Und was kommt noch dazu?`, `Rechne zuerst ${g} · ${d}. Dann zähle das graue Hölzchen dazu: + 1.`],
    richtigText: `Genau! Figur ${g} hat ${soll} Hölzchen.`,
    falsch: [
      { wert: d * g, text: `${g} · ${d} = ${d * g} sind nur die Gruppen. Das graue Hölzchen am Anfang fehlt noch. ${weg}` },
      { wert: (d + 1) * g, text: `Das graue Hölzchen gibt es nur einmal, nicht bei jeder Gruppe. ${weg}` },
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
      { text: String(d + 1), richtig: false, warum: `Das graue Hölzchen gibt es nur einmal, ganz am Anfang. Bei jeder neuen Figur kommt nur eine Gruppe dazu: ${d} Hölzchen.` },
      { text: '1', richtig: false, warum: `Das graue Hölzchen gibt es nur einmal. Bei jeder neuen Figur kommt eine ganze Gruppe dazu: ${d} Hölzchen.` },
    ]),
    hinweise: ['Vergleiche Figur 1 und Figur 2: Was ist bei Figur 2 neu?', 'Das Neue ist eine Gruppe. Zähle ihre Hölzchen.'],
    hinweisLeuchten: 3,
    richtigText: `Genau! Bei jeder neuen Figur kommt eine Gruppe dazu: ${d} Hölzchen. Darum steht die ${d} in der Rechnung vor dem Mal.`,
  }
}

/** «Stimmt das?» mit einer Rechnung */
const stimmtRechnung = (id: string, form: HForm, n: number, wahr: boolean, art: number): Frage => {
  const d = hoelzchenZuwachs(form)
  const richtig = hoelzchenAnzahl(form, n)
  const weg = `${rechnungsText(form, n)} = ${d * n} + 1 = ${richtig}.`
  const falschRechnung = art % 2 === 0 ? { r: `${d} · ${n}`, w: d * n } : { r: `${d + 1} · ${n}`, w: (d + 1) * n }
  const behauptung = wahr ? `${rechnungsText(form, n)} = ${richtig}` : `${falschRechnung.r} = ${falschRechnung.w}`
  const grund = art % 2 === 0 ? 'Da fehlt das graue Hölzchen am Anfang.' : 'Das graue Hölzchen gibt es nur einmal, nicht bei jeder Gruppe.'
  return {
    id,
    art: 'frage',
    frage: `Stimmt das? Figur ${n} hat ${behauptung} Hölzchen.`,
    folge: { form, bis: 3, anzahl: false },
    optionen: wahr
      ? [{ text: 'Ja', richtig: true }, { text: 'Nein', richtig: false, warum: `Doch, das stimmt. ${weg}` }]
      : [{ text: 'Ja', richtig: false, warum: `Nein, das stimmt nicht. ${grund} Richtig ist ${weg}` }, { text: 'Nein', richtig: true }],
    hinweise: [`Rechne selber aus: Figur ${n} hat ${n} Gruppen mit je ${d} Hölzchen. Dazu kommt 1 graues Hölzchen.`, `Die richtige Rechnung ist ${rechnungsText(form, n)}. Vergleiche sie mit der Aufgabe.`],
    hinweisLeuchten: 3,
    richtigText: wahr ? `Ja, das stimmt. ${weg}` : `Richtig, das stimmt nicht. ${grund} Es ist ${weg}`,
  }
}

const tabelleRechnung = (id: string, form: HForm, leer: number[]): Luecken => {
  const l = luecken(id, form, 5, leer)
  l.rechnung = true
  l.hinweise = ['Rechne bei jeder leeren Stelle die Rechnung aus: zuerst malnehmen, dann 1 dazu.', `Zum Beispiel Figur 1: ${rechnungsText(form, 1)} = ${H(form, 1)}.`]
  l.richtigText = 'Genau! Die Rechnung in der Tabelle gibt dir jedes Mal die Zahl.'
  return l
}

const figurenTermLeicht = (z: Zufall): GrundlageSchritt[] => {
  const [form, form2, form3] = mische<HForm>(z, ['quadrate', 'dreiecke', 'sechsecke'])
  const reihenfolge: HForm[] = [form2, form3, form]
  const d = hoelzchenZuwachs(form)
  const wort = FORMWORT[form]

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

  const f3 = frageGruppen(z, 'f3', form, 4)
  f3.nochmal = reihe(
    erklaerung('f3-z', form2, `Jede Farbe ist eine Gruppe mit ${d2} Hölzchen. Figur 1 hat eine Gruppe, Figur 2 hat zwei Gruppen, Figur 3 hat drei Gruppen. Das graue Hölzchen am Anfang gibt es nur einmal.`),
    [3, 4, 5, 6],
    4,
    (k, f, nr) => frageGruppen(z, `f3-n${k}`, f, nr),
  )

  const f4 = frageRechnung(z, 'f4', form, 5, true)
  f4.nochmal = reihe(
    erklaerung('f4-z', form2, `Figur 4 hat 4 Gruppen mit je ${d2} Hölzchen. Das rechnest du als 4 · ${d2}. Dazu kommt das graue Hölzchen: ${rechnungsText(form2, 4)}.`),
    [4, 5, 6, 7],
    5,
    (k, f, nr) => frageRechnung(z, `f4-n${k}`, f, nr, k % 2 === 1),
  )

  const f5 = frageRechnung(z, 'f5', form2, 6, false)
  f5.nochmal = reihe(
    erklaerung('f5-z', form3, `Figur 5 hat 5 Gruppen mit je ${d3} Hölzchen, also 5 · ${d3}. Dazu kommt das graue Hölzchen: ${rechnungsText(form3, 5)}.`),
    [4, 5, 7, 8],
    6,
    (k, f, nr) => frageRechnung(z, `f5-n${k}`, f, nr, false),
  )

  const z6 = zahlRechnung('z6', form3, 7, true)
  z6.nochmal = reihe(
    erklaerung('z6-z', form, `Beispiel Figur 4: ${rechnungsText(form, 4)}. Zuerst 4 · ${d} = ${d * 4}. Dann das graue Hölzchen dazu: ${d * 4} + 1 = ${H(form, 4)}.`),
    [5, 6, 7, 8],
    7,
    (k, f, nr) => zahlRechnung(`z6-n${k}`, f, nr, k % 2 === 1),
  )

  const f7 = frageDazuGruppe(z, 'f7', form2)
  f7.nochmal = reihe(
    erklaerung('f7-z', form3, `Vergleiche Figur 1 und Figur 2: Bei Figur 2 ist eine Gruppe neu, das sind ${d3} Hölzchen. So ist es bei jeder neuen Figur. Darum steht die ${d3} in der Rechnung vor dem Mal.`),
    [1],
    0,
    (k, f) => frageDazuGruppe(z, `f7-n${k}`, f),
  ).slice(0, 4)

  const wahr8 = z() < 0.5
  const s8 = stimmtRechnung('s8', form3, 8, wahr8, zwischen(z, 0, 1))
  s8.nochmal = reihe(
    erklaerung('s8-z', form, `So prüfst du: Rechne die Figur mit der richtigen Rechnung aus und vergleiche. Figur 5 hat ${rechnungsText(form, 5)} = ${d * 5} + 1 = ${H(form, 5)} Hölzchen. Wer das +1 vergisst, kommt auf ${d * 5}, und das ist falsch.`),
    [5, 6, 7, 9],
    8,
    (k, f, nr) => stimmtRechnung(`s8-n${k}`, f, nr, k % 2 === 1 ? !wahr8 : wahr8, k),
  )

  const z9 = zahlRechnung('z9', form, 9, false)
  z9.nochmal = reihe(
    erklaerung('z9-z', form2, `Beispiel Figur 6: ${rechnungsText(form2, 6)}. Zuerst 6 · ${d2} = ${d2 * 6}. Dann das graue Hölzchen dazu: ${d2 * 6} + 1 = ${H(form2, 6)}.`),
    [5, 6, 7, 8],
    9,
    (k, f, nr) => zahlRechnung(`z9-n${k}`, f, nr, false),
  )

  const luecken2 = (): number[] => mische(z, [2, 3, 4]).slice(0, 2).sort((x, y) => x - y)
  const t10 = tabelleRechnung('t10', form2, luecken2())
  t10.nochmal = [
    nochmalZeigen('t10-z', 'In der Tabelle steht zu jeder Figur die Rechnung. Rechne sie aus, dann hast du die Zahl der Hölzchen.', gruppenBild(form3)),
    ...[1, 2, 3].map((k) => tabelleRechnung(`t10-n${k}`, reihenfolge[k % 3], luecken2())),
  ]

  return [
    { id: 'g1', art: 'zeigen', oben: 'Wie viele Hölzchen hat Figur 10?', unten: `Du kennst schon einen Weg: immer +${d} rechnen. Bis Figur 10 sind das aber 9 Schritte. Das ist mühsam. Gibt es einen kürzeren Weg? Ja! Den suchen wir jetzt zusammen.`, folge: { form, bis: 3, plus: d, anzahl: true, gesucht: 10 } },
    { id: 'g2', art: 'zeigen', oben: 'Schau genau hin: Wie ist Figur 3 gebaut?', unten: `Jede Farbe ist ein ${wort}, das neu dazugekommen ist. Das ist eine Gruppe mit ${d} Hölzchen. Figur 3 hat 3 Gruppen. Nur das graue Hölzchen ganz am Anfang gehört zu keiner Gruppe. Das gibt es nur einmal.`, folge: gruppenBild(form) },
    { id: 'g2b', art: 'zeigen', oben: 'Jetzt rechnen wir Figur 4 aus.', unten: `Figur 4 hat 4 Gruppen. Jede Gruppe hat ${d} Hölzchen: 4 mal ${d}. Dazu kommt das graue Hölzchen. Wir schreiben: 4 · ${d} + 1 = ${d * 4} + 1 = ${H(form, 4)}. Zuerst malnehmen, dann 1 dazu.`, folge: gruppenBild(form, 4) },
    f3,
    f4,
    f5,
    z6,
    f7,
    s8,
    z9,
    { id: 'g10', art: 'tabelle', oben: 'Eine Tabelle mit Rechnung.', unten: 'Zu jeder Figur steht die Rechnung. Rechne sie aus und du hast die Anzahl Hölzchen. Gleich füllst du selber eine Tabelle aus.', form, name: 'Hölzchen', zahlen: [1, 2, 3, 4, 5].map((n) => H(form, n)), plus: d, rechnung: true },
    t10,
    { id: 'ende', art: 'zeigen', oben: 'Geschafft! Das hast du gelernt:', unten: 'Jetzt bist du bereit für die Aufgaben im Check-In und in der Lernkontrolle.', blatt: 'tv-figurenfolgen-term' },
  ]
}

const GRUNDLAGEN: Record<string, Partial<Record<Niveau, (z: Zufall) => GrundlageSchritt[]>>> = {
  'tv-figurenfolgen-weiter': { leicht: figurenWeiterLeicht },
  'tv-figurenfolgen-term': { leicht: figurenTermLeicht },
}

/** Die Schritte einer Grundlage (leer, wenn es dafür noch keine gibt) */
export const grundlageSchritte = (lernzielId: string, niveau: Niveau, samen: number): GrundlageSchritt[] => GRUNDLAGEN[lernzielId]?.[niveau]?.(zufallVon(samen)) ?? []
