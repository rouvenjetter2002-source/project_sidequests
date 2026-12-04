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
    const rand = `fill="${farbe}" stroke="#26324a" stroke-width="3.5" stroke-linejoin="round"`
    if (form === 'kreis') {
      const a0 = (2 * Math.PI * i) / n
      const a1 = (2 * Math.PI * (i + 1)) / n
      return `<path d="M100 100 L${punkt(a0)} A${r} ${r} 0 0 1 ${punkt(a1)} Z" ${rand}/>`
    }
    const z = zelle(form, n, i)
    return `<rect x="${z.x.toFixed(2)}" y="${z.y.toFixed(2)}" width="${z.breite.toFixed(2)}" height="${z.hoehe.toFixed(2)}" ${rand}/>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400" shape-rendering="geometricPrecision">${stuecke.join('')}</svg>`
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
            { titel: 'So geht es', text: `${n} Teile insgesamt: der Nenner.\n${teileSind(k)} gefärbt: der Zähler.`, bild: { art: form, n, k, phase: 'bruch' } },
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
            { titel: 'So findest du das Bild', text: `Unten ${n}: Das Bild hat ${n} Teile.\nOben ${k}: ${teileSind(k)} gefärbt.`, bild: { art: form, n, k, phase: 'bruch' } },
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

/* ---------------------------------------------------------------------------------------------
   Weitere Vorlagen für Brüche, Stufe 1
   --------------------------------------------------------------------------------------------- */


/**
 * Vorlage «Zähler und Nenner benennen» (Brüche, Stufe 1, Multiple Choice ohne Bild, immer genau 2 Antworten).
 * Zwei Frageformen: «Welche Zahl ist der Nenner/Zähler von …?» (Antwort: eine der zwei Zahlen).
 */
export function zaehlerNennerAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  /* Kurze Erklärung: nur die zwei Begriffe, auf einer einzigen Karte */
  const erklaerung = (n: number, k: number, form: Form): Aufgabe['erklaerung'] => ({
    schritte: [],
    merkeTitel: 'Zähler und Nenner',
    merkeBild: { art: form, n, k, phase: 'merke' },
    merke: 'Zähler (oben): wie viele Teile gemeint sind.\nNenner (unten): in wie viele Teile geteilt wird.',
    kontrolle: null,
  })
  const hinweise = (unten: boolean, n: number, k: number): string[] => [
    'Ein Bruch hat zwei Zahlen: eine oben, eine unten, dazwischen den Bruchstrich.',
    'Die obere Zahl heisst Zähler. Die untere Zahl heisst Nenner. Der Nenner nennt, in wie viele gleich grosse Teile das Ganze geteilt ist.',
    `Im Bruch ${bruch(k, n)} ist gefragt: ${unten ? `die Zahl unter dem Strich, also die ${n}` : `die Zahl über dem Strich, also die ${k}`}.`,
  ]
  for (let n = 3; n <= 12; n++) {
    for (let k = 1; k < n; k++) {
      const formen = formenFuer(n)
      const form = formen[(n + k) % formen.length]
      // Welche Zahl ist der Nenner / Zähler? Zur Wahl stehen nur die zwei Zahlen des Bruchs.
      for (const unten of [true, false]) {
        const richtigZahl = unten ? n : k
        const andere = unten ? k : n
        ergebnis.push({
          id: `zn-zahl-${unten ? 'nenner' : 'zaehler'}-${n}-${k}`,
          vorlage: 'zaehler-nenner',
          schwierigkeit: schwierigkeitVon(n),
          themaId,
          stufe,
          frage: `Welche Zahl ist der ${unten ? 'Nenner' : 'Zähler'} von ${bruch(k, n)}?`,
          bild: null,
          antworten: [
            { text: String(richtigZahl), feedback: `Richtig! ${richtigZahl} ist der ${unten ? 'Nenner' : 'Zähler'}: ${unten ? 'Er steht unter dem Strich.' : 'Er steht über dem Strich.'}` },
            { text: String(andere), feedback: `${andere} ist der ${unten ? 'Zähler (oben)' : 'Nenner (unten)'}. Gefragt ist der ${unten ? 'Nenner' : 'Zähler'}, also die Zahl ${unten ? 'unter' : 'über'} dem Strich: ${richtigZahl}.` },
          ],
          richtig: 0,
          mischen: true,
          hinweise: hinweise(unten, n, k),
          erklaerung: erklaerung(n, k, form),
        })
      }
    }
  }
  return ergebnis
}

