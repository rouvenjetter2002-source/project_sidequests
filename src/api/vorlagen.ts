/*
  Aufgaben-Vorlagen: Eine Vorlage hat Platzhalter für Zahlen. Aus jeder gültigen Zahlenkombination
  entsteht genau eine Aufgabe (Frage, Bild, Antworten, Feedback, Hinweise, Erklärung).
  So kommen dieselben Zahlen bei einem Kind nie wieder vor: die Aufgaben-ID enthält die Zahlen.
*/
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { mengeSvg, type MengenArt } from './mengeBild'
import { formenFuer, zelle, type Form } from './formen'
import { zahlenstrahlSvg } from './zahlenstrahlBild'

/** Ein Bruch im Text-Format {Zähler|Nenner} */
const bruch = (z: number, n: number) => `{${z}|${n}}`
/** «1 Teil ist» / «5 Teile sind» */
/** «ein gefärbtes Teil» / «3 gefärbte Teile» */
const gefaerbteTeile = (z: number) => (z === 1 ? 'ein gefärbtes Teil' : `${z} gefärbte Teile`)
/** «1 Teil» / «3 Teile» */
const nTeile = (x: number) => (x === 1 ? '1 Teil' : `${x} Teile`)
/** «ist 1 Teil» / «sind 3 Teile» (Verb vorne: «Bei … ist 1 Teil gefärbt») */
const sindTeile = (x: number) => (x === 1 ? 'ist 1 Teil' : `sind ${x} Teile`)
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
          'Zähle alle Teile im Bild. Die gefärbten und die weissen.',
          `Das Bild hat ${n} Teile. Diese Zahl kommt nach unten (Nenner).`,
          `${k === 1 ? '1 Teil ist' : `${k} Teile sind`} gefärbt. Diese Zahl kommt nach oben (Zähler).`,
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
          `Die untere Zahl ist der Nenner. Sie sagt, in wie viele Teile das Bild geteilt ist.`,
          `Der Nenner ist ${n}. Suche Bilder mit ${n} Teilen.`,
          `Der Zähler ist ${k}. ${k === 1 ? 'Genau 1 Teil muss' : `Genau ${k} Teile müssen`} gefärbt sein.`,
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
          'Zähle alle Teile im Bild. Diese Zahl kommt nach unten (Nenner).',
          `Das Bild hat ${n} Teile. Zähle jetzt nur die weissen Teile.`,
          `${m === 1 ? '1 Teil ist' : `${m} Teile sind`} weiss. Diese Zahl kommt nach oben (Zähler).`,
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
const ZAHLWORT = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn']
const BRUCHNAME: Record<number, string> = { 2: 'Zweitel', 3: 'Drittel', 4: 'Viertel', 5: 'Fünftel', 6: 'Sechstel', 7: 'Siebtel', 8: 'Achtel', 9: 'Neuntel', 10: 'Zehntel', 11: 'Elftel' }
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
          d === 2 ? 'Hälfte heisst: Das Ganze hat 2 gleich grosse Teile.' : `${BRUCHNAME[d]} heisst: Das Ganze hat ${d} gleich grosse Teile.`,
          `Suche ein Bild mit ${d} Teilen.`,
          `${k === 1 ? 'Genau 1 Teil muss' : `Genau ${k} Teile müssen`} gefärbt sein: ${wort} = ${bruch(k, d)}.`,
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
          'Der Nenner (unten) zeigt: Wie viele Teile sind es insgesamt?',
          'Der Zähler (oben) zeigt: Wie viele Teile sind gefärbt?',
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
          `Der Nenner ist ${n}. Das Bild hat ${n} Teile.`,
          `Der Zähler ist ${k}. Du färbst ${k === 1 ? '1 Teil' : `${k} Teile`}.`,
          `Färbe ${k === 1 ? '1 Teil' : `${k} der ${n} Teile`}. Du kannst selbst wählen, welche.`,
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

/**
 * Vorlage «Brüche sagen und schreiben» (Brüche, Stufe 1, Theorie, Multiple Choice ohne Bild, 4 Antworten).
 * Vier Fragearten: A) «drei Viertel» wird Bruch, B) Bruch wird Wort, C) «3 von 4» wird Bruch, D) Hälfte, Drittel, Viertel.
 */
export function bruchSprechenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const gross = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
  const wort = (k: number, d: number) => `${ZAHLWORT[k]} ${BRUCHNAME[d]}`
  const schwer = (n: number): Schwierigkeit => (n <= 6 ? 1 : n <= 8 ? 2 : 3)
  /* Pro Nenner zwei Zähler, damit die Aufgabenmenge überschaubar bleibt */
  const zaehlerFuer = (n: number): number[] => {
    const a = ((n * 2) % (n - 1)) + 1
    return a === n - 1 ? [1, n - 1] : [a, n - 1]
  }
  const merke = '{1|2} ist die Hälfte\n{1|3} ist ein Drittel\n{1|4} ist ein Viertel\n{3|4} ist drei Viertel\n«3 von 4» ist {3|4}'
  const erkl = (text: string | null): Aufgabe['erklaerung'] => ({
    schritte: text ? [{ titel: 'So geht es', text, bild: null }] : [],
    merkeTitel: 'Brüche sagen',
    merkeBild: null,
    merke,
    kontrolle: null,
  })
  const antworten = (richtig: { text: string; feedback: string }, falsch: { text: string; feedback: string }[]) => ({
    antworten: [richtig, ...falsch],
    richtig: 0,
    mischen: true,
  })
  const einfach = (id: string, schwierigkeit: Schwierigkeit, frage: string, a: ReturnType<typeof antworten>, hinweise: string[], erklaerung: Aufgabe['erklaerung']) =>
    ergebnis.push({ id: `bruch-sprechen-${id}`, vorlage: 'bruch-sprechen', schwierigkeit, themaId, stufe, frage, bild: null, ...a, hinweise, erklaerung })

  for (let n = 3; n <= 10; n++) {
    for (const k of zaehlerFuer(n)) {
      const w = wort(k, n)
      const name = BRUCHNAME[n]
      const nahe = n + 1 // falsches Wort: ein Teil mehr
      // A) Wort wird Bruch
      const dritteA = k > 1
        ? { text: bruch(1, n), feedback: `Das ist nur ein ${name}. Bei «${w}» sind es ${k} davon: ${k} kommt oben hin.` }
        : { text: bruch(2, n), feedback: `Das wären zwei ${name}. «${w}» ist nur ein Teil, also ${bruch(1, n)}.` }
      einfach(
        `wort-${n}-${k}`,
        schwer(n),
        `Wie schreibt man «${w}» als Bruch?`,
        antworten(
          { text: bruch(k, n), feedback: `Richtig! «${w}»: ${nTeile(k)} (oben), und ${name} heisst, dass es ${n} gleich grosse Teile gibt (unten).` },
          [
            { text: bruch(n, k), feedback: `Fast: Zähler und Nenner sind vertauscht. Die Zahl vor dem Wort kommt oben hin: ${k} oben, ${n} unten.` },
            { text: bruch(k, nahe), feedback: `${BRUCHNAME[nahe]} würde ${nahe} Teile heissen. ${name} heisst ${n} gleich grosse Teile: ${bruch(k, n)}.` },
            dritteA,
          ],
        ),
        [
          `Die Zahl vor dem Wort («${ZAHLWORT[k]}») kommt nach oben. Das Wort sagt dir die Zahl unten.`,
          `${name} heisst ${n} Teile. Oben steht also ${k}, unten ${n}.`,
        ],
        erkl(`«${w}»:\nDie ${k} kommt nach oben.\n${name} heisst ${n} Teile: Die ${n} kommt nach unten.\nAlso ${bruch(k, n)}.`),
      )

      // B) Bruch wird Wort
      const falschNenner = wort(k, nahe)
      const falschZaehler = wort(k + 1 <= 9 ? k + 1 : k - 1, n)
      const dritteB = k >= 2
        ? { text: gross(wort(n, k)), feedback: `Das ist vertauscht: Der Zähler (${k}) wird zuerst gesagt, der Nenner (${n}) gibt das Wort.` }
        : { text: gross(wort(k, n >= 5 ? n - 2 : n + 2)), feedback: `Das Wort kommt vom Nenner (unten). Unten steht ${n}, das heisst ${name}.` }
      einfach(
        `lesen-${n}-${k}`,
        schwer(n),
        `Wie liest man ${bruch(k, n)}?`,
        antworten(
          { text: gross(w), feedback: `Richtig! ${bruch(k, n)}: oben ${k}, unten ${n} (${name}). Also «${w}».` },
          [
            { text: gross(falschNenner), feedback: `Unten steht ${n}, nicht ${nahe}. ${n} Teile heissen ${name}.` },
            { text: gross(falschZaehler), feedback: `Oben steht ${k}, nicht ${k + 1 <= 9 ? k + 1 : k - 1}. Die obere Zahl sagt, wie viele Teile gemeint sind.` },
            dritteB,
          ],
        ),
        [
          'Zuerst sagst du die obere Zahl. Die untere Zahl gibt das Wort (Drittel, Viertel …).',
          `Oben steht ${k}, also «${ZAHLWORT[k]}». Unten steht ${n}, das ist ein ${name}.`,
        ],
        erkl(`${bruch(k, n)}:\nOben steht ${k}. Unten steht ${n}, das heisst ${name}.\nAlso «${w}».`),
      )

      // C) «3 von 4» wird Bruch
      const sachen = ['Pizza', 'Schokolade', 'Kuchen', 'Wassermelone']
      const sache = sachen[(n + k) % sachen.length]
      const stuecke = (x: number) => (x === 1 ? '1 Stück' : `${x} Stücke`)
      const dritteC = k > 1
        ? { text: bruch(1, n), feedback: `Das wäre nur 1 Stück von ${n}. Du hast ${k} Stücke gegessen: ${bruch(k, n)}.` }
        : { text: bruch(2, n), feedback: `Das wären 2 Stücke von ${n}. Du hast nur 1 Stück gegessen: ${bruch(1, n)}.` }
      einfach(
        `von-${n}-${k}`,
        schwer(n),
        `Eine ${sache} ist in ${n} gleich grosse Stücke geteilt. Du isst ${stuecke(k)}. Welcher Bruch ist das?`,
        antworten(
          { text: bruch(k, n), feedback: `Richtig! ${k} von ${n} Stücken ist ${bruch(k, n)}: ${nTeile(k)} gegessen (oben), ${n} Teile insgesamt (unten).` },
          [
            { text: bruch(n, k), feedback: `Vertauscht: Oben steht, wie viele Stücke du gegessen hast (${k}), unten, wie viele Stücke es insgesamt gibt (${n}).` },
            { text: bruch(k, n + k), feedback: `Du hast ${k} und ${n} zusammengezählt. Unten steht aber nur, in wie viele Stücke das Ganze geteilt ist: ${n}.` },
            dritteC,
          ],
        ),
        [
          'Oben: wie viele Stücke du isst. Unten: wie viele Stücke es insgesamt sind.',
          `Gegessen: ${k}. Insgesamt: ${n}.`,
        ],
        erkl(`«${k} von ${n}»:\nOben: ${k} Stücke gegessen. Unten: ${n} Stücke insgesamt.\nAlso ${bruch(k, n)}.`),
      )
    }
  }

  // D) Hälfte, Drittel, Viertel
  const d = (id: string, frage: string, r: { text: string; feedback: string }, f: { text: string; feedback: string }[], hinweis: string) =>
    einfach(`d-${id}`, 1, frage, antworten(r, f), [hinweis], erkl(null))
  d('haelfte-bruch', 'Welcher Bruch ist die Hälfte?',
    { text: bruch(1, 2), feedback: 'Richtig! Die Hälfte ist 1 von 2 gleich grossen Teilen.' },
    [
      { text: bruch(1, 3), feedback: '{1|3} ist ein Drittel: das Ganze ist in 3 Teile geteilt, nicht in 2.' },
      { text: bruch(2, 1), feedback: 'Vertauscht: Die Hälfte ist 1 Teil von 2, also {1|2}.' },
      { text: bruch(1, 4), feedback: '{1|4} ist ein Viertel: das Ganze ist in 4 Teile geteilt, nicht in 2.' },
    ], 'Hälfte: Das Ganze hat 2 gleich grosse Teile. Du nimmst 1 davon.')
  d('viertel-bruch', 'Welcher Bruch ist ein Viertel?',
    { text: bruch(1, 4), feedback: 'Richtig! Ein Viertel ist 1 von 4 gleich grossen Teilen.' },
    [
      { text: bruch(4, 1), feedback: 'Vertauscht: Ein Viertel ist 1 Teil von 4, also {1|4}.' },
      { text: bruch(1, 2), feedback: '{1|2} ist die Hälfte: das Ganze ist in 2 Teile geteilt, nicht in 4.' },
      { text: bruch(1, 3), feedback: '{1|3} ist ein Drittel: das Ganze ist in 3 Teile geteilt, nicht in 4.' },
    ], 'Viertel kommt von «vier»: Das Ganze wird in 4 gleich grosse Teile geteilt.')
  d('drittel-bruch', 'Welcher Bruch ist ein Drittel?',
    { text: bruch(1, 3), feedback: 'Richtig! Ein Drittel ist 1 von 3 gleich grossen Teilen.' },
    [
      { text: bruch(3, 1), feedback: 'Vertauscht: Ein Drittel ist 1 Teil von 3, also {1|3}.' },
      { text: bruch(1, 2), feedback: '{1|2} ist die Hälfte: das Ganze ist in 2 Teile geteilt, nicht in 3.' },
      { text: bruch(1, 4), feedback: '{1|4} ist ein Viertel: das Ganze ist in 4 Teile geteilt, nicht in 3.' },
    ], 'Drittel kommt von «drei»: Das Ganze wird in 3 gleich grosse Teile geteilt.')
  d('haelfte-wort', `Wie sagt man zu ${bruch(1, 2)}?`,
    { text: 'Die Hälfte', feedback: 'Richtig! {1|2} sagt man «die Hälfte».' },
    [
      { text: 'Ein Drittel', feedback: 'Ein Drittel ist {1|3}. Bei {1|2} ist das Ganze in 2 Teile geteilt.' },
      { text: 'Ein Viertel', feedback: 'Ein Viertel ist {1|4}. Bei {1|2} ist das Ganze in 2 Teile geteilt.' },
      { text: 'Zwei Ganze', feedback: 'Ganze wären mehr als ein Ganzes. {1|2} ist weniger als ein Ganzes: die Hälfte.' },
    ], 'Unten steht 2: Das Ganze ist in 2 gleich grosse Teile geteilt. Dafür gibt es ein besonderes Wort.')
  d('viertel-wort', `Wie sagt man zu ${bruch(1, 4)}?`,
    { text: 'Ein Viertel', feedback: 'Richtig! {1|4} sagt man «ein Viertel».' },
    [
      { text: 'Die Hälfte', feedback: 'Die Hälfte ist {1|2}. Bei {1|4} ist das Ganze in 4 Teile geteilt.' },
      { text: 'Ein Drittel', feedback: 'Ein Drittel ist {1|3}. Bei {1|4} ist das Ganze in 4 Teile geteilt.' },
      { text: 'Vier Ganze', feedback: 'Ganze wären mehr als ein Ganzes. {1|4} ist nur ein kleiner Teil: ein Viertel.' },
    ], 'Unten steht 4: Das Ganze ist in 4 gleich grosse Teile geteilt.')
  d('drittel-wort', `Wie sagt man zu ${bruch(1, 3)}?`,
    { text: 'Ein Drittel', feedback: 'Richtig! {1|3} sagt man «ein Drittel».' },
    [
      { text: 'Die Hälfte', feedback: 'Die Hälfte ist {1|2}. Bei {1|3} ist das Ganze in 3 Teile geteilt.' },
      { text: 'Ein Viertel', feedback: 'Ein Viertel ist {1|4}. Bei {1|3} ist das Ganze in 3 Teile geteilt.' },
      { text: 'Drei Ganze', feedback: 'Ganze wären mehr als ein Ganzes. {1|3} ist nur ein kleiner Teil: ein Drittel.' },
    ], 'Unten steht 3: Das Ganze ist in 3 gleich grosse Teile geteilt.')
  return ergebnis
}

