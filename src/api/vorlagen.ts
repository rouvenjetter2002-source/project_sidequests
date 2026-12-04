/*
  Aufgaben-Vorlagen: Eine Vorlage hat Platzhalter für Zahlen. Aus jeder gültigen Zahlenkombination
  entsteht genau eine Aufgabe (Frage, Bild, Antworten, Feedback, Hinweise, Erklärung).
  So kommen dieselben Zahlen bei einem Kind nie wieder vor: die Aufgaben-ID enthält die Zahlen.
*/
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { formenFuer, zelle, type Form } from './formen'

/** Ein Bruch im Text-Format {Zähler|Nenner} */
const bruch = (z: number, n: number) => `{${z}|${n}}`
/** «1 Teil ist» / «5 Teile sind» */
const teileSind = (x: number) => (x === 1 ? '1 Teil ist' : `${x} Teile sind`)

/** Je mehr Teile, desto schwerer */
const schwierigkeitVon = (n: number): Schwierigkeit => (n <= 5 ? 1 : n <= 8 ? 2 : 3)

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
        vorlage: 'bruchteil-gefaerbt',
        schwierigkeit: schwierigkeitVon(n),
        themaId,
        stufe,
        frage: 'Welcher Bruch ist gefärbt?',
        bild: {
          svg: bildSvg(form, n, k),
          alt: `${formName[form]}, in ${n} gleich grosse Teile geteilt. ${k === 1 ? '1 Teil ist' : `${k} Teile sind`} orange gefärbt.`,
        },
        antworten: [
          { text: bruch(k, n), feedback: `Richtig! Das Bild hat ${n} gleich grosse Teile, davon ${k === 1 ? 'ist 1 Teil' : `sind ${k}`} gefärbt. Das ergibt ${bruch(k, n)}.` },
          { text: bruch(m, n), feedback: `${m === 1 ? 'Das ist das ungefärbte Teil' : `Das sind die ${m} ungefärbten Teile`}. Gefragt sind aber die gefärbten Teile: ${k} von ${n}.` },
          { text: bruch(k, m), feedback: `Der Nenner ${m} zählt nur ${m === 1 ? 'das ungefärbte Teil' : 'die ungefärbten Teile'}. Er muss alle ${n} Teile zählen.` },
          { text: bruch(n, k), feedback: `Zähler und Nenner sind vertauscht. ${k === 1 ? 'Das gefärbte Teil gehört' : `Die ${k} gefärbten Teile gehören`} nach oben, alle ${n} Teile nach unten.` },
        ],
        richtig: 0,
        mischen: true,
        hinweise: [
          'Schau auf das Bild: Wie viele gleich grosse Teile hat es insgesamt? Zähle die gefärbten und die ungefärbten zusammen.',
          `Das Bild hat ${n} Teile. Diese Zahl steht im Bruch unten (Nenner). Zähle jetzt nur die gefärbten Teile.`,
          `Es ${k === 1 ? 'ist 1 gefärbtes Teil' : `sind ${k} gefärbte Teile`}. ${k === 1 ? 'Es steht' : 'Sie stehen'} oben (Zähler). Setze die Zahlen zusammen: oben die gefärbten, unten alle Teile.`,
        ],
        erklaerung: {
          schritte: [
            { titel: 'Alle Teile zählen', text: `${n} Teile. Das ist der Nenner.`, bild: { art: form, n, k, phase: 'alle' } },
            { titel: 'Gefärbte Teile zählen', text: `${teileSind(k)} gefärbt. Das ist der Zähler.`, bild: { art: form, n, k, phase: 'gefaerbt' } },
            { titel: 'Bruch schreiben', text: `Oben ${k}, unten ${n}: ${bruch(k, n)}`, bild: { art: form, n, k, phase: 'bruch' } },
          ],
          merkeBild: { art: form, n, k, phase: 'merke' },
          merke: 'Unten: alle gleich grossen Teile.\nOben: die gefärbten Teile.',
          kontrolle: null,
        },
      })
    }
  }
  return ergebnis
}

/**
 * Vorlage «Welches Bild zeigt den Bruch?» (Brüche, Stufe 1, Multiple Choice mit 4 Bildern).
 * Die Umkehrung der ersten Vorlage. n = Teile insgesamt (3 bis 12), k = gefärbte Teile.
 */