/**
 * Vorlage «Ungefärbten Teil benennen» (Brüche, Stufe 1, Multiple Choice).
 * Wie die erste Vorlage, aber gefragt ist der Bruch der NICHT gefärbten Teile.
 */
export function ungefaerbtenBruchteilAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let n = 3; n <= 12; n++) {
    for (let k = 1; k < n; k++) {
      const m = n - k
      const werte: [number, number][] = [[m, n], [k, n], [n, m], [m, k]]
      if (werte.some((a, i) => werte.some((b, j) => i < j && gleich(a, b)))) continue
      const formen = formenFuer(n)
      const form = formen[(n + k + 2) % formen.length]
      ergebnis.push({
        id: `bruchteil-ungefaerbt-${n}-${k}`,
        vorlage: 'bruchteil-ungefaerbt',
        schwierigkeit: schwierigkeitVon(n),
        themaId,
        stufe,
        frage: 'Welcher Bruch ist NICHT gefärbt?',
        bild: {
          svg: bildSvg(form, n, k),
          alt: `${formName[form]}, in ${n} gleich grosse Teile geteilt. ${k === 1 ? '1 Teil ist' : `${k} Teile sind`} orange gefärbt, die anderen sind weiss.`,
        },
        antworten: [
          { text: bruch(m, n), feedback: `Richtig! Von ${n} Teilen ${k === 1 ? 'ist 1 Teil' : `sind ${k}`} gefärbt, also ${m === 1 ? 'ist 1 Teil' : `sind ${m}`} nicht gefärbt: ${bruch(m, n)}.` },
          { text: bruch(k, n), feedback: `Das ist der gefärbte Teil: ${k} von ${n}. Gefragt sind aber die Teile, die NICHT gefärbt sind.` },
          { text: bruch(n, m), feedback: `Zähler und Nenner sind vertauscht. ${m === 1 ? 'Das ungefärbte Teil gehört' : `Die ${m} ungefärbten Teile gehören`} nach oben, alle ${n} Teile nach unten.` },
          { text: bruch(m, k), feedback: `Der Nenner ${k} zählt nur die gefärbten Teile. Er muss alle ${n} Teile zählen.` },
        ],
        richtig: 0,
        mischen: true,
        hinweise: [
          'Schau auf das Bild: Wie viele gleich grosse Teile hat es insgesamt? Diese Zahl steht unten (Nenner).',
          `Das Bild hat ${n} Teile. Zähle jetzt nur die weissen Teile, die NICHT gefärbt sind.`,
          `Es ${m === 1 ? 'ist 1 weisses Teil' : `sind ${m} weisse Teile`}. Das ist der Zähler. Setze zusammen: oben die ungefärbten, unten alle Teile.`,
        ],
        erklaerung: {
          schritte: [
            { titel: 'So geht es', text: `${n} Teile insgesamt: der Nenner.\n${m === 1 ? '1 Teil ist' : `${m} Teile sind`} nicht gefärbt (hier orange gezeigt): der Zähler.`, bild: { art: form, n, k: m, phase: 'bruch' } },
          ],
          merkeBild: { art: form, n, k: m, phase: 'merke' },
          merke: 'Unten: alle gleich grossen Teile.\nOben: die Teile, nach denen gefragt ist.',
          kontrolle: null,
        },
      })
    }
  }
  return ergebnis
}

/** Zahlwörter und Namen der Brüche für «Welches Bild zeigt drei Viertel?» */
const ZAHLWORT = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben']
const BRUCHNAME: Record<number, string> = { 3: 'Drittel', 4: 'Viertel', 5: 'Fünftel', 6: 'Sechstel', 8: 'Achtel' }
const bruchWort = (k: number, d: number) => (d === 2 ? 'die Hälfte' : `${ZAHLWORT[k]} ${BRUCHNAME[d]}`)

/**
 * Vorlage «Bruch in Worten: Welches Bild zeigt die Hälfte, ein Drittel, drei Viertel …?»
 * (Brüche, Stufe 1, Multiple Choice mit 4 Bildern).
 */