/**
 * Vorlage «Stimmt das?» (Brüche, Stufe 1, Theorie): Eine Aussage, zwei feste Antworten «Stimmt» und «Stimmt nicht».
 * Vier Gruppen: A) Begriffe Zähler/Nenner, B) Zahlen im Bruch, C) Wörter und Zeichen, D) Hälfte, Drittel, Viertel.
 * Etwa die Hälfte der Aussagen stimmt.
 */
export function stimmtDasAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const gross = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
  const wort = (k: number, d: number) => `${ZAHLWORT[k]} ${BRUCHNAME[d]}`
  const schwer = (n: number): Schwierigkeit => (n <= 6 ? 1 : n <= 8 ? 2 : 3)
  const zaehlerFuer = (n: number) => ((n * 2) % (n - 1)) + 1
  const erklaerung: Aufgabe['erklaerung'] = {
    schritte: [
      {
        titel: 'So prüfst du eine Aussage',
        text: 'Schau: Welche Zahl steht oben (Zähler)?\nWelche steht unten (Nenner)?\nDann prüfst du die Aussage.',
        bild: null,
      },
    ],
    merkeTitel: 'Merke dir',
    merkeBild: null,
    merke: 'Zähler (oben): wie viele Teile.\nNenner (unten): in wie viele Teile geteilt wird.\n{1|2} ist die Hälfte, {1|3} ein Drittel, {1|4} ein Viertel.',
    kontrolle: null,
  }
  /** «fakt» sagt immer, wie es wirklich ist (auch bei einer falschen Aussage). */
  const aussage = (id: string, schwierigkeit: Schwierigkeit, text: string, wahr: boolean, fakt: string, hinweis2: string) =>
    ergebnis.push({
      id: `stimmt-das-${id}`,
      vorlage: 'stimmt-das',
      schwierigkeit,
      themaId,
      stufe,
      frage: text,
      bild: null,
      antworten: [
        { text: 'Stimmt', feedback: wahr ? `Richtig! ${fakt}` : `Das stimmt nicht. ${fakt}` },
        { text: 'Stimmt nicht', feedback: wahr ? `Doch, das stimmt. ${fakt}` : `Richtig! Das stimmt nicht. ${fakt}` },
      ],
      richtig: wahr ? 0 : 1,
      mischen: false,
      hinweise: ['Oben steht der Zähler, unten der Nenner.', hinweis2],
      erklaerung,
    })

  // A) Begriffe
  const ZN = 'Der Zähler ist die obere Zahl, der Nenner die untere. Der Nenner nennt, in wie viele gleich grosse Teile das Ganze geteilt ist.'
  aussage('a1', 1, 'Der Nenner steht unter dem Bruchstrich.', true, 'Der Nenner ist die untere Zahl.', ZN)
  aussage('a2', 1, 'Im Nenner steht, in wie viele gleich grosse Teile das Ganze geteilt ist.', true, 'Der Nenner (unten) sagt, in wie viele gleich grosse Teile das Ganze geteilt ist.', ZN)
  aussage('a3', 1, 'Der Zähler steht über dem Bruchstrich.', true, 'Der Zähler ist die obere Zahl.', ZN)
  aussage('a4', 1, 'Der Zähler sagt, wie viele Teile gemeint sind.', true, 'Der Zähler (oben) sagt, wie viele Teile gemeint sind.', ZN)
  aussage('a5', 1, 'Der Zähler steht unter dem Bruchstrich.', false, 'Der Zähler steht über dem Bruchstrich. Unter dem Strich steht der Nenner.', ZN)
  aussage('a6', 1, 'Der Nenner sagt, wie viele Teile gefärbt sind.', false, 'Wie viele Teile gemeint sind, sagt der Zähler (oben). Der Nenner (unten) sagt, in wie viele Teile geteilt wird.', ZN)
  aussage('a7', 1, 'Der Nenner steht über dem Bruchstrich.', false, 'Der Nenner steht unter dem Bruchstrich. Über dem Strich steht der Zähler.', ZN)
  aussage('a8', 1, 'Der Zähler sagt, in wie viele Teile das Ganze geteilt ist.', false, 'Das sagt der Nenner (unten). Der Zähler (oben) sagt, wie viele Teile gemeint sind.', ZN)

  for (let n = 3; n <= 10; n++) {
    const k = zaehlerFuer(n)
    const b = bruch(k, n)
    // B) Zahlen im Bruch: drei Muster, die Wahrheit wechselt
    const w1 = n % 2 === 0
    if (n % 4 < 2) {
      aussage(`b1-${n}`, schwer(n), `Beim Bruch ${b} ist der Nenner ${w1 ? n : k}.`, w1, `Beim Bruch ${b} ist der Nenner ${n} (die untere Zahl). Der Zähler ist ${k}.`, `Bei ${b} steht oben die ${k} und unten die ${n}. Der Nenner ist die untere Zahl.`)
    } else {
      aussage(`b1-${n}`, schwer(n), `Beim Bruch ${b} ist der Zähler ${w1 ? k : n}.`, w1, `Beim Bruch ${b} ist der Zähler ${k} (die obere Zahl). Der Nenner ist ${n}.`, `Bei ${b} steht oben die ${k} und unten die ${n}. Der Zähler ist die obere Zahl.`)
    }
    const w2 = (n + 1) % 2 === 0
    aussage(`b2-${n}`, schwer(n), `Bei ${b} ist das Ganze in ${w2 ? n : k} gleich grosse Teile geteilt.`, w2, `Bei ${b} ist das Ganze in ${n} gleich grosse Teile geteilt, denn der Nenner (unten) ist ${n}.`, `Die Zahl, in wie viele Teile geteilt wird, steht unten (Nenner). Bei ${b} ist das die ${n}.`)
    const w3 = (n + 2) % 2 === 0
    aussage(`b3-${n}`, schwer(n), `Bei ${b} ${sindTeile(w3 ? k : n)} gefärbt.`, w3, `Bei ${b} ${sindTeile(k)} gefärbt, denn der Zähler (oben) ist ${k}. Geteilt ist in ${n} Teile.`, `Wie viele Teile gefärbt sind, sagt der Zähler (oben). Bei ${b} ist das die ${k}.`)

    // C) Wörter und Zeichen
    const w = wort(k, n)
    const wahrC = Math.floor(n / 2) % 2 === 0
    if (n % 2 === 0) {
      aussage(`c-${n}`, schwer(n), `«${gross(w)}» schreibt man ${wahrC ? b : bruch(n, k)}.`, wahrC, `«${gross(w)}» schreibt man ${b}: ${k} oben (Zähler), und ${BRUCHNAME[n]} heisst ${n} Teile, also ${n} unten (Nenner).`, `Die Zahl vor dem Wort kommt oben hin (${k}). Das Wort sagt, wie viele Teile es gibt: ${BRUCHNAME[n]} = ${n}.`)
    } else {
      aussage(`c-${n}`, schwer(n), `${b} liest man «${wahrC ? w : wort(k, n + 1)}».`, wahrC, `${b} liest man «${w}»: oben ${k}, unten ${n} (${BRUCHNAME[n]}).`, `Oben steht ${k}, das ist «${ZAHLWORT[k]}». Unten steht ${n}, das Wort dazu ist ${BRUCHNAME[n]}.`)
    }
  }

  // D) Hälfte, Drittel, Viertel
  const HV = 'Die Hälfte ist {1|2}, ein Drittel ist {1|3}, ein Viertel ist {1|4}. Die untere Zahl sagt, in wie viele Teile geteilt wird.'
  aussage('d1', 1, 'Die Hälfte schreibt man {1|2}.', true, 'Die Hälfte ist 1 von 2 gleich grossen Teilen: {1|2}.', HV)
  aussage('d2', 1, 'Ein Viertel schreibt man {1|3}.', false, 'Ein Viertel ist 1 von 4 gleich grossen Teilen: {1|4}. {1|3} ist ein Drittel.', HV)
  aussage('d3', 1, '«3 von 4» ist dasselbe wie {3|4}.', true, '«3 von 4» heisst: 3 Teile von 4 Teilen, also {3|4}.', HV)
  aussage('d4', 1, '«3 von 4» ist dasselbe wie {4|3}.', false, '«3 von 4» heisst: 3 Teile (oben) von 4 Teilen (unten), also {3|4}.', HV)
  return ergebnis
}

/**
 * Vorlage «Grösser oder kleiner? (gleicher Nenner)» (Brüche, Stufe 2, Multiple Choice).
 * A/B) zwei Brüche mit Bild, mal «grösser», mal «kleiner» gefragt. C) zwei Brüche ohne Bild. D) drei Brüche, grösster oder kleinster.
 * Beide Brüche haben immer den gleichen Nenner: die Teile sind gleich gross, nur die Zahl der gefärbten Teile entscheidet.
 */
export function bruchVergleichenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const formFuer = (n: number): Form => (n <= 8 ? 'streifen' : 'rechteck')
  const bildKarte = (form: Form, k: number, n: number) => ({
    text: bruch(k, n),
    svg: bildSvg(form, n, k),
    alt: `${formName[form]}, in ${n} gleich grosse Teile geteilt, ${k} davon gefärbt.`,
    feedback: '',
  })
  /** zahlen = die Zähler, wie sie im Bild untereinander stehen */
  const erklaerung = (n: number, zahlen: number[], gross: boolean): Aufgabe['erklaerung'] => ({
    schritte: [
      {
        titel: 'So geht es',
        text: `Unten steht überall ${n}: Alle Teile sind gleich gross.\nDarum zählst du nur die gefärbten Teile.\n${gross ? 'Mehr' : 'Weniger'} gefärbte Teile heisst ${gross ? 'grösser' : 'kleiner'}.`,
        bild: null,
        vergleich: { n, zahlen, gross },
      },
    ],
    merkeTitel: 'Merke dir',
    merkeBild: null,
    merkeVergleich: { n: 8, zahlen: [3, 5], gross: true, ruhig: true },
    merke: 'Gleicher Nenner: gleich grosse Teile.\nDer Bruch mit dem grösseren Zähler ist grösser.',
    kontrolle: null,
  })
  const hinweise = (gross: boolean): string[] => [
    'Beide Brüche haben unten die gleiche Zahl. Das heisst: Die Teile sind gleich gross.',
    `Schau nur auf die obere Zahl: Wer hat ${gross ? 'mehr' : 'weniger'} gefärbte Teile?`,
  ]
  const wortGross = (gross: boolean) => (gross ? 'grösser' : 'kleiner')
  const feedbackRichtig = (n: number, wahl: number, andere: number, gross: boolean) =>
    `Richtig! Die Teile sind gleich gross (unten ${n}). ${bruch(wahl, n)} hat ${gross ? '' : 'nur '}${gefaerbteTeile(wahl)}, ${bruch(andere, n)} hat ${gross ? 'nur ' : ''}${gefaerbteTeile(andere)}.`
  const feedbackFalsch = (n: number, gewaehlt: number, richtigK: number, gross: boolean) =>
    `Die Teile sind gleich gross, denn unten steht bei beiden ${n}. Bei ${bruch(gewaehlt, n)} ${sindTeile(gewaehlt)} gefärbt, bei ${bruch(richtigK, n)} ${richtigK === 1 ? 'ist es 1 Teil' : `sind es ${richtigK}`}. ${gross ? 'Mehr' : 'Weniger'} gefärbte Teile heisst ${wortGross(gross)}: ${bruch(richtigK, n)}.`
  const schwerPaar = (n: number, diff: number): Schwierigkeit =>
    (n <= 5 && diff >= 2) || (n <= 6 && diff >= 3) ? 1 : n >= 9 && diff === 1 ? 3 : 2

  // A/B) zwei Brüche mit Bild
  let wechsel = 0
  for (let n = 3; n <= 10; n++) {
    const paare: [number, number][] = []
    for (let a = 1; a < n; a++) for (let b = a + 1; b < n; b++) paare.push([a, b])
    const anzahl = Math.min(6, paare.length)
    for (let i = 0; i < anzahl; i++) {
      const [a, b] = paare[Math.floor((i * paare.length) / anzahl)]
      const gross = wechsel++ % 2 === 0
      const form = formFuer(n)
      const richtigK = gross ? b : a
      const falschK = gross ? a : b
      const karte1 = { ...bildKarte(form, richtigK, n), feedback: feedbackRichtig(n, richtigK, falschK, gross) }
      const karte2 = { ...bildKarte(form, falschK, n), feedback: feedbackFalsch(n, falschK, richtigK, gross) }
      ergebnis.push({
        id: `bruch-vergleichen-bild-${n}-${a}-${b}`,
        vorlage: 'bruch-vergleichen',
        schwierigkeit: schwerPaar(n, b - a),
        themaId,
        stufe,
        frage: `Welcher Bruch ist ${wortGross(gross)}?`,
        bild: null,
        antworten: [karte1, karte2],
        richtig: 0,
        mischen: true,
        hinweise: hinweise(gross),
        erklaerung: erklaerung(n, gross ? [falschK, richtigK] : [richtigK, falschK], gross),
      })
    }
  }

  // C) zwei Brüche ohne Bild
  const ohneBild: [number, number, number][] = [[5, 2, 4], [6, 2, 5]]
  for (let n = 7; n <= 10; n++) ohneBild.push([n, n - 3, n - 2], [n, 2, n - 1])
  ohneBild.forEach(([n, a, b], i) => {
    const gross = i % 2 === 1
    const richtigK = gross ? b : a
    const falschK = gross ? a : b
    ergebnis.push({
      id: `bruch-vergleichen-text-${n}-${a}-${b}`,
      vorlage: 'bruch-vergleichen',
      schwierigkeit: b - a === 1 ? 3 : 2,
      themaId,
      stufe,
      frage: `Welcher Bruch ist ${wortGross(gross)}: ${bruch(a, n)} oder ${bruch(b, n)}?`,
      bild: null,
      antworten: [
        { text: bruch(richtigK, n), feedback: feedbackRichtig(n, richtigK, falschK, gross) },
        { text: bruch(falschK, n), feedback: feedbackFalsch(n, falschK, richtigK, gross) },
      ],
      richtig: 0,
      mischen: true,
      hinweise: hinweise(gross),
      erklaerung: erklaerung(n, gross ? [falschK, richtigK] : [richtigK, falschK], gross),
    })
  })

  // D) drei Brüche
  let w3 = 0
  for (let n = 6; n <= 10; n++) {
    const mitte = Math.floor(n / 2)
    for (const zahlen of [[1, mitte, n - 1], [2, mitte + 1, n - 1]]) {
      const gross = w3++ % 2 === 0
      const sortiert = [...zahlen].sort((x, y) => x - y)
      const richtigK = gross ? sortiert[2] : sortiert[0]
      const rest = zahlen.filter((x) => x !== richtigK)
      ergebnis.push({
        id: `bruch-vergleichen-drei-${n}-${zahlen.join('-')}`,
        vorlage: 'bruch-vergleichen',
        schwierigkeit: n >= 9 ? 3 : 2,
        themaId,
        stufe,
        frage: `Welcher Bruch ist der ${gross ? 'grösste' : 'kleinste'}?`,
        bild: null,
        antworten: [
          { text: bruch(richtigK, n), feedback: `Richtig! Alle drei haben gleich grosse Teile (unten ${n}). ${bruch(richtigK, n)} hat ${gross ? 'am meisten' : 'am wenigsten'} gefärbte Teile: ${richtigK}.` },
          ...rest.map((k) => ({
            text: bruch(k, n),
            feedback: `Alle drei Brüche haben gleich grosse Teile (unten ${n}). Der ${gross ? 'grösste' : 'kleinste'} hat ${gross ? 'am meisten' : 'am wenigsten'} gefärbte Teile: ${bruch(richtigK, n)}. Bei ${bruch(k, n)} sind es ${k}.`,
          })),
        ],
        richtig: 0,
        mischen: true,
        hinweise: [
          'Unten steht überall dieselbe Zahl. Die Teile sind gleich gross.',
          `Schau nur auf die oberen Zahlen: ${zahlen.join(', ')}. Welche ist die ${gross ? 'grösste' : 'kleinste'}?`,
        ],
        erklaerung: erklaerung(n, zahlen, gross),
      })
    }
  }
  return ergebnis
}

