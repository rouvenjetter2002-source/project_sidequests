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

type HForm = 'quadrate' | 'dreiecke'
type FrageDazu = Extract<GrundlageSchritt, { art: 'frage' }>
type Legen = Extract<GrundlageSchritt, { art: 'legen' }>
type Zahl = Extract<GrundlageSchritt, { art: 'zahl' }>
const andere = (f: HForm): HForm => (f === 'quadrate' ? 'dreiecke' : 'quadrate')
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
      { text: String(hoelzchenAnzahl(form, a)), richtig: false, warum: `So viele Hölzchen hat Figur ${a}.` },
      { text: String(hoelzchenAnzahl(form, a + 1)), richtig: false, warum: `So viele Hölzchen hat Figur ${a + 1} insgesamt.` },
    ]),
    hinweise: [`Schau nur, welche Hölzchen in Figur ${a + 1} neu sind.`, 'Die neuen Hölzchen leuchten. Zähle sie.'],
    hinweisLeuchten: a + 1,
    richtigText: `Genau! Es kommen ${plus} Hölzchen dazu.`,
  }
}

/** Figur t legen: alle Hölzchen der Figur antippen */
const legenFigur = (id: string, form: HForm, t: number): Legen => {
  const plus = hoelzchenZuwachs(form)
  return {
    id,
    art: 'legen',
    frage: `Lege Figur ${t}. Es kommen wieder ${plus} Hölzchen dazu.`,
    folge: { form, bis: t - 1 },
    ziel: t,
    soll: 1,
    hinweise: ['Wie viele Hölzchen kommen von Figur zu Figur dazu?', `Figur ${t - 1} hat ${hoelzchenAnzahl(form, t - 1)} Hölzchen. Es kommen ${plus} dazu.`],
    richtigText: `Genau! Figur ${t} hat ${hoelzchenAnzahl(form, t)} Hölzchen.`,
  }
}

/** Figur g ausrechnen: schwerer, darum nach einem Fehler dreimal hintereinander richtig nötig.
    «zeige»: wie viele Figuren gezeigt werden (kleiner als g − 1 = die gesuchte Figur liegt weiter weg, man muss selber weiterrechnen) */
const zahlFigur = (id: string, form: HForm, g: number, zeige: number = g - 1): Zahl => {
  const plus = hoelzchenZuwachs(form)
  const vorher = hoelzchenAnzahl(form, g - 1)
  const soll = hoelzchenAnzahl(form, g)
  const fern = zeige < g - 1
  const weg = fern ? `Figur ${g} hat ${plus} · ${g} + 1 = ${soll} Hölzchen. Zuerst malnehmen, dann 1 dazu.` : `Figur ${g} hat ${vorher} + ${plus} = ${soll} Hölzchen.`
  return {
    id,
    art: 'zahl',
    frage: `Wie viele Hölzchen hat Figur ${g}?`,
    folge: { form, bis: zeige, plus, gesucht: g },
    soll,
    hinweise: fern
      ? [`Figur ${zeige} hat ${hoelzchenAnzahl(form, zeige)} Hölzchen. Es kommen immer ${plus} dazu.`, `Figur ${zeige + 1} hat ${hoelzchenAnzahl(form, zeige + 1)}, Figur ${zeige + 2} hat ${hoelzchenAnzahl(form, zeige + 2)}. Rechne so weiter bis Figur ${g}.`]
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
    serie: 3,
  }
}

/** Figur t legen, wenn nur die ersten drei Figuren gezeigt werden: man muss die Hölzchen selber ausrechnen */
const legenFern = (id: string, form: HForm, t: number): Legen => {
  const plus = hoelzchenZuwachs(form)
  return {
    id,
    art: 'legen',
    frage: `Lege Figur ${t}. Es kommen immer ${plus} Hölzchen dazu.`,
    folge: { form, bis: 3 },
    ziel: t,
    soll: 1,
    hinweise: [`Figur 3 hat ${hoelzchenAnzahl(form, 3)} Hölzchen. Wie viele hat Figur 4?`, `Figur ${t - 1} hat ${hoelzchenAnzahl(form, t - 1)} Hölzchen. Es kommen ${plus} dazu.`],
    richtigText: `Genau! Figur ${t} hat ${hoelzchenAnzahl(form, t)} Hölzchen.`,
  }
}

