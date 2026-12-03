/*
  Aufgaben-Vorlagen: Eine Vorlage hat Platzhalter für Zahlen. Aus jeder gültigen Zahlenkombination
  entsteht genau eine Aufgabe (Frage, Bild, Antworten, Feedback, Hinweise, Erklärung).
  So kommen dieselben Zahlen bei einem Kind nie wieder vor: die Aufgaben-ID enthält die Zahlen.
*/
import type { Aufgabe, Stufe } from './types'

/** Ein Bruch im Text-Format {Zähler|Nenner} */
const bruch = (z: number, n: number) => `{${z}|${n}}`
const teile = (x: number) => (x === 1 ? '1 Teil' : `${x} Teile`)

/** Zwei Brüche haben den gleichen Wert */
const gleich = (a: [number, number], b: [number, number]) => a[0] * b[1] === b[0] * a[1]

/** Kreis in n gleich grosse Teile, die ersten k orange. Als SVG-Text (wird nur als Bild angezeigt). */
function kreisSvg(n: number, k: number): string {
  const r = 86
  const punkt = (w: number) => `${(100 + r * Math.sin(w)).toFixed(2)} ${(100 - r * Math.cos(w)).toFixed(2)}`
  const stuecke = Array.from({ length: n }, (_, i) => {
    const a0 = (2 * Math.PI * i) / n
    const a1 = (2 * Math.PI * (i + 1)) / n
    const farbe = i < k ? '#f5a524' : '#ffffff'
    return `<path d="M100 100 L${punkt(a0)} A${r} ${r} 0 0 1 ${punkt(a1)} Z" fill="${farbe}" stroke="#33415c" stroke-width="3" stroke-linejoin="round"/>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${stuecke.join('')}</svg>`
}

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
      ergebnis.push({
        id: `bruchteil-gefaerbt-${n}-${k}`,
        themaId,
        stufe,
        frage: 'Welcher Bruch ist gefärbt?',
        bild: {
          svg: kreisSvg(n, k),
          alt: `Ein Kreis, in ${n} gleich grosse Teile geteilt. ${k === 1 ? '1 Teil ist' : `${k} Teile sind`} orange gefärbt.`,
        },
        antworten: [
          { text: bruch(k, n), feedback: `Richtig! Der Kreis hat ${n} gleich grosse Teile, davon ${k === 1 ? 'ist 1 Teil' : `sind ${k}`} gefärbt. Das ergibt ${bruch(k, n)}.` },
          { text: bruch(m, n), feedback: `${m === 1 ? 'Das ist der ungefärbte Teil' : `Das sind die ${m} ungefärbten Teile`}. Gefragt sind aber die gefärbten Teile: ${k} von ${n}.` },
          { text: bruch(k, m), feedback: `Der Nenner ${m} zählt nur ${m === 1 ? 'den ungefärbten Teil' : 'die ungefärbten Teile'}. Er muss alle ${n} Teile zählen.` },
          { text: bruch(n, k), feedback: `Zähler und Nenner sind vertauscht. ${k === 1 ? 'Der 1 gefärbte Teil gehört' : `Die ${k} gefärbten Teile gehören`} nach oben, alle ${n} Teile nach unten.` },
        ],
        richtig: 0,
        mischen: true,
        hinweise: [
          'Schau auf den Kreis: Wie viele gleich grosse Teile hat er insgesamt? Zähle die gefärbten und die ungefärbten zusammen.',
          `Der Kreis hat ${n} Teile. Diese Zahl steht im Bruch unten (Nenner). Zähle jetzt nur die gefärbten Teile.`,
          `Es ${k === 1 ? 'ist 1 gefärbter Teil' : `sind ${k} gefärbte Teile`}. ${k === 1 ? 'Er steht' : 'Sie stehen'} oben (Zähler). Setze die Zahlen zusammen: oben die gefärbten, unten alle Teile.`,
        ],
        erklaerung: {
          gefragt: 'Der gefärbte Teil des Kreises als Bruch.',
          schritte: [
            { titel: 'Alle Teile zählen', text: `Der Kreis hat ${n} gleich grosse Teile. Diese Zahl kommt in den Nenner (unten).`, bild: { art: 'kreis', n, k, phase: 'alle' } },
            { titel: 'Gefärbte Teile zählen', text: `${teile(k)} ${k === 1 ? 'ist' : 'sind'} gefärbt. Diese Zahl kommt in den Zähler (oben).`, bild: { art: 'kreis', n, k, phase: 'gefaerbt' } },
            { titel: 'Bruch schreiben', text: `Oben ${k}, unten ${n}. Das ergibt ${bruch(k, n)}.`, bild: { art: 'kreis', n, k, phase: 'bruch' } },
          ],
          merkeBild: { art: 'kreis', n, k, phase: 'merke' },
          merke: 'Unten steht, in wie viele gleich grosse Teile das Ganze geteilt ist. Oben steht, wie viele dieser Teile gemeint sind.',
          kontrolle: 'Der Zähler ist kleiner als der Nenner, weil nicht alles gefärbt ist.',
        },
      })
    }
  }
  return ergebnis
}