/**
 * Vorlage «Grösser oder kleiner? (gleicher Zähler)» (Brüche, Stufe 2, Multiple Choice).
 * Beide Brüche haben gleich viele gefärbte Teile, aber verschieden viele Teile insgesamt: Je grösser der Nenner, desto kleiner die Teile.
 * A/B) zwei Streifenbilder (grösser/kleiner), C) ohne Bild, D) drei Brüche, E) «Welcher Satz stimmt?».
 */
export function bruchVergleichenZaehlerAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const vorlage = 'bruch-vergleichen-zaehler'
  const wortGross = (gross: boolean) => (gross ? 'grösser' : 'kleiner')
  /** Leicht: ein Nenner mehr als doppelt so gross; schwer: Nenner liegen nebeneinander */
  const schwerNenner = (n1: number, n2: number): Schwierigkeit => (n2 - n1 === 1 && n1 >= 5 ? 3 : n2 >= 2 * n1 ? 1 : 2)
  const karte = (z: number, n: number, feedback: string) => ({
    text: bruch(z, n),
    svg: bildSvg('streifen', n, z),
    alt: `Ein Streifen, in ${n} gleich grosse Teile geteilt, ${z} davon gefärbt.`,
    feedback,
  })
  /** nenner = die Nenner, wie sie im Bild untereinander stehen */
  const erklaerung = (z: number, nenner: number[], gross: boolean): Aufgabe['erklaerung'] => ({
    schritte: [
      {
        titel: 'So geht es',
        text: `${nenner.length > 2 ? 'Alle' : 'Beide'} haben ${gefaerbteTeile(z)}.\nJe grösser die Zahl unten, desto kleiner sind die Teile.\nDarum ist der Bruch mit der ${gross ? 'kleineren' : 'grösseren'} Zahl unten ${gross ? 'grösser' : 'kleiner'}.`,
        bild: null,
        vergleich: { n: nenner[0], zahlen: nenner.map(() => z), gross, nenner },
      },
    ],
    merkeTitel: 'Merke dir',
    merkeBild: null,
    merkeVergleich: { n: 4, zahlen: [3, 3], gross: true, ruhig: true, nenner: [4, 8] },
    merke: 'Gleicher Zähler: gleich viele Teile.\nKleinerer Nenner: grössere Teile, also grösserer Bruch.',
    kontrolle: null,
  })
  const hinweise = (z: number): string[] => [
    `Beide Brüche haben ${gefaerbteTeile(z)}. Worin unterscheiden sie sich?`,
    'Schau auf die Grösse eines einzelnen Teils: Ist ein Achtel grösser oder kleiner als ein Viertel?',
    'Stell dir eine Pizza vor: In 8 Stücke geschnitten sind die Stücke kleiner als in 4 Stücke geschnitten.',
  ]
  const feedbackRichtig = (z: number, wahl: number, andere: number, gross: boolean) =>
    `Richtig! Beide haben ${gefaerbteTeile(z)}, aber ${BRUCHNAME[wahl]} sind ${gross ? 'grösser' : 'kleiner'} als ${BRUCHNAME[andere]}. Darum ist ${bruch(z, wahl)} ${wortGross(gross)}.`
  const feedbackFalsch = (z: number, gewaehlt: number, richtigN: number, gross: boolean) =>
    `Fast. Beachte: Je mehr Teile ein Ganzes hat, desto kleiner sind die Teile. ${BRUCHNAME[gewaehlt]} sind ${gross ? 'kleiner' : 'grösser'} als ${BRUCHNAME[richtigN]}, darum ist ${bruch(z, richtigN)} ${wortGross(gross)}.`

  // Alle Möglichkeiten (Zähler 1 bis 4, Nenner 3 bis 10), gleichmässig verteilt ausgewählt
  const alle: [number, number, number][] = []
  for (let z = 1; z <= 4; z++) for (let n1 = Math.max(z + 1, 2); n1 <= 9; n1++) for (let n2 = n1 + 1; n2 <= 10; n2++) alle.push([z, n1, n2])
  const waehle = (anzahl: number, versatz: number) => Array.from({ length: anzahl }, (_, i) => alle[Math.floor(((i + versatz) * alle.length) / (anzahl + 1))])

  // A/B) zwei Streifenbilder
  const bildPaare = waehle(40, 0.5)
  bildPaare.forEach(([z, n1, n2], i) => {
    const gross = i % 2 === 0
    const richtigN = gross ? n1 : n2
    const falschN = gross ? n2 : n1
    ergebnis.push({
      id: `${vorlage}-bild-${z}-${n1}-${n2}`,
      vorlage,
      schwierigkeit: schwerNenner(n1, n2),
      themaId,
      stufe,
      frage: `Welcher Bruch ist ${wortGross(gross)}?`,
      bild: null,
      antworten: [karte(z, richtigN, feedbackRichtig(z, richtigN, falschN, gross)), karte(z, falschN, feedbackFalsch(z, falschN, richtigN, gross))],
      richtig: 0,
      mischen: true,
      hinweise: hinweise(z),
      erklaerung: erklaerung(z, [n1, n2], gross),
    })
  })

  // C) zwei Brüche ohne Bild
  const ohneBild: [number, number, number][] = [[3, 4, 8], [2, 5, 6], [1, 3, 9], [4, 5, 7], [2, 3, 10], [3, 6, 7], [1, 4, 5], [2, 7, 8]]
  ohneBild.forEach(([z, n1, n2], i) => {
    const gross = i % 2 === 1
    const richtigN = gross ? n1 : n2
    const falschN = gross ? n2 : n1
    const [x, y] = i % 4 < 2 ? [n1, n2] : [n2, n1]
    ergebnis.push({
      id: `${vorlage}-text-${z}-${n1}-${n2}`,
      vorlage,
      schwierigkeit: schwerNenner(n1, n2),
      themaId,
      stufe,
      frage: `Welcher Bruch ist ${wortGross(gross)}: ${bruch(z, x)} oder ${bruch(z, y)}?`,
      bild: null,
      antworten: [{ text: bruch(z, richtigN), feedback: feedbackRichtig(z, richtigN, falschN, gross) }, { text: bruch(z, falschN), feedback: feedbackFalsch(z, falschN, richtigN, gross) }],
      richtig: 0,
      mischen: true,
      hinweise: hinweise(z),
      erklaerung: erklaerung(z, [n1, n2], gross),
    })
  })

  // D) drei Brüche mit gleichem Zähler
  const drei: [number, number[]][] = [[1, [3, 5, 8]], [2, [5, 3, 9]], [3, [4, 7, 10]], [1, [4, 6, 10]], [2, [3, 7, 5]], [3, [5, 8, 6]]]
  drei.forEach(([z, nenner], i) => {
    const gross = i % 2 === 0
    const richtigN = gross ? Math.min(...nenner) : Math.max(...nenner)
    const rest = nenner.filter((x) => x !== richtigN)
    ergebnis.push({
      id: `${vorlage}-drei-${z}-${nenner.join('-')}`,
      vorlage,
      schwierigkeit: 3,
      themaId,
      stufe,
      frage: `Welcher Bruch ist der ${gross ? 'grösste' : 'kleinste'}?`,
      bild: null,
      antworten: [
        { text: bruch(z, richtigN), feedback: `Richtig! Alle drei haben ${gefaerbteTeile(z)}. ${BRUCHNAME[richtigN]} sind ${gross ? 'am grössten' : 'am kleinsten'}, darum ist ${bruch(z, richtigN)} ${gross ? 'der grösste' : 'der kleinste'}.` },
        ...rest.map((n) => ({
          text: bruch(z, n),
          feedback: `Alle drei haben ${gefaerbteTeile(z)}. Je grösser die Zahl unten, desto kleiner die Teile. ${gross ? 'Die grössten Teile' : 'Die kleinsten Teile'} hat ${bruch(z, richtigN)}.`,
        })),
      ],
      richtig: 0,
      mischen: true,
      hinweise: [
        `Alle drei Brüche haben ${gefaerbteTeile(z)}. Es kommt auf die Grösse der Teile an.`,
        `Schau auf die unteren Zahlen: ${nenner.join(', ')}. Je grösser die Zahl unten, desto kleiner die Teile.`,
      ],
      erklaerung: erklaerung(z, nenner, gross),
    })
  })

  // E) Welcher Satz stimmt?
  const saetze: [number, number, number][] = [[3, 4, 8], [2, 3, 6], [1, 5, 10], [3, 5, 8], [2, 4, 5], [4, 6, 9]]
  saetze.forEach(([z, n1, n2], i) => {
    const [x, y] = i % 2 === 0 ? [n1, n2] : [n2, n1]
    ergebnis.push({
      id: `${vorlage}-satz-${z}-${n1}-${n2}`,
      vorlage,
      schwierigkeit: 2,
      themaId,
      stufe,
      frage: `${bruch(z, x)} und ${bruch(z, y)}: Welcher Satz stimmt?`,
      bild: null,
      antworten: [
        { text: `Es sind gleich viele Teile, aber ${BRUCHNAME[n1]} sind grösser als ${BRUCHNAME[n2]}. Darum ist ${bruch(z, n1)} grösser als ${bruch(z, n2)}.`, feedback: `Richtig! Beide haben ${gefaerbteTeile(z)}. ${BRUCHNAME[n1]} sind grösser als ${BRUCHNAME[n2]}, darum ist ${bruch(z, n1)} grösser.` },
        { text: `${n2} ist grösser als ${n1}, also ist ${bruch(z, n2)} grösser.`, feedback: `Das ist ein häufiger Fehler. Die Zahl unten sagt, in wie viele Teile geteilt wird. Je mehr Teile, desto kleiner sind sie: ${bruch(z, n1)} ist grösser.` },
        { text: `Beide haben oben ${z}, also sind sie gleich gross.`, feedback: `Die Zahl oben sagt nur, wie viele Teile gemeint sind. Die Teile selbst sind verschieden gross: ${BRUCHNAME[n1]} sind grösser als ${BRUCHNAME[n2]}.` },
        { text: 'Das kann man nicht sagen.', feedback: `Doch, das kann man sagen: ${BRUCHNAME[n1]} sind grösser als ${BRUCHNAME[n2]}, darum ist ${bruch(z, n1)} grösser.` },
      ],
      richtig: 0,
      mischen: true,
      hinweise: hinweise(z).slice(0, 2),
      erklaerung: erklaerung(z, [n1, n2], true),
    })
  })
  return ergebnis
}

/**
 * Vorlage «Kleiner oder grösser als die Hälfte?» (Brüche, Stufe 2, Multiple Choice).
 * A) Streifenbild mit Mittellinie, B) Bruch als Text, C) «Welcher Bruch ist genau die Hälfte?», D) vier Brüche, einer ist kleiner/grösser als die Hälfte.
 * Die Antworten A/B sind immer dieselben drei: kleiner / genau / grösser.
 */