/** Tabelle ergänzen: einige Zahlen fehlen. «leer» = Stellen der fehlenden Zahlen (0 = Figur 1) */
const luecken = (id: string, form: HForm, n: number, leer: number[]): Extract<GrundlageSchritt, { art: 'luecken' }> => {
  const plus = hoelzchenZuwachs(form)
  const zahlen = Array.from({ length: n }, (_, k) => hoelzchenAnzahl(form, k + 1))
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
    serie: 2,
  }
}

/** Eine Zahlenfolge ohne Bilder: Wie viele Hölzchen hat Figur g? */
const zahlenfolge = (id: string, d: number, c: number, g: number): Zahl => {
  const wert = (n: number) => d * n + c
  const gezeigt = 4
  const soll = wert(g)
  const weg = `Es kommen immer ${d} dazu. Figur ${g} hat ${d} · ${g} + ${c} = ${soll} Hölzchen.`
  return {
    id,
    art: 'zahl',
    frage: `Wie viele Hölzchen hat Figur ${g}?`,
    folge: { form: 'quadrate', bis: 0, werte: Array.from({ length: gezeigt }, (_, k) => wert(k + 1)), plus: d, gesucht: g },
    soll,
    hinweise: ['Wie viel kommt von Zahl zu Zahl dazu?', `Es kommen ${d} dazu. Rechne weiter: ${wert(gezeigt)} + ${d} = ${wert(gezeigt + 1)}, und so weiter bis Figur ${g}.`],
    richtigText: `Genau! Figur ${g} hat ${soll} Hölzchen.`,
    falsch: [
      { wert: d * g, text: `${d} · ${g} = ${d * g}. ${c === 0 ? '' : `Es fehlen noch ${c} Hölzchen. `}${weg}` },
      { wert: wert(gezeigt), text: `Das ist die letzte Zahl, die du siehst. Du musst weiterrechnen. ${weg}` },
    ],
    falschStandard: `Nicht ganz. ${weg}`,
    serie: 3,
  }
}

