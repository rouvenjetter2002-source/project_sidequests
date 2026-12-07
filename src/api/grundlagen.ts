/* Die Grundlagen (Mini-Lektionen, Schritt für Schritt). Die Zahlen sind für jedes Kind anders (Samen). */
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

const folgeVon = (form: GrundlageFolge['form'], start: number, plus: number): GrundlageFolge => ({ form, zahlen: [start, start + plus, start + 2 * plus] })
const NAME = { quadrat: 'Quadrate', dreieck: 'Dreiecke' }

type Form = GrundlageFolge['form']
type FrageDazu = Extract<GrundlageSchritt, { art: 'frage' }>
type Legen = Extract<GrundlageSchritt, { art: 'legen' }>
type Zahl = Extract<GrundlageSchritt, { art: 'zahl' }>
const folgeN = (form: Form, start: number, plus: number, n: number): GrundlageFolge => ({ form, zahlen: Array.from({ length: n }, (_, i) => start + i * plus) })

/** Frage «Wie viele kommen von Figur 2 zu Figur 3 dazu?» mit den drei Antworten */
const frageDazu = (z: Zufall, id: string, form: Form, start: number, plus: number): FrageDazu => {
  const w = NAME[form]
  return {
    id,
    art: 'frage',
    frage: `Wie viele ${w} kommen von Figur 2 zu Figur 3 dazu?`,
    folge: folgeVon(form, start, plus),
    optionen: mische(z, [
      { text: String(plus), richtig: true },
      { text: String(start + plus), richtig: false, warum: `So viele ${w} hat Figur 2.` },
      { text: String(start + 2 * plus), richtig: false, warum: `So viele ${w} hat Figur 3 insgesamt.` },
    ]),
    hinweise: [`Schau nur, welche ${w} in Figur 3 neu sind.`, `Die neuen ${w} leuchten. Zähle sie.`],
    hinweisLeuchten: 3,
    richtigText: `Genau! Es kommen ${plus} ${w} dazu.`,
  }
}

/** Figur 4 legen: die neue Säule antippen (so viele Teile, wie jedes Mal dazukommen) */
const legenFigur4 = (id: string, form: Form, start: number, plus: number): Legen => {
  const w = NAME[form]
  return {
    id,
    art: 'legen',
    frage: `Lege Figur 4. Es kommen wieder ${plus} ${w} dazu.`,
    folge: folgeN(form, start, plus, 3),
    soll: plus,
    hinweise: [`Wie viele ${w} kommen jedes Mal dazu?`, `Lege ${plus} neue ${w} rechts neben Figur 3.`],
    richtigText: `Genau! Figur 4 hat ${plus} ${w} mehr als Figur 3.`,
    falschText: `Es kommen ${plus} ${w} dazu, nicht mehr und nicht weniger.`,
  }
}

/** Figur 5 ausrechnen: schwerer, darum nach einem Fehler dreimal hintereinander richtig nötig */
const zahlFigur5 = (id: string, form: Form, start: number, plus: number): Zahl => {
  const w = NAME[form]
  const n4 = start + 3 * plus
  const n5 = start + 4 * plus
  const weg = `Figur 5 hat ${n4} + ${plus} = ${n5} ${w}.`
  return {
    id,
    art: 'zahl',
    frage: `Wie viele ${w} hat Figur 5?`,
    folge: { ...folgeN(form, start, plus, 4), gesucht: 5 },
    soll: n5,
    hinweise: [`Es kommen immer ${plus} dazu. Wie viele hat Figur 4?`, `Rechne: ${n4} + ${plus}.`],
    richtigText: `Genau! Figur 5 hat ${n5} ${w}.`,
    falsch: [
      { wert: n4, text: `Das sind die ${w} von Figur 4. Für Figur 5 kommen noch ${plus} dazu. ${weg}` },
      { wert: plus, text: `So viele kommen dazu. Figur 5 hat aber auch die ${w} von Figur 4. ${weg}` },
    ],
    falschStandard: `Nicht ganz. ${weg}`,
    serie: 3,
  }
}

/** Neue Zahlen für ein weiteres Beispiel, nie zweimal dieselben hintereinander */
const neueZahlen = (z: Zufall, vorher: string): [number, number] => {
  let s = zwischen(z, 1, 3)
  let d = zwischen(z, 2, 3)
  while (`${s}-${d}` === vorher) {
    s = zwischen(z, 1, 3)
    d = zwischen(z, 2, 3)
  }
  return [s, d]
}