export function bruchHaelfteAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const vorlage = 'bruch-haelfte'
  /** 0 = kleiner, 1 = genau, 2 = grösser als die Hälfte */
  const lage = (z: number, n: number) => (2 * z < n ? 0 : 2 * z === n ? 1 : 2)
  const lageWort = ['kleiner als die Hälfte', 'genau die Hälfte', 'grösser als die Hälfte']
  /** Schwer: direkt neben der Hälfte oder genau die Hälfte */
  const schwerLage = (z: number, n: number): Schwierigkeit => {
    const abstand = Math.abs(2 * z - n)
    return abstand <= 1 ? 3 : abstand <= 2 ? 2 : n <= 6 || abstand >= 4 ? 1 : 2
  }
  /** Was die Hälfte ist: «4 Teile» bei geradem n, «zwischen 3 und 4 Teilen» bei ungeradem n */
  const haelfteSatz = (n: number) => (n % 2 === 0 ? `Die Hälfte von ${n} Teilen sind ${n / 2} Teile.` : `Die Hälfte von ${n} Teilen liegt zwischen ${(n - 1) / 2} und ${(n + 1) / 2} Teilen.`)
  const mitMitte = (n: number, z: number) =>
    bildSvg('streifen', n, z).replace('</svg>', '<line x1="100" y1="54" x2="100" y2="146" stroke="#1f9d4a" stroke-width="4" stroke-dasharray="7 5" stroke-linecap="round"/></svg>')
  const erklaerung = (z: number, n: number): Aufgabe['erklaerung'] => ({
    schritte: [
      {
        titel: 'So geht es',
        text: `${haelfteSatz(n)}\nDu hast ${gefaerbteTeile(z)}.\nDas ist ${['weniger als die Hälfte', 'genau die Hälfte', 'mehr als die Hälfte'][lage(z, n)]}.`,
        bild: null,
        vergleich: { n, zahlen: [z], gross: true, haelfte: true },
      },
    ],
    merkeTitel: 'Merke dir',
    merkeBild: null,
    merkeVergleich: { n: 8, zahlen: [4], gross: true, ruhig: true, haelfte: true },
    merke: 'Rechne den Zähler mal 2 und vergleiche mit dem Nenner.\nKleiner: weniger als die Hälfte.\nGleich: genau die Hälfte.\nGrösser: mehr als die Hälfte.',
    kontrolle: null,
  })
  const hinweise = (n: number): string[] => [
    `Das Ganze hat ${n} Teile. Wie viele Teile wären die Hälfte davon?`,
    'Vergleiche: Sind es weniger, gleich viele oder mehr gefärbte Teile als die Hälfte?',
    'Rechenhilfe: Verdopple den Zähler. Ist das Ergebnis kleiner als der Nenner, ist der Bruch kleiner als die Hälfte.',
  ]
  const vergleichWort = ['weniger als die Hälfte', 'genau die Hälfte', 'mehr als die Hälfte']
  /** bild = true: Die Frage war «Wie viel ist gefärbt?», also heisst es «mehr/weniger als die Hälfte», sonst «grösser/kleiner» */
  const feedbackZu = (z: number, n: number, w: number, bild = false): string => {
    const b = bruch(z, n)
    const teile = gefaerbteTeile(z)
    if (bild) return `${haelfteSatz(n)} Gefärbt ${z === 1 ? 'ist 1 Teil' : `sind ${z} Teile`}: Das ist ${vergleichWort[w]}.`
    return `${haelfteSatz(n)} ${b} hat ${teile}: ${['weniger', 'genau gleich viel', 'mehr'][w]}. ${b} ist ${lageWort[w]}.`
  }
  const dreiAntworten = (z: number, n: number, bild = false) => {
    const richtig = lage(z, n)
    return (bild ? vergleichWort : lageWort).map((w, i) => ({
      text: gross1(w),
      feedback: i === richtig ? `Richtig! ${feedbackZu(z, n, richtig, bild)}` : `Nicht ganz. ${feedbackZu(z, n, richtig, bild)}`,
    }))
  }
  const gross1 = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

  // Alle Brüche (Nenner 3 bis 10 für Bilder), gleichmässig verteilt
  const alle: [number, number][] = []
  for (let n = 3; n <= 10; n++) for (let z = 1; z < n; z++) alle.push([z, n])
  const waehle = (liste: [number, number][], anzahl: number, versatz: number) => Array.from({ length: anzahl }, (_, i) => liste[Math.floor(((i + versatz) * liste.length) / anzahl)])

  // A) Bild mit Mittellinie
  waehle(alle, 20, 0.3).forEach(([z, n]) => {
    ergebnis.push({
      id: `${vorlage}-bild-${z}-${n}`,
      vorlage,
      schwierigkeit: schwerLage(z, n),
      themaId,
      stufe,
      frage: 'Ist mehr oder weniger als die Hälfte gefärbt? Die grüne Linie ist die Mitte.',
      bild: { svg: mitMitte(n, z), alt: `Ein Streifen, in ${n} gleich grosse Teile geteilt, ${z} davon gefärbt, mit einer Linie in der Mitte.` },
      antworten: dreiAntworten(z, n, true),
      richtig: lage(z, n),
      mischen: false,
      hinweise: hinweise(n),
      erklaerung: erklaerung(z, n),
    })
  })

  // B) Bruch als Text (Nenner 3 bis 12)
  const text: [number, number][] = []
  for (let n = 3; n <= 12; n++) for (let z = 1; z < n; z++) text.push([z, n])
  waehle(text, 20, 0.7).forEach(([z, n]) => {
    ergebnis.push({
      id: `${vorlage}-text-${z}-${n}`,
      vorlage,
      schwierigkeit: schwerLage(z, n),
      themaId,
      stufe,
      frage: `Ist ${bruch(z, n)} kleiner oder grösser als die Hälfte?`,
      bild: null,
      antworten: dreiAntworten(z, n),
      richtig: lage(z, n),
      mischen: false,
      hinweise: hinweise(n),
      erklaerung: erklaerung(z, n),
    })
  })

  // C) Welcher Bruch ist genau die Hälfte?
  const genau: [number, number][] = [[4, 8], [3, 6], [5, 10], [2, 4], [6, 12], [4, 8], [3, 6], [5, 10]]
  genau.forEach(([z, n], i) => {
    const falsch: [number, number][] = [[z - 1, n], [z + 1, n], [z, n - 1 + (i % 2)]]
    const optionen = [[z, n], ...falsch.filter(([a, b]) => lage(a, b) !== 1 && a > 0 && a < b)]
    ergebnis.push({
      id: `${vorlage}-genau-${i}-${z}-${n}`,
      vorlage,
      schwierigkeit: n <= 6 ? 1 : 2,
      themaId,
      stufe,
      frage: 'Welcher Bruch ist genau die Hälfte?',
      bild: null,
      antworten: optionen.map(([a, b], j) => ({
        text: bruch(a, b),
        feedback: j === 0 ? `Richtig! Die Hälfte von ${b} Teilen sind ${a} Teile. Das ist ${bruch(a, b)}.` : `${feedbackZu(a, b, lage(a, b))}`,
      })),
      richtig: 0,
      mischen: true,
      hinweise: ['Bei der Hälfte ist die obere Zahl halb so gross wie die untere.', 'Rechne den Zähler mal 2. Kommt der Nenner heraus, ist es genau die Hälfte.'],
      erklaerung: erklaerung(z, n),
    })
  })

  // D) vier Brüche: einer ist kleiner / grösser als die Hälfte, die anderen nicht
  const kleinerPool: [number, number][] = [[2, 5], [3, 8], [1, 4], [5, 12], [2, 7], [3, 10], [4, 9], [3, 7], [5, 11], [2, 6]]
  const groesserPool: [number, number][] = [[3, 5], [5, 8], [4, 6], [7, 12], [5, 9], [7, 10], [4, 7], [6, 11], [3, 4], [5, 6]]
  const genauPool: [number, number][] = [[4, 8], [3, 6], [5, 10], [2, 4]]
  for (let i = 0; i < 12; i++) {
    const kleiner = i % 2 === 0
    const ziel = kleiner ? 0 : 2
    const richtigB = (kleiner ? kleinerPool : groesserPool)[Math.floor(i / 2)]
    // Die anderen drei liegen alle auf der anderen Seite oder genau auf der Hälfte: Genau ein Bruch passt.
    const gegen = kleiner ? groesserPool : kleinerPool
    const brueche: [number, number][] = [gegen[(i * 3) % gegen.length], gegen[(i * 3 + 4) % gegen.length], genauPool[i % genauPool.length]]
    ergebnis.push({
      id: `${vorlage}-vier-${i}`,
      vorlage,
      schwierigkeit: 3,
      themaId,
      stufe,
      frage: `Welcher Bruch ist ${kleiner ? 'kleiner' : 'grösser'} als die Hälfte?`,
      bild: null,
      antworten: [richtigB, ...brueche].map(([z, n], j) => ({
        text: bruch(z, n),
        feedback: j === 0 ? `Richtig! ${feedbackZu(z, n, ziel)}` : `Nicht ganz. ${feedbackZu(z, n, lage(z, n))}`,
      })),
      richtig: 0,
      mischen: true,
      hinweise: ['Überlege bei jedem Bruch: Wie viele Teile wären die Hälfte?', 'Rechne den Zähler mal 2 und vergleiche mit dem Nenner.'],
      erklaerung: erklaerung(richtigB[0], richtigB[1]),
    })
  }
  return ergebnis
}

/**
 * Vorlage «Zahlenstrahl ablesen» (Brüche, Stufe 2, Multiple Choice).
 * Zahlenstrahl von 0 bis 1, n Abschnitte (2 bis 10). Das Kind lernt: Abschnitte zählen, nicht Striche.
 * A) Punkt ablesen, B) wie A mit beschrifteter Mitte, C) Abschnitte zählen, D) Wie viel fehlt bis 1?
 */
export function zahlenstrahlAblesenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const vorlage = 'zahlenstrahl-ablesen'
  const abschnitte = (x: number) => (x === 1 ? '1 Abschnitt' : `${x} Abschnitte`)
  const schwerVon = (z: number, n: number): Schwierigkeit => (n >= 7 && (z === 1 || z === n - 1) ? 3 : n <= 6 ? 1 : n <= 8 ? 2 : 3)
  const alt = (n: number, mitPunkt: boolean) => `Ein Zahlenstrahl von 0 bis 1, in ${n} gleich lange Abschnitte geteilt${mitPunkt ? ', mit einem roten Punkt' : ''}.`
  const hinweiseAblesen = (n: number): string[] => [
    'Zähle die Abschnitte zwischen 0 und 1, nicht die Striche.',
    `Die Zahl der Abschnitte ist der Nenner. Hier sind es ${n}.`,
    'Zähle jetzt: Wie viele Abschnitte ist der Punkt von der 0 entfernt? Das ist der Zähler.',
  ]
  const erklaerungAblesen = (n: number, z: number, modus: 'ablesen' | 'zaehlen' | 'rest'): Aufgabe['erklaerung'] => ({
    schritte: [
      {
        titel: 'So geht es',
        text:
          modus === 'zaehlen'
            ? `Zähle die Abschnitte zwischen den Strichen, nicht die Striche.\nEs sind ${abschnitte(n)}. Der Nenner ist ${n}.`
            : modus === 'rest'
              ? `Der Punkt liegt bei ${bruch(z, n)}.\nDer Zahlenstrahl hat ${abschnitte(n)}.\n${n - z === 1 ? 'Es fehlt noch 1 Abschnitt' : `Es fehlen noch ${n - z} Abschnitte`}: ${bruch(n - z, n)}.`
              : `Zähle zuerst die Abschnitte zwischen 0 und 1: Es sind ${n}.\nDer Punkt liegt nach ${z === 1 ? '1 Abschnitt' : `${z} Abschnitten`}.\nAlso ist es ${bruch(z, n)}.`,
        bild: null,
        zahlenstrahl: { n, z, modus },
      },
    ],
    merkeTitel: 'Merke dir',
    merkeBild: null,
    merkeZahlenstrahl: { n: 5, z: 3, ruhig: true },
    merke: 'Nenner: Anzahl Abschnitte zwischen 0 und 1.\nZähler: Anzahl Abschnitte von 0 bis zum Punkt.\nZähle die Abschnitte, nicht die Striche!',
    kontrolle: null,
  })

  /** Typische Fehler beim Ablesen, in dieser Reihenfolge ausgewählt (drei verschiedene, gültige) */
  const fehlerAblesen = (z: number, n: number) => {
    const kandidaten: { z: number; n: number; feedback: string }[] = [
      { z, n: n + 1, feedback: `Du hast die Striche gezählt (${n + 1}). Zähle die Abschnitte zwischen den Strichen: Es sind ${n}.` },
      { z: n - z, n, feedback: `Du hast von der 1 aus gezählt. Zähle von der 0 aus: Der Punkt liegt nach ${z === 1 ? '1 Abschnitt' : `${z} Abschnitten`}.` },
      { z: z + 1, n, feedback: `Du hast die 0 mitgezählt. Die 0 ist der Start und zählt nicht als Abschnitt. Der Punkt liegt nach ${z === 1 ? '1 Abschnitt' : `${z} Abschnitten`}.` },
      { z: z - 1, n, feedback: `Du hast einen Abschnitt zu wenig gezählt. Der Punkt liegt nach ${z === 1 ? '1 Abschnitt' : `${z} Abschnitten`}.` },
      { z, n: n - 1, feedback: `Der Zahlenstrahl hat ${abschnitte(n)}, nicht ${n - 1}. Der Nenner ist ${n}.` },
      { z: z + 1, n: n + 1, feedback: `Beide Zahlen sind um 1 zu gross: Du hast die Striche gezählt statt der Abschnitte.` },
    ]
    const gesehen = new Set([`${z}/${n}`])
    const ausgewaehlt: typeof kandidaten = []
    for (const k of kandidaten) {
      const gueltig = k.z >= 1 && k.z < k.n && !gesehen.has(`${k.z}/${k.n}`)
      if (gueltig) {
        gesehen.add(`${k.z}/${k.n}`)
        ausgewaehlt.push(k)
      }
      if (ausgewaehlt.length === 3) break
    }
    return ausgewaehlt
  }
  const ablesenAufgabe = (id: string, z: number, n: number, mitte: boolean) => {
    const falsch = fehlerAblesen(z, n)
    ergebnis.push({
      id: `${vorlage}-${id}-${z}-${n}`,
      vorlage,
      schwierigkeit: schwerVon(z, n),
      themaId,
      stufe,
      frage: 'Welcher Bruch ist markiert?',
      bild: { svg: zahlenstrahlSvg({ n, z, mitteBeschriftet: mitte }), alt: alt(n, true) },
      antworten: [
        { text: bruch(z, n), feedback: `Richtig! Der Zahlenstrahl hat ${abschnitte(n)}. Der Punkt liegt nach ${z === 1 ? '1 Abschnitt' : `${z} Abschnitten`}: ${bruch(z, n)}.` },
        ...falsch.map((f) => ({ text: bruch(f.z, f.n), feedback: f.feedback })),
      ],
      richtig: 0,
      mischen: true,
      hinweise: hinweiseAblesen(n),
      erklaerung: erklaerungAblesen(n, z, 'ablesen'),
    })
  }
  const waehle = <T,>(liste: T[], anzahl: number, versatz: number): T[] => Array.from({ length: anzahl }, (_, i) => liste[Math.floor(((i + versatz) * liste.length) / anzahl)])

  // A) Punkt ablesen
  const alle: [number, number][] = []
  for (let n = 2; n <= 10; n++) for (let z = 1; z < n; z++) alle.push([z, n])
  waehle(alle, 30, 0.4).forEach(([z, n]) => ablesenAufgabe('ablesen', z, n, false))

  // B) wie A, aber die Mitte ist beschriftet (gerades n, nicht die Hälfte selbst als Punkt bei den meisten)
  const gerade: [number, number][] = alle.filter(([, n]) => n % 2 === 0 && n >= 4)
  waehle(gerade, 14, 0.6).forEach(([z, n]) => ablesenAufgabe('mitte', z, n, true))

  // C) Abschnitte zählen
  for (let n = 3; n <= 10; n++) {
    const werte = [n - 1, n, n + 1, n + 2].sort((a, b) => a - b)
    ergebnis.push({
      id: `${vorlage}-zaehlen-${n}`,
      vorlage,
      schwierigkeit: n <= 5 ? 1 : n <= 8 ? 2 : 3,
      themaId,
      stufe,
      frage: 'In wie viele gleich lange Abschnitte ist der Zahlenstrahl zwischen 0 und 1 geteilt?',
      bild: { svg: zahlenstrahlSvg({ n }), alt: alt(n, false) },
      antworten: werte.map((w) => ({
        text: String(w),
        feedback:
          w === n
            ? `Richtig! Zwischen 0 und 1 sind es ${abschnitte(n)}.`
            : w === n + 1
              ? `Du hast die Striche gezählt (${n + 1}). Zähle die Abschnitte zwischen den Strichen: Es sind ${n}.`
              : `Zähle noch einmal: Zwischen 0 und 1 sind es ${abschnitte(n)}.`,
      })),
      richtig: werte.indexOf(n),
      mischen: false,
      hinweise: ['Ein Abschnitt ist das Stück zwischen zwei Strichen.', 'Zähle die Stücke, nicht die Striche.'],
      erklaerung: erklaerungAblesen(n, n, 'zaehlen'),
    })
  }

  // D) Wie viel fehlt noch bis 1?
  const rest: [number, number][] = [[3, 4], [2, 5], [1, 3], [5, 6], [3, 8], [4, 7], [7, 9], [6, 10]]
  rest.forEach(([z, n]) => {
    const kandidaten: { z: number; n: number; feedback: string }[] = [
      { z, n, feedback: `${bruch(z, n)} ist der Weg von 0 bis zum Punkt. Gesucht ist der Weg vom Punkt bis zur 1.` },
      { z: n - z + 1, n, feedback: `Du hast einen Abschnitt zu viel gezählt. Zähle nur die Abschnitte zwischen dem Punkt und der 1: ${n - z === 1 ? 'Es ist 1 Abschnitt' : `Es sind ${n - z} Abschnitte`}.` },
      { z: n - z - 1, n, feedback: `Du hast einen Abschnitt zu wenig gezählt. Zähle alle Abschnitte zwischen dem Punkt und der 1: ${n - z === 1 ? 'Es ist 1 Abschnitt' : `Es sind ${n - z} Abschnitte`}.` },
      { z: n - z, n: n + 1, feedback: `Der Nenner stimmt nicht: Der Zahlenstrahl hat ${abschnitte(n)}, nicht ${n + 1}.` },
    ]
    const gesehen = new Set([`${n - z}/${n}`])
    const falsch: typeof kandidaten = []
    for (const k of kandidaten) {
      if (k.z >= 1 && k.z <= k.n && !gesehen.has(`${k.z}/${k.n}`) && k.z < k.n) {
        gesehen.add(`${k.z}/${k.n}`)
        falsch.push(k)
      }
      if (falsch.length === 3) break
    }
    ergebnis.push({
      id: `${vorlage}-rest-${z}-${n}`,
      vorlage,
      schwierigkeit: 3,
      themaId,
      stufe,
      frage: `Der Punkt liegt bei ${bruch(z, n)}. Wie viel fehlt noch bis 1?`,
      bild: { svg: zahlenstrahlSvg({ n, z, rest: true }), alt: alt(n, true) },
      antworten: [
        { text: bruch(n - z, n), feedback: `Richtig! Der Zahlenstrahl hat ${abschnitte(n)}. ${z === 1 ? '1 Abschnitt' : `${z} Abschnitte`} ${z === 1 ? 'ist' : 'sind'} geschafft, ${n - z === 1 ? 'es fehlt noch 1 Abschnitt' : `es fehlen noch ${n - z} Abschnitte`}: ${bruch(n - z, n)}.` },
        ...falsch.map((f) => ({ text: bruch(f.z, f.n), feedback: f.feedback })),
      ],
      richtig: 0,
      mischen: true,
      hinweise: ['Der grüne Teil ist der Weg vom Punkt bis zur 1. Zähle seine Abschnitte.', `Der Nenner bleibt ${n}: Der Zahlenstrahl hat ${abschnitte(n)}.`],
      erklaerung: erklaerungAblesen(n, z, 'rest'),
    })
  })
  return ergebnis
}