/** Figurenfolgen weiterführen und darstellen, leicht: Schritt 1 bis 8 mit Hölzchen */
const figurenWeiterLeicht = (z: Zufall): GrundlageSchritt[] => {
  /* Pro Kind: mit Quadraten oder mit Dreiecken beginnen; das «andere Beispiel» nutzt die andere Form */
  const form: HForm = z() < 0.5 ? 'quadrate' : 'dreiecke'
  const form2 = andere(form)
  const plus = hoelzchenZuwachs(form)
  const plus2 = hoelzchenZuwachs(form2)
  const a1 = zwischen(z, 2, 3)
  const H = (f: HForm, n: number) => hoelzchenAnzahl(f, n)

  /* Weitere Beispiele: jedes ist neu (andere Form oder andere Figurnummer als die bisherigen), die Formen wechseln sich ab.
     «nummern» sind die möglichen Figurnummern, «ausser» ist das Beispiel der Hauptfrage. */
  const nochmalReihe = (einleitung: GrundlageSchritt, nummern: number[], ausser: number, bau: (k: number, f: HForm, nr: number) => GrundlageSchritt): GrundlageSchritt[] => {
    const aus: GrundlageSchritt[] = [einleitung]
    /* Zuerst jede Figurnummer einmal (nie die der Hauptfrage), die Formen wechseln sich ab; danach noch einmal mit vertauschten Formen */
    const nrn = nummern.filter((n) => n !== ausser).sort((x, y) => x - y)
    let k = 0
    for (let runde = 0; runde < 2; runde++) {
      nrn.forEach((nr, j) => {
        k++
        aus.push(bau(k, (j + runde) % 2 === 0 ? form2 : form, nr))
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

  /* Schritt 9: Figur legen, wenn nur drei Figuren da sind */
  const t9 = zwischen(z, 5, 6)
  const l9 = legenFern('l9', form, t9)
  l9.nochmal = nochmalReihe(
    nochmalZeigen('l9-z', `Figur 3 hat ${H(form2, 3)} Hölzchen. Es kommen immer ${plus2} dazu. Figur 4 hat ${H(form2, 4)}, Figur 5 hat ${H(form2, 5)}.`, { form: form2, bis: 5, plus: plus2, hell: 5 }),
    [4, 5, 6],
    t9,
    (k, f, nr) => legenFern(`l9-n${k}`, f, nr),
  )

  /* Schritt 10: Eine weit entfernte Figur ausrechnen */
  const g10 = zwischen(z, 7, 8)
  const z10 = zahlFigur('z10', form2, g10, 3)
  z10.nochmal = nochmalReihe(
    nochmalZeigen('z10-z', `Man muss nicht alle Figuren legen. Figur 3 hat ${H(form, 3)}. Dann immer +${plus}: ${H(form, 4)}, ${H(form, 5)}, ${H(form, 6)}, ${H(form, 7)} …`, { form, bis: 3, plus, anzahl: true }),
    [6, 7, 8, 9, 10],
    g10,
    (k, f, nr) => zahlFigur(`z10-n${k}`, f, nr, 3),
  )

  /* Schritt 11: Tabelle ergänzen */
  const luecken3 = (): number[] => mische(z, [2, 3, 4, 5]).slice(0, 3).sort((x, y) => x - y)
  const t11 = luecken('t11', form, 6, luecken3())
  const tNochmal: GrundlageSchritt[] = [nochmalZeigen('t11-z', `In der Tabelle kommt von Zahl zu Zahl immer ${plus2} dazu. So findest du jede fehlende Zahl.`, { form: form2, bis: 3, plus: plus2, anzahl: true })]
  for (let k = 1; k <= 4; k++) tNochmal.push(luecken(`t11-n${k}`, k % 2 === 1 ? form2 : form, 5 + (k % 2), luecken3()))
  t11.nochmal = tNochmal

  /* Schritt 12: Eine Zahlenfolge ohne Bilder */
  const ds = mische(z, [2, 3, 4, 5])
  const z12 = zahlenfolge('z12', ds[0], zwischen(z, 0, 1), zwischen(z, 7, 9))
  z12.nochmal = [
    nochmalZeigen('z12-z', 'Ob mit Bildern oder nur mit Zahlen: Schau, wie viel von Zahl zu Zahl dazukommt, und rechne weiter.', { form, bis: 0, werte: [5, 8, 11, 14], plus: 3 }),
    ...[1, 2, 3, 4, 5].map((k) => zahlenfolge(`z12-n${k}`, ds[k % ds.length], zwischen(z, 0, 1), zwischen(z, 6, 10))),
  ]

  return [
    { id: 'g1', art: 'zeigen', oben: 'Das ist eine Figurenfolge aus Hölzchen.', unten: 'Jede Figur ist ein bisschen grösser als die davor.', folge: { form, bis: 3, anzahl: true } },
    { id: 'g2', art: 'zeigen', oben: `Von Figur 1 zu Figur 2 kommen ${plus} Hölzchen dazu.`, unten: 'Schau, welche Hölzchen neu sind.', folge: { form, bis: 3, hell: 2, anzahl: true } },
    f1,
    { id: 'g4', art: 'zeigen', oben: 'Es kommen immer gleich viele Hölzchen dazu.', unten: 'So kannst du die nächste Figur legen.', folge: { form, bis: 3, plus, anzahl: true } },
    l5,
    { id: 'g6', art: 'zeigen', oben: `Figur 4 hat ${H(form, 4)} Hölzchen.`, unten: `${H(form, 3)} + ${plus} = ${H(form, 4)}. Es kommen ${plus} Hölzchen dazu.`, folge: { form, bis: 4, hell: 4, anzahl: true } },
    z7,
    { id: 'g8', art: 'tabelle', oben: 'Eine Tabelle zeigt dasselbe wie die Bilder.', unten: `Du siehst: Es kommen immer ${plus} Hölzchen dazu.`, form, name: 'Hölzchen', zahlen: [1, 2, 3, 4, 5].map((n) => H(form, n)), plus },
    l9,
    z10,
    t11,
    z12
  ]
}

const GRUNDLAGEN: Record<string, Partial<Record<Niveau, (z: Zufall) => GrundlageSchritt[]>>> = {
  'tv-figurenfolgen-weiter': { leicht: figurenWeiterLeicht },
}

/** Die Schritte einer Grundlage (leer, wenn es dafür noch keine gibt) */
export const grundlageSchritte = (lernzielId: string, niveau: Niveau, samen: number): GrundlageSchritt[] => GRUNDLAGEN[lernzielId]?.[niveau]?.(zufallVon(samen)) ?? []