/** Figurenfolgen weiterführen und darstellen, leicht: Schritt 1 bis 8 */
const figurenWeiterLeicht = (z: Zufall): GrundlageSchritt[] => {
  const s = zwischen(z, 2, 3)
  const d = zwischen(z, 2, 3)
  const n3 = s + 2 * d
  const n4 = s + 3 * d
  const nochmalReihe = <T extends GrundlageSchritt>(einleitung: GrundlageSchritt, anzahl: number, bau: (k: number, form: Form, sk: number, dk: number) => T): GrundlageSchritt[] => {
    const aus: GrundlageSchritt[] = [einleitung]
    let vorher = ''
    for (let k = 1; k <= anzahl; k++) {
      const [sk, dk] = neueZahlen(z, vorher)
      vorher = `${sk}-${dk}`
      aus.push(bau(k, k % 2 === 1 ? 'dreieck' : 'quadrat', sk, dk))
    }
    return aus
  }

  /* Schritt 3: nach einem Fehler ein anderes Beispiel, dann weitere Fragen, bis zweimal hintereinander richtig */
  const d2 = zwischen(z, 2, 3)
  const s2 = zwischen(z, 1, 3)
  const f1 = frageDazu(z, 'f1', 'quadrat', s, d)
  f1.nochmal = nochmalReihe(
    { id: 'f1-z', art: 'zeigen', oben: 'Schauen wir es noch einmal an.', unten: `Von Figur 1 zu Figur 2 kommen ${d2} Dreiecke dazu. Von Figur 2 zu Figur 3 wieder ${d2}.`, folge: { ...folgeVon('dreieck', s2, d2), leuchten: 2 } },
    6,
    (k, form, sk, dk) => frageDazu(z, `f1-n${k}`, form, sk, dk),
  )

  /* Schritt 5: Figur 4 legen */
  const l5 = legenFigur4('l5', 'quadrat', s, d)
  const [s5, d5] = neueZahlen(z, `${s2}-${d2}`)
  l5.nochmal = nochmalReihe(
    { id: 'l5-z', art: 'zeigen', oben: 'Schauen wir es noch einmal an.', unten: `Figur 3 hat ${s5 + 2 * d5} Dreiecke. Es kommen ${d5} dazu. Figur 4 hat ${s5 + 3 * d5} Dreiecke.`, folge: { ...folgeN('dreieck', s5, d5, 4), leuchten: 4 } },
    6,
    (k, form, sk, dk) => legenFigur4(`l5-n${k}`, form, sk, dk),
  )

  /* Schritt 7: Figur 5 ausrechnen (schwerer: nach einem Fehler dreimal hintereinander richtig) */
  const z7 = zahlFigur5('z7', 'quadrat', s, d)
  const [s7, d7] = neueZahlen(z, `${s5}-${d5}`)
  z7.nochmal = nochmalReihe(
    { id: 'z7-z', art: 'zeigen', oben: 'Schauen wir es noch einmal an.', unten: `Figur 4 hat ${s7 + 3 * d7} Dreiecke. Es kommen ${d7} dazu: ${s7 + 3 * d7} + ${d7} = ${s7 + 4 * d7}.`, folge: { ...folgeN('dreieck', s7, d7, 5), leuchten: 5, plus: d7 } },
    8,
    (k, form, sk, dk) => zahlFigur5(`z7-n${k}`, form, sk, dk),
  )

  return [
    { id: 'g1', art: 'zeigen', oben: 'Das ist eine Figurenfolge.', unten: 'Jede Figur ist ein bisschen grösser als die davor.', folge: folgeVon('quadrat', s, d) },
    { id: 'g2', art: 'zeigen', oben: `Von Figur 1 zu Figur 2 kommen ${d} Quadrate dazu.`, unten: 'Schau, welche Quadrate neu sind.', folge: { ...folgeVon('quadrat', s, d), leuchten: 2 } },
    f1,
    { id: 'g4', art: 'zeigen', oben: 'Es kommen immer gleich viele dazu.', unten: 'So kannst du die nächste Figur zeichnen.', folge: { ...folgeVon('quadrat', s, d), plus: d } },
    l5,
    { id: 'g6', art: 'zeigen', oben: `Figur 4 hat ${n4} Quadrate.`, unten: `${n3} + ${d} = ${n4}. Es kommen ${d} Quadrate dazu.`, folge: { ...folgeN('quadrat', s, d, 4), leuchten: 4 } },
    z7,
    { id: 'g8', art: 'tabelle', oben: 'Eine Tabelle zeigt dasselbe wie die Bilder.', unten: `Du siehst: Es kommen immer ${d} dazu.`, name: 'Quadrate', zahlen: Array.from({ length: 5 }, (_, i) => s + i * d), plus: d },
  ]
}

const GRUNDLAGEN: Record<string, Partial<Record<Niveau, (z: Zufall) => GrundlageSchritt[]>>> = {
  'tv-figurenfolgen-weiter': { leicht: figurenWeiterLeicht },
}

/** Die Schritte einer Grundlage (leer, wenn es dafür noch keine gibt) */
export const grundlageSchritte = (lernzielId: string, niveau: Niveau, samen: number): GrundlageSchritt[] => GRUNDLAGEN[lernzielId]?.[niveau]?.(zufallVon(samen)) ?? []