/**
 * Vorlage «Zahlenstrahl: Bruch setzen» (Brüche, Stufe 2).
 * A/B) Das Kind tippt den Punkt für den Bruch auf den Zahlenstrahl (B mit beschrifteter Mitte).
 * C) «Welcher Punkt liegt bei …?» (Auswahl A bis D). D) «Näher bei 0 oder näher bei 1?» (Auswahl).
 */
export function zahlenstrahlSetzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const vorlage = 'zahlenstrahl-setzen'
  const abschnitte = (x: number) => (x === 1 ? '1 Abschnitt' : `${x} Abschnitte`)
  const nachAbschnitten = (x: number) => (x === 1 ? 'nach 1 Abschnitt' : `nach ${x} Abschnitten`)
  const schwerVon = (z: number, n: number): Schwierigkeit => (n >= 7 && (z === 1 || z === n - 1) ? 3 : n <= 6 ? 1 : n <= 8 ? 2 : 3)
  const alt = (n: number, text: string) => `Ein Zahlenstrahl von 0 bis 1, in ${n} gleich lange Abschnitte geteilt. ${text}`
  const waehle = <T,>(liste: T[], anzahl: number, versatz: number): T[] => Array.from({ length: anzahl }, (_, i) => liste[Math.floor(((i + versatz) * liste.length) / anzahl)])
  const erklaerung = (n: number, z: number, text: string, merke: string, merkeN = 5, merkeZ = 3): Aufgabe['erklaerung'] => ({
    schritte: [{ titel: 'So geht es', text, bild: null, zahlenstrahl: { n, z, modus: 'ablesen' } }],
    merkeTitel: 'Merke dir',
    merkeBild: null,
    merkeZahlenstrahl: { n: merkeN, z: merkeZ, ruhig: true },
    merke,
    kontrolle: null,
  })
  const MERKE_SETZEN = 'Nenner: Anzahl Abschnitte zwischen 0 und 1.\nZähler: So viele Abschnitte gehst du von der 0 aus.\nZähle die Abschnitte, nicht die Striche!'

  /** Rückmeldung für jeden Strich, den das Kind antippen kann (0 bis n) */
  const rueckFuerStriche = (z: number, n: number): string[] =>
    Array.from({ length: n + 1 }, (_, i) => {
      if (i === z) return ''
      if (i === 0) return `Das ist die 0, der Start. Von dort gehst du ${abschnitte(z)} nach rechts.`
      if (i === n) return `Das ist die 1, das ganze Stück. Gesucht ist ${bruch(z, n)}: ${abschnitte(z)} von der 0 aus.`
      if (i === z + 1) return 'Du hast die 0 mitgezählt. Die 0 ist der Start und zählt nicht als Abschnitt.'
      if (i === n - z) return 'Du hast von der 1 aus gezählt. Zähle von der 0 aus.'
      if (i === z - 1) return 'Das ist ein Abschnitt zu wenig.'
      return i < z ? `Das ist zu früh: Hier bist du erst ${nachAbschnitten(i)}. Es braucht ${abschnitte(z)}.` : `Das ist zu weit: Hier bist du schon ${nachAbschnitten(i)}. Es braucht ${abschnitte(z)}.`
    })
  const antippen = (id: string, z: number, n: number, mitte: boolean) => {
    ergebnis.push({
      id: `${vorlage}-${id}-${z}-${n}`,
      vorlage,
      schwierigkeit: schwerVon(z, n),
      themaId,
      stufe,
      frage: `Setze ${bruch(z, n)} auf den Zahlenstrahl.`,
      bild: null,
      antworten: [{ text: bruch(z, n), feedback: `Richtig! Der Zahlenstrahl hat ${abschnitte(n)}. Der Punkt liegt ${nachAbschnitten(z)}: ${bruch(z, n)}.` }],
      richtig: 0,
      mischen: false,
      strahl: { n, z, mitte, rueck: rueckFuerStriche(z, n) },
      hinweise: [
        'Zähle die Abschnitte zwischen 0 und 1. Das ist der Nenner.',
        'Der Zähler sagt, wie viele Abschnitte du von der 0 aus gehst.',
        `Zähle von der 0 aus: ${Array.from({ length: Math.min(z, 4) }, (_, i) => i + 1).join(', ')}${z > 4 ? ' …' : ''} Dort setzt du den Punkt.`,
      ],
      erklaerung: erklaerung(
        n,
        z,
        `Der Nenner ist ${n}: Der Zahlenstrahl hat ${abschnitte(n)}.\nDer Zähler ist ${z}: Gehe ${abschnitte(z)} von der 0 aus.\nDort setzt du den Punkt.`,
        MERKE_SETZEN,
      ),
    })
  }

  // A) antippen, B) antippen mit beschrifteter Mitte
  const alle: [number, number][] = []
  for (let n = 2; n <= 10; n++) for (let z = 1; z < n; z++) alle.push([z, n])
  waehle(alle, 24, 0.4).forEach(([z, n]) => antippen('antippen', z, n, false))
  waehle(alle.filter(([, n]) => n % 2 === 0 && n >= 4), 12, 0.6).forEach(([z, n]) => antippen('mitte', z, n, true))

  // C) Welcher Punkt liegt bei …?
  const punkteC: [number, number][] = [[3, 8], [2, 5], [5, 6], [3, 4], [4, 9], [1, 6], [5, 8], [2, 7], [7, 10], [3, 5], [4, 7], [6, 8]]
  punkteC.forEach(([z, n]) => {
    const kandidaten = [n - z, z + 1, z - 1, z + 2, z - 2].filter((t, i, l) => t >= 1 && t < n && t !== z && l.indexOf(t) === i)
    const stellen = [z, ...kandidaten.slice(0, 3)].sort((a, b) => a - b)
    const buchstaben = ['A', 'B', 'C', 'D'].slice(0, stellen.length)
    ergebnis.push({
      id: `${vorlage}-punkt-${z}-${n}`,
      vorlage,
      schwierigkeit: schwerVon(z, n),
      themaId,
      stufe,
      frage: `Welcher Punkt liegt bei ${bruch(z, n)}?`,
      bild: { svg: zahlenstrahlSvg({ n, buchstaben: stellen.map((t, i) => ({ z: t, buchstabe: buchstaben[i] })) }), alt: alt(n, `Vier Punkte sind mit den Buchstaben ${buchstaben.join(', ')} beschriftet.`) },
      antworten: stellen.map((t, i) => ({
        text: `Punkt ${buchstaben[i]}`,
        feedback:
          t === z
            ? `Richtig! Punkt ${buchstaben[i]} liegt ${nachAbschnitten(z)}: ${bruch(z, n)}.`
            : `Punkt ${buchstaben[i]} liegt ${nachAbschnitten(t)}, also bei ${bruch(t, n)}. Gesucht ist ${bruch(z, n)}: ${abschnitte(z)} von der 0 aus.`,
      })),
      richtig: stellen.indexOf(z),
      mischen: false,
      hinweise: ['Zähle die Abschnitte zwischen 0 und 1. Das ist der Nenner.', `Gehe ${abschnitte(z)} von der 0 aus. Welcher Punkt liegt dort?`],
      erklaerung: erklaerung(
        n,
        z,
        `Der Nenner ist ${n}: Der Zahlenstrahl hat ${abschnitte(n)}.\nDer Zähler ist ${z}: Gehe ${abschnitte(z)} von der 0 aus.\nDort liegt der Punkt.`,
        MERKE_SETZEN,
      ),
    })
  })

  // D) Näher bei 0 oder näher bei 1?
  const punkteD: [number, number][] = [[3, 8], [1, 4], [2, 5], [4, 5], [5, 8], [7, 10], [4, 8], [3, 6], [5, 10], [2, 7], [6, 7], [3, 5]]
  const haelfteSatz = (n: number) => (n % 2 === 0 ? `Die Hälfte von ${n} Abschnitten sind ${n / 2} Abschnitte.` : `Die Hälfte von ${n} Abschnitten liegt zwischen ${(n - 1) / 2} und ${(n + 1) / 2} Abschnitten.`)
  const woerter = ['Näher bei 0', 'Genau in der Mitte', 'Näher bei 1']
  punkteD.forEach(([z, n]) => {
    const richtig = 2 * z < n ? 0 : 2 * z === n ? 1 : 2
    const satz = [`Das ist weniger als die Hälfte, also näher bei 0.`, `Das ist genau die Hälfte: Der Punkt liegt in der Mitte, bei ${bruch(1, 2)}.`, `Das ist mehr als die Hälfte, also näher bei 1.`][richtig]
    const grund = `${haelfteSatz(n)}\nDer Punkt liegt ${nachAbschnitten(z)}.\n${satz}`
    ergebnis.push({
      id: `${vorlage}-nah-${z}-${n}`,
      vorlage,
      schwierigkeit: Math.abs(2 * z - n) <= 1 ? 3 : 2,
      themaId,
      stufe,
      frage: `Der Punkt liegt bei ${bruch(z, n)}. Liegt er näher bei 0 oder näher bei 1?`,
      bild: { svg: zahlenstrahlSvg({ n, z, mitteBeschriftet: true }), alt: alt(n, 'Ein roter Punkt ist markiert.') },
      antworten: woerter.map((w, i) => ({ text: w, feedback: i === richtig ? `Richtig! ${grund}` : `Nicht ganz. ${grund}` })),
      richtig,
      mischen: false,
      hinweise: [`Die Mitte des Zahlenstrahls liegt bei ${bruch(1, 2)}.`, 'Wie viele Abschnitte sind die Hälfte? Ist der Punkt davor oder dahinter?'],
      erklaerung: erklaerung(n, z, grund, 'Die Mitte des Zahlenstrahls ist {1|2}.\nWeniger als die Hälfte der Abschnitte: näher bei 0.\nMehr als die Hälfte: näher bei 1.', 8, 3),
    })
  })
  return ergebnis
}

/**
 * Vorlage «Brüche ordnen» (Brüche, Stufe 2). Das Kind tippt die Karten vom kleinsten zum grössten Bruch an.
 * A) gleicher Nenner (3 Karten). B) gleicher Zähler (3 Karten). C) mit der Hälfte {1|2} als Karte (3 Karten). D) vier gemischte Brüche.
 */