export function bruchZuBildAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let n = 3; n <= 12; n++) {
    for (let k = 1; k < n; k++) {
      const formen = formenFuer(n)
      const form = formen[(n + k + 1) % formen.length]
      const richtig: [number, number] = [k, n]
      // Falsch 1: Oben und unten vertauscht gedacht (ungefärbte Teile gefärbt)
      const a: [number, number] = [n - k, n]
      // Falsch 2: um ein gefärbtes Teil daneben
      const kb = k + 1 < n && k + 1 !== n - k ? k + 1 : k - 1
      const b: [number, number] = [kb, n]
      // Falsch 3: gleich viele gefärbte Teile, aber andere Gesamtzahl (falscher Nenner)
      let c: [number, number] | null = null
      for (const d of [1, -1, 2, -2, 3, -3]) {
        const n2 = n + d
        if (n2 > k && n2 >= 2 && n2 <= 14 && formenFuer(n2).includes(form)) {
          const kandidat: [number, number] = [k, n2]
          if (![richtig, a, b].some((x) => gleich(x, kandidat))) { c = kandidat; break }
        }
      }
      if (kb < 1 || !c) continue
      const werte = [richtig, a, b, c]
      if (werte.some((x, i) => werte.some((y, j) => i < j && gleich(x, y)))) continue
      const bildAntwort = (w: [number, number], feedback: string) => ({
        text: '',
        svg: bildSvg(form, w[1], w[0]),
        alt: `${formName[form]}, in ${w[1]} gleich grosse Teile geteilt, ${w[0]} davon gefärbt.`,
        feedback,
      })
      ergebnis.push({
        id: `bruch-zu-bild-${n}-${k}`,
        vorlage: 'bruch-zu-bild',
        schwierigkeit: schwierigkeitVon(n),
        themaId,
        stufe,
        frage: `Welches Bild zeigt ${bruch(k, n)}?`,
        bild: null,
        antworten: [
          bildAntwort(richtig, `Richtig! Das Bild hat ${n} gleich grosse Teile, davon ${k === 1 ? 'ist 1 Teil' : `sind ${k}`} gefärbt: ${bruch(k, n)}.`),
          bildAntwort(a, `Hier ${a[0] === 1 ? 'ist 1 Teil' : `sind ${a[0]} Teile`} gefärbt, also ${bruch(a[0], n)}. Gesucht ist ${bruch(k, n)}: ${k === 1 ? '1 gefärbtes Teil' : `${k} gefärbte Teile`}.`),
          bildAntwort(b, `Hier ${b[0] === 1 ? 'ist 1 Teil' : `sind ${b[0]} Teile`} gefärbt, also ${bruch(b[0], n)}. Gesucht ${k === 1 ? 'ist 1 gefärbtes Teil' : `sind ${k} gefärbte Teile`}.`),
          bildAntwort(c, `Hier ${k === 1 ? 'ist 1 Teil' : `sind ${k} Teile`} gefärbt, aber das Bild hat ${c[1]} Teile. Der Nenner ${n} sagt: Das Bild muss ${n} gleich grosse Teile haben.`),
        ],
        richtig: 0,
        mischen: true,
        hinweise: [
          `Die untere Zahl ist der Nenner. Sie sagt, in wie viele gleich grosse Teile das Bild geteilt ist.`,
          `Der Nenner ist ${n}. Das Bild muss also ${n} gleich grosse Teile haben. Schliesse alle anderen Bilder aus.`,
          `Der Zähler ist ${k}. Zähle bei den übrigen Bildern die gefärbten Teile. ${k === 1 ? 'Es muss genau 1 Teil gefärbt sein.' : `Es müssen genau ${k} Teile gefärbt sein.`}`,
        ],
        erklaerung: {
          schritte: [
            { titel: 'Nenner lesen', text: `Unten steht ${n}: Das Bild hat ${n} Teile.`, bild: { art: form, n, k, phase: 'alle' } },
            { titel: 'Zähler lesen', text: `Oben steht ${k}: ${teileSind(k)} gefärbt.`, bild: { art: form, n, k, phase: 'gefaerbt' } },
            { titel: 'Bild finden', text: `So sieht ${bruch(k, n)} aus.`, bild: { art: form, n, k, phase: 'bruch' } },
          ],
          merkeBild: { art: form, n, k, phase: 'merke' },
          merke: 'Unten: alle gleich grossen Teile.\nOben: die gefärbten Teile.',
          kontrolle: null,
        },
      })
    }
  }
  return ergebnis
}