export function bruchWortZuBildAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (const d of [2, 3, 4, 5, 6, 8]) {
    for (let k = 1; k < d; k++) {
      if (d === 2 && k !== 1) continue
      const formen = formenFuer(d)
      const form = formen[(d + k) % formen.length]
      const a: [number, number] = [d - k, d]
      const kb = k + 1 < d && k + 1 !== d - k ? k + 1 : k - 1
      const b: [number, number] = [kb, d]
      let c: [number, number] | null = null
      for (const dd of [1, -1, 2, -2, 3]) {
        const d2 = d + dd
        if (d2 > k && d2 >= 2 && d2 <= 12 && formenFuer(d2).includes(form)) {
          const kand: [number, number] = [k, d2]
          if (![[k, d], a, b].some((x) => gleich(x as [number, number], kand))) { c = kand; break }
        }
      }
      if (kb < 1 || !c) continue
      const werte: [number, number][] = [[k, d], a, b, c]
      if (werte.some((x, i) => werte.some((y, j) => i < j && gleich(x, y)))) continue
      const wort = bruchWort(k, d)
      const bild = (w: [number, number], feedback: string) => ({
        text: '',
        svg: bildSvg(form, w[1], w[0]),
        alt: `${formName[form]}, in ${w[1]} gleich grosse Teile geteilt, ${w[0]} davon gefärbt.`,
        feedback,
      })
      ergebnis.push({
        id: `bruchwort-${d}-${k}`,
        vorlage: 'bruchwort',
        schwierigkeit: d <= 4 ? 1 : 2,
        themaId,
        stufe,
        frage: `Welches Bild zeigt ${wort}?`,
        bild: null,
        antworten: [
          bild([k, d], `Richtig! ${d === 2 ? 'Die Hälfte' : wort[0].toUpperCase() + wort.slice(1)} heisst ${bruch(k, d)}: Das Bild hat ${d} gleich grosse Teile, davon ${k === 1 ? 'ist 1 Teil' : `sind ${k}`} gefärbt.`),
          bild(a, `Hier ${a[0] === 1 ? 'ist 1 Teil' : `sind ${a[0]} Teile`} gefärbt: ${bruch(a[0], d)}. Gesucht ist ${wort} = ${bruch(k, d)}.`),
          bild(b, `Hier ${b[0] === 1 ? 'ist 1 Teil' : `sind ${b[0]} Teile`} gefärbt: ${bruch(b[0], d)}. Gesucht ist ${wort} = ${bruch(k, d)}.`),
          bild(c, `Hier ist das Ganze in ${c[1]} Teile geteilt. ${d === 2 ? 'Die Hälfte' : wort[0].toUpperCase() + wort.slice(1)} braucht ${d} gleich grosse Teile.`),
        ],
        richtig: 0,
        mischen: true,
        hinweise: [
          d === 2 ? 'Die Hälfte heisst: Das Ganze ist in 2 gleich grosse Teile geteilt, 1 Teil ist gemeint.' : `Der Name sagt, in wie viele Teile geteilt ist: ${BRUCHNAME[d]} bedeutet ${d} gleich grosse Teile.`,
          `Das Bild muss ${d} gleich grosse Teile haben. Schliesse alle anderen Bilder aus.`,
          `${k === 1 ? 'Es muss genau 1 Teil gefärbt sein' : `Es müssen genau ${k} Teile gefärbt sein`}: ${wort} = ${bruch(k, d)}.`,
        ],
        erklaerung: {
          schritte: [
            { titel: 'So geht es', text: `${d === 2 ? 'Hälfte' : BRUCHNAME[d]}: ${d} gleich grosse Teile.\n${wort[0].toUpperCase() + wort.slice(1)}: ${k === 1 ? '1 Teil ist' : `${k} Teile sind`} gefärbt, also ${bruch(k, d)}.`, bild: { art: form, n: d, k, phase: 'bruch' } },
          ],
          merkeBild: { art: form, n: d, k, phase: 'merke' },
          merke: 'Der Name sagt, in wie viele Teile geteilt ist.\nDie Zahl davor sagt, wie viele gefärbt sind.',
          kontrolle: null,
        },
      })
    }
  }
  return ergebnis
}

/**
 * Vorlage «Bruch schreiben» (Brüche, Stufe 1, Eingabe von Zähler und Nenner).
 * n = Teile insgesamt (2 bis 12), k = gefärbte Teile (1 bis n−1). Zwei Versuche.
 */