export function bruchOrdnenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const vorlage = 'bruch-ordnen'
  type B = { z: number; n: number }
  const vergleiche = (a: B, b: B) => a.z * b.n - b.z * a.n
  const text = (liste: B[]) => {
    const t = liste.map((b) => bruch(b.z, b.n))
    return t.length === 1 ? t[0] : `${t.slice(0, -1).join(', ')} und ${t[t.length - 1]}`
  }
  const reihe = (liste: B[]) => liste.map((b) => bruch(b.z, b.n)).join(' < ')
  /** gleichmässig verteilte Auswahl aus einer langen Liste */
  const waehle = <T,>(liste: T[], anzahl: number, versatz: number): T[] => Array.from({ length: anzahl }, (_, i) => liste[Math.floor(((i + versatz) * liste.length) / anzahl)])
  /** feste «Zufallszahlen», damit die Aufgaben bei jedem Start gleich sind */
  let samen = 12345
  const zufall = () => {
    samen = (samen * 1103515245 + 12345) % 2147483648
    return samen / 2147483648
  }
  const mischen = (sortiert: B[]): B[] => {
    let karten = sortiert
    for (let versuch = 0; versuch < 20; versuch++) {
      karten = [...sortiert].sort(() => zufall() - 0.5)
      if (karten.some((k, i) => k !== sortiert[i])) break
    }
    return karten
  }
  const hinzu = (id: string, sortiert: B[], schwer: Schwierigkeit, grund: string, hinweise: string[], erklaerung: Aufgabe['erklaerung']) => {
    const karten = mischen(sortiert)
    const reihenfolge = sortiert.map((b) => karten.indexOf(b))
    ergebnis.push({
      id: `${vorlage}-${id}-${sortiert.map((b) => `${b.z}_${b.n}`).join('-')}`,
      vorlage,
      schwierigkeit: schwer,
      themaId,
      stufe,
      frage: 'Ordne die Brüche vom kleinsten zum grössten.',
      bild: null,
      antworten: [{ text: reihe(sortiert), feedback: `Richtig! ${grund}` }],
      richtig: 0,
      mischen: false,
      ordnen: { karten, reihenfolge, grund },
      hinweise,
      erklaerung,
    })
  }
  const kombis = <T,>(liste: T[], k: number): T[][] => (k === 0 ? [[]] : liste.flatMap((x, i) => kombis(liste.slice(i + 1), k - 1).map((r) => [x, ...r])))
  const merke = (text: string, merkeVergleich: NonNullable<Aufgabe['erklaerung']['merkeVergleich']>): Pick<Aufgabe['erklaerung'], 'merkeTitel' | 'merkeBild' | 'merkeVergleich' | 'merke' | 'kontrolle'> => ({ merkeTitel: 'Merke dir', merkeBild: null, merkeVergleich, merke: text, kontrolle: null })

  // A) gleicher Nenner
  const alleA: { n: number; zahlen: number[] }[] = []
  for (let n = 4; n <= 10; n++) kombis(Array.from({ length: n - 1 }, (_, i) => i + 1), 3).forEach((zahlen) => alleA.push({ n, zahlen }))
  waehle(alleA, 15, 0.3).forEach(({ n, zahlen }) => {
    const sortiert = zahlen.map((z) => ({ z, n }))
    const grund = `Unten steht überall ${n}: Die Stücke sind gleich gross.\nMehr Stücke heisst grösserer Bruch.`
    hinzu(
      'nenner',
      sortiert,
      n <= 6 ? 1 : 2,
      grund,
      ['Alle Brüche haben unten die gleiche Zahl. Die Stücke sind gleich gross.', 'Schau nur auf die obere Zahl. Der Bruch mit der kleinsten Zahl oben kommt zuerst.'],
      {
        schritte: [{ titel: 'So geht es', text: `Unten steht überall ${n}: Alle Stücke sind gleich gross.\nMehr gefärbte Stücke heisst grösser.\nSo ordnest du: ${reihe(sortiert)}.`, bild: null, vergleich: { n, zahlen, gross: true } }],
        ...merke('Gleicher Nenner: gleich grosse Stücke.\nDer Bruch mit dem grösseren Zähler ist grösser.', { n: 8, zahlen: [2, 5, 7], gross: true, ruhig: true }),
      },
    )
  })

  // B) gleicher Zähler
  const alleB: { z: number; nenner: number[] }[] = []
  for (let z = 1; z <= 3; z++) kombis(Array.from({ length: 10 - z }, (_, i) => i + z + 1), 3).forEach((nenner) => alleB.push({ z, nenner }))
  waehle(alleB, 15, 0.7).forEach(({ z, nenner }) => {
    const absteigend = [...nenner].sort((a, b) => b - a)
    const sortiert = absteigend.map((n) => ({ z, n }))
    const grund = `Oben steht überall ${z}.\nJe grösser die Zahl unten, desto kleiner sind die Stücke.\nDarum ist der Bruch dann kleiner.`
    hinzu(
      'zaehler',
      sortiert,
      2,
      grund,
      [`Alle Brüche haben oben die gleiche Zahl: ${z}.`, 'Je grösser die Zahl unten, desto kleiner sind die Stücke. Der Bruch mit der grössten Zahl unten ist der kleinste.'],
      {
        schritte: [{ titel: 'So geht es', text: `Oben steht überall ${z}.\nGrosse Zahl unten heisst kleine Stücke.\nSo ordnest du: ${reihe(sortiert)}.`, bild: null, vergleich: { n: absteigend[0], zahlen: absteigend.map(() => z), gross: true, nenner: absteigend } }],
        ...merke('Gleicher Zähler: Schau auf den Nenner.\nGrösserer Nenner heisst kleinere Stücke.\nDarum ist der Bruch kleiner.', { n: 8, zahlen: [1, 1, 1], gross: true, ruhig: true, nenner: [8, 4, 2] }),
      },
    )
  })

  // C) mit der Hälfte
  const kleiner: B[] = []
  const groesser: B[] = []
  for (let n = 3; n <= 10; n++)
    for (let z = 1; z < n; z++) {
      if (2 * z < n) kleiner.push({ z, n })
      else if (2 * z > n) groesser.push({ z, n })
    }
  const paareC: [B, B][] = []
  kleiner.forEach((a) => groesser.forEach((b) => a.n !== b.n && a.n !== 2 && b.n !== 2 && paareC.push([a, b])))
  waehle(paareC, 15, 0.5).forEach(([a, b]) => {
    const sortiert = [a, { z: 1, n: 2 }, b]
    const grund = `Vergleiche mit der Hälfte ${bruch(1, 2)}:\n${bruch(a.z, a.n)} ist weniger, ${bruch(b.z, b.n)} ist mehr als die Hälfte.`
    hinzu(
      'haelfte',
      sortiert,
      2,
      grund,
      [`Die Hälfte ist ${bruch(1, 2)}. Lege diese Karte zuerst in die Mitte.`, 'Ein Bruch ist kleiner als die Hälfte, wenn der doppelte Zähler kleiner als der Nenner ist.'],
      {
        schritte: [{ titel: 'So geht es', text: `Die Hälfte ${bruch(1, 2)} liegt in der Mitte.\n${bruch(b.z, b.n)} ist mehr als die Hälfte, ${bruch(a.z, a.n)} ist weniger.\nSo ordnest du: ${reihe(sortiert)}.`, bild: null, vergleich: { n: b.n, zahlen: [b.z], gross: true, haelfte: true } }],
        ...merke('Vergleiche mit der Hälfte {1|2}.\nWeniger als die Hälfte: kleiner.\nMehr als die Hälfte: grösser.', { n: 8, zahlen: [4], gross: true, ruhig: true, haelfte: true }),
      },
    )
  })

  // D) vier gemischte Brüche
  const pool: B[] = []
  for (let n = 3; n <= 10; n++) for (let z = 1; z < n; z++) if (2 * z !== n) pool.push({ z, n })
  const vierer: B[][] = []
  let versuche = 0
  while (vierer.length < 15 && versuche++ < 5000) {
    const wahl = new Set<B>()
    while (wahl.size < 4) wahl.add(pool[Math.floor(zufall() * pool.length)])
    const liste = [...wahl]
    const verschieden = liste.every((a, i) => liste.every((b, j) => i === j || (vergleiche(a, b) !== 0 && a.n !== b.n)))
    const gemischt = liste.some((b) => 2 * b.z < b.n) && liste.some((b) => 2 * b.z > b.n)
    const doppelt = vierer.some((v) => v.every((b) => liste.includes(b)))
    if (verschieden && gemischt && !doppelt) vierer.push(liste.sort(vergleiche))
  }
  vierer.forEach((sortiert) => {
    const wenig = sortiert.filter((b) => 2 * b.z < b.n)
    const viel = sortiert.filter((b) => 2 * b.z > b.n)
    const grund = `Vergleiche mit der Hälfte ${bruch(1, 2)}: Weniger als die Hälfte ${wenig.length === 1 ? 'ist' : 'sind'} ${text(wenig)}, mehr als die Hälfte ${viel.length === 1 ? 'ist' : 'sind'} ${text(viel)}. Dann ordnest du in jeder Gruppe.`
    hinzu(
      'gemischt',
      sortiert,
      3,
      grund,
      [`Sortiere zuerst: Welche Brüche sind weniger als die Hälfte ${bruch(1, 2)}, welche mehr?`, 'Die Brüche mit weniger als der Hälfte kommen zuerst. Ordne dann in jeder Gruppe.'],
      {
        schritte: [{ titel: 'So geht es', text: `Zuerst zwei Gruppen:\nWeniger als die Hälfte ${wenig.length === 1 ? 'ist' : 'sind'} ${text(wenig)}.\nMehr als die Hälfte ${viel.length === 1 ? 'ist' : 'sind'} ${text(viel)}.\nDann ordnest du jede Gruppe.\nSo ordnest du: ${reihe(sortiert)}.`, bild: null, vergleich: { n: viel[0].n, zahlen: [viel[0].z], gross: true, haelfte: true } }],
        ...merke('Sortiere zuerst: weniger oder mehr als die Hälfte {1|2}?\nDann ordnest du in jeder Gruppe.', { n: 8, zahlen: [4], gross: true, ruhig: true, haelfte: true }),
      },
    )
  })
  return ergebnis
}

/**
 * Vorlage «Bruch einer Menge» (Brüche, Stufe 2). Eine Gruppe gleicher Dinge (Äpfel, Kugeln, Sterne), der Bruch hat Zähler 1.
 * Das Kind tippt die Zahl der Dinge, die {1|d} der Gruppe sind. Zwei Versuche.
 */
export function bruchMengeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const vorlage = 'bruch-menge'
  const dinge: Record<MengenArt, { sg: string; pl: string; dat: string }> = {
    apfel: { sg: 'Apfel', pl: 'Äpfel', dat: 'Äpfeln' },
    kugel: { sg: 'Kugel', pl: 'Kugeln', dat: 'Kugeln' },
    stern: { sg: 'Stern', pl: 'Sterne', dat: 'Sternen' },
  }
  const rechnungen: [number, number][] = [] // [Nenner, Gesamtzahl]
  ;([[2, [4, 6, 8, 10, 12]], [3, [3, 6, 9, 12]], [4, [4, 8, 12]], [5, [5, 10]]] as [number, number[]][]).forEach(([d, ns]) => ns.forEach((n) => rechnungen.push([d, n])))
  const arten: MengenArt[] = ['apfel', 'kugel', 'stern']
  const schwer = (d: number, n: number): Schwierigkeit => (d === 5 || n === 12 ? 3 : d === 3 || n >= 10 ? 2 : 1)

  rechnungen.forEach(([d, n]) =>
    arten.forEach((art) => {
      const w = dinge[art]
      const m = n / d
      const mText = m === 1 ? `1 ${w.sg}` : `${m} ${w.pl}`
      const gruppe = m === 1 ? `In jeder Gruppe liegt 1 ${w.sg}.` : `In jeder Gruppe liegen ${m} ${w.pl}.`
      const rest = n - m
      ergebnis.push({
        id: `${vorlage}-${art}-${d}-${n}`,
        vorlage,
        schwierigkeit: schwer(d, n),
        themaId,
        stufe,
        frage: `Wie viele ${w.pl} sind ${bruch(1, d)} von ${n} ${w.dat}?`,
        bild: { svg: mengeSvg(art, n), alt: `${n} ${w.pl} in ${n <= 6 ? 'einer Reihe' : 'zwei Reihen'}.` },
        antworten: [{ text: String(m), feedback: `Richtig! ${n} ${w.pl} in ${d} gleiche Gruppen geteilt ergibt ${mText} in jeder Gruppe. ${bruch(1, d)} von ${n} ${m === 1 ? 'ist' : 'sind'} ${m}.` }],
        richtig: 0,
        mischen: false,
        zahl: {
          wert: m,
          gesamt: n,
          nenner: d,
          restZahl: rest,
          rueck: {
            gesamt: `Das sind alle ${n} ${w.pl}. Gesucht ist nur ${bruch(1, d)} davon.`,
            nenner: `Das ist der Nenner. Er sagt, in wie viele gleiche Gruppen du teilst. Gesucht ist, wie viele ${w.pl} in einer Gruppe liegen.`,
            rest: rest !== m && rest !== d ? `Das sind die übrigen ${w.pl}. Gesucht ist eine Gruppe, nicht der Rest.` : '',
            sonst: `Teile ${n} ${w.pl} in ${d} gleiche Gruppen. Wie viele ${w.pl} liegen in einer Gruppe?`,
          },
        },
        hinweise: [
          `Der Nenner sagt, in wie viele gleich grosse Gruppen du teilst.`,
          `Teile die ${n} ${w.pl} in ${d} Gruppen. Wie viele sind in einer Gruppe?`,
          `Rechne: ${n} geteilt durch ${d}.`,
        ],
        erklaerung: {
          schritte: [
            {
              titel: 'So geht es',
              text: `Der Nenner ist ${d}: Teile die ${n} ${w.pl} in ${d} gleiche Gruppen.\n${gruppe}\nDer Zähler ist 1: Du nimmst 1 Gruppe. Das ${m === 1 ? 'ist' : 'sind'} ${mText}.`,
              bild: null,
              menge: { art, n, gruppen: d },
            },
          ],
          merkeTitel: 'Merke dir',
          merkeBild: null,
          merkeMenge: { art: 'apfel', n: 12, gruppen: 4, ruhig: true },
          merke: 'Nenner: So viele gleiche Gruppen machst du.\nZähler: So viele Gruppen nimmst du.\nBeispiel: {1|4} von 12 ist 12 : 4 = 3.',
          kontrolle: null,
        },
      })
    }),
  )
  return ergebnis
}

/* ------------------------------------------------------------------------------------------------
   Brüche, Stufe 3: Erweitern und Kürzen
   ------------------------------------------------------------------------------------------------ */

/** Zwei gleiche Figuren nebeneinander: links vorher, rechts nachher (jedes Teil in f Teile geteilt) */
function erweiternSvg(form: Form, n: number, k: number, f: number, kuerzen = false): string {
  const innen = (b: string) => b.replace(/<svg[^>]*>|<\/svg>/g, '')
  const pfeil = '<path d="M206 100 H250 M238 88 L252 100 L238 112" fill="none" stroke="#26324a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 200" width="920" height="400" shape-rendering="geometricPrecision"><g>${innen(bildSvg(form, kuerzen ? n * f : n, kuerzen ? k * f : k))}</g>${pfeil}<g transform="translate(260 0)">${innen(bildSvg(form, kuerzen ? n : n * f, kuerzen ? k : k * f))}</g></svg>`
}

/**
 * Vorlage «Erweitern mit Bild» (Brüche, Stufe 3, Multiple Choice mit einem Bild vorher/nachher).
 * n = Nenner vorher (2 bis 5), k = gefärbte Teile (1 bis n−1), f = Faktor (2 oder 3), neuer Nenner höchstens 12.
 */
export function erweiternBildAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let n = 2; n <= 5; n++) {
    for (let k = 1; k < n; k++) {
      for (const f of [2, 3]) {
        const nn = n * f
        const kk = k * f
        if (nn > 12) continue
        const antworten = [
          { text: bruch(kk, nn), feedback: `Richtig! Aus ${n} Teilen werden ${nn} Teile und aus ${k === 1 ? '1 gefärbten Teil' : `${k} gefärbten Teilen`} werden ${kk}. Der Bruch sieht anders aus, ist aber gleichwertig: ${bruch(k, n)} = ${bruch(kk, nn)}.` },
          { text: bruch(k, nn), feedback: `Hier wurde nur der Nenner mal ${f} gerechnet. Die gefärbten Teile werden aber auch geteilt: aus ${k} werden ${kk}.` },
          { text: bruch(kk, n), feedback: `Hier wurde nur der Zähler mal ${f} gerechnet. Auch das ganze Bild hat jetzt mehr Teile: ${nn} statt ${n}.` },
          { text: bruch(k + f, n + f), feedback: `Hier wurde bei beiden +${f} gerechnet. Richtig ist mal ${f}: Zähler und Nenner werden beide mit ${f} multipliziert.` },
        ]
        if (new Set(antworten.map((a) => a.text)).size < 4) continue
        const formen: Form[] = nn <= 8 ? ['kreis', 'streifen'] : ['kreis']
        const form = formen[(n + k + f) % formen.length]
        ergebnis.push({
          id: `erweitern-bild-${n}-${k}-${f}`,
          vorlage: 'erweitern-bild',
          schwierigkeit: nn <= 6 ? 1 : nn <= 9 ? 2 : 3,
          themaId,
          stufe,
          frage: `Links siehst du ${bruch(k, n)}. Jedes Teil wird in ${f} gleiche Teile geteilt (rechts). Welchen Bruch siehst du dann?`,
          bild: {
            svg: erweiternSvg(form, n, k, f),
            alt: `${formName[form]} links in ${n} gleich grosse Teile geteilt, ${k === 1 ? '1 Teil ist' : `${k} Teile sind`} gefärbt. Rechts dieselbe Figur, jedes Teil in ${f} Teile geteilt: ${nn} Teile, ${kk} davon gefärbt.`,
          },
          antworten,
          richtig: 0,
          mischen: true,
          hinweise: [
            'Wie viele Teile hat das Bild rechts jetzt insgesamt?',
            'Auch die gefärbten Teile sind geteilt. Wie viele sind es jetzt?',
            `Rechne oben und unten mal ${f}.`,
          ],
          erklaerung: {
            schritte: [
              { titel: 'Das Bild', text: `${n} Teile, ${k} davon gefärbt: ${bruch(k, n)}.`, bild: null, erweitern: { art: form === 'streifen' ? 'streifen' : 'kreis', n, k, f, phase: 'vorher' } },
              { titel: 'Jedes Teil teilen', text: `Wir schneiden jedes Teil in ${f} Stücke.\nJetzt sind es ${n} · ${f} = ${nn} Teile.`, bild: null, erweitern: { art: form === 'streifen' ? 'streifen' : 'kreis', n, k, f, phase: 'teilen' } },
              { titel: 'Auch die gefärbten Teile', text: `Gefärbt sind jetzt ${k} · ${f} = ${kk} Teile.`, bild: null, erweitern: { art: form === 'streifen' ? 'streifen' : 'kreis', n, k, f, phase: 'faerben' } },
            ],
            merkeBild: null,
            merkeErweitern: { art: form === 'streifen' ? 'streifen' : 'kreis', n, k, f, phase: 'merke' },
            merke: 'Oben und unten mit derselben Zahl multiplizieren.',
            kontrolle: 'Im Bild ist rechts gleich viel gefärbt wie links.',
          },
        })
      }
    }
  }
  return ergebnis
}

/**
 * Vorlage «Erweitern ohne Bild» (Brüche, Stufe 3, Multiple Choice ohne Bild).
 * n = Nenner (2 bis 8), k = Zähler (1 bis n−1), f = Faktor (2 bis 5), neuer Nenner höchstens 40.
 */
