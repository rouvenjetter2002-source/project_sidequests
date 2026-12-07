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

/** Frage «Wie viele kommen von Figur 2 zu Figur 3 dazu?» mit den drei Antworten */
const frageDazu = (z: Zufall, id: string, form: GrundlageFolge['form'], start: number, plus: number): Extract<GrundlageSchritt, { art: 'frage' }> => {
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

/** Figurenfolgen weiterführen und darstellen, leicht: Schritt 1 bis 4 */
const figurenWeiterLeicht = (z: Zufall): GrundlageSchritt[] => {
  const s = zwischen(z, 2, 4)
  const d = zwischen(z, 2, 3)
  /* Anderes Beispiel mit Dreiecken: eigene Zahlen, nicht dieselben wie oben */
  const d2 = zwischen(z, 2, 3)
  const s2 = zwischen(z, 1, 3)
  let s3 = zwischen(z, 1, 3)
  let d3 = zwischen(z, 2, 3)
  while (s3 === s2 && d3 === d2) {
    s3 = zwischen(z, 1, 3)
    d3 = zwischen(z, 2, 3)
  }
  const f1 = frageDazu(z, 'f1', 'quadrat', s, d)
  f1.nochmal = [
    {
      id: 'f1-z',
      art: 'zeigen',
      oben: 'Schauen wir es noch einmal an.',
      unten: `Von Figur 1 zu Figur 2 kommen ${d2} Dreiecke dazu. Von Figur 2 zu Figur 3 wieder ${d2}.`,
      folge: { ...folgeVon('dreieck', s2, d2), leuchten: 2 },
    },
    frageDazu(z, 'f1-f', 'dreieck', s3, d3),
  ]
  return [
    { id: 'g1', art: 'zeigen', oben: 'Das ist eine Figurenfolge.', unten: 'Jede Figur ist ein bisschen grösser als die davor.', folge: folgeVon('quadrat', s, d) },
    { id: 'g2', art: 'zeigen', oben: `Von Figur 1 zu Figur 2 kommen ${d} Quadrate dazu.`, unten: 'Schau, welche Quadrate neu sind.', folge: { ...folgeVon('quadrat', s, d), leuchten: 2 } },
    f1,
    { id: 'g4', art: 'zeigen', oben: 'Es kommen immer gleich viele dazu.', unten: 'So kannst du die nächste Figur zeichnen.', folge: { ...folgeVon('quadrat', s, d), plus: d } },
  ]
}

const GRUNDLAGEN: Record<string, Partial<Record<Niveau, (z: Zufall) => GrundlageSchritt[]>>> = {
  'tv-figurenfolgen-weiter': { leicht: figurenWeiterLeicht },
}

/** Die Schritte einer Grundlage (leer, wenn es dafür noch keine gibt) */
export const grundlageSchritte = (lernzielId: string, niveau: Niveau, samen: number): GrundlageSchritt[] => GRUNDLAGEN[lernzielId]?.[niveau]?.(zufallVon(samen)) ?? []