export function bruchSchreibenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let n = 2; n <= 12; n++) {
    for (let k = 1; k < n; k++) {
      const formen = formenFuer(n)
      const form = formen[(n + k) % formen.length]
      ergebnis.push({
        id: `bruch-schreiben-${n}-${k}`,
        vorlage: 'bruch-schreiben',
        schwierigkeit: schwierigkeitVon(n),
        themaId,
        stufe,
        frage: 'Schreibe den Bruch, der gefärbt ist.',
        bild: {
          svg: bildSvg(form, n, k),
          alt: `${formName[form]}, in ${n} gleich grosse Teile geteilt. ${k === 1 ? '1 Teil ist' : `${k} Teile sind`} orange gefärbt.`,
        },
        antworten: [{ text: bruch(k, n), feedback: `Richtig! Von ${n} Teilen ${k === 1 ? 'ist 1 Teil' : `sind ${k}`} gefärbt: ${bruch(k, n)}.` }],
        richtig: 0,
        mischen: false,
        eingabe: {
          zaehler: k,
          nenner: n,
          rueck: {
            vertauscht: 'Fast! Der Zähler steht oben und zählt die gefärbten Teile. Der Nenner steht unten.',
            zaehler: 'Der Nenner stimmt. Zähle die gefärbten Teile noch einmal.',
            nenner: 'Der Zähler stimmt. Zähle jetzt alle Teile, nicht nur die gefärbten.',
            beide: 'Zähle zuerst alle Teile (Nenner), dann die gefärbten (Zähler).',
            gleichwertig: `Fast! Dein Bruch hat den gleichen Wert. Hier ist aber gefragt: Wie viele Teile hat das Bild (Nenner), und wie viele davon sind gefärbt (Zähler)?`,
          },
        },
        hinweise: [
          'Der Nenner ist die Anzahl aller gleich grossen Teile.',
          'Der Zähler ist die Anzahl der gefärbten Teile.',
          `Zähle alle Teile: Das sind ${n}. Und jetzt die gefärbten: ${k === 1 ? 'Das ist 1 Teil' : `Das sind ${k}`}.`,
        ],
        erklaerung: {
          schritte: [],
          merkeTitel: 'Bruch schreiben',
          merkeBild: { art: form, n, k, phase: 'merke' },
          merke: 'Zähler (oben): die gefärbten Teile.\nNenner (unten): alle Teile.',
          kontrolle: null,
        },
      })
    }
  }
  return ergebnis
}

/**
 * Vorlage «Bruch färben» (Brüche, Stufe 1, Teile im Bild anklicken).
 * n = Teile insgesamt (2 bis 10), k = zu färbende Teile (1 bis n−1). Es zählt die Anzahl, nicht welche Teile. Zwei Versuche.
 * Die Aufgabe ist ziemlich einfach (Rückmeldung der Lehrperson): alle gelten als leicht.
 */
export function bruchFaerbenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let n = 2; n <= 10; n++) {
    for (let k = 1; k < n; k++) {
      /* Kreis nur bis 8 Teile, sonst sind die Teile auf dem Handy zu klein zum Tippen */
      const formen = formenFuer(n).filter((f) => f !== 'kreis' || n <= 8)
      const form = formen[(n + k) % formen.length]
      ergebnis.push({
        id: `bruch-faerben-${n}-${k}`,
        vorlage: 'bruch-faerben',
        schwierigkeit: 1,
        themaId,
        stufe,
        frage: `Färbe ${bruch(k, n)}.`,
        bild: null,
        antworten: [{ text: bruch(k, n), feedback: `Richtig! ${bruch(k, n)}: ${k} von ${n} Teilen sind gefärbt.` }],
        richtig: 0,
        mischen: false,
        faerben: {
          n,
          k,
          form,
          rueck: {
            zuWenig: `Du hast [ist] gefärbt, gesucht sind [k]. Es fehlen noch: [fehlt].`,
            zuViel: `Du hast [ist] gefärbt, gesucht sind [k]. Zu viel gefärbt: [zuviel].`,
          },
        },
        hinweise: [
          `Der Nenner sagt, in wie viele Teile das Bild geteilt ist. Hier sind es ${n}.`,
          `Der Zähler sagt, wie viele Teile du färben musst. Hier ${k === 1 ? 'ist es 1 Teil' : `sind es ${k}`}.`,
          `Färbe ${k === 1 ? '1 Teil' : `${k} der ${n} Teile`}. Es ist egal, welche.`,
        ],
        erklaerung: {
          schritte: [],
          merkeTitel: 'Bruch färben',
          merkeBild: { art: form, n, k, phase: 'merke' },
          merke: 'Nenner (unten): in wie viele Teile das Bild geteilt ist.\nZähler (oben): wie viele Teile gefärbt werden.',
          kontrolle: null,
        },
      })
    }
  }
  return ergebnis
}