export function erweiternZahlenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let n = 2; n <= 8; n++) {
    for (let k = 1; k < n; k++) {
      for (let f = 2; f <= 5; f++) {
        const nn = n * f
        const kk = k * f
        if (nn > 40) continue
        const antworten = [
          { text: bruch(kk, nn), feedback: `Richtig! ${k} · ${f} = ${kk} und ${n} · ${f} = ${nn}. Der Bruch sieht anders aus, ist aber gleichwertig: ${bruch(k, n)} = ${bruch(kk, nn)}.` },
          { text: bruch(k, nn), feedback: `Der Zähler muss auch mal ${f} gerechnet werden: ${k} · ${f} = ${kk}.` },
          { text: bruch(kk, n), feedback: `Der Nenner muss auch mal ${f} gerechnet werden: ${n} · ${f} = ${nn}.` },
          { text: bruch(k + f, n + f), feedback: `Erweitern heisst multiplizieren, nicht dazuzählen. Zähler und Nenner werden beide mit ${f} multipliziert.` },
        ]
        if (new Set(antworten.map((a) => a.text)).size < 4) continue
        const er = (phase: 'bruch' | 'nenner' | 'zaehler' | 'merke') => ({ art: 'keine' as const, n, k, f, phase })
        ergebnis.push({
          id: `erweitern-zahlen-${n}-${k}-${f}`,
          vorlage: 'erweitern-zahlen',
          schwierigkeit: nn <= 12 ? 1 : nn <= 24 ? 2 : 3,
          themaId,
          stufe,
          frage: `Du erweiterst ${bruch(k, n)} mit ${f}. Welchen Bruch bekommst du?`,
          bild: null,
          antworten,
          richtig: 0,
          mischen: true,
          hinweise: [
            'Erweitern heisst: Oben und unten mal dieselbe Zahl rechnen.',
            `Rechne zuerst oben: ${k} · ${f}.`,
            `Rechne jetzt unten: ${n} · ${f}.`,
          ],
          erklaerung: {
            schritte: [
              { titel: 'Der Bruch', text: `Wir erweitern ${bruch(k, n)} mit ${f}.\nOben und unten rechnen wir mal ${f}.`, bild: null, erweitern: er('bruch') },
              { titel: 'Der Nenner', text: `Zuerst unten: ${n} · ${f} = ${nn}.`, bild: null, erweitern: er('nenner') },
              { titel: 'Der Zähler', text: `Dann oben: ${k} · ${f} = ${kk}.`, bild: null, erweitern: er('zaehler') },
            ],
            merkeBild: null,
            merkeErweitern: er('merke'),
            merke: 'Oben und unten mit derselben Zahl multiplizieren.',
            kontrolle: null,
          },
        })
      }
    }
  }
  return ergebnis
}

/**
 * Vorlage «Zähler oder Nenner ergänzen» (Brüche, Stufe 3, Multiple Choice ohne Bild, Zahlen als Antworten).
 * {k|n} = {?|n·f} oder {k|n} = {k·f|?}. n = 2 bis 8, k = 1 bis n−1, f = 2 bis 5, neuer Nenner höchstens 30.
 */
export function erweiternErgaenzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let n = 2; n <= 8; n++) {
    for (let k = 1; k < n; k++) {
      for (let f = 2; f <= 5; f++) {
        const nn = n * f
        const kk = k * f
        if (nn > 30) continue
        for (const fehlt of ['zaehler', 'nenner'] as const) {
          const gesucht = fehlt === 'zaehler' ? kk : nn
          const antworten =
            fehlt === 'zaehler'
              ? [
                  { text: `${kk}`, feedback: `Richtig! Von ${n} nach ${nn} wurde mal ${f} gerechnet. Darum ${k} · ${f} = ${kk}: ${bruch(k, n)} = ${bruch(kk, nn)}.` },
                  { text: `${k + nn - n}`, feedback: `Erweitern heisst multiplizieren. Von ${n} nach ${nn} wurde mal ${f} gerechnet, nicht plus ${nn - n}.` },
                  { text: `${nn}`, feedback: `Die Zahl ${nn} steht schon unten. Oben gehört ${k} · ${f} = ${kk} hin.` },
                  { text: `${f}`, feedback: `Der Faktor ist ${f}. Oben muss die ${k} mal ${f} gerechnet werden: ${kk}.` },
                ]
              : [
                  { text: `${nn}`, feedback: `Richtig! Von ${k} nach ${kk} wurde mal ${f} gerechnet. Darum ${n} · ${f} = ${nn}: ${bruch(k, n)} = ${bruch(kk, nn)}.` },
                  { text: `${n + kk - k}`, feedback: `Erweitern heisst multiplizieren. Von ${k} nach ${kk} wurde mal ${f} gerechnet, nicht plus ${kk - k}.` },
                  { text: `${kk}`, feedback: `Die Zahl ${kk} steht schon oben. Unten gehört ${n} · ${f} = ${nn} hin.` },
                  { text: `${f}`, feedback: `Der Faktor ist ${f}. Unten muss die ${n} mal ${f} gerechnet werden: ${nn}.` },
                ]
          if (new Set(antworten.map((a) => a.text)).size < 4) continue
          const er = (phase: 'bruch' | 'nenner' | 'zaehler' | 'merke') => ({ art: 'keine' as const, n, k, f, fehlt, phase })
          const links = bruch(k, n)
          const rechts = fehlt === 'zaehler' ? `{?|${nn}}` : `{${kk}|?}`
          ergebnis.push({
            id: `erweitern-ergaenzen-${n}-${k}-${f}-${fehlt === 'zaehler' ? 'z' : 'n'}`,
            vorlage: 'erweitern-ergaenzen',
            schwierigkeit: nn <= 12 ? 1 : nn <= 20 ? 2 : 3,
            themaId,
            stufe,
            frage: `${links} = ${rechts}. Welche Zahl gehört an die Stelle des Fragezeichens?`,
            bild: null,
            antworten,
            richtig: 0,
            mischen: true,
            hinweise:
              fehlt === 'zaehler'
                ? ['Schau auf die Zahlen, die du kennst: ' + `Wie kommst du von ${n} zu ${nn}? Mal wie viel?`, `${n} · ${f} = ${nn}. Es wurde mal ${f} gerechnet.`, `Rechne oben dasselbe: ${k} · ${f}.`]
                : ['Schau auf die Zahlen, die du kennst: ' + `Wie kommst du von ${k} zu ${kk}? Mal wie viel?`, `${k} · ${f} = ${kk}. Es wurde mal ${f} gerechnet.`, `Rechne unten dasselbe: ${n} · ${f}.`],
            erklaerung: {
              schritte:
                fehlt === 'zaehler'
                  ? [
                      { titel: 'Die Aufgabe', text: `Die zwei Brüche sind gleichwertig.\nOben fehlt eine Zahl.`, bild: null, erweitern: er('bruch') },
                      { titel: 'Womit wurde erweitert?', text: `Unten: ${n} · ${f} = ${nn}.\nEs wurde mal ${f} gerechnet.`, bild: null, erweitern: er('nenner') },
                      { titel: 'Dasselbe oben', text: `Oben rechnen wir dasselbe: ${k} · ${f} = ${kk}.\nDie fehlende Zahl ist ${gesucht}.`, bild: null, erweitern: er('zaehler') },
                    ]
                  : [
                      { titel: 'Die Aufgabe', text: `Die zwei Brüche sind gleichwertig.\nUnten fehlt eine Zahl.`, bild: null, erweitern: er('bruch') },
                      { titel: 'Womit wurde erweitert?', text: `Oben: ${k} · ${f} = ${kk}.\nEs wurde mal ${f} gerechnet.`, bild: null, erweitern: er('zaehler') },
                      { titel: 'Dasselbe unten', text: `Unten rechnen wir dasselbe: ${n} · ${f} = ${nn}.\nDie fehlende Zahl ist ${gesucht}.`, bild: null, erweitern: er('nenner') },
                    ],
              merkeBild: null,
              merkeErweitern: er('merke'),
              merke: 'Rechne bei der fehlenden Zahl dasselbe wie bei der anderen.',
              kontrolle: null,
            },
          })
        }
      }
    }
  }
  return ergebnis
}

/**
 * Vorlage «Kürzen mit Bild» (Brüche, Stufe 3, Multiple Choice mit einem Bild vorher/nachher).
 * Links {kk|nn}, rechts werden je f Teile zu einem Teil zusammengefasst: {k|n}.
 * n = Teile nachher (2 bis 6), k = gefärbte Teile nachher (1 bis n−1), f = 2 bis 4, Teile vorher: 4, 6, 8, 9, 10 oder 12.
 */
export function kuerzenBildAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (const nn of [4, 6, 8, 9, 10, 12]) {
    for (let f = 2; f <= 4; f++) {
      if (nn % f !== 0) continue
      const n = nn / f
      if (n < 2) continue
      for (let k = 1; k < n; k++) {
        const kk = k * f
        const antworten = [
          { text: bruch(k, n), feedback: `Richtig! Aus ${nn} Teilen werden ${n} Teile und aus ${kk} gefärbten Teilen werden ${k}: ${bruch(kk, nn)} = ${bruch(k, n)}.` },
          { text: bruch(kk, n), feedback: `Hier wurde nur der Nenner durch ${f} geteilt. Auch die gefärbten Teile werden zusammengefasst: aus ${kk} werden ${k}.` },
          { text: bruch(k, nn), feedback: `Hier wurde nur der Zähler durch ${f} geteilt. Auch das ganze Bild hat jetzt weniger Teile: ${n} statt ${nn}.` },
          { text: bruch(kk - f, nn - f), feedback: `Kürzen heisst teilen, nicht wegnehmen. Zähler und Nenner werden beide durch ${f} geteilt.` },
        ]
        if (new Set(antworten.map((a) => a.text)).size < 4) continue
        const formen: Form[] = nn <= 8 ? ['kreis', 'streifen'] : ['kreis']
        const form = formen[(nn + k + f) % formen.length]
        const art = form === 'streifen' ? ('streifen' as const) : ('kreis' as const)
        const er = (phase: 'vorher' | 'teilen' | 'faerben' | 'merke') => ({ art, n, k, f, kuerzen: true, phase })
        ergebnis.push({
          id: `kuerzen-bild-${nn}-${kk}-${f}`,
          vorlage: 'kuerzen-bild',
          schwierigkeit: nn <= 6 ? 1 : nn <= 9 ? 2 : 3,
          themaId,
          stufe,
          frage: `Links siehst du ${bruch(kk, nn)}. Je ${f} Teile werden zu einem Teil zusammengefasst (rechts). Welchen Bruch siehst du dann?`,
          bild: {
            svg: erweiternSvg(form, n, k, f, true),
            alt: `${formName[form]} links in ${nn} gleich grosse Teile geteilt, ${kk === 1 ? '1 Teil ist' : `${kk} Teile sind`} gefärbt. Rechts dieselbe Figur, je ${f} Teile zu einem zusammengefasst: ${n} Teile, ${k} davon gefärbt.`,
          },
          antworten,
          richtig: 0,
          mischen: true,
          hinweise: ['Wie viele Teile hat das Bild rechts jetzt?', 'Wie viele gefärbte Teile sind es jetzt?', `Teile oben und unten durch ${f}.`],
          erklaerung: {
            schritte: [
              { titel: 'Das Bild', text: `${nn} Teile, ${kk} davon gefärbt: ${bruch(kk, nn)}.`, bild: null, erweitern: er('vorher') },
              { titel: 'Teile zusammenfassen', text: `Wir fassen je ${f} Teile zu einem grösseren Teil zusammen.\nJetzt sind es ${nn} : ${f} = ${n} Teile.`, bild: null, erweitern: er('teilen') },
              { titel: 'Auch die gefärbten Teile', text: `Gefärbt sind jetzt ${kk} : ${f} = ${k} Teile.`, bild: null, erweitern: er('faerben') },
            ],
            merkeBild: null,
            merkeErweitern: er('merke'),
            merke: 'Oben und unten durch dieselbe Zahl teilen.',
            kontrolle: 'Im Bild ist rechts gleich viel gefärbt wie links.',
          },
        })
      }
    }
  }
  return ergebnis
}

/**
 * Vorlage «Kürzen ohne Bild» (Brüche, Stufe 3, Multiple Choice ohne Bild).
 * {kk|nn} wird mit f gekürzt zu {k|n}. n = 2 bis 8, k = 1 bis n−1, f = 2 bis 5, Nenner vorher höchstens 40.
 */
export function kuerzenZahlenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let n = 2; n <= 8; n++) {
    for (let k = 1; k < n; k++) {
      for (let f = 2; f <= 5; f++) {
        const nn = n * f
        const kk = k * f
        if (nn > 40) continue
        const antworten = [
          { text: bruch(k, n), feedback: `Richtig! ${kk} : ${f} = ${k} und ${nn} : ${f} = ${n}. Der Bruch sieht einfacher aus, ist aber gleichwertig: ${bruch(kk, nn)} = ${bruch(k, n)}.` },
          { text: bruch(kk, n), feedback: `Der Zähler muss auch durch ${f} geteilt werden: ${kk} : ${f} = ${k}.` },
          { text: bruch(k, nn), feedback: `Der Nenner muss auch durch ${f} geteilt werden: ${nn} : ${f} = ${n}.` },
          { text: bruch(kk - f, nn - f), feedback: `Kürzen heisst teilen, nicht wegnehmen. Zähler und Nenner werden beide durch ${f} geteilt.` },
        ]
        if (new Set(antworten.map((a) => a.text)).size < 4) continue
        const er = (phase: 'bruch' | 'nenner' | 'zaehler' | 'merke') => ({ art: 'keine' as const, n, k, f, kuerzen: true, phase })
        ergebnis.push({
          id: `kuerzen-zahlen-${nn}-${kk}-${f}`,
          vorlage: 'kuerzen-zahlen',
          schwierigkeit: nn <= 12 ? 1 : nn <= 24 ? 2 : 3,
          themaId,
          stufe,
          frage: `Du kürzt ${bruch(kk, nn)} mit ${f}. Welchen Bruch bekommst du?`,
          bild: null,
          antworten,
          richtig: 0,
          mischen: true,
          hinweise: ['Kürzen heisst: Oben und unten durch dieselbe Zahl teilen.', `Teile zuerst oben: ${kk} : ${f}.`, `Teile jetzt unten: ${nn} : ${f}.`],
          erklaerung: {
            schritte: [
              { titel: 'Der Bruch', text: `Wir kürzen ${bruch(kk, nn)} mit ${f}.\nOben und unten teilen wir durch ${f}.`, bild: null, erweitern: er('bruch') },
              { titel: 'Der Nenner', text: `Zuerst unten: ${nn} : ${f} = ${n}.`, bild: null, erweitern: er('nenner') },
              { titel: 'Der Zähler', text: `Dann oben: ${kk} : ${f} = ${k}.`, bild: null, erweitern: er('zaehler') },
            ],
            merkeBild: null,
            merkeErweitern: er('merke'),
            merke: 'Oben und unten durch dieselbe Zahl teilen.',
            kontrolle: null,
          },
        })
      }
    }
  }
  return ergebnis
}

/**
 * Vorlage «Gleichwertig oder nicht?» (Brüche, Stufe 3, Multiple Choice ohne Bild, zwei feste Antworten).
 * Je Zahlenkombination (n = 2 bis 8, k = 1 bis n−1, f = 2 bis 5, Nenner höchstens 40) eine Aufgabe:
 * einmal stimmt es ({k|n} und {k·f|n·f}), einmal nicht (abwechselnd: nur der Nenner passt, oder bei beiden +f gerechnet).
 */
