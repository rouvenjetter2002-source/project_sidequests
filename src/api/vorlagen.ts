/*
  Aufgaben-Vorlagen: Eine Vorlage hat Platzhalter für Zahlen. Aus jeder gültigen Zahlenkombination
  entsteht genau eine Aufgabe (Frage, Bild, Antworten, Feedback, Hinweise, Erklärung).
  So kommen dieselben Zahlen bei einem Kind nie wieder vor: die Aufgaben-ID enthält die Zahlen.
*/
import type { Aufgabe, Stufe } from './types'
import { formenFuer, zelle, type Form } from './formen'

/** Ein Bruch im Text-Format {Zähler|Nenner} */
const bruch = (z: number, n: number) => `{${z}|${n}}`
const teile = (x: number) => (x === 1 ? '1 Teil' : `${x} Teile`)

/** Zwei Brüche haben den gleichen Wert */
const gleich = (a: [number, number], b: [number, number]) => a[0] * b[1] === b[0] * a[1]

/** Bild als SVG-Text (wird nur als Bild angezeigt): n gleich grosse Teile, die ersten k orange. */
function bildSvg(form: Form, n: number, k: number): string {
  const r = 86
  const punkt = (w: number) => `${(100 + r * Math.sin(w)).toFixed(2)} ${(100 - r * Math.cos(w)).toFixed(2)}`
  const stuecke = Array.from({ length: n }, (_, i) => {
    const farbe = i < k ? '#f5a524' : '#ffffff'
    const rand = `fill="${farbe}" stroke="#33415c" stroke-width="3" stroke-linejoin="round"`
    if (form === 'kreis') {
      const a0 = (2 * Math.PI * i) / n
      const a1 = (2 * Math.PI * (i + 1)) / n
      return `<path d="M100 100 L${punkt(a0)} A${r} ${r} 0 0 1 ${punkt(a1)} Z" ${rand}/>`
    }
    const z = zelle(form, n, i)
    return `<rect x="${z.x.toFixed(2)}" y="${z.y.toFixed(2)}" width="${z.breite.toFixed(2)}" height="${z.hoehe.toFixed(2)}" ${rand}/>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${stuecke.join('')}</svg>`
}

const formName: Record<Form, string> = { kreis: 'Ein Kreis', streifen: 'Ein Streifen', rechteck: 'Ein Rechteck' }

/**
 * Vorlage «Gefärbten Bruchteil benennen» (Brüche, Stufe 1, Multiple Choice).
 * n = Teile insgesamt (3 bis 12), k = gefärbte Teile (1 bis n−1).
 */
export function gefaerbtenBruchteilAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let n = 3; n <= 12; n++) {
    for (let k = 1; k < n; k++) {
      const m = n - k // ungefärbte Teile
      const werte: [number, number][] = [[k, n], [m, n], [k, m], [n, k]]
      // Keine zwei Antworten dürfen gleich viel sein (zum Beispiel bei k = Hälfte von n)
      const doppelt = werte.some((a, i) => werte.some((b, j) => i < j && gleich(a, b)))
      if (doppelt) continue
      const formen = formenFuer(n)
      const form = formen[(n + k) % formen.length]
      ergebnis.push({
        id: `bruchteil-gefaerbt-${n}-${k}`,
        themaId,
        stufe,
        frage: 'Welcher Bruch ist gefärbt?',
        bild: {
          svg: bildSvg(form, n, k),
          alt: `${formName[form]}, in ${n} gleich grosse Teile geteilt. ${k === 1 ? '1 Teil ist' : `${k} Teile sind`} orange gefärbt.`,
        },
        antworten: [
          { text: bruch(k, n), feedback: `Richtig! Das Bild hat ${n} gleich grosse Teile, davon ${k === 1 ? 'ist 1 Teil' : `sind ${k}`} gefärbt. Das ergibt ${bruch(k, n)}.` },
          { text: bruch(m, n), feedback: `${m === 1 ? 'Das ist der ungefärbte Teil' : `Das sind die ${m} ungefärbten Teile`}. Gefragt sind aber die gefärbten Teile: ${k} von ${n}.` },
          { text: bruch(k, m), feedback: `Der Nenner ${m} zählt nur ${m === 1 ? 'den ungefärbten Teil' : 'die ungefärbten Teile'}. Er muss alle ${n} Teile zählen.` },
          { text: bruch(n, k), feedback: `Zähler und Nenner sind vertauscht. ${k === 1 ? 'Der 1 gefärbte Teil gehört' : `Die ${k} gefärbten Teile gehören`} nach oben, alle ${n} Teile nach unten.` },
        ],
        richtig: 0,
        mischen: true,
        hinweise: [
          'Schau auf das Bild: Wie viele gleich grosse Teile hat er insgesamt? Zähle die gefärbten und die ungefärbten zusammen.',
          `Das Bild hat ${n} Teile. Diese Zahl steht im Bruch unten (Nenner). Zähle jetzt nur die gefärbten Teile.`,
          `Es ${k === 1 ? 'ist 1 gefärbter Teil' : `sind ${k} gefärbte Teile`}. ${k === 1 ? 'Er steht' : 'Sie stehen'} oben (Zähler). Setze die Zahlen zusammen: oben die gefärbten, unten alle Teile.`,
        ],
        erklaerung: {
          schritte: [
            { titel: 'Alle Teile zählen', text: `${n} Teile. Das ist der Nenner.`, bild: { art: form, n, k, phase: 'alle' } },
            { titel: 'Gefärbte Teile zählen', text: `${teile(k)} gefärbt. Das ist der Zähler.`, bild: { art: form, n, k, phase: 'gefaerbt' } },
            { titel: 'Bruch schreiben', text: `Oben ${k}, unten ${n}: ${bruch(k, n)}`, bild: { art: form, n, k, phase: 'bruch' } },
          ],
          merkeBild: { art: form, n, k, phase: 'merke' },
          merke: 'Unten: alle gleich grossen Teile. Oben: die gefärbten Teile.',
          kontrolle: null,
        },
      })
    }
  }
  return ergebnis
}