export function gleichwertigAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let n = 2; n <= 8; n++) {
    for (let k = 1; k < n; k++) {
      for (let f = 2; f <= 5; f++) {
        const nn = n * f
        const kk = k * f
        if (nn > 40) continue
        for (const stimmt of [true, false]) {
          const plus = !stimmt && (n + k + f) % 2 === 1
          /* Der zweite Bruch: gleichwertig, nur der Nenner passt, oder bei beiden +f */
          const z = stimmt ? kk : plus ? k + f : kk + 1 < nn ? kk + 1 : kk - 1
          const m = plus ? n + f : nn
          if (z < 1 || z >= m) continue
          if (!stimmt && z * n === k * m) continue
          const grossLinks = (n + k + f) % 2 === 0
          const frage = grossLinks ? `Sind ${bruch(z, m)} und ${bruch(k, n)} gleichwertig?` : `Sind ${bruch(k, n)} und ${bruch(z, m)} gleichwertig?`
          const ja = 'Ja, sie sind gleichwertig.'
          const nein = 'Nein, sie sind nicht gleichwertig.'
          const antworten = stimmt
            ? [
                { text: ja, feedback: `Richtig! Von ${n} nach ${nn} wurde mal ${f} gerechnet, und ${k} · ${f} = ${kk}. Beide Zahlen passen: ${bruch(k, n)} = ${bruch(kk, nn)}.` },
                { text: nein, feedback: `Doch, sie sind gleichwertig! Von ${n} nach ${nn} wurde mal ${f} gerechnet, und ${k} · ${f} = ${kk}. Beide Zahlen passen.` },
              ]
            : plus
              ? [
                  { text: nein, feedback: `Richtig! Hier wurde bei beiden ${f} dazugezählt. Gleichwertig wird es nur mit mal oder geteilt.` },
                  { text: ja, feedback: `Nein. Hier wurde bei beiden ${f} dazugezählt. Gleichwertig sind Brüche nur, wenn oben und unten mit derselben Zahl multipliziert oder geteilt wird.` },
                ]
              : [
                  { text: nein, feedback: `Richtig! Von ${n} nach ${nn} wurde mal ${f} gerechnet. Dann müsste oben ${kk} stehen, dort steht aber ${z}.` },
                  { text: ja, feedback: `Nein. Von ${n} nach ${nn} wurde mal ${f} gerechnet. Dann müsste oben ${kk} stehen, dort steht aber ${z}.` },
                ]
          const er = (phase: 'bruch' | 'nenner' | 'zaehler' | 'merke') => ({ art: 'keine' as const, n, k, f, phase, gleich: stimmt, rechts: { z, n: m }, ...(plus ? { op: 'plus' as const } : {}) })
          ergebnis.push({
            id: `gleichwertig-${n}-${k}-${f}-${stimmt ? 'ja' : plus ? 'plus' : 'nenner'}`,
            vorlage: 'gleichwertig',
            schwierigkeit: nn <= 12 ? 1 : nn <= 24 ? 2 : 3,
            themaId,
            stufe,
            frage,
            bild: null,
            antworten,
            richtig: 0,
            mischen: true,
            hinweise: [
              `Wie kommst du von ${n} zu ${m}? Wurde mal gerechnet oder dazugezählt?`,
              'Gleichwertig heisst: Oben und unten wurde mit derselben Zahl mal gerechnet oder geteilt.',
              plus ? `Richtig wäre: oben und unten mal ${f}.` : `Rechne oben dasselbe: ${k} · ${f}. Steht das Ergebnis im zweiten Bruch?`,
            ],
            erklaerung: {
              schritte: [
                { titel: 'Die Brüche', text: `Sind ${bruch(k, n)} und ${bruch(z, m)} gleichwertig?`, bild: null, erweitern: er('bruch') },
                plus
                  ? { titel: 'Der Nenner', text: `Unten wurde ${f} dazugezählt: ${n} + ${f} = ${m}.`, bild: null, erweitern: er('nenner') }
                  : { titel: 'Der Nenner', text: `Unten: ${n} · ${f} = ${nn}.\nEs wurde mal ${f} gerechnet.`, bild: null, erweitern: er('nenner') },
                plus
                  ? { titel: 'Der Zähler', text: `Oben wurde auch ${f} dazugezählt: ${k} + ${f} = ${z}.\nNicht gleichwertig.`, bild: null, erweitern: er('zaehler') }
                  : stimmt
                    ? { titel: 'Der Zähler', text: `Oben: ${k} · ${f} = ${kk}. Das passt.\nGleichwertig!`, bild: null, erweitern: er('zaehler') }
                    : { titel: 'Der Zähler', text: `Oben müsste ${kk} stehen, nicht ${z}.\nNicht gleichwertig.`, bild: null, erweitern: er('zaehler') },
              ],
              merkeBild: null,
              merkeErweitern: er('merke'),
              merke: 'Gleichwertig: Oben und unten mit derselben Zahl multiplizieren oder teilen.',
              kontrolle: null,
            },
          })
        }
      }
    }
  }
  return ergebnis
}

/** Primfaktoren einer Zahl, kleinster zuerst (12 → 2, 2, 3) */
function primfaktoren(x: number): number[] {
  const ergebnis: number[] = []
  for (let p = 2; x > 1; p++) while (x % p === 0) { ergebnis.push(p); x /= p }
  return ergebnis
}
const teilerGgt = (a: number, b: number): number => (b === 0 ? a : teilerGgt(b, a % b))

/**
 * Vorlage «So weit wie möglich kürzen» (Brüche, Stufe 3, Multiple Choice ohne Bild).
 * Der fertige Bruch {a|b} (b = 2 bis 10, nicht weiter kürzbar) wird mit g (2 bis 12) erweitert: {a·g|b·g}, Nenner höchstens 120.
 * Je grösser g und je mehr Primfaktoren g hat, desto mehr Kürzungsschritte braucht es.
 */
export function kuerzenMaximalAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let b = 2; b <= 10; b++) {
    for (let a = 1; a < b; a++) {
      if (teilerGgt(a, b) !== 1) continue
      for (const g of [2, 3, 4, 5, 6, 8, 9, 10, 12]) {
        const kk = a * g
        const nn = b * g
        if (nn > 120) continue
        /* Zu wenig gekürzt: durch den kleinsten und den grössten echten Teiler von g */
        const teiler = Array.from({ length: g - 2 }, (_, i) => i + 2).filter((d) => g % d === 0)
        const teilweise = [...new Set([teiler[0], teiler[teiler.length - 1]].filter((d): d is number => d !== undefined))]
        const falsch: { text: string; feedback: string }[] = teilweise.map((d) => ({
          text: bruch(kk / d, nn / d),
          feedback: `${bruch(kk / d, nn / d)} geht noch weiter. ${kk / d} und ${nn / d} lassen sich beide durch ${g / d} teilen: ${bruch(a, b)}.`,
        }))
        const mehr = [
          { text: bruch(kk, b), feedback: `Der Zähler muss auch gekürzt werden. Zähler und Nenner werden durch dieselbe Zahl geteilt.` },
          { text: bruch(a, nn), feedback: `Der Nenner muss auch gekürzt werden. Zähler und Nenner werden durch dieselbe Zahl geteilt.` },
          { text: bruch(kk - g, nn - g), feedback: `Kürzen heisst teilen, nicht wegnehmen. Zähler und Nenner werden beide durch dieselbe Zahl geteilt.` },
        ]
        for (const m of mehr) if (falsch.length < 3) falsch.push(m)
        const antworten = [
          { text: bruch(a, b), feedback: `Richtig! ${kk} und ${nn} lassen sich beide durch ${g} teilen: ${kk} : ${g} = ${a} und ${nn} : ${g} = ${b}. Weiter geht es nicht: ${bruch(a, b)} ist so einfach wie möglich.` },
          ...falsch,
        ]
        if (new Set(antworten.map((x) => x.text)).size < 4) continue
        /* Die Kette der Kürzungen: durch jeden Primfaktor von g einzeln */
        const schritte = primfaktoren(g)
        const brueche = [{ z: kk, n: nn }]
        for (const p of schritte) {
          const letzter = brueche[brueche.length - 1]
          brueche.push({ z: letzter.z / p, n: letzter.n / p })
        }
        const kette = (schritt: number, ruhig = false) => ({ brueche, teiler: schritte, schritt, ...(ruhig ? { ruhig: true } : {}) })
        const m = schritte.length
        const karten = schritte.map((p, i) => {
          const von = brueche[i]
          const nach = brueche[i + 1]
          const rechnung = `${von.z} : ${p} = ${nach.z}\n${von.n} : ${p} = ${nach.n}`
          const frage = i < m - 1 ? `\nGeht es weiter? Ja, durch ${schritte[i + 1]}.` : `\nGeht es weiter? Nein. Fertig!`
          return { titel: m === 1 ? 'Kürzen' : i === 0 ? 'Erstes Kürzen' : i === m - 1 ? 'Letztes Kürzen' : 'Weiter kürzen', text: rechnung + frage, bild: null, kette: kette(i + 1) }
        })
        ergebnis.push({
          id: `kuerzen-max-${nn}-${kk}`,
          vorlage: 'kuerzen-maximal',
          schwierigkeit: m >= 3 ? 3 : m === 2 || nn > 30 ? 2 : 1,
          themaId,
          stufe,
          frage: `Kürze ${bruch(kk, nn)} so weit wie möglich. Welchen Bruch bekommst du?`,
          bild: null,
          antworten,
          richtig: 0,
          mischen: true,
          hinweise: [
            'Suche eine Zahl, durch die du oben und unten teilen kannst.',
            'Probiere die 2, die 3 und die 5. Welche passt bei beiden?',
            'Teile mit dieser Zahl. Geht es danach noch weiter?',
          ],
          erklaerung: {
            schritte: [{ titel: 'Die Aufgabe', text: `Wir kürzen ${bruch(kk, nn)} so weit wie möglich.`, bild: null, kette: kette(0) }, ...karten],
            merkeBild: null,
            merkeKette: kette(m, true),
            merke: 'Kürze, bis es nicht mehr weitergeht.',
            kontrolle: null,
          },
        })
      }
    }
  }
  return ergebnis
}

/**
 * Vorlage «Selbst kürzen (Eingabe)» (Brüche, Stufe 3): Das Kind tippt den ganz gekürzten Bruch selbst ein.
 * Gleiche Zahlen und gleiche Erklärung wie «So weit wie möglich kürzen». Nur der ganz gekürzte Bruch ist richtig.
 */
export function kuerzenEingabeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  return kuerzenMaximalAufgaben(themaId, stufe).map((auswahl) => {
    const [nn, kk] = auswahl.id.split('-').slice(2).map(Number)
    const loesung = auswahl.antworten[auswahl.richtig]
    const teile = Array.from(loesung.text.matchAll(/\d+/g)).map((m) => Number(m[0]))
    const [a, b] = teile
    return {
      ...auswahl,
      id: `kuerzen-eingabe-${nn}-${kk}`,
      vorlage: 'kuerzen-eingabe',
      frage: `Kürze ${bruch(kk, nn)} so weit wie möglich. Schreibe den Bruch.`,
      antworten: [{ text: loesung.text, feedback: loesung.feedback }],
      richtig: 0,
      mischen: false,
      eingabe: {
        zaehler: a,
        nenner: b,
        rueck: {
          vertauscht: 'Fast! Der Zähler steht oben, der Nenner unten.',
          zaehler: 'Der Nenner stimmt. Kürze auch den Zähler: Beide Zahlen werden durch dieselbe Zahl geteilt.',
          nenner: 'Der Zähler stimmt. Kürze auch den Nenner: Beide Zahlen werden durch dieselbe Zahl geteilt.',
          beide: 'Das ist nicht derselbe Wert. Zähler und Nenner müssen beide durch dieselbe Zahl geteilt werden.',
          gleichwertig: 'Das stimmt schon, dein Bruch ist gleichwertig. Aber es geht noch weiter: Zähler und Nenner lassen sich noch durch dieselbe Zahl teilen.',
        },
      },
      hinweise: [
        'Suche eine Zahl, durch die du oben und unten teilen kannst.',
        'Teile oben und unten durch diese Zahl. Geht es danach noch weiter?',
      ],
    }
  })
}

/**
 * Vorlage «Selbst erweitern (Eingabe)» (Brüche, Stufe 3): Das Kind tippt den erweiterten Bruch selbst ein.
 * Drei Arten pro Aufgabe: ganzer Bruch, nur den Nenner schreiben (Zähler steht schon da) oder nur den Zähler schreiben (Nenner steht schon da).
 * Gleiche Zahlen und gleiche Erklärung wie «Erweitern mit Zahlen».
 */
export function erweiternEingabeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (const auswahl of erweiternZahlenAufgaben(themaId, stufe)) {
    const [n, k, f] = auswahl.id.split('-').slice(2).map(Number)
    const nn = n * f
    const kk = k * f
    const loesung = auswahl.antworten[auswahl.richtig]
    const arten = [
      {
        art: 'ganz',
        frage: `Erweitere ${bruch(k, n)} mit ${f}. Schreibe den Bruch.`,
        hinweise: auswahl.hinweise,
      },
      {
        art: 'zaehler',
        frage: `Du erweiterst ${bruch(k, n)}. Der neue Zähler ist ${kk}. Welcher Nenner fehlt?`,
        hinweise: ['Erweitern heisst: Oben und unten mal dieselbe Zahl rechnen.', `Mit welcher Zahl wurde oben gerechnet? Von ${k} zu ${kk}.`, `Oben: ${k} · ${f} = ${kk}. Rechne unten dasselbe: ${n} · ${f}.`],
      },
      {
        art: 'nenner',
        frage: `Du erweiterst ${bruch(k, n)}. Der neue Nenner ist ${nn}. Welcher Zähler fehlt?`,
        hinweise: ['Erweitern heisst: Oben und unten mal dieselbe Zahl rechnen.', `Mit welcher Zahl wurde unten gerechnet? Von ${n} zu ${nn}.`, `Unten: ${n} · ${f} = ${nn}. Rechne oben dasselbe: ${k} · ${f}.`],
      },
    ] as const
    for (const a of arten) {
      ergebnis.push({
        ...auswahl,
        id: `erweitern-eingabe-${a.art}-${n}-${k}-${f}`,
        vorlage: 'erweitern-eingabe',
        frage: a.frage,
        antworten: [{ text: loesung.text, feedback: loesung.feedback }],
        richtig: 0,
        mischen: false,
        hinweise: [...a.hinweise],
        eingabe: {
          zaehler: kk,
          nenner: nn,
          ...(a.art === 'zaehler' ? { vorgabe: 'zaehler' as const } : a.art === 'nenner' ? { vorgabe: 'nenner' as const } : {}),
          rueck: {
            vertauscht: 'Fast! Der Zähler steht oben, der Nenner unten.',
            zaehler: a.art === 'nenner' ? `Das stimmt noch nicht. Mit welcher Zahl wurde unten gerechnet? Rechne oben dasselbe.` : `Der Nenner stimmt. Rechne auch oben: ${k} · ${f}.`,
            nenner: a.art === 'zaehler' ? `Das stimmt noch nicht. Mit welcher Zahl wurde oben gerechnet? Rechne unten dasselbe.` : `Der Zähler stimmt. Rechne auch unten: ${n} · ${f}.`,
            beide: `Das stimmt noch nicht. Rechne oben und unten mal ${f}.`,
            gleichwertig: `Das ist auch gleichwertig. Hier sollst du aber mit ${f} erweitern: oben und unten mal ${f}.`,
          },
        },
      })
    }
  }
  return ergebnis
}
