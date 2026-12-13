/*
  Aufgaben-Vorlagen: Eine Vorlage hat Platzhalter für Zahlen. Aus jeder gültigen Zahlenkombination
  entsteht genau eine Aufgabe (Frage, Bild, Antworten, Feedback, Hinweise, Erklärung).
  So kommen dieselben Zahlen bei einem Kind nie wieder vor: die Aufgaben-ID enthält die Zahlen.
*/
import type { Aufgabe, ErklaerungsEinsetzenMitmach, ErklaerungsSatzTermMitmach, ErklaerungsTermMitmach, ErklaerungsSchachtelMitmach, ErklaerungsVergleichMitmach, ErklaerungsMiaMitmach, ErklaerungsZweiAngabenMitmach, ErklaerungsZahlenreiheMitmach, ErklaerungsAddieren, ErklaerungsGleichnenner, ErklaerungsPlatzhalter, ErklaerungsRechnen, Schwierigkeit, Stufe } from './types'
import { mengeSvg, type MengenArt } from './mengeBild'
import { formenFuer, zelle, type Form } from './formen'
import { zahlenstrahlSvg } from './zahlenstrahlBild'
import { bausteineSvg, zusammenFalsch, GLEICHWERTIG, UNGLEICH, gleichTabelleSvg, lin, stelle, wertLinks, wertRechts } from './gleichwertig'
import { ZAEHL_FAMILIEN, zaehlFigurSvg, type ZaehlFigur } from './zaehlweise'
import { bildKarteSvg, graphHoehe, graphOptionen, graphSvg, tabelleKarteSvg, termKarteSvg } from './graph'
import { einNeuesWort, hoelzchenAnzahl, hoelzchenMasse, hoelzchenPlaetze, hoelzchenStart, hoelzchenZuwachs, waechstSchneller, type HoelzchenForm } from './hoelzchen'

/** Ein Bruch im Text-Format {Zähler|Nenner} */
const bruch = (z: number, n: number) => `{${z}|${n}}`
/** «1 Teil ist» / «5 Teile sind» */
/** «ein gefärbtes Teil» / «3 gefärbte Teile» */
const gefaerbteTeile = (z: number) => (z === 1 ? 'ein gefärbtes Teil' : `${z} gefärbte Teile`)

/** «ist 1 Teil» / «sind 3 Teile» (Verb vorne: «Bei … ist 1 Teil gefärbt») */
const sindTeile = (x: number) => (x === 1 ? 'ist 1 Teil' : `sind ${x} Teile`)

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
          { text: bruch(k, n), feedback: `Der Zähler ${k} zählt die gefärbten Teile, der Nenner ${n} alle Teile: ${bruch(k, n)}.` },
          { text: bruch(m, n), feedback: `Du hast die ungefärbten Teile gezählt.` },
          { text: bruch(k, m), feedback: `Der Nenner zählt alle ${n} Teile, nicht nur ${m === 1 ? 'das ungefärbte' : 'die ungefärbten'}.` },
          { text: bruch(n, k), feedback: `Der Zähler steht oben, der Nenner unten.` },
        ],
        richtig: 0,
        mischen: true,
        hinweisBild: { form, n, k },
        hinweise: [
          'Zähle alle Teile. Das ist der Nenner (unten).',
          'Zähle die gefärbten Teile. Das ist der Zähler (oben).',
          `Das Bild hat ${n} Teile: Das ist der Nenner. ${k === 1 ? '1 Teil ist' : `${k} Teile sind`} gefärbt: Das ist der Zähler.`,
        ],
        erklaerung: bruchBildErklaerung(form, n, k),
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
          bildAntwort(richtig, `Der Zähler ${k} zählt die gefärbten Teile, der Nenner ${n} alle Teile: ${bruch(k, n)}.`),
          bildAntwort(a, `Hier ist der Zähler ${a[0]}. Gesucht ist ${k}.`),
          bildAntwort(b, `Hier ist der Zähler ${b[0]}. Gesucht ist ${k}.`),
          bildAntwort(c, `Hier ist der Nenner ${c[1]}. Gesucht ist ${n}.`),
        ],
        richtig: 0,
        mischen: true,
        hinweise: [
          `Die untere Zahl ist der Nenner. Sie sagt, wie viele Teile das ganze Bild hat.`,
          `Der Nenner ist ${n}. Zähle bei jedem Bild alle Teile und suche Bilder mit ${n} Teilen.`,
          `Der Zähler ist ${k}. ${k === 1 ? 'Genau 1 Teil muss' : `Genau ${k} Teile müssen`} gefärbt sein. Zähle die gefärbten Teile.`,
        ],
        erklaerung: bruchBildErklaerung(form, n, k),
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
  const hinweise = (unten: boolean, n: number, k: number): string[] => [
    'Ein Bruch hat zwei Zahlen: eine oben, eine unten, dazwischen den Bruchstrich.',
    'Die obere Zahl heisst Zähler. Die untere Zahl heisst Nenner. Der Nenner nennt, in wie viele gleich grosse Teile das Ganze geteilt ist.',
    `Im Bruch ${bruch(k, n)} ist gefragt: die Zahl ${unten ? 'unter' : 'über'} dem Strich. Welche Zahl steht dort?`,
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
            { text: String(richtigZahl), feedback: `${richtigZahl} ist der ${unten ? 'Nenner' : 'Zähler'}.` },
            { text: String(andere), feedback: `Nein, ${andere} ist der ${unten ? 'Zähler (oben)' : 'Nenner (unten)'}. Gesucht ist ${richtigZahl}.` },
          ],
          richtig: 0,
          mischen: true,
          hinweise: hinweise(unten, n, k),
          erklaerung: bruchBildErklaerung(form, n, k),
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
          { text: bruch(m, n), feedback: `${m === 1 ? '1 Teil ist' : `${m} Teile sind`} nicht gefärbt: ${bruch(m, n)}.` },
          { text: bruch(k, n), feedback: `Das sind die gefärbten Teile. Gefragt sind die ungefärbten.` },
          { text: bruch(n, m), feedback: `Oben stehen die ungefärbten Teile (${m}), unten alle (${n}).` },
          { text: bruch(m, k), feedback: `Der Nenner zählt alle ${n} Teile, nicht nur die gefärbten.` },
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
const BRUCHNAME: Record<number, string> = { 2: 'Zweitel', 3: 'Drittel', 4: 'Viertel', 5: 'Fünftel', 6: 'Sechstel', 7: 'Siebtel', 8: 'Achtel', 9: 'Neuntel', 10: 'Zehntel', 11: 'Elftel', 12: 'Zwölftel', 13: 'Dreizehntel', 14: 'Vierzehntel', 15: 'Fünfzehntel', 16: 'Sechzehntel' }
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
          bild([k, d], `${d === 2 ? 'Die Hälfte' : wort[0].toUpperCase() + wort.slice(1)} ist ${bruch(k, d)}: ${d} Teile, ${k} gefärbt.`),
          bild(a, `Hier ist ${bruch(a[0], d)} gefärbt. Gesucht ist ${bruch(k, d)}.`),
          bild(b, `Hier ist ${bruch(b[0], d)} gefärbt. Gesucht ist ${bruch(k, d)}.`),
          bild(c, `Dieses Bild hat ${c[1]} Teile. Gesucht sind ${d} Teile.`),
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

/** Bild und Zahlen der Mini-Frage in der Erklärung: immer anders als in der Aufgabe (andere Teile-Zahl, andere gefärbte Teile, wenn möglich andere Form). */
function miniFrage(n: number, k: number, form: Form): { form: Form; n: number; k: number } {
  const fn = n <= 6 ? n + 2 : n - 2
  const fk = ((k + 1) % (fn - 1)) + 1
  const formen = formenFuer(fn)
  const andere = formen.filter((f) => f !== form)
  const fform = andere.length > 0 ? andere[(n + k) % andere.length] : formen[0]
  return { form: fform, n: fn, k: fk }
}

/** Beispiele (n, a, b) für die Erklärung zum Addieren und Subtrahieren mit gleichem Nenner */
const RECHNEN_PLUS: [number, number, number][] = [[5, 1, 2], [6, 2, 3], [7, 3, 2], [8, 3, 4], [4, 1, 2], [6, 1, 3], [8, 2, 3], [5, 2, 2]]
const RECHNEN_MINUS: [number, number, number][] = [[5, 3, 1], [6, 5, 2], [7, 4, 1], [8, 6, 3], [4, 3, 2], [6, 4, 3], [8, 7, 2], [5, 4, 3]]

/** Mitmach-Erklärung «Addieren» oder «Subtrahieren» für eine Liste von Aufgaben (Zahlen der Aufgabe, wenn sie klein genug sind). */
export function mitRechnenMitmach(liste: Aufgabe[], op: 'plus' | 'minus'): Aufgabe[] {
  const beispiele = op === 'plus' ? RECHNEN_PLUS : RECHNEN_MINUS
  return liste.map((x, index) => {
    const q = x.erklaerung.schritte.map((s) => s.addieren).find((e) => e && e.mal === undefined && e.durch === undefined && !e.flaeche)
    const gueltig = q && q.n >= 3 && q.n <= 8 && q.a >= 1 && q.b >= 1 && (op === 'plus' ? q.a + q.b < q.n : q.a > q.b)
    const [n, a, b] = gueltig ? [q.n, q.a, q.b] : beispiele[index % beispiele.length]
    const andere = beispiele.filter(([fn, fa, fb]) => fn !== n && !(fa === a && fb === b))
    const [qn, qa, qb] = andere[(index + n + a) % andere.length]
    return { ...x, erklaerung: { ...x.erklaerung, rechnenMitmach: { op, n, a, b, frage: { n: qn, a: qa, b: qb } } } }
  })
}

/** Beispiele (n, a, b) für «Bruch mal Zahl» (b-mal a/n) und «Bruch geteilt durch Zahl» (a/n : b, a durch b teilbar) */
const RECHNEN_MAL: [number, number, number][] = [[7, 1, 3], [8, 2, 3], [6, 1, 4], [9, 2, 4], [5, 1, 2], [7, 2, 3], [9, 1, 4], [8, 3, 2]]
const RECHNEN_GETEILT: [number, number, number][] = [[6, 4, 2], [8, 6, 3], [7, 4, 2], [9, 6, 2], [8, 4, 2], [9, 6, 3], [5, 4, 2], [7, 6, 3]]

/** Mitmach-Erklärung «Bruch mal Zahl» oder «Bruch geteilt durch Zahl» (Zähler wird mal genommen oder geteilt). */
export function mitMalTeilenMitmach(liste: Aufgabe[], op: 'mal' | 'geteilt'): Aufgabe[] {
  const beispiele = op === 'mal' ? RECHNEN_MAL : RECHNEN_GETEILT
  return liste.map((x, index) => {
    const q = x.erklaerung.schritte.map((st) => st.addieren).find((e) => e && (op === 'mal' ? e.mal !== undefined : e.durch !== undefined))
    if (op === 'geteilt' && q && q.a === 1) {
      /* Zähler 1: jedes Teil wird in k Stücke geschnitten, 1/n : k = 1/(n ⋅ k) */
      const SCHNITT: [number, number][] = [[3, 2], [4, 2], [3, 3], [5, 2], [4, 3], [6, 2]]
      const sk = q.durch!
      const [sn, skk] = q.n >= 3 && q.n <= 6 && sk >= 2 && sk <= 3 ? [q.n, sk] : SCHNITT[index % SCHNITT.length]
      const sandere = SCHNITT.filter(([fn, fk]) => !(fn === sn && fk === skk))
      const [fn, fk] = sandere[(index + sn) % sandere.length]
      return { ...x, erklaerung: { ...x.erklaerung, rechnenMitmach: { op: 'schnitt' as const, n: sn, a: 1, b: skk, frage: { n: fn, a: 1, b: fk } } } }
    }
    const k = q ? (op === 'mal' ? q.mal! : q.durch!) : 0
    const gueltig = q && q.n >= 4 && q.n <= 9 && k >= 2 && k <= 4 && q.a >= 1 && (op === 'mal' ? q.a * k < q.n : q.a % k === 0 && q.a < q.n)
    const [n, a, b] = gueltig ? [q.n, q.a, k] : beispiele[index % beispiele.length]
    const andere = beispiele.filter(([fn, fa, fb]) => fn !== n && !(fa === a && fb === b))
    const [qn, qa, qb] = andere[(index + n + a) % andere.length]
    return { ...x, erklaerung: { ...x.erklaerung, rechnenMitmach: { op, n, a, b, frage: { n: qn, a: qa, b: qb } } } }
  })
}

/** Beispiele (z1, n1, z2, n2) für «Bruch mal Bruch»: Ergebnis lässt sich nicht kürzen */
const FLAECHE_BEISPIELE: [number, number, number, number][] = [[1, 2, 1, 3], [1, 3, 1, 4], [1, 2, 3, 4], [1, 3, 2, 5], [2, 3, 2, 5], [1, 4, 1, 3], [3, 4, 1, 5], [1, 2, 1, 5], [2, 3, 1, 5]]

/** Mitmach-Erklärung «Bruch mal Bruch» (Rechteck). Zahlen der Aufgabe, wenn klein und nicht kürzbar. */
export function mitFlaecheMitmach(liste: Aufgabe[]): Aufgabe[] {
  return liste.map((x, index) => {
    const q = x.erklaerung.schritte.map((st) => st.addieren).find((e) => e && e.flaeche)
    const gueltig = q && q.n <= 6 && q.flaeche!.n <= 6 && teilerGgt(q.a * q.flaeche!.z, q.n * q.flaeche!.n) === 1
    const [z1, n1, z2, n2] = gueltig ? [q.a, q.n, q.flaeche!.z, q.flaeche!.n] : FLAECHE_BEISPIELE[index % FLAECHE_BEISPIELE.length]
    const andere = FLAECHE_BEISPIELE.filter(([a, b, c, d]) => !(a === z1 && b === n1 && c === z2 && d === n2))
    const [qz1, qn1, qz2, qn2] = andere[(index + n1 + z1) % andere.length]
    return { ...x, erklaerung: { ...x.erklaerung, flaecheMitmach: { n1, z1, n2, z2, frage: { n1: qn1, z1: qz1, n2: qn2, z2: qz2 } } } }
  })
}

/** Beispiele (n, a, b) für «Bruch durch Bruch»: a/n : b/n, a ist ein Vielfaches von b, a < n */
const TEILEN_BEISPIELE: [number, number, number][] = [[7, 6, 2], [8, 6, 3], [9, 8, 2], [6, 4, 2], [9, 6, 2], [8, 4, 2], [9, 8, 4], [7, 4, 2]]

/** Mitmach-Erklärung «Bruch durch Bruch» (Wie oft passt er hinein? Kehrbruch). Zahlen der Aufgabe, wenn der Nenner gleich und klein ist. */
export function mitTeilenBruchMitmach(liste: Aufgabe[]): Aufgabe[] {
  return liste.map((x, index) => {
    const r = x.erklaerung.schritte.map((st) => st.rechnen).find((e) => e && e.szene === 'kehr' && e.a && e.b)
    if (r && r.a && r.b && r.a.n !== r.b.n) {
      /* Ungleiche Nenner: zuerst gleichnennerig machen, dann «wie oft passt er hinein?» */
      const karte = (titel: string, satz: string, optionen: string[], richtig: number, tipp: string, erklaerung: string) => ({ titel, satz, optionen, richtig, tipp, erklaerung })
      const f = r.b.n / r.a.n
      const ok = Number.isInteger(f) && f >= 2 && r.b.n <= 12 && (r.a.z * f) % r.b.z === 0 && r.b.z >= 1
      const [n1, z1, n2, z2] = ok ? [r.a.n, r.a.z, r.b.n, r.b.z] : [2, 1, 6, 1]
      const ff = n2 / n1
      const zz = z1 * ff
      const k = zz / z2
      const opt = [...new Set([k, zz, k + 1, k + 2])].slice(0, 3).map(String)
      const drehe = index % 3
      const optR = opt.map((_, i) => opt[(i + drehe) % 3])
      const richtigR = optR.indexOf(String(k))
      const karten = [
        karte('Was machst du zuerst?', `${z1}/${n1} : ${z2}/${n2}`, ['Beide Brüche gleichnennerig machen', 'Die Zähler teilen', 'Die Nenner teilen'], 0, 'Nur gleiche Teile kann man zählen.', `${z1}/${n1} = ${zz}/${n2}. Jetzt rechnest du ${zz}/${n2} : ${z2}/${n2}.`),
        karte(`Wie oft passt ${z2}/${n2} in ${zz}/${n2}?`, `${zz}/${n2} : ${z2}/${n2}`, optR, richtigR, 'Teile die Zähler: Wie oft passt der kleine Zähler in den grossen?', `${zz} : ${z2} = ${k}. Es passt ${k}-mal.`),
        karte('Jetzt du!', '1/2 : 1/6', ['2', '3', '6'], 1, 'Erweitere 1/2 auf Sechstel.', '1/2 = 3/6. Dann 3/6 : 1/6 = 3.'),
      ]
      return { ...x, erklaerung: { ...x.erklaerung, wahlMitmach: { karten } } }
    }
    const gueltig = r && r.a && r.b && r.a.n === r.b.n && r.a.n <= 9 && r.a.z < r.a.n && r.b.z >= 2 && r.a.z % r.b.z === 0
    const [n, a, b] = gueltig ? [r!.a!.n, r!.a!.z, r!.b!.z] : TEILEN_BEISPIELE[index % TEILEN_BEISPIELE.length]
    const andere = TEILEN_BEISPIELE.filter(([fn, fa, fb]) => !(fn === n && fa === a && fb === b))
    const [qn, qa, qb] = andere[(index + n + a) % andere.length]
    return { ...x, erklaerung: { ...x.erklaerung, teilenMitmach: { n, a, b, frage: { n: qn, a: qa, b: qb } } } }
  })
}

/** Mitmach-Erklärung mit Auswahlfragen für Rechenart erkennen, Punkt vor Strich und Prozent (nach Art der Aufgabe). */
export function mitWahlMitmach(liste: Aufgabe[]): Aufgabe[] {
  const karte = (titel: string, satz: string, optionen: string[], richtig: number, tipp: string, erklaerung: string) => ({ titel, satz, optionen, richtig, tipp, erklaerung })
  return liste.map((x) => {
    let karten: NonNullable<Aufgabe['erklaerung']['wahlMitmach']>['karten'] | null = null
    if (x.vorlage === 'rechenart-erkennen') {
      const mal = x.id.startsWith('rechenart-erkennen-mal')
      karten = [
        karte('Welches Wort verrät die Rechenart?', '1/2 von 3/4', ['1/2', 'von', '3/4'], 1, 'Es ist ein Wort, keine Zahl.', '«von» heisst mal: 1/2 ⋅ 3/4.'),
        karte('Was heisst «wie oft passt»?', 'Wie oft passt 1/8 in 3/4?', ['plus', 'mal', 'geteilt'], 2, 'Du suchst, wie oft ein kleiner Bruch in einen grossen passt.', '«Wie oft passt» heisst geteilt: 3/4 : 1/8.'),
        mal
          ? karte('Jetzt du!', '2/3 von 3/5', ['2/3 : 3/5', '2/3 ⋅ 3/5', '3/5 : 2/3'], 1, '«von» heisst mal.', '«von» heisst mal: 2/3 ⋅ 3/5.')
          : karte('Jetzt du!', 'Wie oft passt 1/4 in 5/6?', ['5/6 ⋅ 1/4', '1/4 : 5/6', '5/6 : 1/4'], 2, '«Wie oft passt» heisst geteilt. Der grosse Bruch steht vorne.', '«Wie oft passt» heisst geteilt: 5/6 : 1/4.'),
      ]
    } else if (x.vorlage === 'mehrere-rechnungen') {
      const klammer = x.id.startsWith('mehrere-rechnungen-C') || x.id.startsWith('mehrere-rechnungen-D')
      karten = [
        karte('Was rechnest du zuerst?', '1/2 + 1/3 ⋅ 3/4', ['1/2 + 1/3', '1/3 ⋅ 3/4', 'Das ist egal'], 1, 'Punkt vor Strich: Mal und geteilt kommen vor plus und minus.', 'Zuerst 1/3 ⋅ 3/4 = 1/4. Dann 1/2 + 1/4.'),
        karte('Was rechnest du zuerst?', '(1/2 + 1/3) ⋅ 3/4', ['1/3 ⋅ 3/4', 'Die Klammer: 1/2 + 1/3', 'Das ist egal'], 1, 'Was in der Klammer steht, kommt immer zuerst.', 'Zuerst die Klammer: 1/2 + 1/3 = 5/6. Dann 5/6 ⋅ 3/4.'),
        klammer
          ? karte('Jetzt du!', '(3/4 − 1/4) : 1/2', ['Die Klammer: 3/4 − 1/4', '1/4 : 1/2', 'Das ist egal'], 0, 'Was in der Klammer steht, kommt immer zuerst.', 'Zuerst die Klammer: 3/4 − 1/4 = 1/2. Dann 1/2 : 1/2.')
          : karte('Jetzt du!', '1/2 − 1/4 ⋅ 2/3', ['1/2 − 1/4', 'Das ist egal', '1/4 ⋅ 2/3'], 2, 'Punkt vor Strich: Mal kommt vor minus.', 'Zuerst 1/4 ⋅ 2/3 = 1/6. Dann 1/2 − 1/6.'),
      ]
    } else if (x.vorlage === 'bruch-dezimal-prozent') {
      const art = x.id.replace('bruch-dezimal-prozent-', '')[0]
      karten = [
        karte('Was heisst Prozent?', '25 %', ['25 Hundertstel', '25 Zehntel', '25 Ganze'], 0, 'Prozent heisst «von hundert».', '25 % = 25/100.'),
        karte('Wie kommst du auf Hundertstel?', 'Erweitere 1/4 auf Hundertstel.', ['Oben und unten ⋅ 4', 'Oben und unten ⋅ 25', 'Nur unten ⋅ 25'], 1, 'Rechne 4 ⋅ ? = 100.', '1/4 = 25/100 = 25 % = 0.25.'),
        art === 'b'
          ? karte('Jetzt du!', '40 % als Bruch', ['4/100', '2/5', '1/40'], 1, 'Schreibe 40/100 und kürze.', '40 % = 40/100 = 2/5.')
          : art === 'c'
            ? karte('Jetzt du!', '0.75 als Bruch', ['75/10', '7/5', '3/4'], 2, '0.75 sind 75 Hundertstel. Kürze 75/100.', '0.75 = 75/100 = 3/4.')
            : karte('Jetzt du!', '3/5 in Prozent', ['35 %', '60 %', '15 %'], 1, 'Erweitere 3/5 auf Hundertstel.', '3/5 = 60/100 = 60 %.'),
      ]
    } else if (x.vorlage === 'gemischte-rechnen') {
      const art = x.id.replace('gemischte-rechnen-', '').split('-')[0]
      const zeichen = art === 'mal' ? '⋅' : art === 'plus' ? '+' : art === 'minus' ? '−' : ':'
      const zweite =
        art === 'mal' ? karte('Und jetzt?', '5/2 ⋅ 4/3', ['Zähler plus Zähler', 'Zähler mal Zähler, Nenner mal Nenner', 'Zweiten Bruch umdrehen'], 1, 'Bei mal werden die Zähler und die Nenner multipliziert.', '5/2 ⋅ 4/3 = 20/6 = 10/3.')
        : art === 'geteilt' ? karte('Und jetzt?', '5/2 : 4/3', ['Zähler durch Zähler', 'Zweiten Bruch umdrehen, dann mal', 'Gleiche Nenner machen'], 1, 'Bei «:» wird der zweite Bruch umgedreht.', '5/2 : 4/3 = 5/2 ⋅ 3/4 = 15/8.')
        : karte('Und jetzt?', `5/2 ${zeichen} 4/3`, [`Zähler ${zeichen} Zähler und Nenner ${zeichen} Nenner`, 'Zuerst gleiche Nenner machen: 6', 'Zweiten Bruch umdrehen'], 1, 'Die Nenner müssen zuerst gleich sein.', art === 'plus' ? '5/2 + 4/3 = 15/6 + 8/6 = 23/6.' : '5/2 − 4/3 = 15/6 − 8/6 = 7/6.')
      karten = [
        karte('Was ist der erste Schritt?', `2 1/2 ${zeichen} 1 1/3`, ['Ganze und Brüche einzeln rechnen', 'In unechte Brüche umwandeln', 'Nur die Brüche rechnen'], 1, 'Mit gemischten Zahlen rechnet man nicht direkt.', '2 1/2 = 5/2 und 1 1/3 = 4/3.'),
        zweite,
        karte('Jetzt du!', 'Wandle 2 1/3 in einen unechten Bruch um.', ['5/3', '7/3', '6/3'], 1, 'Rechne 2 ⋅ 3 + 1. Der Nenner bleibt 3.', '2 ⋅ 3 + 1 = 7. Also 7/3.'),
      ]
    } else if (x.vorlage === 'textaufgabe') {
      const muster = x.id.replace('textaufgabe-', '')[0]
      karten = muster === '1' ? [
        karte('Welche Rechenart ist «dazu»?', '«dazu»', ['plus', 'minus', 'mal'], 0, '«dazu» heisst, es wird mehr.', '«dazu» heisst plus.'),
        karte('Welche Rechenart ist «weg»?', '«weg»', ['plus', 'minus', 'geteilt'], 1, '«weg» heisst, es wird weniger.', '«weg» heisst minus.'),
        karte('Jetzt du!', '1/2 Liter, dann kommt 1/4 Liter dazu, dann gehen 1/8 Liter weg.', ['1/2 − 1/4 + 1/8', '1/2 + 1/4 − 1/8', '1/2 + 1/4 + 1/8'], 1, 'Zuerst «dazu» (plus), dann «weg» (minus).', 'Die Rechnung ist 1/2 + 1/4 − 1/8.'),
      ] : muster === '2' ? [
        karte('Welche Rechenart ist «davon»?', '«davon»', ['plus', 'mal', 'geteilt'], 1, 'Ein Teil von einem Teil.', '«davon» heisst mal.'),
        karte('Welche Rechnung passt?', '1/2 von 3/4', ['3/4 + 1/2', '3/4 : 1/2', '3/4 ⋅ 1/2'], 2, '«von» und «davon» heissen mal.', '1/2 von 3/4 ist 3/4 ⋅ 1/2 = 3/8.'),
        karte('Jetzt du!', '2/3 davon sind 1/4.', ['2/3 + 1/4', '2/3 ⋅ 1/4', '2/3 : 1/4'], 1, '«davon» heisst mal.', '2/3 ⋅ 1/4 = 2/12 = 1/6.'),
      ] : muster === '3' ? [
        karte('Wie viel ist noch da?', '1/3 ist weg. Das Ganze ist 1.', ['1 + 1/3', '1 − 1/3', '1/3'], 1, 'Vom Ganzen wird weggenommen.', '1 − 1/3 = 2/3.'),
        karte('Und danach?', 'Von den übrigen 2/3 isst Mia die Hälfte.', ['2/3 − 1/2', '2/3 + 1/2', '2/3 ⋅ 1/2'], 2, '«die Hälfte von» heisst mal.', '2/3 ⋅ 1/2 = 1/3.'),
        karte('Jetzt du!', 'Von 1 Kuchen sind 1/4 weg. Wie viel ist noch da?', ['1 − 1/4', '1/4', '1 + 1/4'], 0, 'Vom Ganzen wird weggenommen.', '1 − 1/4 = 3/4.'),
      ] : [
        karte('Welche Rechenart ist «Stücke zu»?', '«Stücke zu»', ['mal', 'geteilt', 'plus'], 1, 'Du suchst, wie oft ein Stück hineinpasst.', '«Stücke zu» heisst geteilt.'),
        karte('Welche Rechnung passt?', 'Wie viele Stücke zu 1/4 hat ein Band von 3/4?', ['3/4 ⋅ 1/4', '3/4 : 1/4', '3/4 − 1/4'], 1, 'Wie oft passt 1/4 in 3/4?', '3/4 : 1/4 = 3 Stücke.'),
        karte('Jetzt du!', 'Wie viele Stücke zu 1/8 hat ein Band von 1/2?', ['1/2 ⋅ 1/8', '1/8 : 1/2', '1/2 : 1/8'], 2, 'Der grosse Bruch steht vorne.', '1/2 : 1/8 = 4 Stücke.'),
      ]
    } else if (x.vorlage === 'gleichung-brueche') {
      const typ = x.id.replace('gleichung-brueche-', '').split('-')[0]
      const mal = typ === 'mal' || typ === 'geteilt' || typ === 'zwei'
      karten = [
        karte('Wie rechnest du rückwärts?', 'x + 1/4 = 3/4', ['x = 3/4 + 1/4', 'x = 3/4 − 1/4', 'x = 3/4 : 1/4'], 1, 'Aus plus wird minus.', 'Aus plus wird minus: x = 3/4 − 1/4 = 1/2.'),
        karte('Wie rechnest du rückwärts?', 'x ⋅ 2/3 = 1/2', ['x = 1/2 ⋅ 2/3', 'x = 1/2 : 2/3', 'x = 1/2 − 2/3'], 1, 'Aus mal wird geteilt.', 'Aus mal wird geteilt: x = 1/2 : 2/3 = 1/2 ⋅ 3/2 = 3/4.'),
        mal
          ? karte('Jetzt du!', 'x : 1/2 = 3/4', ['x = 3/4 : 1/2', 'x = 3/4 ⋅ 1/2', 'x = 3/4 − 1/2'], 1, 'Aus geteilt wird mal.', 'Aus geteilt wird mal: x = 3/4 ⋅ 1/2 = 3/8.')
          : karte('Jetzt du!', 'x − 1/4 = 1/2', ['x = 1/2 − 1/4', 'x = 1/2 + 1/4', 'x = 1/2 : 1/4'], 1, 'Aus minus wird plus.', 'Aus minus wird plus: x = 1/2 + 1/4 = 3/4.'),
      ]
    } else if (x.vorlage === 'fehler-finden') {
      const art = x.id.replace('fehler-finden-', '').split('-')[0]
      const mini =
        art === 'mal' ? karte('Jetzt du!', 'Leo rechnet 1/2 ⋅ 1/3 = 1/5.', ['Der Kehrbruch fehlt.', 'Unten wurde nicht mal gerechnet.', 'Oben wurde falsch gerechnet.'], 1, 'Prüfe den Nenner: 2 ⋅ 3.', 'Der Nenner ist 2 ⋅ 3 = 6, nicht 2 + 3. Richtig ist 1/6.')
        : art === 'geteilt' ? karte('Jetzt du!', 'Leo rechnet 3/4 : 1/2 = 3/8.', ['Es wurde nicht gekürzt.', 'Der Nenner ist falsch.', 'Der zweite Bruch wurde nicht umgedreht.'], 2, 'Was ist bei «:» besonders?', 'Richtig: 3/4 ⋅ 2/1 = 6/4 = 3/2.')
        : art === 'gemischt' ? karte('Jetzt du!', 'Mia schreibt 2 1/3 = 3/3.', ['Die Ganzen wurden nicht in Drittel umgerechnet.', 'Der Nenner ist falsch.', 'Es wurde nicht gekürzt.'], 0, 'Rechne 2 ⋅ 3 + 1.', '2 ⋅ 3 + 1 = 7. Richtig ist 7/3.')
        : art === 'oben' ? karte('Jetzt du!', 'Mia kürzt 4/8 = 2/8.', ['Der Nenner ist grösser geworden.', 'Es wurde nicht ganz gekürzt.', 'Nur der Zähler wurde gekürzt.'], 2, 'Wurde der Nenner auch geteilt?', 'Zähler und Nenner durch 2: 4/8 = 2/4.')
        : art === 'nicht' ? karte('Jetzt du!', 'Mia kürzt 4/8 = 2/4.', ['Es wurde erweitert.', 'Nur der Zähler wurde gekürzt.', 'Es wurde nicht ganz gekürzt.'], 2, 'Lässt sich 2/4 noch kürzen?', '2/4 lässt sich noch durch 2 kürzen: 1/2.')
        : karte('Jetzt du!', 'Mia rechnet 1/3 + 1/4 = 2/7.', ['Die Nenner wurden zusammengezählt.', 'Der Zähler ist falsch.', 'Es wurde nicht gekürzt.'], 0, 'Prüfe den Nenner.', 'Zuerst gleiche Nenner: 4/12 + 3/12 = 7/12.')
      karten = [
        karte('Was hat Mia falsch gemacht?', 'Mia rechnet 1/2 + 1/3 = 2/5.', ['Die Zähler sind falsch.', 'Es wurde nicht gekürzt.', 'Die Nenner wurden zusammengezählt.'], 2, 'Prüfe den Nenner.', 'Bei plus müssen die Nenner zuerst gleich sein: 3/6 + 2/6 = 5/6.'),
        karte('Was hat Leo falsch gemacht?', 'Leo rechnet 1/2 : 1/4 = 1/8.', ['Der zweite Bruch wurde nicht umgedreht.', 'Der Nenner ist falsch.', 'Es wurde nicht gekürzt.'], 0, 'Was ist bei «:» besonders?', 'Bei «:» wird der zweite Bruch umgedreht: 1/2 ⋅ 4/1 = 2.'),
        mini,
      ]
    } else if (x.vorlage === 'gleichen-nenner' || x.vorlage === 'gleichnennerig-eingabe') {
      karten = [
        karte('Warum braucht man gleiche Nenner?', '1/2 und 1/3', ['Die Teile sind verschieden gross.', 'Die Zähler sind verschieden.', 'Die Brüche sind gleich gross.'], 0, 'Halbe und Drittel sind nicht gleich gross.', 'Halbe und Drittel sind verschieden gross. Mit gleichen Nennern sind die Teile gleich gross.'),
        karte('Welcher Nenner passt für beide?', '1/2 und 1/3', ['5', '6', '3'], 1, 'Suche eine Zahl in der 2er-Reihe und in der 3er-Reihe.', '6 steht in der 2er-Reihe und in der 3er-Reihe.'),
        x.vorlage === 'gleichen-nenner'
          ? karte('Jetzt du!', '1/4 und 1/6: Welcher ist der kleinste gemeinsame Nenner?', ['10', '12', '24'], 1, 'Suche die kleinste Zahl in der 4er-Reihe und in der 6er-Reihe.', '12 steht in der 4er-Reihe und in der 6er-Reihe. 24 geht auch, aber 12 ist kleiner.')
          : karte('Jetzt du!', 'Mache 1/2 und 1/3 gleichnennerig.', ['2/4 und 3/4', '3/6 und 2/6', '1/6 und 1/6'], 1, 'Der gemeinsame Nenner ist 6. Erweitere beide Brüche.', '1/2 = 3/6 und 1/3 = 2/6.'),
      ]
    } else if (x.vorlage === 'bruch-vergleichen-verschieden') {
      karten = [
        karte('Was machst du zuerst?', '2/3 oder 3/4?', ['Die Zähler vergleichen', 'Gleichnennerig machen', 'Die Nenner vergleichen'], 1, 'Verschiedene Teile kann man nicht direkt vergleichen.', 'Zuerst gleichnennerig machen: 2/3 = 8/12 und 3/4 = 9/12.'),
        karte('Welcher Bruch ist grösser?', '8/12 oder 9/12?', ['8/12', '9/12', 'Beide sind gleich gross'], 1, 'Bei gleichen Nennern entscheidet der Zähler.', '9/12 ist grösser. Also ist 3/4 grösser als 2/3.'),
        karte('Jetzt du!', '1/2 oder 3/5: Welcher Bruch ist grösser?', ['1/2', '3/5', 'Beide sind gleich gross'], 1, 'Mache beide Brüche zehntel.', '1/2 = 5/10 und 3/5 = 6/10. 6/10 ist grösser.'),
      ]
    } else if (x.vorlage === 'bruch-ordnen-verschieden') {
      karten = [
        karte('Was machst du zuerst?', '1/2, 1/3, 1/4', ['Alle gleichnennerig machen', 'Nach dem Zähler ordnen', 'Nach dem Nenner ordnen'], 0, 'Die Teile müssen gleich gross sein.', 'Gemeinsamer Nenner 12: 1/2 = 6/12, 1/3 = 4/12, 1/4 = 3/12.'),
        karte('Wie ordnest du dann?', '6/12, 4/12, 3/12', ['3/12 < 4/12 < 6/12', '6/12 < 4/12 < 3/12', '4/12 < 3/12 < 6/12'], 0, 'Gleiche Nenner: Der kleinste Zähler ist der kleinste Bruch.', 'Also 1/4 < 1/3 < 1/2.'),
        karte('Jetzt du!', '1/2, 2/3, 3/4: Ordne vom kleinsten zum grössten.', ['3/4 < 2/3 < 1/2', '1/2 < 2/3 < 3/4', '2/3 < 1/2 < 3/4'], 1, 'Mache zuerst alle Nenner gleich: 12.', '1/2 = 6/12, 2/3 = 8/12, 3/4 = 9/12. Also 1/2 < 2/3 < 3/4.'),
      ]
    } else if (x.vorlage === 'zahlenstrahl-anderer-nenner') {
      karten = [
        karte('Wo liegt der Punkt?', '1/3 auf einem Zahlenstrahl mit 6 Abschnitten', ['Nach 1 Abschnitt', 'Nach 2 Abschnitten', 'Nach 3 Abschnitten'], 1, 'Schreibe 1/3 mit dem Nenner 6.', '1/3 = 2/6. Der Punkt liegt nach 2 Abschnitten.'),
        karte('Wo liegt der Punkt?', '3/4 auf einem Zahlenstrahl mit 8 Abschnitten', ['Nach 3 Abschnitten', 'Nach 6 Abschnitten', 'Nach 4 Abschnitten'], 1, 'Schreibe 3/4 mit dem Nenner 8.', '3/4 = 6/8. Der Punkt liegt nach 6 Abschnitten.'),
        karte('Jetzt du!', '2/5 auf einem Zahlenstrahl mit 10 Abschnitten', ['Nach 2 Abschnitten', 'Nach 5 Abschnitten', 'Nach 4 Abschnitten'], 2, 'Schreibe 2/5 mit dem Nenner 10.', '2/5 = 4/10. Der Punkt liegt nach 4 Abschnitten.'),
      ]
    } else if (x.vorlage === 'bruch-sprechen') {
      const art = x.id.replace('bruch-sprechen-', '').split('-')[0]
      const mini =
        art === 'wort'
          ? karte('Jetzt du!', 'Wie schreibt man «zwei Fünftel» als Bruch?', ['5/2', '2/5', '2/7'], 1, 'Die Zahl vor dem Wort kommt oben hin.', '«zwei Fünftel»: Oben steht 2, unten 5.')
          : art === 'lesen'
            ? karte('Jetzt du!', 'Wie liest man 3/5?', ['Fünf Drittel', 'Drei Sechstel', 'Drei Fünftel'], 2, 'Zuerst die obere Zahl, das Wort kommt vom Nenner.', '3/5: Oben 3, unten 5 (Fünftel). Das sind drei Fünftel.')
            : art === 'von'
              ? karte('Jetzt du!', '2 von 5 Stücken gegessen', ['2/5', '5/2', '2/7'], 0, 'Oben: gegessen. Unten: insgesamt.', '2 Stücke gegessen, 5 Stücke insgesamt: 2/5.')
              : karte('Jetzt du!', 'Welcher Bruch ist ein Drittel?', ['1/2', '3/1', '1/3'], 2, 'Ein Drittel ist 1 von 3 gleich grossen Teilen.', 'Ein Drittel: 1 von 3 Teilen, also 1/3.')
      karten = [
        karte('Was sagt die obere Zahl?', '3/4', ['Wie viele Teile du hast', 'In wie viele Teile geteilt wird', 'Wie gross das Ganze ist'], 0, 'Sie heisst Zähler. Sie zählt.', 'Der Zähler 3 zählt die Teile, die du hast.'),
        karte('Was sagt die untere Zahl?', '3/4', ['Wie viele Teile du hast', 'Wie viele Teile fehlen', 'In wie viele gleiche Teile das Ganze geteilt ist'], 2, 'Sie heisst Nenner. Sie nennt die Teile.', 'Der Nenner 4: Das Ganze hat 4 gleiche Teile. Das sind Viertel.'),
        mini,
      ]
    } else if (x.vorlage === 'bruch-haelfte') {
      const art = x.id.replace('bruch-haelfte-', '').split('-')[0]
      const bild = art === 'bild'
      const dreiW = bild ? ['Weniger als die Hälfte', 'Genau die Hälfte', 'Mehr als die Hälfte'] : ['Kleiner als die Hälfte', 'Genau die Hälfte', 'Grösser als die Hälfte']
      const w = (i: number) => dreiW[i].charAt(0).toLowerCase() + dreiW[i].slice(1)
      const mini =
        art === 'genau'
          ? karte('Jetzt du!', 'Welcher Bruch ist genau die Hälfte?', ['3/5', '4/8', '4/6'], 1, 'Der Zähler mal 2 muss so gross sein wie der Nenner.', '4 ⋅ 2 = 8, der Nenner ist 8. Also ist 4/8 genau die Hälfte.')
          : art === 'vier'
            ? karte('Jetzt du!', 'Welcher Bruch ist kleiner als die Hälfte?', ['3/5', '2/5', '4/6'], 1, 'Rechne den Zähler mal 2 und vergleiche mit dem Nenner.', '2 ⋅ 2 = 4, der Nenner ist 5. 4 ist kleiner als 5, also ist 2/5 kleiner als die Hälfte.')
            : karte('Jetzt du!', bild ? '5/6 sind gefärbt' : 'Ist 5/6 kleiner oder grösser als die Hälfte?', dreiW, 2, 'Rechne den Zähler mal 2 und vergleiche mit dem Nenner 6.', `5 ⋅ 2 = 10 und 10 ist grösser als 6. Also ist 5/6 ${w(2)}.`)
      karten = [
        karte('Was ist die Hälfte?', 'Ein Streifen hat 8 Teile.', ['2 Teile', '4 Teile', '8 Teile'], 1, 'Teile die 8 Teile in zwei gleiche Gruppen.', 'Die Hälfte von 8 Teilen sind 4 Teile.'),
        karte(bild ? 'Wie viel ist 3/8?' : 'Ist 3/8 kleiner oder grösser als die Hälfte?', '3/8: Der Zähler mal 2 ist 3 ⋅ 2 = 6. Der Nenner ist 8.', dreiW, 0, 'Vergleiche 6 mit dem Nenner 8.', `6 ist kleiner als 8. Also ist 3/8 ${w(0)}.`),
        mini,
      ]
    } else if (x.vorlage === 'bruch-ordnen' && x.id.startsWith('bruch-ordnen-haelfte')) {
      const drei = ['Kleiner als die Hälfte', 'Genau die Hälfte', 'Grösser als die Hälfte']
      karten = [
        karte('Ist 2/5 kleiner oder grösser als die Hälfte?', '2 ⋅ 2 = 4. Der Nenner ist 5.', drei, 0, 'Vergleiche 4 mit 5.', '4 ist kleiner als 5. Also ist 2/5 kleiner als die Hälfte.'),
        karte('Ist 5/6 kleiner oder grösser als die Hälfte?', '5 ⋅ 2 = 10. Der Nenner ist 6.', drei, 2, 'Vergleiche 10 mit 6.', '10 ist grösser als 6. Also ist 5/6 grösser als die Hälfte.'),
        karte('Jetzt du!', 'Ordne 3/8, 3/4 und 1/2 vom kleinsten zum grössten.', ['3/4, 1/2, 3/8', '3/8, 1/2, 3/4', '1/2, 3/8, 3/4'], 1, 'Was kleiner als die Hälfte ist, kommt zuerst.', '3/8 ist kleiner als die Hälfte, 3/4 ist grösser. Also: 3/8, 1/2, 3/4.'),
      ]
    } else if (x.vorlage === 'bruch-ordnen' && x.id.startsWith('bruch-ordnen-gemischt')) {
      const drei = ['Weniger als die Hälfte', 'Genau die Hälfte', 'Mehr als die Hälfte']
      karten = [
        karte('Wie viel ist 3/7?', '3 ⋅ 2 = 6. Der Nenner ist 7.', drei, 0, 'Vergleiche 6 mit 7.', '6 ist kleiner als 7. Also ist 3/7 weniger als die Hälfte.'),
        karte('Was kommt zuerst?', 'Gruppe 1: weniger als die Hälfte. Gruppe 2: mehr als die Hälfte.', ['Gruppe 1', 'Gruppe 2', 'Das ist egal'], 0, 'Kleine Brüche stehen vorne.', 'Weniger als die Hälfte heisst klein. Diese Brüche stehen vorne. Dann ordnest du jede Gruppe.'),
        karte('Jetzt du!', 'Wie viel ist 5/9?', drei, 2, 'Rechne 5 ⋅ 2 und vergleiche mit 9.', '5 ⋅ 2 = 10 und 10 ist grösser als 9. Also ist 5/9 mehr als die Hälfte.'),
      ]
    } else if (x.vorlage === 'verschieden-rechnen') {
      const plus = x.id.startsWith('verschieden-rechnen-p')
      karten = [
        karte('Was brauchst du zuerst?', '1/2 + 1/3', ['Gleiche Nenner', 'Gleiche Zähler', 'Nichts, du rechnest gleich'], 0, 'Nur gleich grosse Teile kann man zusammenzählen.', 'Zuerst machst du die Nenner gleich.'),
        karte('Welcher Nenner passt für beide?', '1/2 und 1/3', ['5', '6', '3'], 1, 'Er steht in der 2er-Reihe und in der 3er-Reihe.', '6 steht in beiden Reihen: 1/2 = 3/6 und 1/3 = 2/6.'),
        plus
          ? karte('Jetzt du!', '1/4 + 1/6', ['2/10', '2/12', '5/12'], 2, 'Der Nenner ist 12. Schreibe beide Brüche mit 12 und rechne oben.', '1/4 = 3/12 und 1/6 = 2/12. 3 + 2 = 5, also 5/12.')
          : karte('Jetzt du!', '3/4 − 1/3', ['2/1', '5/12', '2/12'], 1, 'Der Nenner ist 12. Schreibe beide Brüche mit 12 und rechne oben.', '3/4 = 9/12 und 1/3 = 4/12. 9 − 4 = 5, also 5/12.'),
      ]
    } else if (x.vorlage === 'ergebnis-kuerzen') {
      const ganz = x.id.startsWith('ergebnis-kuerzen-g')
      karten = ganz
        ? [
            karte('Was ist 7/4 als ganze Zahl und Bruch?', '7/4', ['1 und 3/4', '7 und 4', '1 und 7/4'], 0, '4 Viertel sind ein Ganzes.', '4/4 sind ein Ganzes. Es bleiben 3/4. Also 1 und 3/4.'),
            karte('Wie geht es bei 1 und 2/6 weiter?', '1 und 2/6', ['Nichts mehr tun', 'Den Rest kürzen', 'Das Ganze weglassen'], 1, 'Geht der Rest noch kürzer?', '2/6: Oben und unten durch 2 gibt 1/3. Also 1 und 1/3.'),
            karte('Jetzt du!', '5/3 als ganze Zahl und Bruch', ['1 und 5/3', '5 und 3', '1 und 2/3'], 2, '3 Drittel sind ein Ganzes.', '3/3 sind ein Ganzes. Es bleiben 2/3. Also 1 und 2/3.'),
          ]
        : [
            karte('Was machst du am Schluss?', '2/8 + 2/8 = 4/8', ['Die Nenner zusammenzählen', 'Nichts mehr', 'Kürzen: oben und unten durch dieselbe Zahl'], 2, 'Geht es noch kürzer?', '4/8: Oben und unten durch 4 gibt 1/2.'),
            karte('Durch welche Zahl kürzt du 6/9?', '6/9', ['2', '3', '9'], 1, 'Welche Zahl teilt 6 und 9?', '6 : 3 = 2 und 9 : 3 = 3. Also ist 6/9 = 2/3.'),
            karte('Jetzt du!', 'Kürze 6/8', ['2/3', '3/4', '1/2'], 1, 'Teile oben und unten durch 2.', '6 : 2 = 3 und 8 : 2 = 4. Also ist 6/8 = 3/4.'),
          ]
    }
    return karten ? { ...x, erklaerung: { ...x.erklaerung, wahlMitmach: { karten } } } : x
  })
}

/** Beispiele (g, z, n) für die Umwandlung gemischte Zahl ↔ unechter Bruch: g Ganze und z/n Rest */
const UMWANDELN_BEISPIELE: [number, number, number][] = [[2, 1, 3], [1, 3, 4], [2, 2, 5], [3, 1, 4], [1, 2, 3], [2, 3, 5], [1, 1, 4], [3, 2, 3]]

/** Mitmach-Erklärung «gemischte Zahl ↔ unechter Bruch». Zahlen der Aufgabe, wenn klein (höchstens 3 Ganze, Nenner höchstens 6). */
export function mitUmwandelnMitmach(liste: Aufgabe[], art: 'unecht' | 'gemischt'): Aufgabe[] {
  return liste.map((x, index) => {
    const m = x.id.match(/-(\d+)-(\d+)-(\d+)$/)
    const [g0, z0, n0] = m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0]
    const gueltig = m && g0 >= 1 && g0 <= 3 && n0 >= 3 && n0 <= 6 && z0 >= 1 && z0 < n0
    const [g, z, n] = gueltig ? [g0, z0, n0] : UMWANDELN_BEISPIELE[index % UMWANDELN_BEISPIELE.length]
    const andere = UMWANDELN_BEISPIELE.filter(([a, b, c]) => !(a === g && b === z && c === n))
    const [qg, qz, qn] = andere[(index + g + z) % andere.length]
    return { ...x, erklaerung: { ...x.erklaerung, umwandelnMitmach: { art, g, z, n, frage: { g: qg, z: qz, n: qn } } } }
  })
}

/** Kleine Beispiele (n, k, f) für die Erklärung zum Erweitern und Kürzen: höchstens 12 Teile im feinen Streifen */
const ERWEITERN_BEISPIELE: [number, number, number][] = [[2, 1, 2], [3, 1, 2], [3, 2, 2], [4, 1, 2], [4, 3, 2], [2, 1, 3], [3, 1, 3], [4, 1, 3], [5, 2, 2], [4, 2, 3]]

/**
 * Mitmach-Erklärung «Erweitern» oder «Kürzen» für eine Liste von Aufgaben. Das Beispiel nimmt die Zahlen der Aufgabe, wenn sie klein genug sind
 * (sonst ein kleines Beispiel), die Mini-Frage hat immer andere Zahlen.
 */
export function mitErweiternMitmach(liste: Aufgabe[], art: 'erweitern' | 'kuerzen'): Aufgabe[] {
  return liste.map((a, index) => {
    const quelle = a.erklaerung.schritte.map((s) => s.erweitern).find((e) => e && typeof e.f === 'number')
    const passt = quelle && quelle.n >= 2 && quelle.n * quelle.f <= 12 && quelle.f <= 3 && quelle.k >= 1 && quelle.k < quelle.n
    const [n, k, f] = passt ? [quelle.n, quelle.k, quelle.f] : ERWEITERN_BEISPIELE[index % ERWEITERN_BEISPIELE.length]
    const andere = ERWEITERN_BEISPIELE.filter(([fn, fk, ff]) => !(fn === n && fk === k) && ff !== f)
    const [qn, qk, qf] = andere[(index + n + k) % andere.length]
    return { ...a, erklaerung: { ...a.erklaerung, erweiternMitmach: { art, n, k, f, frage: { n: qn, k: qk, f: qf } } } }
  })
}

/** Mitmach-Erklärung «Bruch einer Menge»: Gruppen bilden, eine Gruppe nehmen, Mini-Frage mit anderen Dingen und Zahlen. */
function mengeMitmach(art: MengenArt, n: number, d: number): NonNullable<Aufgabe['erklaerung']['mengeMitmach']> {
  const optionen: [number, number][] = [[6, 3], [8, 2], [8, 4], [9, 3], [10, 2], [10, 5], [12, 4]]
  const arten: MengenArt[] = ['apfel', 'kugel', 'stern']
  const passend = optionen.filter(([fn, fd]) => fd !== d && fn !== n)
  const [fn, fd] = passend[(n + d) % passend.length]
  const andere = arten.filter((x) => x !== art)
  return { art, n, d, frage: { art: andere[(n + d) % andere.length], n: fn, d: fd } }
}

/** Mitmach-Erklärung «Bruch am Zahlenstrahl»: Abschnitte zählen (Nenner), bis zum Punkt zählen (Zähler), Mini-Frage mit anderem Zahlenstrahl. */
function strahlMitmach(n: number, z: number): NonNullable<Aufgabe['erklaerung']['strahlMitmach']> {
  const gn = Math.max(2, Math.min(n, 12))
  const gz = Math.min(Math.max(z, 1), gn - 1)
  const fn = gn <= 6 ? gn + 2 : gn - 2
  const fz = ((gz + 1) % (fn - 1)) + 1
  return { n: gn, z: gz, frage: { n: fn, z: fz } }
}

/** Mitmach-Erklärung «Zwei Brüche vergleichen» (Streifen): gleicher Nenner oder gleicher Zähler. Die Mini-Frage nutzt andere Zahlen und die andere Richtung (grösser/kleiner). */
function vergleichMitmach(art: 'nenner' | 'zaehler', x: number, zahlen: number[], gross: boolean): NonNullable<Aufgabe['erklaerung']['mitmachVergleich']> {
  if (art === 'nenner') {
    const n = x
    const klein = Math.min(...zahlen)
    const grossK = Math.max(...zahlen)
    const fn = n <= 6 ? n + 2 : n - 2
    const ka = (klein % (fn - 1)) + 1
    let kb = ((grossK + 1) % (fn - 1)) + 1
    if (kb === ka) kb = (kb % (fn - 1)) + 1
    return { art, a: { k: klein, n }, b: { k: grossK, n }, frage: { a: { k: ka, n: fn }, b: { k: kb, n: fn }, gross: !gross } }
  }
  const z = x
  const nGross = Math.max(...zahlen)
  const nKlein = Math.min(...zahlen)
  const z2 = z <= 2 ? z + 1 : z - 1
  const n1 = z2 + 1 + (nKlein % 2)
  const n2 = n1 + 2 + (z % 2)
  return { art, a: { k: z, n: nGross }, b: { k: z, n: nKlein }, frage: { a: { k: z2, n: n2 }, b: { k: z2, n: n1 }, gross: !gross } }
}

/** Mitmach-Erklärung «Zähler und Nenner am Bild» (wie bei «Bruch schreiben»): gilt für alle Vorlagen, die Zähler und Nenner am Bild üben. */
function bruchBildErklaerung(form: Form, n: number, k: number, titel = 'Zähler und Nenner'): Aufgabe['erklaerung'] {
  return {
    bruchSchreiben: { form, n, k, frage: miniFrage(n, k, form) },
    schritte: [],
    merkeTitel: titel,
    merkeBild: { art: form, n, k, phase: 'merke' },
    merke: 'Zähler (oben): die gefärbten Teile.\nNenner (unten): alle Teile.',
    kontrolle: null,
  }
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
        antworten: [{ text: bruch(k, n), feedback: `Der Zähler ${k} zählt die gefärbten Teile, der Nenner ${n} alle Teile: ${bruch(k, n)}.` }],
        richtig: 0,
        mischen: false,
        eingabe: {
          zaehler: k,
          nenner: n,
          rueck: {
            vertauscht: 'Fast! Der Zähler steht oben, der Nenner unten.',
            zaehler: 'Der Nenner stimmt. Zähle die gefärbten Teile (Zähler) noch einmal.',
            nenner: 'Der Zähler stimmt. Zähle alle Teile (Nenner), nicht nur die gefärbten.',
            beide: 'Zähle alle Teile: Das ist der Nenner.',
            gleichwertig: 'Fast! Der Nenner (alle Teile) steht unten, der Zähler (gefärbte Teile) oben.',
          },
          loesung: `Das Bild hat ${n} Teile: Das ist der Nenner. ${k} davon ${k === 1 ? 'ist' : 'sind'} gefärbt: Das ist der Zähler.`,
        },
        hinweisBild: { form, n, k },
        hinweise: [
          'Zähle alle Teile. Das ist der Nenner (unten).',
          'Zähle die gefärbten Teile. Das ist der Zähler (oben).',
          `Das Bild hat ${n} Teile: Das ist der Nenner. ${k === 1 ? '1 Teil ist' : `${k} Teile sind`} gefärbt: Das ist der Zähler.`,
        ],
        erklaerung: {
          bruchSchreiben: { form, n, k, frage: miniFrage(n, k, form) },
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
        antworten: [{ text: bruch(k, n), feedback: `Der Zähler ${k} zählt die gefärbten Teile, der Nenner ${n} alle Teile: ${bruch(k, n)}.` }],
        richtig: 0,
        mischen: false,
        faerben: {
          n,
          k,
          form,
          rueck: {
            zuWenig: `Du hast [ist] gefärbt. Es fehlen noch: [fehlt].`,
            zuViel: `Du hast [ist] gefärbt. Zu viel gefärbt: [zuviel].`,
          },
        },
        hinweise: [
          `Der Nenner (unten) ist ${n}: Das Bild hat ${n} Teile.`,
          `Der Zähler (oben) ist ${k}: Du färbst ${k === 1 ? '1 Teil' : `${k} Teile`}.`,
          `Färbe ${k === 1 ? '1 Teil' : `${k} der ${n} Teile`}. Du kannst selbst wählen, welche.`,
        ],
        erklaerung: bruchBildErklaerung(form, n, k, 'Bruch färben'),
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
  const merke = 'Oben: wie viele Teile.\nUnten: in wie viele Teile geteilt wird.'
  const erkl = (text: string | null, n?: number, k?: number, titel = 'Wort und Bruch'): Aufgabe['erklaerung'] => ({
    schritte: text && n && k ? [{ titel, text, bild: { art: 'kreis', n, k, phase: 'bruch' } }] : [],
    merkeTitel: 'Brüche sagen',
    merkeBild: null,
    merkeReihe: { faelle: [{ z: 1, n: 2, wort: 'die Hälfte' }, { z: 1, n: 3, wort: 'ein Drittel' }, { z: 1, n: 4, wort: 'ein Viertel' }, { z: 3, n: 4, wort: 'drei Viertel' }] },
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
        ? { text: bruch(1, n), feedback: `Das ist nur ein ${name}. Bei «${w}» sind es ${k}: ${k} kommt oben hin.` }
        : { text: bruch(2, n), feedback: `Das wären zwei ${name}. «${w}» ist nur ein Teil: ${bruch(1, n)}.` }
      einfach(
        `wort-${n}-${k}`,
        schwer(n),
        `Wie schreibt man «${w}» als Bruch?`,
        antworten(
          { text: bruch(k, n), feedback: `${k} oben, ${n} unten (${name}).` },
          [
            { text: bruch(n, k), feedback: `Die Zahl vor dem Wort kommt oben hin: ${k} oben, ${n} unten.` },
            { text: bruch(k, nahe), feedback: `${BRUCHNAME[nahe]} sind ${nahe} Teile. ${name} sind ${n} Teile.` },
            dritteA,
          ],
        ),
        [
          `Die Zahl vor dem Wort («${ZAHLWORT[k]}») kommt nach oben. Das Wort sagt dir die Zahl unten.`,
          `${name} heisst ${n} Teile. Oben steht also ${k}, unten ${n}.`,
        ],
        erkl(`«${w}»\nOben: ${k}\nUnten: ${n} (${name})`, n, k, 'Wort wird Bruch'),
      )

      // B) Bruch wird Wort
      const falschNenner = wort(k, nahe)
      const falschZaehler = wort(k + 1 <= 9 ? k + 1 : k - 1, n)
      const dritteB = k >= 2
        ? { text: gross(wort(n, k)), feedback: `Zuerst kommt der Zähler (${k}), das Wort kommt vom Nenner (${n}).` }
        : { text: gross(wort(k, n >= 5 ? n - 2 : n + 2)), feedback: `Das Wort kommt vom Nenner. Unten steht ${n}: ${name}.` }
      einfach(
        `lesen-${n}-${k}`,
        schwer(n),
        `Wie liest man ${bruch(k, n)}?`,
        antworten(
          { text: gross(w), feedback: `Oben ${k}, unten ${n} (${name}): «${w}».` },
          [
            { text: gross(falschNenner), feedback: `Unten steht ${n}, nicht ${nahe}. ${n} Teile heissen ${name}.` },
            { text: gross(falschZaehler), feedback: `Oben steht ${k}, nicht ${k + 1 <= 9 ? k + 1 : k - 1}.` },
            dritteB,
          ],
        ),
        [
          'Zuerst sagst du die obere Zahl. Die untere Zahl gibt das Wort (Drittel, Viertel …).',
          `Oben steht ${k}, also «${ZAHLWORT[k]}». Wie heissen ${n} Teile?`,
        ],
        erkl(`Oben: ${k}\nUnten: ${n} (${name})\nAlso «${w}»`, n, k, 'Bruch wird Wort'),
      )

      // C) «3 von 4» wird Bruch
      const sachen = ['Pizza', 'Schokolade', 'Kuchen', 'Wassermelone']
      const sache = sachen[(n + k) % sachen.length]
      const stuecke = (x: number) => (x === 1 ? '1 Stück' : `${x} Stücke`)
      const dritteC = k > 1
        ? { text: bruch(1, n), feedback: `Das wäre nur 1 Stück. Du hast ${k} gegessen.` }
        : { text: bruch(2, n), feedback: `Das wären 2 Stücke. Du hast nur 1 gegessen.` }
      einfach(
        `von-${n}-${k}`,
        schwer(n),
        `Eine ${sache} ist in ${n} gleich grosse Stücke geteilt. Du isst ${stuecke(k)}. Welcher Bruch ist das?`,
        antworten(
          { text: bruch(k, n), feedback: `${k} gegessen (oben), ${n} insgesamt (unten).` },
          [
            { text: bruch(n, k), feedback: `Oben: gegessen (${k}). Unten: insgesamt (${n}).` },
            { text: bruch(k, n + k), feedback: `Unten steht nicht ${k} + ${n}, sondern nur die Zahl aller Stücke: ${n}.` },
            dritteC,
          ],
        ),
        [
          'Oben: wie viele Stücke du isst. Unten: wie viele Stücke es insgesamt sind.',
          `Gegessen: ${k}. Insgesamt: ${n}.`,
        ],
        erkl(`«${k} von ${n}»\nOben: ${k} gegessen\nUnten: ${n} insgesamt`, n, k, 'Anteil als Bruch'),
      )
    }
  }

  // D) Hälfte, Drittel, Viertel
  const d = (id: string, frage: string, r: { text: string; feedback: string }, f: { text: string; feedback: string }[], hinweis: string) =>
    einfach(`d-${id}`, 1, frage, antworten(r, f), [hinweis], erkl(null))
  d('haelfte-bruch', 'Welcher Bruch ist die Hälfte?',
    { text: bruch(1, 2), feedback: 'Die Hälfte ist 1 von 2 gleich grossen Teilen.' },
    [
      { text: bruch(1, 3), feedback: '{1|3} ist ein Drittel: 3 Teile, nicht 2.' },
      { text: bruch(2, 1), feedback: 'Die Hälfte ist {1|2}.' },
      { text: bruch(1, 4), feedback: '{1|4} ist ein Viertel: 4 Teile, nicht 2.' },
    ], 'Hälfte: Das Ganze hat 2 gleich grosse Teile. Du nimmst 1 davon.')
  d('viertel-bruch', 'Welcher Bruch ist ein Viertel?',
    { text: bruch(1, 4), feedback: 'Ein Viertel ist 1 von 4 gleich grossen Teilen.' },
    [
      { text: bruch(4, 1), feedback: 'Ein Viertel ist {1|4}.' },
      { text: bruch(1, 2), feedback: '{1|2} ist die Hälfte: 2 Teile, nicht 4.' },
      { text: bruch(1, 3), feedback: '{1|3} ist ein Drittel: 3 Teile, nicht 4.' },
    ], 'Viertel kommt von «vier»: Das Ganze wird in 4 gleich grosse Teile geteilt.')
  d('drittel-bruch', 'Welcher Bruch ist ein Drittel?',
    { text: bruch(1, 3), feedback: 'Ein Drittel ist 1 von 3 gleich grossen Teilen.' },
    [
      { text: bruch(3, 1), feedback: 'Ein Drittel ist {1|3}.' },
      { text: bruch(1, 2), feedback: '{1|2} ist die Hälfte: 2 Teile, nicht 3.' },
      { text: bruch(1, 4), feedback: '{1|4} ist ein Viertel: 4 Teile, nicht 3.' },
    ], 'Drittel kommt von «drei»: Das Ganze wird in 3 gleich grosse Teile geteilt.')
  d('haelfte-wort', `Wie sagt man zu ${bruch(1, 2)}?`,
    { text: 'Die Hälfte', feedback: '{1|2} sagt man «die Hälfte».' },
    [
      { text: 'Ein Drittel', feedback: 'Ein Drittel ist {1|3}. Bei {1|2} sind es 2 Teile.' },
      { text: 'Ein Viertel', feedback: 'Ein Viertel ist {1|4}. Bei {1|2} sind es 2 Teile.' },
      { text: 'Zwei Ganze', feedback: 'Ganze sind mehr als 1. {1|2} ist weniger als ein Ganzes.' },
    ], 'Unten steht 2: Das Ganze ist in 2 gleich grosse Teile geteilt. Dafür gibt es ein besonderes Wort.')
  d('viertel-wort', `Wie sagt man zu ${bruch(1, 4)}?`,
    { text: 'Ein Viertel', feedback: '{1|4} sagt man «ein Viertel».' },
    [
      { text: 'Die Hälfte', feedback: 'Die Hälfte ist {1|2}. Bei {1|4} sind es 4 Teile.' },
      { text: 'Ein Drittel', feedback: 'Ein Drittel ist {1|3}. Bei {1|4} sind es 4 Teile.' },
      { text: 'Vier Ganze', feedback: 'Ganze sind mehr als 1. {1|4} ist weniger als ein Ganzes.' },
    ], 'Unten steht 4: Das Ganze ist in 4 gleich grosse Teile geteilt.')
  d('drittel-wort', `Wie sagt man zu ${bruch(1, 3)}?`,
    { text: 'Ein Drittel', feedback: '{1|3} sagt man «ein Drittel».' },
    [
      { text: 'Die Hälfte', feedback: 'Die Hälfte ist {1|2}. Bei {1|3} sind es 3 Teile.' },
      { text: 'Ein Viertel', feedback: 'Ein Viertel ist {1|4}. Bei {1|3} sind es 3 Teile.' },
      { text: 'Drei Ganze', feedback: 'Ganze sind mehr als 1. {1|3} ist weniger als ein Ganzes.' },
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
  let zaehlerStand = 0
  const erklaerung = (): Aufgabe['erklaerung'] => {
    const beispiele: [Form, number, number][] = [['kreis', 4, 3], ['streifen', 5, 2], ['rechteck', 6, 1], ['kreis', 3, 2], ['streifen', 8, 5]]
    const [f, bn, bk] = beispiele[zaehlerStand++ % beispiele.length]
    return bruchBildErklaerung(f, bn, bk)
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
        { text: 'Stimmt', feedback: wahr ? `${fakt}` : `Das stimmt nicht. ${fakt}` },
        { text: 'Stimmt nicht', feedback: wahr ? `Doch, das stimmt. ${fakt}` : `Das stimmt nicht. ${fakt}` },
      ],
      richtig: wahr ? 0 : 1,
      mischen: false,
      hinweise: ['Oben steht der Zähler, unten der Nenner.', hinweis2],
      erklaerung: erklaerung(),
    })

  // A) Begriffe
  const ZN = 'Der Zähler ist die obere Zahl, der Nenner die untere. Der Nenner nennt, in wie viele gleich grosse Teile das Ganze geteilt ist.'
  aussage('a1', 1, 'Der Nenner steht unter dem Bruchstrich.', true, 'Der Nenner ist die untere Zahl.', ZN)
  aussage('a2', 1, 'Im Nenner steht, in wie viele gleich grosse Teile das Ganze geteilt ist.', true, 'Der Nenner (unten): in wie viele Teile geteilt wird.', ZN)
  aussage('a3', 1, 'Der Zähler steht über dem Bruchstrich.', true, 'Der Zähler ist die obere Zahl.', ZN)
  aussage('a4', 1, 'Der Zähler sagt, wie viele Teile gemeint sind.', true, 'Der Zähler (oben): wie viele Teile gemeint sind.', ZN)
  aussage('a5', 1, 'Der Zähler steht unter dem Bruchstrich.', false, 'Der Zähler steht über dem Strich. Darunter steht der Nenner.', ZN)
  aussage('a6', 1, 'Der Nenner sagt, wie viele Teile gefärbt sind.', false, 'Das sagt der Zähler (oben).', ZN)
  aussage('a7', 1, 'Der Nenner steht über dem Bruchstrich.', false, 'Der Nenner steht unter dem Strich.', ZN)
  aussage('a8', 1, 'Der Zähler sagt, in wie viele Teile das Ganze geteilt ist.', false, 'Das sagt der Nenner (unten).', ZN)

  for (let n = 3; n <= 10; n++) {
    const k = zaehlerFuer(n)
    const b = bruch(k, n)
    // B) Zahlen im Bruch: drei Muster, die Wahrheit wechselt
    const w1 = n % 2 === 0
    if (n % 4 < 2) {
      aussage(`b1-${n}`, schwer(n), `Beim Bruch ${b} ist der Nenner ${w1 ? n : k}.`, w1, `Beim Bruch ${b} ist der Nenner ${n} (unten).`, `Der Nenner ist die untere Zahl: bei ${b} die ${n}.`)
    } else {
      aussage(`b1-${n}`, schwer(n), `Beim Bruch ${b} ist der Zähler ${w1 ? k : n}.`, w1, `Beim Bruch ${b} ist der Zähler ${k} (oben).`, `Der Zähler ist die obere Zahl: bei ${b} die ${k}.`)
    }
    const w2 = (n + 1) % 2 === 0
    aussage(`b2-${n}`, schwer(n), `Bei ${b} ist das Ganze in ${w2 ? n : k} gleich grosse Teile geteilt.`, w2, `Bei ${b} ist das Ganze in ${n} Teile geteilt: Der Nenner ist ${n}.`, `Das sagt der Nenner (unten): bei ${b} die ${n}.`)
    const w3 = (n + 2) % 2 === 0
    aussage(`b3-${n}`, schwer(n), `Bei ${b} ${sindTeile(w3 ? k : n)} gefärbt.`, w3, `Bei ${b} ${sindTeile(k)} gefärbt: Der Zähler ist ${k}.`, `Das sagt der Zähler (oben): bei ${b} die ${k}.`)

    // C) Wörter und Zeichen
    const w = wort(k, n)
    const wahrC = Math.floor(n / 2) % 2 === 0
    if (n % 2 === 0) {
      aussage(`c-${n}`, schwer(n), `«${gross(w)}» schreibt man ${wahrC ? b : bruch(n, k)}.`, wahrC, `«${gross(w)}» schreibt man ${b}: ${k} oben, ${n} unten (${BRUCHNAME[n]}).`, `Die Zahl vor dem Wort kommt oben hin (${k}). Das Wort sagt, wie viele Teile es gibt: ${BRUCHNAME[n]} = ${n}.`)
    } else {
      aussage(`c-${n}`, schwer(n), `${b} liest man «${wahrC ? w : wort(k, n + 1)}».`, wahrC, `${b} liest man «${w}»: oben ${k}, unten ${n} (${BRUCHNAME[n]}).`, `Oben steht ${k}, das ist «${ZAHLWORT[k]}». Unten steht ${n}, das Wort dazu ist ${BRUCHNAME[n]}.`)
    }
  }

  // D) Hälfte, Drittel, Viertel
  const HV = 'Die Hälfte ist {1|2}, ein Drittel ist {1|3}, ein Viertel ist {1|4}. Die untere Zahl sagt, in wie viele Teile geteilt wird.'
  aussage('d1', 1, 'Die Hälfte schreibt man {1|2}.', true, 'Die Hälfte ist {1|2}.', HV)
  aussage('d2', 1, 'Ein Viertel schreibt man {1|3}.', false, 'Ein Viertel ist {1|4}. {1|3} ist ein Drittel.', HV)
  aussage('d3', 1, '«3 von 4» ist dasselbe wie {3|4}.', true, '«3 von 4» ist {3|4}.', HV)
  aussage('d4', 1, '«3 von 4» ist dasselbe wie {4|3}.', false, '«3 von 4»: 3 oben, 4 unten: {3|4}.', HV)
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
    mitmachVergleich: vergleichMitmach('nenner', n, zahlen, gross),
    schritte: [
      {
        titel: 'So geht es',
        text: `Unten steht überall ${n}: gleich grosse Teile.\n${gross ? 'Mehr' : 'Weniger'} gefärbte Teile heisst ${gross ? 'grösser' : 'kleiner'}.`,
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
    'Die Nenner (unten) sind gleich. Das heisst: Alle Teile sind gleich gross.',
    `Vergleiche die Zähler (oben). Sie zählen die gefärbten Teile: Wer hat ${gross ? 'mehr' : 'weniger'}?`,
    `Bei gleichem Nenner gilt: ${gross ? 'Der Bruch mit dem grösseren Zähler ist grösser.' : 'Der Bruch mit dem kleineren Zähler ist kleiner.'}`,
  ]
  const wortGross = (gross: boolean) => (gross ? 'grösser' : 'kleiner')
  const feedbackRichtig = (_n: number, wahl: number, andere: number, gross: boolean) =>
    `Gleicher Nenner: Der Zähler ${wahl} ist ${gross ? 'grösser' : 'kleiner'} als ${andere}.`
  const feedbackFalsch = (n: number, _gewaehlt: number, richtigK: number, gross: boolean) =>
    `Vergleiche die Zähler: ${richtigK} ist ${gross ? 'grösser' : 'kleiner'} als ${_gewaehlt}. Darum ist ${bruch(richtigK, n)} ${wortGross(gross)}.`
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
          { text: bruch(richtigK, n), feedback: `Gleicher Nenner: Der Zähler ${richtigK} ist ${gross ? 'am grössten' : 'am kleinsten'}.` },
          ...rest.map((k) => ({
            text: bruch(k, n),
            feedback: `Vergleiche die Zähler: ${richtigK} ist ${gross ? 'am grössten' : 'am kleinsten'}.`,
          })),
        ],
        richtig: 0,
        mischen: true,
        hinweise: [
          'Die Nenner (unten) sind gleich. Das heisst: Alle Teile sind gleich gross.',
          `Vergleiche die Zähler (oben): ${zahlen.join(', ')}. Welche Zahl ist die ${gross ? 'grösste' : 'kleinste'}?`,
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
    mitmachVergleich: vergleichMitmach('zaehler', z, nenner, gross),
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
    `Beide Brüche haben den gleichen Zähler: ${z}. Beide haben ${gefaerbteTeile(z)}.`,
    'Vergleiche die Nenner (unten). Ein Ganzes in mehr Teile geteilt gibt kleinere Teile. Ist ein Achtel grösser oder kleiner als ein Viertel?',
    'Stell dir eine Pizza vor: In 8 Stücke geschnitten sind die Stücke kleiner als in 4 Stücke geschnitten.',
  ]
  const feedbackRichtig = (_z: number, wahl: number, _andere: number, gross: boolean) =>
    `Gleicher Zähler: Der Nenner ${wahl} ist ${gross ? 'kleiner' : 'grösser'} als ${_andere}. ${gross ? 'Weniger Teile, also grössere Teile' : 'Mehr Teile, also kleinere Teile'}.`
  const feedbackFalsch = (z: number, _gewaehlt: number, richtigN: number, gross: boolean) =>
    `Vergleiche die Nenner: ${gross ? 'Mehr Teile heisst kleinere Teile' : 'Weniger Teile heisst grössere Teile'}. Darum ist ${bruch(z, richtigN)} ${wortGross(gross)}.`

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
        { text: bruch(z, richtigN), feedback: `Gleicher Zähler: Der Nenner ${richtigN} ist ${gross ? 'am kleinsten' : 'am grössten'}. ${gross ? 'Weniger Teile, also grössere Teile' : 'Mehr Teile, also kleinere Teile'}.` },
        ...rest.map((n) => ({
          text: bruch(z, n),
          feedback: `Vergleiche die Nenner: Je grösser der Nenner, desto kleiner die Teile.`,
        })),
      ],
      richtig: 0,
      mischen: true,
      hinweise: [
        `Alle drei Brüche haben den gleichen Zähler: ${z}. Es kommt auf die Grösse der Teile an.`,
        `Vergleiche die Nenner (unten): ${nenner.join(', ')}. Je grösser der Nenner, desto kleiner die Teile.`,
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
        { text: `Es sind gleich viele Teile, aber ${BRUCHNAME[n1]} sind grösser als ${BRUCHNAME[n2]}. Darum ist ${bruch(z, n1)} grösser als ${bruch(z, n2)}.`, feedback: `${BRUCHNAME[n1]} sind grösser als ${BRUCHNAME[n2]}: ${bruch(z, n1)} ist grösser.` },
        { text: `${n2} ist grösser als ${n1}, also ist ${bruch(z, n2)} grösser.`, feedback: `Je mehr Teile, desto kleiner sind sie. ${bruch(z, n1)} ist grösser.` },
        { text: `Beide haben oben ${z}, also sind sie gleich gross.`, feedback: `Die Teile sind verschieden gross: ${BRUCHNAME[n1]} sind grösser als ${BRUCHNAME[n2]}.` },
        { text: 'Das kann man nicht sagen.', feedback: `Doch: ${BRUCHNAME[n1]} sind grösser als ${BRUCHNAME[n2]}, darum ist ${bruch(z, n1)} grösser.` },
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
    merke: 'Zähler mal 2, dann mit dem Nenner vergleichen:\nKleiner: weniger als die Hälfte.\nGleich: genau die Hälfte.\nGrösser: mehr als die Hälfte.',
    kontrolle: null,
  })
  const hinweise = (n: number): string[] => [
    `Das Ganze hat ${n} Teile. Wie viele Teile sind die Hälfte?`,
    'Sind es weniger, gleich viele oder mehr gefärbte Teile als die Hälfte?',
    'Rechne den Zähler mal 2. Ist das Ergebnis kleiner als der Nenner, ist es weniger als die Hälfte.',
  ]
  const vergleichWort = ['weniger als die Hälfte', 'genau die Hälfte', 'mehr als die Hälfte']
  /** bild = true: Die Frage war «Wie viel ist gefärbt?», also heisst es «mehr/weniger als die Hälfte», sonst «grösser/kleiner» */
  const feedbackZu = (z: number, n: number, w: number, bild = false, mitSchluss = true): string => {
    const b = bruch(z, n)
    const teile = gefaerbteTeile(z)
    /* Zu einer falschen Antwort nur die Beobachtung, nicht der Schluss (der nennt die richtige Antwort) */
    if (bild) return `${haelfteSatz(n)} ${z === 1 ? '1 Teil ist' : `${z} Teile sind`} gefärbt${mitSchluss ? `: ${vergleichWort[w]}` : '. Vergleiche mit der Hälfte'}.`
    return `${haelfteSatz(n)} ${b} hat ${teile}${mitSchluss ? `: ${b} ist ${lageWort[w]}` : '. Vergleiche mit der Hälfte'}.`
  }
  const dreiAntworten = (z: number, n: number, bild = false) => {
    const richtig = lage(z, n)
    return (bild ? vergleichWort : lageWort).map((w, i) => ({
      text: gross1(w),
      feedback: feedbackZu(z, n, richtig, bild, i === richtig),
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
        feedback: j === 0 ? `${a} von ${b} Teilen sind die Hälfte.` : `${feedbackZu(a, b, lage(a, b))}`,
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
        feedback: j === 0 ? feedbackZu(z, n, ziel) : feedbackZu(z, n, lage(z, n)),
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
    strahlMitmach: strahlMitmach(n, modus === 'zaehlen' ? 2 : z),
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
    merke: 'Nenner: Abschnitte von 0 bis 1.\nZähler: Abschnitte von 0 bis zum Punkt.\nZähle Abschnitte, nicht Striche!',
    kontrolle: null,
  })

  /** Typische Fehler beim Ablesen, in dieser Reihenfolge ausgewählt (drei verschiedene, gültige) */
  const fehlerAblesen = (z: number, n: number) => {
    const kandidaten: { z: number; n: number; feedback: string }[] = [
      { z, n: n + 1, feedback: `Du hast die Striche gezählt. Zähle die Abschnitte: Es sind ${n}.` },
      { z: n - z, n, feedback: `Du hast von der 1 aus gezählt. Starte bei der 0.` },
      { z: z + 1, n, feedback: `Die 0 ist der Start und zählt nicht mit. Der Punkt liegt nach ${z === 1 ? '1 Abschnitt' : `${z} Abschnitten`}.` },
      { z: z - 1, n, feedback: `Ein Abschnitt zu wenig. Der Punkt liegt nach ${z === 1 ? '1 Abschnitt' : `${z} Abschnitten`}.` },
      { z, n: n - 1, feedback: `Der Zahlenstrahl hat ${abschnitte(n)}. Der Nenner ist ${n}.` },
      { z: z + 1, n: n + 1, feedback: `Du hast die Striche gezählt statt die Abschnitte.` },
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
        { text: bruch(z, n), feedback: `Nenner ${n} (alle Abschnitte), Zähler ${z} (bis zum Punkt): ${bruch(z, n)}.` },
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
            ? `Es sind ${abschnitte(n)}.`
            : w === n + 1
              ? `Du hast die Striche gezählt. Zähle die Abschnitte dazwischen.`
              : `Zähle noch einmal die Abschnitte zwischen 0 und 1.`,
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
      { z, n, feedback: `Gesucht ist der Weg vom Punkt bis zur 1, nicht von der 0 bis zum Punkt.` },
      { z: n - z + 1, n, feedback: `Ein Abschnitt zu viel. Zähle nur zwischen Punkt und 1: ${n - z === 1 ? '1 Abschnitt' : `${n - z} Abschnitte`}.` },
      { z: n - z - 1, n, feedback: `Ein Abschnitt zu wenig. Zähle zwischen Punkt und 1: ${n - z === 1 ? '1 Abschnitt' : `${n - z} Abschnitte`}.` },
      { z: n - z, n: n + 1, feedback: `Der Zahlenstrahl hat ${abschnitte(n)}, nicht ${n + 1}.` },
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
        { text: bruch(n - z, n), feedback: `${n - z === 1 ? 'Es fehlt noch 1 Abschnitt' : `Es fehlen noch ${n - z} Abschnitte`}: ${bruch(n - z, n)}.` },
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
    strahlMitmach: strahlMitmach(n, z),
    schritte: [{ titel: 'So geht es', text, bild: null, zahlenstrahl: { n, z, modus: 'ablesen' } }],
    merkeTitel: 'Merke dir',
    merkeBild: null,
    merkeZahlenstrahl: { n: merkeN, z: merkeZ, ruhig: true },
    merke,
    kontrolle: null,
  })
  const MERKE_SETZEN = 'Nenner: Abschnitte von 0 bis 1.\nZähler: So viele Abschnitte gehst du von der 0 aus.\nZähle Abschnitte, nicht Striche!'

  /** Rückmeldung für jeden Strich, den das Kind antippen kann (0 bis n) */
  const rueckFuerStriche = (z: number, n: number): string[] =>
    Array.from({ length: n + 1 }, (_, i) => {
      if (i === z) return ''
      if (i === 0) return `Das ist die 0, der Start. Gehe von dort ${abschnitte(z)} nach rechts.`
      if (i === n) return `Das ist die 1. Gesucht sind ${abschnitte(z)} von der 0 aus.`
      if (i === z + 1) return 'Die 0 ist der Start und zählt nicht mit.'
      if (i === n - z) return 'Starte bei der 0, nicht bei der 1.'
      if (i === z - 1) return 'Ein Abschnitt zu wenig.'
      return i < z ? `Zu früh. Du brauchst ${abschnitte(z)}.` : `Zu weit. Du brauchst ${abschnitte(z)}.`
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
      antworten: [{ text: bruch(z, n), feedback: `Der Punkt liegt ${nachAbschnitten(z)}: ${bruch(z, n)}.` }],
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
            ? `Punkt ${buchstaben[i]} liegt bei ${bruch(z, n)}.`
            : `Punkt ${buchstaben[i]} liegt bei ${bruch(t, n)}. Gesucht ist ${bruch(z, n)}: ${abschnitte(z)} von der 0 aus.`,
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
      antworten: woerter.map((w, i) => ({ text: w, feedback: i === richtig ? grund : `${haelfteSatz(n)}\nDer Punkt liegt ${nachAbschnitten(z)}.` })),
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
      antworten: [{ text: reihe(sortiert), feedback: `${grund}` }],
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
      ['Die Nenner sind gleich: Die Stücke sind gleich gross.', 'Vergleiche die Zähler. Der kleinste Zähler kommt zuerst.'],
      {
        mitmachVergleich: vergleichMitmach('nenner', n, zahlen, true),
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
    const grund = `Oben steht überall ${z}.\nJe grösser die Zahl unten, desto kleiner sind die Stücke.`
    hinzu(
      'zaehler',
      sortiert,
      2,
      grund,
      [`Alle Brüche haben den Zähler ${z}.`, 'Vergleiche die Nenner: Der grösste Nenner gibt den kleinsten Bruch.'],
      {
        mitmachVergleich: vergleichMitmach('zaehler', z, nenner, true),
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
    const grund = `${bruch(a.z, a.n)} ist weniger, ${bruch(b.z, b.n)} ist mehr als die Hälfte ${bruch(1, 2)}.`
    hinzu(
      'haelfte',
      sortiert,
      2,
      grund,
      [`Lege die Hälfte ${bruch(1, 2)} zuerst in die Mitte.`, 'Ist der doppelte Zähler kleiner als der Nenner, ist der Bruch kleiner als die Hälfte.'],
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
    const grund = `Weniger als die Hälfte: ${text(wenig)}.\nMehr als die Hälfte: ${text(viel)}.`
    hinzu(
      'gemischt',
      sortiert,
      3,
      grund,
      [`Welche Brüche sind weniger als die Hälfte ${bruch(1, 2)}, welche mehr?`, 'Weniger als die Hälfte kommt zuerst. Ordne dann jede Gruppe.'],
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
        antworten: [{ text: String(m), feedback: `${bruch(1, d)} von ${n}: ${n} : ${d} = ${m}. Das ${m === 1 ? 'ist' : 'sind'} ${mText}.` }],
        richtig: 0,
        mischen: false,
        zahl: {
          wert: m,
          gesamt: n,
          nenner: d,
          restZahl: rest,
          rueck: {
            gesamt: `Das sind alle ${n} ${w.pl}.`,
            nenner: `Das ist die Anzahl der Gruppen.`,
            rest: rest !== m && rest !== d ? `Das sind die übrigen ${w.pl}.` : '',
            sonst: `Teile ${n} ${w.pl} in ${d} gleiche Gruppen.`,
          },
        },
        hinweise: [
          `Der Nenner sagt, in wie viele gleich grosse Gruppen du teilst.`,
          `Teile die ${n} ${w.pl} in ${d} Gruppen. Wie viele sind in einer Gruppe?`,
          `Rechne: ${n} geteilt durch ${d}.`,
        ],
        erklaerung: {
          mengeMitmach: mengeMitmach(art, n, d),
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
          { text: bruch(kk, nn), feedback: `${n} · ${f} = ${nn} Teile, ${k} · ${f} = ${kk} gefärbt.` },
          { text: bruch(k, nn), feedback: `Der Zähler wird auch mal ${f} gerechnet: ${k} · ${f} = ${kk}.` },
          { text: bruch(kk, n), feedback: `Der Nenner wird auch mal ${f} gerechnet: ${n} · ${f} = ${nn}.` },
          { text: bruch(k + f, n + f), feedback: `Erweitern heisst mal rechnen, nicht dazuzählen.` },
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
            'Zähle alle Teile rechts. Das ist der neue Nenner.',
            'Zähle die gefärbten Teile rechts. Das ist der neue Zähler.',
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
          { text: bruch(kk, nn), feedback: `${k} · ${f} = ${kk} und ${n} · ${f} = ${nn}.` },
          { text: bruch(k, nn), feedback: `Auch der Zähler wird mal ${f} gerechnet: ${k} · ${f} = ${kk}.` },
          { text: bruch(kk, n), feedback: `Auch der Nenner wird mal ${f} gerechnet: ${n} · ${f} = ${nn}.` },
          { text: bruch(k + f, n + f), feedback: `Erweitern heisst mal rechnen, nicht dazuzählen.` },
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
                  { text: `${kk}`, feedback: `Von ${n} zu ${nn}: mal ${f}. Oben ${k} · ${f} = ${kk}.` },
                  { text: `${k + nn - n}`, feedback: `Erweitern heisst mal rechnen, nicht plus.` },
                  { text: `${nn}`, feedback: `${nn} steht schon unten. Oben rechnest du ${k} · ${f}.` },
                  { text: `${f}`, feedback: `Der Faktor ist ${f}. Gesucht ist die Zahl oben: ${k} · ${f}.` },
                ]
              : [
                  { text: `${nn}`, feedback: `Von ${k} zu ${kk}: mal ${f}. Unten ${n} · ${f} = ${nn}.` },
                  { text: `${n + kk - k}`, feedback: `Erweitern heisst mal rechnen, nicht plus.` },
                  { text: `${kk}`, feedback: `${kk} steht schon oben. Unten rechnest du ${n} · ${f}.` },
                  { text: `${f}`, feedback: `Der Faktor ist ${f}. Gesucht ist die Zahl unten: ${n} · ${f}.` },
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
          { text: bruch(k, n), feedback: `${nn} : ${f} = ${n} Teile, ${kk} : ${f} = ${k} gefärbt.` },
          { text: bruch(kk, n), feedback: `Der Zähler wird auch durch ${f} geteilt: ${kk} : ${f} = ${k}.` },
          { text: bruch(k, nn), feedback: `Der Nenner wird auch durch ${f} geteilt: ${nn} : ${f} = ${n}.` },
          { text: bruch(kk - f, nn - f), feedback: `Kürzen heisst teilen, nicht wegnehmen.` },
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
          hinweise: ['Zähle alle Teile rechts. Das ist der neue Nenner.', 'Zähle die gefärbten Teile rechts. Das ist der neue Zähler.', `Teile oben und unten durch ${f}.`],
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
          { text: bruch(k, n), feedback: `${kk} : ${f} = ${k} und ${nn} : ${f} = ${n}.` },
          { text: bruch(kk, n), feedback: `Auch der Zähler wird durch ${f} geteilt: ${kk} : ${f} = ${k}.` },
          { text: bruch(k, nn), feedback: `Auch der Nenner wird durch ${f} geteilt: ${nn} : ${f} = ${n}.` },
          { text: bruch(kk - f, nn - f), feedback: `Kürzen heisst teilen, nicht wegnehmen.` },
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
                { text: ja, feedback: `Von ${n} zu ${nn}: mal ${f}. Oben ${k} · ${f} = ${kk}. Das passt.` },
                { text: nein, feedback: `Von ${n} zu ${nn}: mal ${f}. Oben ${k} · ${f} = ${kk}. Das passt.` },
              ]
            : plus
              ? [
                  { text: nein, feedback: `Bei beiden wurde ${f} dazugezählt. Das ist nicht erweitern.` },
                  { text: ja, feedback: `Bei beiden wurde ${f} dazugezählt. Das ist nicht erweitern.` },
                ]
              : [
                  { text: nein, feedback: `Oben müsste ${kk} stehen, nicht ${z}.` },
                  { text: ja, feedback: `Oben müsste ${kk} stehen, nicht ${z}.` },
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
          feedback: `${bruch(kk / d, nn / d)} geht noch weiter: Teile noch durch ${g / d}.`,
        }))
        const mehr = [
          { text: bruch(kk, b), feedback: `Auch der Zähler wird gekürzt.` },
          { text: bruch(a, nn), feedback: `Auch der Nenner wird gekürzt.` },
          { text: bruch(kk - g, nn - g), feedback: `Kürzen heisst teilen, nicht wegnehmen.` },
        ]
        for (const m of mehr) if (falsch.length < 3) falsch.push(m)
        const antworten = [
          { text: bruch(a, b), feedback: `Durch ${g} geteilt: ${a} und ${b}. Weiter geht es nicht.` },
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
 * Drei Arten pro Aufgabe: ganzer Bruch, nur den Nenner schreiben (neuer Zähler steht schon da) oder nur den Zähler schreiben (neuer Nenner steht schon da).
 * Gleiche Zahlen und gleiche Erklärung wie «So weit wie möglich kürzen». Nur der ganz gekürzte Bruch ist richtig.
 */
export function kuerzenEingabeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (const auswahl of kuerzenMaximalAufgaben(themaId, stufe)) {
    const [nn, kk] = auswahl.id.split('-').slice(2).map(Number)
    const loesung = auswahl.antworten[auswahl.richtig]
    const [a, b] = Array.from(loesung.text.matchAll(/\d+/g)).map((m) => Number(m[0]))
    const g = kk / a
    const teilen = 'Suche eine Zahl, durch die du oben und unten teilen kannst.'
    const arten = [
      { art: 'ganz', frage: `Kürze ${bruch(kk, nn)} so weit wie möglich. Schreibe den Bruch.`, hinweise: [teilen, 'Teile oben und unten durch diese Zahl. Geht es danach noch weiter?'] },
      {
        art: 'zaehler',
        frage: `Kürze ${bruch(kk, nn)} so weit wie möglich. Der neue Zähler ist ${a}. Welcher Nenner fehlt?`,
        hinweise: [teilen, `Mit welcher Zahl wurde oben geteilt? Von ${kk} zu ${a}.`, `Oben: ${kk} : ${g} = ${a}. Teile unten dasselbe: ${nn} : ${g}.`],
      },
      {
        art: 'nenner',
        frage: `Kürze ${bruch(kk, nn)} so weit wie möglich. Der neue Nenner ist ${b}. Welcher Zähler fehlt?`,
        hinweise: [teilen, `Mit welcher Zahl wurde unten geteilt? Von ${nn} zu ${b}.`, `Unten: ${nn} : ${g} = ${b}. Teile oben dasselbe: ${kk} : ${g}.`],
      },
    ] as const
    for (const v of arten) {
      ergebnis.push({
        ...auswahl,
        id: `kuerzen-eingabe-${v.art}-${nn}-${kk}`,
        vorlage: 'kuerzen-eingabe',
        frage: v.frage,
        antworten: [{ text: loesung.text, feedback: loesung.feedback }],
        richtig: 0,
        mischen: false,
        hinweise: [...v.hinweise],
        eingabe: {
          zaehler: a,
          nenner: b,
          ...(v.art === 'zaehler' ? { vorgabe: 'zaehler' as const } : v.art === 'nenner' ? { vorgabe: 'nenner' as const } : {}),
          rueck: {
            vertauscht: 'Fast! Der Zähler steht oben, der Nenner unten.',
            zaehler: v.art === 'nenner' ? 'Mit welcher Zahl wurde unten geteilt? Teile oben dasselbe.' : 'Der Nenner stimmt. Kürze auch oben.',
            nenner: v.art === 'zaehler' ? 'Mit welcher Zahl wurde oben geteilt? Teile unten dasselbe.' : 'Der Zähler stimmt. Kürze auch unten.',
            beide: 'Teile oben und unten durch dieselbe Zahl.',
            gleichwertig: 'Gleichwertig, aber es geht noch weiter. Kürze noch einmal.',
          },
        },
      })
    }
  }
  return ergebnis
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
            zaehler: a.art === 'nenner' ? `Mit welcher Zahl wurde unten gerechnet? Rechne oben dasselbe.` : `Der Nenner stimmt. Rechne auch oben: ${k} · ${f}.`,
            nenner: a.art === 'zaehler' ? `Mit welcher Zahl wurde oben gerechnet? Rechne unten dasselbe.` : `Der Zähler stimmt. Rechne auch unten: ${n} · ${f}.`,
            beide: `Rechne oben und unten mal ${f}.`,
            gleichwertig: `Das ist auch gleichwertig. Erweitere mit ${f}: oben und unten mal ${f}.`,
          },
        },
      })
    }
  }
  return ergebnis
}

/**
 * Vorlage «Gleichen Nenner finden» (Brüche, Stufe 4, Lernziel l4-gleichnennerig).
 * Zwei Brüche mit verschiedenen Nennern a und b: Welcher Nenner passt für beide? Richtig ist der kleinste gemeinsame Nenner.
 * Nenner 2 bis 12, der gemeinsame Nenner ist höchstens 36. Zwei Zähler-Varianten pro Paar.
 */
export function gleichenNennerAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let a = 2; a <= 12; a++) {
    for (let b = a + 1; b <= 12; b++) {
      const kgv = (a * b) / teilerGgt(a, b)
      if (kgv > 36) continue
      const varianten: [number, number][] = [[1, 1]]
      if (a > 2) varianten.push([a - 1, 1])
      if (b > 2) varianten.push([1, b - 1])
      for (const [za, zb] of varianten) {
        const kandidaten: { x: number; feedback: string }[] = [
          { x: a + b, feedback: `${a + b} steht nicht in der ${a}er-Reihe und der ${b}er-Reihe.` },
          { x: a * b, feedback: `Es gibt einen kleineren gemeinsamen Nenner.` },
          { x: kgv * 2, feedback: `Es gibt einen kleineren gemeinsamen Nenner.` },
          { x: b, feedback: `${b} steht nicht in der ${a}er-Reihe.` },
          { x: a, feedback: `${a} steht nicht in der ${b}er-Reihe.` },
        ]
        const gesehen = new Set<number>([kgv])
        const falsch: { text: string; feedback: string }[] = []
        for (const k of kandidaten) {
          if (gesehen.has(k.x) || falsch.length >= 3) continue
          gesehen.add(k.x)
          falsch.push({ text: String(k.x), feedback: k.feedback })
        }
        if (falsch.length < 3) continue
        const gn = (phase: ErklaerungsGleichnenner['phase'], ruhig = false): ErklaerungsGleichnenner => ({ phase, a: { z: za, n: a }, b: { z: zb, n: b }, kgv, ...(ruhig ? { ruhig: true } : {}) })
        ergebnis.push({
          id: `gleicher-nenner-${a}-${b}-${za}-${zb}`,
          vorlage: 'gleichen-nenner',
          schwierigkeit: kgv === b ? 1 : kgv <= 20 ? 2 : 3,
          themaId,
          stufe,
          frage: `Du willst ${bruch(za, a)} und ${bruch(zb, b)} vergleichen. Dafür brauchst du gleichnennerige Brüche.\nWelcher Nenner passt für beide?`,
          bild: null,
          antworten: [{ text: String(kgv), feedback: `${kgv} steht in der ${a}er-Reihe und in der ${b}er-Reihe.` }, ...falsch],
          richtig: 0,
          mischen: true,
          hinweise: [
            `Schreibe die ${a}er-Reihe und die ${b}er-Reihe auf.`,
            'Welche Zahl steht in beiden Reihen?',
            'Nimm die kleinste Zahl, die in beiden Reihen steht.',
          ],
          erklaerung: {
            schritte: [
              { titel: `Die ${a}er-Reihe`, text: `Zähle in ${a}er-Schritten.`, bild: null, gleichnenner: gn('reihe-a') },
              { titel: `Die ${b}er-Reihe`, text: `Jetzt in ${b}er-Schritten.`, bild: null, gleichnenner: gn('reihe-b') },
              { titel: 'Die gleiche Zahl', text: `${kgv} steht in beiden Reihen.\nDas ist der gemeinsame Nenner.`, bild: null, gleichnenner: gn('gemeinsam') },
            ],
            merkeBild: null,
            merkeGleichnenner: gn('gemeinsam', true),
            merke: 'Der gemeinsame Nenner steht in beiden Reihen. Nimm den kleinsten.',
            kontrolle: `${kgv} : ${a} = ${kgv / a} und ${kgv} : ${b} = ${kgv / b}. Es geht ohne Rest.`,
          },
        })
      }
    }
  }
  return ergebnis
}

/**
 * Vorlage «Selbst gleichnennerig machen (Eingabe)» (Brüche, Stufe 4, Lernziel l4-gleichnennerig).
 * Zwei Brüche sind gegeben, das Kind schreibt beide mit dem kleinsten gemeinsamen Nenner (4 leere Felder).
 * Nenner 2 bis 12, gemeinsamer Nenner höchstens 36. Beide Brüche müssen wirklich erweitert werden (Faktor mindestens 2).
 */
export function gleichnennerigEingabeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let n1 = 2; n1 <= 12; n1++) {
    for (let m1 = n1 + 1; m1 <= 12; m1++) {
      const kgv = (n1 * m1) / teilerGgt(n1, m1)
      if (kgv > 36 || kgv === m1) continue
      const varianten: [number, number][] = [[1, 1]]
      if (n1 > 2) varianten.push([n1 - 1, 1])
      if (m1 > 2) varianten.push([1, m1 - 1])
      if (n1 > 2 && m1 > 2) varianten.push([n1 - 1, m1 - 1])
      for (const [z1, w1] of varianten) {
        const tausch = (n1 + m1) % 2 === 1
        const a = tausch ? { z: w1, n: m1 } : { z: z1, n: n1 }
        const b = tausch ? { z: z1, n: n1 } : { z: w1, n: m1 }
        const fa = kgv / a.n
        const fb = kgv / b.n
        const A = a.z * fa
        const B = b.z * fb
        const g = (phase: ErklaerungsGleichnenner['phase'], ruhig = false): ErklaerungsGleichnenner => ({ phase, a, b, kgv, ...(ruhig ? { ruhig: true } : {}) })
        ergebnis.push({
          id: `gleichnennerig-eingabe-${a.n}-${a.z}-${b.n}-${b.z}`,
          vorlage: 'gleichnennerig-eingabe',
          schwierigkeit: kgv <= 12 ? 1 : kgv <= 20 ? 2 : 3,
          themaId,
          stufe,
          frage: `Mache ${bruch(a.z, a.n)} und ${bruch(b.z, b.n)} gleichnennerig.\nNimm den kleinsten gemeinsamen Nenner. Schreibe beide Brüche.`,
          bild: null,
          antworten: [{ text: `${bruch(A, kgv)} und ${bruch(B, kgv)}`, feedback: `Beide Brüche haben den Nenner ${kgv}.` }],
          richtig: 0,
          mischen: false,
          hinweise: [
            `Schreibe die ${a.n}er-Reihe und die ${b.n}er-Reihe auf. Welche Zahl steht in beiden?`,
            `Der Nenner ist ${kgv}. Womit erweiterst du jeden Bruch?`,
            `${bruch(a.z, a.n)}: ${a.n} · ${fa} = ${kgv}, also ${a.z} · ${fa} = ${A}.\n${bruch(b.z, b.n)}: ${b.n} · ${fb} = ${kgv}, also ${b.z} · ${fb} = ${B}.`,
          ],
          eingabe2: {
            a,
            b,
            nenner: kgv,
            zaehlerA: A,
            zaehlerB: B,
            rueck: {
              vertauscht: 'Fast! Der Zähler steht oben, der Nenner unten.',
              verschieden: 'Beide Brüche brauchen den gleichen Nenner.',
              nichtGemeinsam: `Der Nenner muss in der ${a.n}er- und in der ${b.n}er-Reihe stehen.`,
              zuGross: 'Es gibt einen kleineren gemeinsamen Nenner.',
              zaehlerA: `Der Nenner stimmt. Erweitere beim ersten Bruch auch den Zähler mit ${fa}.`,
              zaehlerB: `Der Nenner stimmt. Erweitere beim zweiten Bruch auch den Zähler mit ${fb}.`,
              zaehlerBeide: `Der Nenner stimmt. Erweitere die Zähler: erster Bruch mit ${fa}, zweiter mit ${fb}.`,
            },
          },
          erklaerung: {
            schritte: [
              { titel: 'Gemeinsamer Nenner', text: `Beide Brüche brauchen den gleichen Nenner.\nDer kleinste ist ${kgv}.`, bild: null, gleichnenner: g('reihen') },
              { titel: 'Beide umschreiben', text: 'Rechne bei jedem Bruch oben und unten mal dieselbe Zahl.', bild: null, gleichnenner: g('erweitern') },
              { titel: 'Fertig', text: `Beide Brüche haben jetzt den Nenner ${kgv}.`, bild: null, gleichnenner: g('fertig') },
            ],
            merkeBild: null,
            merkeGleichnenner: g('fertig', true),
            merke: 'Was du beim Nenner rechnest, rechnest du auch beim Zähler.',
            kontrolle: null,
          },
        })
      }
    }
  }
  return ergebnis
}

/**
 * Vorlage «Grösser oder kleiner? Verschiedene Nenner» (Brüche, Stufe 4, Lernziel l4-vergleichen).
 * Zwei Brüche zwischen 0 und 1 mit verschiedenen Nennern (2 bis 12, gemeinsamer Nenner höchstens 36).
 * Antworten: die beiden Brüche und «Beide sind gleich gross». Jede 6. Aufgabe hat gleich grosse Brüche.
 * Gemeine Fälle: grösserer Zähler = kleinerer Bruch, oder grösserer Nenner = grösserer Bruch.
 */
export function bruchVergleichenVerschiedenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type Paar = { n1: number; z1: number; n2: number; z2: number; kgv: number }
  const gleich: Paar[] = []
  const gemein: Paar[] = []
  const rest: Paar[] = []
  for (let n1 = 2; n1 <= 12; n1++) {
    for (let n2 = n1 + 1; n2 <= 12; n2++) {
      const kgv = (n1 * n2) / teilerGgt(n1, n2)
      if (kgv > 36) continue
      for (let z1 = 1; z1 < n1; z1++) {
        for (let z2 = 1; z2 < n2; z2++) {
          const p = { n1, z1, n2, z2, kgv }
          const w1 = z1 * (kgv / n1)
          const w2 = z2 * (kgv / n2)
          if (w1 === w2) gleich.push(p)
          else if ((z1 > z2) !== (w1 > w2) || (n1 > n2) !== (w1 < w2)) gemein.push(p)
          else rest.push(p)
        }
      }
    }
  }
  const auswahl = <T,>(liste: T[], anzahl: number) => Array.from({ length: Math.min(anzahl, liste.length) }, (_, i) => liste[Math.floor(((i + 0.5) * liste.length) / Math.min(anzahl, liste.length))])
  const paare = [...auswahl(gleich, 28), ...auswahl(gemein, 72), ...auswahl(rest, 68)]
  const ergebnis: Aufgabe[] = []
  paare.forEach((p, i) => {
    const vertauschen = i % 2 === 1
    const gross = i % 3 !== 0
    const a = vertauschen ? { n: p.n2, z: p.z2 } : { n: p.n1, z: p.z1 }
    const b = vertauschen ? { n: p.n1, z: p.z1 } : { n: p.n2, z: p.z2 }
    const A = a.z * (p.kgv / a.n)
    const B = b.z * (p.kgv / b.n)
    const istGleich = A === B
    const wahrA = bruch(a.z, a.n)
    const wahrB = bruch(b.z, b.n)
    const rechnung = `${wahrA} = ${bruch(A, p.kgv)} und ${wahrB} = ${bruch(B, p.kgv)}`
    const wort = gross ? 'grösser' : 'kleiner'
    const aGewinnt = gross ? A > B : A < B
    const texte = { a: wahrA, b: wahrB, gl: 'Beide sind gleich gross' }
    const richtigKey = istGleich ? 'gl' : aGewinnt ? 'a' : 'b'
    const fb = (key: 'a' | 'b' | 'gl') => {
      if (key === richtigKey) return istGleich ? `Beide sind ${bruch(A, p.kgv)}.` : `${rechnung}. ${Math.max(A, B)} ist mehr als ${Math.min(A, B)}.`
      if (istGleich) return `${rechnung}. Vergleiche die Zähler: ${A} und ${B}.`
      if (key === 'gl') return `${rechnung}. Die Zähler sind verschieden.`
      const gewaehlt = key === 'a' ? a : b
      const andere = key === 'a' ? b : a
      return gewaehlt.z > andere.z ? 'Mache zuerst beide Brüche gleichnennerig.' : `${rechnung}. Vergleiche die Zähler: ${A} und ${B}.`
    }
    const reihenfolge = ['a', 'b', 'gl'] as const
    const richtigIndex = reihenfolge.indexOf(richtigKey)
    const gn = (phase: ErklaerungsGleichnenner['phase']): ErklaerungsGleichnenner => ({ phase, a, b, kgv: p.kgv, ...(phase === 'vergleich' ? { zeichen: A > B ? ('>' as const) : A < B ? ('<' as const) : ('=' as const) } : {}) })
    ergebnis.push({
      id: `vergleichen-verschieden-${a.n}-${a.z}-${b.n}-${b.z}-${gross ? 'g' : 'k'}`,
      vorlage: 'bruch-vergleichen-verschieden',
      schwierigkeit: istGleich ? 2 : (p.z1 > p.z2) !== (p.z1 * (p.kgv / p.n1) > p.z2 * (p.kgv / p.n2)) || p.kgv > 20 ? 3 : p.kgv <= 12 ? 1 : 2,
      themaId,
      stufe,
      frage: `Welcher Bruch ist ${wort}: ${wahrA} oder ${wahrB}?`,
      bild: null,
      antworten: reihenfolge.map((k) => ({ text: texte[k], feedback: fb(k) })),
      richtig: richtigIndex,
      mischen: false,
      hinweise: [
        'Mache beide Brüche gleichnennerig.',
        `Der gemeinsame Nenner ist ${p.kgv}. Schreibe beide Brüche damit.`,
        istGleich ? 'Sind jetzt die Zähler gleich?' : `Jetzt vergleichst du nur die Zähler: ${A} und ${B}.`,
      ],
      erklaerung: {
        schritte: [
          { titel: 'Gemeinsamer Nenner', text: `Beide Brüche brauchen den gleichen Nenner: ${p.kgv}.`, bild: null, gleichnenner: gn('reihen') },
          { titel: 'Umschreiben', text: 'Rechne bei jedem Bruch oben und unten mal dieselbe Zahl.', bild: null, gleichnenner: gn('erweitern') },
          {
            titel: 'Zähler vergleichen',
            text: istGleich ? `Beide Zähler sind ${A}.\nDie Brüche sind gleich gross.` : `${Math.max(A, B)} ist mehr als ${Math.min(A, B)}.\nDarum ist ${A > B ? wahrA : wahrB} grösser.`,
            bild: null,
            gleichnenner: gn('vergleich'),
          },
        ],
        merkeBild: null,
        merkeGleichnenner: { phase: 'vergleich', a: { z: 1, n: 2 }, b: { z: 2, n: 5 }, kgv: 10, zeichen: '>', ruhig: true },
        merke: 'Erst gleichnennerig machen. Dann die Zähler vergleichen.',
        kontrolle: null,
      },
    })
  })
  return ergebnis
}

/**
 * Vorlage «Brüche mit verschiedenen Nennern ordnen» (Brüche, Stufe 4, Lernziel l4-ordnen).
 * 3 oder 4 Brüche zwischen 0 und 1, alle mit verschiedenen Nennern (2 bis 12, gemeinsamer Nenner höchstens 24, damit die Zahlenreihen lesbar bleiben), vom kleinsten zum grössten.
 * Gemeine Fälle: Die Reihenfolge der Zähler ist nicht die Reihenfolge der Brüche.
 */
export function bruchOrdnenVerschiedenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type B = { z: number; n: number }
  const vorlage = 'bruch-ordnen-verschieden'
  let samen = 4711
  const zufall = () => {
    samen = (samen * 1103515245 + 12345) % 2147483648
    return samen / 2147483648
  }
  const kombis = <T,>(liste: T[], k: number): T[][] => (k === 0 ? [[]] : liste.flatMap((x, i) => kombis(liste.slice(i + 1), k - 1).map((r) => [x, ...r])))
  const ggt = (a: number, b: number): number => (b === 0 ? a : ggt(b, a % b))
  const kgvVon = (liste: number[]) => liste.reduce((a, b) => (a * b) / ggt(a, b), 1)
  const wert = (b: B, kgv: number) => b.z * (kgv / b.n)
  const waehle = <T,>(liste: T[], anzahl: number): T[] => {
    const k = Math.min(anzahl, liste.length)
    return Array.from({ length: k }, (_, i) => liste[Math.floor(((i + 0.5) * liste.length) / k)])
  }
  type Satz = { sortiert: B[]; kgv: number; gemein: boolean }
  const saetze = (anzahl: 3 | 4): Satz[] => {
    const aus: Satz[] = []
    for (const nenner of kombis(Array.from({ length: 11 }, (_, i) => i + 2), anzahl)) {
      const kgv = kgvVon(nenner)
      if (kgv > 24) continue
      for (let versuch = 0; versuch < 6; versuch++) {
        const liste: B[] = nenner.map((n) => ({ z: 1 + Math.floor(zufall() * (n - 1)), n }))
        const werte = liste.map((b) => wert(b, kgv))
        if (new Set(werte).size < anzahl) continue
        const sortiert = [...liste].sort((a, b) => wert(a, kgv) - wert(b, kgv))
        const nachZaehler = [...liste].sort((a, b) => a.z - b.z || a.n - b.n)
        const gemein = sortiert.some((b, i) => b !== nachZaehler[i])
        if (versuch < 5 && !gemein) continue
        aus.push({ sortiert, kgv, gemein })
        break
      }
    }
    return aus
  }
  const alle = [...waehle(saetze(3), 80), ...waehle(saetze(4), 48)]
  const ergebnis: Aufgabe[] = []
  for (const { sortiert, kgv, gemein } of alle) {
    let karten = sortiert
    for (let v = 0; v < 20; v++) {
      karten = [...sortiert].sort(() => zufall() - 0.5)
      if (karten.some((k, i) => k !== sortiert[i])) break
    }
    const zaehlerNeu = sortiert.map((b) => wert(b, kgv))
    const neu = sortiert.map((b) => bruch(wert(b, kgv), kgv))
    const grund = `Mit dem Nenner ${kgv}: ${neu.join(' < ')}.`
    const gn = (phase: ErklaerungsGleichnenner['phase'], ruhig = false): ErklaerungsGleichnenner => ({ phase, a: sortiert[0], b: sortiert[1], liste: sortiert, kgv, ...(ruhig ? { ruhig: true } : {}) })
    ergebnis.push({
      id: `${vorlage}-${sortiert.map((b) => `${b.z}_${b.n}`).join('-')}`,
      vorlage,
      schwierigkeit: sortiert.length === 4 || gemein ? 3 : kgv <= 12 ? 1 : 2,
      themaId,
      stufe,
      frage: 'Ordne die Brüche vom kleinsten zum grössten.',
      bild: null,
      antworten: [{ text: sortiert.map((b) => bruch(b.z, b.n)).join(' < '), feedback: grund }],
      richtig: 0,
      mischen: false,
      ordnen: { karten, reihenfolge: sortiert.map((b) => karten.indexOf(b)), grund: 'Mache die Brüche gleichnennerig. Dann vergleichst du die Zähler.' },
      hinweise: [
        'Mache alle Brüche gleichnennerig.',
        `Der gemeinsame Nenner ist ${kgv}. Schreibe jeden Bruch damit.`,
        `${[...karten].map((b) => bruch(wert(b, kgv), kgv)).join(', ')}. Ordne die Zähler.`,
      ],
      erklaerung: {
        schritte: [
          { titel: 'Gemeinsamer Nenner', text: `Alle Brüche brauchen den gleichen Nenner: ${kgv}.`, bild: null, gleichnenner: gn('reihen') },
          { titel: 'Umschreiben', text: 'Rechne bei jedem Bruch oben und unten mal dieselbe Zahl.', bild: null, gleichnenner: gn('erweitern') },
          { titel: 'Ordnen', text: `Jetzt vergleichst du nur die Zähler.\n${zaehlerNeu.join(' < ')}`, bild: null, gleichnenner: gn('vergleich') },
        ],
        merkeBild: null,
        merkeGleichnenner: { phase: 'vergleich', a: { z: 1, n: 3 }, b: { z: 1, n: 2 }, liste: [{ z: 1, n: 3 }, { z: 1, n: 2 }, { z: 3, n: 4 }], kgv: 12, ruhig: true },
        merke: 'Erst gleichnennerig machen. Dann die Zähler ordnen.',
        kontrolle: null,
      },
    })
  }
  return ergebnis
}

/**
 * Vorlage «Zahlenstrahl: Bruch mit anderem Nenner setzen» (Brüche, Stufe 4, Lernziel l4-zahlenstrahl).
 * Der Zahlenstrahl hat m Abschnitte, der Bruch {z|n} hat einen kleineren Nenner (m = n · f, f = 2 bis 5, m höchstens 20).
 * Das Kind schreibt den Bruch im Kopf mit dem Nenner m und tippt den Strich z · f an. Zwei Versuche.
 */
export function zahlenstrahlAndererNennerAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const vorlage = 'zahlenstrahl-anderer-nenner'
  const abschnitte = (x: number) => (x === 1 ? '1 Abschnitt' : `${x} Abschnitte`)
  for (let n = 2; n <= 10; n++) {
    for (let f = 2; f <= 5; f++) {
      const m = n * f
      if (m < 6 || m > 20) continue
      for (let z = 1; z < n; z++) {
        if (teilerGgt(z, n) !== 1) continue
        const t = z * f
        const rueck = Array.from({ length: m + 1 }, (_, i) => {
          if (i === t) return ''
          if (i === 0) return 'Das ist die 0.'
          if (i === m) return 'Das ist die 1.'
          if (i === z) return `Der Nenner ist ${m}, nicht ${n}.`
          if (i === n) return `${n} ist der Nenner, nicht die Strichnummer.`
          return i < t ? `Zu früh. Erweitere ${bruch(z, n)} auf den Nenner ${m}.` : `Zu weit. Erweitere ${bruch(z, n)} auf den Nenner ${m}.`
        })
        ergebnis.push({
          id: `${vorlage}-${z}-${n}-${m}`,
          vorlage,
          schwierigkeit: m >= 15 || f >= 4 ? 3 : f === 2 && m <= 10 ? 1 : 2,
          themaId,
          stufe,
          frage: `Der Zahlenstrahl hat ${abschnitte(m)}.\nSetze ${bruch(z, n)} auf den Zahlenstrahl.`,
          bild: null,
          antworten: [{ text: bruch(z, n), feedback: `${bruch(z, n)} = ${bruch(t, m)}. Der Punkt liegt nach ${abschnitte(t)}.` }],
          richtig: 0,
          mischen: false,
          strahl: { n: m, z: t, rueck },
          hinweise: [
            `Schreibe ${bruch(z, n)} mit dem Nenner ${m}.`,
            `Erweitere mit ${f}: ${n} · ${f} = ${m} und ${z} · ${f} = ${t}.`,
            `Gehe ${abschnitte(t)} von der 0 aus.`,
          ],
          erklaerung: {
            schritte: [
              { titel: 'Umschreiben', text: `Der Zahlenstrahl hat ${abschnitte(m)}.\nSchreibe ${bruch(z, n)} mit dem Nenner ${m}.`, bild: null, erweitern: { art: 'keine', n, k: z, f, phase: 'zaehler' } },
              { titel: 'Abschnitte zählen', text: `Gehe ${abschnitte(t)} von der 0 aus.\nDort liegt ${bruch(z, n)}.`, bild: null, zahlenstrahl: { n: m, z: t, modus: 'ablesen' } },
            ],
            merkeBild: null,
            merkeZahlenstrahl: { n: 12, z: 8, ruhig: true },
            merke: 'Schreibe den Bruch mit dem Nenner des Zahlenstrahls. Dann zählst du die Abschnitte.',
            kontrolle: null,
          },
        })
      }
    }
  }
  return ergebnis
}

/** Streifen mit n Teilen: die ersten a blau, die nächsten b rosa, der Rest weiss (für das Addieren in Level 5) */
function streifenZweiFarbenSvg(n: number, a: number, b: number): string {
  const teile = Array.from({ length: n }, (_, i) => {
    const z = zelle('streifen', n, i)
    const farbe = i < a ? '#4fb3ff' : i < a + b ? '#ff7fb0' : '#ffffff'
    return `<rect x="${z.x.toFixed(2)}" y="${z.y.toFixed(2)}" width="${z.breite.toFixed(2)}" height="${z.hoehe.toFixed(2)}" fill="${farbe}" stroke="#26324a" stroke-width="3.5" stroke-linejoin="round"/>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400" shape-rendering="geometricPrecision">${teile.join('')}</svg>`
}

/**
 * Vorlage «Addieren mit Bild» (Brüche, Stufe 5, Lernziel l5-gleich, Multiple Choice).
 * {a|n} + {b|n}: Ein Streifen mit n Teilen, a blau, b rosa. Die Summe ist kleiner als 1 und lässt sich nicht kürzen.
 * Nenner 3 bis 12.
 */
export function addierenBildAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const alle: [number, number, number][] = []
  for (let n = 3; n <= 12; n++) {
    for (let a = 1; a < n; a++) {
      for (let b = a; a + b < n; b++) {
        const s = a + b
        if (teilerGgt(s, n) !== 1 || a * b === s) continue
        alle.push([n, a, b])
      }
    }
  }
  const anzahl = Math.min(80, alle.length)
  const auswahl = Array.from({ length: anzahl }, (_, i) => alle[Math.floor(((i + 0.5) * alle.length) / anzahl)])
  const ergebnis: Aufgabe[] = []
  auswahl.forEach(([n, a0, b0], i) => {
    const tausch = i % 2 === 1
    const a = tausch ? b0 : a0
    const b = tausch ? a0 : b0
    const s = a + b
    const name = BRUCHNAME[n] ?? 'Zwölftel'
    const falsch = [
      { text: bruch(s, 2 * n), feedback: `Der Nenner bleibt ${n}.` },
      ...(a * b < n && a * b !== s ? [{ text: bruch(a * b, n), feedback: `Addiere die Zähler: ${a} + ${b} = ${s}.` }] : []),
      { text: bruch(s, n * n), feedback: `Der Nenner bleibt ${n}, nur die Zähler werden addiert.` },
      { text: bruch(Math.max(a, b), n), feedback: `Addiere beide Zähler: ${a} + ${b} = ${s}.` },
    ].slice(0, 3)
    const er = (phase: 'zeigen' | 'zusammen' | 'ergebnis', ruhig = false): ErklaerungsAddieren => ({ n, a, b, phase, ...(ruhig ? { ruhig: true } : {}) })
    ergebnis.push({
      id: `addieren-bild-${n}-${a}-${b}`,
      vorlage: 'addieren-bild',
      schwierigkeit: n <= 6 ? 1 : n <= 9 ? 2 : 3,
      themaId,
      stufe,
      frage: `Wie viel ist ${bruch(a, n)} + ${bruch(b, n)}?`,
      bild: { svg: streifenZweiFarbenSvg(n, a, b), alt: `Ein Streifen, in ${n} gleich grosse Teile geteilt. ${a} Teile sind blau, ${b} Teile sind rosa.` },
      antworten: [{ text: bruch(s, n), feedback: `${a} ${name} + ${b} ${name} = ${s} ${name}.` }, ...falsch],
      richtig: 0,
      mischen: true,
      hinweise: [`Der Nenner sagt, wie gross die Teile sind: ${name}.`, `Addiere die Zähler: ${a} + ${b}.`, `Der Nenner bleibt ${n}.`],
      erklaerung: {
        schritte: [
          { titel: 'Zwei Brüche', text: `Blau: ${a === 1 ? '1 Teil' : `${a} Teile`}.\nRosa: ${b === 1 ? '1 Teil' : `${b} Teile`}.`, bild: null, addieren: er('zeigen') },
          { titel: 'Zusammenlegen', text: `Lege die Teile zusammen.\n${a} + ${b} = ${s} Teile.`, bild: null, addieren: er('zusammen') },
          { titel: 'Der Nenner', text: `Die Teile sind immer noch ${name}.\nDer Nenner bleibt ${n}.`, bild: null, addieren: er('ergebnis') },
        ],
        merkeBild: null,
        merkeAddieren: { n: 5, a: 1, b: 2, phase: 'ergebnis', ruhig: true },
        merke: 'Gleicher Nenner:\nZähler\u00a0plus\u00a0Zähler.\nDer Nenner bleibt.',
        kontrolle: null,
      },
    })
  })
  return ergebnis
}

/**
 * Vorlage «Selbst addieren (Eingabe)» (Brüche, Stufe 5, Lernziel l5-gleich).
 * {a|n} + {b|n}: Das Kind tippt Zähler und Nenner des Ergebnisses (beide Felder leer, kein Bild).
 * Die Summe ist kleiner als 1 und lässt sich nicht kürzen. Nenner 3 bis 12.
 */
export function addierenEingabeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const alle: [number, number, number][] = []
  for (let n = 3; n <= 12; n++) {
    for (let a = 1; a < n; a++) {
      for (let b = a; a + b < n; b++) {
        const s = a + b
        if (teilerGgt(s, n) !== 1 || a * b === s) continue
        alle.push([n, a, b])
      }
    }
  }
  const anzahl = Math.min(80, alle.length)
  const auswahl = Array.from({ length: anzahl }, (_, i) => alle[Math.floor(((i + 0.15) * alle.length) / anzahl)])
  const ergebnis: Aufgabe[] = []
  auswahl.forEach(([n, a0, b0], i) => {
    const tausch = i % 2 === 0
    const a = tausch ? b0 : a0
    const b = tausch ? a0 : b0
    const s = a + b
    const name = BRUCHNAME[n] ?? 'Zwölftel'
    const er = (phase: 'zeigen' | 'zusammen' | 'ergebnis', ruhig = false): ErklaerungsAddieren => ({ n, a, b, phase, ...(ruhig ? { ruhig: true } : {}) })
    ergebnis.push({
      id: `addieren-eingabe-${n}-${a}-${b}`,
      vorlage: 'addieren-eingabe',
      schwierigkeit: n <= 6 ? 1 : n <= 9 ? 2 : 3,
      themaId,
      stufe,
      frage: `Rechne ${bruch(a, n)} + ${bruch(b, n)}. Schreibe das Ergebnis als Bruch.`,
      bild: null,
      antworten: [{ text: bruch(s, n), feedback: `${a} ${name} + ${b} ${name} = ${s} ${name}.` }],
      richtig: 0,
      mischen: false,
      hinweise: ['Beide Brüche haben gleich grosse Teile. Was passiert mit dem Nenner?', `Der Nenner bleibt ${n}. Addiere nur die Zähler.`, `Rechne ${a} + ${b}.`],
      eingabe: {
        zaehler: s,
        nenner: n,
        rueck: {
          vertauscht: 'Fast! Der Zähler steht oben, der Nenner unten.',
          zaehler: `Der Nenner stimmt. Addiere die Zähler: ${a} + ${b}.`,
          nenner: `Der Nenner bleibt ${n}.`,
          beide: `Rechne nur oben: ${a} + ${b}. Unten bleibt die ${n}.`,
          gleichwertig: `Das ist gleich viel. Hier bleibt aber der Nenner ${n}.`,
        },
      },
      erklaerung: {
        schritte: [
          { titel: 'Zwei Brüche', text: `Blau: ${a === 1 ? '1 Teil' : `${a} Teile`}.\nRosa: ${b === 1 ? '1 Teil' : `${b} Teile`}.`, bild: null, addieren: er('zeigen') },
          { titel: 'Zusammenlegen', text: `Lege die Teile zusammen.\n${a} + ${b} = ${s} Teile.`, bild: null, addieren: er('zusammen') },
          { titel: 'Der Nenner', text: `Die Teile sind immer noch ${name}.\nDer Nenner bleibt ${n}.`, bild: null, addieren: er('ergebnis') },
        ],
        merkeBild: null,
        merkeAddieren: { n: 5, a: 1, b: 2, phase: 'ergebnis', ruhig: true },
        merke: 'Gleicher Nenner:\nZähler\u00a0plus\u00a0Zähler.\nDer Nenner bleibt.',
        kontrolle: null,
      },
    })
  })
  return ergebnis
}

/** Streifen mit n Teilen: die ersten r blau, dann b durchgestrichene (weggenommene) rosa Teile, der Rest weiss (Subtrahieren in Level 5) */
function streifenMinusSvg(n: number, r: number, b: number): string {
  const teile = Array.from({ length: n }, (_, i) => {
    const z = zelle('streifen', n, i)
    const weg = i >= r && i < r + b
    const farbe = i < r ? '#4fb3ff' : weg ? '#ff7fb0' : '#ffffff'
    const kreuz = weg
      ? `<path d="M${(z.x + 5).toFixed(2)} ${(z.y + 5).toFixed(2)} L${(z.x + z.breite - 5).toFixed(2)} ${(z.y + z.hoehe - 5).toFixed(2)} M${(z.x + z.breite - 5).toFixed(2)} ${(z.y + 5).toFixed(2)} L${(z.x + 5).toFixed(2)} ${(z.y + z.hoehe - 5).toFixed(2)}" stroke="#26324a" stroke-width="3.5" stroke-linecap="round" fill="none"/>`
      : ''
    return `<rect x="${z.x.toFixed(2)}" y="${z.y.toFixed(2)}" width="${z.breite.toFixed(2)}" height="${z.hoehe.toFixed(2)}" fill="${farbe}" stroke="#26324a" stroke-width="3.5" stroke-linejoin="round"/>${kreuz}`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400" shape-rendering="geometricPrecision">${teile.join('')}</svg>`
}

/**
 * Vorlage «Subtrahieren mit Bild» (Brüche, Stufe 5, Lernziel l5-gleich, Multiple Choice).
 * {a|n} − {b|n}: Ein Streifen mit n Teilen, a Teile sind da, b davon sind durchgestrichen. Das Ergebnis lässt sich nicht kürzen. Nenner 3 bis 12.
 */
export function subtrahierenBildAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const alle: [number, number, number][] = []
  for (let n = 3; n <= 12; n++) {
    for (let a = 2; a < n; a++) {
      for (let b = 1; b < a; b++) {
        if (teilerGgt(a - b, n) !== 1) continue
        alle.push([n, a, b])
      }
    }
  }
  const anzahl = Math.min(80, alle.length)
  const auswahl = Array.from({ length: anzahl }, (_, i) => alle[Math.floor(((i + 0.5) * alle.length) / anzahl)])
  const ergebnis: Aufgabe[] = []
  for (const [n, a, b] of auswahl) {
    const r = a - b
    const name = BRUCHNAME[n] ?? 'Zwölftel'
    const richtig = bruch(r, n)
    const kandidaten = [
      ...(a + b < n ? [{ text: bruch(a + b, n), feedback: `Subtrahiere die Zähler: ${a} − ${b} = ${r}.` }] : []),
      { text: bruch(r, 2 * n), feedback: `Der Nenner bleibt ${n}.` },
      { text: bruch(b, n), feedback: `Das ist der zweite Zähler. Rechne ${a} − ${b}.` },
      { text: bruch(a, n), feedback: `Subtrahiere die Zähler: ${a} − ${b}.` },
    ]
    const gesehen = new Set([richtig])
    const falsch = kandidaten.filter((k) => !gesehen.has(k.text) && gesehen.add(k.text)).slice(0, 3)
    if (falsch.length < 3) continue
    const er = (phase: 'zeigen' | 'zusammen' | 'ergebnis', ruhig = false): ErklaerungsAddieren => ({ n, a, b, phase, op: 'minus', ...(ruhig ? { ruhig: true } : {}) })
    ergebnis.push({
      id: `subtrahieren-bild-${n}-${a}-${b}`,
      vorlage: 'subtrahieren-bild',
      schwierigkeit: n <= 6 ? 1 : n <= 9 ? 2 : 3,
      themaId,
      stufe,
      frage: `Wie viel ist ${bruch(a, n)} − ${bruch(b, n)}?`,
      bild: { svg: streifenMinusSvg(n, r, b), alt: `Ein Streifen, in ${n} gleich grosse Teile geteilt. ${r} Teile sind blau, ${b} Teile sind rosa und durchgestrichen.` },
      antworten: [{ text: richtig, feedback: `${a} ${name} − ${b} ${name} = ${r} ${name}.` }, ...falsch],
      richtig: 0,
      mischen: true,
      hinweise: [`Der Nenner sagt, wie gross die Teile sind: ${name}.`, `Subtrahiere die Zähler: ${a} − ${b}.`, `Der Nenner bleibt ${n}.`],
      erklaerung: {
        schritte: [
          { titel: 'Der Anfang', text: `Der Streifen hat ${n} Teile.\n${a} davon sind blau.`, bild: null, addieren: er('zeigen') },
          { titel: 'Wegnehmen', text: `Nimm ${b === 1 ? '1 Teil' : `${b} Teile`} weg.\n${a} − ${b} = ${r} ${r === 1 ? 'Teil' : 'Teile'}.`, bild: null, addieren: er('zusammen') },
          { titel: 'Der Nenner', text: `Die Teile sind immer noch ${name}.\nDer Nenner bleibt ${n}.`, bild: null, addieren: er('ergebnis') },
        ],
        merkeBild: null,
        merkeAddieren: { n: 7, a: 5, b: 2, phase: 'ergebnis', op: 'minus', ruhig: true },
        merke: 'Gleicher Nenner:\nZähler\u00a0minus\u00a0Zähler.\nDer Nenner bleibt.',
        kontrolle: null,
      },
    })
  }
  return ergebnis
}

/**
 * Vorlage «Selbst subtrahieren (Eingabe)» (Brüche, Stufe 5, Lernziel l5-gleich).
 * {a|n} − {b|n}: Das Kind tippt Zähler und Nenner des Ergebnisses (beide Felder leer, kein Bild). Das Ergebnis lässt sich nicht kürzen. Nenner 3 bis 12.
 */
export function subtrahierenEingabeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const alle: [number, number, number][] = []
  for (let n = 3; n <= 12; n++) {
    for (let a = 2; a < n; a++) {
      for (let b = 1; b < a; b++) {
        if (teilerGgt(a - b, n) !== 1) continue
        alle.push([n, a, b])
      }
    }
  }
  const anzahl = Math.min(80, alle.length)
  const auswahl = Array.from({ length: anzahl }, (_, i) => alle[Math.floor(((i + 0.2) * alle.length) / anzahl)])
  const ergebnis: Aufgabe[] = []
  for (const [n, a, b] of auswahl) {
    const r = a - b
    const name = BRUCHNAME[n] ?? 'Zwölftel'
    const teile = (x: number) => (x === 1 ? '1 Teil' : `${x} Teile`)
    const er = (phase: 'zeigen' | 'zusammen' | 'ergebnis', ruhig = false): ErklaerungsAddieren => ({ n, a, b, phase, op: 'minus', ...(ruhig ? { ruhig: true } : {}) })
    ergebnis.push({
      id: `subtrahieren-eingabe-${n}-${a}-${b}`,
      vorlage: 'subtrahieren-eingabe',
      schwierigkeit: n <= 6 ? 1 : n <= 9 ? 2 : 3,
      themaId,
      stufe,
      frage: `Rechne ${bruch(a, n)} − ${bruch(b, n)}. Schreibe das Ergebnis als Bruch.`,
      bild: null,
      antworten: [{ text: bruch(r, n), feedback: `${a} ${name} − ${b} ${name} = ${r} ${name}.` }],
      richtig: 0,
      mischen: false,
      hinweise: ['Beide Brüche haben gleich grosse Teile. Was passiert mit dem Nenner?', `Der Nenner bleibt ${n}. Subtrahiere nur die Zähler.`, `Rechne ${a} − ${b}.`],
      eingabe: {
        zaehler: r,
        nenner: n,
        rueck: {
          vertauscht: 'Fast! Der Zähler steht oben, der Nenner unten.',
          zaehler: `Der Nenner stimmt. Subtrahiere die Zähler: ${a} − ${b}.`,
          nenner: `Der Nenner bleibt ${n}.`,
          beide: `Rechne nur oben: ${a} − ${b}. Unten bleibt die ${n}.`,
          gleichwertig: `Das ist gleich viel. Hier bleibt aber der Nenner ${n}.`,
        },
      },
      erklaerung: {
        schritte: [
          { titel: 'Der Anfang', text: `Der Streifen hat ${n} Teile.\n${a} davon sind blau.`, bild: null, addieren: er('zeigen') },
          { titel: 'Wegnehmen', text: `Nimm ${teile(b)} weg.\n${a} − ${b} = ${r} ${r === 1 ? 'Teil' : 'Teile'}.`, bild: null, addieren: er('zusammen') },
          { titel: 'Der Nenner', text: `Die Teile sind immer noch ${name}.\nDer Nenner bleibt ${n}.`, bild: null, addieren: er('ergebnis') },
        ],
        merkeBild: null,
        merkeAddieren: { n: 7, a: 5, b: 2, phase: 'ergebnis', op: 'minus', ruhig: true },
        merke: 'Gleicher Nenner:\nZähler\u00a0minus\u00a0Zähler.\nDer Nenner bleibt.',
        kontrolle: null,
      },
    })
  }
  return ergebnis
}

/**
 * Vorlage «Erst gleichnennerig, dann rechnen (Eingabe)» (Brüche, Stufe 5, Lernziel l5-verschieden).
 * {z1|n} ± {z2|m} mit verschiedenen Nennern: Das Kind tippt das Ergebnis mit dem kleinsten gemeinsamen Nenner (zwei leere Felder, kein Bild).
 * Nenner 2 bis 12, gemeinsamer Nenner höchstens 24, beide Brüche schon gekürzt, das Ergebnis liegt zwischen 0 und 1 und lässt sich nicht kürzen. Halb Plus, halb Minus.
 */
export function verschiedenRechnenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type Fall = { n: number; z1: number; m: number; z2: number; kgv: number; plus: boolean }
  const plusListe: Fall[] = []
  const minusListe: Fall[] = []
  for (let n = 2; n <= 12; n++) {
    for (let m = n + 1; m <= 12; m++) {
      const kgv = (n * m) / teilerGgt(n, m)
      if (kgv > 24) continue
      for (let z1 = 1; z1 < n; z1++) {
        if (teilerGgt(z1, n) !== 1) continue
        for (let z2 = 1; z2 < m; z2++) {
          if (teilerGgt(z2, m) !== 1) continue
          const A = z1 * (kgv / n)
          const B = z2 * (kgv / m)
          if (A + B < kgv && teilerGgt(A + B, kgv) === 1) plusListe.push({ n, z1, m, z2, kgv, plus: true })
          if (A !== B && teilerGgt(Math.abs(A - B), kgv) === 1) minusListe.push({ n, z1, m, z2, kgv, plus: false })
        }
      }
    }
  }
  const waehle = <T,>(liste: T[], anzahl: number, versatz: number): T[] => {
    const k = Math.min(anzahl, liste.length)
    return Array.from({ length: k }, (_, i) => liste[Math.floor(((i + versatz) * liste.length) / k)])
  }
  const faelle = [...waehle(plusListe, 60, 0.35), ...waehle(minusListe, 60, 0.65)]
  const ergebnis: Aufgabe[] = []
  faelle.forEach((f, i) => {
    /* Immer abwechselnd: der kleinere Nenner steht links oder rechts. Beim Minus steht der grössere Bruch links. */
    let a = { z: f.z1, n: f.n }
    let b = { z: f.z2, n: f.m }
    const wertA = a.z * (f.kgv / a.n)
    const wertB = b.z * (f.kgv / b.n)
    if (f.plus ? i % 2 === 1 : wertA < wertB) [a, b] = [b, a]
    const A = a.z * (f.kgv / a.n)
    const B = b.z * (f.kgv / b.n)
    const res = f.plus ? A + B : A - B
    const kgv = f.kgv
    const zeichen = f.plus ? '+' : '−'
    const gn = (phase: ErklaerungsGleichnenner['phase']): ErklaerungsGleichnenner => ({ phase, a, b, kgv })
    const streifen = kgv <= 12
    const ad = (phase: 'zusammen' | 'ergebnis'): ErklaerungsAddieren => (f.plus ? { n: kgv, a: A, b: B, phase } : { n: kgv, a: A, b: B, phase, op: 'minus' })
    ergebnis.push({
      id: `verschieden-rechnen-${f.plus ? 'p' : 'm'}-${a.n}-${a.z}-${b.n}-${b.z}`,
      vorlage: 'verschieden-rechnen',
      schwierigkeit: kgv <= 12 ? 2 : 3,
      themaId,
      stufe,
      frage: `Rechne ${bruch(a.z, a.n)} ${zeichen} ${bruch(b.z, b.n)}. Schreibe das Ergebnis als Bruch.`,
      bild: null,
      antworten: [{ text: bruch(res, kgv), feedback: `${bruch(A, kgv)} ${zeichen} ${bruch(B, kgv)} = ${bruch(res, kgv)}.` }],
      richtig: 0,
      mischen: false,
      hinweise: [
        `Mache beide Brüche gleichnennerig. Der Nenner ist ${kgv}.`,
        `${bruch(a.z, a.n)} = ${bruch(A, kgv)} und ${bruch(b.z, b.n)} = ${bruch(B, kgv)}.`,
        `Jetzt rechnest du oben: ${A} ${zeichen} ${B}.`,
      ],
      eingabe: {
        zaehler: res,
        nenner: kgv,
        rueck: {
          vertauscht: 'Fast! Der Zähler steht oben, der Nenner unten.',
          zaehler: `Der Nenner stimmt. Schreibe beide Brüche mit dem Nenner ${kgv}. Dann rechnest du nur oben.`,
          nenner: `Dieser Nenner passt nicht für beide Brüche. Er muss in der ${a.n}er- und in der ${b.n}er-Reihe stehen.`,
          beide: 'Mache zuerst beide Brüche gleichnennerig. Dann rechnest du nur die Zähler.',
          gleichwertig: `Das ist gleich viel. Hier brauchst du aber den kleinsten Nenner: ${kgv}.`,
        },
      },
      erklaerung: {
        schritte: [
          { titel: 'Gemeinsamer Nenner', text: `Der kleinste gemeinsame Nenner ist ${kgv}.\nEr steht in beiden Reihen.`, bild: null, gleichnenner: gn('reihen') },
          { titel: 'Umschreiben', text: `Der neue Nenner ist ${kgv}.\nOben und unten mal dieselbe Zahl.`, bild: null, gleichnenner: gn('erweitern') },
          {
            titel: 'Rechnen',
            text: `Jetzt rechnest du nur oben.\n${A} ${zeichen} ${B} = ${res}`,
            bild: null,
            ...(streifen ? { addieren: ad('zusammen') } : { gleichnenner: gn('fertig') }),
          },
          {
            titel: 'Ergebnis',
            text: `Das Ergebnis ist ${bruch(res, kgv)}.\nDer Nenner bleibt ${kgv}.`,
            bild: null,
            ...(streifen ? { addieren: ad('ergebnis') } : { gleichnenner: gn('fertig') }),
          },
        ],
        merkeBild: null,
        merke: 'Erst gleichnennerig machen.\nDann nur die Zähler rechnen.\nDer Nenner bleibt.',
        kontrolle: null,
      },
    })
  })
  return ergebnis
}

/**
 * Vorlage «Ergebnis kürzen oder über 1» (Brüche, Stufe 5, Lernziel l5-ergebnis).
 * Zwei Brüche zusammenzählen (gleicher oder verschiedener Nenner, gemeinsamer Nenner höchstens 24).
 * Hälfte A: Das Ergebnis ist kleiner als 1 und lässt sich kürzen («ganz gekürzt»).
 * Hälfte B: Das Ergebnis ist grösser als 1 («ganze Zahl und Bruch», der Rest ganz gekürzt). 4 Antworten zum Auswählen.
 */
export function ergebnisKuerzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type Fall = { n: number; z1: number; m: number; z2: number; kgv: number; s: number }
  const kurz: Fall[] = []
  const ueber: Fall[] = []
  for (let n = 2; n <= 12; n++) {
    for (let m = n; m <= 12; m++) {
      const kgv = (n * m) / teilerGgt(n, m)
      if (kgv > 24) continue
      for (let z1 = 1; z1 < n; z1++) {
        if (teilerGgt(z1, n) !== 1) continue
        for (let z2 = 1; z2 < m; z2++) {
          if (teilerGgt(z2, m) !== 1) continue
          if (n === m && z2 < z1) continue
          const s = z1 * (kgv / n) + z2 * (kgv / m)
          if (s < kgv && teilerGgt(s, kgv) > 1) kurz.push({ n, z1, m, z2, kgv, s })
          if (s > kgv && s % kgv !== 0) ueber.push({ n, z1, m, z2, kgv, s })
        }
      }
    }
  }
  const waehle = <T,>(liste: T[], anzahl: number, versatz: number): T[] => {
    const k = Math.min(anzahl, liste.length)
    return Array.from({ length: k }, (_, i) => liste[Math.floor(((i + versatz) * liste.length) / k)])
  }
  const faelle = [...waehle(kurz, 40, 0.4).map((f) => ({ f, ganz: false })), ...waehle(ueber, 40, 0.6).map((f) => ({ f, ganz: true }))]
  const ergebnis: Aufgabe[] = []
  faelle.forEach(({ f, ganz }, i) => {
    let a = { z: f.z1, n: f.n }
    let b = { z: f.z2, n: f.m }
    if (i % 2 === 1) [a, b] = [b, a]
    const { kgv, s } = f
    const A = a.z * (kgv / a.n)
    const B = b.z * (kgv / b.n)
    const rest = ganz ? s - kgv : s
    const g = teilerGgt(rest, kgv)
    const kz = rest / g
    const kn = kgv / g
    const streifen = kgv <= 12 && !ganz
    const gn = (phase: ErklaerungsGleichnenner['phase']): ErklaerungsGleichnenner => ({ phase, a, b, kgv })
    const ad = (phase: 'zusammen' | 'ergebnis'): ErklaerungsAddieren => ({ n: kgv, a: A, b: B, phase })
    const er = (phase: 'bruch' | 'nenner' | 'zaehler' | 'merke') => ({ art: 'keine' as const, n: kn, k: kz, f: g, kuerzen: true, phase })
    const gleichN = a.n === b.n
    const richtigText = ganz ? (g > 1 ? `1 und ${bruch(kz, kn)}` : `1 und ${bruch(rest, kgv)}`) : bruch(kz, kn)
    const antworten = ganz
      ? [
          { text: richtigText, feedback: `${bruch(s, kgv)} = 1 und ${bruch(rest, kgv)}${g > 1 ? `, gekürzt: 1 und ${bruch(kz, kn)}` : ''}.` },
          { text: bruch(s, kgv), feedback: `Das ist gleich viel. Du sollst es aber als ganze Zahl und Bruch schreiben.` },
          { text: bruch(kz, kn), feedback: 'Da fehlt das Ganze. Das Ergebnis ist grösser als 1.' },
          g > 1
            ? { text: `1 und ${bruch(rest, kgv)}`, feedback: `Der Rest lässt sich noch kürzen: oben und unten durch ${g}.` }
            : { text: `2 und ${bruch(rest, kgv)}`, feedback: 'So viel ist es nicht. Es ist nur ein Ganzes und ein Rest.' },
        ]
      : [
          { text: bruch(kz, kn), feedback: `${bruch(s, kgv)} gekürzt mit ${g} ist ${bruch(kz, kn)}.` },
          { text: bruch(s, kgv), feedback: `Das ist gleich viel, aber noch nicht gekürzt. Oben und unten durch ${g}.` },
          { text: bruch(a.z + b.z, a.n + b.n), feedback: 'Die Nenner zählt man nicht zusammen. Mache zuerst gleichnennerig.' },
          { text: bruch(kz, kgv), feedback: 'Beim Kürzen teilst du oben und unten.' },
        ]
    if (new Set(antworten.map((x) => x.text)).size < 4) return
    const schritte: Aufgabe['erklaerung']['schritte'] = [
      gleichN
        ? { titel: 'Rechnen', text: `Gleicher Nenner.\nOben rechnest du: ${A} + ${B} = ${s}.`, bild: null, ...(streifen ? { addieren: ad('zusammen') } : {}) }
        : { titel: 'Gleichnennerig', text: `Der neue Nenner ist ${kgv}.\nOben und unten mal dieselbe Zahl.`, bild: null, gleichnenner: gn('erweitern') },
      {
        titel: 'Zusammen',
        text: `${A} + ${B} = ${s}\nDer Nenner bleibt ${kgv}.`,
        bild: null,
        ...(streifen ? { addieren: ad('ergebnis') } : { gleichnenner: gn('fertig') }),
      },
    ]
    if (ganz) {
      schritte.push({ titel: 'Über 1', text: `${kgv} Teile sind ein Ganzes.\nEs bleiben ${s} − ${kgv} = ${rest} Teile übrig.\nAlso: 1 und ${bruch(rest, kgv)}.`, bild: null })
    }
    if (g > 1) {
      schritte.push(
        { titel: 'Kürzen', text: `Geht es noch kürzer?\nJa: Oben und unten durch ${g} teilen.`, bild: null, erweitern: er('bruch') },
        { titel: 'Der Nenner', text: `Unten: ${kgv} : ${g} = ${kn}`, bild: null, erweitern: er('nenner') },
        { titel: 'Der Zähler', text: `Oben: ${rest} : ${g} = ${kz}`, bild: null, erweitern: er('zaehler') },
      )
    }
    ergebnis.push({
      id: `ergebnis-kuerzen-${ganz ? 'g' : 'k'}-${a.n}-${a.z}-${b.n}-${b.z}`,
      vorlage: 'ergebnis-kuerzen',
      schwierigkeit: ganz || kgv > 12 ? 3 : 2,
      themaId,
      stufe,
      frage: ganz
        ? `Rechne ${bruch(a.z, a.n)} + ${bruch(b.z, b.n)}. Schreibe das Ergebnis als ganze Zahl und Bruch. Der Bruch soll ganz gekürzt sein.`
        : `Rechne ${bruch(a.z, a.n)} + ${bruch(b.z, b.n)}. Wie heisst das Ergebnis, ganz gekürzt?`,
      bild: null,
      antworten,
      richtig: 0,
      mischen: true,
      hinweise: ganz
        ? [
            `Rechne zuerst.${gleichN ? '' : ` Mache vorher beide Brüche gleichnennerig. Der Nenner ist ${kgv}.`}`,
            `Das Ergebnis ist ${bruch(s, kgv)}. Wie oft passen ${kgv} Teile hinein? Einmal.`,
            `Es bleiben ${rest} Teile übrig.${g > 1 ? ` Kürze sie noch durch ${g}.` : ''}`,
          ]
        : [
            `Rechne zuerst.${gleichN ? '' : ` Mache vorher beide Brüche gleichnennerig. Der Nenner ist ${kgv}.`}`,
            `Das Ergebnis ist ${bruch(s, kgv)}. Lässt es sich kürzen?`,
            `Teile oben und unten durch ${g}.`,
          ],
      erklaerung: {
        schritte,
        merkeBild: null,
        ...(g > 1 ? { merkeErweitern: er('merke') } : {}),
        merke: ganz ? 'Mehr als ein Ganzes?\nSchreibe: ganze Zahl und Rest.\nDen Rest kürzt du, wenn es geht.' : 'Nach dem Rechnen:\nKann ich kürzen?\nOben und unten durch dieselbe Zahl.',
        kontrolle: null,
      },
    })
  })
  return ergebnis
}

/** k Streifen untereinander, jeder in n Teile geteilt, je z Teile gefärbt (abwechselnd blau und rosa). */
function streifenMalSvg(n: number, z: number, k: number): string {
  const breite = 180 / n
  const luecke = 12
  /* Alle Streifen müssen mit Rand in das Bild (200 hoch) passen, auch bei 5 Streifen. */
  const hoeheReihe = Math.min(34, (176 - (k - 1) * luecke) / k)
  const gesamt = k * hoeheReihe + (k - 1) * luecke
  const y0 = (200 - gesamt) / 2
  const teile: string[] = []
  for (let g = 0; g < k; g++) {
    for (let i = 0; i < n; i++) {
      const farbe = i < z ? (g % 2 === 0 ? '#4fb3ff' : '#ff7fb0') : '#ffffff'
      teile.push(`<rect x="${(10 + i * breite).toFixed(2)}" y="${(y0 + g * (hoeheReihe + luecke)).toFixed(2)}" width="${breite.toFixed(2)}" height="${hoeheReihe.toFixed(2)}" fill="${farbe}" stroke="#26324a" stroke-width="3" stroke-linejoin="round"/>`)
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400" shape-rendering="geometricPrecision">${teile.join('')}</svg>`
}

/**
 * Vorlage «Bruch mal ganze Zahl (mit Bild)» (Brüche, Stufe 6, Lernziel l6-ganze, Multiple Choice).
 * «Wie viel ist k-mal {z|n}?» Bild: k Streifen mit je z gefärbten Teilen. Ergebnis {k·z|n} ist kleiner als 1 und nicht kürzbar.
 * Nenner 3 bis 12, k = 2 bis 5.
 */
export function malGanzeBildAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let n = 3; n <= 14; n++) {
    for (let k = 2; k <= 5; k++) {
      for (let z = 1; z * k < n; z++) {
        const s = z * k
        if (teilerGgt(z, n) !== 1) continue
        const name = BRUCHNAME[n] ?? 'Zwölftel'
        const kandidaten = [
          { text: bruch(s, n * k), feedback: `Der Nenner bleibt ${n}.` },
          { text: bruch(z, n * k), feedback: `Der Nenner bleibt ${n}. Multipliziere nur den Zähler: ${k} · ${z}.` },
          { text: bruch(z + k, n), feedback: `Multipliziere den Zähler: ${k} · ${z}.` },
          { text: bruch(k, n), feedback: `Multipliziere den Zähler: ${k} · ${z} = ${s}.` },
        ]
        const gesehen = new Set<string>([bruch(s, n)])
        const falsch = kandidaten.filter((x) => !gesehen.has(x.text) && gesehen.add(x.text))
        if (falsch.length < 3) continue
        const er = (phase: 'zeigen' | 'zusammen' | 'ergebnis', ruhig = false): ErklaerungsAddieren => ({ n, a: z, b: 0, mal: k, phase, ...(ruhig ? { ruhig: true } : {}) })
        const summeText = Array.from({ length: k }, () => bruch(z, n)).join(' + ')
        ergebnis.push({
          id: `mal-ganze-bild-${k}-${z}-${n}`,
          vorlage: 'mal-ganze-bild',
          schwierigkeit: n <= 6 ? 1 : n <= 9 ? 2 : 3,
          themaId,
          stufe,
          frage: `Wie viel ist ${k}-mal ${bruch(z, n)}?`,
          bild: { svg: streifenMalSvg(n, z, k), alt: `${k} Streifen, jeder in ${n} gleich grosse Teile geteilt. In jedem Streifen sind ${z} ${z === 1 ? 'Teil' : 'Teile'} gefärbt.` },
          antworten: [{ text: bruch(s, n), feedback: `${k}-mal ${z} ${name} sind ${s} ${name}.` }, ...falsch.slice(0, 3)],
          richtig: 0,
          mischen: true,
          hinweise: [
            `${k}-mal ${bruch(z, n)} heisst: ${summeText}.`,
            `Multipliziere den Zähler: ${k} · ${z}.`,
            `Der Nenner bleibt ${n}.`,
          ],
          erklaerung: {
            schritte: [
              { titel: `${k}-mal derselbe Bruch`, text: `Du hast ${k}-mal ${bruch(z, n)}.\nJeder Block ist ${bruch(z, n)}.`, bild: null, addieren: er('zeigen') },
              { titel: 'Zusammenlegen', text: 'Lege die Blöcke nacheinander in einen Streifen.', bild: null, addieren: er('zusammen') },
              { titel: 'Rechnen', text: `${k} · ${z} = ${s} Teile.\nDie Teile sind immer noch ${name}.`, bild: null, addieren: er('ergebnis') },
            ],
            merkeBild: null,
            merkeAddieren: { n: 5, a: 1, b: 0, mal: 3, phase: 'ergebnis', ruhig: true },
            merke: 'Bruch mal Zahl:\nZähler mal Zahl.\nDer Nenner bleibt.',
            kontrolle: null,
          },
        })
      }
    }
  }
  return ergebnis
}

/**
 * Vorlage «Bruch mal ganze Zahl, selbst rechnen» (Brüche, Stufe 6, Lernziel l6-ganze, Eingabe).
 * «Rechne k · {z|n}. Schreibe das Ergebnis als Bruch.» Zwei leere Felder. Nenner 3 bis 12, k = 2 bis 6.
 * Das Ergebnis lässt sich nicht kürzen. Zwei Drittel der Aufgaben haben ein Ergebnis unter 1 (mit Streifen in der Erklärung), ein Drittel darüber (ohne Streifen).
 */
export function malGanzeEingabeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type Fall = { n: number; k: number; z: number; ueber: boolean }
  const unter: Fall[] = []
  const ueber: Fall[] = []
  for (let n = 3; n <= 15; n++) {
    for (let k = 2; k <= 8; k++) {
      for (let z = 1; z < n; z++) {
        const s = z * k
        if (teilerGgt(z, n) !== 1 || teilerGgt(s, n) !== 1) continue
        if (s < n) unter.push({ n, k, z, ueber: false })
        else if (s > n) ueber.push({ n, k, z, ueber: true })
      }
    }
  }
  const waehle = <T,>(liste: T[], anzahl: number, versatz: number): T[] => {
    const m = Math.min(anzahl, liste.length)
    return Array.from({ length: m }, (_, i) => liste[Math.floor(((i + versatz) * liste.length) / m)])
  }
  const faelle = [...waehle(unter, 80, 0.3), ...waehle(ueber, 40, 0.6)].sort((x, y) => (x.n + x.k + x.z) % 7 - (y.n + y.k + y.z) % 7)
  const ergebnis: Aufgabe[] = []
  for (const { n, k, z, ueber: gross } of faelle) {
    const s = z * k
    const name = BRUCHNAME[n] ?? 'Zwölftel'
    const summeText = Array.from({ length: k }, () => bruch(z, n)).join(' + ')
    const er = (phase: 'zeigen' | 'zusammen' | 'ergebnis', ruhig = false): ErklaerungsAddieren => ({ n, a: z, b: 0, mal: k, phase, ...(ruhig ? { ruhig: true } : {}) })
    const schritte: Aufgabe['erklaerung']['schritte'] = gross
      ? [
          { titel: `${k}-mal derselbe Bruch`, text: `${k}-mal ${bruch(z, n)} heisst:\n${summeText}`, bild: null },
          { titel: 'Rechnen', text: `Oben: ${k} · ${z} = ${s}.\nDie Teile sind immer noch ${name}.`, bild: null },
          { titel: 'Der Nenner', text: `Der Nenner bleibt ${n}.\nErgebnis: ${bruch(s, n)}`, bild: null },
        ]
      : [
          { titel: `${k}-mal derselbe Bruch`, text: `Du hast ${k}-mal ${bruch(z, n)}.\nJeder Block ist ${bruch(z, n)}.`, bild: null, addieren: er('zeigen') },
          { titel: 'Zusammenlegen', text: 'Lege die Blöcke nacheinander in einen Streifen.', bild: null, addieren: er('zusammen') },
          { titel: 'Rechnen', text: `${k} · ${z} = ${s} Teile.\nDie Teile sind immer noch ${name}.`, bild: null, addieren: er('ergebnis') },
        ]
    ergebnis.push({
      id: `mal-ganze-eingabe-${k}-${z}-${n}`,
      vorlage: 'mal-ganze-eingabe',
      schwierigkeit: n <= 6 ? 1 : n <= 9 ? 2 : 3,
      themaId,
      stufe,
      frage: `Rechne ${k} · ${bruch(z, n)}. Schreibe das Ergebnis als Bruch.${gross ? ' Das Ergebnis darf grösser als 1 sein.' : ''}`,
      bild: null,
      antworten: [{ text: bruch(s, n), feedback: `${k}-mal ${z} ${name} sind ${s} ${name}.` }],
      richtig: 0,
      mischen: false,
      hinweise: [`${k}-mal ${bruch(z, n)} heisst: ${summeText}.`, `Multipliziere den Zähler: ${k} · ${z}.`, `Der Nenner bleibt ${n}.`],
      eingabe: {
        zaehler: s,
        nenner: n,
        rueck: {
          vertauscht: 'Fast! Der Zähler steht oben, der Nenner unten.',
          nenner: `Der Nenner bleibt ${n}.`,
          zaehler: `Der Nenner stimmt. Multipliziere den Zähler: ${k} · ${z}.`,
          beide: `Multipliziere den Zähler: ${k} · ${z}. Der Nenner bleibt ${n}.`,
          gleichwertig: `Das ist gleich viel. Der Nenner bleibt aber ${n}.`,
        },
      },
      erklaerung: {
        schritte,
        merkeBild: null,
        ...(gross ? {} : { merkeAddieren: { n: 5, a: 1, b: 0, mal: 3, phase: 'ergebnis' as const, ruhig: true } }),
        merke: 'Bruch mal Zahl:\nZähler mal Zahl.\nDer Nenner bleibt.',
        kontrolle: null,
      },
    })
  }
  return ergebnis
}

/**
 * Vorlage «Bruch geteilt durch ganze Zahl (mit Bild)» (Brüche, Stufe 6, Lernziel l6-ganze, Multiple Choice).
 * Art A: {1|n} geteilt durch k = {1|n·k} (jedes Teil wird in k kleinere Teile geschnitten), n·k höchstens 16.
 * Art B: {z|n} geteilt durch k = {z/k|n}, z ist ein Vielfaches von k (die gefärbten Teile werden auf k Gruppen verteilt).
 * Der Streifen zeigt den Bruch, k = 2 bis 4.
 */
export function teilenGanzeBildAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type Fall = { n: number; z: number; k: number }
  const faelle: Fall[] = []
  for (let k = 2; k <= 5; k++) {
    for (let n = 2; n * k <= 20 && n <= 10; n++) faelle.push({ n, z: 1, k })
  }
  for (let n = 3; n <= 14; n++) {
    for (let k = 2; k <= 5; k++) {
      for (let z = k; z < n; z += k) {
        if (teilerGgt(z, n) === 1) faelle.push({ n, z, k })
      }
    }
  }
  const ergebnis: Aufgabe[] = []
  for (const { n, z, k } of faelle) {
    const schnitt = z === 1
    const richtig = schnitt ? bruch(1, n * k) : bruch(z / k, n)
    const kandidaten = schnitt
      ? [
          { text: bruch(1, n + k), feedback: `Multipliziere den Nenner: ${n} · ${k} = ${n * k}.` },
          { text: bruch(k, n), feedback: `Geteilt wird der Bruch kleiner als ${bruch(1, n)}.` },
          { text: bruch(1, k), feedback: `Der Nenner ist ${n} · ${k}, nicht ${k}.` },
          { text: bruch(k, n * k), feedback: `Der Zähler bleibt 1. Multipliziere nur den Nenner: ${n} · ${k}.` },
        ]
      : [
          { text: bruch(z / k, n * k), feedback: `Der Nenner bleibt ${n}.` },
          { text: bruch(z - k, n), feedback: `Teile den Zähler: ${z} : ${k}.` },
          { text: bruch(z / k, n + k), feedback: `Der Nenner bleibt ${n}.` },
          { text: bruch(k, n), feedback: `Teile den Zähler: ${z} : ${k}.` },
        ]
    const gesehen = new Set<string>([richtig])
    const falsch = kandidaten.filter((x) => !x.text.includes('{0|') && !gesehen.has(x.text) && gesehen.add(x.text))
    if (falsch.length < 3) continue
    const er = (phase: 'zeigen' | 'zusammen' | 'bleibt' | 'ergebnis', ruhig = false): ErklaerungsAddieren => ({ n, a: z, b: 0, durch: k, phase, ...(ruhig ? { ruhig: true } : {}) })
    const schritte: Aufgabe['erklaerung']['schritte'] = schnitt
      ? [
          { titel: 'Der Bruch', text: `Gefärbt ist ${bruch(1, n)}.\nDas teilst du durch ${k}.`, bild: null, addieren: er('zeigen') },
          { titel: 'Teilen', text: `Jedes Teil wird in ${k} kleinere Teile geschnitten.\nJetzt sind es ${n} · ${k} = ${n * k} Teile.`, bild: null, addieren: er('zusammen') },
          { titel: 'Ein Teil bleibt', text: `Das gefärbte Stück wird in ${k} gleiche Teile geteilt.\nNur 1 Teil bleibt gefärbt.`, bild: null, addieren: er('bleibt') },
          { titel: 'Der neue Bruch', text: `${n * k} Teile im Ganzen, 1 Teil gefärbt.\nDas ist ${bruch(1, n * k)}.`, bild: null, addieren: er('ergebnis') },
        ]
      : [
          { titel: 'Der Bruch', text: `Gefärbt sind ${z} Teile.\nDas teilst du durch ${k}.`, bild: null, addieren: er('zeigen') },
          { titel: 'Gruppen', text: `Verteile die ${z} Teile auf ${k} gleiche Gruppen.\n${z} : ${k} = ${z / k} ${z / k === 1 ? 'Teil' : 'Teile'} pro Gruppe.`, bild: null, addieren: er('zusammen') },
          { titel: 'Eine Gruppe bleibt', text: `Eine Gruppe bleibt gefärbt: ${z / k} ${z / k === 1 ? 'Teil' : 'Teile'}.\nDer Nenner bleibt ${n}.`, bild: null, addieren: er('bleibt') },
        ]
    ergebnis.push({
      id: `teilen-ganze-bild-${k}-${z}-${n}`,
      vorlage: 'teilen-ganze-bild',
      schwierigkeit: schnitt ? (n * k <= 8 ? 1 : 2) : n <= 8 ? 2 : 3,
      themaId,
      stufe,
      frage: `Wie viel ist ${bruch(z, n)} geteilt durch ${k}?`,
      bild: { svg: streifenZweiFarbenSvg(n, z, 0), alt: `Ein Streifen, in ${n} gleich grosse Teile geteilt. ${z} ${z === 1 ? 'Teil ist' : 'Teile sind'} blau.` },
      antworten: [
        {
          text: richtig,
          feedback: schnitt
            ? `${n} · ${k} = ${n * k} Teile im Ganzen.`
            : `${z} : ${k} = ${z / k}. Der Nenner bleibt ${n}.`,
        },
        ...falsch.slice(0, 3),
      ],
      richtig: 0,
      mischen: true,
      hinweise: schnitt
        ? [`Jedes Teil wird in ${k} Stücke geschnitten.`, `Multipliziere den Nenner: ${n} · ${k}.`, 'Der Zähler bleibt 1.']
        : [`Verteile die ${z} gefärbten Teile auf ${k} Gruppen.`, `Teile den Zähler: ${z} : ${k}.`, `Der Nenner bleibt ${n}.`],
      erklaerung: {
        schritte,
        merkeBild: null,
        merkeAddieren: schnitt ? { n: 2, a: 1, b: 0, durch: 3, phase: 'ergebnis', ruhig: true } : { n: 5, a: 4, b: 0, durch: 2, phase: 'ergebnis', ruhig: true },
        merke: schnitt ? 'Bruch geteilt durch Zahl:\nDer Nenner wird mal Zahl.\nDie Teile werden kleiner.' : 'Zähler geteilt durch Zahl.\nDer Nenner bleibt.',
        kontrolle: null,
      },
    })
  }
  return ergebnis
}

/** Rechteck mit n1 Spalten und n2 Zeilen: z1 Spalten blau, z2 Zeilen rosa, wo beide zusammenkommen violett. */
function flaecheSvg(n1: number, z1: number, n2: number, z2: number): string {
  const k = Math.min(180 / n1, 180 / n2)
  const x0 = (200 - n1 * k) / 2
  const y0 = (200 - n2 * k) / 2
  const teile: string[] = []
  for (let r = 0; r < n2; r++) {
    for (let c = 0; c < n1; c++) {
      const a = c < z1
      const b = r < z2
      const farbe = a && b ? '#b58cff' : a ? '#4fb3ff' : b ? '#ff7fb0' : '#ffffff'
      teile.push(`<rect x="${(x0 + c * k).toFixed(2)}" y="${(y0 + r * k).toFixed(2)}" width="${k.toFixed(2)}" height="${k.toFixed(2)}" fill="${farbe}" stroke="#26324a" stroke-width="3" stroke-linejoin="round"/>`)
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400" shape-rendering="geometricPrecision">${teile.join('')}</svg>`
}

/**
 * Vorlage «Bruch mal Bruch (mit Bild)» (Brüche, Stufe 6, Lernziel l6-brueche, Multiple Choice).
 * «Wie viel ist {z1|n1} mal {z2|n2}?» Bild: Rechteck mit n1 Spalten und n2 Zeilen, z1 Spalten blau, z2 Zeilen rosa, das Gemeinsame violett.
 * Nenner 2 bis 6, höchstens 36 Kästchen, beide Brüche und das Ergebnis sind gekürzt. Etwa 60 Aufgaben.
 */
export function malBruchBildAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type Fall = { n1: number; z1: number; n2: number; z2: number }
  const alle: Fall[] = []
  for (let n1 = 2; n1 <= 7; n1++) {
    for (let n2 = 2; n2 <= 7; n2++) {
      for (let z1 = 1; z1 < n1; z1++) {
        for (let z2 = 1; z2 < n2; z2++) {
          if (teilerGgt(z1, n1) !== 1 || teilerGgt(z2, n2) !== 1) continue
          alle.push({ n1, z1, n2, z2 })
        }
      }
    }
  }
  const anzahl = Math.min(120, alle.length)
  const auswahl = Array.from({ length: anzahl }, (_, i) => alle[Math.floor(((i + 0.5) * alle.length) / anzahl)])
  const kaestchen = (x: number) => (x === 1 ? '1 Kästchen' : `${x} Kästchen`)
  const ergebnis: Aufgabe[] = []
  for (const { n1, z1, n2, z2 } of auswahl) {
    const s = z1 * z2
    const g = n1 * n2
    const richtig = bruch(s, g)
    const kandidaten = [
      { z: z1 + z2, n: n1 + n2, feedback: `Multipliziere die Zähler: ${z1} · ${z2}. Multipliziere die Nenner: ${n1} · ${n2}.` },
      { z: z1 + z2, n: g, feedback: `Multipliziere die Zähler: ${z1} · ${z2}.` },
      { z: s, n: n1 + n2, feedback: `Multipliziere die Nenner: ${n1} · ${n2}.` },
      { z: z1, n: g, feedback: `Multipliziere die Zähler: ${z1} · ${z2}.` },
    ].map((x) => ({ ...x, text: bruch(x.z, x.n) }))
    const gesehen = new Set<string>([richtig])
    /* Keine falsche Antwort darf gleich viel wie die richtige sein (zum Beispiel {2|6} und {1|3}). */
    const falsch = kandidaten.filter((x) => x.z * g !== s * x.n && !gesehen.has(x.text) && gesehen.add(x.text))
    if (falsch.length < 3) continue
    const er = (phase: 'zeigen' | 'zusammen' | 'bleibt' | 'ergebnis', ruhig = false): ErklaerungsAddieren => ({ n: n1, a: z1, b: 0, flaeche: { n: n2, z: z2 }, phase, ...(ruhig ? { ruhig: true } : {}) })
    ergebnis.push({
      id: `mal-bruch-bild-${n1}-${z1}-${n2}-${z2}`,
      vorlage: 'mal-bruch-bild',
      schwierigkeit: z1 === 1 && z2 === 1 ? 1 : z1 > 1 && z2 > 1 ? 3 : 2,
      themaId,
      stufe,
      frage: `Wie viel ist ${bruch(z1, n1)} mal ${bruch(z2, n2)}?`,
      bild: { svg: flaecheSvg(n1, z1, n2, z2), alt: `Ein Rechteck mit ${n1} Spalten und ${n2} Zeilen. ${z1} ${z1 === 1 ? 'Spalte ist' : 'Spalten sind'} blau, ${z2} ${z2 === 1 ? 'Zeile ist' : 'Zeilen sind'} rosa. Wo beide Farben zusammenkommen, ist es violett.` },
      antworten: [{ text: richtig, feedback: `Das Rechteck hat ${g} Kästchen. ${s === 1 ? '1 Kästchen ist' : `${s} Kästchen sind`} beide Male gefärbt.` }, ...falsch.slice(0, 3)],
      richtig: 0,
      mischen: true,
      hinweise: [
        `Denke dir ein Rechteck: ${bruch(z1, n1)} sind Spalten, ${bruch(z2, n2)} sind Zeilen.`,
        `Der Nenner ist die Zahl aller Kästchen: ${n1} · ${n2}.`,
        `Der Zähler ist die Zahl der Kästchen, die beide Male gefärbt sind: ${z1} · ${z2}.`,
      ],
      erklaerung: {
        schritte: [
          { titel: 'Der erste Bruch', text: `Das Rechteck hat ${n1} Spalten.\n${z1 === 1 ? '1 Spalte ist' : `${z1} Spalten sind`} blau.`, bild: null, addieren: er('zeigen') },
          { titel: 'Der zweite Bruch', text: `Jetzt kommen ${n2} Zeilen.\n${z2 === 1 ? '1 Zeile ist' : `${z2} Zeilen sind`} rosa.`, bild: null, addieren: er('zusammen') },
          { titel: 'Beide gefärbt', text: `Nur die violetten Kästchen zählen.\n${z1} · ${z2} = ${kaestchen(s)}.`, bild: null, addieren: er('bleibt') },
          { titel: 'Der neue Bruch', text: `Im Ganzen: ${n1} · ${n2} = ${g} Kästchen.\nGefärbt: ${s}. Das ist ${richtig}.`, bild: null, addieren: er('ergebnis') },
        ],
        merkeBild: null,
        merkeAddieren: { n: 2, a: 1, b: 0, flaeche: { n: 3, z: 1 }, phase: 'ergebnis', ruhig: true },
        merke: 'Bruch mal Bruch:\nOben mal oben.\nUnten mal unten.',
        kontrolle: null,
      },
    })
  }
  return ergebnis
}

/**
 * Vorlage «Bruch mal Bruch, selbst rechnen» (Brüche, Stufe 6, Lernziel l6-brueche, Eingabe).
 * «Rechne {z1|n1} · {z2|n2}. Schreibe das Ergebnis als Bruch. Kürze, wenn es geht.» Zwei leere Felder.
 * Nenner 2 bis 6, beide Brüche gekürzt. Etwa die Hälfte der Ergebnisse lässt sich kürzen (richtig ist dann nur die gekürzte Form).
 */
export function malBruchEingabeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type Fall = { n1: number; z1: number; n2: number; z2: number }
  const kuerzbar: Fall[] = []
  const glatt: Fall[] = []
  for (let n1 = 2; n1 <= 6; n1++) {
    for (let n2 = 2; n2 <= 6; n2++) {
      for (let z1 = 1; z1 < n1; z1++) {
        for (let z2 = 1; z2 < n2; z2++) {
          if (teilerGgt(z1, n1) !== 1 || teilerGgt(z2, n2) !== 1) continue
          if (teilerGgt(z1 * z2, n1 * n2) > 1) kuerzbar.push({ n1, z1, n2, z2 })
          else glatt.push({ n1, z1, n2, z2 })
        }
      }
    }
  }
  const waehle = <T,>(liste: T[], anzahl: number, versatz: number): T[] => {
    const m = Math.min(anzahl, liste.length)
    return Array.from({ length: m }, (_, i) => liste[Math.floor(((i + versatz) * liste.length) / m)])
  }
  const faelle = [...waehle(kuerzbar, 60, 0.4), ...waehle(glatt, 60, 0.6)].sort((x, y) => ((x.n1 * 7 + x.z1 * 3 + x.n2 + x.z2) % 11) - ((y.n1 * 7 + y.z1 * 3 + y.n2 + y.z2) % 11))
  const ergebnis: Aufgabe[] = []
  for (const { n1, z1, n2, z2 } of faelle) {
    const roh = z1 * z2
    const g0 = n1 * n2
    const t = teilerGgt(roh, g0)
    const s = roh / t
    const g = g0 / t
    const kann = t > 1
    const er = (phase: 'zeigen' | 'zusammen' | 'bleibt' | 'ergebnis', ruhig = false): ErklaerungsAddieren => ({ n: n1, a: z1, b: 0, flaeche: { n: n2, z: z2 }, phase, ...(ruhig ? { ruhig: true } : {}) })
    const kz = (phase: 'bruch' | 'nenner' | 'zaehler' | 'merke') => ({ art: 'keine' as const, n: g, k: s, f: t, kuerzen: true, phase })
    const schritte: Aufgabe['erklaerung']['schritte'] = [
      { titel: 'Das Rechteck', text: `Blau: ${bruch(z1, n1)}. Rosa: ${bruch(z2, n2)}.\nViolett ist beide Male gefärbt.`, bild: null, addieren: er('bleibt') },
      { titel: 'Oben und unten', text: `Oben mal oben: ${z1} · ${z2} = ${roh}.\nUnten mal unten: ${n1} · ${n2} = ${g0}.`, bild: null, rechnen: { szene: 'mal', a: { z: z1, n: n1 }, b: { z: z2, n: n2 } } },
      { titel: 'Das Ergebnis', text: `Das Ergebnis ist ${bruch(roh, g0)}.${kann ? '\nDas geht noch kürzer.' : '\nMehr kannst du nicht kürzen.'}`, bild: null, rechnen: { szene: 'mal', a: { z: z1, n: n1 }, b: { z: z2, n: n2 }, ruhig: true } },
    ]
    if (kann) {
      schritte.push(
        { titel: 'Kürzen', text: `Oben und unten durch ${t} teilen.`, bild: null, erweitern: kz('bruch') },
        { titel: 'Der Nenner', text: `Unten: ${g0} : ${t} = ${g}`, bild: null, erweitern: kz('nenner') },
        { titel: 'Der Zähler', text: `Oben: ${roh} : ${t} = ${s}`, bild: null, erweitern: kz('zaehler') },
      )
    }
    ergebnis.push({
      id: `mal-bruch-eingabe-${n1}-${z1}-${n2}-${z2}`,
      vorlage: 'mal-bruch-eingabe',
      schwierigkeit: kann ? 3 : z1 === 1 && z2 === 1 ? 1 : 2,
      themaId,
      stufe,
      frage: `Rechne ${bruch(z1, n1)} · ${bruch(z2, n2)}. Schreibe das Ergebnis als Bruch. Kürze, wenn es geht.`,
      bild: null,
      antworten: [{ text: bruch(s, g), feedback: `${bruch(roh, g0)}${kann ? `, gekürzt ${bruch(s, g)}` : ''}.` }],
      richtig: 0,
      mischen: false,
      hinweise: [
        `Multipliziere die Zähler: ${z1} · ${z2}.`,
        `Multipliziere die Nenner: ${n1} · ${n2}.`,
        'Kannst du das Ergebnis kürzen? Suche eine Zahl, die oben und unten passt.',
      ],
      eingabe: {
        zaehler: s,
        nenner: g,
        rueck: {
          vertauscht: 'Fast! Der Zähler steht oben, der Nenner unten.',
          nenner: `Der Zähler stimmt. Multipliziere die Nenner: ${n1} · ${n2}.`,
          zaehler: `Der Nenner stimmt. Multipliziere die Zähler: ${z1} · ${z2}.`,
          beide: 'Oben mal oben, unten mal unten.',
          gleichwertig: kann ? `Das ist gleich viel. Kürze noch: oben und unten durch ${t}.` : 'Das ist gleich viel, aber nicht der gesuchte Bruch.',
        },
      },
      erklaerung: {
        schritte,
        merkeBild: null,
        ...(kann ? { merkeErweitern: kz('merke') } : {}),
        merke: 'Bruch mal Bruch:\nOben mal oben.\nUnten mal unten.\nDann kürzen.',
        kontrolle: null,
      },
    })
  }
  return ergebnis
}

/**
 * Vorlage «Bruch durch Bruch (mit Bild)» (Brüche, Stufe 6, Lernziel l6-teilen, Multiple Choice).
 * «Rechne {a1|n1} geteilt durch {b|n2}. Wie oft passt {b|n2} in {a1|n1}?» Das Ergebnis ist eine ganze Zahl von 2 bis 6.
 * Art A: gleicher Nenner (4 bis 12). Art B: n2 ist ein Vielfaches von n1, Nenner bis 12 (erst gleichnennerig machen).
 */
export function teilenBruchBildAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  return teilenBruchAufgaben(themaId, stufe, false)
}

/**
 * Vorlage «Bruch durch Bruch (Eingabe)» (Brüche, Stufe 6, Lernziel l6-teilen): wie «mit Bild», aber ohne Bild. Das Kind tippt die Zahl.
 * Grössere Zahlen (Nenner bis 16, Ergebnis 2 bis 9).
 */
export function teilenBruchEingabeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  return teilenBruchAufgaben(themaId, stufe, true)
}

function teilenBruchAufgaben(themaId: string, stufe: Stufe, eingabe: boolean): Aufgabe[] {
  const vorlage = eingabe ? 'teilen-bruch-eingabe' : 'teilen-bruch-bild'
  const maxN = eingabe ? 16 : 14
  const maxK = eingabe ? 9 : 8
  type Fall = { n1: number; a1: number; n2: number; b: number; k: number }
  const artA: Fall[] = []
  const artB: Fall[] = []
  for (let n = 4; n <= maxN; n++) {
    for (let b = 1; b <= 4; b++) {
      for (let k = 2; k <= maxK; k++) {
        if (b * k < n) artA.push({ n1: n, a1: b * k, n2: n, b, k })
      }
    }
  }
  for (let n1 = 2; n1 <= (eingabe ? 8 : 7); n1++) {
    for (let f = 2; n1 * f <= maxN + 1 && f <= 5; f++) {
      const n2 = n1 * f
      for (let a1 = 1; a1 < n1; a1++) {
        if (teilerGgt(a1, n1) !== 1) continue
        for (let b = 1; b < n2; b++) {
          if (teilerGgt(b, n2) !== 1) continue
          const a = a1 * f
          if (a % b !== 0) continue
          const k = a / b
          if (k >= 2 && k <= maxK) artB.push({ n1, a1, n2, b, k })
        }
      }
    }
  }
  const waehle = <T,>(liste: T[], anzahl: number, versatz: number): T[] => {
    const m = Math.min(anzahl, liste.length)
    return Array.from({ length: m }, (_, i) => liste[Math.floor(((i + versatz) * liste.length) / m)])
  }
  const faelle = [...waehle(artA, eingabe ? 40 : 50, 0.4), ...waehle(artB, eingabe ? 40 : 50, 0.6)].sort((x, y) => ((x.n1 * 5 + x.k * 3 + x.b) % 7) - ((y.n1 * 5 + y.k * 3 + y.b) % 7))
  const ergebnis: Aufgabe[] = []
  for (const { n1, a1, n2, b, k } of faelle) {
    const gleichN = n1 === n2
    const f = n2 / n1
    const a = a1 * f
    const name = BRUCHNAME[n2] ?? 'Zwölftel'
    const kandidaten = [
      { text: bruch(a1 * b, n1 * n2), feedback: 'Hier wird geteilt, nicht multipliziert.' },
      { text: String(k + 1), feedback: `Zähle noch einmal: ${a} ${name} geteilt in Gruppen zu ${b} ${name}.` },
      { text: String(k - 1), feedback: `Zähle noch einmal: ${a} ${name} geteilt in Gruppen zu ${b} ${name}.` },
      { text: bruch(1, k), feedback: 'Das ist umgekehrt. Der kleine Bruch passt in den grossen.' },
      { text: String(a), feedback: gleichN ? 'Das ist der Zähler des ersten Bruchs.' : `Das ist der Zähler nach dem Erweitern. Teile ihn durch ${b}.` },
    ]
    const gesehen = new Set<string>([String(k)])
    const falsch = kandidaten.filter((x) => x.text !== '0' && !gesehen.has(x.text) && gesehen.add(x.text))
    if (!eingabe && falsch.length < 3) continue
    ergebnis.push({
      id: `${vorlage}-${n1}-${a1}-${n2}-${b}`,
      vorlage,
      schwierigkeit: gleichN ? 1 : f === 2 ? 2 : 3,
      themaId,
      stufe,
      frage: `Rechne ${bruch(a1, n1)} geteilt durch ${bruch(b, n2)}. Wie oft passt ${bruch(b, n2)} in ${bruch(a1, n1)}?${eingabe ? ' Schreibe die Zahl.' : ''}`,
      bild: eingabe ? null : { svg: streifenZweiFarbenSvg(n1, a1, 0), alt: `Ein Streifen, in ${n1} gleich grosse Teile geteilt. ${a1} ${a1 === 1 ? 'Teil ist' : 'Teile sind'} blau.` },
      antworten: [{ text: String(k), feedback: `${bruch(b, n2)} passt ${k}-mal in ${bruch(a1, n1)}.` }, ...(eingabe ? [] : falsch.slice(0, 3))],
      richtig: 0,
      mischen: !eingabe,
      ...(eingabe
        ? {
            zahl: {
              wert: k,
              gesamt: a,
              nenner: n2,
              restZahl: k + 1,
              rueck: {
                gesamt: gleichN ? 'Das ist der Zähler des ersten Bruchs.' : `Das ist der Zähler nach dem Erweitern. Teile ihn durch ${b}.`,
                nenner: 'Das ist der Nenner. Gesucht ist, wie oft der Bruch hineinpasst.',
                rest: k + 1 !== a && k + 1 !== n2 ? `Zähle die Gruppen noch einmal.` : '',
                sonst: `Rechne mal den Kehrbruch: ${bruch(a1, n1)} · ${bruch(n2, b)}. Kürze am Schluss.`,
              },
            },
          }
        : {}),
      hinweise: gleichN ? [
        `Geteilt durch einen Bruch heisst: mal den Kehrbruch.`,
        `Der Kehrbruch von ${bruch(b, n2)} ist ${bruch(n2, b)}.`,
        `Rechne ${bruch(a1, n1)} · ${bruch(n2, b)}. Multipliziere die Zähler und die Nenner. Kürze am Schluss.`,
      ] : [
        `Mache beide Brüche gleichnennerig: ${bruch(a1, n1)} = ${bruch(a, n2)}.`,
        `Wie oft passt ${bruch(b, n2)} in ${bruch(a, n2)}?`,
        `Teile die Zähler: ${a} : ${b}.`,
      ],
      erklaerung: {
        schritte: [
          { titel: 'Der Kehrbruch', text: 'Tausche oben und unten.\nAus «:» wird «·».', bild: null, rechnen: { szene: 'kehr', a: { z: a1, n: n1 }, b: { z: b, n: n2 } } },
          { titel: 'Mal rechnen', text: 'Oben mal oben.\nUnten mal unten.\nZum Schluss kürzen.', bild: null, rechnen: { szene: 'mal', a: { z: a1, n: n1 }, b: { z: n2, n: b }, kuerzen: { z: k, n: 1 } } },
        ],
        merkeBild: null,
        merkeRechnen: { szene: 'kehr', a: { z: 3, n: 4 }, b: { z: 1, n: 2 }, ruhig: true },
        merke: 'Geteilt durch Bruch:\nErst den Kehrbruch.\nDann mal rechnen.',
        kontrolle: null,
      },
    })
  }
  return ergebnis
}

/** Gleichmässig verteilte Auswahl aus einer Liste (für die Kehrbruch-Vorlagen). */
function streuen<T>(liste: T[], anzahl: number): T[] {
  const m = Math.min(anzahl, liste.length)
  return Array.from({ length: m }, (_, i) => liste[Math.floor(((i + 0.5) * liste.length) / m)])
}

/**
 * Vorlage «Kehrbruch bilden» (Brüche, Stufe 6, Lernziel l6-teilen).
 * Zähler 1 bis 9, Nenner 2 bis 9, nicht gleich (etwa 40 Aufgaben), dazu ganze Zahlen 2 bis 9 (zum Beispiel 3 = {3|1}, Kehrbruch {1|3}).
 */
export function kehrbruchBildenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const faelle: { z: number; n: number }[] = []
  for (let n = 2; n <= 9; n++) for (let z = 1; z <= 9; z++) if (z !== n) faelle.push({ z, n })
  const ordnung = faelle.sort((x, y) => ((x.z * 7 + x.n * 3) % 11) - ((y.z * 7 + y.n * 3) % 11))
  const bruchAufgaben = streuen(ordnung, 40).map(({ z, n }): Aufgabe => {
    const richtig = bruch(n, z)
    const gesehen = new Set<string>([richtig])
    const kandidaten = [
      { text: bruch(z, n), feedback: 'Zähler und Nenner müssen tauschen.' },
      { text: bruch(n, n), feedback: `Der Zähler stimmt. Der Nenner muss ${z} werden.` },
      { text: bruch(z, z), feedback: `Der Nenner stimmt. Der Zähler muss ${n} werden.` },
      ...(z < n ? [{ text: bruch(n - z, n), feedback: 'Zähler und Nenner tauschen. Es wird nicht subtrahiert.' }] : []),
      { text: bruch(n, z + 1), feedback: `Der Nenner muss ${z} sein.` },
    ]
    const falsch = kandidaten.filter((x) => !gesehen.has(x.text) && gesehen.add(x.text)).slice(0, 3)
    return {
      id: `kehrbruch-bilden-${z}-${n}`,
      vorlage: 'kehrbruch-bilden',
      schwierigkeit: z === 1 ? 1 : z < n ? 2 : 3,
      themaId,
      stufe,
      frage: `Was ist der Kehrbruch von ${bruch(z, n)}?`,
      bild: null,
      antworten: [{ text: richtig, feedback: `Der Kehrbruch von ${bruch(z, n)} ist ${richtig}.` }, ...falsch],
      richtig: 0,
      mischen: true,
      hinweise: [
        'Beim Kehrbruch tauschen Zähler und Nenner den Platz.',
        `Der Zähler von ${bruch(z, n)} ist ${z}. Der Nenner ist ${n}.`,
        `Der Zähler wird zum Nenner: ${z} kommt unten hin. Der Nenner wird zum Zähler: ${n} kommt oben hin.`,
      ],
      erklaerung: {
        schritte: [{ titel: 'Der Kehrbruch', text: 'Tausche oben und unten.', bild: null, rechnen: { szene: 'kehr', b: { z, n } } }],
        merkeBild: null,
        merkeRechnen: { szene: 'kehr', b: { z: 3, n: 5 }, ruhig: true },
        merke: 'Kehrbruch:\nOben und unten tauschen.',
        kontrolle: null,
      },
    }
  })
  const ganzeAufgaben = Array.from({ length: 8 }, (_, i): Aufgabe => {
    const k = i + 2
    const richtig = bruch(1, k)
    return {
      id: `kehrbruch-bilden-ganz-${k}`,
      vorlage: 'kehrbruch-bilden',
      schwierigkeit: 2,
      themaId,
      stufe,
      frage: `Was ist der Kehrbruch von ${k}?`,
      bild: null,
      antworten: [
        { text: richtig, feedback: `${k} ist dasselbe wie ${bruch(k, 1)}. Der Kehrbruch ist ${richtig}.` },
        { text: String(k), feedback: `${k} ist ${bruch(k, 1)}. Tausche Zähler und Nenner.` },
        { text: bruch(k, k), feedback: 'Der Zähler muss 1 sein.' },
        { text: bruch(k + 1, 1), feedback: 'Zähler und Nenner tauschen. Es wird nicht addiert.' },
      ],
      richtig: 0,
      mischen: true,
      hinweise: [`${k} ist dasselbe wie ${bruch(k, 1)}.`, 'Beim Kehrbruch tauschen Zähler und Nenner den Platz.', `Oben steht ${k}, unten steht 1. Tausche die beiden.`],
      erklaerung: {
        schritte: [
          { titel: 'Eine Zahl ist ein Bruch', text: `${k} ist dasselbe wie {${k}|1}.`, bild: null, rechnen: { szene: 'ganze', ganz: k } },
          { titel: 'Der Kehrbruch', text: 'Tausche oben und unten.', bild: null, rechnen: { szene: 'kehr', b: { z: k, n: 1 } } },
        ],
        merkeBild: null,
        merkeRechnen: { szene: 'kehr', b: { z: 3, n: 1 }, ruhig: true },
        merke: 'Kehrbruch:\nOben und unten tauschen.\n3 ist {3|1}, der Kehrbruch ist {1|3}.',
        kontrolle: null,
      },
    }
  })
  return [...bruchAufgaben, ...ganzeAufgaben].sort((x, y) => ((x.id.length * 7 + x.id.charCodeAt(x.id.length - 1)) % 9) - ((y.id.length * 7 + y.id.charCodeAt(y.id.length - 1)) % 9))
}

/**
 * Vorlage «Geteilt = mal Kehrbruch» (Brüche, Stufe 6, Lernziel l6-teilen).
 * Das Kind wählt die richtige Rechnung mit Kehrbruch. Etwa 40 Aufgaben mit Bruch durch Bruch, dazu 12 mit Bruch durch ganze Zahl.
 */
export function teilenKehrbruchWahlAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const brueche: { z: number; n: number }[] = []
  for (let n = 2; n <= 7; n++) for (let z = 1; z < n; z++) brueche.push({ z, n })
  const paare: { a: number; b: number; c: number; d: number }[] = []
  for (const x of brueche) for (const y of brueche) if (x.z !== y.z || x.n !== y.n) paare.push({ a: x.z, b: x.n, c: y.z, d: y.n })
  const ordnung = paare.sort((p, q) => ((p.a * 5 + p.b * 3 + p.c * 7 + p.d) % 13) - ((q.a * 5 + q.b * 3 + q.c * 7 + q.d) % 13))
  /* c|d ist der Bruch nach dem Geteilt-Zeichen. Bei einer ganzen Zahl k ist es k|1 (die Aufgabe zeigt dann nur «k»). */
  const baue = (a: number, b: number, c: number, d: number, ganz: boolean): Aufgabe => {
    const zweiter = ganz ? String(c) : bruch(c, d)
    const richtig = `${bruch(a, b)} · ${bruch(d, c)}`
    return {
      id: `teilen-kehrbruch-wahl-${a}-${b}-${c}-${d}`,
      vorlage: 'teilen-kehrbruch-wahl',
      schwierigkeit: ganz ? 1 : 2,
      themaId,
      stufe,
      frage: `Du rechnest ${bruch(a, b)} : ${zweiter} mit dem Kehrbruch. Welche Rechnung stimmt?`,
      bild: null,
      antworten: [
        { text: richtig, feedback: `Du rechnest mal den Kehrbruch von ${ganz ? bruch(c, 1) : bruch(c, d)}. Das ist ${bruch(d, c)}.` },
        { text: `${bruch(a, b)} · ${bruch(c, d)}`, feedback: 'Auch der zweite Bruch muss umgedreht werden.' },
        { text: `${bruch(b, a)} · ${bruch(c, d)}`, feedback: 'Umgedreht wird der Bruch nach dem «:».' },
        { text: `${bruch(b, a)} · ${bruch(d, c)}`, feedback: 'Nur der zweite Bruch wird umgedreht.' },
      ],
      richtig: 0,
      mischen: true,
      hinweise: [
        'Geteilt durch einen Bruch heisst: mal den Kehrbruch.',
        ganz ? `${c} ist dasselbe wie ${bruch(c, 1)}. Diesen Bruch drehst du.` : `Welcher Bruch steht nach dem Geteilt-Zeichen? Es ist ${bruch(c, d)}. Den drehst du.`,
        `Der Kehrbruch von ${bruch(c, d)} ist ${bruch(d, c)}. Der erste Bruch bleibt ${bruch(a, b)}.`,
      ],
      erklaerung: {
        schritte: [
          ...(ganz ? [{ titel: 'Eine Zahl ist ein Bruch', text: `${c} ist dasselbe wie {${c}|1}.`, bild: null, rechnen: { szene: 'ganze' as const, ganz: c } }] : []),
          { titel: 'Der Kehrbruch', text: 'Tausche oben und unten.\nAus «:» wird «·».', bild: null, rechnen: { szene: 'kehr' as const, a: { z: a, n: b }, b: { z: c, n: d } } },
        ],
        merkeBild: null,
        merkeRechnen: { szene: 'kehr', a: { z: 3, n: 4 }, b: { z: 1, n: 2 }, ruhig: true },
        merke: 'Geteilt durch Bruch:\nErst den Kehrbruch.\nDann mal rechnen.',
        kontrolle: null,
      },
    }
  }
  const bruchAufgaben = streuen(ordnung, 40).map(({ a, b, c, d }) => baue(a, b, c, d, false))
  const ganzeAufgaben: Aufgabe[] = []
  for (let k = 2; k <= 7; k++) {
    const gewaehlt = new Set<string>()
    for (const x of [brueche[(k * 5) % brueche.length], brueche[(k * 11 + 3) % brueche.length], brueche[(k * 3 + 7) % brueche.length]]) {
      if (gewaehlt.size < 2 && !gewaehlt.has(bruch(x.z, x.n))) {
        gewaehlt.add(bruch(x.z, x.n))
        ganzeAufgaben.push(baue(x.z, x.n, k, 1, true))
      }
    }
  }
  return [...bruchAufgaben, ...ganzeAufgaben]
}

/**
 * Vorlage «Rechenart erkennen» (Brüche, Stufe 7, Lernziel l7-erkennen, Auswahl).
 * «Welche Rechnung passt zu: «{1|2} von {3|4}»?» Nur Mal («von») und Geteilt («Wie oft passt»), je 12 Aufgaben = 24.
 * Die falschen Antworten sind vertauschte oder gedrehte Rechnungen mit denselben Brüchen (nie gleichwertig zur richtigen).
 */
export function rechenartErkennenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type Art = 'mal' | 'geteilt'
  type Fall = { art: Art; a: { z: number; n: number }; b: { z: number; n: number }; satz: string; wort: string }
  const F = (q: { z: number; n: number }) => bruch(q.z, q.n)
  const faelle: Fall[] = []
  // mal: «a von b»
  const malZahlen: [number, number, number, number][] = [[1, 2, 3, 4], [2, 3, 3, 5], [1, 3, 5, 6], [3, 4, 2, 5], [1, 4, 4, 7], [2, 5, 3, 8], [3, 5, 1, 2], [2, 7, 3, 4], [1, 5, 5, 6], [3, 8, 2, 3], [4, 5, 1, 4], [5, 6, 3, 7]]
  for (const [z1, n1, z2, n2] of malZahlen) {
    const a = { z: z1, n: n1 }
    const b = { z: z2, n: n2 }
    faelle.push({ art: 'mal', a, b, satz: `${F(a)} von ${F(b)}`, wort: 'von' })
  }
  // geteilt: «Wie oft passt b in a?», a ist grösser als b
  const teilenZahlen: [number, number, number, number][] = [[3, 4, 1, 8], [5, 6, 1, 3], [3, 4, 3, 8], [7, 8, 1, 4], [2, 3, 1, 6], [4, 5, 2, 10], [5, 8, 1, 4], [2, 3, 1, 9], [3, 5, 1, 10], [5, 6, 1, 12], [7, 10, 1, 5], [4, 7, 2, 14]]
  for (const [z1, n1, z2, n2] of teilenZahlen) {
    const a = { z: z1, n: n1 }
    const b = { z: z2, n: n2 }
    faelle.push({ art: 'geteilt', a, b, satz: `Wie oft passt ${F(b)} in ${F(a)}`, wort: 'wie oft passt' })
  }
  const REGEL: Record<Art, string> = {
    mal: '«von» heisst mal.',
    geteilt: '«Wie oft passt» heisst geteilt.',
  }
  const ZEICHEN: Record<Art, string> = { mal: '·', geteilt: ':' }
  const ergebnis: Aufgabe[] = faelle.map((f, i) => {
    const rechnung = (art: Art) => `${F(f.a)} ${ZEICHEN[art]} ${F(f.b)}`
    const anderes: Art = f.art === 'mal' ? 'geteilt' : 'mal'
    const falsch = [
      rechnung(anderes),
      `${F(f.b)} : ${F(f.a)}`,
      `${bruch(f.a.n, f.a.z)} ${ZEICHEN[f.art]} ${F(f.b)}`,
    ].map((text) => ({ text, feedback: REGEL[f.art] }))
    const erkl: Aufgabe['erklaerung']['schritte'] = [
      { titel: 'Das Schlüsselwort', text: `«${f.wort}» heisst ${f.art}.`, bild: null, rechnen: { szene: 'wort', wort: f.wort, zeichen: ZEICHEN[f.art] } },
    ]
    if (f.art === 'geteilt') {
      erkl.push(
        { titel: 'Der Kehrbruch', text: 'Tausche oben und unten.\nAus «:» wird «·».', bild: null, rechnen: { szene: 'kehr', a: f.a, b: f.b } },
        { titel: 'Mal rechnen', text: 'Oben mal oben.\nUnten mal unten.', bild: null, rechnen: { szene: 'mal', a: f.a, b: { z: f.b.n, n: f.b.z } } },
      )
    } else {
      erkl.push({ titel: 'Rechnen', text: 'Oben mal oben.\nUnten mal unten.', bild: null, rechnen: { szene: 'mal', a: f.a, b: f.b } })
    }
    return {
      id: `rechenart-erkennen-${f.art}-${i}`,
      vorlage: 'rechenart-erkennen',
      schwierigkeit: f.art === 'mal' ? 1 : 2,
      themaId,
      stufe,
      frage: `Welche Rechnung passt zu: «${f.satz}»?`,
      bild: null,
      antworten: [{ text: rechnung(f.art), feedback: `${REGEL[f.art]}` }, ...falsch],
      richtig: 0,
      mischen: true,
      hinweise: ['Suche das Schlüsselwort im Satz: «von» oder «wie oft passt».', f.art === 'mal' ? '«von» heisst mal.' : '«Wie oft passt» heisst geteilt.', `Die Rechnung hat das Zeichen ${ZEICHEN[f.art]}.`],
      erklaerung: {
        schritte: erkl,
        merkeTitel: 'Schlüsselwörter',
        merkeBild: null,
        merkeRechnen: { szene: 'woerter', liste: [{ wort: 'von', zeichen: '·' }, { wort: 'wie oft passt', zeichen: ':' }] },
        merke: 'Das Wort im Satz sagt dir die Rechenart.',
        kontrolle: null,
      },
    }
  })
  return ergebnis
}

/**
 * Vorlage «Gemischte Zahl in unechten Bruch» (Brüche, Stufe 7, Lernziel l7-gemischt, Eingabe).
 * «Schreibe 2 {1|3} als unechten Bruch.» Zwei leere Felder. Ganze 1 bis 5, Nenner 2 bis 9, Bruch nicht kürzbar. 60 Aufgaben.
 */
export function gemischteInUnechteAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const alle: { g: number; z: number; n: number }[] = []
  for (let g = 1; g <= 5; g++) for (let n = 2; n <= 9; n++) for (let z = 1; z < n; z++) if (teilerGgt(z, n) === 1) alle.push({ g, z, n })
  const ordnung = alle.sort((x, y) => ((x.g * 7 + x.z * 5 + x.n * 3) % 17) - ((y.g * 7 + y.z * 5 + y.n * 3) % 17))
  const anzahl = Math.min(60, ordnung.length)
  const auswahl = Array.from({ length: anzahl }, (_, i) => ordnung[Math.floor(((i + 0.5) * ordnung.length) / anzahl)])
  return auswahl.map(({ g, z, n }): Aufgabe => {
    const name = BRUCHNAME[n] ?? 'Zwölftel'
    const ganzTeile = g * n
    const s = ganzTeile + z
    return {
      id: `gemischte-unechte-${g}-${z}-${n}`,
      vorlage: 'gemischte-unechte',
      schwierigkeit: g <= 2 && n <= 5 ? 1 : n <= 7 ? 2 : 3,
      themaId,
      stufe,
      frage: `Schreibe ${g} ${bruch(z, n)} als unechten Bruch.`,
      bild: null,
      antworten: [{ text: bruch(s, n), feedback: `${g} ⋅ ${n} + ${z} = ${s}. Der Nenner bleibt ${n}.` }],
      richtig: 0,
      mischen: false,
      hinweise: [
        `Ein Ganzes hat ${n} Teile. Wie viele Teile haben ${g} Ganze?`,
        `${g} · ${n} = ${ganzTeile} ${name}.`,
        `Dazu kommt der Zähler ${z}: ${ganzTeile} + ${z}.`,
      ],
      eingabe: {
        zaehler: s,
        nenner: n,
        rueck: {
          vertauscht: 'Fast! Der Zähler steht oben, der Nenner unten.',
          nenner: `Der Zähler stimmt. Der Nenner bleibt ${n}.`,
          zaehler: `Der Nenner stimmt. Rechne ${g} · ${n} + ${z}.`,
          beide: `Rechne ${g} · ${n} + ${z}. Der Nenner bleibt ${n}.`,
          gleichwertig: `Das ist gleich viel. Der Nenner bleibt aber ${n}.`,
        },
      },
      erklaerung: {
        schritte: [
          { titel: 'Ganze in Teile', text: `1 Ganzes = ${bruch(n, n)}.\n${g} Ganze = ${bruch(ganzTeile, n)}.`, bild: null, rechnen: { szene: 'umrechnen', ganz: g, b: { z: ganzTeile, n } } },
          { titel: 'Plus der Rest', text: 'Oben plus oben.\nUnten bleibt gleich.', bild: null, rechnen: { szene: 'plus', a: { z: ganzTeile, n }, b: { z, n } } },
        ],
        merkeBild: null,
        merke: 'Gemischte Zahl:\nGanze mal Nenner,\nplus Zähler.\nDer Nenner bleibt.',
        kontrolle: null,
      },
    }
  })
}

/**
 * Vorlage «Unechter Bruch in gemischte Zahl» (Brüche, Stufe 7, Lernziel l7-gemischt, Auswahl).
 * «Schreibe {17|5} als gemischte Zahl.» Nenner 2 bis 9, Ganze 1 bis 6, Rest nicht kürzbar. 60 Aufgaben.
 */
export function unechteInGemischteAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const alle: { g: number; r: number; n: number }[] = []
  for (let g = 1; g <= 6; g++) for (let n = 2; n <= 9; n++) for (let r = 1; r < n; r++) if (teilerGgt(r, n) === 1) alle.push({ g, r, n })
  const ordnung = alle.sort((x, y) => ((x.g * 5 + x.r * 7 + x.n * 3) % 19) - ((y.g * 5 + y.r * 7 + y.n * 3) % 19))
  const anzahl = Math.min(60, ordnung.length)
  const auswahl = Array.from({ length: anzahl }, (_, i) => ordnung[Math.floor(((i + 0.5) * ordnung.length) / anzahl)])
  return auswahl.map(({ g, r, n }, idx): Aufgabe => {
    const z = g * n + r
    const richtig = `${g} ${bruch(r, n)}`
    const r2 = r === 1 ? 2 : r - 1
    const kandidaten = [
      { text: `${g} ${bruch(r2, n)}`, feedback: `Der Rest ist der Zähler: ${z} − ${g} · ${n}.` },
      { text: `${g + 1} ${bruch(r, n)}`, feedback: `${g + 1} ⋅ ${n} = ${(g + 1) * n} ist mehr als ${z}.` },
      ...(g >= 2 ? [{ text: `${g - 1} ${bruch(r + n, n)}`, feedback: 'Der Zähler muss kleiner als der Nenner sein.' }] : []),
      { text: `${g} ${bruch(r, z)}`, feedback: `Der Nenner bleibt ${n}.` },
      ...(g >= 2 ? [{ text: `${n} ${bruch(r, g)}`, feedback: `Der Nenner bleibt ${n}. Die Ganzen sind ${z} : ${n}.` }] : []),
    ]
    const gesehen = new Set<string>([richtig])
    const eindeutig = kandidaten.filter((x) => !gesehen.has(x.text) && gesehen.add(x.text))
    const falsch = eindeutig.map((_, k) => eindeutig[(k + idx) % eindeutig.length]).slice(0, 3)
    return {
      id: `unechte-gemischte-${g}-${r}-${n}`,
      vorlage: 'unechte-gemischte',
      schwierigkeit: g <= 2 && n <= 5 ? 1 : g <= 3 ? 2 : 3,
      themaId,
      stufe,
      frage: `Schreibe ${bruch(z, n)} als gemischte Zahl.`,
      bild: null,
      antworten: [{ text: richtig, feedback: `${z} : ${n} = ${g} Rest ${r}.` }, ...falsch],
      richtig: 0,
      mischen: true,
      hinweise: [
        `Wie oft passt der Nenner ${n} in den Zähler ${z}? Das sind die Ganzen.`,
        `${g} · ${n} = ${g * n}. Das sind ${g} Ganze.`,
        `Der Rest ist der neue Zähler: ${z} − ${g * n} = ${r}. Der Nenner bleibt ${n}.`,
      ],
      erklaerung: {
        schritte: [
          { titel: 'Wie viele Ganze?', text: `1 Ganzes = ${bruch(n, n)}.\n${z} : ${n} = ${g} Rest ${r}`, bild: null, rechnen: { szene: 'gruppen', a: { z, n } } },
          { titel: 'Das Ergebnis', text: `${bruch(z, n)} = ${g} ${bruch(r, n)}`, bild: null, rechnen: { szene: 'gemischt', a: { z, n } } },
        ],
        merkeBild: null,
        merke: 'Unechter Bruch:\nZähler : Nenner = Ganze.\nDer Rest wird der neue Zähler.\nDer Nenner bleibt.',
        kontrolle: null,
      },
    }
  })
}

/**
 * Vorlage «Mit gemischten Zahlen rechnen» (Brüche, Stufe 7, Lernziel l7-rechnen, Eingabe).
 * «Rechne 1 {1|2} + 2 {1|3}. Schreibe das Ergebnis als unechten Bruch. Kürze, wenn es geht.» Zwei leere Felder.
 * Je 20 Aufgaben für plus, minus und mal. Ganze 1 bis 4, Nenner 2 bis 6, gemeinsamer Nenner höchstens 12.
 */
export function gemischteRechnenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type Zahl = { g: number; z: number; n: number }
  type Art = 'plus' | 'minus' | 'mal'
  const zahlen: Zahl[] = []
  for (let n = 2; n <= 6; n++) for (let z = 1; z < n; z++) if (teilerGgt(z, n) === 1) for (let g = 1; g <= 4; g++) zahlen.push({ g, z, n })
  const unecht = (m: Zahl) => ({ z: m.g * m.n + m.z, n: m.n })
  const kgvVon = (x: number, y: number) => (x * y) / teilerGgt(x, y)
  const mix = (m: Zahl) => `${m.g} ${bruch(m.z, m.n)}`
  const rechne = (art: Art, a: Zahl, b: Zahl) => {
    const A = unecht(a)
    const B = unecht(b)
    if (art === 'mal') return { z: A.z * B.z, n: A.n * B.n, kgv: 0 }
    const kgv = kgvVon(A.n, B.n)
    const za = A.z * (kgv / A.n)
    const zb = B.z * (kgv / B.n)
    return { z: art === 'plus' ? za + zb : za - zb, n: kgv, kgv }
  }
  const fall = (art: Art) => {
    const k: { a: Zahl; b: Zahl; t: number }[] = []
    const g: { a: Zahl; b: Zahl; t: number }[] = []
    for (const a of zahlen) {
      for (const b of zahlen) {
        if (art === 'mal' && (a.g > 3 || b.g > 3)) continue
        if (art === 'minus' && unecht(a).z * unecht(b).n <= unecht(b).z * unecht(a).n) continue
        const r = rechne(art, a, b)
        if (r.z <= 0) continue
        if (art !== 'mal' && r.kgv > 12) continue
        const t = teilerGgt(r.z, r.n)
        if (r.z / t > 40 || r.n / t === 1) continue
        ;(t > 1 ? k : g).push({ a, b, t })
      }
    }
    const sortieren = (l: typeof k) => l.sort((x, y) => ((x.a.g * 7 + x.a.z * 3 + x.a.n + x.b.g * 5 + x.b.z * 11 + x.b.n * 13) % 23) - ((y.a.g * 7 + y.a.z * 3 + y.a.n + y.b.g * 5 + y.b.z * 11 + y.b.n * 13) % 23))
    return [...streuen(sortieren(k), 10), ...streuen(sortieren(g), 10)]
  }
  const ZEICHEN: Record<Art, string> = { plus: '+', minus: '−', mal: '·' }
  const alle: { art: Art; a: Zahl; b: Zahl; t: number }[] = (['plus', 'minus', 'mal'] as Art[]).flatMap((art) => fall(art).map((f) => ({ art, ...f })))
  alle.sort((x, y) => ((x.a.g * 3 + x.b.z * 5 + x.a.n) % 7) - ((y.a.g * 3 + y.b.z * 5 + y.a.n) % 7))
  return alle.map(({ art, a, b, t }): Aufgabe => {
    const A = unecht(a)
    const B = unecht(b)
    const r = rechne(art, a, b)
    const s = r.z / t
    const nn = r.n / t
    const erkl: Aufgabe['erklaerung']['schritte'] = [
      { titel: 'Erst umwandeln', text: `${mix(a)} = ${bruch(A.z, A.n)}\n${mix(b)} = ${bruch(B.z, B.n)}`, bild: null, rechnen: { szene: 'umwandeln', gemischt: [a, b], zeichen: ZEICHEN[art] } },
    ]
    const kuerzen = t > 1 ? { kuerzen: { z: s, n: nn } } : {}
    if (art === 'mal') {
      erkl.push({ titel: 'Mal rechnen', text: `Oben mal oben.\nUnten mal unten.${t > 1 ? '\nZum Schluss kürzen.' : ''}`, bild: null, rechnen: { szene: 'mal', a: A, b: B, ...kuerzen } })
    } else {
      if (A.n !== B.n) {
        erkl.push({ titel: 'Gleichnennerig', text: `Der neue Nenner ist ${r.kgv}.\nOben und unten mal dieselbe Zahl.`, bild: null, gleichnenner: { phase: 'erweitern', a: A, b: B, kgv: r.kgv } })
      }
      const za = A.z * (r.kgv / A.n)
      const zb = B.z * (r.kgv / B.n)
      erkl.push({ titel: 'Rechnen', text: `Oben ${art === 'plus' ? 'plus' : 'minus'} oben.\nUnten bleibt gleich.${t > 1 ? '\nZum Schluss kürzen.' : ''}`, bild: null, rechnen: { szene: art, a: { z: za, n: r.kgv }, b: { z: zb, n: r.kgv }, ...kuerzen } })
    }
    const idText = `${art}-${a.g}-${a.z}-${a.n}-${b.g}-${b.z}-${b.n}`
    return {
      id: `gemischte-rechnen-${idText}`,
      vorlage: 'gemischte-rechnen',
      schwierigkeit: art === 'mal' || t > 1 ? 3 : 2,
      themaId,
      stufe,
      frage: `Rechne ${mix(a)} ${ZEICHEN[art]} ${mix(b)}. Schreibe das Ergebnis als unechten Bruch. Kürze, wenn es geht.`,
      bild: null,
      antworten: [{ text: bruch(s, nn), feedback: `${mix(a)} = ${bruch(A.z, A.n)} und ${mix(b)} = ${bruch(B.z, B.n)}. Das Ergebnis ist ${bruch(r.z, r.n)}${t > 1 ? `, gekürzt ${bruch(s, nn)}` : ''}.` }],
      richtig: 0,
      mischen: false,
      hinweise: [
        'Wandle zuerst beide gemischten Zahlen in unechte Brüche um.',
        `${mix(a)} = ${bruch(A.z, A.n)} und ${mix(b)} = ${bruch(B.z, B.n)}. Jetzt ${art === 'mal' ? 'multipliziere die Zähler und die Nenner' : 'brauchst du einen gemeinsamen Nenner'}.`,
        'Kürze das Ergebnis am Schluss.',
      ],
      eingabe: {
        zaehler: s,
        nenner: nn,
        rueck: {
          vertauscht: 'Fast! Der Zähler steht oben, der Nenner unten.',
          nenner: art === 'mal' ? 'Der Zähler stimmt. Multipliziere die Nenner. Kürze am Schluss.' : 'Der Zähler stimmt. Die Nenner müssen zuerst gleich sein.',
          zaehler: 'Der Nenner stimmt. Wandle zuerst in unechte Brüche um.',
          beide: 'Erst umwandeln, dann rechnen, dann kürzen.',
          gleichwertig: `Kürze noch: Zähler und Nenner durch ${t > 1 ? t : 'dieselbe Zahl'}.`,
        },
      },
      erklaerung: {
        schritte: erkl,
        merkeBild: null,
        merke: 'Gemischte Zahlen:\nErst in unechte Brüche umwandeln.\nDann normal rechnen.\nZum Schluss kürzen.',
        kontrolle: null,
      },
    }
  })
}

/* Gemeinsame Hilfen für die Level-7-Vorlagen mit Brüchen: Rechnen und die passenden Erklärungs-Karten */
type BkQ = { z: number; n: number }
type BkOp = '+' | '−' | '·' | ':'
function bkKuerz(q: BkQ): BkQ {
  const t = teilerGgt(q.z, q.n)
  return { z: q.z / t, n: q.n / t }
}
function bkKgv(x: number, y: number): number {
  return (x * y) / teilerGgt(x, y)
}
/** Rechnet x op y. «roh» ist das Ergebnis ungekürzt, kgv der gemeinsame Nenner (bei plus und minus), za und zb die erweiterten Zähler. */
function bkRechne(op: BkOp, x: BkQ, y: BkQ) {
  if (op === '·') return { roh: { z: x.z * y.z, n: x.n * y.n }, kgv: 0, za: 0, zb: 0 }
  if (op === ':') return { roh: { z: x.z * y.n, n: x.n * y.z }, kgv: 0, za: 0, zb: 0 }
  const kgv = bkKgv(x.n, y.n)
  const za = x.z * (kgv / x.n)
  const zb = y.z * (kgv / y.n)
  return { roh: { z: op === '+' ? za + zb : za - zb, n: kgv }, kgv, za, zb }
}
/** Die Karten für eine Teilrechnung x op y: Gleichnennerig / Kehrbruch, dann die Rechenkarte (mit Kürzen). */
function bkKarten(op: BkOp, x: BkQ, y: BkQ, titel: string): Aufgabe['erklaerung']['schritte'] {
  const r = bkRechne(op, x, y)
  const erg = bkKuerz(r.roh)
  const kuerzen = erg.z !== r.roh.z || erg.n !== r.roh.n ? { kuerzen: erg } : {}
  const nachsatz = Object.keys(kuerzen).length > 0 ? '\nZum Schluss kürzen.' : ''
  if (op === '·') return [{ titel, text: `Oben mal oben.\nUnten mal unten.${nachsatz}`, bild: null, rechnen: { szene: 'mal', a: x, b: y, ...kuerzen } }]
  if (op === ':') {
    return [
      { titel: 'Der Kehrbruch', text: 'Tausche oben und unten.\nAus «:» wird «·».', bild: null, rechnen: { szene: 'kehr', a: x, b: y } },
      { titel, text: `Oben mal oben.\nUnten mal unten.${nachsatz}`, bild: null, rechnen: { szene: 'mal', a: x, b: { z: y.n, n: y.z }, ...kuerzen } },
    ]
  }
  const schritte: Aufgabe['erklaerung']['schritte'] = []
  if (x.n !== y.n) schritte.push({ titel: 'Gleichnennerig', text: `Der neue Nenner ist ${r.kgv}.\nOben und unten mal dieselbe Zahl.`, bild: null, gleichnenner: { phase: 'erweitern', a: x, b: y, kgv: r.kgv } })
  schritte.push({ titel, text: `Oben ${op === '+' ? 'plus' : 'minus'} oben.\nUnten bleibt gleich.${nachsatz}`, bild: null, rechnen: { szene: op === '+' ? 'plus' : 'minus', a: { z: r.za, n: r.kgv }, b: { z: r.zb, n: r.kgv }, ...kuerzen } })
  return schritte
}

/**
 * Vorlage «Mehrere Rechnungen in einer Aufgabe» (Brüche, Stufe 7, Lernziel l7-punkt-vor-strich, Eingabe).
 * «Rechne {1|2} + {1|3} · {3|4}. Schreibe das Ergebnis als Bruch. Kürze, wenn es geht.» Zwei leere Felder.
 * Vier Arten, je 15 Aufgaben: a + b · c, a − b · c, (a + b) · c, (a − b) : c. Nenner 2 bis 6, Endzähler höchstens 40.
 */
export function mehrereRechnungenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type Q = { z: number; n: number }
  type Art = 'A' | 'B' | 'C' | 'D'
  const basis: Q[] = []
  for (let n = 2; n <= 6; n++) for (let z = 1; z < n; z++) if (teilerGgt(z, n) === 1) basis.push({ z, n })
  const kuerz = bkKuerz
  const rechne = bkRechne
  type Fall = { art: Art; a: Q; b: Q; c: Q; p: Q; ende: Q }
  const sammle = (art: Art): Fall[] => {
    const liste: Fall[] = []
    for (const a of basis) for (const b of basis) for (const c of basis) {
      const op1: BkOp = art === 'A' || art === 'B' ? '·' : art === 'C' ? '+' : '−'
      const x1 = art === 'A' || art === 'B' ? b : a
      const y1 = art === 'A' || art === 'B' ? c : b
      const r1 = rechne(op1, x1, y1)
      if (r1.roh.z <= 0) continue
      if (r1.kgv > 12) continue
      const p = kuerz(r1.roh)
      const op2: BkOp = art === 'A' ? '+' : art === 'B' ? '−' : art === 'C' ? '·' : ':'
      const r2 = art === 'A' || art === 'B' ? rechne(op2, a, p) : rechne(op2, p, c)
      if (r2.roh.z <= 0 || r2.kgv > 12) continue
      const ende = kuerz(r2.roh)
      if (ende.z > 40 || ende.n === 1) continue
      liste.push({ art, a, b, c, p, ende })
    }
    return liste.sort((x, y) => ((x.a.z * 7 + x.a.n * 3 + x.b.z * 5 + x.b.n * 11 + x.c.z * 13 + x.c.n) % 29) - ((y.a.z * 7 + y.a.n * 3 + y.b.z * 5 + y.b.n * 11 + y.c.z * 13 + y.c.n) % 29))
  }
  const alle = (['A', 'B', 'C', 'D'] as Art[]).flatMap((art) => streuen(sammle(art), 15))
  alle.sort((x, y) => ((x.a.n * 5 + x.b.z * 3 + x.c.n) % 7) - ((y.a.n * 5 + y.b.z * 3 + y.c.n) % 7))
  const F = (q: Q) => bruch(q.z, q.n)

  const karten = bkKarten

  return alle.map(({ art, a, b, c, p, ende }): Aufgabe => {
    const text = art === 'A' ? `${F(a)} + ${F(b)} · ${F(c)}` : art === 'B' ? `${F(a)} − ${F(b)} · ${F(c)}` : art === 'C' ? `(${F(a)} + ${F(b)}) · ${F(c)}` : `(${F(a)} − ${F(b)}) : ${F(c)}`
    const teil = art === 'A' || art === 'B' ? `${F(b)} · ${F(c)}` : art === 'C' ? `${F(a)} + ${F(b)}` : `${F(a)} − ${F(b)}`
    const rest = art === 'A' ? `${F(a)} + ${F(p)}` : art === 'B' ? `${F(a)} − ${F(p)}` : art === 'C' ? `${F(p)} · ${F(c)}` : `${F(p)} : ${F(c)}`
    const ausdruck = {
      brueche: [a, b, c],
      zeichen: art === 'A' ? ['+', '·'] : art === 'B' ? ['−', '·'] : art === 'C' ? ['+', '·'] : ['−', ':'],
      ...(art === 'C' || art === 'D' ? { klammer: true } : {}),
      zuerst: (art === 'A' || art === 'B' ? 1 : 0) as 0 | 1,
    }
    const schritte: Aufgabe['erklaerung']['schritte'] = [
      { titel: 'Was zuerst?', text: art === 'A' || art === 'B' ? 'Punkt vor Strich.\nMal kommt zuerst.' : 'Klammer zuerst.', bild: null, rechnen: { szene: 'ausdruck', ausdruck } },
      ...(art === 'A' || art === 'B' ? karten('·', b, c, 'Zuerst rechnen') : art === 'C' ? karten('+', a, b, 'Zuerst rechnen') : karten('−', a, b, 'Zuerst rechnen')),
      ...(art === 'A' ? karten('+', a, p, 'Dann rechnen') : art === 'B' ? karten('−', a, p, 'Dann rechnen') : art === 'C' ? karten('·', p, c, 'Dann rechnen') : karten(':', p, c, 'Dann rechnen')),
    ]
    return {
      id: `mehrere-rechnungen-${art}-${a.z}-${a.n}-${b.z}-${b.n}-${c.z}-${c.n}`,
      vorlage: 'mehrere-rechnungen',
      schwierigkeit: art === 'A' || art === 'C' ? 2 : 3,
      themaId,
      stufe,
      frage: `Rechne ${text}. Schreibe das Ergebnis als Bruch. Kürze, wenn es geht.`,
      bild: null,
      antworten: [{ text: F(ende), feedback: `Zuerst ${teil} = ${F(p)}. Dann ${rest} = ${F(ende)}.` }],
      richtig: 0,
      mischen: false,
      hinweise: [
        'Zuerst die Klammer, dann mal und geteilt, dann plus und minus.',
        `Zuerst ${teil}.`,
        `Zuerst ${teil} = ${F(p)}. Jetzt bleibt nur noch eine Rechnung: ${rest}.`,
      ],
      eingabe: {
        zaehler: ende.z,
        nenner: ende.n,
        rueck: {
          vertauscht: 'Fast! Der Zähler steht oben, der Nenner unten.',
          nenner: 'Der Zähler stimmt. Prüfe den Nenner im letzten Schritt.',
          zaehler: 'Der Nenner stimmt. Prüfe die Reihenfolge: Klammer, dann Punkt vor Strich.',
          beide: 'Prüfe die Reihenfolge: Klammer, dann Punkt vor Strich.',
          gleichwertig: 'Kürze noch: Zähler und Nenner durch dieselbe Zahl.',
        },
      },
      erklaerung: {
        schritte,
        merkeBild: null,
        merke: 'Klammer zuerst.\nDann mal und geteilt.\nDann plus und minus.',
        kontrolle: null,
      },
    }
  })
}

/**
 * Vorlage «Textaufgaben mit zwei Schritten» (Brüche, Stufe 7, Lernziel l7-text, Eingabe).
 * Vier Muster, je 15 Aufgaben: M1 dazu und weg (+, −), M2 Teil von einem Teil (·), M3 Rest (1 − a, ·, −), M4 Stücke (:, −, Ergebnis eine Zahl).
 * Nenner 2 bis 8, gemeinsamer Nenner höchstens 12, Endzähler höchstens 40.
 */
export function textaufgabenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const basis: BkQ[] = []
  for (let n = 2; n <= 8; n++) for (let z = 1; z < n; z++) if (teilerGgt(z, n) === 1) basis.push({ z, n })
  const F = (q: BkQ) => bruch(q.z, q.n)
  const gleich = (x: BkQ, y: BkQ) => x.z === y.z && x.n === y.n
  const mischen = <T,>(l: T[], f: (x: T) => number) => l.sort((x, y) => f(x) - f(y))
  const wert = (q: BkQ) => q.z / q.n
  type Fall = { muster: 1 | 2 | 3 | 4; a: BkQ; b: BkQ; c: BkQ; p: BkQ; m: BkQ; ende: BkQ; k: number; s: number }
  const leer: BkQ = { z: 1, n: 1 }
  const m1: Fall[] = []
  const m2: Fall[] = []
  const m3: Fall[] = []
  const m4: Fall[] = []
  for (const a of basis) {
    for (const b of basis) {
      // M2: b von a
      const r2 = bkRechne('·', b, a)
      const e2 = bkKuerz(r2.roh)
      if (e2.z <= 40 && e2.n !== 1) m2.push({ muster: 2, a, b, c: leer, p: e2, m: leer, ende: e2, k: 0, s: 0 })
      // M3: Leo isst a, Mia isst b vom Rest
      const eins: BkQ = { z: a.n, n: a.n }
      const rest = bkKuerz(bkRechne('−', eins, a).roh)
      const mia = bkKuerz(bkRechne('·', b, rest).roh)
      const r3 = bkRechne('−', rest, mia)
      if (r3.kgv <= 12 && r3.roh.z > 0) {
        const e3 = bkKuerz(r3.roh)
        if (e3.z <= 40 && e3.n !== 1) m3.push({ muster: 3, a, b, c: leer, p: rest, m: mia, ende: e3, k: 0, s: 0 })
      }
      // M4: Band a m, Stücke zu b m
      const stuecke = a.z * b.n
      const teil = a.n * b.z
      if (stuecke % teil === 0) {
        const k = stuecke / teil
        for (const s of [2, 3]) if (k >= 4 && k <= 10 && k - s >= 1) m4.push({ muster: 4, a, b, c: leer, p: leer, m: leer, ende: leer, k, s })
      }
      for (const c of basis) {
        // M1: a + b − c, Tank höchstens voll
        const r1 = bkRechne('+', a, b)
        if (r1.kgv > 12 || wert(a) + wert(b) > 1) continue
        const p = bkKuerz(r1.roh)
        const r1b = bkRechne('−', p, c)
        if (r1b.kgv > 12 || r1b.roh.z <= 0) continue
        const e1 = bkKuerz(r1b.roh)
        if (e1.z <= 40 && e1.n !== 1 && !gleich(p, e1)) m1.push({ muster: 1, a, b, c, p, m: leer, ende: e1, k: 0, s: 0 })
      }
    }
  }
  const ord = (f: Fall) => (f.a.z * 7 + f.a.n * 3 + f.b.z * 5 + f.b.n * 11 + f.c.z * 13 + f.c.n * 2 + f.s) % 31
  const alle = [m1, m2, m3, m4].flatMap((l) => streuen(mischen(l, ord), 15))
  alle.sort((x, y) => ((x.a.n * 5 + x.b.z * 3 + x.muster) % 7) - ((y.a.n * 5 + y.b.z * 3 + y.muster) % 7))

  return alle.map((f, i): Aufgabe => {
    const { muster, a, b, c, p, m, ende, k, s } = f
    let frage = ''
    let teil1 = ''
    let teil2 = ''
    let schritte: Aufgabe['erklaerung']['schritte'] = []
    let hinweise: string[] = []
    if (muster === 1) {
      const orte = [
        `Ein Tank ist zu ${F(a)} gefüllt. Es kommen ${F(b)} dazu. Dann wird ${F(c)} verbraucht. Wie viel ist jetzt im Tank?`,
        `Ein Becken ist zu ${F(a)} mit Wasser gefüllt. Es kommen ${F(b)} dazu. Dann wird ${F(c)} abgelassen. Wie viel ist jetzt im Becken?`,
        `Eine Flasche ist zu ${F(a)} gefüllt. Mia füllt ${F(b)} nach. Dann trinkt Leo ${F(c)}. Wie viel ist jetzt in der Flasche?`,
      ]
      frage = orte[i % 3]
      teil1 = `${F(a)} + ${F(b)} = ${F(p)}`
      teil2 = `${F(p)} − ${F(c)}`
      schritte = [
        { titel: 'Die Rechnung', text: `«dazu» heisst plus.\n«weg» heisst minus.`, bild: null, rechnen: { szene: 'ausdruck', ausdruck: { brueche: [a, b, c], zeichen: ['+', '−'], zuerst: 0 } } },
        ...bkKarten('+', a, b, 'Schritt 1'),
        ...bkKarten('−', p, c, 'Schritt 2'),
      ]
      hinweise = ['Zuerst plus, dann minus.', `Zuerst: ${teil1.replace(/ = .*$/, '')}.`, `Zuerst: ${teil1}. Zweiter Schritt: ${teil2.replace(/ = .*$/, '')}.`]
    } else if (muster === 2) {
      const orte = [`Von einer Pizza sind noch ${F(a)} übrig. Mia isst ${F(b)} davon. Wie viel von der ganzen Pizza hat Mia gegessen?`, `Von einem Kuchen sind noch ${F(a)} übrig. Leo isst ${F(b)} davon. Wie viel vom ganzen Kuchen hat Leo gegessen?`]
      frage = orte[i % 2]
      teil1 = `${F(b)} · ${F(a)} = ${F(ende)}`
      schritte = [
        { titel: 'Das Schlüsselwort', text: '«davon» heisst mal.', bild: null, rechnen: { szene: 'wort', wort: 'davon', zeichen: '·' } },
        ...bkKarten('·', b, a, 'Rechnen'),
      ]
      hinweise = ['«davon» heisst mal.', `Rechne ${F(b)} · ${F(a)}.`, 'Multipliziere die Zähler und die Nenner. Kürze am Schluss.']
    } else if (muster === 3) {
      const orte = [`Leo isst ${F(a)} einer Tafel Schokolade. Von dem Rest isst Mia ${F(b)}. Wie viel der ganzen Tafel bleibt übrig?`, `Von einem Kuchen isst Leo ${F(a)}. Von dem Rest isst Mia ${F(b)}. Wie viel vom ganzen Kuchen bleibt übrig?`]
      frage = orte[i % 2]
      const eins: BkQ = { z: a.n, n: a.n }
      teil1 = `1 − ${F(a)} = ${F(p)}. Mia isst ${F(b)} · ${F(p)} = ${F(m)}`
      teil2 = `${F(p)} − ${F(m)}`
      schritte = [
        ...bkKarten('−', eins, a, 'Der Rest'),
        ...bkKarten('·', b, p, 'Mia isst'),
        ...bkKarten('−', p, m, 'Das bleibt übrig'),
      ]
      hinweise = ['Zuerst: Wie viel ist noch da? Rechne 1 minus den Bruch.', `Rest: ${teil1.replace(/ = .*$/, '')}.`, `Rest: ${teil1}. Übrig: ${teil2.replace(/ = .*$/, '')}.`]
    } else {
      const orte = [`Ein Band ist ${F(a)} m lang. Es wird in Stücke zu je ${F(b)} m geschnitten. ${s} Stücke werden verbraucht. Wie viele Stücke bleiben? Schreibe die Zahl.`, `Eine Schnur ist ${F(a)} m lang. Sie wird in Stücke zu je ${F(b)} m geschnitten. ${s} Stücke werden verbraucht. Wie viele Stücke bleiben? Schreibe die Zahl.`]
      frage = orte[i % 2]
      const rest = k - s
      schritte = [
        { titel: 'Das Schlüsselwort', text: '«Stücke zu» heisst geteilt.', bild: null, rechnen: { szene: 'wort', wort: 'Stücke zu', zeichen: ':' } },
        ...bkKarten(':', a, b, 'Wie viele Stücke?'),
        { titel: 'Stücke weg', text: `${k} − ${s} = ${rest}\nDie Zahl ${rest} ist ${bruch(rest, 1)}.`, bild: null, rechnen: { szene: 'minus', a: { z: k, n: 1 }, b: { z: s, n: 1 }, kuerzen: { z: rest, n: 1 } } },
      ]
      hinweise = [`Wie viele Stücke passen in das Band? Rechne ${F(a)} : ${F(b)}.`, `Das sind ${k} Stücke.`, `Dann ${k} − ${s}.`]
    }
    const basisAufgabe = {
      id: `textaufgabe-${muster}-${a.z}-${a.n}-${b.z}-${b.n}-${c.z}-${c.n}-${s}`,
      vorlage: 'textaufgabe',
      schwierigkeit: (muster === 2 ? 2 : 3) as 2 | 3,
      themaId,
      stufe,
      frage: muster === 4 ? frage : `${frage} Schreibe das Ergebnis als Bruch.`,
      bild: null,
      richtig: 0,
      mischen: false,
      hinweise,
      erklaerung: {
        schritte,
        merkeBild: null,
        merke: 'Textaufgabe:\nRechnung aufschreiben.\nDann Schritt für Schritt rechnen.',
        kontrolle: null,
      },
    }
    if (muster === 4) {
      const rest = k - s
      const plusZahl = k + s
      const nennerZahl = [rest, k, plusZahl].includes(b.n) ? -1 : b.n
      return {
        ...basisAufgabe,
        antworten: [{ text: String(rest), feedback: `${F(a)} : ${F(b)} = ${k} Stücke. ${k} − ${s} = ${rest}.` }],
        zahl: {
          wert: rest,
          gesamt: k,
          nenner: nennerZahl,
          restZahl: plusZahl,
          rueck: {
            gesamt: `Das sind alle Stücke am Anfang. Es fehlt der zweite Schritt: minus ${s}.`,
            nenner: 'Das ist der Nenner. Rechne zuerst, wie viele Stücke es sind.',
            rest: 'Verbraucht heisst minus, nicht plus.',
            sonst: `Erst ${F(a)} : ${F(b)}, dann minus ${s}.`,
          },
        },
      }
    }
    return {
      ...basisAufgabe,
      antworten: [{ text: F(ende), feedback: muster === 2 ? `${teil1}.` : `${muster === 1 ? teil1 + '. ' : ''}${muster === 1 ? `Dann ${teil2} = ${F(ende)}.` : `${teil1}. Übrig: ${teil2} = ${F(ende)}.`}` }],
      eingabe: {
        zaehler: ende.z,
        nenner: ende.n,
        rueck: {
          vertauscht: 'Fast! Der Zähler steht oben, der Nenner unten.',
          nenner: 'Der Zähler stimmt. Prüfe den Nenner im letzten Schritt.',
          zaehler: 'Der Nenner stimmt. Prüfe die Reihenfolge der Rechnung.',
          beide: 'Rechne in zwei Schritten. Schreibe jeden Schritt auf.',
          gleichwertig: 'Kürze noch: Zähler und Nenner durch dieselbe Zahl.',
        },
      },
    }
  })
}

/**
 * Vorlage «Bruch, Dezimalzahl und Prozent» (Brüche, Stufe 7, Lernziel l7-prozent, Auswahl).
 * Drei Fragearten à 20 Aufgaben: Bruch → Dezimalzahl und Prozent, Prozent → Bruch, Dezimalzahl → Bruch.
 * Nenner nur 2, 4, 5, 10, 20, 25, 50 (teilen 100). Falsche Antworten haben nie den gleichen Wert wie die richtige.
 */
export function bruchDezimalProzentAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const komma = (p: number) => String(p / 100)
  const brueche: { z: number; n: number }[] = []
  for (const n of [2, 4, 5, 10, 20, 25, 50]) for (let z = 1; z < n; z++) if (teilerGgt(z, n) === 1) brueche.push({ z, n })
  const pick = (art: number) => {
    const sortiert = [...brueche].sort((x, y) => ((x.z * 7 + x.n * 3 + art * 5) % 23) - ((y.z * 7 + y.n * 3 + art * 5) % 23))
    return streuen(sortiert, 20)
  }
  const waehle = <T extends { text: string }>(richtig: string, kandidaten: T[], idx: number): T[] => {
    const gesehen = new Set<string>([richtig])
    const eindeutig = kandidaten.filter((x) => !gesehen.has(x.text) && gesehen.add(x.text))
    return eindeutig.map((_, k) => eindeutig[(k + idx) % eindeutig.length]).slice(0, 3)
  }
  const aufgaben: Aufgabe[] = []
  // A: Bruch → Dezimalzahl und Prozent
  pick(0).forEach(({ z, n }, idx) => {
    const f = 100 / n
    const p = z * f
    const richtig = `${p} % = ${komma(p)}`
    const falsch = waehle(richtig, [
      { text: `${z} % = ${komma(z)}`, feedback: `Erweitere ${bruch(z, n)} auf den Nenner 100.` },
      { text: `${p} % = ${String(p / 10)}`, feedback: `${p} % sind 0.${p < 10 ? '0' : ''}${p}.` },
      { text: `${n} % = ${komma(n)}`, feedback: 'Erweitere auf den Nenner 100.' },
      { text: `${100 - p} % = ${komma(100 - p)}`, feedback: `Gefragt ist ${bruch(z, n)}, nicht der Rest bis 100.` },
    ], idx)
    aufgaben.push({
      id: `bruch-dezimal-prozent-a-${z}-${n}`,
      vorlage: 'bruch-dezimal-prozent',
      schwierigkeit: n <= 5 || n === 10 ? 1 : 2,
      themaId,
      stufe,
      frage: `Wie viel Prozent und welche Dezimalzahl ist ${bruch(z, n)}?`,
      bild: null,
      antworten: [{ text: richtig, feedback: `${bruch(z, n)} = ${bruch(p, 100)} = ${p} % = ${komma(p)}.` }, ...falsch],
      richtig: 0,
      mischen: true,
      hinweise: [`Erweitere ${bruch(z, n)} so, dass unten 100 steht.`, `${n} · ${f} = 100. Multipliziere auch den Zähler mit ${f}.`, `${z} · ${f} = ${p}. Also ${bruch(p, 100)}.`],
      erklaerung: {
        schritte: [
          { titel: 'Auf Hundertstel erweitern', text: `Prozent heisst Hundertstel.\nErweitere ${bruch(z, n)} auf 100.`, bild: null, erweitern: { art: 'keine', n, k: z, f, phase: 'zaehler' } },
          { titel: `${p} Prozent`, text: `${bruch(p, 100)} = ${p} % = ${komma(p)}`, bild: null, rechnen: { szene: 'prozent', a: { z: p, n: 100 } } },
        ],
        merkeBild: null,
        merkeRechnen: { szene: 'prozent', a: { z: 75, n: 100 }, ruhig: true },
        merke: 'Prozent heisst Hundertstel.\n{75|100} = 75 % = 0.75.',
        kontrolle: null,
      },
    })
  })
  // B: Prozent → Bruch (gekürzt)
  pick(1).forEach(({ z, n }, idx) => {
    const f = 100 / n
    const p = z * f
    const richtig = bruch(z, n)
    const kand = [
      { text: bruch(p, 10), feedback: `Der Nenner ist 100.` },
      { text: bruch(1, p), feedback: `Der Zähler ist ${p}.` },
      { text: bruch(100, p), feedback: `Zähler und Nenner sind vertauscht.` },
      { text: bruch(p, 1000), feedback: `Der Nenner ist 100, nicht 1000.` },
      { text: bruch(z + 1, n), feedback: `Schreibe ${bruch(p, 100)} und kürze.` },
    ]
    const falsch = waehle(richtig, kand, idx)
    aufgaben.push({
      id: `bruch-dezimal-prozent-b-${z}-${n}`,
      vorlage: 'bruch-dezimal-prozent',
      schwierigkeit: n <= 5 || n === 10 ? 1 : 2,
      themaId,
      stufe,
      frage: `Schreibe ${p} % als Bruch. Kürze so weit wie möglich.`,
      bild: null,
      antworten: [{ text: richtig, feedback: `${p} % = ${bruch(p, 100)}. Gekürzt mit ${f}: ${bruch(z, n)}.` }, ...falsch],
      richtig: 0,
      mischen: true,
      hinweise: [`${p} % heisst ${p} Hundertstel.`, `Schreibe ${bruch(p, 100)}.`, `Kürze ${bruch(p, 100)} mit ${f}.`],
      erklaerung: {
        schritte: [
          { titel: `${p} Prozent`, text: `${p} % = ${bruch(p, 100)}`, bild: null, rechnen: { szene: 'prozent', a: { z: p, n: 100 } } },
          { titel: 'Kürzen', text: `Kürze so weit wie möglich.\n${bruch(p, 100)} = ${bruch(z, n)}`, bild: null, erweitern: { art: 'keine', n, k: z, f, kuerzen: true, phase: 'zaehler' } },
        ],
        merkeBild: null,
        merkeRechnen: { szene: 'prozent', a: { z: p, n: 100 }, ruhig: true },
        merke: 'Prozent heisst Hundertstel.\n{75|100} = 75 % = 0.75.',
        kontrolle: null,
      },
    })
  })
  // C: Dezimalzahl → Bruch (gekürzt)
  pick(2).forEach(({ z, n }, idx) => {
    const f = 100 / n
    const p = z * f
    const d = komma(p)
    const richtig = bruch(z, n)
    const falsch = waehle(richtig, [
      { text: bruch(p, 10), feedback: `Zwei Stellen nach dem Punkt: Der Nenner ist 100.` },
      { text: bruch(p, 1000), feedback: 'Der Nenner ist 100, nicht 1000.' },
      { text: bruch(1, p), feedback: `Der Zähler ist ${p}. Kürze ${bruch(p, 100)}.` },
      { text: bruch(z + 1, n), feedback: `Schreibe ${bruch(p, 100)} und kürze.` },
    ], idx)
    aufgaben.push({
      id: `bruch-dezimal-prozent-c-${z}-${n}`,
      vorlage: 'bruch-dezimal-prozent',
      schwierigkeit: n <= 5 || n === 10 ? 1 : 2,
      themaId,
      stufe,
      frage: `Schreibe ${d} als Bruch. Kürze so weit wie möglich.`,
      bild: null,
      antworten: [{ text: richtig, feedback: `${d} = ${bruch(p, 100)} = ${bruch(z, n)}.` }, ...falsch],
      richtig: 0,
      mischen: true,
      hinweise: [`Zwei Stellen nach dem Punkt: Hundertstel.`, `${d} = ${bruch(p, 100)}.`, `Kürze ${bruch(p, 100)} mit ${f}.`],
      erklaerung: {
        schritte: [
          { titel: `${d} = ${p} Hundertstel`, text: `${d} = ${bruch(p, 100)}`, bild: null, rechnen: { szene: 'prozent', a: { z: p, n: 100 } } },
          { titel: 'Kürzen', text: `Kürze so weit wie möglich.\n${bruch(p, 100)} = ${bruch(z, n)}`, bild: null, erweitern: { art: 'keine', n, k: z, f, kuerzen: true, phase: 'zaehler' } },
        ],
        merkeBild: null,
        merkeRechnen: { szene: 'prozent', a: { z: p, n: 100 }, ruhig: true },
        merke: 'Prozent heisst Hundertstel.\n{75|100} = 75 % = 0.75.',
        kontrolle: null,
      },
    })
  })
  return aufgaben
}

/**
 * Gibt jeder Aufgabe, deren Merke-Karte nur Text hätte, ein Bild: das stärkste Bild aus den Schritten (ruhig, ohne Animation).
 * Reihenfolge: Rechnung mit Klammern, Umwandeln, Schlüsselwort, Gemischte Zahl, danach die Rechnung selbst.
 */
export function mitMerkeBild(liste: Aufgabe[]): Aufgabe[] {
  const rang = ['ausdruck', 'umwandeln', 'wort', 'gemischt', 'gruppen', 'plus', 'minus', 'mal', 'kehr']
  return liste.map((a) => {
    const e = a.erklaerung
    if (!e || e.merkeBild || e.merkeVergleich || e.merkeZahlenstrahl || e.merkeMenge || e.merkeErweitern || e.merkeKette || e.merkeGleichnenner || e.merkeAddieren || e.merkeRechnen || e.merkeReihe) return a
    const kandidaten = e.schritte.map((s) => s.rechnen).filter((r): r is ErklaerungsRechnen => !!r && rang.includes(r.szene))
    kandidaten.sort((x, y) => rang.indexOf(x.szene) - rang.indexOf(y.szene))
    const r = kandidaten[0]
    if (!r) return a
    const merkeRechnen: ErklaerungsRechnen = r.szene === 'gruppen' && r.a ? { szene: 'gemischt', a: r.a, ruhig: true } : { ...r, ruhig: true }
    return { ...a, erklaerung: { ...e, merkeRechnen } }
  })
}

/** Verständliche Titel für die Erklärungs-Karten (ersetzt allgemeine Titel wie «So geht es» durch das, worum es auf der Karte geht) */
const TITEL_ALLGEMEIN: Record<string, string> = {
  Gleichnennerig: 'Gleiche Nenner',
  'Gemeinsamer Nenner': 'Gleiche Nenner',
  'Schritt 1': 'Zuerst',
  'Schritt 2': 'Dann',
  Fertig: 'Ergebnis',
  'Erstes Kürzen': 'Zuerst kürzen',
  'Weiter kürzen': 'Noch einmal kürzen',
  'Letztes Kürzen': 'Zum letzten Mal kürzen',
  'Die gleiche Zahl': 'Gleiche Zahl gefunden',
  'Stücke weg': 'Stücke abziehen',
  'Das Bild': 'Zuerst das Bild',
}
const TITEL_VORLAGE: Record<string, Record<string, string>> = {
  'bruchteil-gefaerbt': { 'So geht es': 'Den Bruch ablesen' },
  'bruch-zu-bild': { 'So findest du das Bild': 'Das passende Bild finden' },
  'bruch-sprechen': { 'So geht es': 'Wort und Bruch' },
  'bruch-vergleichen': { 'So geht es': 'Welcher ist grösser?' },
  'bruch-vergleichen-zaehler': { 'So geht es': 'Welcher ist grösser?' },
  'bruch-haelfte': { 'So geht es': 'Mehr oder weniger als die Hälfte?' },
  'zahlenstrahl-ablesen': { 'So geht es': 'Auf dem Zahlenstrahl ablesen' },
  'zahlenstrahl-setzen': { 'So geht es': 'Auf dem Zahlenstrahl setzen' },
  'bruch-ordnen': { 'So geht es': 'Der Grösse nach ordnen' },
  'bruch-menge': { 'So geht es': 'Teile einer Menge' },
  'erweitern-zahlen': { 'Der Bruch': 'Erweitern', 'Der Nenner': 'Unten mal', 'Der Zähler': 'Oben mal' },
  'erweitern-eingabe': { 'Der Bruch': 'Erweitern', 'Der Nenner': 'Unten mal', 'Der Zähler': 'Oben mal' },
  'erweitern-ergaenzen': { 'Die Aufgabe': 'Was fehlt?', 'Dasselbe oben': 'Oben dasselbe', 'Dasselbe unten': 'Unten dasselbe' },
  'kuerzen-zahlen': { 'Der Bruch': 'Kürzen', 'Der Nenner': 'Unten geteilt', 'Der Zähler': 'Oben geteilt' },
  gleichwertig: { 'Die Brüche': 'Sind sie gleich?', 'Der Nenner': 'Unten prüfen', 'Der Zähler': 'Oben prüfen' },
  'kuerzen-maximal': { 'Die Aufgabe': 'Der Bruch' },
  'kuerzen-eingabe': { 'Die Aufgabe': 'Der Bruch' },
  'ergebnis-kuerzen': { 'Der Nenner': 'Unten geteilt', 'Der Zähler': 'Oben geteilt' },
  'addieren-bild': { 'Zwei Brüche': 'Gleiche Nenner' },
  'addieren-eingabe': { 'Zwei Brüche': 'Gleiche Nenner' },
  'subtrahieren-bild': { 'Der Anfang': 'Gleiche Nenner' },
  'subtrahieren-eingabe': { 'Der Anfang': 'Gleiche Nenner' },
}
export function titelPolieren(liste: Aufgabe[]): Aufgabe[] {
  return liste.map((a) => {
    const e = a.erklaerung
    if (!e || e.schritte.length === 0) return a
    const eigene = TITEL_VORLAGE[a.vorlage ?? ''] ?? {}
    const neu = (t: string) => eigene[t] ?? (/^\p{Lu}\p{L}* isst$/u.test(t) ? 'Davon wird gegessen' : TITEL_ALLGEMEIN[t]) ?? t
    return { ...a, erklaerung: { ...e, schritte: e.schritte.map((s) => ({ ...s, titel: neu(s.titel) })) } }
  })
}


/* ------------------------------------------------------------------------------------------------
   Terme und Gleichungen, Stufe 3: Terme berechnen
   ------------------------------------------------------------------------------------------------ */

/** Rechenmaschine als Bild: links geht x hinein, in der Mitte steht der Term, rechts kommt das Fragezeichen heraus */
function termMaschineSvg(term: string, x: number): string {
  const kasten = (px: number, w: number, text: string, farbe: string, schrift: number, textFarbe: string) =>
    `<rect x="${px}" y="40" width="${w}" height="60" rx="12" fill="${farbe}" stroke="#26324a" stroke-width="3"/><text x="${px + w / 2}" y="${70 + schrift * 0.35}" text-anchor="middle" font-family="sans-serif" font-size="${schrift}" font-weight="700" fill="${textFarbe}">${text}</text>`
  const pfeil = (px: number) => `<path d="M${px} 70 H${px + 30} M${px + 22} 62 L${px + 30} 70 L${px + 22} 78" fill="none" stroke="#26324a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 140" width="460" height="140" shape-rendering="geometricPrecision">${kasten(10, 100, `x = ${x}`, '#ffd9a0', 26, '#26324a')}${pfeil(114)}${kasten(150, 160, term, '#ffffff', 26, '#26324a')}${pfeil(314)}${kasten(350, 100, '?', '#d7e3f5', 34, '#26324a')}</svg>`
}

/**
 * Vorlage «Term berechnen» (Terme und Gleichungen, Stufe 3, Lernziel tg3-berechnen).
 * «Wie viel ist x + 4, wenn x = 3 ist?» Sieben Termformen: x + a, x − a, a + x, a − x, a · x, x : a, a : x.
 * 48 Aufgaben in drei Schwierigkeiten (12 leicht, 20 mittel, 16 schwer). Ein Teil ist Auswahl (4 Antworten), der Rest wird eingetippt.
 * Mal vor Plus und Minus kommt hier nicht vor (eigene Vorlage «Reihenfolge»).
 */
export function termBerechnenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type Typ = 'plus' | 'minus' | 'plusV' | 'minusV' | 'mal' | 'geteilt' | 'geteiltV'
  type Fall = { typ: Typ; a: number; b: number; x: number; schwer: Schwierigkeit; eintippen: boolean }
  const faelle: Fall[] = []
  /** Liste von [a, x]; «eintippen»: ab dem wievielten Eintrag eingetippt wird */
  const nimm = (typ: Typ, schwer: Schwierigkeit, liste: [number, number][], eintippenAb = 99) =>
    liste.forEach(([a, x], i) => faelle.push({ typ, a, b: 0, x, schwer, eintippen: i >= eintippenAb }))
  /* leicht: 12, alle zum Auswählen */
  nimm('plus', 1, [[4, 3], [2, 5], [3, 8], [5, 7]])
  nimm('minus', 1, [[2, 6], [4, 9], [3, 10], [5, 8]])
  nimm('mal', 1, [[2, 4], [3, 5], [5, 3], [4, 6]])
  /* mittel: 20, die Hälfte getippt */
  nimm('plusV', 2, [[15, 7], [12, 9], [25, 13], [18, 6]], 2)
  nimm('minusV', 2, [[20, 7], [30, 12], [25, 9], [18, 5]], 2)
  nimm('geteilt', 2, [[4, 24], [5, 45], [6, 48], [8, 32]], 2)
  nimm('plus', 2, [[9, 17], [13, 24]], 1)
  nimm('minus', 2, [[8, 23], [14, 31]], 1)
  nimm('mal', 2, [[7, 8], [6, 12], [9, 7], [8, 11]], 2)
  /* schwer: 16, meist getippt */
  nimm('plus', 3, [[27, 64], [39, 85]], 1)
  nimm('minus', 3, [[47, 92], [38, 75]], 1)
  nimm('plusV', 3, [[46, 57], [38, 64]], 1)
  nimm('minusV', 3, [[100, 37], [80, 45]], 1)
  nimm('mal', 3, [[12, 15], [25, 8]], 1)
  nimm('geteilt', 3, [[12, 96], [7, 84], [15, 75]], 1)
  nimm('geteiltV', 3, [[96, 8], [72, 12], [60, 15]], 1)

  const text = (f: Fall): string => {
    const { a } = f
    switch (f.typ) {
      case 'plus': return `x + ${a}`
      case 'minus': return `x − ${a}`
      case 'plusV': return `${a} + x`
      case 'minusV': return `${a} − x`
      case 'mal': return `${a} · x`
      case 'geteilt': return `x : ${a}`
      default: return `${a} : x`
    }
  }
  const wert = (f: Fall): number => {
    const { a, x } = f
    switch (f.typ) {
      case 'plus': case 'plusV': return x + a
      case 'minus': return x - a
      case 'minusV': return a - x
      case 'mal': return a * x
      case 'geteilt': return x / a
      default: return a / x
    }
  }
  const mitZahl = (f: Fall) => text(f).replace('x', String(f.x))
  const nebeneinander = (p: number, q: number) => Number(`${p}${q}`)

  /** Typische Fehler: Zahl und Rückmeldung dazu */
  const fehler = (f: Fall): { zahl: number; feedback: string }[] => {
    const { a, x } = f
    const t = mitZahl(f)
    switch (f.typ) {
      case 'plus':
        return [{ zahl: x * a, feedback: `Hier steht ein Plus, kein Mal: ${t}.` }, { zahl: nebeneinander(x, a), feedback: `Die Zahlen werden nicht nebeneinander geschrieben. Rechne ${t}.` }, { zahl: Math.abs(x - a), feedback: `Hier steht ein Plus, kein Minus: ${t}.` }]
      case 'plusV':
        return [{ zahl: a * x, feedback: `Hier steht ein Plus, kein Mal: ${t}.` }, { zahl: nebeneinander(a, x), feedback: `Die Zahlen werden nicht nebeneinander geschrieben. Rechne ${t}.` }, { zahl: Math.abs(a - x), feedback: `Hier steht ein Plus, kein Minus: ${t}.` }]
      case 'minus':
        return [{ zahl: x + a, feedback: `Hier steht ein Minus, kein Plus: ${t}.` }, { zahl: a - x > 0 ? a - x : x * a, feedback: a - x > 0 ? `Zuerst kommt x, dann wird ${a} weggenommen: ${t}.` : `Hier steht ein Minus, kein Mal: ${t}.` }, { zahl: nebeneinander(x, a), feedback: `Die Zahlen werden nicht nebeneinander geschrieben. Rechne ${t}.` }]
      case 'minusV':
        return [{ zahl: a + x, feedback: `Hier steht ein Minus, kein Plus: ${t}.` }, { zahl: x - a > 0 ? x - a : a * x, feedback: x - a > 0 ? `Zuerst kommt ${a}, davon wird x weggenommen: ${t}.` : `Hier steht ein Minus, kein Mal: ${t}.` }, { zahl: nebeneinander(a, x), feedback: `Die Zahlen werden nicht nebeneinander geschrieben. Rechne ${t}.` }]
      case 'mal':
        return [{ zahl: a + x, feedback: `Zwischen ${a} und x steht ein Mal: ${t}.` }, { zahl: nebeneinander(a, x), feedback: `Mal heisst nicht nebeneinander schreiben. Rechne ${t}.` }, { zahl: Math.abs(x - a), feedback: `Zwischen ${a} und x steht ein Mal, kein Minus: ${t}.` }]
      case 'geteilt':
        return [{ zahl: x - a, feedback: `Hier steht ein Geteilt, kein Minus: ${t}.` }, { zahl: x * a, feedback: `Hier steht ein Geteilt, kein Mal: ${t}.` }, { zahl: x + a, feedback: `Hier steht ein Geteilt, kein Plus: ${t}.` }]
      default:
        return [{ zahl: Math.abs(a - x), feedback: `Hier steht ein Geteilt, kein Minus: ${t}.` }, { zahl: a * x, feedback: `Hier steht ein Geteilt, kein Mal: ${t}.` }, { zahl: a + x, feedback: `Hier steht ein Geteilt, kein Plus: ${t}.` }]
    }
  }

  const erklaerung = (f: Fall): Aufgabe['erklaerung'] => {
    const m = (phase: 'platzhalter' | 'einsetzen' | 'rechnen') => ({ typ: f.typ, a: f.a, b: f.b, x: f.x, phase })
    return {
      schritte: [
        { titel: 'x ist ein Platzhalter', text: 'x steht für eine Zahl.\nWelche Zahl, wird dir gesagt.', bild: null, maschine: m('platzhalter') },
        { titel: 'Zahl einsetzen', text: `Es heisst x = ${f.x}.\nSchreibe ${f.x} dorthin, wo x steht.\nAlles andere bleibt.`, bild: null, maschine: m('einsetzen') },
        { titel: 'Ausrechnen', text: `Jetzt ist es eine normale Rechnung:\n${mitZahl(f)} = ${wert(f)}`, bild: null, maschine: m('rechnen') },
      ],
      merkeTitel: 'Merke dir',
      merkeBild: null,
      merkeMaschine: m('rechnen'),
      merke: '1. x durch die Zahl ersetzen.\n2. Alles andere abschreiben.\n3. Ausrechnen.',
      kontrolle: null,
    }
  }

  const hinweise = (f: Fall): string[] => [`Ersetze x durch ${f.x}.`, `Schreibe ${f.x} dorthin, wo x steht: ${mitZahl(f)}.`, `Die Lösung ist ${wert(f)}.`]

  return faelle.map((f) => {
    const richtig = wert(f)
    const falsche: { zahl: number; feedback: string }[] = []
    for (const e of fehler(f)) if (Number.isInteger(e.zahl) && e.zahl !== richtig && e.zahl > 0 && !falsche.some((z) => z.zahl === e.zahl)) falsche.push(e)
    for (let d = 1; falsche.length < 3; d++) {
      for (const z of [richtig + d, richtig - d]) {
        if (falsche.length < 3 && z > 0 && z !== richtig && !falsche.some((e) => e.zahl === z)) falsche.push({ zahl: z, feedback: `Rechne genau: ${mitZahl(f)}.` })
      }
    }
    const antwort = { text: String(richtig), feedback: `${mitZahl(f)} = ${richtig}.` }
    const gemeinsam = {
      id: `term-berechnen-${f.typ}-${f.a}-${f.x}${f.eintippen ? '-e' : ''}`,
      vorlage: 'term-berechnen',
      schwierigkeit: f.schwer,
      themaId,
      stufe,
      frage: `Gegeben ist der Term ${text(f)}. Wie gross ist sein Wert, wenn x = ${f.x} ist?`,
      bild: { svg: termMaschineSvg(text(f), f.x), alt: `Eine Rechenmaschine: Die Zahl ${f.x} geht für x hinein, der Term ${text(f)} wird gerechnet, heraus kommt die gesuchte Zahl.` },
      hinweise: hinweise(f),
      erklaerung: erklaerung(f),
    }
    if (f.eintippen) {
      return {
        ...gemeinsam,
        antworten: [antwort],
        richtig: 0,
        mischen: false,
        zahl: {
          wert: richtig,
          gesamt: -1,
          nenner: -1,
          restZahl: -1,
          etikett: 'Ergebnis:',
          stellen: 3,
          fehler: falsche.map((e) => ({ wert: e.zahl, text: e.feedback })),
          rueck: { gesamt: '', nenner: '', rest: '', sonst: `Schreibe ${f.x} dorthin, wo x steht: ${mitZahl(f)}. Rechne genau.` },
        },
      }
    }
    return { ...gemeinsam, antworten: [antwort, ...falsche.slice(0, 3).map((e) => ({ text: String(e.zahl), feedback: e.feedback }))], richtig: 0, mischen: true }
  })
}

/**
 * Vorlage «Term aufstellen» (Terme und Gleichungen, Stufe 3, Lernziel tg3-aufstellen, Multiple Choice, ohne Bild).
 * Eine kurze Geschichte mit x, gesucht ist der passende Term (oder umgekehrt: zum Term die passende Geschichte).
 * 54 Aufgaben: 12 leicht (x + a, x − a, a · x), 20 mittel (a + x, a − x, x : a, a : x, 6 umgekehrte), 22 schwer (a · x + b, a · x − b, 6 umgekehrte).
 */
export function termAufstellenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type Art = 'plus' | 'minus' | 'mal' | 'plusV' | 'minusV' | 'geteilt' | 'geteiltV' | 'malPlus' | 'malMinus'
  type Antwort = { text: string; feedback: string }
  type Fall = { id: string; schwer: Schwierigkeit; frage: string; richtig: Antwort; falsch: Antwort[]; hinweise: string[]; erklaerung: Aufgabe['erklaerung'] }
  const faelle: Fall[] = []

  const term = (art: Art, n: number, b = 0): string => {
    switch (art) {
      case 'plus': return `x + ${n}`
      case 'minus': return `x − ${n}`
      case 'mal': return `${n} · x`
      case 'plusV': return `${n} + x`
      case 'minusV': return `${n} − x`
      case 'geteilt': return `x : ${n}`
      case 'geteiltV': return `${n} : x`
      case 'malPlus': return `${n} · x + ${b}`
      default: return `${n} · x − ${b}`
    }
  }
  const lesung = (art: Art, n: number, b: number): string => {
    switch (art) {
      case 'plus': return `x, dazu kommen ${n}.`
      case 'minus': return `x, davon gehen ${n} weg.`
      case 'mal': return `${n}, und das x Mal.`
      case 'plusV': return `Am Anfang ${n}, dazu kommen x.`
      case 'minusV': return `Am Anfang ${n}, davon gehen x weg.`
      case 'geteilt': return `x wird gerecht auf ${n} verteilt.`
      case 'geteiltV': return `${n} werden gerecht auf x verteilt.`
      case 'malPlus': return `${n} Mal x, dazu kommen ${b}.`
      default: return `${n} Mal x, davon gehen ${b} weg.`
    }
  }
  const zeichenText = (art: Art): string => {
    switch (art) {
      case 'plus': case 'plusV': return 'Plus heisst: etwas kommt dazu.'
      case 'minus': case 'minusV': return 'Minus heisst: etwas geht weg.'
      case 'mal': return 'Mal heisst: gleich viel, mehrmals.'
      case 'geteilt': case 'geteiltV': return 'Geteilt heisst: gerecht verteilen.'
      case 'malPlus': return 'Mal heisst gleich viel, mehrmals. Dann kommt etwas dazu.'
      default: return 'Mal heisst gleich viel, mehrmals. Dann geht etwas weg.'
    }
  }
  const richtigText = (art: Art, n: number, b: number): string => {
    const t = term(art, n, b)
    switch (art) {
      case 'plus': return `Richtig! Am Anfang sind es x. Dann kommen ${n} dazu: ${t}.`
      case 'minus': return `Richtig! Am Anfang sind es x. Davon gehen ${n} weg: ${t}.`
      case 'mal': return `Richtig! Es sind x Mal gleich viel, jedes Mal ${n}: ${t}.`
      case 'plusV': return `Richtig! Am Anfang sind es ${n}. Dazu kommen x: ${t}.`
      case 'minusV': return `Richtig! Am Anfang sind es ${n}. Davon gehen x weg: ${t}.`
      case 'geteilt': return `Richtig! Verteilt wird x, es steht zuerst: ${t}.`
      case 'geteiltV': return `Richtig! Verteilt werden ${n}, es steht zuerst: ${t}.`
      case 'malPlus': return `Richtig! Zuerst ${n} Mal x, dann kommen ${b} dazu: ${t}.`
      default: return `Richtig! Zuerst ${n} Mal x, dann gehen ${b} weg: ${t}.`
    }
  }
  /** Falsche Terme mit Rückmeldung */
  const falscheTerme = (art: Art, n: number, b: number): Antwort[] => {
    const a = (text: string, feedback: string) => ({ text, feedback })
    switch (art) {
      case 'plus': return [a(`x − ${n}`, `Es kommen ${n} dazu. Dazu heisst mehr, also plus.`), a(`${n} − x`, `Am Anfang sind es x. Dann kommen ${n} dazu: x + ${n}.`), a(`${n} · x`, `Mal heisst: gleich viel, mehrmals. Hier kommen einfach ${n} dazu.`)]
      case 'minus': return [a(`x + ${n}`, `Es geht etwas weg. Weg heisst weniger, also minus.`), a(`${n} − x`, `Am Anfang sind es x. Davon gehen ${n} weg: x − ${n}.`), a(`${n} · x`, `Mal heisst: gleich viel, mehrmals. Hier gehen ${n} weg.`)]
      case 'mal': return [a(`${n} + x`, `Es ist x Mal gleich viel. Das heisst mal, nicht plus: ${n} · x.`), a(`x − ${n}`, `Hier geht nichts weg. Es ist x Mal gleich viel: ${n} · x.`), a(`${n} − x`, `Hier wird nichts abgezogen. Es ist x Mal gleich viel: ${n} · x.`)]
      case 'plusV': return [a(`${n} − x`, `Es kommt etwas dazu. Dazu heisst mehr, also plus.`), a(`x − ${n}`, `Es kommt etwas dazu, es geht nichts weg: plus.`), a(`${n} · x`, `Mal heisst: gleich viel, mehrmals. Hier kommt x einfach dazu.`)]
      case 'minusV': return [a(`x − ${n}`, `Am Anfang sind es ${n}. Davon geht x weg: ${n} − x. Die Reihenfolge ist wichtig.`), a(`${n} + x`, `Es geht etwas weg. Weg heisst weniger, also minus.`), a(`${n} · x`, `Mal heisst: gleich viel, mehrmals. Hier geht x weg.`)]
      case 'geteilt': return [a(`${n} : x`, `Verteilt wird x. Es steht zuerst: x : ${n}.`), a(`x − ${n}`, `Es wird gerecht verteilt. Das ist geteilt, nicht minus.`), a(`${n} · x`, `Verteilen heisst teilen, nicht mal.`)]
      case 'geteiltV': return [a(`x : ${n}`, `Verteilt werden ${n}. Es steht zuerst: ${n} : x.`), a(`${n} − x`, `Es wird gerecht verteilt. Das ist geteilt, nicht minus.`), a(`${n} · x`, `Verteilen heisst teilen, nicht mal.`)]
      case 'malPlus': return [a(`${n} · x − ${b}`, `Es kommen ${b} dazu, es geht nichts weg: plus.`), a(`${n} · ${b} + x`, `x gehört zum Mal: ${n} · x. Dann kommen ${b} dazu.`), a(`${n} + x + ${b}`, `Es wird x Mal ${n} gerechnet: ${n} · x.`)]
      default: return [a(`${n} · x + ${b}`, `Es geht etwas weg, also minus.`), a(`${n} · ${b} − x`, `x gehört zum Mal: ${n} · x. Dann gehen ${b} weg.`), a(`${n} + x − ${b}`, `Es wird x Mal ${n} gerechnet: ${n} · x.`)]
    }
  }
  const merkeText = 'Frage dich: Was passiert?\nDann wählst du das Zeichen. Was zuerst da ist, steht zuerst.'

  /** Geschichte → Term */
  const vorwaerts = (id: string, schwer: Schwierigkeit, art: Art, n: number, b: number, satz: string, frage: string, xIst: string) => {
    const t = term(art, n, b)
    const g = (phase: 'x' | 'was' | 'term' | 'merke') => ({ art, n, b: b || undefined, phase })
    const was =
      art === 'plus' ? `Es kommen ${n} dazu.\nDas heisst mehr: plus.`
      : art === 'minus' ? `Es gehen ${n} weg.\nDas heisst weniger: minus.`
      : art === 'mal' ? `Immer ${n}, und das x Mal.\nDas heisst mehrfach: mal.`
      : art === 'plusV' ? `Am Anfang sind es ${n}.\nDazu kommen x.\nDas heisst mehr: plus.`
      : art === 'minusV' ? `Am Anfang sind es ${n}.\nDavon gehen x weg.\nDas heisst weniger: minus.`
      : art === 'geteilt' ? `x wird gerecht auf ${n} verteilt.\nDas heisst teilen: geteilt.`
      : art === 'geteiltV' ? `${n} wird gerecht auf x verteilt.\nDas heisst teilen: geteilt.`
      : art === 'malPlus' ? `Zuerst: ${n} Mal x.\nDann kommen ${b} dazu.`
      : `Zuerst: ${n} Mal x.\nDann gehen ${b} weg.`
    faelle.push({
      id,
      schwer,
      frage: `${satz} ${frage}`,
      richtig: { text: t, feedback: richtigText(art, n, b) },
      falsch: falscheTerme(art, n, b),
      hinweise: ['Wofür steht x? Für die Zahl, die wir nicht kennen.', art === 'malPlus' || art === 'malMinus' ? 'Was passiert zuerst, was danach?' : 'Was passiert: mehr, weniger, mehrfach oder verteilen?', `Der Term ist ${t}.`],
      erklaerung: {
        schritte: [
          { titel: 'Was ist x?', text: `x steht für eine Zahl, die wir nicht kennen.\nHier: ${xIst}.`, bild: null, geschichte: g('x') },
          { titel: 'Was passiert?', text: was, bild: null, geschichte: g('was') },
          { titel: 'Term schreiben', text: `Was zuerst da ist, steht zuerst:\n${t}`, bild: null, geschichte: g('term') },
        ],
        merkeTitel: 'Merke dir',
        merkeBild: null,
        merkeGeschichte: g('merke'),
        merke: merkeText,
        kontrolle: null,
      },
    })
  }

  /** Term → Geschichte */
  type Person = { w: string; p: string }
  const geschichte = (art: Art, n: number, b: number, pe: Person, d: string): string => {
    switch (art) {
      case 'plus': return `${pe.w} hat x ${d}. ${pe.p} bekommt ${n} ${d} dazu.`
      case 'minus': return `${pe.w} hat x ${d}. ${pe.p} gibt ${n} ${d} weg.`
      case 'mal': return `${pe.w} kauft x Packungen. In jeder Packung sind ${n} ${d}.`
      case 'plusV': return `${pe.w} hat ${n} ${d}. ${pe.p} bekommt x ${d} dazu.`
      case 'minusV': return `${pe.w} hat ${n} ${d}. ${pe.p} gibt x ${d} weg.`
      case 'geteilt': return `${pe.w} verteilt x ${d} gerecht auf ${n} Kinder.`
      case 'geteiltV': return `${pe.w} verteilt ${n} ${d} gerecht auf x Kinder.`
      case 'malPlus': return `${pe.w} kauft x Packungen. In jeder Packung sind ${n} ${d}. Dazu bekommt ${pe.p.toLowerCase()} noch ${b} ${d}.`
      default: return `${pe.w} kauft x Packungen. In jeder Packung sind ${n} ${d}. ${pe.p} gibt ${b} ${d} weg.`
    }
  }
  const rueckwaerts = (id: string, schwer: Schwierigkeit, art: Art, n: number, b: number, falschArten: Art[], pe: Person, d: string) => {
    const t = term(art, n, b)
    const g = (phase: 'was' | 'term' | 'merke') => ({ art, n, b: b || undefined, phase })
    const richtig = geschichte(art, n, b, pe, d)
    faelle.push({
      id,
      schwer,
      frage: `Gegeben ist der Term ${t}. Welche Geschichte passt dazu?`,
      richtig: { text: richtig, feedback: `${lesung(art, n, b)} Das passt zu ${t}.` },
      falsch: falschArten.map((fa) => ({ text: geschichte(fa, n, b, pe, d), feedback: `Diese Geschichte passt zum Term ${term(fa, n, b)}, nicht zu ${t}.` })),
      hinweise: ['Lies den Term von links nach rechts.', 'Welches Zeichen steht im Term? Was bedeutet es?', `Die Geschichte: ${richtig}`],
      erklaerung: {
        schritte: [
          { titel: 'Den Term lesen', text: `${t} wird von links nach rechts gelesen:\n${lesung(art, n, b)}`, bild: null, geschichte: g('term') },
          { titel: 'Das Zeichen verrät es', text: zeichenText(art), bild: null, geschichte: g('was') },
        ],
        merkeTitel: 'Merke dir',
        merkeBild: null,
        merkeGeschichte: g('merke'),
        merke: merkeText,
        kontrolle: null,
      },
    })
  }

  /* leicht (12) */
  vorwaerts('l1', 1, 'plus', 4, 0, 'Lea hat x Sticker. Sie bekommt 4 Sticker dazu.', 'Welcher Term zeigt, wie viele Sticker sie jetzt hat?', 'wie viele Sticker Lea hat')
  vorwaerts('l2', 1, 'plus', 5, 0, 'Tim hat x Karten. Er bekommt 5 Karten dazu.', 'Welcher Term zeigt, wie viele Karten er jetzt hat?', 'wie viele Karten Tim hat')
  vorwaerts('l3', 1, 'plus', 3, 0, 'Anna hat x Franken. Sie bekommt 3 Franken dazu.', 'Welcher Term zeigt, wie viel Geld sie jetzt hat?', 'wie viel Geld Anna hat')
  vorwaerts('l4', 1, 'plus', 6, 0, 'Noah hat x Murmeln. Er bekommt 6 Murmeln dazu.', 'Welcher Term zeigt, wie viele Murmeln er jetzt hat?', 'wie viele Murmeln Noah hat')
  vorwaerts('l5', 1, 'minus', 3, 0, 'Noah hat x Franken. Er gibt 3 Franken aus.', 'Welcher Term zeigt, wie viel Geld er noch hat?', 'wie viel Geld Noah hat')
  vorwaerts('l6', 1, 'minus', 2, 0, 'Lea hat x Sticker. Sie verschenkt 2 Sticker.', 'Welcher Term zeigt, wie viele Sticker sie noch hat?', 'wie viele Sticker Lea hat')
  vorwaerts('l7', 1, 'minus', 4, 0, 'Tim hat x Äpfel. Er isst 4 Äpfel.', 'Welcher Term zeigt, wie viele Äpfel er noch hat?', 'wie viele Äpfel Tim hat')
  vorwaerts('l8', 1, 'minus', 5, 0, 'Anna hat x Karten. Sie verliert 5 Karten.', 'Welcher Term zeigt, wie viele Karten sie noch hat?', 'wie viele Karten Anna hat')
  vorwaerts('l9', 1, 'mal', 5, 0, 'Eine Packung Stifte kostet 5 Franken. Anna kauft x Packungen.', 'Welcher Term zeigt, wie viel Franken sie bezahlt?', 'wie viele Packungen Anna kauft')
  vorwaerts('l10', 1, 'mal', 3, 0, 'Ein Heft kostet 3 Franken. Tim kauft x Hefte.', 'Welcher Term zeigt, wie viel Franken er bezahlt?', 'wie viele Hefte Tim kauft')
  vorwaerts('l11', 1, 'mal', 4, 0, 'In jeder Schachtel liegen 4 Kugeln. Lea hat x Schachteln.', 'Welcher Term zeigt, wie viele Kugeln es insgesamt sind?', 'wie viele Schachteln Lea hat')
  vorwaerts('l12', 1, 'mal', 6, 0, 'In einem Päckchen sind 6 Sticker. Noah kauft x Päckchen.', 'Welcher Term zeigt, wie viele Sticker er insgesamt hat?', 'wie viele Päckchen Noah kauft')

  /* mittel (14 + 6 umgekehrt) */
  vorwaerts('m1', 2, 'minusV', 20, 0, 'Eine Tafel Schokolade hat 20 Stücke. Lea isst x Stücke.', 'Welcher Term zeigt, wie viele Stücke noch übrig sind?', 'wie viele Stücke Lea isst')
  vorwaerts('m2', 2, 'minusV', 30, 0, 'Tim hat 30 Franken. Er gibt x Franken aus.', 'Welcher Term zeigt, wie viel Geld er noch hat?', 'wie viel Geld Tim ausgibt')
  vorwaerts('m3', 2, 'minusV', 45, 0, 'Ein Bus hat 45 Plätze. Es sitzen x Personen darin.', 'Welcher Term zeigt, wie viele Plätze noch frei sind?', 'wie viele Personen im Bus sitzen')
  vorwaerts('m4', 2, 'minusV', 18, 0, 'Im Korb liegen 18 Äpfel. Mia nimmt x Äpfel heraus.', 'Welcher Term zeigt, wie viele Äpfel noch im Korb liegen?', 'wie viele Äpfel Mia herausnimmt')
  vorwaerts('m5', 2, 'plusV', 12, 0, 'Lea hat 12 Sticker. Sie bekommt x Sticker dazu.', 'Welcher Term zeigt, wie viele Sticker sie dann hat?', 'wie viele Sticker Lea dazubekommt')
  vorwaerts('m6', 2, 'plusV', 25, 0, 'Ben hat 25 Franken gespart. Er bekommt x Franken geschenkt.', 'Welcher Term zeigt, wie viel Geld er dann hat?', 'wie viel Geld Ben geschenkt bekommt')
  vorwaerts('m7', 2, 'plusV', 18, 0, 'In der Klasse sind 18 Kinder. Es kommen x neue Kinder dazu.', 'Welcher Term zeigt, wie viele Kinder es dann sind?', 'wie viele neue Kinder dazukommen')
  vorwaerts('m8', 2, 'geteilt', 4, 0, 'x Franken werden gerecht auf 4 Kinder verteilt.', 'Welcher Term zeigt, wie viel Franken jedes Kind bekommt?', 'wie viele Franken verteilt werden')
  vorwaerts('m9', 2, 'geteilt', 5, 0, 'x Bonbons werden gerecht auf 5 Kinder verteilt.', 'Welcher Term zeigt, wie viele Bonbons jedes Kind bekommt?', 'wie viele Bonbons verteilt werden')
  vorwaerts('m10', 2, 'geteilt', 3, 0, 'Eine Schnur ist x Meter lang. Sie wird in 3 gleich lange Stücke geschnitten.', 'Welcher Term zeigt, wie lang ein Stück ist?', 'wie viele Meter die Schnur lang ist')
  vorwaerts('m11', 2, 'geteilt', 6, 0, 'x Kinder stehen in 6 gleich grossen Gruppen.', 'Welcher Term zeigt, wie viele Kinder in einer Gruppe stehen?', 'wie viele Kinder es sind')
  vorwaerts('m12', 2, 'geteiltV', 24, 0, '24 Äpfel werden gerecht auf x Kinder verteilt.', 'Welcher Term zeigt, wie viele Äpfel jedes Kind bekommt?', 'wie viele Kinder es sind')
  vorwaerts('m13', 2, 'geteiltV', 36, 0, '36 Franken werden gerecht auf x Kinder verteilt.', 'Welcher Term zeigt, wie viel Franken jedes Kind bekommt?', 'wie viele Kinder es sind')
  vorwaerts('m14', 2, 'geteiltV', 20, 0, 'Ein Seil ist 20 Meter lang. Es wird in x gleich lange Stücke geschnitten.', 'Welcher Term zeigt, wie lang ein Stück ist?', 'wie viele Stücke es werden')
  const lea = { w: 'Lea', p: 'Sie' }, tim = { w: 'Tim', p: 'Er' }, anna = { w: 'Anna', p: 'Sie' }, noah = { w: 'Noah', p: 'Er' }, mia = { w: 'Mia', p: 'Sie' }, ben = { w: 'Ben', p: 'Er' }
  rueckwaerts('mr1', 2, 'minusV', 20, 0, ['minus', 'plusV', 'geteiltV'], lea, 'Sticker')
  rueckwaerts('mr2', 2, 'geteilt', 4, 0, ['geteiltV', 'minus', 'mal'], anna, 'Murmeln')
  rueckwaerts('mr3', 2, 'plusV', 12, 0, ['minusV', 'mal', 'geteiltV'], ben, 'Karten')
  rueckwaerts('mr4', 2, 'geteiltV', 24, 0, ['geteilt', 'minusV', 'mal'], mia, 'Äpfel')
  rueckwaerts('mr5', 2, 'minusV', 15, 0, ['minus', 'plusV', 'mal'], tim, 'Bonbons')
  rueckwaerts('mr6', 2, 'geteilt', 5, 0, ['geteiltV', 'minus', 'plusV'], noah, 'Bücher')

  /* schwer (16 + 6 umgekehrt) */
  const heft = [
    { s: 'Heft', p: 'Hefte', extra: 'eine Mappe' },
    { s: 'Ticket', p: 'Tickets', extra: 'ein Getränk' },
    { s: 'Ball', p: 'Bälle', extra: 'ein Seil' },
    { s: 'Buch', p: 'Bücher', extra: 'ein Lesezeichen' },
  ]
  const namen = [lea, tim, anna, noah, mia, ben]
  ;([[3, 2], [5, 4], [4, 1], [6, 3]] as [number, number][]).forEach(([a, b], i) => {
    const h = heft[i], pe = namen[i]
    vorwaerts(`s${i + 1}`, 3, 'malPlus', a, b, `Ein ${h.s} kostet ${a} Franken. ${pe.w} kauft x ${h.p} und ${h.extra} für ${b} Franken.`, `Welcher Term zeigt, wie viel Franken ${pe.p.toLowerCase()} bezahlt?`, `wie viele ${h.p} ${pe.w} kauft`)
  })
  vorwaerts('s5', 3, 'malPlus', 4, 5, 'Lea kauft x Päckchen mit je 4 Stickern. Sie hat schon 5 Sticker.', 'Welcher Term zeigt, wie viele Sticker sie dann hat?', 'wie viele Päckchen Lea kauft')
  vorwaerts('s6', 3, 'malPlus', 6, 2, 'Tim kauft x Packungen mit je 6 Murmeln. Er hat schon 2 Murmeln.', 'Welcher Term zeigt, wie viele Murmeln er dann hat?', 'wie viele Packungen Tim kauft')
  vorwaerts('s7', 3, 'malPlus', 2, 5, 'Eine Taxifahrt kostet 5 Franken Grundpreis und 2 Franken pro Kilometer. Es werden x Kilometer gefahren.', 'Welcher Term zeigt, wie viel Franken die Fahrt kostet?', 'wie viele Kilometer gefahren werden')
  vorwaerts('s8', 3, 'malPlus', 3, 4, 'Ein Mietvelo kostet 4 Franken Grundpreis und 3 Franken pro Stunde. Anna fährt x Stunden.', 'Welcher Term zeigt, wie viel Franken sie bezahlt?', 'wie viele Stunden Anna fährt')
  ;([[2, 1], [5, 2], [4, 3], [3, 2]] as [number, number][]).forEach(([a, b], i) => {
    const h = heft[(i + 1) % 4], pe = namen[(i + 2) % 6]
    vorwaerts(`s${9 + i}`, 3, 'malMinus', a, b, `Ein ${h.s} kostet ${a} Franken. ${pe.w} kauft x ${h.p} und bekommt ${b} Franken Rabatt.`, `Welcher Term zeigt, wie viel Franken ${pe.p.toLowerCase()} bezahlt?`, `wie viele ${h.p} ${pe.w} kauft`)
  })
  vorwaerts('s13', 3, 'malMinus', 6, 2, 'In jeder Packung sind 6 Kekse. Tim kauft x Packungen und isst 2 Kekse.', 'Welcher Term zeigt, wie viele Kekse noch übrig sind?', 'wie viele Packungen Tim kauft')
  vorwaerts('s14', 3, 'malMinus', 8, 3, 'In jeder Schachtel sind 8 Stifte. Lea kauft x Schachteln und verschenkt 3 Stifte.', 'Welcher Term zeigt, wie viele Stifte sie noch hat?', 'wie viele Schachteln Lea kauft')
  vorwaerts('s15', 3, 'malMinus', 5, 4, 'In jedem Beutel sind 5 Kugeln. Noah hat x Beutel und verliert 4 Kugeln.', 'Welcher Term zeigt, wie viele Kugeln er noch hat?', 'wie viele Beutel Noah hat')
  vorwaerts('s16', 3, 'malMinus', 4, 1, 'Auf jedem Tisch stehen 4 Gläser. Es gibt x Tische. Ein Glas ist kaputt.', 'Welcher Term zeigt, wie viele Gläser noch ganz sind?', 'wie viele Tische es gibt')
  rueckwaerts('sr1', 3, 'malPlus', 3, 2, ['malMinus', 'mal', 'plus'], lea, 'Sticker')
  rueckwaerts('sr2', 3, 'malMinus', 4, 2, ['malPlus', 'mal', 'minus'], tim, 'Karten')
  rueckwaerts('sr3', 3, 'malPlus', 5, 4, ['malMinus', 'mal', 'plus'], anna, 'Murmeln')
  rueckwaerts('sr4', 3, 'malMinus', 6, 3, ['malPlus', 'mal', 'minus'], noah, 'Bonbons')
  rueckwaerts('sr5', 3, 'malPlus', 2, 5, ['malMinus', 'mal', 'plus'], mia, 'Äpfel')
  rueckwaerts('sr6', 3, 'malMinus', 3, 2, ['malPlus', 'mal', 'minus'], ben, 'Bücher')

  return faelle.map((f) => ({
    id: `term-aufstellen-${f.id}`,
    vorlage: 'term-aufstellen',
    schwierigkeit: f.schwer,
    themaId,
    stufe,
    frage: f.frage,
    bild: null,
    antworten: [f.richtig, ...f.falsch.slice(0, 3)],
    richtig: 0,
    mischen: true,
    hinweise: f.hinweise,
    erklaerung: f.erklaerung,
  }))
}

/**
 * Vorlage «Den Platzhalter x verstehen» (Terme und Gleichungen, Stufe 3, Lernziel tg3-platzhalter, Multiple Choice).
 * Drei Typen: A «x kommt mehrmals vor» (16), B «Man kennt x nicht» (12), C «Wie ändert sich der Wert, wenn x um 1 wächst?» (10). 38 Aufgaben, ohne Bild.
 */
export function termPlatzhalterAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type Antwort = { text: string; feedback: string }
  type Fall = { id: string; schwer: Schwierigkeit; frage: string; richtig: Antwort; falsch: Antwort[]; hinweise: string[]; erklaerung: Aufgabe['erklaerung'] }
  const faelle: Fall[] = []
  const nebeneinander = (a: number, b: number) => Number(`${a}${b}`)
  const nurPositiv = (liste: { zahl: number; feedback: string }[], richtig: number): Antwort[] => {
    const aus: Antwort[] = []
    for (const e of liste) if (e.zahl > 0 && e.zahl !== richtig && !aus.some((z) => z.text === String(e.zahl))) aus.push({ text: String(e.zahl), feedback: e.feedback })
    for (let d = 1; aus.length < 3; d++) for (const z of [richtig + d, richtig - d]) if (aus.length < 3 && z > 0 && z !== richtig && !aus.some((e) => e.text === String(z))) aus.push({ text: String(z), feedback: 'Ersetze jedes x durch dieselbe Zahl und rechne genau.' })
    return aus.slice(0, 3)
  }

  /* Typ A: x kommt mehrmals vor */
  type ATyp = 'xx' | 'xxx' | 'xxm' | 'xxp' | 'xmx'
  const nimmA = (typ: ATyp, x: number, a = 0) => {
    const term = typ === 'xx' ? 'x + x' : typ === 'xxx' ? 'x + x + x' : typ === 'xxm' ? `x + x − ${a}` : typ === 'xxp' ? `x + x + ${a}` : 'x · x'
    const ersetzt = term.split(' ').map((t) => (t === 'x' ? String(x) : t)).join(' ')
    const richtig = typ === 'xx' ? 2 * x : typ === 'xxx' ? 3 * x : typ === 'xxm' ? 2 * x - a : typ === 'xxp' ? 2 * x + a : x * x
    const liste =
      typ === 'xx'
        ? [{ zahl: nebeneinander(x, x), feedback: `Die Zahlen werden nicht nebeneinander geschrieben. Rechne ${x} + ${x}.` }, { zahl: x, feedback: `Hier steht x zweimal. Beide x sind ${x}: ${x} + ${x}.` }, { zahl: x * x, feedback: `Zwischen den x steht ein Plus, kein Mal: ${x} + ${x}.` }]
        : typ === 'xxx'
          ? [{ zahl: Number(String(x).repeat(3)), feedback: `Die Zahlen werden nicht nebeneinander geschrieben. Rechne ${ersetzt}.` }, { zahl: 2 * x, feedback: `Hier steht x dreimal. Alle drei x sind ${x}: ${ersetzt}.` }, { zahl: x * x * x, feedback: `Zwischen den x steht ein Plus, kein Mal: ${ersetzt}.` }]
          : typ === 'xxm'
            ? [{ zahl: 2 * x + a, feedback: `Hier steht ein Minus, kein Plus: ${ersetzt}.` }, { zahl: x - a, feedback: `Hier steht x zweimal. Beide x sind ${x}: ${ersetzt}.` }, { zahl: nebeneinander(x, x) - a, feedback: `Die Zahlen werden nicht nebeneinander geschrieben. Rechne ${ersetzt}.` }]
            : typ === 'xxp'
              ? [{ zahl: 2 * x - a, feedback: `Hier steht ein Plus, kein Minus: ${ersetzt}.` }, { zahl: x + a, feedback: `Hier steht x zweimal. Beide x sind ${x}: ${ersetzt}.` }, { zahl: nebeneinander(x, x) + a, feedback: `Die Zahlen werden nicht nebeneinander geschrieben. Rechne ${ersetzt}.` }]
              : [{ zahl: 2 * x, feedback: `Zwischen den x steht ein Mal, kein Plus: ${ersetzt}.` }, { zahl: nebeneinander(x, x), feedback: `Die Zahlen werden nicht nebeneinander geschrieben. Rechne ${ersetzt}.` }, { zahl: x, feedback: `Hier steht x zweimal. Beide x sind ${x}: ${ersetzt}.` }]
    const ph = (phase: 'zahl' | 'ersetzt' | 'ergebnis'): ErklaerungsPlatzhalter => ({ term, x, phase, beschriftung: phase === 'zahl' ? 'jedes x steht für eine Zahl' : undefined })
    faelle.push({
      id: `a-${typ}-${x}-${a}`,
      schwer: typ === 'xx' ? 1 : typ === 'xmx' ? 3 : 2,
      frage: `Gegeben ist der Term ${term}. Dabei steht x für ${x}. Wie gross ist der Wert des Terms?`,
      richtig: { text: String(richtig), feedback: `Jedes x ist ${x}: ${ersetzt} = ${richtig}.` },
      falsch: nurPositiv(liste, richtig),
      hinweise: ['Jedes x wird durch dieselbe Zahl ersetzt.', `Schreibe ${ersetzt}.`, `Die Lösung ist ${richtig}.`],
      erklaerung: {
        schritte: [
          { titel: 'x ist eine Zahl', text: 'x steht für eine Zahl.\nIm Term kommt x mehrmals vor.', bild: null, platzhalter: ph('zahl') },
          { titel: 'Jedes x, dieselbe Zahl', text: `Es heisst x = ${x}.\nJedes x wird zu ${x}.`, bild: null, platzhalter: ph('ersetzt') },
          { titel: 'Ausrechnen', text: `Jetzt ist es eine normale Rechnung:\n${ersetzt} = ${richtig}`, bild: null, platzhalter: ph('ergebnis') },
        ],
        merkeTitel: 'Merke dir',
        merkeBild: null,
        merkePlatzhalter: ph('ersetzt'),
        merke: 'Derselbe Buchstabe heisst: dieselbe Zahl.\nErsetze darum jedes x durch die gleiche Zahl.',
        kontrolle: null,
      },
    })
  }
  for (const x of [4, 7, 9]) nimmA('xx', x)
  for (const x of [3, 5, 6]) nimmA('xxx', x)
  for (const [x, a] of [[6, 3], [8, 5], [5, 4]]) nimmA('xxm', x, a)
  for (const [x, a] of [[4, 1], [7, 2], [9, 3]]) nimmA('xxp', x, a)
  for (const x of [3, 4, 5, 6]) nimmA('xmx', x)

  /* Typ B: Man kennt x nicht */
  const kenntNicht = 'Das hängt davon ab, welche Zahl x ist.'
  const nimmB = (term: string, a: number) => {
    const plus = term.includes('+')
    const mal = term.includes('·')
    const wert = (x: number) => (plus ? x + a : mal ? a * x : x - a)
    const kandidaten = [a, 2 * a, a + 1, a + 3, 10, 7, 12, 15]
    const falsch: Antwort[] = []
    for (const z of kandidaten) if (falsch.length < 3 && !falsch.some((e) => e.text === String(z))) falsch.push({ text: String(z), feedback: z === a ? `x ist nicht einfach weg. Man kennt die Zahl für x nicht.` : `Man weiss nicht, welche Zahl x ist. Darum kann man nicht ausrechnen.` })
    const xs = [2, 5, 9]
    const ph = (phase: 'zahl' | 'werte'): ErklaerungsPlatzhalter => ({ term, x: 2, phase, xs, beschriftung: phase === 'zahl' ? 'welche Zahl, wissen wir nicht' : undefined })
    faelle.push({
      id: `b-${term}`,
      schwer: 2,
      frage: `Gegeben ist der Term ${term}. Wie gross ist sein Wert?`,
      richtig: { text: kenntNicht, feedback: `Erst wenn man x kennt, kann man ${term} ausrechnen.` },
      falsch,
      hinweise: ['Wofür steht x?', 'Kennst du die Zahl für x?', 'Das Ergebnis hängt davon ab, welche Zahl x ist.'],
      erklaerung: {
        schritte: [
          { titel: 'x ist eine Zahl', text: 'x steht für eine Zahl.\nWelche Zahl, wissen wir hier nicht.', bild: null, platzhalter: ph('zahl') },
          { titel: 'Andere Zahl, anderes Ergebnis', text: `Für x = 2 ist es ${wert(2)}.\nFür x = 5 ist es ${wert(5)}.\nFür x = 9 ist es ${wert(9)}.`, bild: null, platzhalter: ph('werte') },
        ],
        merkeTitel: 'Merke dir',
        merkeBild: null,
        merkePlatzhalter: ph('zahl'),
        merke: 'Ohne die Zahl für x hat der Term keinen festen Wert.\nDas Ergebnis hängt von x ab.',
        kontrolle: null,
      },
    })
  }
  for (const [t, a] of [['x + 5', 5], ['x − 3', 3], ['2 · x', 2], ['x + 8', 8], ['4 · x', 4], ['x − 1', 1], ['x + 2', 2], ['3 · x', 3], ['x − 6', 6], ['6 · x', 6], ['x + 9', 9], ['5 · x', 5]] as [string, number][]) nimmB(t, a)

  /* Typ C: Wie ändert sich der Wert, wenn x um 1 wächst? */
  const nimmC = (art: 'plus' | 'minus' | 'mal', a: number) => {
    const term = art === 'plus' ? `x + ${a}` : art === 'minus' ? `x − ${a}` : `${a} · x`
    const d = art === 'mal' ? a : 1
    const um = (n: number) => `Er wird um ${n} grösser.`
    const richtig = um(d)
    const falsch: Antwort[] =
      art === 'plus'
        ? [{ text: um(a), feedback: `Die ${a} bleibt immer gleich. Nur x wird um 1 grösser.` }, { text: 'Er bleibt gleich.', feedback: 'x wird grösser, also ändert sich auch der Wert.' }, { text: 'Er wird um 1 kleiner.', feedback: `Bei ${term} wird der Wert grösser, wenn x grösser wird.` }]
        : art === 'minus'
          ? [{ text: `Er wird um ${a} kleiner.`, feedback: `Die ${a} bleibt immer gleich. Wird x um 1 grösser, wird auch der Wert um 1 grösser.` }, { text: 'Er bleibt gleich.', feedback: 'x wird grösser, also ändert sich auch der Wert.' }, { text: 'Er wird um 1 kleiner.', feedback: `Das Minus gehört zur ${a}, nicht zu x. Wird x grösser, wird der Wert grösser.` }]
          : [{ text: um(1), feedback: `x zählt ${a} Mal. Darum wächst der Wert um ${a}, nicht um 1.` }, { text: 'Er bleibt gleich.', feedback: 'x wird grösser, also ändert sich auch der Wert.' }, { text: `Er wird ${a} Mal so gross.`, feedback: `Er wird nicht ${a} Mal so gross, sondern um ${a} grösser.` }]
    const ph = (delta: boolean): ErklaerungsPlatzhalter => ({ term, x: 3, phase: 'werte', xs: [3, 4], delta })
    faelle.push({
      id: `c-${art}-${a}`,
      schwer: 3,
      frage: `Gegeben ist der Term ${term}. Wie ändert sich der Wert des Terms, wenn x um 1 grösser wird?`,
      richtig: { text: richtig, feedback: art === 'mal' ? `Richtig! x zählt ${a} Mal. Wird x um 1 grösser, wächst der Wert um ${a}.` : `Richtig! Die ${a} bleibt gleich. Wird x um 1 grösser, wächst der Wert um 1.` },
      falsch,
      hinweise: ['Probiere x = 3 und x = 4 aus.', `Rechne ${term} für beide Zahlen aus und vergleiche.`, `Der Wert wird um ${d} grösser.`],
      erklaerung: {
        schritte: [
          { titel: 'x kann sich ändern', text: 'x ist nicht immer dieselbe Zahl.\nProbiere x = 3 und x = 4.', bild: null, platzhalter: ph(false) },
          { titel: 'Was ändert sich?', text: `x wird um 1 grösser.\nDer Wert wird um ${d} grösser.`, bild: null, platzhalter: ph(true) },
        ],
        merkeTitel: 'Merke dir',
        merkeBild: null,
        merkePlatzhalter: ph(true),
        merke: 'Bei Plus und Minus wächst der Wert um 1.\nBei Mal wächst er um die Zahl vor x.',
        kontrolle: null,
      },
    })
  }
  for (const a of [3, 6, 8]) nimmC('plus', a)
  for (const a of [2, 5, 4]) nimmC('minus', a)
  for (const a of [3, 5, 2, 4]) nimmC('mal', a)

  return faelle.map((f) => ({
    id: `term-platzhalter-${f.id}`,
    vorlage: 'term-platzhalter',
    schwierigkeit: f.schwer,
    themaId,
    stufe,
    frage: f.frage,
    bild: null,
    antworten: [f.richtig, ...f.falsch.slice(0, 3)],
    richtig: 0,
    mischen: true,
    hinweise: f.hinweise,
    erklaerung: f.erklaerung,
  }))
}

/**
 * Vorlage «Gleichungen mit Brüchen» (Brüche, Stufe 7, Lernziel l7-gleichung, Eingabe).
 * «Welcher Bruch fehlt? {1|2} + ? = {5|6}» Zwei leere Felder (Zähler, Nenner), die Antwort muss gekürzt sein.
 * Fünf Typen mit je 12 Aufgaben: Plus und Minus mit verschiedenen Nennern, Mal, Geteilt, und zwei Schritte (k · ? + c = y). 60 Aufgaben.
 */
export function gleichungenBruecheAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type B = { z: number; n: number }
  type Typ = 'plus' | 'hinten' | 'vorne' | 'mal' | 'geteilt' | 'zwei'
  type Fall = { typ: Typ; a: B; m: B; y: B; k?: number }
  const kgvZahl = (x: number, y: number) => (x * y) / teilerGgt(x, y)
  const kuerze = (z: number, n: number): B => {
    const g = teilerGgt(z, n)
    return { z: z / g, n: n / g }
  }
  const add = (p: B, q: B) => kuerze(p.z * q.n + q.z * p.n, p.n * q.n)
  const sub = (p: B, q: B) => kuerze(p.z * q.n - q.z * p.n, p.n * q.n)
  const mul = (p: B, q: B) => kuerze(p.z * q.z, p.n * q.n)
  const wert = (q: B) => q.z / q.n
  const echte = (nMax: number): B[] => {
    const l: B[] = []
    for (let n = 2; n <= nMax; n++) for (let z = 1; z < n; z++) if (teilerGgt(z, n) === 1) l.push({ z, n })
    return l
  }
  const E = echte(8)
  const alle: Record<Typ, Fall[]> = { plus: [], hinten: [], vorne: [], mal: [], geteilt: [], zwei: [] }
  for (const x of E) {
    for (const u of E) {
      if (x.n === u.n || kgvZahl(x.n, u.n) > 24) continue
      const s = add(x, u)
      if (s.z <= s.n) alle.plus.push({ typ: 'plus', a: x, m: u, y: s })
      if (wert(x) > wert(u)) alle.hinten.push({ typ: 'hinten', a: x, m: u, y: sub(x, u) })
      // vorne: u − x = y (gesucht ist u)
      if (wert(u) > wert(x)) alle.vorne.push({ typ: 'vorne', a: x, m: u, y: sub(u, x) })
      const pr = mul(x, u)
      if (pr.n <= 40 && x.n !== 2 && u.n !== 2) {
        alle.mal.push({ typ: 'mal', a: x, m: u, y: pr })
        // geteilt: m : b = y mit b = x, y = u (gesucht ist m = u · x)
        if (pr.z <= pr.n) alle.geteilt.push({ typ: 'geteilt', a: x, m: pr, y: u })
      }
    }
  }
  for (const k of [2, 3, 4]) {
    for (let p = 3; p <= 9; p++) {
      for (let x = 1; k * x < p; x++) {
        if (teilerGgt(x, p) !== 1) continue
        for (let u = 1; k * x + u < p; u++) {
          if (teilerGgt(u, p) !== 1 || teilerGgt(k * x + u, p) !== 1) continue
          alle.zwei.push({ typ: 'zwei', a: { z: u, n: p }, m: { z: x, n: p }, y: { z: k * x + u, n: p }, k })
        }
      }
    }
  }
  const waehle = (liste: Fall[], anzahl: number, versatz: number): Fall[] => {
    const sortiert = [...liste].sort((p, q) => ((p.a.n * 7 + p.a.z * 5 + p.m.n * 3 + p.m.z) % 13) - ((q.a.n * 7 + q.a.z * 5 + q.m.n * 3 + q.m.z) % 13))
    const m = Math.min(anzahl, sortiert.length)
    return Array.from({ length: m }, (_, i) => sortiert[Math.floor(((i + versatz) * sortiert.length) / m)])
  }
  const faelle = [
    ...waehle(alle.plus, 12, 0.3),
    ...waehle(alle.hinten, 6, 0.4),
    ...waehle(alle.vorne, 6, 0.6),
    ...waehle(alle.mal, 12, 0.5),
    ...waehle(alle.geteilt, 12, 0.5),
    ...waehle(alle.zwei, 12, 0.5),
  ].sort((p, q) => ((p.a.n * 5 + p.a.z * 3 + p.y.n + p.y.z) % 11) - ((q.a.n * 5 + q.a.z * 3 + q.y.n + q.y.z) % 11))
  const F = (q: B) => bruch(q.z, q.n)
  const kehr = (q: B): B => ({ z: q.n, n: q.z })
  /** Nur kürzen zeigen, wenn das Produkt p · q wirklich kürzbar ist */
  const kuerzenWenn = (p: B, q: B, m: B): { kuerzen: B } | Record<string, never> => (teilerGgt(p.z * q.z, p.n * q.n) > 1 ? { kuerzen: m } : {})
  return faelle.map(({ typ, a, m, y, k }, i): Aufgabe => {
    const frage =
      typ === 'plus' ? `${F(a)} + ? = ${F(y)}`
      : typ === 'hinten' ? `${F(a)} − ? = ${F(y)}`
      : typ === 'vorne' ? `? − ${F(a)} = ${F(y)}`
      : typ === 'mal' ? `${F(a)} · ? = ${F(y)}`
      : typ === 'geteilt' ? `? : ${F(a)} = ${F(y)}`
      : `${k} · ? + ${F(a)} = ${F(y)}`
    const kg = typ === 'plus' || typ === 'hinten' ? kgvZahl(a.n, y.n) : typ === 'vorne' ? kgvZahl(y.n, a.n) : 1
    // Rechenweg als Text und Bild
    let rechenText = ''
    let hinweisRechnung = ''
    let rueckSchritte: Aufgabe['erklaerung']['schritte'] = []
    const sz = (q: B, g: number) => ({ z: (q.z * g) / q.n, n: g })
    const gnBild = (v: B, w: B): ErklaerungsGleichnenner => ({ phase: 'erweitern', a: v, b: w, kgv: kgvZahl(v.n, w.n) })
    const fehltBild = (zeichen: string, voll = false): ErklaerungsRechnen =>
      typ === 'plus' || typ === 'hinten' ? { szene: 'fehlt', a: a, ...(voll ? { b: m } : {}), c: y, zeichen }
      : typ === 'vorne' ? { szene: 'fehlt', ...(voll ? { a: m } : {}), b: a, c: y, zeichen }
      : typ === 'mal' ? { szene: 'fehlt', a: a, ...(voll ? { b: m } : {}), c: y, zeichen }
      : { szene: 'fehlt', ...(voll ? { a: m } : {}), b: a, c: y, zeichen }
    if (typ === 'plus' || typ === 'hinten' || typ === 'vorne') {
      const paar: [B, B] = typ === 'plus' ? [y, a] : typ === 'hinten' ? [a, y] : [y, a]
      const rueckZeichen = typ === 'vorne' ? 'plus' : 'minus'
      const grosse = [sz(paar[0], kg), sz(paar[1], kg)]
      const roh = typ === 'vorne' ? grosse[0].z + grosse[1].z : grosse[0].z - grosse[1].z
      rechenText = typ === 'plus' ? 'Aus plus wird minus.' : typ === 'hinten' ? 'Das Ergebnis ist kleiner.' : 'Aus minus wird plus.'
      hinweisRechnung = `Mit dem Nenner ${kg}: ${grosse[0].z} ${typ === 'vorne' ? '+' : '−'} ${grosse[1].z} = ${roh}, dann kürzen.`
      rueckSchritte = [
        { titel: 'Gleichnennerig machen', text: `Beide Brüche brauchen den Nenner ${kg}.`, bild: null, gleichnenner: gnBild(paar[0], paar[1]) },
        {
          titel: 'Rückwärts rechnen',
          text: `${rechenText}\nOben: ${grosse[0].z} ${typ === 'vorne' ? '+' : '−'} ${grosse[1].z} = ${roh}.`,
          bild: null,
          rechnen: { szene: rueckZeichen === 'plus' ? 'plus' : 'minus', a: grosse[0], b: grosse[1], ...(roh / kg !== m.z / m.n || kg !== m.n ? { kuerzen: m } : {}) },
        },
      ]
    } else if (typ === 'mal') {
      rechenText = 'Aus mal wird geteilt.'
      hinweisRechnung = `${F(y)} : ${F(a)} = ${F(y)} · ${F(kehr(a))}.`
      rueckSchritte = [
        { titel: 'Rückwärts rechnen', text: 'Aus mal wird geteilt.\nGeteilt durch einen Bruch heisst: mal Kehrbruch.', bild: null, rechnen: { szene: 'kehr', a: y, b: a } },
        { titel: 'Mal rechnen', text: 'Oben mal oben.\nUnten mal unten.\nZum Schluss kürzen.', bild: null, rechnen: { szene: 'mal', a: y, b: kehr(a), ...kuerzenWenn(y, kehr(a), m) } },
      ]
    } else if (typ === 'geteilt') {
      rechenText = 'Aus geteilt wird mal.'
      hinweisRechnung = `${F(y)} · ${F(a)}.`
      rueckSchritte = [
        { titel: 'Rückwärts rechnen', text: 'Aus geteilt wird mal.\nRechne das Ergebnis mal den Bruch.', bild: null, rechnen: { szene: 'mal', a: y, b: a, ...kuerzenWenn(y, a, m) } },
      ]
    } else {
      const rest = { z: y.z - a.z, n: y.n }
      rechenText = 'Zuerst minus, dann geteilt.'
      hinweisRechnung = `${F(y)} − ${F(a)} = ${F(rest)}. Dann geteilt durch ${k}.`
      rueckSchritte = [
        { titel: 'Erst minus', text: `Rechne rückwärts, der letzte Schritt zuerst.\nOben: ${y.z} − ${a.z} = ${rest.z}.`, bild: null, rechnen: { szene: 'minus', a: y, b: a } },
        { titel: `Dann durch ${k}`, text: `${F(rest)} : ${k} = ${F(m)}.\nAus mal wird geteilt.`, bild: null, rechnen: { szene: 'mal', a: rest, b: { z: 1, n: k as number }, ...kuerzenWenn(rest, { z: 1, n: k as number }, m) } },
      ]
    }
    const zeichenErst = typ === 'plus' ? '+' : typ === 'hinten' || typ === 'vorne' ? '−' : typ === 'mal' ? '·' : ':'
    const erkl: Aufgabe['erklaerung']['schritte'] = [
      typ === 'zwei'
        ? { titel: 'Was fehlt?', text: `${k} · ? + ${F(a)} = ${F(y)}\nZwei Schritte, von hinten nach vorne.`, bild: null, rechnen: { szene: 'fehlt', a: { z: k as number, n: 1 }, c: y, zeichen: '·' } }
        : { titel: 'Was fehlt?', text: 'Ein Bruch fehlt.\nWir suchen ihn.', bild: null, rechnen: fehltBild(zeichenErst) },
      ...rueckSchritte,
      { titel: 'Die Probe', text: `Setze ${F(m)} ein.\nDas stimmt!`, bild: null, rechnen: typ === 'zwei' ? { szene: 'fehlt', a: { z: k as number, n: 1 }, b: m, c: { z: y.z - a.z, n: y.n }, zeichen: '·' } : fehltBild(zeichenErst, true) },
    ]
    const wieder = typ === 'plus' ? 'Rechne rückwärts: Aus plus wird minus.' : typ === 'hinten' ? 'Das Ergebnis ist kleiner. Rechne den ersten Bruch minus das Ergebnis.' : typ === 'vorne' ? 'Rechne rückwärts: Aus minus wird plus.' : typ === 'mal' ? 'Rechne rückwärts: Aus mal wird geteilt.' : typ === 'geteilt' ? 'Rechne rückwärts: Aus geteilt wird mal.' : 'Rechne von hinten: Erst minus, dann geteilt.'
    return {
      id: `gleichung-brueche-${typ}-${a.z}-${a.n}-${m.z}-${m.n}-${i}`,
      vorlage: 'gleichung-brueche',
      schwierigkeit: typ === 'plus' || typ === 'hinten' ? 2 : 3,
      themaId,
      stufe,
      frage: `Welcher Bruch fehlt? ${frage}`,
      bild: null,
      antworten: [{ text: F(m), feedback: `${F(m)} passt. ${rechenText}` }],
      richtig: 0,
      mischen: false,
      hinweise: [
        wieder,
        typ === 'plus' || typ === 'hinten' || typ === 'vorne' ? 'Mache zuerst die Nenner gleich.' : 'Bei geteilt: mal den Kehrbruch.',
        `${hinweisRechnung} Kürze das Ergebnis.`,
      ],
      eingabe: {
        zaehler: m.z,
        nenner: m.n,
        rueck: {
          vertauscht: 'Fast! Der Zähler steht oben, der Nenner unten.',
          nenner: 'Der Zähler stimmt. Prüfe den Nenner.',
          zaehler: 'Der Nenner stimmt. Rechne den Zähler noch einmal rückwärts.',
          beide: `${wieder} Kürze zum Schluss.`,
          gleichwertig: 'Kürze noch weiter.',
        },
      },
      erklaerung: {
        schritte: erkl,
        merkeBild: null,
        merkeRechnen: { szene: 'fehlt', a: { z: 1, n: 5 }, c: { z: 3, n: 5 }, zeichen: '+', ruhig: true },
        merke: 'Rechne rückwärts:\nAus plus wird minus.\nAus mal wird geteilt.\nMache die Probe.',
        kontrolle: null,
      },
    }
  })
}

/**
 * Vorlage «Fehler finden» (Brüche, Stufe 7, Lernziel l7-fehler, Auswahl).
 * «Mia rechnet {1|2} + {1|3} = {2|5}. Was hat Mia falsch gemacht?» Sechs Fehlerarten mal zehn Aufgaben = 60.
 */
export function fehlerFindenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  type Q = { z: number; n: number }
  type Fall = {
    art: string
    rechnung: string
    richtig: { text: string; feedback: string }
    falsch: { text: string; feedback: string }[]
    fehlerText: string
    gl: NonNullable<Aufgabe['erklaerung']['schritte'][number]['rechnen']>
    hinweise: string[]
    schritte: Aufgabe['erklaerung']['schritte']
    merkeRechnen?: Aufgabe['erklaerung']['merkeRechnen']
    stufeS: number
  }
  const NAMEN = ['Mia', 'Noah', 'Lea', 'Ben', 'Elin', 'Jonas']
  const F = (q: Q) => bruch(q.z, q.n)
  const faelle: Fall[] = []
  const ggt = teilerGgt
  const kgvZ = (a: number, b: number) => (a * b) / ggt(a, b)

  // 1. Plus: Nenner einfach addiert
  const plus: [number, number, number, number][] = [[1, 2, 1, 3], [1, 2, 1, 4], [1, 3, 1, 4], [2, 3, 1, 4], [1, 2, 2, 5], [1, 3, 2, 5], [3, 4, 1, 3], [1, 4, 1, 5], [1, 2, 1, 6], [2, 5, 1, 3]]
  for (const [z1, n1, z2, n2] of plus) {
    const a = { z: z1, n: n1 }
    const b = { z: z2, n: n2 }
    const k = kgvZ(n1, n2)
    faelle.push({
      art: 'plus', stufeS: 2,
      rechnung: `${F(a)} + ${F(b)} = ${bruch(z1 + z2, n1 + n2)}`,
      gl: { szene: 'fehlt', a, b, c: { z: z1 + z2, n: n1 + n2 }, zeichen: '+' },
      richtig: { text: 'Die Nenner wurden einfach zusammengezählt.', feedback: 'Zuerst müssen die Nenner gleich sein.' },
      falsch: [
        { text: 'Die Zähler wurden falsch zusammengezählt.', feedback: `Der Zähler ${z1 + z2} stimmt. Der Fehler steckt im Nenner.` },
        { text: 'Der Kehrbruch wurde vergessen.', feedback: 'Bei plus gibt es keinen Kehrbruch.' },
        { text: 'Es wurde zu wenig gekürzt.', feedback: 'Der Fehler steckt vor dem Kürzen.' },
      ],
      fehlerText: `Unten stehen ${n1} und ${n2}.\nBeim Plus-Rechnen bleibt der Nenner gleich.\nEr wird nicht zusammengezählt.`,
      hinweise: ['Prüfe den Nenner im Ergebnis.', 'Beim Addieren müssen die Nenner zuerst gleich sein.', `Der gemeinsame Nenner ist ${k}.`],
      schritte: [{ titel: 'So geht es richtig', text: `Zuerst gleiche Nenner: ${k}.\nDann nur oben zusammenzählen.`, bild: null, gleichnenner: { phase: 'erweitern', a, b, kgv: k } }],
      merkeRechnen: undefined,
    })
  }

  // 2. Mal: Nenner nicht multipliziert
  const mal: [number, number, number, number][] = [[2, 3, 3, 4], [1, 2, 3, 5], [2, 5, 2, 3], [3, 4, 1, 3], [1, 3, 2, 5], [3, 5, 1, 2], [1, 4, 3, 4], [2, 3, 2, 5], [1, 2, 1, 5], [3, 4, 2, 3]]
  for (const [z1, n1, z2, n2] of mal) {
    const a = { z: z1, n: n1 }
    const b = { z: z2, n: n2 }
    faelle.push({
      art: 'mal', stufeS: 2,
      rechnung: `${F(a)} · ${F(b)} = ${bruch(z1 * z2, n1)}`,
      gl: { szene: 'fehlt', a, b, c: { z: z1 * z2, n: n1 }, zeichen: '·' },
      richtig: { text: 'Unten wurde nicht mal gerechnet.', feedback: 'Multipliziere die Zähler und die Nenner.' },
      falsch: [
        { text: 'Oben wurde falsch gerechnet.', feedback: `Der Zähler ${z1 * z2} stimmt. Der Fehler steckt im Nenner.` },
        { text: 'Der Kehrbruch wurde vergessen.', feedback: 'Hier steht mal, nicht geteilt.' },
        { text: 'Es wurde zu viel gekürzt.', feedback: 'Hier wurde gar nichts gekürzt.' },
      ],
      fehlerText: `Unten steht ${n1}.\nDas ist nur der Nenner vom ersten Bruch.\nUnten muss auch mal gerechnet werden: ${n1} · ${n2}.`,
      hinweise: ['Multipliziere die Zähler und die Nenner.', 'Prüfe den Nenner im Ergebnis.', `Unten muss ${n1} · ${n2} = ${n1 * n2} stehen.`],
      schritte: [{ titel: 'So geht es richtig', text: 'Oben mal oben.\nUnten mal unten.', bild: null, rechnen: { szene: 'mal', a, b } }],
    })
  }

  // 3. Geteilt: Kehrbruch vergessen
  const teilen: [number, number, number, number][] = [[1, 2, 1, 4], [3, 4, 1, 2], [2, 3, 1, 3], [1, 2, 2, 5], [3, 5, 1, 4], [5, 6, 1, 3], [1, 3, 3, 4], [2, 5, 1, 2], [3, 4, 2, 3], [4, 5, 1, 3]]
  for (const [z1, n1, z2, n2] of teilen) {
    const a = { z: z1, n: n1 }
    const b = { z: z2, n: n2 }
    faelle.push({
      art: 'geteilt', stufeS: 3,
      rechnung: `${F(a)} : ${F(b)} = ${bruch(z1 * z2, n1 * n2)}`,
      gl: { szene: 'fehlt', a, b, c: { z: z1 * z2, n: n1 * n2 }, zeichen: ':' },
      richtig: { text: 'Der zweite Bruch wurde nicht umgedreht.', feedback: 'Bei «:» wird der zweite Bruch umgedreht. Dann wird multipliziert.' },
      falsch: [
        { text: 'Unten wurde falsch gerechnet.', feedback: `Der Nenner ${n1 * n2} stimmt. Vorher muss der zweite Bruch umgedreht werden.` },
        { text: 'Der erste Bruch wurde umgedreht.', feedback: 'Umgedreht wird der zweite Bruch.' },
        { text: 'Die Nenner wurden zusammengezählt.', feedback: `Der Nenner ${n1 * n2} ist ${n1} · ${n2}.` },
      ],
      fehlerText: `Das Zeichen «:» heisst geteilt.\nDann wird der zweite Bruch umgedreht.\nAus ${F(b)} wird ${bruch(z2 === 0 ? 1 : n2, z2)}.`,
      hinweise: ['Prüfe das Rechenzeichen. Was ist bei «:» besonders?', 'Bei geteilt braucht man den Kehrbruch.', `Drehe ${F(b)} um und rechne dann mal.`],
      schritte: [
        { titel: 'Der Kehrbruch', text: 'Tausche oben und unten.\nAus «:» wird «·».', bild: null, rechnen: { szene: 'kehr', a, b } },
        { titel: 'So geht es richtig', text: 'Oben mal oben.\nUnten mal unten.', bild: null, rechnen: { szene: 'mal', a, b: { z: n2, n: z2 } } },
      ],
    })
  }

  // 4. Gemischte Zahl falsch umgewandelt
  const gem: [number, number, number][] = [[2, 1, 3], [1, 1, 2], [3, 1, 4], [2, 2, 5], [1, 3, 4], [2, 1, 2], [3, 2, 3], [1, 2, 5], [4, 1, 3], [2, 3, 5]]
  for (const [g, z, n] of gem) {
    const name = BRUCHNAME[n]
    faelle.push({
      art: 'gemischt', stufeS: 2,
      rechnung: `${g} ${bruch(z, n)} = ${bruch(g + z, n)}`,
      gl: { szene: 'fehlt', a: { z, n }, ganz: g, c: { z: g + z, n }, zeichen: '=' },
      richtig: { text: `Die Ganzen wurden nicht in ${name} umgerechnet.`, feedback: `${g} · ${n} + ${z} = ${g * n + z}.` },
      falsch: [
        { text: 'Der Nenner wurde falsch gewählt.', feedback: `Der Nenner ${n} stimmt.` },
        { text: 'Der Bruch wurde nicht gekürzt.', feedback: 'Hier wird umgewandelt, nicht gekürzt.' },
        { text: 'Zähler und Nenner wurden vertauscht.', feedback: `Der Nenner ${n} steht richtig.` },
      ],
      fehlerText: `${g} Ganze sind nicht einfach ${g}.\nEin Ganzes sind ${n} ${name}.\nDarum: ${g} · ${n} + ${z} = ${g * n + z}.`,
      hinweise: [`Wie viele ${name} hat ein Ganzes?`, `${g} Ganze sind ${g} · ${n} ${name}.`, `Oben muss ${g} · ${n} + ${z} = ${g * n + z} stehen.`],
      schritte: [{ titel: 'So geht es richtig', text: `1 Ganzes = ${bruch(n, n)}.\n${g} Ganze = ${bruch(g * n, n)}.`, bild: null, rechnen: { szene: 'umrechnen', ganz: g, b: { z: g * n, n } } }],
    })
  }

  // 5. Nur oben gekürzt
  const oben: [number, number, number][] = [[1, 2, 3], [2, 3, 2], [3, 4, 2], [1, 3, 3], [3, 5, 2], [1, 4, 2], [2, 5, 2], [5, 6, 2], [1, 2, 4], [3, 8, 2]]
  for (const [z, n, k] of oben) {
    faelle.push({
      art: 'oben', stufeS: 2,
      rechnung: `${bruch(k * z, k * n)} = ${bruch(z, k * n)}`,
      gl: { szene: 'fehlt', a: { z: k * z, n: k * n }, c: { z, n: k * n }, zeichen: '=' },
      richtig: { text: 'Es wurde nur oben gekürzt.', feedback: `Zähler und Nenner werden durch dieselbe Zahl geteilt.` },
      falsch: [
        { text: 'Es wurde durch eine falsche Zahl geteilt.', feedback: `Der Zähler ${z} stimmt. Der Nenner wurde nicht geteilt.` },
        { text: 'Es wurde erweitert statt gekürzt.', feedback: 'Es wurde gekürzt, aber nur der Zähler.' },
        { text: 'Zähler und Nenner wurden vertauscht.', feedback: `Zähler und Nenner stehen richtig.` },
      ],
      fehlerText: `Oben wurde durch ${k} geteilt.\nUnten steht aber noch ${k * n}.\nUnten muss auch durch ${k} geteilt werden: ${k * n} : ${k} = ${n}.`,
      hinweise: ['Vergleiche Zähler und Nenner vor und nach dem Kürzen.', 'Beim Kürzen werden Zähler und Nenner durch dieselbe Zahl geteilt.', `Teile auch ${k * n} durch ${k}.`],
      schritte: [{ titel: 'So geht es richtig', text: `Oben und unten durch ${k}.`, bild: null, kette: { brueche: [{ z: k * z, n: k * n }, { z, n }], teiler: [k], schritt: 1 } }],
    })
  }

  // 6. Nicht ganz gekürzt
  const nicht: [number, number, number][] = [[1, 2, 2], [3, 4, 2], [1, 3, 2], [2, 3, 2], [1, 4, 2], [3, 5, 2], [1, 2, 3], [2, 5, 2], [5, 6, 2], [1, 5, 3]]
  for (const [z, n, b] of nicht) {
    const gross = 2 * b
    faelle.push({
      art: 'nicht', stufeS: 2,
      rechnung: `${bruch(gross * z, gross * n)} = ${bruch(b * z, b * n)}`,
      gl: { szene: 'fehlt', a: { z: gross * z, n: gross * n }, c: { z: b * z, n: b * n }, zeichen: '=' },
      richtig: { text: 'Es wurde nicht ganz gekürzt.', feedback: `Kürze noch durch ${b}: ${F({ z, n })}.` },
      falsch: [
        { text: 'Es wurde nur oben gekürzt.', feedback: 'Zähler und Nenner wurden durch 2 geteilt.' },
        { text: 'Es wurde erweitert statt gekürzt.', feedback: 'Es wurde gekürzt, nicht erweitert.' },
        { text: 'Es wurde falsch gerechnet.', feedback: 'Das Rechnen stimmt, aber es lässt sich noch weiter kürzen.' },
      ],
      fehlerText: `Es wurde nur durch 2 gekürzt.\n${F({ z: b * z, n: b * n })} kann man noch kürzen: durch ${b}.\nDas Ergebnis ist ${F({ z, n })}.`,
      hinweise: ['Prüfe: Lässt sich das Ergebnis noch kürzen?', `Teile oben und unten durch ${b}.`, `Fertig ist man bei ${F({ z, n })}.`],
      schritte: [{ titel: 'So geht es richtig', text: 'Weiter kürzen, bis es nicht mehr geht.', bild: null, kette: { brueche: [{ z: gross * z, n: gross * n }, { z: b * z, n: b * n }, { z, n }], teiler: [2, b], schritt: 2 } }],
    })
  }

  // abwechseln, damit Fehlerarten gemischt kommen
  const arten = ['plus', 'mal', 'geteilt', 'gemischt', 'oben', 'nicht']
  const sortiert: Fall[] = []
  for (let i = 0; i < 10; i++) for (const a of arten) sortiert.push(faelle.filter((f) => f.art === a)[i])
  return sortiert.map((f, i): Aufgabe => {
    const name = NAMEN[i % NAMEN.length]
    return {
      id: `fehler-finden-${f.art}-${i}`,
      vorlage: 'fehler-finden',
      schwierigkeit: f.stufeS as 1 | 2 | 3,
      themaId,
      stufe,
      frage: `${name} rechnet: ${f.rechnung}. Was hat ${name} falsch gemacht?`,
      bild: null,
      antworten: [f.richtig, ...f.falsch],
      richtig: 0,
      mischen: true,
      hinweise: f.hinweise,
      erklaerung: {
        schritte: [
          { titel: `${name}s Rechnung`, text: `So hat ${name} gerechnet.`, bild: null, rechnen: f.gl },
          { titel: 'Hier liegt der Fehler', text: f.fehlerText, bild: null, rechnen: { ...f.gl, markiere: 'c' } },
          ...f.schritte,
        ],
        merkeTitel: 'Merke dir',
        merkeBild: null,
        merke: 'Prüfe jeden Schritt: Plus braucht gleiche Nenner, mal rechnet oben und unten, geteilt braucht den Kehrbruch.',
        kontrolle: null,
      },
    }
  })
}

/* ------------------------------------------------------------------------------------------------
   Terme und Gleichungen, Stufe 2: Rechenreihenfolge
   ------------------------------------------------------------------------------------------------ */

/** Rechnet einen Term aus Teilen wie ['3', '+', '4', '·', '2']. «punkt»: Mal und Geteilt vor Plus und Minus, sonst von links nach rechts. Klammern zuerst. */
function reihenfolgeRechne(tok: string[], punkt: boolean): number {
  let i = 0
  const op = (v: number, o: string, w: number): number => (o === '+' ? v + w : o === '−' ? v - w : o === '·' ? v * w : v / w)
  const faktor = (): number => {
    if (tok[i] === '(') {
      i++
      const v = summe()
      i++
      return v
    }
    return Number(tok[i++])
  }
  const produkt = (): number => {
    let v = faktor()
    while (punkt && (tok[i] === '·' || tok[i] === ':')) {
      const o = tok[i++]
      v = op(v, o, faktor())
    }
    return v
  }
  const summe = (): number => {
    let v = produkt()
    while (i < tok.length && tok[i] !== ')') {
      const o = tok[i++]
      v = op(v, o, produkt())
    }
    return v
  }
  return summe()
}

/** Term als Text: «( 3 + 4 ) · 2» → «(3 + 4) · 2» */
const reihenfolgeText = (tok: string[]): string => tok.join(' ').replace(/\( /g, '(').replace(/ \)/g, ')')

/**
 * Vorlage «Reihenfolge» (Terme und Gleichungen, Stufe 2, Lernziel tg2-reihenfolge).
 * 48 Aufgaben: 12 leicht («Was rechnest du zuerst?», Auswahl), 20 mittel (Ergebnis, 10 davon getippt),
 * 16 schwer (12 längere Terme, 4 mal «Setze Klammern»).
 */
export function reihenfolgeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const teile = (s: string) => s.split(' ')
  const ohneKlammern = (tok: string[]) => tok.filter((t) => t !== '(' && t !== ')')
  /** Der Teil, der zuerst gerechnet wird */
  const zuerst = (tok: string[]): string => {
    const k = tok.indexOf('(')
    if (k >= 0) return reihenfolgeText(tok.slice(k + 1, tok.indexOf(')')))
    const m = tok.findIndex((t) => t === '·' || t === ':')
    return `${tok[m - 1]} ${tok[m]} ${tok[m + 1]}`
  }
  const hatKlammer = (tok: string[]) => tok.includes('(')
  const hinweise = (tok: string[]): string[] => [
    hatKlammer(tok) ? 'Was in der Klammer steht, rechnest du zuerst.' : 'Welches Zeichen bindet stärker: Mal oder Plus?',
    `Rechne zuerst ${zuerst(tok)}.`,
  ]

  const erklaerung = (): Aufgabe['erklaerung'] => {
    const bsp = teile('3 + 4 · 2')
    const klammer = teile('( 3 + 4 ) · 2')
    return {
      schritte: [
        {
          titel: 'Es gibt eine feste Reihenfolge',
          text: 'Von links nach rechts gerechnet kommt 14 heraus.\nRichtig ist aber 11.\nDarum gibt es feste Regeln.',
          bild: null,
          reihenfolge: { teile: bsp, beschriftung: 'Von links nach rechts: 14 (falsch)', danach: 'Mal zuerst: 11 (richtig)' },
        },
        {
          titel: 'Mal und Geteilt zuerst',
          text: 'Mal und Geteilt binden stärker als Plus und Minus.\nDarum rechnest du 4 · 2 zuerst:\n3 + 8 = 11',
          bild: null,
          reihenfolge: { teile: bsp, markiert: [2, 4], ergebnis: '8', beschriftung: 'zuerst', danach: '3 + 8 = 11' },
        },
        {
          titel: 'Klammern ganz zuerst',
          text: 'Was in einer Klammer steht, rechnest du zuerst.\n(3 + 4) · 2 = 7 · 2 = 14',
          bild: null,
          reihenfolge: { teile: klammer, markiert: [0, 4], ergebnis: '7', beschriftung: 'zuerst', danach: '7 · 2 = 14' },
        },
      ],
      merkeTitel: 'Merke dir',
      merkeBild: null,
      merkeReihenfolge: { teile: [], rangfolge: true },
      merke: 'Immer in dieser Reihenfolge rechnen.\nSteht dasselbe Zeichen mehrmals, rechnest du von links nach rechts.',
      kontrolle: null,
    }
  }

  const aufgaben: Aufgabe[] = []

  /* ---------- leicht: Was rechnest du zuerst? ---------- */
  const leicht = ['3 + 4 · 2', '5 + 2 · 6', '7 − 2 · 3', '9 − 4 · 2', '2 · 5 + 3', '4 · 3 − 1', '6 + 8 : 2', '12 − 6 : 3', '( 3 + 4 ) · 2', '( 8 − 3 ) · 4', '2 · ( 5 + 1 )', '( 9 − 5 ) : 2']
  for (const s of leicht) {
    const tok = teile(s)
    const zahlen = tok.filter((t) => t !== '(' && t !== ')')
    const [a, o1, b, o2, c] = zahlen
    const richtig = zuerst(tok)
    const links = `${a} ${o1} ${b}`
    const rechts = `${b} ${o2} ${c}`
    const mitte = [links, rechts].find((p) => p !== richtig) as string
    const quer1 = `${a} ${o1} ${c}`
    const quer2 = `${a} ${o2} ${c}`
    const feedbackFuer = (p: string): string => {
      if (p === mitte) return hatKlammer(tok) ? `Die Klammer kommt zuerst: ${richtig}.` : `Von links nach rechts geht nicht immer. Mal und Geteilt kommen zuerst: ${richtig}.`
      return `Diese Zahlen stehen nicht nebeneinander. Zuerst kommt ${richtig}.`
    }
    aufgaben.push({
      id: `reihenfolge-zuerst-${s.replace(/ /g, '')}`,
      vorlage: 'reihenfolge',
      schwierigkeit: 1,
      themaId,
      stufe,
      frage: `Gegeben ist die Rechnung ${reihenfolgeText(tok)}. Was rechnest du zuerst?`,
      bild: null,
      antworten: [
        { text: richtig, feedback: `Richtig! Zuerst kommt ${richtig}.` },
        ...[mitte, quer1, quer2].map((p) => ({ text: p, feedback: feedbackFuer(p) })),
      ],
      richtig: 0,
      mischen: true,
      hinweise: hinweise(tok),
      erklaerung: erklaerung(),
    })
  }

  /* ---------- Ergebnis: mittel und schwer ---------- */
  type Fall = { s: string; schwer: Schwierigkeit; tippen: boolean }
  const faelle: Fall[] = []
  const mittel: [string, boolean][] = [
    ['4 + 3 · 5', false], ['6 + 2 · 7', true], ['8 + 5 · 3', false], ['2 + 6 · 4', true],
    ['3 · 5 + 4', false], ['4 · 6 + 3', true],
    ['20 − 3 · 5', false], ['30 − 4 · 6', true], ['18 − 2 · 7', false], ['25 − 3 · 4', true],
    ['4 · 5 − 3', false], ['6 · 3 − 8', true],
    ['12 + 8 : 4', false], ['20 + 15 : 5', true], ['30 − 18 : 3', false],
    ['( 3 + 4 ) · 2', true], ['( 5 + 2 ) · 6', false], ['( 9 − 4 ) · 3', true], ['( 12 − 5 ) · 2', false],
    ['2 · ( 4 + 3 )', true],
  ]
  mittel.forEach(([s, t]) => faelle.push({ s, schwer: 2, tippen: t }))
  const schwer: [string, boolean][] = [
    ['2 · 3 + 4 · 5', true], ['3 · 4 + 2 · 6', false], ['5 · 2 + 3 · 4', true], ['6 · 2 + 4 · 3', true],
    ['20 − 2 · 3 − 4', false], ['5 + 3 · 4 − 2', true], ['10 + 2 · 6 − 5', true],
    ['5 · 6 − 4 · 3', true], ['8 · 3 − 2 · 5', false],
    ['( 3 + 4 ) · ( 5 − 2 )', true], ['30 − ( 2 + 3 ) · 4', true], ['( 12 − 4 ) : 2 + 5', false],
  ]
  schwer.forEach(([s, t]) => faelle.push({ s, schwer: 3, tippen: t }))

  for (const f of faelle) {
    const tok = teile(f.s)
    const richtig = reihenfolgeRechne(tok, true)
    const z = zuerst(tok)
    const kandidaten: { zahl: number; feedback: string }[] = []
    const links = reihenfolgeRechne(tok, false)
    kandidaten.push({
      zahl: links,
      feedback: hatKlammer(tok) ? `Hier fehlt die Klammer: ${z} kommt zuerst.` : `Du hast von links nach rechts gerechnet. Mal und Geteilt kommen zuerst: ${z}.`,
    })
    if (hatKlammer(tok)) kandidaten.push({ zahl: reihenfolgeRechne(ohneKlammern(tok), true), feedback: `Die Klammer kommt zuerst: ${z}.` })
    const zahlen = ohneKlammern(tok)
    if (zahlen.length === 5) {
      /* die zwei möglichen Gruppierungen von drei Zahlen */
      const [a, o1, b, o2, c] = zahlen
      kandidaten.push({ zahl: reihenfolgeRechne(['(', a, o1, b, ')', o2, c], true), feedback: `Du hast ${a} ${o1} ${b} zuerst gerechnet. Zuerst kommt ${z}.` })
      kandidaten.push({ zahl: reihenfolgeRechne([a, o1, '(', b, o2, c, ')'], true), feedback: `Du hast ${b} ${o2} ${c} zuerst gerechnet. Zuerst kommt ${z}.` })
    }
    const falsche: { zahl: number; feedback: string }[] = []
    for (const k of kandidaten) if (Number.isInteger(k.zahl) && k.zahl > 0 && k.zahl !== richtig && !falsche.some((e) => e.zahl === k.zahl)) falsche.push(k)
    for (let d = 1; falsche.length < 3; d++) {
      for (const zz of [richtig + d, richtig - d]) {
        if (falsche.length < 3 && zz > 0 && zz !== richtig && !falsche.some((e) => e.zahl === zz)) falsche.push({ zahl: zz, feedback: `Rechne genau. Zuerst kommt ${z}.` })
      }
    }
    const antwort = { text: String(richtig), feedback: `Richtig! Zuerst ${z}, dann der Rest: ${reihenfolgeText(tok)} = ${richtig}.` }
    const gemeinsam = {
      id: `reihenfolge-${f.schwer === 2 ? 'mittel' : 'schwer'}-${f.s.replace(/ /g, '')}${f.tippen ? '-e' : ''}`,
      vorlage: 'reihenfolge',
      schwierigkeit: f.schwer,
      themaId,
      stufe,
      frage: `Rechne aus: ${reihenfolgeText(tok)}`,
      bild: null,
      hinweise: hinweise(tok),
      erklaerung: erklaerung(),
    }
    if (f.tippen) {
      aufgaben.push({
        ...gemeinsam,
        antworten: [antwort],
        richtig: 0,
        mischen: false,
        zahl: {
          wert: richtig,
          gesamt: -1,
          nenner: -1,
          restZahl: -1,
          etikett: 'Ergebnis:',
          stellen: 3,
          fehler: falsche.map((e) => ({ wert: e.zahl, text: e.feedback })),
          rueck: { gesamt: '', nenner: '', rest: '', sonst: `Rechne zuerst ${z}. Dann den Rest.` },
        },
      })
    } else {
      aufgaben.push({ ...gemeinsam, antworten: [antwort, ...falsche.slice(0, 3).map((e) => ({ text: String(e.zahl), feedback: e.feedback }))], richtig: 0, mischen: true })
    }
  }

  /* ---------- schwer: Setze Klammern ---------- */
  /** [Zahlen a b c d, gesuchte Form: 0 ohne, 1 (a+b)·c+d, 2 a+b·(c+d), 3 (a+b)·(c+d)] */
  const klammern: [[number, number, number, number], number][] = [
    [[2, 3, 4, 1], 3],
    [[1, 2, 3, 4], 2],
    [[3, 2, 4, 2], 1],
    [[2, 4, 3, 1], 1],
  ]
  for (const [[a, b, c, d], gesucht] of klammern) {
    const formen: string[][] = [
      [String(a), '+', String(b), '·', String(c), '+', String(d)],
      ['(', String(a), '+', String(b), ')', '·', String(c), '+', String(d)],
      [String(a), '+', String(b), '·', '(', String(c), '+', String(d), ')'],
      ['(', String(a), '+', String(b), ')', '·', '(', String(c), '+', String(d), ')'],
    ]
    const werte = formen.map((t) => reihenfolgeRechne(t, true))
    const ziel = werte[gesucht]
    const ohne = reihenfolgeText(formen[0])
    const gleichung = (i: number) => `${reihenfolgeText(formen[i])} = ${werte[i]}`
    const ids = [0, 1, 2, 3]
    aufgaben.push({
      id: `reihenfolge-klammern-${a}${b}${c}${d}`,
      vorlage: 'reihenfolge',
      schwierigkeit: 3,
      themaId,
      stufe,
      frage: `Wo müssen Klammern stehen, damit die Rechnung stimmt? ${ohne} = ${ziel}`,
      bild: null,
      antworten: [
        { text: reihenfolgeText(formen[gesucht]), feedback: `Richtig! ${gleichung(gesucht)}.` },
        ...ids.filter((i) => i !== gesucht).map((i) => ({ text: i === 0 ? `${ohne} (ohne Klammern)` : reihenfolgeText(formen[i]), feedback: `Das ergibt ${werte[i]}, nicht ${ziel}. ${gleichung(i)}.` })),
      ],
      richtig: 0,
      mischen: true,
      hinweise: ['Probiere die Möglichkeiten aus und rechne jede nach.', 'Was in der Klammer steht, rechnest du zuerst.'],
      erklaerung: erklaerung(),
    })
  }

  return aufgaben
}


/* ---------- Thema «Terme und Variablen», Lernziel «Figurenfolgen weiterführen und darstellen» ---------- */

/** Die Erklärung zur Figurenfolge (4 Karten), gleich für alle Hölzchen-Aufgaben */
function hoelzchenErklaerung(form: HoelzchenForm): Pick<Aufgabe['erklaerung'], 'schritte' | 'merkeTitel' | 'merkeBild' | 'merkeHoelzchen' | 'merke' | 'kontrolle'> {
  const zuwachs = hoelzchenZuwachs(form)
  return {
    schritte: [
      { titel: 'Figur 1', text: `Figur 1 hat ${hoelzchenAnzahl(form, 1)} Hölzchen.`, bild: null, hoelzchen: { form, figur: 1 } },
      { titel: 'Figur 2 entsteht', text: `Für ${einNeuesWort(form)} kommen ${zuwachs} Hölzchen dazu (grün). Figur 2 hat ${hoelzchenAnzahl(form, 2)} Hölzchen.`, bild: null, hoelzchen: { form, figur: 2, neu: true } },
      { titel: 'Figur 3 entsteht', text: `Wieder kommen ${zuwachs} Hölzchen dazu. Es kommt jedes Mal gleich viel dazu. Figur 3 hat ${hoelzchenAnzahl(form, 3)} Hölzchen.`, bild: null, hoelzchen: { form, figur: 3, neu: true } },
    ],
    merkeTitel: 'Figurenfolge weiterführen',
    merkeBild: null,
    merkeHoelzchen: { form, reihe: [1, 2, 3] },
    merke: `Bei jeder neuen Figur kommt gleich viel dazu.\nHier sind es immer ${zuwachs} Hölzchen mehr.`,
    kontrolle: null,
  }
}

/** Level 1: höchstens 50 Hölzchen. Zu grosse Aufgaben (zum Beispiel mit Sechsecken in hohen Figuren) fallen weg. */
function hoechstens50(liste: Aufgabe[]): Aufgabe[] {
  const zahlen = (a: Aufgabe): number[] => {
    const t = [a.frage, ...a.antworten.map((x) => x.text)].join(' ')
    const l = (t.match(/\d+/g) ?? []).map(Number)
    if (a.zahl) l.push(a.zahl.wert)
    if (a.tabelle) l.push(...a.tabelle.werte)
    if (a.tabelleFehler) l.push(...a.tabelleFehler.werte)
    if (a.folge) l.push(hoelzchenAnzahl(a.folge.form, Math.max(...a.folge.zeige, a.folge.n)))
    return l
  }
  return liste.filter((a) => Math.max(...zahlen(a)) <= 50)
}

/** Figur legen (Lernziel 1.1): Das Kind legt Figur n aus Hölzchen.
 *  Leicht: Figur 2 bis 4, alle früheren Figuren sind zu sehen.
 *  Mittel: Figur 5 bis 7, nur Figur 1 bis 3 (oder 1 und 2) sind zu sehen.
 *  Schwer: Figur 8 bis 10, nur Figur 1 und 2 (oder 1 und 3) sind zu sehen: Das Kind muss die Regel selbst finden.
 *  Formen: Zuwachs 2 oder 3, keine Sechsecke. Höchstens 31 Hölzchen. Die Erklärung ist zum Mitmachen (HoelzchenErklaerung). */
export function figurLegenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  /** Form der Mini-Frage in der Erklärung: eine andere als die der Aufgabe */
  const andere: Record<string, HoelzchenForm> = { quadrate: 'treppe', dreiecke: 'rechtecke', treppe: 'dreiecke', zickzack: 'quadrate', rechtecke: 'zickzack' }
  for (const form of ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke'] as const) {
    const zuwachs = hoelzchenZuwachs(form)
    for (let n = 2; n <= 10; n++) {
      const varianten: number[][] = n <= 4 ? [Array.from({ length: n - 1 }, (_, i) => i + 1)] : n <= 7 ? [[1, 2, 3], [1, 2]] : [[1, 2], [1, 3]]
      varianten.forEach((zeige, v) => {
        const ist = hoelzchenAnzahl(form, n)
        const letzte = zeige[zeige.length - 1]
        const vorletzte = zeige[zeige.length - 2]
        const schritte = n - letzte
        const hinweis1 = vorletzte !== undefined
          ? `Zähle die Hölzchen von Figur ${vorletzte} und von Figur ${letzte}. Wie viele sind es mehr?`
          : `Figur ${letzte} hat ${hoelzchenAnzahl(form, letzte)} Hölzchen. Wie viele kommen bei Figur ${letzte + 1} dazu?`
        ergebnis.push({
          id: `figur-legen-${form}-${n}-${v + 1}`,
          vorlage: 'figur-legen',
          schwierigkeit: n <= 4 ? 1 : n <= 7 ? 2 : 3,
          themaId,
          stufe,
          frage: `Lege Figur ${n}.`,
          bild: null,
          antworten: [{ text: `${ist} Hölzchen`, feedback: `Figur ${n} hat ${ist} Hölzchen. Bei jeder Figur kommen ${zuwachs} dazu.` }],
          richtig: 0,
          mischen: false,
          legen: { form, n, zeige },
          hinweise: [
            hinweis1,
            `Es kommen immer ${zuwachs} Hölzchen dazu. Von Figur ${letzte} bis Figur ${n} ${schritte === 1 ? 'ist es 1 Schritt' : `sind es ${schritte} Schritte`}.`,
            `Die neuen Hölzchen von Figur ${n} leuchten im Feld auf.`,
          ],
          erklaerung: {
            ...hoelzchenErklaerung(form),
            hoelzchenMitmach: { form, frage: { form: andere[form], n: 4 } },
          },
        })
      })
    }
  }
  return ergebnis
}


/** Wie viele kommen dazu? (Lernziel 1.1, Zahl eintippen): Das Kind sieht zwei oder drei Figuren einer Reihe (oder zwei Hölzchenzahlen im Text) und tippt, wie viele Hölzchen bei jeder neuen Figur dazukommen.
 *  Leicht: aufeinanderfolgende Figuren (1 bis 3, 2 bis 4). Mittel: Lücke von 2 Schritten (Figur 2 und 4, 3 und 5): Das Kind muss teilen.
 *  Schwer: 3 bis 4 Schritte, als Bild (3 und 7, 2 und 6) oder nur als Zahlen im Text (Figur 3 und 6, Figur 2 und 7). */
export function figurDazuAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  /** Form der Mini-Frage in Karte 3 der Erklärung: eine andere Folge */
  const andere: Record<string, HoelzchenForm> = { quadrate: 'treppe', dreiecke: 'rechtecke', treppe: 'dreiecke', zickzack: 'quadrate', rechtecke: 'zickzack', sechsecke: 'dreiecke' }
  const varianten: { schw: Schwierigkeit; zeige: number[]; text?: boolean }[] = [
    { schw: 1, zeige: [1, 2, 3] }, { schw: 1, zeige: [2, 3, 4] },
    { schw: 2, zeige: [2, 4] }, { schw: 2, zeige: [3, 5] },
    { schw: 3, zeige: [3, 7] }, { schw: 3, zeige: [2, 6] },
    { schw: 3, zeige: [3, 6], text: true }, { schw: 3, zeige: [2, 7], text: true },
  ]
  for (const form of ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke', 'sechsecke'] as const) {
    const z = hoelzchenZuwachs(form)
    const H = (n: number) => hoelzchenAnzahl(form, n)
    varianten.forEach(({ schw, zeige, text }, v) => {
      if (form === 'sechsecke' && schw < 3) return
      const letzte = zeige[zeige.length - 1]
      const vorletzte = zeige[zeige.length - 2]
      const schritte = letzte - vorletzte
      const diff = H(letzte) - H(vorletzte)
      const weg = `Von Figur ${vorletzte} bis Figur ${letzte} kommen ${diff} Hölzchen dazu: ${H(letzte)} − ${H(vorletzte)} = ${diff}. ${schritte > 1 ? `Das sind ${schritte} Schritte: ${diff} : ${schritte} = ${z}. ` : ''}Bei jeder neuen Figur kommen ${z} Hölzchen dazu.`
      const fehler: { wert: number; text: string }[] = []
      if (schritte > 1) fehler.push({ wert: diff, text: `Von Figur ${vorletzte} bis Figur ${letzte} sind es ${schritte} Schritte. Teile ${diff} durch ${schritte}.` })
      fehler.push(
        { wert: H(letzte), text: `Das sind alle Hölzchen von Figur ${letzte}. Gesucht sind nur die neuen Hölzchen bei einem Schritt.` },
        { wert: H(vorletzte), text: `Das sind alle Hölzchen von Figur ${vorletzte}. Gesucht sind nur die neuen Hölzchen bei einem Schritt.` },
        { wert: 1, text: `Du hast nur ${einNeuesWort(form)} gezählt. Zähle alle neuen Hölzchen.` },
      )
      const einmalig = fehler.filter((f, i) => f.wert !== z && fehler.findIndex((g) => g.wert === f.wert) === i)
      const mini = andere[form]
      ergebnis.push({
        id: `figur-dazu-${form}-${v + 1}`,
        vorlage: 'figur-dazu',
        schwierigkeit: schw,
        themaId,
        stufe,
        frage: text
          ? `Figur ${vorletzte} hat ${H(vorletzte)} Hölzchen. Figur ${letzte} hat ${H(letzte)} Hölzchen. Wie viele Hölzchen kommen bei jeder neuen Figur dazu?`
          : 'Wie viele Hölzchen kommen bei jeder neuen Figur dazu?',
        bild: null,
        antworten: [{ text: String(z), feedback: weg }],
        richtig: 0,
        mischen: false,
        ...(text ? {} : { folge: { form, n: letzte, zeige, ohneGesucht: true } }),
        zahl: {
          wert: z,
          gesamt: -1,
          nenner: -1,
          restZahl: -1,
          etikett: 'Neue Hölzchen:',
          stellen: 2,
          weg,
          rueck: { gesamt: '', nenner: '', rest: '', sonst: '' },
          zuWenig: 'Das ist zu wenig. Es kommen bei jeder neuen Figur gleich viele Hölzchen dazu.',
          zuViel: 'Das ist zu viel. Es kommen bei jeder neuen Figur gleich viele Hölzchen dazu.',
          fehler: einmalig,
        },
        hinweise: schritte > 1
          ? [
              `Zähle die Hölzchen von Figur ${vorletzte} und von Figur ${letzte}. Wie viele Hölzchen kommen zusammen dazu?`,
              `Wie viele Schritte sind es von Figur ${vorletzte} bis Figur ${letzte}?`,
              text ? `Teile die neuen Hölzchen (${diff}) durch die Schritte (${schritte}).` : `Die neuen Hölzchen von Figur ${letzte} leuchten im Bild auf. Teile alle neuen Hölzchen durch die Schritte.`,
            ]
          : [
              `Zähle die Hölzchen von Figur ${vorletzte} und von Figur ${letzte}.`,
              'Wie viele sind es mehr? Das sind die neuen Hölzchen.',
              `Die neuen Hölzchen von Figur ${letzte} leuchten im Bild auf.`,
            ],
        hinweisStrahl: { ab: 1, strahl: { von: H(vorletzte), schritt: z, vonFigur: vorletzte, anzahl: schritte, sprung: '?', zwischen: false } },
        erklaerung: {
          ...hoelzchenErklaerung(form),
          hoelzchenDazuMitmach: { form, frage: { form: mini } },
        },
      })
    })
  }
  return hoechstens50(ergebnis)
}


/** Wie viele Hölzchen? (Lernziel 1.1, Zahl eintippen): Das Kind wendet die Regel der Reihe an und sagt die Hölzchenzahl einer weiter hinten liegenden Figur voraus.
 *  Leicht: die nächste Figur (Figur 4 nach 1 bis 3, Figur 5 nach 2 bis 4). Mittel: 3 bis 4 Figuren weiter (nur 2 Figuren zu sehen).
 *  Schwer: Figur 9 oder 10 (2 Figuren zu sehen) oder nur im Text: «Figur 4 hat 13 Hölzchen. Bei jeder neuen Figur kommen 3 dazu.» */
export function figurZahlAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  /** Form der Mini-Frage in Karte 3 der Erklärung: eine andere Folge */
  const andere: Record<string, HoelzchenForm> = { quadrate: 'treppe', dreiecke: 'rechtecke', treppe: 'dreiecke', zickzack: 'quadrate', rechtecke: 'zickzack', sechsecke: 'dreiecke' }
  const varianten: { schw: Schwierigkeit; zeige: number[]; n: number; text?: boolean }[] = [
    { schw: 1, zeige: [1, 2, 3], n: 4 }, { schw: 1, zeige: [2, 3, 4], n: 5 },
    { schw: 2, zeige: [2, 3], n: 6 }, { schw: 2, zeige: [3, 4], n: 7 },
    { schw: 3, zeige: [2, 3], n: 9 }, { schw: 3, zeige: [3, 4], n: 10 },
    { schw: 3, zeige: [4], n: 8, text: true }, { schw: 3, zeige: [3], n: 9, text: true },
  ]
  for (const form of ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke', 'sechsecke'] as const) {
    const z = hoelzchenZuwachs(form)
    const H = (n: number) => hoelzchenAnzahl(form, n)
    varianten.forEach(({ schw, zeige, n, text }, v) => {
      if (form === 'sechsecke' && schw < 3) return
      const letzte = zeige[zeige.length - 1]
      const schritte = n - letzte
      const ist = H(n)
      const weg = `Von Figur ${letzte} bis Figur ${n} ${schritte === 1 ? 'ist es 1 Schritt' : `sind es ${schritte} Schritte`}. Bei jedem kommen ${z} Hölzchen dazu: ${H(letzte)} + ${schritte === 1 ? z : `${schritte} ⋅ ${z}`} = ${ist}.`
      const fehler: { wert: number; text: string }[] = [
        { wert: H(letzte), text: `Das sind die Hölzchen von Figur ${letzte}. Bis Figur ${n} kommen noch Hölzchen dazu.` },
      ]
      if (schritte > 1) fehler.push({ wert: H(letzte) + z, text: `Du hast nur einen Schritt gerechnet. Von Figur ${letzte} bis Figur ${n} sind es ${schritte} Schritte, bei jedem kommen ${z} Hölzchen dazu.` })
      if (n % letzte === 0) fehler.push({ wert: (H(letzte) * n) / letzte, text: `Figur ${n} hat nicht ${n / letzte} mal so viele Hölzchen wie Figur ${letzte}. Bei jeder Figur kommen gleich viele dazu.` })
      if (hoelzchenStart(form) > 0) fehler.push({ wert: z * n, text: `Du hast ${z} ⋅ ${n} gerechnet. Figur 1 hat aber schon ${H(1)} Hölzchen, nicht nur ${z}. Die Hölzchen am Anfang fehlen.` })
      const einmalig = fehler.filter((f, i) => f.wert !== ist && fehler.findIndex((g) => g.wert === f.wert) === i)
      const mini = andere[form]
      ergebnis.push({
        id: `figur-zahl-${form}-${v + 1}`,
        vorlage: 'figur-zahl',
        schwierigkeit: schw,
        themaId,
        stufe,
        frage: text
          ? `Figur ${letzte} hat ${H(letzte)} Hölzchen. Bei jeder neuen Figur kommen ${z} Hölzchen dazu. Wie viele Hölzchen hat Figur ${n}?`
          : `Wie viele Hölzchen hat Figur ${n}?`,
        bild: null,
        antworten: [{ text: String(ist), feedback: weg }],
        richtig: 0,
        mischen: false,
        ...(text ? {} : { folge: { form, n, zeige } }),
        zahl: {
          wert: ist,
          gesamt: -1,
          nenner: -1,
          restZahl: -1,
          etikett: 'Hölzchen:',
          stellen: 2,
          weg,
          rueck: { gesamt: '', nenner: '', rest: '', sonst: '' },
          zuWenig: `Das ist zu wenig. Rechne von Figur ${letzte} aus weiter.`,
          zuViel: `Das ist zu viel. Rechne von Figur ${letzte} aus weiter.`,
          fehler: einmalig,
        },
        hinweise: [
          text ? `Von Figur ${letzte} bis Figur ${n}: Wie viele Schritte sind es?` : 'Wie viele Hölzchen kommen bei jeder neuen Figur dazu?',
          text ? 'Wie viele Hölzchen kommen bei allen Schritten zusammen dazu?' : `Wie viele Schritte sind es von Figur ${letzte} bis Figur ${n}?`,
          `Figur ${letzte} hat ${H(letzte)} Hölzchen. Dazu ${schritte === 1 ? 'kommt 1 Schritt' : `kommen ${schritte} Schritte`} mit je ${z} Hölzchen.`,
        ],
        hinweisStrahl: { ab: 1, strahl: { von: H(letzte), schritt: z, vonFigur: letzte, anzahl: schritte, verdeckt: 'wert', ...(schritte > 2 ? { kurz: true } : {}) } },
        erklaerung: {
          ...hoelzchenErklaerung(form),
          hoelzchenWeiterMitmach: { form, frage: { form: mini } },
        },
      })
    })
  }
  return hoechstens50(ergebnis)
}


/** Welche Figur? (Lernziel 1.2, Zahl eintippen): Das Kind weiss, wie viele Hölzchen eine Figur hat, und sagt, die wievielte Figur das ist.
 *  Leicht: 1 bis 2 Schritte nach der letzten gezeigten Figur. Mittel: 4 Schritte, nur 2 Figuren zu sehen.
 *  Schwer: Figur 9 oder 10 (2 Figuren zu sehen) oder die Reihe nur im Text. */
export function figurRueckwaertsAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  /** Form der Mini-Frage in Karte 3 der Erklärung: eine andere Folge */
  const andere: Record<string, HoelzchenForm> = { quadrate: 'treppe', dreiecke: 'rechtecke', treppe: 'dreiecke', zickzack: 'quadrate', rechtecke: 'zickzack', sechsecke: 'dreiecke' }
  const varianten: { schw: Schwierigkeit; zeige: number[]; n: number; text?: boolean }[] = [
    { schw: 1, zeige: [1, 2, 3], n: 4 }, { schw: 1, zeige: [1, 2, 3], n: 5 },
    { schw: 2, zeige: [2, 3], n: 6 }, { schw: 2, zeige: [3, 4], n: 8 },
    { schw: 3, zeige: [2, 3], n: 9 }, { schw: 3, zeige: [3, 4], n: 10 },
    { schw: 3, zeige: [4], n: 9, text: true }, { schw: 3, zeige: [3], n: 10, text: true },
  ]
  for (const form of ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke', 'sechsecke'] as const) {
    const z = hoelzchenZuwachs(form)
    const H = (m: number) => hoelzchenAnzahl(form, m)
    varianten.forEach(({ schw, zeige, n, text }, v) => {
      if (form === 'sechsecke' && schw < 3) return
      const letzte = zeige[zeige.length - 1]
      const schritte = n - letzte
      const ist = H(n)
      const diff = ist - H(letzte)
      const weg = `Figur ${letzte} hat ${H(letzte)} Hölzchen. Bis ${ist} fehlen ${diff} Hölzchen: ${ist} − ${H(letzte)} = ${diff}. Bei jedem Schritt kommen ${z} dazu: ${diff} : ${z} = ${schritte}. Zähle die Schritte zu ${letzte}: ${letzte} + ${schritte} = ${n}.`
      const fehler: { wert: number; text: string }[] = [
        { wert: ist, text: 'Das ist die Zahl der Hölzchen. Gesucht ist die Nummer der Figur.' },
        { wert: schritte, text: `Das sind die Schritte nach Figur ${letzte}. Gesucht ist die Nummer der Figur, nicht die Zahl der Schritte.` },
      ]
      if (hoelzchenStart(form) > 0) fehler.push({ wert: Math.round(ist / z), text: `Figur 1 hat schon ${H(1)} Hölzchen, nicht nur ${z}. Rechne von Figur ${letzte} aus weiter.` })
      fehler.push(
        { wert: n - 1, text: `Figur ${n - 1} hat ${H(n - 1)} Hölzchen, nicht ${ist}. Gesucht ist eine spätere Figur.` },
        { wert: n + 1, text: `Figur ${n + 1} hat ${H(n + 1)} Hölzchen, nicht ${ist}. Gesucht ist eine frühere Figur.` },
      )
      const einmalig = fehler.filter((f, i) => f.wert !== n && fehler.findIndex((g) => g.wert === f.wert) === i)
      const mini = andere[form]
      ergebnis.push({
        id: `figur-rueckwaerts-${form}-${v + 1}`,
        vorlage: 'figur-rueckwaerts',
        schwierigkeit: schw,
        themaId,
        stufe,
        frage: text
          ? `Figur ${letzte} hat ${H(letzte)} Hölzchen. Bei jeder neuen Figur kommen ${z} Hölzchen dazu. Die wievielte Figur hat ${ist} Hölzchen?`
          : `Die wievielte Figur hat ${ist} Hölzchen?`,
        bild: null,
        antworten: [{ text: String(n), feedback: weg }],
        richtig: 0,
        mischen: false,
        ...(text ? {} : { folge: { form, n, zeige, rueckwaerts: true } }),
        zahl: {
          wert: n,
          gesamt: -1,
          nenner: -1,
          restZahl: -1,
          etikett: 'Figur:',
          stellen: 2,
          weg,
          rueck: { gesamt: '', nenner: '', rest: '', sonst: '' },
          zuWenig: `Das ist zu früh in der Folge. Rechne von Figur ${letzte} aus weiter.`,
          zuViel: `Das ist schon zu weit. Rechne von Figur ${letzte} aus weiter.`,
          fehler: einmalig,
        },
        hinweise: [
          'Wie viele Hölzchen kommen bei jeder neuen Figur dazu?',
          `Figur ${letzte} hat ${H(letzte)} Hölzchen. Wie viele Hölzchen fehlen bis ${ist}? Wie viele Schritte sind das?`,
          `Es ${schritte === 1 ? 'ist 1 Schritt' : `sind ${schritte} Schritte`} nach Figur ${letzte}. Welche Figur ist das?`,
        ],
        hinweisStrahl: { ab: 1, strahl: { von: H(letzte), schritt: z, vonFigur: letzte, anzahl: schritte, kurz: true, verdeckt: 'figur' } },
        erklaerung: {
          ...hoelzchenErklaerung(form),
          hoelzchenRueckMitmach: { form, frage: { form: mini } },
        },
      })
    })
  }
  return hoechstens50(ergebnis)
}

/** Tabelle ausfüllen (Lernziel 1.3, Eingabe): Das Kind trägt die fehlenden Hölzchenzahlen in eine Tabelle ein (Figur → Hölzchen).
 *  Leicht: 3 Figuren gezeichnet, 1 bis 2 Zahlen schon da. Mittel: 2 Figuren gezeichnet, die Zahlen stehen nicht nebeneinander (Sprung selbst berechnen), Lücken vorne, in der Mitte und hinten.
 *  Schwer: nur im Text, entweder 1 Zahl mit Zuwachs oder 2 Zahlen weit auseinander («Figur 3 hat 11 Hölzchen. Figur 6 hat 20 Hölzchen.»), die Tabelle geht bis Figur 9 oder 10. */
export function tabelleAusfuellenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const andere: Record<string, HoelzchenForm> = { quadrate: 'treppe', dreiecke: 'rechtecke', treppe: 'dreiecke', zickzack: 'quadrate', rechtecke: 'zickzack', sechsecke: 'dreiecke' }
  /* «gib» = Figuren, deren Zahl schon in der Tabelle steht. «zeige» = gezeichnete Figuren. «text»: «eins» = eine Zahl und der Zuwachs im Text, «zwei» = zwei Zahlen im Text (der Zuwachs muss erst berechnet werden). */
  const varianten: { schw: Schwierigkeit; zeige: number[]; gib: number[]; von: number; bis: number; text?: 'eins' | 'zwei' }[] = [
    { schw: 1, zeige: [1, 2, 3], gib: [1, 2], von: 1, bis: 5 }, { schw: 1, zeige: [1, 2, 3], gib: [1, 3], von: 1, bis: 6 },
    { schw: 2, zeige: [2, 4], gib: [2, 4], von: 1, bis: 7 }, { schw: 2, zeige: [3, 5], gib: [3, 5], von: 1, bis: 7 }, { schw: 2, zeige: [2, 5], gib: [2, 5], von: 1, bis: 8 },
    { schw: 3, zeige: [], gib: [3, 6], von: 1, bis: 9, text: 'zwei' }, { schw: 3, zeige: [], gib: [2, 7], von: 1, bis: 10, text: 'zwei' }, { schw: 3, zeige: [], gib: [5], von: 1, bis: 9, text: 'eins' },
  ]
  for (const form of ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke', 'sechsecke'] as const) {
    const z = hoelzchenZuwachs(form)
    const H = (m: number) => hoelzchenAnzahl(form, m)
    varianten.forEach(({ schw, zeige, gib, von, bis, text }, v) => {
      if (form === 'sechsecke' && schw < 3) return
      const figuren = Array.from({ length: bis - von + 1 }, (_, i) => von + i)
      const werte = figuren.map(H)
      const gegeben = figuren.map((f) => gib.includes(f))
      const anker = gib[0]
      const leere = figuren.filter((_, i) => !gegeben[i])
      const fehler = figuren.map((f, i) => {
        const liste: { wert: number; text: string }[] = []
        if (gegeben[i]) return liste
        const links = f > 1 ? H(f - 1) : null
        const rechts = H(f + 1)
        const vorne = f < anker
        liste.push({ wert: z, text: vorne ? `Das sind nur die neuen Hölzchen. Figur ${f} hat mehr Hölzchen als ${z}.` : `Das sind nur die neuen Hölzchen. In Figur ${f} liegen schon alle von Figur ${f - 1}, dazu kommen ${z}.` })
        liste.push({ wert: f, text: 'Hier steht, wie viele Hölzchen die Figur hat, nicht ihre Nummer.' })
        if (links !== null && !vorne) liste.push({ wert: links, text: `Figur ${f} hat mehr Hölzchen als Figur ${f - 1}.` })
        if (vorne) liste.push({ wert: rechts, text: `Figur ${f} hat weniger Hölzchen als Figur ${f + 1}.` }, { wert: rechts + z, text: `Nach links geht es zurück: Figur ${f} hat ${z} Hölzchen weniger als Figur ${f + 1}, es wird abgezogen.` })
        if (links !== null && !vorne) liste.push({ wert: 2 * links, text: 'Es kommen immer gleich viele dazu, nicht doppelt so viele.' })
        return liste.filter((x, k) => x.wert !== H(f) && liste.findIndex((y) => y.wert === x.wert) === k)
      })
      const allgemein = figuren.map((f) => (f < anker ? `Figur ${f} liegt vor Figur ${f + 1}. Rechne von Figur ${f + 1} aus zurück: Es sind immer ${z} Hölzchen weniger.` : `Rechne von Figur ${f - 1} aus weiter: Es kommen immer ${z} Hölzchen dazu.`))
      const mini = andere[form]
      const richtigText = figuren.map((f, i) => `Figur ${f}: ${werte[i]}`).join(', ')
      const weg = `Bei jeder neuen Figur kommen ${z} Hölzchen dazu. Nach rechts zählst du ${z} dazu, nach links ziehst du ${z} ab.`
      const ersteLeere = leere[0]
      const ersteVorne = ersteLeere < anker
      ergebnis.push({
        id: `tabelle-ausfuellen-${form}-${v + 1}`,
        vorlage: 'tabelle-ausfuellen',
        schwierigkeit: schw,
        themaId,
        stufe,
        frage: text === 'eins' ? `Fülle die Tabelle aus. Figur ${gib[0]} hat ${H(gib[0])} Hölzchen. Bei jeder neuen Figur kommen ${z} Hölzchen dazu.` : text === 'zwei' ? `Fülle die Tabelle aus. Figur ${gib[0]} hat ${H(gib[0])} Hölzchen. Figur ${gib[1]} hat ${H(gib[1])} Hölzchen.` : 'Fülle die Tabelle aus.',
        bild: null,
        antworten: [{ text: richtigText, feedback: weg }],
        richtig: 0,
        mischen: false,
        ...(text ? {} : { folge: { form, n: 0, zeige, ohneGesucht: true } }),
        tabelle: { figuren, werte, gegeben, fehler, allgemein },
        hinweise: [
          text === 'eins' ? 'Wie viele Hölzchen kommen bei jeder neuen Figur dazu? Das steht im Text.' : `Von Figur ${gib[0]} bis Figur ${gib[1]}: Wie viele Hölzchen sind es mehr? Wie viele Schritte sind das?`,
          'Von Figur zu Figur kommen immer gleich viele Hölzchen dazu. Nach rechts wird es mehr, nach links weniger.',
          `Die erste leere Zelle ist Figur ${ersteLeere}. Sie liegt ${ersteVorne ? 'links' : 'rechts'} von Figur ${ersteVorne ? ersteLeere + 1 : ersteLeere - 1}. ${ersteVorne ? 'Nimm die neuen Hölzchen weg.' : 'Zähle die neuen Hölzchen dazu.'}`,
        ],
        hinweisStrahl: { ab: 1, strahl: { von: H(gib[0]), schritt: z, vonFigur: gib[0], anzahl: 3, kurz: true } },
        erklaerung: {
          ...hoelzchenErklaerung(form),
          hoelzchenTabelleMitmach: { form, frage: { form: mini } },
        },
      })
    })
  }
  return hoechstens50(ergebnis)
}

/** Fehler in der Tabelle finden (Lernziel 1.3): Eine fertige Tabelle hat eine falsche Zahl. Das Kind tippt sie an (Teil 1) und tippt die richtige Zahl ein (Teil 2).
 *  Leicht: 3 Figuren gezeichnet, der Fehler liegt hinten (Nachbarzahl wiederholt, um 1 zu wenig). Mittel: 2 Figuren gezeichnet, Fehler vorne, in der Mitte oder «nur der Zuwachs».
 *  Schwer: nur im Text, kleine Fehler (Zahlendreher) oder ein Folgefehler: ab einer Zahl ist alles um 1 daneben, gesucht ist die erste falsche Zahl. */
export function tabelleFehlerAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const andere: Record<string, HoelzchenForm> = { quadrate: 'treppe', dreiecke: 'rechtecke', treppe: 'dreiecke', zickzack: 'quadrate', rechtecke: 'zickzack', sechsecke: 'dreiecke' }
  type Art = 'wiederholt' | 'zuWenig' | 'zuViel' | 'dreher' | 'zuwachs' | 'folge+' | 'folge-'
  const varianten: { schw: Schwierigkeit; zeige: number[]; anker: number; bis: number; fehler: number; art: Art; text?: boolean }[] = [
    { schw: 1, zeige: [1, 2, 3], anker: 1, bis: 6, fehler: 4, art: 'wiederholt' }, { schw: 1, zeige: [1, 2, 3], anker: 1, bis: 6, fehler: 5, art: 'zuWenig' },
    { schw: 2, zeige: [2, 3], anker: 2, bis: 7, fehler: 5, art: 'zuViel' }, { schw: 2, zeige: [3, 4], anker: 3, bis: 8, fehler: 2, art: 'zuWenig' }, { schw: 2, zeige: [2, 3], anker: 2, bis: 7, fehler: 6, art: 'zuwachs' },
    { schw: 3, zeige: [], anker: 3, bis: 9, fehler: 6, art: 'dreher', text: true }, { schw: 3, zeige: [], anker: 4, bis: 10, fehler: 7, art: 'folge+', text: true }, { schw: 3, zeige: [], anker: 2, bis: 9, fehler: 4, art: 'folge-', text: true },
  ]
  for (const form of ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke', 'sechsecke'] as const) {
    const z = hoelzchenZuwachs(form)
    const H = (m: number) => hoelzchenAnzahl(form, m)
    varianten.forEach(({ schw, zeige, anker, bis, fehler, art, text }, v) => {
      if (form === 'sechsecke' && schw < 3) return
      const figuren = Array.from({ length: bis }, (_, i) => i + 1)
      const werte = figuren.map(H)
      const angezeigt = [...werte]
      const k = fehler - 1
      const zweistellig = werte[k] >= 10 && werte[k] % 11 !== 0
      const dreher = zweistellig ? Number(String(werte[k]).split('').reverse().join('')) : werte[k] - 1
      const neu: Record<Art, number> = { wiederholt: werte[k - 1], zuWenig: werte[k] - 1, zuViel: werte[k] + 1, dreher: dreher > 50 || dreher === werte[k] ? werte[k] - 1 : dreher, zuwachs: z, 'folge+': werte[k] + 1, 'folge-': werte[k] - 1 }
      const folge = art === 'folge+' || art === 'folge-'
      for (let j = k; j < (folge ? bis : k + 1); j++) angezeigt[j] = werte[j] + (art === 'folge-' ? -1 : 1) * (folge ? 1 : 0) + (folge ? 0 : neu[art] - werte[j])
      const mini = andere[form]
      const richtig = werte[k]
      const frageTeil = folge ? 'Tippe auf die erste falsche Zahl.' : 'Tippe auf die falsche Zahl.'
      ergebnis.push({
        id: `tabelle-fehler-${form}-${v + 1}`,
        vorlage: 'tabelle-fehler',
        schwierigkeit: schw,
        themaId,
        stufe,
        frage: text ? `Bei jeder neuen Figur kommen ${z} Hölzchen dazu. In der Tabelle ist eine Zahl falsch. ${frageTeil}` : `In der Tabelle ist eine Zahl falsch. ${frageTeil}`,
        bild: null,
        antworten: [{ text: `Figur ${fehler}: ${richtig}`, feedback: `Figur ${fehler} hat ${richtig} Hölzchen, nicht ${angezeigt[k]}.` }],
        richtig: 0,
        mischen: false,
        ...(text ? {} : { folge: { form, n: 0, zeige, ohneGesucht: true } }),
        tabelleFehler: { figuren, werte, angezeigt, fehler: k, zuwachs: z, folge },
        hinweise: [
          text ? 'Wie viele Hölzchen kommen bei jeder neuen Figur dazu? Das steht im Text.' : 'Wie viele Hölzchen kommen bei jeder neuen Figur dazu?',
          'Von Figur zu Figur kommen immer gleich viele Hölzchen dazu. Bei einer Zelle stimmt das nicht.',
          'Prüfe jede Zelle: Zahl davor plus der Sprung. Bei welcher Zelle geht es nicht auf?',
        ],
        hinweisStrahl: { ab: 1, strahl: { von: H(anker), schritt: z, vonFigur: anker, anzahl: 3, kurz: true } },
        erklaerung: {
          ...hoelzchenErklaerung(form),
          hoelzchenFehlerMitmach: { form, frage: { form: mini } },
        },
      })
    })
  }
  return hoechstens50(ergebnis)
}

/** Rechnung mit Lücke (Lernziel 1.4, Zahl eintippen): Die Hölzchenzahl einer Figur steht als Rechnung da, eine Zahl fehlt: «4 + ☐ ⋅ 3 = 13».
 *  Drei Sorten: A = wie oft (Zahl der Schritte), B = wie viele pro Schritt, C = womit es startet.
 *  Leicht: Figur 3 bis 4 mit Bild. Mittel: Figur 5 bis 6, zwei Figuren im Bild. Schwer: nur Text, Figur 8 bis 10. */
export function rechnungLueckeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const andere: Record<string, HoelzchenForm> = { quadrate: 'treppe', dreiecke: 'rechtecke', treppe: 'dreiecke', zickzack: 'quadrate', rechtecke: 'zickzack', sechsecke: 'dreiecke' }
  type Sorte = 'A' | 'B' | 'C'
  const varianten: { schw: Schwierigkeit; zeige: number[]; n: number; sorte: Sorte; text?: boolean }[] = [
    { schw: 1, zeige: [1, 2, 3], n: 4, sorte: 'A' }, { schw: 1, zeige: [1, 2, 3], n: 4, sorte: 'B' },
    { schw: 2, zeige: [2, 3, 4], n: 5, sorte: 'A' }, { schw: 2, zeige: [3, 4, 5], n: 6, sorte: 'B' }, { schw: 2, zeige: [2, 3, 4], n: 5, sorte: 'C' },
    { schw: 3, zeige: [], n: 8, sorte: 'C', text: true }, { schw: 3, zeige: [], n: 9, sorte: 'A', text: true }, { schw: 3, zeige: [], n: 10, sorte: 'B', text: true },
  ]
  for (const form of ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke', 'sechsecke'] as const) {
    const z = hoelzchenZuwachs(form)
    const H = (m: number) => hoelzchenAnzahl(form, m)
    varianten.forEach(({ schw, zeige, n, sorte, text }, v) => {
      if (form === 'sechsecke' && schw < 3) return
      const s = n - 1
      const start = H(1)
      const ziel = H(n)
      const wert = sorte === 'A' ? s : sorte === 'B' ? z : start
      const rechnung = sorte === 'A' ? { vor: `${start} + `, nach: ` ⋅ ${z} = ${ziel}` } : sorte === 'B' ? { vor: `${start} + ${s} ⋅ `, nach: ` = ${ziel}` } : { vor: '', nach: ` + ${s} ⋅ ${z} = ${ziel}` }
      const nachrechnen = `Setze deine Zahl ein und rechne nach: Kommt ${ziel} heraus?`
      const fehler: { wert: number; text: string }[] = [{ wert: ziel, text: 'Das ist das Ergebnis. Gesucht ist die Zahl in der Lücke.' }]
      if (sorte === 'A') fehler.push(
        { wert: n, text: 'Das ist die Nummer der Figur. Gesucht ist die Zahl der Schritte.' },
        { wert: z, text: `Der Sprung ${z} steht schon da. Gesucht ist, wie oft er dazukommt.` },
        { wert: s * z, text: `Das sind die neuen Hölzchen zusammen. In die Lücke gehört nur die Zahl der Schritte.` },
      )
      if (sorte === 'B') fehler.push(
        { wert: s * z, text: 'Das sind alle neuen Hölzchen zusammen. Gesucht ist, wie viele bei einem Schritt dazukommen.' },
        { wert: s, text: `Die Zahl der Schritte (${s}) steht schon da. Gesucht ist, wie viele bei einem Schritt dazukommen.` },
        { wert: n, text: 'Das ist die Nummer der Figur. Gesucht ist, wie viele bei einem Schritt dazukommen.' },
      )
      if (sorte === 'C') fehler.push(
        { wert: s * z, text: 'Das sind die neuen Hölzchen zusammen. Gesucht ist die Zahl am Start.' },
        { wert: z, text: `Der Sprung ${z} steht schon da. Gesucht ist, womit es startet.` },
        { wert: s, text: `Die Zahl der Schritte (${s}) steht schon da. Gesucht ist, womit es startet.` },
      )
      const einmalig = fehler.filter((f, i) => f.wert !== wert && fehler.findIndex((g) => g.wert === f.wert) === i)
      const weg = sorte === 'A' ? `Von Figur 1 bis Figur ${n} sind es ${s} Schritte: ${start} + ${s} ⋅ ${z} = ${ziel}.` : sorte === 'B' ? `Bei jedem der ${s} Schritte kommen ${z} dazu: ${start} + ${s} ⋅ ${z} = ${ziel}.` : `Figur 1 hat ${start} Hölzchen: ${start} + ${s} ⋅ ${z} = ${ziel}.`
      const gegeben = sorte === 'A' ? `Figur 1 hat ${start} Hölzchen. Bei jeder neuen Figur kommen ${z} dazu. Figur ${n} hat ${ziel} Hölzchen.` : sorte === 'B' ? `Figur 1 hat ${start} Hölzchen. Figur ${n} hat ${ziel} Hölzchen.` : `Bei jeder neuen Figur kommen ${z} Hölzchen dazu. Figur ${n} hat ${ziel} Hölzchen.`
      const mini = andere[form]
      ergebnis.push({
        id: `rechnung-luecke-${form}-${v + 1}`,
        vorlage: 'rechnung-luecke',
        schwierigkeit: schw,
        themaId,
        stufe,
        frage: text ? `${gegeben} Welche Zahl fehlt in der Rechnung?` : `Figur ${n} hat ${ziel} Hölzchen. Welche Zahl fehlt in der Rechnung?`,
        bild: null,
        antworten: [{ text: String(wert), feedback: weg }],
        richtig: 0,
        mischen: false,
        ...(text ? {} : { folge: { form, n: 0, zeige, ohneGesucht: true } }),
        zahl: {
          wert,
          gesamt: -1,
          nenner: -1,
          restZahl: -1,
          stellen: 2,
          weg,
          rechnung,
          rueck: { gesamt: '', nenner: '', rest: '', sonst: nachrechnen },
          zuWenig: nachrechnen,
          zuViel: nachrechnen,
          fehler: einmalig,
        },
        hinweise: [
          sorte === 'A' ? 'Welche Zahl fehlt: Wie oft kommt der Sprung dazu?' : sorte === 'B' ? 'Welche Zahl fehlt: Wie viele Hölzchen kommen bei einem Schritt dazu?' : 'Welche Zahl fehlt: Womit startet die Folge?',
          sorte === 'A' ? `Figur 1 hat ${start} Hölzchen, bei jedem Schritt kommen ${z} dazu. Wie viele Schritte sind es bis Figur ${n}?` : sorte === 'B' ? `Von Figur 1 bis Figur ${n} sind es ${s} Schritte. Wie viele Hölzchen kommen dann bei jedem Schritt dazu?` : `Bis Figur ${n} gibt es ${s} Schritte mit je ${z} Hölzchen. Wie viele Hölzchen sind das zusammen? Was bleibt für den Start?`,
          nachrechnen,
        ],
        erklaerung: {
          ...hoelzchenErklaerung(form),
          hoelzchenRechnungMitmach: { form, frage: { form: mini } },
        },
      })
    })
  }
  return hoechstens50(ergebnis)
}

/** Gleichmässig oder immer schneller? (Lernziel 1.5, Auswahl): Das Kind wählt aus vier Sätzen, wie die Folge wächst.
 *  Gleichmässige Folgen: Quadrate, Dreiecke, Treppe, Zickzack, Rechtecke. Immer schneller: Winkel (+4, +6, +8) und Quadratgitter (+8, +12, +16).
 *  Mit Bild (3 oder 4 Figuren) oder nur mit Hölzchenzahlen im Text. */
const WACHSTUM_GLEICH: HoelzchenForm[] = ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke']
const waechstumErklaerung = (form: HoelzchenForm, v: number): Aufgabe['erklaerung'] => {
  const schnell = waechstSchneller(form)
  const gleiche: HoelzchenForm[] = ['treppe', 'zickzack', 'dreiecke', 'rechtecke']
  return {
    schritte: [
      { titel: 'Gleichmässig', text: 'Bei einer gleichmässigen Folge kommt bei jeder Figur gleich viel dazu.', bild: null, hoelzchen: { form: 'quadrate', figur: 3, neu: true } },
      { titel: 'Immer schneller', text: 'Bei einer Folge, die immer schneller wächst, kommt jedes Mal mehr dazu.', bild: null, hoelzchen: { form: 'winkel', figur: 3, neu: true } },
    ],
    merkeTitel: 'Wie wächst die Folge?',
    merkeBild: null,
    merkeHoelzchen: { form: 'winkel', reihe: [1, 2, 3] },
    merke: 'Gleichmässig: Es kommt jedes Mal gleich viel dazu.\nImmer schneller: Es kommt jedes Mal mehr dazu.',
    kontrolle: null,
    hoelzchenWachstumMitmach: {
      form: schnell ? 'gitter' : 'winkel',
      gleich: schnell ? 'quadrate' : form,
      frage: { form: schnell ? gleiche[v % 4] : (v % 2 === 0 ? 'winkel' : 'gitter') },
    },
  }
}

export function wachstumErkennenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const dreh = (l: number[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  const gleichV: { schw: Schwierigkeit; zeige: number[]; text?: boolean }[] = [
    { schw: 1, zeige: [1, 2, 3] }, { schw: 1, zeige: [1, 2, 3, 4] }, { schw: 2, zeige: [2, 3, 4] },
    { schw: 2, zeige: [1, 2, 3], text: true }, { schw: 3, zeige: [1, 2, 3, 4], text: true }, { schw: 3, zeige: [2, 3, 4, 5], text: true },
  ]
  const schnellV: Record<string, { schw: Schwierigkeit; zeige: number[]; text?: boolean }[]> = {
    winkel: [...gleichV],
    gitter: [{ schw: 1, zeige: [1, 2, 3] }, { schw: 2, zeige: [1, 2, 3], text: true }, { schw: 3, zeige: [1, 2, 3, 4], text: true }, { schw: 3, zeige: [2, 3, 4], text: true }],
  }
  const formen: HoelzchenForm[] = [...WACHSTUM_GLEICH, 'winkel', 'gitter']
  for (const form of formen) {
    const schnell = waechstSchneller(form)
    const H = (m: number) => hoelzchenAnzahl(form, m)
    const varianten = schnell ? schnellV[form] : gleichV
    varianten.forEach(({ schw, zeige, text }, v) => {
      if (form === 'sechsecke' && schw < 3) return
      const spruenge = zeige.slice(1).map((k) => H(k) - H(k - 1))
      const liste = spruenge.join(', ')
      const z = spruenge[0]
      const letzterS = spruenge[spruenge.length - 1]
      const richtig = schnell ? `Es kommt jedes Mal mehr dazu: ${liste}.` : `Es kommen jedes Mal ${z} Hölzchen dazu.`
      const aufsteigend = spruenge.map((_, i) => z + i).join(', ')
      const absteigend = [...spruenge].reverse().join(', ')
      const antworten = schnell
        ? [
          { text: richtig, feedback: `Die Sprünge sind ${liste}. Sie werden grösser.` },
          { text: `Es kommen jedes Mal ${z} Hölzchen dazu.`, feedback: `${z} ist nur der erste Sprung. Die Sprünge sind ${liste}. Sie werden grösser.` },
          { text: `Es kommen jedes Mal ${letzterS} Hölzchen dazu.`, feedback: `${letzterS} ist nur der letzte Sprung. Die Sprünge sind ${liste}. Sie werden grösser.` },
          { text: `Es kommt jedes Mal weniger dazu: ${absteigend}.`, feedback: `Die Sprünge sind ${liste}. Es wird mehr, nicht weniger.` },
        ]
        : [
          { text: richtig, feedback: `Die Sprünge sind ${liste}. Sie sind alle gleich.` },
          { text: `Es kommen jedes Mal ${z + 1} Hölzchen dazu.`, feedback: `Zähle die neuen Hölzchen genau. Es sind ${z}, nicht ${z + 1}. Die Sprünge sind ${liste}.` },
          { text: `Es kommt jedes Mal mehr dazu: ${aufsteigend}.`, feedback: `Die Sprünge sind ${liste}. Sie sind alle gleich, es wird nicht mehr.` },
          { text: `Es kommt jedes Mal weniger dazu: ${[...spruenge].map((_, i) => z + spruenge.length - 1 - i).join(', ')}.`, feedback: `Die Sprünge sind ${liste}. Sie sind alle gleich, es wird nicht weniger.` },
        ]
      const reihenfolge = dreh([0, 1, 2, 3], (v + form.length) % 4)
      const gemischt = reihenfolge.map((i) => antworten[i])
      const zahlen = zeige.map((k) => `Figur ${k} hat ${H(k)}`).join(', ').replace(/, ([^,]*)$/, ' und $1')
      ergebnis.push({
        id: `wachstum-erkennen-${form}-${v + 1}`,
        vorlage: 'wachstum-erkennen',
        schwierigkeit: schw,
        themaId,
        stufe,
        frage: text ? `${zahlen} Hölzchen. Wie wächst die Folge?` : 'Wie wächst diese Folge?',
        bild: null,
        antworten: gemischt,
        richtig: gemischt.findIndex((a) => a.text === richtig),
        mischen: false,
        ...(text ? {} : { folge: { form, n: 0, zeige, ohneGesucht: true } }),
        hinweise: [
          text ? 'Rechne den Unterschied zwischen zwei Zahlen nebeneinander.' : 'Zähle die Hölzchen jeder Figur.',
          'Der Unterschied zwischen zwei Figuren nebeneinander zeigt, wie viele neue Hölzchen dazukommen.',
          'Vergleiche die Unterschiede. Sind sie alle gleich?',
        ],
        erklaerung: waechstumErklaerung(form, v),
      })
    })
  }
  return hoechstens50(ergebnis)
}

/** Wie viel kommt dazu? (Lernziel 1.5, Eingabe): Das Kind trägt ein, wie viele Hölzchen von einer Figur zur nächsten dazukommen.
 *  Bei den schnell wachsenden Folgen ist jeder Sprung anders. Wer immer denselben Sprung eintippt, liegt falsch.
 *  Bei den schweren Aufgaben ist die nächste Figur nicht gezeigt: Das Kind muss das Muster der Sprünge fortsetzen. */
export function wachstumZuwachsAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  type V = { schw: Schwierigkeit; zeige: number[]; von: number }
  const alle: V[] = [
    { schw: 1, zeige: [1, 2, 3, 4], von: 1 }, { schw: 1, zeige: [1, 2, 3, 4], von: 2 },
    { schw: 2, zeige: [1, 2, 3, 4], von: 3 }, { schw: 2, zeige: [1, 2, 3], von: 2 },
    { schw: 3, zeige: [1, 2, 3], von: 3 }, { schw: 3, zeige: [2, 3, 4], von: 4 },
  ]
  const gitterV: V[] = [{ schw: 2, zeige: [1, 2, 3], von: 2 }, { schw: 3, zeige: [1, 2, 3], von: 3 }]
  const formen: HoelzchenForm[] = ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke', 'winkel', 'gitter']
  for (const form of formen) {
    const schnell = waechstSchneller(form)
    const H = (m: number) => hoelzchenAnzahl(form, m)
    ;(form === 'gitter' ? gitterV : alle).forEach(({ schw, zeige, von }, v) => {
      const nach = von + 1
      const wert = H(nach) - H(von)
      const gezeigt = nach <= zeige[zeige.length - 1]
      const spruenge = zeige.slice(1).map((k) => H(k) - H(k - 1))
      const liste = spruenge.map((s) => `+${s}`).join(', ')
      const davor = H(von) - H(von - 1)
      const erster = spruenge[0]
      const nachrechnen = gezeigt
        ? `Figur ${nach} hat ${H(nach)} Hölzchen, Figur ${von} hat ${H(von)}. Rechne den Unterschied aus.`
        : schnell
          ? `Die Sprünge sind ${liste}. Jeder Sprung ist ${spruenge[1] - spruenge[0]} grösser als der davor.`
          : `Die Sprünge sind ${liste}. Es kommt immer gleich viel dazu.`
      const loesung = gezeigt
        ? `Figur ${nach} hat ${H(nach)} Hölzchen, Figur ${von} hat ${H(von)}. Der Unterschied ist ${wert}.`
        : schnell
          ? `Die Sprünge sind ${liste}. Jeder Sprung ist ${spruenge[1] - spruenge[0]} grösser als der davor. Der nächste ist ${wert}.`
          : `Die Sprünge sind ${liste}. Es kommt immer gleich viel dazu: ${wert}.`
      const fehler: { wert: number; text: string }[] = []
      if (schnell) {
        fehler.push({ wert: erster, text: `${erster} ist der Sprung von Figur 1 zu Figur 2. Bei dieser Folge wird der Sprung jedes Mal grösser.` })
        if (davor > 0) fehler.push({ wert: davor, text: `${davor} ist der Sprung davor. Der Sprung wird jedes Mal grösser.` })
      }
      fehler.push(
        { wert: H(nach), text: `Das sind alle Hölzchen von Figur ${nach}. Gesucht sind nur die neuen.` },
        { wert: H(von), text: `Das sind alle Hölzchen von Figur ${von}. Gesucht sind die neuen von Figur ${nach}.` },
      )
      const einmalig = fehler.filter((f, i) => f.wert !== wert && fehler.findIndex((g) => g.wert === f.wert) === i)
      ergebnis.push({
        id: `wachstum-zuwachs-${form}-${v + 1}`,
        vorlage: 'wachstum-zuwachs',
        schwierigkeit: schw,
        themaId,
        stufe,
        frage: `Wie viele Hölzchen kommen von Figur ${von} zu Figur ${nach} dazu?`,
        bild: null,
        antworten: [{ text: String(wert), feedback: loesung }],
        richtig: 0,
        mischen: false,
        folge: { form, n: 0, zeige, ohneGesucht: true },
        zahl: {
          wert,
          gesamt: -1,
          nenner: -1,
          restZahl: -1,
          stellen: 2,
          weg: loesung,
          etikett: 'Dazu:',
          rueck: { gesamt: '', nenner: '', rest: '', sonst: nachrechnen },
          zuWenig: nachrechnen,
          zuViel: nachrechnen,
          fehler: einmalig,
        },
        hinweise: gezeigt
          ? ['Zähle die Hölzchen von beiden Figuren.', 'Rechne den Unterschied. Das sind die neuen Hölzchen.', nachrechnen]
          : ['Wie viele Hölzchen kommen bei den gezeigten Schritten dazu?', 'Vergleiche die Sprünge. Bleiben sie gleich, oder werden sie grösser?', `Die Sprünge sind ${liste}. Wie geht es weiter?`],
        erklaerung: waechstumErklaerung(form, v),
      })
    })
  }
  return hoechstens50(ergebnis)
}

/* ---------- Schwere Aufgaben für Level 1 (Eingabe, ohne neues Bild) ---------- */

/** Erklärung aus ein paar Textkarten (ohne Bild) und einem Merksatz */
function textErklaerung(merkeTitel: string, schritte: { titel: string; text: string }[], merke: string, reihe?: ErklaerungsZahlenreiheMitmach, zwei?: ErklaerungsZweiAngabenMitmach, mia?: ErklaerungsMiaMitmach, vergleich?: ErklaerungsVergleichMitmach): Aufgabe['erklaerung'] {
  return {
    ...(reihe ? { zahlenreiheMitmach: reihe } : {}),
    ...(zwei ? { zweiAngabenMitmach: zwei } : {}),
    ...(mia ? { miaMitmach: mia } : {}),
    ...(vergleich ? { vergleichMitmach: vergleich } : {}),
    schritte: schritte.map((s) => ({ titel: s.titel, text: s.text, bild: null })),
    merkeTitel,
    merkeBild: null,
    merke,
    kontrolle: null,
  }
}

interface SchwerZahl {
  id: string
  vorlage: string
  schw: Schwierigkeit
  themaId: string
  stufe: Stufe
  frage: string
  etikett: string
  reihe?: { zahlen: number[]; luecke: number; sprung: number }
  vergleich?: { a: number[]; b: number[]; antwort: number }
  schachtel?: { anzahl: number; schild?: string; stifte?: number; lose?: number }
  folge?: Aufgabe['folge']
  wert: number
  fehler: { wert: number; text: string }[]
  weg: string
  hinweise: string[]
  erklaerung: Aufgabe['erklaerung']
}
function schwerZahl(p: SchwerZahl): Aufgabe {
  const einmalig = p.fehler.filter((f, i) => f.wert !== p.wert && p.fehler.findIndex((g) => g.wert === f.wert) === i)
  return {
    id: p.id,
    vorlage: p.vorlage,
    schwierigkeit: p.schw,
    themaId: p.themaId,
    stufe: p.stufe,
    frage: p.frage,
    bild: null,
    antworten: [{ text: String(p.wert), feedback: p.weg }],
    richtig: 0,
    mischen: false,
    ...(p.folge ? { folge: p.folge } : {}),
    zahl: {
      wert: p.wert,
      gesamt: -1,
      nenner: -1,
      restZahl: -1,
      stellen: 2,
      etikett: p.etikett,
      ...(p.reihe ? { reihe: p.reihe } : {}),
      ...(p.vergleich ? { vergleich: p.vergleich } : {}),
      ...(p.schachtel ? { schachtel: p.schachtel } : {}),
      weg: p.weg,
      /* Nach dem ersten Fehler nur ein Tipp ohne Lösung; die Lösung (weg) kommt erst nach dem zweiten Fehler */
      rueck: { gesamt: '', nenner: '', rest: '', sonst: `Das stimmt noch nicht. ${p.hinweise[1] ?? 'Rechne noch einmal.'}` },
      zuWenig: `Das ist zu wenig. ${p.hinweise[1] ?? 'Rechne noch einmal.'}`,
      zuViel: `Das ist zu viel. ${p.hinweise[1] ?? 'Rechne noch einmal.'}`,
      fehler: einmalig,
    },
    hinweise: p.hinweise,
    erklaerung: p.erklaerung,
  }
}

/** Zwei Angaben (Lernziel 1.2, schwer): Zwei Figuren sind bekannt, gesucht ist eine dritte. Zuerst den Zuwachs finden, dann vor- oder rückwärts gehen. */
export function zweiAngabenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const andere: Record<string, HoelzchenForm> = { quadrate: 'treppe', dreiecke: 'rechtecke', treppe: 'dreiecke', zickzack: 'quadrate', rechtecke: 'zickzack', sechsecke: 'dreiecke' }
  const daten = (f: HoelzchenForm, a: number, b: number, c: number) => ({ start: hoelzchenAnzahl(f, 1), z: hoelzchenZuwachs(f), a, b, c })
  const zweiAngabenDaten = (form: HoelzchenForm, v: number): ErklaerungsZweiAngabenMitmach => ({
    beispiel: daten(andere[form], 2, 4, 6),
    frage: daten(form === 'sechsecke' ? 'quadrate' : form, 3, 5, 1 + (v % 2)),
  })
  const varianten: { a: number; b: number; c: number; schw: Schwierigkeit }[] = [
    { a: 3, b: 6, c: 1, schw: 2 }, { a: 2, b: 5, c: 8, schw: 3 }, { a: 4, b: 8, c: 2, schw: 3 }, { a: 3, b: 7, c: 9, schw: 3 }, { a: 5, b: 8, c: 3, schw: 3 }, { a: 2, b: 6, c: 9, schw: 3 },
  ]
  for (const form of ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke', 'sechsecke'] as const) {
    const z = hoelzchenZuwachs(form)
    const H = (n: number) => hoelzchenAnzahl(form, n)
    varianten.forEach(({ a, b, c, schw }, v) => {
      const schritte = b - a
      const diff = H(b) - H(a)
 - H(a)
      const rechnung = c > a ? `${H(a)} + ${c - a} ⋅ ${z} = ${H(c)}` : `${H(a)} − ${a - c} ⋅ ${z} = ${H(c)}`
      ergebnis.push(schwerZahl({
        id: `zwei-angaben-${form}-${v + 1}`,
        vorlage: 'zwei-angaben',
        schw,
        themaId,
        stufe,
        frage: `Die Folge wächst gleichmässig. Wie viele Hölzchen hat Figur ${c}?`,
        folge: { form, n: c, zeige: [a, b], zahlen: true },
        etikett: `Figur ${c}:`,
        wert: H(c),
        fehler: [
          { wert: diff, text: `${diff} Hölzchen kommen von Figur ${a} bis Figur ${b} zusammen dazu. Das sind ${schritte} Schritte. Gesucht ist zuerst, wie viele es bei einem Schritt sind.` },
          { wert: z, text: `${z} kommen bei einem Schritt dazu. Gesucht ist aber die Hölzchenzahl von Figur ${c}.` },
          { wert: H(b), text: `Das ist Figur ${b}. Gesucht ist Figur ${c}.` },
          { wert: H(a), text: `Das ist Figur ${a}. Gesucht ist Figur ${c}.` },
          { wert: c > a ? H(a) - (c - a) * z : H(a) + (a - c) * z, text: c > a ? `Von Figur ${a} zu Figur ${c} geht es vorwärts. Es kommen Hölzchen dazu.` : `Von Figur ${a} zu Figur ${c} geht es rückwärts. Es fallen Hölzchen weg.` },
        ],
        weg: `Von Figur ${a} bis Figur ${b} sind es ${schritte} ${schritte === 1 ? 'Schritt' : 'Schritte'}: ${diff} : ${schritte} = ${z}. Figur ${c}: ${rechnung}.`,
        hinweise: [
          `Wie viele Hölzchen kommen von Figur ${a} bis Figur ${b} zusammen dazu?`,
          `Das sind ${schritte} Schritte. Teile die Hölzchen auf die Schritte auf.`,
          `Gehe von Figur ${a} aus Schritt für Schritt zu Figur ${c}. Vorwärts kommen Hölzchen dazu, rückwärts fallen sie weg.`,
        ],
        erklaerung: textErklaerung('Zwei Figuren verraten die Regel', [
          { titel: 'Der Zuwachs', text: 'Von einer Figur zur nächsten kommt immer gleich viel dazu. Zwei bekannte Figuren zeigen, wie viel.' },
          { titel: 'Aufteilen', text: 'Der Unterschied der Hölzchen gehört zu mehreren Schritten. Teile ihn durch die Zahl der Schritte.' },
          { titel: 'Weitergehen', text: 'Mit dem Zuwachs kommst du von jeder Figur zu jeder anderen: vorwärts plus, rückwärts minus.' },
        ], 'Unterschied : Schritte = Zuwachs.\nVorwärts plus, rückwärts minus.', undefined, zweiAngabenDaten(form, v)),
      }))
    })
  }
  return hoechstens50(ergebnis)
}

/** Zahlenreihe (Lernziel 1.2, schwer): Eine Reihe mit gleichen Sprüngen hat eine Lücke. Die Regel ergibt sich nur aus den Zahlen. */
export function zahlenreiheAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (const z of [3, 4, 5, 6, 7, 8]) {
    ;(['lueckeVorn', 'lueckeMitte', 'lueckeHinten', 'weiter'] as const).forEach((art, v) => {
      const s = 3 + ((z + v * 2) % 6)
      const reihe = Array.from({ length: 6 }, (_, i) => s + i * z)
      const idx = art === 'lueckeVorn' ? 1 : art === 'lueckeMitte' ? 2 : art === 'lueckeHinten' ? 4 : 5
      const gesucht = reihe[idx]
      const vor = reihe[idx - 1]
      const nach = reihe[idx + 1]
      ergebnis.push(schwerZahl({
        id: `zahlenreihe-${z}-${v + 1}`,
        vorlage: 'zahlenreihe',
        schw: art === 'weiter' || z <= 4 ? 2 : 3,
        themaId,
        stufe,
        frage: art === 'weiter' ? 'Alle Sprünge sind gleich gross. Welche Zahl kommt als Nächstes?' : 'Alle Sprünge sind gleich gross. Welche Zahl fehlt in der Reihe?',
        etikett: 'Fehlende Zahl:',
        reihe: { zahlen: reihe, luecke: idx, sprung: z },
        wert: gesucht,
        fehler: [
          { wert: z, text: `${z} ist die Grösse eines Sprungs. Gesucht ist die Zahl, die in der Reihe fehlt.` },
          { wert: vor, text: `${vor} steht schon in der Reihe.` },
          ...(nach !== undefined ? [{ wert: nach, text: `${nach} steht schon in der Reihe.` }] : []),
          { wert: gesucht + 1, text: `Rechne nach: Von ${vor} aus ist es ein Sprung von ${z}.` },
          { wert: gesucht - 1, text: `Rechne nach: Von ${vor} aus ist es ein Sprung von ${z}.` },
        ],
        weg: `Ein Sprung ist ${reihe[1] - reihe[0]}: ${reihe[1]} − ${reihe[0]} = ${z}. ${vor} + ${z} = ${gesucht}.`,
        hinweise: [
          'Rechne den Unterschied zwischen zwei Zahlen, die nebeneinander stehen.',
          'Alle Sprünge sind gleich. Wie gross ist ein Sprung?',
          `Gehe von der Zahl davor um einen Sprung weiter.`,
        ],
        erklaerung: textErklaerung('Die Regel einer Zahlenreihe', [
          { titel: 'Sprung finden', text: 'Rechne den Unterschied zwischen zwei Zahlen nebeneinander. Das ist der Sprung.' },
          { titel: 'Lücke füllen', text: 'Gehe von der Zahl davor einen Sprung weiter. So findest du die fehlende Zahl.' },
        ], 'Zuerst den Sprung finden, dann Zahl davor plus Sprung.', { start: reihe[0], sprung: z, frage: { start: 2 + ((z * 3 + v) % 7), sprung: z >= 7 ? 3 : z + 1, luecke: 1 + ((v + 1) % 4) } }),
      }))
    })
  }
  return ergebnis
}

/** Mias Fehler (Lernziel 1.4, schwer): Mia hat die Hölzchenzahl falsch berechnet. Das Kind rechnet richtig. */
export function miaFehlerAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (const form of ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke', 'sechsecke'] as const) {
    const z = hoelzchenZuwachs(form)
    const start = hoelzchenStart(form)
    const H = (n: number) => hoelzchenAnzahl(form, n)
    const miaDaten = (f: HoelzchenForm, n: number) => ({ start: hoelzchenAnzahl(f, 1), z: hoelzchenZuwachs(f), n })
    const bsp = form === 'quadrate' ? 'dreiecke' : 'quadrate'
    const fr = form === 'treppe' ? 'zickzack' : 'treppe'
    for (const n of [5, 7, 9]) {
      for (const art of ['start', 'schritte'] as const) {
        if (art === 'start' && start === 0) continue
        const mia = art === 'start' ? z * n : H(1) + n * z
        const rechnungMia = art === 'start' ? `${n} ⋅ ${z} = ${mia}` : `${H(1)} + ${n} ⋅ ${z} = ${mia}`
        ergebnis.push(schwerZahl({
          id: `mia-fehler-${form}-${n}-${art}`,
          vorlage: 'mia-fehler',
          schw: n === 5 ? 2 : 3,
          themaId,
          stufe,
          frage: `Bei jeder neuen Figur kommen ${z} Hölzchen dazu. Mia rechnet für Figur ${n}: ${rechnungMia}. Das stimmt nicht. Wie viele Hölzchen hat Figur ${n} wirklich?`,
          folge: { form, n, zeige: [1, 2, 3], zahlen: true },
          etikett: `Figur ${n}:`,
          wert: H(n),
          fehler: [
            { wert: mia, text: art === 'start' ? `Das ist Mias Ergebnis. Sie hat die ${H(1)} Hölzchen von Figur 1 nicht richtig mitgezählt.` : `Das ist Mias Ergebnis. Von Figur 1 bis Figur ${n} sind es ${n - 1} Schritte, nicht ${n}.` },
            { wert: H(n - 1), text: `Das sind die Hölzchen von Figur ${n - 1}.` },
            { wert: H(n + 1), text: `Das sind die Hölzchen von Figur ${n + 1}.` },
          ],
          weg: `Von Figur 1 bis Figur ${n} sind es ${n - 1} Schritte: ${H(1)} + ${n - 1} ⋅ ${z} = ${H(n)}.`,
          hinweise: [
            `Wie viele Schritte sind es von Figur 1 bis Figur ${n}?`,
            art === 'start' ? 'Figur 1 hat schon Hölzchen, bevor etwas dazukommt. Mia hat sie nicht gerechnet.' : 'Bei Figur 1 kommt noch nichts dazu. Mia hat einen Schritt zu viel gerechnet.',
            `Rechne die Hölzchen von Figur 1 plus die Schritte mit ihrem Zuwachs.`,
          ],
          erklaerung: textErklaerung('Fehler in einer Rechnung finden', [
            { titel: 'Schritte zählen', text: 'Von Figur 1 bis Figur n sind es n − 1 Schritte.' },
            { titel: 'Start nicht vergessen', text: 'Figur 1 hat schon Hölzchen. Zu ihnen kommen die Schritte dazu.' },
          ], 'Hölzchen von Figur 1 plus Schritte mal Zuwachs.', undefined, undefined, { beispiel: miaDaten(bsp, 4), frage: miaDaten(fr, 5 + (n % 2)) }),
        }))
      }
    }
  }
  return hoechstens50(ergebnis)
}

/** Zwei Folgen vergleichen (Lernziel 1.5, schwer): Ab welcher Figur hat die Folge mit dem grösseren Zuwachs mehr Hölzchen? */
export function folgenVergleichenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const paare: { a0: number; za: number; b0: number; zb: number }[] = []
  for (const za of [2, 3, 4]) for (const zb of [za + 1, za + 2, za + 3]) for (const luecke of [3, 5, 7]) {
    const a0 = 4 + ((za * 2 + zb) % 5)
    const b0 = Math.max(1, a0 - luecke)
    paare.push({ a0, za, b0, zb })
  }
  paare.forEach(({ a0, za, b0, zb }, v) => {
    const A = (n: number) => a0 + (n - 1) * za
    const B = (n: number) => b0 + (n - 1) * zb
    let n = 1
    while (B(n) <= A(n) && n < 15) n++
    if (n < 3 || n > 9 || B(n) > 50 || A(n) > 50) return
    const gleich = Array.from({ length: n }, (_, i) => i + 1).find((m) => A(m) === B(m))
    ergebnis.push(schwerZahl({
      id: `folgen-vergleichen-${v + 1}`,
      vorlage: 'folgen-vergleichen',
      schw: 3,
      themaId,
      stufe,
      frage: `Folge A beginnt mit ${a0} Hölzchen, bei jeder neuen Figur kommen ${za} dazu. Folge B beginnt mit ${b0} Hölzchen, bei jeder neuen Figur kommen ${zb} dazu. Ab welcher Figur hat Folge B mehr Hölzchen als Folge A?`,
      etikett: 'Figur:',
      vergleich: { a: Array.from({ length: 10 }, (_, i) => A(i + 1)), b: Array.from({ length: 10 }, (_, i) => B(i + 1)), antwort: n },
      wert: n,
      fehler: [
        { wert: n - 1, text: gleich === n - 1 ? `Bei Figur ${n - 1} haben beide gleich viele Hölzchen (${A(n - 1)}). Gesucht ist die erste Figur, bei der B mehr hat.` : `Bei Figur ${n - 1} hat A noch mehr: A ${A(n - 1)}, B ${B(n - 1)}.` },
        { wert: n + 1, text: 'Prüfe eine Figur früher: Hat B dort schon mehr Hölzchen als A?' },
        { wert: a0 - b0, text: `${a0 - b0} ist der Unterschied bei Figur 1. Gesucht ist die Nummer der Figur.` },
        { wert: zb - za, text: `${zb - za} ist, um wie viel B pro Figur mehr aufholt. Gesucht ist die Nummer der Figur.` },
        { wert: B(n), text: `${B(n)} ist die Hölzchenzahl von B an dieser Stelle. Gesucht ist die Nummer der Figur.` },
      ],
      weg: `Figur ${n}: B hat ${B(n)} Hölzchen, A hat ${A(n)}. Eine Figur früher hat B noch nicht mehr.`,
      hinweise: [
        'Schaue die Tabelle an. Wer hat bei Figur 3 mehr Hölzchen, A oder B?',
        `Rechne die Tabelle weiter: Folge A plus ${za}, Folge B plus ${zb}.`,
        'Vergleiche Figur für Figur. Wo hat B zum ersten Mal mehr als A?',
      ],
      erklaerung: textErklaerung('Zwei Folgen vergleichen', [
        { titel: 'Beide aufschreiben', text: 'Schreibe für jede Folge die Hölzchenzahlen von Figur 1, 2, 3 … auf.' },
        { titel: 'Aufholen', text: 'Die Folge mit dem grösseren Zuwachs holt bei jeder Figur etwas auf. Irgendwann überholt sie.' },
      ], 'Zahlen Figur für Figur vergleichen, bis die eine Folge vorne liegt.', undefined, undefined, undefined, { beispiel: { a0: 5, za: 2, b0: 3, zb: 3 }, frage: v % 2 ? { a0: 7, za: 2, b0: 3, zb: 4 } : { a0: 6, za: 3, b0: 2, zb: 5 } }),
    }))
  })
  return ergebnis
}

/** Regel auswählen (Lernziel 1.2, Auswahl): Das Kind wählt aus 5 Sätzen die Regel, die zur Folge passt.
 *  Leicht: 3 Figuren hintereinander. Mittel: 2 Figuren mit Lücke. Schwer: nur die Hölzchenzahlen im Text. */
export function regelWaehlenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const andere: Record<string, HoelzchenForm> = { quadrate: 'treppe', dreiecke: 'rechtecke', treppe: 'dreiecke', zickzack: 'quadrate', rechtecke: 'zickzack', sechsecke: 'dreiecke' }
  const varianten: { schw: Schwierigkeit; zeige: number[]; text?: boolean }[] = [
    { schw: 1, zeige: [1, 2, 3] }, { schw: 1, zeige: [2, 3, 4] },
    { schw: 2, zeige: [2, 4] }, { schw: 2, zeige: [3, 5] }, { schw: 2, zeige: [1, 3] },
    { schw: 3, zeige: [2, 4], text: true }, { schw: 3, zeige: [3, 5], text: true }, { schw: 3, zeige: [1, 4], text: true },
  ]
  const dreh = (l: string[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  /** Die 5 Sätze: richtig und vier typische Fehler */
  const saetze = (form: HoelzchenForm, letzte: number) => {
    const z = hoelzchenZuwachs(form)
    return {
      richtig: `Bei jeder neuen Figur kommen ${z} Hölzchen dazu.`,
      gesamt: `Bei jeder neuen Figur kommen ${hoelzchenAnzahl(form, letzte)} Hölzchen dazu.`,
      eins: `Bei jeder neuen Figur kommen ${z + 1} Hölzchen dazu.`,
      doppelt: 'Jede Figur hat doppelt so viele Hölzchen wie die vorige.',
      jede: `Jede Figur hat ${z} Hölzchen.`,
    }
  }
  for (const form of ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke', 'sechsecke'] as const) {
    const z = hoelzchenZuwachs(form)
    const H = (m: number) => hoelzchenAnzahl(form, m)
    varianten.forEach(({ schw, zeige, text }, v) => {
      if (form === 'sechsecke' && schw < 3) return
      const vorletzte = zeige[zeige.length - 2]
      const letzte = zeige[zeige.length - 1]
      const schritte = letzte - vorletzte
      const diff = H(letzte) - H(vorletzte)
      const s = saetze(form, letzte)
      const rechnung = schritte === 1 ? `${H(letzte)} − ${H(vorletzte)} = ${z}` : `${H(letzte)} − ${H(vorletzte)} = ${diff}, und ${diff} : ${schritte} = ${z}`
      const antworten = [
        { text: s.richtig, feedback: `Von Figur ${vorletzte} zu Figur ${letzte}: ${rechnung}.` },
        { text: s.gesamt, feedback: `Das sind alle Hölzchen von Figur ${letzte}. Gezählt werden nur die neuen: ${rechnung}.` },
        { text: s.eins, feedback: `Zähle die neuen Hölzchen genau. Es sind ${z}, nicht ${z + 1}: ${rechnung}.` },
        { text: s.doppelt, feedback: `Figur ${vorletzte} hat ${H(vorletzte)} Hölzchen, Figur ${letzte} hat ${H(letzte)}. Das ist nicht doppelt so viel, es sind ${diff} mehr.` },
        { text: s.jede, feedback: `Figur ${vorletzte} hat ${H(vorletzte)} Hölzchen, Figur ${letzte} hat ${H(letzte)}. Die Figuren werden grösser.` },
      ]
      const k = (v + form.length) % 5
      const reihenfolge = dreh(antworten.map((_, i) => String(i)), k).map(Number)
      const gemischt = reihenfolge.map((i) => antworten[i])
      const mini = andere[form]
      ergebnis.push({
        id: `regel-waehlen-${form}-${v + 1}`,
        vorlage: 'regel-waehlen',
        schwierigkeit: schw,
        themaId,
        stufe,
        frage: text
          ? `Figur ${vorletzte} hat ${H(vorletzte)} Hölzchen. Figur ${letzte} hat ${H(letzte)} Hölzchen. Die Folge wächst gleichmässig. Welche Regel passt?`
          : 'Welche Regel passt zu dieser Folge?',
        bild: null,
        antworten: gemischt,
        richtig: gemischt.findIndex((a) => a.text === s.richtig),
        mischen: false,
        ...(text ? {} : { folge: { form, n: 0, zeige, ohneGesucht: true } }),
        hinweise: [
          text ? `Wie viele Hölzchen hat Figur ${vorletzte}, und wie viele Figur ${letzte}?` : `Wie viele Hölzchen hat Figur ${vorletzte}, und wie viele Figur ${letzte}?`,
          schritte === 1 ? 'Wie viele Hölzchen sind es mehr? Das sind die neuen Hölzchen.' : `Wie viele Hölzchen sind es mehr? Verteile sie auf ${schritte} Schritte.`,
          text ? 'Zähle nur die neuen Hölzchen eines Schrittes.' : `Die neuen Hölzchen von Figur ${letzte} leuchten im Bild auf.`,
        ],
        hinweisStrahl: { ab: 1, strahl: { von: H(vorletzte), schritt: z, vonFigur: vorletzte, anzahl: schritte, sprung: '?', zwischen: false } },
        erklaerung: {
          ...hoelzchenErklaerung(form),
          hoelzchenRegelMitmach: { form, frage: { form: mini } },
        },
      })
    })
  }
  return hoechstens50(ergebnis)
}

/* ---------- Level 2 «Buchstaben statt Zahlen» ---------- */

/** Schachtel mit n Stiften (Lernziel tv-2-1): n ist die Zahl der Stifte in einer Schachtel. Das Kind tippt eine Zahl.
 *  Leicht: Schild «n = 4», 1 Schachtel. Mittel: Schild «n = 4», 2 Schachteln. Schwer: aus der Gesamtzahl auf n schliessen. */
export function schachtelAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const mitmach: ErklaerungsSchachtelMitmach[] = [
    { beispiel: { n1: 4 }, verteilen: { k: 3, n: 3 }, frage: { k: 3, n: 5 } },
    { beispiel: { n1: 5 }, verteilen: { k: 2, n: 4 }, frage: { k: 2, n: 6 } },
    { beispiel: { n1: 3 }, verteilen: { k: 3, n: 4 }, frage: { k: 4, n: 3 } },
  ]
  const erklaerung = (v: number): Aufgabe['erklaerung'] => ({
    schachtelMitmach: mitmach[v % 3],
    schritte: [
      { titel: 'Was heisst n?', text: 'Das n ist die Zahl der Stifte in einer Schachtel.', bild: null },
      { titel: 'Mehrere Schachteln', text: 'Jede Schachtel hat n Stifte. Bei 3 Schachteln sind es 3 mal n Stifte.', bild: null },
    ],
    merkeTitel: 'Ein Buchstabe steht für eine Zahl',
    merkeBild: null,
    merke: 'Das n ist eine Zahl. Sie steht für die Stifte in einer Schachtel.',
    kontrolle: null,
  })
  /** Aufgaben ohne Bild sagen nie «Hier stehen …», sondern nennen eine Person */
  const namenOhneBild = ['Lena', 'Tim', 'Mia', 'Ben', 'Sara', 'Noah']
  /** Eine Aufgabe, die nach der Gesamtzahl fragt (n ist gegeben): k Schachteln und r einzelne Stifte */
  const gesamtFrage = (id: string, schw: Schwierigkeit, k: number, r: number, n: number, v: number, bild = true) => {
    const wert = k * n + r
    const wo = k === 1 && r === 0 ? 'in der Schachtel' : 'zusammen'
    ergebnis.push(schwerZahl({
      id,
      vorlage: 'schachtel',
      schw,
      themaId,
      stufe,
      frage: bild
        ? `Wie viele Stifte sind es ${wo}?`
        : `${namenOhneBild[v % namenOhneBild.length]} hat ${k} Schachteln mit je n = ${n} Stiften${r > 0 ? ` und ${r === 1 ? '1 einzelnen Stift' : `${r} einzelne Stifte`}` : ''}. Wie viele sind es?`,
      etikett: 'Stifte:',
      ...(bild ? { schachtel: { anzahl: k, schild: `n = ${n}`, stifte: n, ...(r > 0 ? { lose: r } : {}) } } : {}),
      wert,
      fehler: [
        ...(r > 0 ? [{ wert: k * n, text: `Das sind nur die Stifte in den Schachteln. Die ${r} einzelnen kommen dazu.` }] : []),
        ...(k > 1 ? [{ wert: n + r, text: `Es sind ${k} Schachteln mit je ${n} Stiften, nicht nur eine.` }] : [{ wert: 1, text: 'Das ist die Anzahl der Schachteln. Gesucht sind die Stifte.' }]),
        ...(k > 1 ? [{ wert: k + r + n, text: `Rechne ${k} ⋅ ${n}: ${k} Schachteln mit je ${n} Stiften.` }] : []),
        { wert: wert + 1, text: `Zähle nochmals: ${k > 1 ? `${k} ⋅ ${n}` : n}${r > 0 ? ` + ${r}` : ''}.` },
        { wert: wert - 1, text: `Zähle nochmals: ${k > 1 ? `${k} ⋅ ${n}` : n}${r > 0 ? ` + ${r}` : ''}.` },
      ],
      weg: k === 1 && r === 0
        ? `Es gilt n = ${n}. In der Schachtel sind ${n} Stifte.`
        : `${k} Schachteln mit je ${n} Stiften: ${k > 1 ? `${k} ⋅ ${n} = ${k * n}` : String(n)}.${r > 0 ? ` Dazu ${r} einzelne: ${k * n} + ${r} = ${wert}.` : ''}`,
      hinweise: k === 1 && r === 0
        ? ['Was zeigt das Schild neben der Schachtel?', 'Das n ist die Zahl der Stifte in der Schachtel.', 'Lies die Zahl auf dem Schild ab.']
        : ['Welche Stifte liegen in Schachteln, welche nicht?', `Zuerst die Stifte in den Schachteln: ${k} ⋅ ${n}.`, r > 0 ? `Dann kommen die ${r} einzelnen Stifte dazu.` : `Rechne ${k} ⋅ ${n}.`],
      erklaerung: erklaerung(v),
    }))
  }
  /** Eine Aufgabe, die nach n fragt (die Gesamtzahl ist gegeben): k Schachteln und r einzelne Stifte */
  const nFrage = (id: string, schw: Schwierigkeit, k: number, r: number, n: number, v: number, bild = true) => {
    const gesamt = k * n + r
    ergebnis.push(schwerZahl({
      id,
      vorlage: 'schachtel',
      schw,
      themaId,
      stufe,
      frage: bild
        ? 'Wie gross ist n?'
        : `In ${k} Schachteln mit je n Stiften ${r > 0 ? `und ${r === 1 ? 'einem einzelnen' : `${r} einzelnen`} ` : ''}liegen ${gesamt} Stifte. Wie gross ist n?`,
      etikett: 'n =',
      ...(bild ? { schachtel: { anzahl: k, ...(r > 0 ? { lose: r } : { lose: gesamt }) } } : {}),
      wert: n,
      fehler: [
        ...(r > 0 ? [{ wert: Math.floor(gesamt / k), text: `Zuerst die ${r} einzelnen Stifte abziehen. Sie liegen nicht in den Schachteln.` }] : []),
        { wert: gesamt - r, text: r > 0 ? `${gesamt - r} sind alle Stifte in den Schachteln. Teile noch durch ${k}.` : `${gesamt} sind alle Stifte zusammen. n ist die Zahl in einer Schachtel.` },
        { wert: gesamt - k, text: `Verteile die Stifte auf ${k} Schachteln: Das ist eine Division durch ${k}.` },
        { wert: k, text: `${k} ist die Anzahl der Schachteln. Gesucht ist n, die Stifte in 1 Schachtel.` },
      ].filter((f) => f.wert > 0),
      weg: r > 0 ? `Zuerst ${gesamt} − ${r} = ${gesamt - r} Stifte in den Schachteln. Dann ${gesamt - r} : ${k} = ${n}.` : `Verteile ${gesamt} Stifte auf ${k} Schachteln: ${gesamt} : ${k} = ${n}.`,
      hinweise: r > 0
        ? ['Welche Stifte liegen in den Schachteln, welche nicht?', `Die ${r} einzelnen Stifte gehören nicht zu den Schachteln. Ziehe sie zuerst ab.`, `Verteile den Rest auf ${k} Schachteln.`]
        : ['Was ist in jeder Schachtel gleich?', `Verteile die ${gesamt} Stifte gleichmässig auf ${k} Schachteln.`, 'Teile die Gesamtzahl durch die Zahl der Schachteln.'],
      erklaerung: erklaerung(v),
    }))
  }
  const namen = ['Lena', 'Tim', 'Mia', 'Ben', 'Sara', 'Noah']
  const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  /** Jede Aufgabe wird nur genommen, wenn sie in den Zahlenbereich passt (Ergebnis höchstens 99) */
  let z = 0
  // leicht: mit Bild, grössere Zahlen: Schachteln und einzelne Stifte, n gegeben
  for (let k = 2; k <= 5; k++) for (let r = 1; r <= 5; r++) for (let n = 6; n <= 10; n++) {
    z++
    if (z % 3) continue
    gesamtFrage(`schachtel-leicht-${k}-${r}-${n}`, 1, k, r, n, k + n + r)
  }
  // mittel: ohne Bild. Gesamtzahl gegeben, n gesucht (mit einzelnen Stiften), und grosse Gesamtzahlen
  z = 0
  for (let k = 3; k <= 8; k++) for (let r = 1; r <= 9; r++) for (let n = 6; n <= 15; n++) {
    if (k * n + r > 99) continue
    z++
    if (z % 5) continue
    nFrage(`schachtel-mittel-n-${k}-${r}-${n}`, 2, k, r, n, k + r + n, false)
  }
  z = 0
  for (let k = 3; k <= 6; k++) for (let r = 0; r <= 9; r++) for (let n = 7; n <= 12; n++) {
    z++
    if (z % 3) continue
    gesamtFrage(`schachtel-mittel-${k}-${r}-${n}`, 2, k, r, n, k + r + n)
  }
  // schwer: ohne Bild. (a) Stifte werden verschenkt, (b) grosse Zahlen rückwärts, (c) Auswahl «Welche Aussage stimmt?»
  z = 0
  for (let k = 5; k <= 9; k++) for (let w = 3; w <= 9; w++) for (let n = 10; n <= 15; n++) {
    if (k * n > 99) continue
    z++
    if (z % 4) continue
    const name = namen[(k + w) % namen.length]
    const wert = k * n - w
    ergebnis.push(schwerZahl({
      id: `schachtel-schwer-weg-${k}-${w}-${n}`,
      vorlage: 'schachtel',
      schw: 3,
      themaId,
      stufe,
      frage: `${name} hat ${k} Schachteln mit je n = ${n} Stiften und verschenkt ${w} Stifte. Wie viele bleiben?`,
      etikett: 'Stifte:',
      wert,
      fehler: [
        { wert: k * n + w, text: `Verschenkte Stifte werden abgezogen: − ${w}.` },
        { wert: k * n, text: `Die ${w} verschenkten Stifte sind noch nicht abgezogen.` },
        { wert: n - w, text: `Es sind ${k} Schachteln. Rechne zuerst ${k} ⋅ ${n}.` },
        { wert: k + n - w, text: `Rechne ${k} ⋅ ${n}: ${k} Schachteln mit je ${n} Stiften.` },
      ],
      weg: `${k} ⋅ ${n} = ${k * n} Stifte. Davon ${w} verschenkt: ${k * n} − ${w} = ${wert}.`,
      hinweise: ['Wie viele Stifte liegen am Anfang in den Schachteln?', 'Rechne zuerst Schachteln ⋅ Stifte pro Schachtel.', `Davon ziehst du ${w} ab.`],
      erklaerung: erklaerung(k + w + n),
    }))
  }
  z = 0
  for (let k = 5; k <= 9; k++) for (let r = 3; r <= 9; r++) for (let n = 10; n <= 15; n++) {
    if (k * n + r > 99) continue
    z++
    if (z % 4) continue
    nFrage(`schachtel-schwer-n-${k}-${r}-${n}`, 3, k, r, n, k + r + n, false)
  }
  z = 0
  for (let k = 4; k <= 9; k++) for (let r = 0; r <= 8; r += 2) for (let n = 7; n <= 15; n++) {
    if (k * n + r > 99) continue
    z++
    if (z % 3) continue
    const gesamt = k * n + r
    const richtig = { text: `n = ${n}`, feedback: r > 0 ? `${gesamt} − ${r} = ${gesamt - r}, und ${gesamt - r} : ${k} = ${n}.` : `${gesamt} : ${k} = ${n}.` }
    const kandidaten = [
      { wert: gesamt - r, text: 'Die Stifte müssen noch auf die Schachteln verteilt werden: durch ' + k + ' teilen.' },
      { wert: r > 0 ? Math.floor(gesamt / k) : gesamt + k, text: r > 0 ? `Zuerst die ${r} einzelnen Stifte abziehen, dann teilen.` : 'Die Stifte werden nicht mehr, sie werden verteilt.' },
      { wert: k, text: `${k} ist die Zahl der Schachteln, nicht der Stifte in einer.` },
      { wert: (gesamt - r) * k, text: 'Die Stifte werden verteilt, nicht vervielfacht. Teile durch ' + k + '.' },
      { wert: n + 1, text: `Probe: ${k} ⋅ ${n + 1}${r > 0 ? ` + ${r}` : ''} ist nicht ${gesamt}.` },
      { wert: n - 1, text: `Probe: ${k} ⋅ ${n - 1}${r > 0 ? ` + ${r}` : ''} ist nicht ${gesamt}.` },
    ].filter((c, i, l) => c.wert !== n && c.wert > 0 && l.findIndex((d) => d.wert === c.wert) === i).slice(0, 4)
    const optionen = [richtig, ...kandidaten.map((c) => ({ text: `n = ${c.wert}`, feedback: c.text }))]
    const gemischt = dreh(optionen, (k + r + n) % optionen.length)
    ergebnis.push({
      id: `schachtel-schwer-wahl-${k}-${r}-${n}`,
      vorlage: 'schachtel',
      schwierigkeit: 3,
      themaId,
      stufe,
      frage: `In ${k} Schachteln mit je n Stiften ${r > 0 ? `und ${r} einzelnen ` : ''}liegen ${gesamt} Stifte. Welches n stimmt?`,
      bild: null,
      antworten: gemischt,
      richtig: gemischt.findIndex((a) => a === richtig),
      mischen: false,
      hinweise: r > 0
        ? ['Welche Stifte liegen in den Schachteln, welche nicht?', `Die ${r} einzelnen Stifte gehören nicht zu den Schachteln. Ziehe sie zuerst ab.`, `Verteile den Rest auf ${k} Schachteln.`]
        : ['Was ist in jeder Schachtel gleich?', `Verteile die ${gesamt} Stifte auf ${k} Schachteln.`, 'Teile die Gesamtzahl durch die Zahl der Schachteln.'],
      erklaerung: erklaerung(k + r + n),
    })
  }
  return ergebnis
}

/** Kleine Zeichnung für Antworten: Schachteln mit Beschriftung (zum Beispiel «n») und einzelne Stifte darüber */
function schachtelSvg(schachteln: number, stifte: number, beschriftung = 'n', zeilenMax = 1): string {
  const schritt = 60
  const proZeile = 5
  const breite = proZeile * schritt + 10
  const farben = ['#1fb6d4', '#f5a524', '#8b7cf6', '#ec4899', '#facc15']
  const kisten = Array.from({ length: schachteln }, (_, i) => {
    const zeile = Math.floor(i / proZeile)
    const inZeile = Math.min(proZeile, schachteln - zeile * proZeile)
    const x = (breite - inZeile * schritt) / 2 + (i % proZeile) * schritt + (schritt - 50) / 2
    const y = 62 + zeile * 62
    return `<rect x="${x - 3}" y="${y}" width="56" height="12" rx="4" fill="#ffffff" stroke="#26324a" stroke-width="3"/><rect x="${x}" y="${y + 12}" width="50" height="44" rx="6" fill="#ffffff" stroke="#26324a" stroke-width="3"/><text x="${x + 25}" y="${y + 42}" text-anchor="middle" font-family="sans-serif" font-size="${beschriftung.length > 1 ? 18 : 26}" font-weight="700" fill="#26324a">${beschriftung}</text>`
  })
  const sx0 = (breite - stifte * 16) / 2 + 8
  const stiftzeichen = Array.from({ length: stifte }, (_, i) => {
    const x = sx0 + i * 16
    return `<rect x="${x - 4}" y="14" width="8" height="40" rx="2" fill="${farben[i % farben.length]}" stroke="#26324a" stroke-width="2"/><polygon points="${x - 4},14 ${x + 4},14 ${x},4" fill="#f3d9b1" stroke="#26324a" stroke-width="2" stroke-linejoin="round"/>`
  })
  const hoehe = 66 + zeilenMax * 62
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breite} ${hoehe}" width="${breite * 2}" height="${hoehe * 2}">${stiftzeichen.join('')}${kisten.join('')}</svg>`
}

/** Term lesen (Lernziel tv-2-2): Das Kind liest und schreibt Terme wie 3n und 3n+2.
 *  Leicht: Schachteln, Term wie 3n. Mittel: Schachteln und einzelne Stifte, Term wie 2n+3. Schwer: nur der Term, die Bedeutung in Worten. */
export function termLesenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const mitmach: ErklaerungsTermMitmach[] = [
    { beispiel: { k: 3, r: 2 }, frage: { k: 2, r: 3 } },
    { beispiel: { k: 3, r: 2 }, frage: { k: 4, r: 1 } },
    { beispiel: { k: 3, r: 2 }, frage: { k: 2, r: 4 } },
  ]
  const erklaerung = (v: number): Aufgabe['erklaerung'] => ({
    termMitmach: mitmach[v % 3],
    schritte: [
      { titel: 'Kurz schreiben', text: '3 Schachteln mit je n Stiften schreibt man kurz 3n.', bild: null },
      { titel: 'Einzelne Stifte', text: 'Einzelne Stifte kommen mit + dazu: 3n+2.', bild: null },
    ],
    merkeTitel: 'Terme lesen',
    merkeBild: null,
    merke: '3n heisst 3 Schachteln mit je n Stiften. Einzelne Stifte kommen mit + dazu.',
    kontrolle: null,
  })
  const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  const bau = (id: string, schw: Schwierigkeit, frage: string, k: number, r: number | null, optionen: { text: string; feedback: string }[], hinweise: string[], v: number) => {
    const gemischt = dreh(optionen, v % optionen.length)
    ergebnis.push({
      id,
      vorlage: 'term-lesen',
      schwierigkeit: schw,
      themaId,
      stufe,
      frage,
      bild: null,
      antworten: gemischt,
      richtig: gemischt.findIndex((a) => a === optionen[0]),
      mischen: false,
      ...(r === null ? {} : { schachtelBild: { anzahl: k, ...(r > 0 ? { lose: r } : {}) } }),
      hinweise,
      erklaerung: erklaerung(v),
    })
  }
  const stifteWort = (x: number) => (x === 1 ? '1 einzelner Stift' : `${x} einzelne Stifte`)
  /** Ein Wertfehler bei Eingabeaufgaben */
  const eingabe = (id: string, schw: Schwierigkeit, frage: string, etikett: string, wert: number, fehler: { wert: number; text: string }[], weg: string, hinweise: string[], v: number) => {
    ergebnis.push(schwerZahl({ id, vorlage: 'term-lesen', schw, themaId, stufe, frage, etikett, wert, fehler: fehler.filter((f) => f.wert > 0), weg, hinweise, erklaerung: erklaerung(v) }))
  }

  // leicht: mit Bild, Schachteln und einzelne Stifte, Auswahl
  let z = 0
  /* Das Bild kann höchstens 6 Schachteln zeigen, darum bei Bildaufgaben nie mehr */
  for (let k = 3; k <= 6; k++) for (let r = 2; r <= 9; r++) {
    if (k === r) continue
    bau(`term-lesen-leicht-${k}-${r}`, 1, 'Welcher Term passt zu allen Stiften?', k, r, [
      { text: `${k}n+${r}`, feedback: `${k} Schachteln mit je n Stiften: ${k}n. Dazu ${stifteWort(r)}: +${r}.` },
      { text: `${r}n+${k}`, feedback: `Die Zahl vor dem n zählt die Schachteln. Hier sind es ${k}.` },
      { text: `${k}n−${r}`, feedback: 'Die Stifte kommen dazu. Es wird nichts weggenommen.' },
      { text: `${k}n+${r + 1}`, feedback: `Zähle die einzelnen Stifte noch einmal: Es sind ${r}.` },
      { text: `${k + 1}n+${r}`, feedback: `Zähle die Schachteln noch einmal: Es sind ${k}.` },
    ], ['Zähle zuerst die Schachteln. Das ist die Zahl vor dem n.', 'Einzelne Stifte kommen mit + dazu.', `${k} Schachteln: ${k}n. Dazu ${stifteWort(r)}.`], k + r)
  }

  // mittel: ohne Bild. Eingabe (Schachteln, einzelne Stifte) und Auswahl «Was bedeutet …?»
  z = 0
  for (let k = 4; k <= 9; k++) for (let r = 2; r <= 9; r++) {
    if (k === r) continue
    z++
    if (z % 3 === 0) {
      eingabe(`term-lesen-mittel-schachteln-${k}-${r}`, 2, `Im Term ${k}n+${r} sind n die Stifte in einer Schachtel. Wie viele Schachteln sind es?`, 'Schachteln:', k, [
        { wert: r, text: `${r} sind die einzelnen Stifte. Die Schachteln zählt die Zahl vor dem n.` },
        { wert: k + r, text: 'Schachteln und einzelne Stifte werden nicht zusammengezählt.' },
        { wert: 1, text: 'Das n steht für die Stifte in einer Schachtel, nicht für die Schachteln.' },
      ], `In ${k}n+${r} zählt die Zahl vor dem n die Schachteln: ${k}.`, ['Was steht für die Stifte in einer Schachtel?', 'Die Zahl vor dem n zählt die Schachteln.', 'Schaue die Zahl direkt vor dem n an.'], k + r)
    } else if (z % 3 === 1) {
      eingabe(`term-lesen-mittel-einzelne-${k}-${r}`, 2, `Im Term ${k}n+${r} sind n die Stifte in einer Schachtel. Wie viele einzelne Stifte sind es?`, 'Einzelne:', r, [
        { wert: k, text: `${k} sind die Schachteln. Die einzelnen Stifte stehen nach dem +.` },
        { wert: k + r, text: 'Schachteln und einzelne Stifte werden nicht zusammengezählt.' },
        { wert: k * r, text: 'Hier wird nicht malgenommen. Die einzelnen Stifte stehen nach dem +.' },
      ], `In ${k}n+${r} steht nach dem + die Zahl der einzelnen Stifte: ${r}.`, ['Welche Stifte liegen nicht in einer Schachtel?', 'Einzelne Stifte stehen im Term nach dem +.', 'Schaue die Zahl nach dem + an.'], k + r + 1)
    }
    if (k + r <= 10) {
      // Welche Zeichnung passt zum Term? Vier kleine Zeichnungen als Antworten
      /* Alle vier Zeichnungen gleich breit, damit gleiche Dinge gleich gross sind */
      const bw = Math.ceil((k + r) / 5)
      const optionen = [
        { svg: schachtelSvg(k, r, 'n', bw), alt: `${k} Schachteln und ${stifteWort(r)}`, text: '', feedback: `${k}n sind ${k} Schachteln mit je n Stiften. Mit +${r} kommen ${stifteWort(r)} dazu.` },
        { svg: schachtelSvg(r, k, 'n', bw), alt: `${r} Schachteln und ${stifteWort(k)}`, text: '', feedback: `Die Zahl vor dem n zählt die Schachteln: ${k}.` },
        { svg: schachtelSvg(k + r, 0, 'n', bw), alt: `${k + r} Schachteln`, text: '', feedback: `Das wäre ${k + r}n. Die ${r} nach dem + sind einzelne Stifte.` },
        { svg: schachtelSvg(k, 0, `n+${r}`, bw), alt: `${k} Schachteln mit je n+${r} Stiften`, text: '', feedback: `In den Schachteln liegen nur n Stifte. Die ${r} kommen ausserhalb dazu.` },
      ]
      const gemischt = dreh(optionen, (k + r) % optionen.length)
      ergebnis.push({
        id: `term-lesen-mittel-zeichnung-${k}-${r}`,
        vorlage: 'term-lesen',
        schwierigkeit: 2,
        themaId,
        stufe,
        frage: `Welche Zeichnung passt zu ${k}n+${r}?`,
        bild: null,
        antworten: gemischt,
        richtig: gemischt.findIndex((a) => a === optionen[0]),
        mischen: false,
        hinweise: ['Was zählt die Zahl vor dem n?', 'Die Zahl nach dem + zählt einzelne Stifte.', 'Zähle in jeder Zeichnung die Schachteln und die einzelnen Stifte.'],
        erklaerung: erklaerung(k + r),
      })
    } else if (z % 4 === 1) {
      const richtig = `${k} Schachteln mit je n Stiften und ${stifteWort(r)}`
      bau(`term-lesen-mittel-wahl-${k}-${r}`, 2, `Was bedeutet ${k}n+${r}, wenn n die Stifte in einer Schachtel sind?`, k, null, [
        { text: richtig, feedback: `${k}n sind ${k} Schachteln mit je n Stiften. Mit +${r} kommen ${stifteWort(r)} dazu.` },
        { text: `${r} Schachteln mit je n Stiften und ${stifteWort(k)}`, feedback: `Die Zahl vor dem n zählt die Schachteln: ${k}.` },
        { text: `${k + r} Schachteln mit je n Stiften`, feedback: `Das wäre ${k + r}n. Die ${r} nach dem + sind einzelne Stifte.` },
        { text: `${k} Schachteln mit je n+${r} Stiften`, feedback: `In den Schachteln liegen nur n Stifte. Die ${r} kommen ausserhalb dazu.` },
        { text: `n Schachteln mit je ${k} Stiften und ${stifteWort(r)}`, feedback: `Das n steht für die Stifte in einer Schachtel, nicht für die Schachteln.` },
      ], ['Was zählt die Zahl vor dem n?', 'Die Zahl nach dem + zählt einzelne Stifte.', 'Prüfe jede Antwort: Stimmen die Schachteln? Stimmen die einzelnen Stifte?'], k * 3 + r)
    }
  }

  // schwer: ohne Bild. Minus lesen, Satz mit vertauschter Reihenfolge, Fehler finden
  z = 0
  for (let k = 5; k <= 9; k++) for (let r = 2; r <= 9; r++) {
    if (k === r) continue
    z++
    if (z % 3 === 0) {
      bau(`term-lesen-schwer-minus-${k}-${r}`, 3, `Was bedeutet ${k}n−${r}, wenn n die Stifte in einer Schachtel sind?`, k, null, [
        { text: `${k} Schachteln mit je n Stiften, ${r} Stifte werden weggenommen`, feedback: `${k}n sind ${k} Schachteln mit je n Stiften. Das − ${r} heisst: ${r} Stifte kommen weg.` },
        { text: `${k} Schachteln mit je n Stiften und ${stifteWort(r)}`, feedback: 'Das Minus heisst weggenommen. Dazukommen würde mit + stehen.' },
        { text: `${r} Schachteln mit je n Stiften, ${k} Stifte werden weggenommen`, feedback: `Die Zahl vor dem n zählt die Schachteln: ${k}.` },
        { text: `${k - r} Schachteln mit je n Stiften`, feedback: `Es werden Stifte weggenommen, keine Schachteln. Die ${k} Schachteln bleiben.` },
        { text: `${k} Schachteln mit je n−${r} Stiften`, feedback: `In den Schachteln liegen n Stifte. Die ${r} werden ausserhalb weggenommen.` },
      ], ['Was zählt die Zahl vor dem n?', 'Ein Minus heisst: Es wird etwas weggenommen.', 'Prüfe, was zuerst da ist und was dann wegkommt.'], k + r * 2)
    } else if (z % 3 === 1) {
      bau(`term-lesen-schwer-reihenfolge-${k}-${r}`, 3, `${stifteWort(r)} und ${k} Schachteln mit je n Stiften. Welcher Term passt?`.replace(/^./, (c) => c.toUpperCase()), k, null, [
        { text: `${k}n+${r}`, feedback: `${k} Schachteln mit je n Stiften: ${k}n. Dazu ${stifteWort(r)}: +${r}.` },
        { text: `${r}n+${k}`, feedback: `Die Reihenfolge im Satz ist nicht die im Term. Die Zahl vor dem n zählt die Schachteln: ${k}.` },
        { text: `${k + r}n`, feedback: `Die ${r} einzelnen Stifte liegen nicht in Schachteln. Sie kommen nur dazu.` },
        { text: `n+${k + r}`, feedback: `Es sind ${k} Schachteln, nicht nur eine.` },
        { text: `${k}n−${r}`, feedback: 'Die einzelnen Stifte kommen dazu. Es wird nichts weggenommen.' },
      ], ['Was zählt die Zahl vor dem n?', 'Die einzelnen Stifte kommen mit + dazu.', 'Prüfe, welche Zahl vor dem n steht und welche nach dem +.'], k * 2 + r)
    } else {
      bau(`term-lesen-schwer-fehler-${k}-${r}`, 3, `Tim sagt: ${k}n+${r} sind ${r} Schachteln und ${k} einzelne Stifte. Was stimmt?`, k, null, [
        { text: `Nein, es sind ${k} Schachteln und ${r} einzelne Stifte`, feedback: 'Die Zahl vor dem n zählt die Schachteln. Die Zahl nach dem + zählt die einzelnen Stifte.' },
        { text: 'Ja, das stimmt', feedback: `Die Zahl vor dem n zählt die Schachteln. Hier sind es ${k}.` },
        { text: `Nein, es sind ${k + r} Schachteln`, feedback: `Die ${r} einzelnen Stifte liegen nicht in Schachteln.` },
        { text: `Nein, es sind ${k} einzelne Stifte und ${r} Schachteln`, feedback: 'Die Zahl vor dem n zählt die Schachteln, nicht die einzelnen Stifte.' },
        { text: `Nein, es sind ${k} Schachteln mit je ${r} Stiften`, feedback: `In jeder Schachtel liegen n Stifte. Die ${r} sind einzelne Stifte.` },
      ], ['Was steht für die Stifte in einer Schachtel?', 'Die Zahl vor dem n zählt die Schachteln.', 'Prüfe, was Tim vertauscht hat.'], k + r * 3)
    }
  }
  return ergebnis
}

/** Satz zu Term (Lernziel tv-2-3): Zwischen Alltagssprache und Term wechseln.
 *  Leicht: nur Schachteln. Mittel: Schachteln und einzelne Stifte (auch «kommen dazu»). Schwer: «wegnehmen» (Minus) und der umgekehrte Weg (Term → Satz). */
export function satzTermAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const mitmach: ErklaerungsSatzTermMitmach[] = [
    { beispiel: { k: 3, r: 2 }, frage: { k: 2, r: 3 } },
    { beispiel: { k: 3, r: 2 }, frage: { k: 4, r: 1 } },
    { beispiel: { k: 3, r: 2 }, frage: { k: 2, r: 4 } },
  ]
  const erklaerung = (v: number): Aufgabe['erklaerung'] => ({
    satzTermMitmach: mitmach[v % 3],
    schritte: [
      { titel: 'Satz und Term', text: '«3 Schachteln und 2 einzelne Stifte» schreibt man 3n+2.', bild: null },
      { titel: 'Dazu und weg', text: 'Was dazukommt, steht mit +. Was weggenommen wird, steht mit −.', bild: null },
    ],
    merkeTitel: 'Satz und Term',
    merkeBild: null,
    merke: 'Die Zahl vor dem n zählt die Schachteln. «Dazu» schreibt man mit +, «weg» mit −.',
    kontrolle: null,
  })
  const namen = ['Lena', 'Tim', 'Mia', 'Ben', 'Sara', 'Noah']
  const schachteln = (x: number) => (x === 1 ? '1 Schachtel' : `${x} Schachteln`)
  const stifte = (x: number) => (x === 1 ? '1 Stift' : `${x} Stifte`)
  const einzelne = (x: number) => (x === 1 ? '1 einzelner Stift' : `${x} einzelne Stifte`)
  const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  const bau = (id: string, schw: Schwierigkeit, frage: string, bild: { anzahl: number; lose?: number } | null, optionen: { text: string; feedback: string }[], hinweise: string[], v: number) => {
    const gemischt = dreh(optionen, v % optionen.length)
    ergebnis.push({
      id,
      vorlage: 'satz-term',
      schwierigkeit: schw,
      themaId,
      stufe,
      frage,
      bild: null,
      antworten: gemischt,
      richtig: gemischt.findIndex((x) => x === optionen[0]),
      mischen: false,
      ...(bild ? { schachtelBild: bild } : {}),
      hinweise,
      erklaerung: erklaerung(v),
    })
  }
  /** Term eintippen: «richtig» ist der Term, «fehler» sind typische falsche Terme mit Rückmeldung */
  const eingabeTerm = (id: string, schw: Schwierigkeit, frage: string, bild: { anzahl: number; lose?: number } | null, richtig: string, fehler: { term: string; text: string }[], weg: string, hinweise: string[], v: number) => {
    ergebnis.push({
      id,
      vorlage: 'satz-term',
      schwierigkeit: schw,
      themaId,
      stufe,
      frage,
      bild: null,
      antworten: [{ text: richtig, feedback: weg }],
      richtig: 0,
      mischen: false,
      zahl: {
        wert: 0,
        gesamt: -1,
        nenner: -1,
        restZahl: -1,
        stellen: 10,
        etikett: 'Term:',
        weg,
        rueck: { gesamt: '', nenner: '', rest: '', sonst: 'Das stimmt noch nicht. Schreibe es noch einmal.' },
        zuWenig: 'Das stimmt noch nicht. Schreibe es noch einmal.',
        zuViel: 'Das stimmt noch nicht. Schreibe es noch einmal.',
        fehler: [],
        term: { richtig, fehler },
        ...(bild ? { schachtel: bild } : {}),
      },
      hinweise,
      erklaerung: erklaerung(v),
    })
  }
  const hinweisSchachteln = 'Was zählt die Zahl vor dem n?'
  const hinweisSchreibe = 'Schreibe zuerst die Schachteln, dann die einzelnen Stifte.'
  const hinweisSchreibeMinus = 'Schreibe zuerst die Schachteln, dann was wegkommt.'
  const hinweisMinus = 'Was weggenommen wird, steht mit −.'
  /** Falsche Terme zu «k Schachteln, dazu r Stifte» */
  const fehlerPlus = (k: number, r: number) => [
    { term: `${r}n+${k}`, text: `Die Zahl vor dem n zählt die Schachteln. Hier sind es ${k}.` },
    { term: `${k + r}n`, text: `Die einzelnen Stifte liegen nicht in Schachteln. Sie kommen nur dazu.` },
    { term: `${k}n−${r}`, text: 'Die Stifte kommen dazu. Es wird nichts weggenommen.' },
    { term: `n+${k + r}`, text: `Es ist nicht nur eine Schachtel. Es sind ${schachteln(k)}.` },
    { term: `${k}n`, text: `Die ${stifte(r)} fehlen noch. Sie kommen mit + dazu.` },
    { term: `${k}+${r}`, text: 'Es fehlt das n. Jede Schachtel hat n Stifte.' },
  ]
  const fehlerMinus = (k: number, w: number) => [
    { term: `${w}n−${k}`, text: `Die Zahl vor dem n zählt die Schachteln. Hier sind es ${k}.` },
    { term: `${k}n+${w}`, text: 'Die Stifte werden weggenommen. Dazu gehört −.' },
    { term: `${k - w}n`, text: `Es werden Stifte weggenommen, keine Schachteln. Die ${k} Schachteln bleiben.` },
    { term: `n−${k + w}`, text: `Es sind ${schachteln(k)}, nicht nur eine.` },
    { term: `${k}n`, text: `Die ${stifte(w)}, die weggenommen werden, fehlen noch.` },
  ]
  const optPlus = (k: number, r: number, bild: boolean) => [
    { text: `${k}n+${r}`, feedback: `${schachteln(k)} mit je n Stiften: ${k}n. Dazu ${stifte(r)}: +${r}.` },
    { text: `${r}n+${k}`, feedback: `Die Zahl vor dem n zählt die Schachteln. Hier sind es ${k}.` },
    { text: `${k}n−${r}`, feedback: 'Die Stifte kommen dazu. Es wird nichts weggenommen.' },
    bild
      ? { text: `${k}n+${r + 1}`, feedback: `Zähle die einzelnen Stifte noch einmal: Es sind ${r}.` }
      : { text: `${k + r}n`, feedback: `Die ${stifte(r)} liegen nicht in Schachteln. Sie kommen nur dazu.` },
    bild
      ? { text: `${k + 1}n+${r}`, feedback: `Zähle die Schachteln noch einmal: Es sind ${k}.` }
      : { text: `n+${k + r}`, feedback: `Es ist nicht nur eine Schachtel. Es sind ${schachteln(k)}.` },
  ]

  // leicht: mit Bild (höchstens 6 Schachteln), Auswahl mit Beinahe-Treffern
  for (let k = 3; k <= 6; k++) for (let r = 2; r <= 9; r++) {
    if (k === r) continue
    const name = namen[(k + r) % namen.length]
    bau(`satz-term-leicht-${k}-${r}`, 1, `${name} hat ${schachteln(k)} und ${einzelne(r)}. Welcher Term passt?`, { anzahl: k, lose: r }, optPlus(k, r, true),
      [hinweisSchachteln, `Einzelne Stifte kommen mit + dazu.`, hinweisSchreibe], k + r)
  }

  // mittel: Term schreiben (mit Bild), anderes Wort («kommen dazu», ohne Bild) und Auswahl ohne Bild
  let z = 0
  for (let k = 3; k <= 6; k++) for (let r = 2; r <= 9; r++) {
    if (k === r) continue
    const name = namen[(k * 2 + r) % namen.length]
    eingabeTerm(`satz-term-mittel-bild-${k}-${r}`, 2, `${name} hat ${schachteln(k)} und ${einzelne(r)}. Schreibe es als Term.`, { anzahl: k, lose: r }, `${k}n+${r}`, fehlerPlus(k, r),
      `${schachteln(k)}: ${k}n. Dazu ${einzelne(r)}: +${r}. Das gibt ${k}n+${r}.`, [hinweisSchachteln, 'Einzelne Stifte kommen mit + dazu.', hinweisSchreibe], k + r)
  }
  for (let k = 4; k <= 9; k++) for (let r = 2; r <= 9; r++) {
    if (k === r) continue
    z++
    const name = namen[(k + r * 2) % namen.length]
    if (z % 2 === 0) {
      const frage = z % 4 === 0 ? `Zu ${schachteln(k)} kommen ${stifte(r)} dazu. Schreibe es als Term.` : `${name} hat ${schachteln(k)} und bekommt ${stifte(r)} dazu. Schreibe es als Term.`
      eingabeTerm(`satz-term-mittel-text-${k}-${r}`, 2, frage, null, `${k}n+${r}`, fehlerPlus(k, r),
        `${schachteln(k)}: ${k}n. Dazu ${stifte(r)}: +${r}. Das gibt ${k}n+${r}.`, [hinweisSchachteln, `Was dazukommt, steht mit +.`, hinweisSchreibe], k + r)
    } else {
      bau(`satz-term-mittel-wahl-${k}-${r}`, 2, `${name} legt ${schachteln(k)} hin. Dazu kommen ${stifte(r)}. Welcher Term passt?`, null, optPlus(k, r, false),
        [hinweisSchachteln, 'Was dazukommt, steht mit +.', hinweisSchreibe], k + r + 1)
    }
  }

  // schwer: ohne Bild. Wegnehmen (Minus) als Eingabe und Auswahl, und der umgekehrte Weg: Term zu Satz
  for (let k = 5; k <= 9; k++) for (let w = 2; w < k && w <= 9; w++) {
    const name = namen[(k + w * 3) % namen.length]
    eingabeTerm(`satz-term-schwer-eingabe-${k}-${w}`, 3, `${name} hat ${schachteln(k)} und verschenkt ${stifte(w)}. Schreibe es als Term.`, null, `${k}n−${w}`, fehlerMinus(k, w),
      `${schachteln(k)}: ${k}n. ${stifte(w)} weg: −${w}. Das gibt ${k}n−${w}.`, [hinweisSchachteln, hinweisMinus, hinweisSchreibeMinus], k + w)
    bau(`satz-term-schwer-weg-${k}-${w}`, 3, `${name} hat ${schachteln(k)} und nimmt ${stifte(w)} weg. Welcher Term passt?`, null, [
      { text: `${k}n−${w}`, feedback: `${schachteln(k)}: ${k}n. ${stifte(w)} werden weggenommen: −${w}.` },
      { text: `${k}n+${w}`, feedback: 'Die Stifte werden weggenommen. Dazu gehört −.' },
      { text: `${w}n−${k}`, feedback: `Die Zahl vor dem n zählt die Schachteln. Hier sind es ${k}.` },
      { text: `${k - w === 1 ? '' : k - w}n`, feedback: `Es werden Stifte weggenommen, keine Schachteln. Die ${k} Schachteln bleiben.` },
      { text: `n−${k + w}`, feedback: `Es sind ${schachteln(k)}, nicht nur eine.` },
    ], [hinweisSchachteln, hinweisMinus, hinweisSchreibeMinus], k * 2 + w)
    const satz = (a: number, b: number, wort: string) => `${schachteln(a)}, ${stifte(b)} ${wort}`
    bau(`satz-term-schwer-satz-${k}-${w}`, 3, `Welcher Satz passt zu ${k}n−${w}?`, null, [
      { text: satz(k, w, 'werden weggenommen'), feedback: `${k}n sind ${schachteln(k)} mit je n Stiften. Das − ${w} heisst: ${stifte(w)} kommen weg.` },
      { text: satz(k, w, 'kommen dazu'), feedback: 'Das Minus heisst weggenommen. Dazukommen würde mit + stehen.' },
      { text: satz(w, k, 'werden weggenommen'), feedback: `Die Zahl vor dem n zählt die Schachteln: ${k}.` },
      { text: schachteln(k - w), feedback: `Es werden Stifte weggenommen, keine Schachteln. Die ${k} Schachteln bleiben.` },
      { text: `${schachteln(k)} mit je ${stifte(w)}`, feedback: `In jeder Schachtel liegen n Stifte. Die ${w} werden weggenommen.` },
    ], ['Die Zahl vor dem n zählt die Schachteln.', hinweisMinus, 'Prüfe, was zuerst da ist und was weggenommen wird.'], k + w * 2)
  }
  return ergebnis
}

/** Einsetzen (Lernziel tv-2-4): Eine Zahl für n einsetzen und das Ergebnis ausrechnen (Zahleneingabe).
 *  Leicht: kn mit Bild. Mittel: kn+r und kn−r mit Bild. Schwer: ohne Bild, auch kn+n. */
export function einsetzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const mitmach: ErklaerungsEinsetzenMitmach[] = [
    { eins: { k: 3, n: 4 }, rechnen: { k: 3, n: 5, r: 2 }, frage: { k: 4, n: 6, r: 3, minus: false } },
    { eins: { k: 3, n: 4 }, rechnen: { k: 3, n: 5, r: 2 }, frage: { k: 5, n: 4, r: 3, minus: true } },
    { eins: { k: 3, n: 4 }, rechnen: { k: 3, n: 5, r: 2 }, frage: { k: 4, n: 7, r: 2, minus: false } },
  ]
  const erklaerung = (v: number): Aufgabe['erklaerung'] => ({
    einsetzenMitmach: mitmach[v % 3],
    schritte: [
      { titel: 'Zahl statt n', text: 'Für n setzt man die Zahl ein. 3n heisst dann 3 ⋅ 4.', bild: null },
      { titel: 'Dazu und weg', text: 'Zuerst die Schachteln rechnen, dann dazu oder weg.', bild: null },
    ],
    merkeTitel: 'Zahl einsetzen',
    merkeBild: null,
    merke: 'Für n schreibt man die Zahl. 3n heisst 3 ⋅ n. Zuerst das Mal rechnen, dann + oder −.',
    kontrolle: null,
  })
  const stifte = (x: number) => (x === 1 ? '1 Stift' : `${x} Stifte`)
  type Art = 'kn' | 'plus' | 'minus' | 'kn+n'
  const bau = (id: string, schw: Schwierigkeit, art: Art, k: number, n: number, r: number, bild: boolean, v: number) => {
    const term = art === 'kn' ? `${k}n` : art === 'plus' ? `${k}n+${r}` : art === 'minus' ? `${k}n−${r}` : `${k}n+n`
    const wert = art === 'kn' ? k * n : art === 'plus' ? k * n + r : art === 'minus' ? k * n - r : (k + 1) * n
    const rechn = art === 'kn' ? `${k} ⋅ ${n}` : art === 'plus' ? `${k} ⋅ ${n} + ${r}` : art === 'minus' ? `${k} ⋅ ${n} − ${r}` : `${k} ⋅ ${n} + ${n}`
    const f: { wert: number; text: string }[] = []
    if (art === 'kn') {
      f.push({ wert: Number(`${k}${n}`), text: `${k}n heisst ${k} ⋅ ${n}. Die Zahlen werden nicht nebeneinander geschrieben.` })
      f.push({ wert: k + n, text: `${k}n heisst ${k} ⋅ ${n}, nicht ${k} + ${n}.` })
    } else if (art === 'plus') {
      f.push({ wert: k + n + r, text: `${k}n heisst ${k} ⋅ ${n}. Dann kommt +${r}.` })
      f.push({ wert: k * (n + r), text: `Das +${r} liegt nicht in den Schachteln. Es kommt zuletzt.` })
      f.push({ wert: k * n, text: `Die ${r} einzelnen Stifte fehlen noch.` })
      f.push({ wert: k * n - r, text: 'Bei + kommt etwas dazu.' })
    } else if (art === 'minus') {
      f.push({ wert: k * n + r, text: `Beim − nimmt man weg: ${k} ⋅ ${n} − ${r}.` })
      f.push({ wert: k + n - r, text: `${k}n heisst ${k} ⋅ ${n}. Dann gehen ${r} weg.` })
      f.push({ wert: k * (n - r), text: `Das −${r} gehört nicht zu den Schachteln. Es kommt zuletzt.` })
      f.push({ wert: k * n, text: `Es fehlt noch das −${r}.` })
    } else {
      f.push({ wert: k * n, text: `Das letzte n gehört auch dazu: ${k} ⋅ ${n} + ${n}.` })
      f.push({ wert: k + n + n, text: `${k}n heisst ${k} ⋅ ${n}.` })
      f.push({ wert: Number(`${k}${n}`) + n, text: `${k}n heisst ${k} ⋅ ${n}. Die Zahlen werden nicht nebeneinander geschrieben.` })
    }
    f.push({ wert: wert + 1, text: `Rechne nochmals: ${rechn}.` }, { wert: wert - 1, text: `Rechne nochmals: ${rechn}.` })
    const weg = art === 'kn' ? `Für n setzt man ${n} ein: ${k} ⋅ ${n} = ${wert}.`
      : art === 'plus' ? `${k} ⋅ ${n} = ${k * n}. Dazu ${r}: ${k * n} + ${r} = ${wert}.`
      : art === 'minus' ? `${k} ⋅ ${n} = ${k * n}. Davon ${r} weg: ${k * n} − ${r} = ${wert}.`
      : `${k} ⋅ ${n} = ${k * n}. Dazu ${n}: ${k * n} + ${n} = ${wert}.`
    const hinweise = art === 'kn'
      ? [`Was bedeutet ${k}n ausgeschrieben?`, `${k}n heisst ${k} ⋅ n. Setze die Zahl für n ein.`, 'Rechne die Zahl mal die Zahl, die du für n eingesetzt hast.']
      : [`Was bedeutet ${k}n ausgeschrieben?`, `Zuerst die Schachteln: ${k} ⋅ ${n}. Dann ${art === 'minus' ? 'das Weg' : 'das Dazu'}.`, `Rechne zuerst ${k} ⋅ ${n}. ${art === 'minus' ? `Davon ${stifte(r)} weg.` : art === 'plus' ? `Dazu ${r}.` : 'Dazu kommt noch ein n.'}`]
    ergebnis.push(schwerZahl({
      id,
      vorlage: 'einsetzen',
      schw,
      themaId,
      stufe,
      frage: `Wie viel ist ${term}, wenn n = ${n} ist?`,
      etikett: 'Ergebnis:',
      ...(bild ? { schachtel: { anzahl: k, schild: `n = ${n}`, stifte: n, ...(art === 'plus' && r > 0 ? { lose: r } : {}) } } : {}),
      wert,
      fehler: f,
      weg,
      hinweise,
      erklaerung: erklaerung(v),
    }))
  }
  const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  const BILDMAX = 6
  // leicht: mit Bild. kn oder kn+r, grössere Zahlen
  for (let k = 3; k <= BILDMAX; k++) for (let n = 6; n <= 12; n++) for (let r = 0; r <= 5; r += 1) {
    if (k * n + r > 99 || (k + n + r) % 2) continue
    bau(`einsetzen-leicht-${k}-${n}-${r}`, 1, r === 0 ? 'kn' : 'plus', k, n, r, true, k + n + r)
  }
  // mittel: (a) mit Bild und Minus, (b) ohne Bild mit Plus und grossen Zahlen, (c) Auswahl «Welcher Term gibt …?»
  for (let k = 3; k <= BILDMAX; k++) for (let n = 6; n <= 12; n++) for (let r = 2; r <= 6; r++) {
    if ((k + n + r) % 3) continue
    bau(`einsetzen-mittel-minus-${k}-${n}-${r}`, 2, 'minus', k, n, r, true, k + n + r)
  }
  for (let k = 4; k <= 8; k++) for (let n = 8; n <= 15; n++) for (let r = 2; r <= 9; r++) {
    if (k * n + r > 99 || (k * n + r) % 4) continue
    bau(`einsetzen-mittel-plus-${k}-${n}-${r}`, 2, 'plus', k, n, r, false, k + n + r)
  }
  for (let k = 3; k <= 8; k++) for (let n = 5; n <= 12; n++) for (let r = 2; r <= 9; r++) {
    if (k === r || k * n + r > 99 || (k + n + r) % 5) continue
    const gesucht = k * n + r
    const kandidaten = [
      { term: `${r}n+${k}`, wert: r * n + k },
      { term: `${k}n−${r}`, wert: k * n - r },
      { term: `${k + r}n`, wert: (k + r) * n },
      { term: `${k + 1}n+${r}`, wert: (k + 1) * n + r },
      { term: `${k - 1}n+${r}`, wert: (k - 1) * n + r },
      { term: `${k}n+${r + 1}`, wert: k * n + r + 1 },
    ].filter((c, i, l) => c.wert !== gesucht && c.wert <= 99 && l.findIndex((d) => d.term === c.term) === i)
    if (kandidaten.length < 4) continue
    const falsch = dreh(kandidaten, (k + n) % kandidaten.length).slice(0, 4)
    const optionen = [
      { text: `${k}n+${r}`, feedback: `${k} ⋅ ${n} = ${k * n}, dazu ${r}: ${gesucht}.` },
      ...falsch.map((c) => ({ text: c.term, feedback: `${c.term} gibt ${c.wert}, nicht ${gesucht}.` })),
    ]
    const gemischt = dreh(optionen, (k + n + r) % 5)
    ergebnis.push({
      id: `einsetzen-mittel-wahl-${k}-${n}-${r}`,
      vorlage: 'einsetzen',
      schwierigkeit: 2,
      themaId,
      stufe,
      frage: `Welcher Term gibt ${gesucht}, wenn n = ${n} ist?`,
      bild: null,
      antworten: gemischt,
      richtig: gemischt.findIndex((x) => x === optionen[0]),
      mischen: false,
      hinweise: ['Was machst du mit der Zahl für n?', 'Setze die Zahl in jedem Term für n ein. Rechne zuerst das Mal.', 'Vergleiche jedes Ergebnis mit dem gesuchten Wert.'],
      erklaerung: erklaerung(k + n + r),
    })
  }

  // schwer: ohne Bild. (a) kn+n, (b) Minus mit grossen Zahlen, (c) Fehler finden
  for (let k = 5; k <= 9; k++) for (let n = 8; n <= 15; n++) {
    if ((k + 1) * n > 99 || (k + n) % 2) continue
    bau(`einsetzen-schwer-n-${k}-${n}`, 3, 'kn+n', k, n, 0, false, k + n)
  }
  for (let k = 5; k <= 9; k++) for (let n = 8; n <= 15; n++) for (let r = 5; r <= 9; r++) {
    if (k * n > 99 || (k + n + r) % 4) continue
    bau(`einsetzen-schwer-minus-${k}-${n}-${r}`, 3, 'minus', k, n, r, false, k + n + r)
  }
  for (let k = 4; k <= 8; k++) for (let n = 5; n <= 9; n++) for (let r = 2; r <= 6; r++) {
    if (k === r || (k + n + r) % 2) continue
    const wahr = k * n + r
    const methoden = [
      { wert: (k + r) * n, grund: `${k + r} ⋅ ${n} entsteht, wenn man (${k}+${r}) ⋅ ${n} rechnet. Die ${r} kommen aber erst am Schluss dazu.` },
      { wert: k + n + r, grund: `${k}n heisst ${k} ⋅ ${n}, nicht ${k} + ${n}.` },
      { wert: k * (n + r), grund: `Die ${r} gehören nicht zu den Schachteln. Sie kommen erst am Schluss dazu.` },
      { wert: k * n - r, grund: `Bei + kommt etwas dazu, es geht nichts weg.` },
      { wert: k * n, grund: `Die ${r} fehlen noch. Sie kommen dazu.` },
    ].filter((m, i, l) => m.wert !== wahr && m.wert <= 99 && l.findIndex((d) => d.wert === m.wert) === i)
    if (methoden.length < 4) continue
    const behauptung = methoden[(k + n + r) % methoden.length]
    const andere = methoden.filter((m) => m !== behauptung).slice(0, 3)
    const optionen = [
      { text: `Nein, es ist ${wahr}`, feedback: `${k} ⋅ ${n} = ${k * n}, dazu ${r}: ${wahr}.` },
      { text: 'Ja, das stimmt', feedback: behauptung.grund },
      ...andere.map((m) => ({ text: `Nein, es ist ${m.wert}`, feedback: m.grund })),
    ]
    const gemischt = dreh(optionen, (k + n + r) % 5)
    ergebnis.push({
      id: `einsetzen-schwer-fehler-${k}-${n}-${r}`,
      vorlage: 'einsetzen',
      schwierigkeit: 3,
      themaId,
      stufe,
      frage: `Tim sagt: Für n = ${n} ist ${k}n+${r} gleich ${behauptung.wert}. Was stimmt?`,
      bild: null,
      antworten: gemischt,
      richtig: gemischt.findIndex((x) => x === optionen[0]),
      mischen: false,
      hinweise: ['Was machst du mit der Zahl für n?', `Rechne zuerst ${k} ⋅ ${n}.`, 'Vergleiche dein Ergebnis mit Tims Ergebnis.'],
      erklaerung: erklaerung(k + n + r),
    })
  }
  return ergebnis
}

/** Weit entfernte Figur (Lernziel tv-3-1): Hölzchenzahl einer weit entfernten Figur mit «Start + Sprünge ⋅ Zuwachs» finden.
 *  Leicht: Bild von Figur 1 bis 3 oder 2 bis 4, Eingabe (Figur 7 bis 10).
 *  Mittel: zwei Figuren im Text, Bild von Figur 3 bis 5, oder «Welche Rechnung gibt Figur n?» (Auswahl mit Bild).
 *  Schwer: ohne Bild: zwei beliebige Figuren im Text (Eingabe), «Tim rechnet …» (Auswahl). */
export function weitFigurAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const formen = ['quadrate', 'dreiecke', 'zickzack', 'sechsecke', 'treppe', 'rechtecke'] as const
  const andere: Record<string, HoelzchenForm> = { quadrate: 'treppe', dreiecke: 'rechtecke', treppe: 'dreiecke', zickzack: 'quadrate', rechtecke: 'zickzack', sechsecke: 'dreiecke' }
  const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  const erklaerung = (form: HoelzchenForm, v: number): Aufgabe['erklaerung'] => ({
    ...hoelzchenErklaerung(form),
    weitFigurMitmach: { form, frage: { form: andere[form], figur: 10 + (v % 3) } },
  })
  const hinweisKurz = (n: number, z: number): string[] => [
    'Wie viele Hölzchen kommen bei jeder neuen Figur dazu?',
    `Von Figur 1 bis Figur ${n} sind es ${n - 1} Sprünge. Bei jedem kommen ${z} Hölzchen dazu.`,
    `Die ${n - 1} Sprünge bringen ${n - 1} ⋅ ${z} Hölzchen. Rechne zuerst diese Zahl aus.`,
  ]
  const weg = (s: number, n: number, z: number, wert: number) => `Von Figur 1 bis Figur ${n} sind es ${n - 1} Sprünge: ${s} + ${n - 1} ⋅ ${z} = ${wert}.`
  const fehlerListe = (form: HoelzchenForm, n: number) => {
    const z = hoelzchenZuwachs(form)
    const s = hoelzchenAnzahl(form, 1)
    const H = (m: number) => hoelzchenAnzahl(form, m)
    const l: { wert: number; text: string }[] = [
      { wert: H(n - 1), text: `Das sind die Hölzchen von Figur ${n - 1}. Es kommt noch ein Sprung dazu.` },
      { wert: s + n * z, text: `Das sind ${n} Sprünge. Von Figur 1 bis Figur ${n} sind es ${n - 1} Sprünge.` },
      { wert: H(n + 1), text: `Das sind die Hölzchen von Figur ${n + 1}. Es sind ${n - 1} Sprünge, nicht ${n}.` },
    ]
    if (s !== z) l.push({ wert: n * z, text: `Figur 1 hat schon ${s} Hölzchen. Sie fehlen in deiner Rechnung.` })
    l.push({ wert: (n - 1) * z, text: `Figur 1 hat schon ${s} Hölzchen. Sie fehlen in deiner Rechnung.` })
    return l.filter((f) => f.wert !== H(n))
  }

  for (const form of formen) {
    const z = hoelzchenZuwachs(form)
    const s = hoelzchenAnzahl(form, 1)
    const H = (m: number) => hoelzchenAnzahl(form, m)

    /* leicht: Bild + Eingabe */
    const leicht: { zeige: number[]; n: number }[] = [7, 8, 9, 10].map((n) => ({ zeige: [1, 2, 3], n }))
    leicht.push({ zeige: [2, 3, 4], n: 8 }, { zeige: [2, 3, 4], n: 9 })
    leicht.forEach(({ zeige, n }, v) => {
      if (H(n) > 99) return
      ergebnis.push(schwerZahl({
        id: `weit-figur-leicht-${form}-${zeige[0]}-${n}`,
        vorlage: 'weit-figur',
        schw: 1,
        themaId,
        stufe,
        frage: `Wie viele Hölzchen hat Figur ${n}?`,
        etikett: `Figur ${n}:`,
        folge: { form, n, zeige },
        wert: H(n),
        fehler: fehlerListe(form, n),
        weg: weg(s, n, z, H(n)),
        hinweise: hinweisKurz(n, z),
        erklaerung: erklaerung(form, v),
      }))
    })

    /* mittel 1: zwei Figuren im Text */
    ;[10, 12, 13, 15, 17, 18, 20].forEach((n, v) => {
      if (H(n) > 99) return
      ergebnis.push(schwerZahl({
        id: `weit-figur-mittel-text-${form}-${n}`,
        vorlage: 'weit-figur',
        schw: 2,
        themaId,
        stufe,
        frage: `Figur 1 hat ${H(1)} Hölzchen, Figur 2 hat ${H(2)}. Wie viele hat Figur ${n}?`,
        etikett: `Figur ${n}:`,
        wert: H(n),
        fehler: fehlerListe(form, n),
        weg: `Figur 2 hat ${z} mehr als Figur 1. ${weg(s, n, z, H(n))}`,
        hinweise: [
          'Wie viele Hölzchen kommen von der ersten zur zweiten Figur dazu?',
          `Von Figur 1 bis Figur ${n} sind es ${n - 1} Sprünge. Bei jedem kommen ${z} Hölzchen dazu.`,
          `Die ${n - 1} Sprünge bringen ${n - 1} ⋅ ${z} Hölzchen. Rechne zuerst diese Zahl aus.`,
        ],
        erklaerung: erklaerung(form, v),
      }))
    })

    /* mittel 2: Bild von Figur 3 bis 5 */
    ;[11, 12, 14, 16].forEach((n, v) => {
      if (H(n) > 99) return
      ergebnis.push(schwerZahl({
        id: `weit-figur-mittel-bild-${form}-${n}`,
        vorlage: 'weit-figur',
        schw: 2,
        themaId,
        stufe,
        frage: `Wie viele Hölzchen hat Figur ${n}?`,
        etikett: `Figur ${n}:`,
        folge: { form, n, zeige: [3, 4, 5] },
        wert: H(n),
        fehler: fehlerListe(form, n),
        weg: weg(s, n, z, H(n)),
        hinweise: [
          'Wie viele Hölzchen kommen bei jeder neuen Figur dazu?',
          `Von Figur 1 bis Figur ${n} sind es ${n - 1} Sprünge. Bei jedem kommen ${z} Hölzchen dazu.`,
          `Die ${n - 1} Sprünge bringen ${n - 1} ⋅ ${z} Hölzchen. Rechne zuerst diese Zahl aus.`,
        ],
        erklaerung: erklaerung(form, v + 1),
      }))
    })

    /* mittel 3: Welche Rechnung? (Auswahl mit Bild) */
    ;[12, 15, 18, 20].forEach((n, v) => {
      const richtig = { text: `${s} + ${n - 1} ⋅ ${z}`, wert: H(n), feedback: `Von Figur 1 bis Figur ${n} sind es ${n - 1} Sprünge: ${s} + ${n - 1} ⋅ ${z}.` }
      const kandidaten = [
        { text: `${s} + ${n} ⋅ ${z}`, wert: s + n * z, feedback: `Das sind ${n} Sprünge. Von Figur 1 bis Figur ${n} sind es ${n - 1}.` },
        { text: `${n} ⋅ ${z}`, wert: n * z, feedback: `Figur 1 hat schon ${s} Hölzchen. Sie fehlen in dieser Rechnung.` },
        { text: `${z} + ${n - 1} ⋅ ${s}`, wert: z + (n - 1) * s, feedback: `Start und Zuwachs sind vertauscht. Der Start ist ${s}, der Zuwachs ist ${z}.` },
        { text: `${n - 1} ⋅ ${z}`, wert: (n - 1) * z, feedback: `Figur 1 hat schon ${s} Hölzchen. Sie fehlen in dieser Rechnung.` },
        { text: `${s} + ${n - 1} ⋅ ${z + 1}`, wert: s + (n - 1) * (z + 1), feedback: `Bei jedem Sprung kommen ${z} Hölzchen dazu, nicht ${z + 1}.` },
        { text: `${s} + ${n - 2} ⋅ ${z}`, wert: s + (n - 2) * z, feedback: `Das sind zu wenige Sprünge. Von Figur 1 bis Figur ${n} sind es ${n - 1}.` },
        { text: `${s} + ${n + 1} ⋅ ${z}`, wert: s + (n + 1) * z, feedback: `Das sind zu viele Sprünge. Von Figur 1 bis Figur ${n} sind es ${n - 1}.` },
      ]
      const falsch: typeof kandidaten = []
      for (const k of kandidaten) if (k.wert !== richtig.wert && !falsch.some((f) => f.wert === k.wert) && falsch.length < 4) falsch.push(k)
      const optionen = [richtig, ...falsch]
      const gemischt = dreh(optionen, (n + v + form.length) % optionen.length)
      ergebnis.push({
        id: `weit-figur-mittel-wahl-${form}-${n}`,
        vorlage: 'weit-figur',
        schwierigkeit: 2,
        themaId,
        stufe,
        frage: `Welche Rechnung gibt Figur ${n}?`,
        bild: null,
        folge: { form, n: 0, zeige: [1, 2, 3], ohneGesucht: true },
        antworten: gemischt.map((o) => ({ text: o.text, feedback: o.feedback })),
        richtig: gemischt.findIndex((o) => o === richtig),
        mischen: false,
        hinweise: [
          'Wie viele Hölzchen hat die erste Figur, und wie viele kommen bei jedem Sprung dazu?',
          'Zähle die Sprünge von Figur 1 bis zur gesuchten Figur. Es ist ein Sprung weniger als die Figurnummer.',
          'Prüfe bei jeder Rechnung: Stimmt der Start, der Zuwachs und die Zahl der Sprünge?',
        ],
        erklaerung: erklaerung(form, v + 2),
      })
    })

    /* schwer 1: zwei beliebige Figuren im Text, ohne Bild */
    ;[16, 18, 20, 22, 25].forEach((n, v) => {
      if (H(n) > 99) return
      ergebnis.push(schwerZahl({
        id: `weit-figur-schwer-text-${form}-${n}`,
        vorlage: 'weit-figur',
        schw: 3,
        themaId,
        stufe,
        frage: `Figur 1 hat ${H(1)}, Figur 2 hat ${H(2)} Hölzchen. Wie viele hat Figur ${n}?`,
        etikett: `Figur ${n}:`,
        wert: H(n),
        fehler: fehlerListe(form, n),
        weg: `Figur 2 hat ${z} mehr als Figur 1. ${weg(s, n, z, H(n))}`,
        hinweise: [
          'Wie viele Hölzchen kommen von einer Figur zur nächsten dazu?',
          `Von Figur 1 bis Figur ${n} sind es ${n - 1} Sprünge. Bei jedem kommen ${z} Hölzchen dazu.`,
          `Die ${n - 1} Sprünge bringen ${n - 1} ⋅ ${z} Hölzchen. Rechne zuerst diese Zahl aus.`,
        ],
        erklaerung: erklaerung(form, v),
      }))
    })

    /* schwer 2: zwei andere Figuren gegeben, rückwärts zum Start */
    ;[[4, 5, 18], [3, 4, 16], [5, 6, 20], [4, 5, 22], [6, 7, 17], [3, 4, 24]].forEach(([a, b, n], v) => {
      if (H(n) > 99) return
      const wegRueck = `Von Figur ${a} bis Figur ${b} kommen ${z} dazu. Figur 1 hat ${s}. ${weg(s, n, z, H(n))}`
      ergebnis.push(schwerZahl({
        id: `weit-figur-schwer-andere-${form}-${a}-${n}`,
        vorlage: 'weit-figur',
        schw: 3,
        themaId,
        stufe,
        frage: `Figur ${a} hat ${H(a)}, Figur ${b} hat ${H(b)} Hölzchen. Wie viele hat Figur ${n}?`,
        etikett: `Figur ${n}:`,
        wert: H(n),
        fehler: [
          { wert: H(b) + (n - b) * z + z, text: `Von Figur ${b} bis Figur ${n} sind es ${n - b} Sprünge, nicht ${n - b + 1}.` },
          { wert: H(n) - z, text: `Das sind die Hölzchen von Figur ${n - 1}. Es kommt noch ein Sprung dazu.` },
          { wert: H(b) + n * z, text: `Von Figur ${b} bis Figur ${n} sind es ${n - b} Sprünge, nicht ${n}.` },
          { wert: n * z, text: `Das sind ${n} Sprünge ab 0. Rechne ab Figur ${b} weiter.` },
        ].filter((f) => f.wert !== H(n)),
        weg: `Von Figur ${a} bis Figur ${b} kommen ${H(b) - H(a)} dazu, also ${z} pro Sprung. Von Figur ${b} bis Figur ${n} sind es ${n - b} Sprünge: ${H(b)} + ${n - b} ⋅ ${z} = ${H(n)}.`,
        hinweise: [
          'Wie viele Hölzchen kommen von einer Figur zur nächsten dazu?',
          `Von Figur ${b} bis Figur ${n} sind es ${n - b} Sprünge. Bei jedem kommen ${z} Hölzchen dazu.`,
          `Die ${n - b} Sprünge bringen ${n - b} ⋅ ${z} Hölzchen. Rechne zuerst diese Zahl aus.`,
        ],
        erklaerung: erklaerung(form, v),
      }))
      void wegRueck
    })

    /* schwer 3: Tim rechnet (Auswahl, ohne Bild) */
    ;[18, 20, 22, 25].forEach((n, v) => {
      const tim = s + n * z
      if (H(n) > 99) return
      const richtig = { text: `Nein, es sind ${n - 1} Sprünge: ${H(n)}.`, wert: H(n), feedback: `Von Figur 1 bis Figur ${n} sind es ${n - 1} Sprünge: ${s} + ${n - 1} ⋅ ${z} = ${H(n)}.` }
      const ja = { text: 'Ja, das stimmt.', wert: tim, feedback: `Von Figur 1 bis Figur ${n} sind es ${n - 1} Sprünge, nicht ${n}.` }
      const kandidaten = [
        { text: `Nein, es sind ${n * z}.`, wert: n * z, feedback: `Figur 1 hat schon ${s} Hölzchen. ${n} ⋅ ${z} ist nicht die Lösung.` },
        { text: `Nein, es sind ${H(n) + 2 * z}.`, wert: H(n) + 2 * z, feedback: `Das sind zu viele Sprünge. Es sind ${n - 1}.` },
        { text: `Nein, es sind ${H(n) - z}.`, wert: H(n) - z, feedback: `Das sind zu wenige Sprünge. Es sind ${n - 1}.` },
        { text: `Nein, es sind ${(n - 1) * z}.`, wert: (n - 1) * z, feedback: `Figur 1 hat schon ${s} Hölzchen. Sie fehlen in dieser Rechnung.` },
        { text: `Nein, es sind ${H(n) + 5 * z}.`, wert: H(n) + 5 * z, feedback: `Das sind zu viele Hölzchen. Es sind ${n - 1} Sprünge.` },
      ]
      const falsch: { text: string; wert: number; feedback: string }[] = [ja]
      for (const k of kandidaten) if (k.wert !== richtig.wert && k.wert !== tim && !falsch.some((f) => f.wert === k.wert) && falsch.length < 4) falsch.push(k)
      const optionen = [richtig, ...falsch]
      const gemischt = dreh(optionen, (n + v + form.length) % optionen.length)
      ergebnis.push({
        id: `weit-figur-schwer-tim-${form}-${n}`,
        vorlage: 'weit-figur',
        schwierigkeit: 3,
        themaId,
        stufe,
        frage: `Tim rechnet für Figur ${n}: ${s} + ${n} ⋅ ${z} = ${tim}. Was stimmt?`,
        bild: null,
        antworten: gemischt.map((o) => ({ text: o.text, feedback: o.feedback })),
        richtig: gemischt.findIndex((o) => o === richtig),
        mischen: false,
        hinweise: [
          'Was zählt Tim: Figuren oder Sprünge?',
          `Von Figur 1 bis Figur ${n} sind es ${n - 1} Sprünge, nicht ${n}.`,
          `Rechne selbst: ${s} + ${n - 1} ⋅ ${z}. Vergleiche dann mit Tims Ergebnis.`,
        ],
        erklaerung: erklaerung(form, v + 1),
      })
    })
  }
  return ergebnis
}

/** Term entwickeln (Lernziel tv-3-2): Für eine Hölzchenfolge den Term «an+b» schreiben, der für jede Figur n passt.
 *  Leicht: Bild von drei Figuren, Auswahl aus 5 Termen.
 *  Mittel: Bild + Term eintippen, Tabelle + Term eintippen, «Welche Zahlen gehören zum Term?» (Auswahl).
 *  Schwer: ohne Bild: Figur 1 und Zuwachs im Text, zwei Figuren im Text, «Tim schreibt …» (Auswahl). */
export function termEntwickelnAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  const termText = (a: number, b: number) => `${a === 1 ? '' : a}n${b > 0 ? `+${b}` : b < 0 ? `−${-b}` : ''}`
  const wertAus = (a: number, b: number, n: number) => a * n + b
  const mitRest: HoelzchenForm[] = ['quadrate', 'dreiecke', 'zickzack']
  const erklaerung = (form: HoelzchenForm, v: number): Aufgabe['erklaerung'] => ({
    ...hoelzchenErklaerung(form),
    termEntwickelnMitmach: { form: mitRest[v % 3], frage: { form: mitRest[(v + 1) % 3] } },
  })
  /** Typische falsche Terme zu «an+b», jeder mit einem anderen Denkfehler */
  const falscheTerme = (a: number, b: number): { a: number; b: number }[] => {
    const h1 = a + b
    const l = [
      { a, b: h1 },
      b > 0 ? { a: b, b: a } : { a: 1, b: a },
      { a: h1, b: 0 },
      b !== 0 ? { a, b: 0 } : { a, b: 1 },
      { a: a + 1, b },
      { a, b: b + 1 },
      { a, b: b - 1 },
    ]
    const aus: { a: number; b: number }[] = []
    for (const t of l) if ((t.a !== a || t.b !== b) && !aus.some((u) => u.a === t.a && u.b === t.b)) aus.push(t)
    return aus
  }
  /** Rückmeldung zu einem falschen Term: Was ergibt er für die erste Figur, bei der er nicht stimmt? Ohne den richtigen Term zu nennen. */
  const pruefTipp = (t: { a: number; b: number }, a: number, b: number) => {
    const n = [1, 2, 3].find((m) => wertAus(t.a, t.b, m) !== wertAus(a, b, m)) ?? 1
    return `Für Figur ${n} ergibt dieser Term ${wertAus(t.a, t.b, n)}. Die Figur hat ${wertAus(a, b, n)} Hölzchen.`
  }
  const punkte = (a: number, b: number) => [1, 2, 3].map((n) => ({ n, wert: wertAus(a, b, n) }))
  const eingabe = (id: string, schw: Schwierigkeit, frage: string, folge: Aufgabe['folge'] | undefined, a: number, b: number, hinweise: string[], v: number, form: HoelzchenForm) => {
    const richtig = termText(a, b)
    ergebnis.push({
      id,
      vorlage: 'term-entwickeln',
      schwierigkeit: schw,
      themaId,
      stufe,
      frage,
      bild: null,
      antworten: [{ text: richtig, feedback: `Pro Figur kommen ${a} Hölzchen dazu: ${a}n. Figur 0 hätte ${b} Hölzchen: ${richtig}.` }],
      richtig: 0,
      mischen: false,
      ...(folge ? { folge } : {}),
      zahl: {
        wert: 0,
        gesamt: -1,
        nenner: -1,
        restZahl: -1,
        stellen: 10,
        etikett: 'Term:',
        weg: `Pro Figur kommen ${a} Hölzchen dazu: ${a}n. Figur 0 hätte ${b} Hölzchen. Der Term ist ${richtig}.`,
        rueck: { gesamt: '', nenner: '', rest: '', sonst: 'Das stimmt noch nicht. Schreibe es noch einmal.' },
        zuWenig: 'Das stimmt noch nicht. Schreibe es noch einmal.',
        zuViel: 'Das stimmt noch nicht. Schreibe es noch einmal.',
        fehler: [],
        term: {
          richtig,
          fehler: falscheTerme(a, b).map((t) => ({ term: termText(t.a, t.b), text: pruefTipp(t, a, b) })),
          tipp: `Der Term muss für Figur 1 den Wert ${a + b} ergeben und für Figur 2 den Wert ${2 * a + b}.`,
          punkte: punkte(a, b),
        },
      },
      hinweise,
      erklaerung: erklaerung(form, v),
    })
  }
  const wahl = (id: string, schw: Schwierigkeit, frage: string, folge: Aufgabe['folge'] | undefined, optionen: { text: string; feedback: string }[], richtigIdx: number, hinweise: string[], v: number, form: HoelzchenForm) => {
    const gemischt = dreh(optionen, v % optionen.length)
    ergebnis.push({
      id,
      vorlage: 'term-entwickeln',
      schwierigkeit: schw,
      themaId,
      stufe,
      frage,
      bild: null,
      ...(folge ? { folge } : {}),
      antworten: gemischt,
      richtig: gemischt.findIndex((x) => x === optionen[richtigIdx]),
      mischen: false,
      hinweise,
      erklaerung: erklaerung(form, v),
    })
  }
  const hinweisZuwachs = 'Wie viele Hölzchen kommen bei jeder neuen Figur dazu?'

  /* leicht: Bild von drei Figuren, Auswahl */
  const bildFormen = ['quadrate', 'dreiecke', 'zickzack', 'treppe', 'rechtecke'] as const
  const zeigen = [[1, 2, 3], [2, 3, 4], [1, 2, 4]]
  bildFormen.forEach((form, fi) => {
    const a = hoelzchenZuwachs(form)
    const b = hoelzchenStart(form)
    zeigen.forEach((zeige, zi) => {
      const richtig = { text: termText(a, b), feedback: `Probiere Figur 1: ${termText(a, b)} ergibt ${a + b}.` }
      const falsch = falscheTerme(a, b).slice(0, 4).map((t) => ({ text: termText(t.a, t.b), feedback: pruefTipp(t, a, b) }))
      wahl(`term-entwickeln-leicht-${form}-${zi}`, 1, 'Welcher Term passt zu jeder Figur?', { form, n: 0, zeige, ohneGesucht: true }, [richtig, ...falsch], 0, [
        hinweisZuwachs,
        `Die Zahl vor dem n zählt diese Hölzchen. Wie viele Hölzchen hätte Figur 0?`,
        `Figur 1 hat ${a + b} Hölzchen. Davon gehören ${a} zum ersten Block.`,
      ], fi * 3 + zi, form)
    })
  })

  /* mittel 1: Bild, Term eintippen */
  bildFormen.forEach((form, fi) => {
    const a = hoelzchenZuwachs(form)
    const b = hoelzchenStart(form)
    zeigen.forEach((zeige, zi) => {
      eingabe(`term-entwickeln-mittel-bild-${form}-${zi}`, 2, 'Schreibe den Term für die Hölzchen von Figur n.', { form, n: 0, zeige, ohneGesucht: true }, a, b, [
        hinweisZuwachs,
        `Die Zahl vor dem n zählt diese Hölzchen. Wie viele Hölzchen hätte Figur 0?`,
        `Figur 1 hat ${a + b} Hölzchen. Davon gehören ${a} zum ersten Block.`,
      ], fi * 3 + zi, form)
    })
  })

  /* mittel 2 und 3: Zahlen ohne Bild (Tabelle eintippen, Zahlen wählen) */
  let z = 0
  for (const a of [2, 3, 4, 5]) for (const b of [1, 2, 3]) {
    z++
    const form = mitRest[z % 3]
    if (z % 2 === 0) {
      const start = 1 + (z % 3 === 0 ? 1 : 0)
      const teile = [0, 1, 2].map((i) => `Figur ${start + i}: ${wertAus(a, b, start + i)}`).join(', ')
      eingabe(`term-entwickeln-mittel-tabelle-${a}-${b}`, 2, `${teile} Hölzchen. Schreibe den Term.`, undefined, a, b, [
        'Um wie viel wird die Zahl von Figur zu Figur grösser?',
        'Die Zahl vor dem n ist dieser Zuwachs. Gehe von Figur 1 zurück bis Figur 0.',
        `Figur 0 hat ${wertAus(a, b, 1)} − ${a} Hölzchen.`,
      ], z, form)
    }
    const tab = (x: number, y: number) => [1, 2, 3, 4].map((n) => wertAus(x, y, n)).join(', ')
    const richtig = { text: tab(a, b), feedback: `Probiere Figur 1: ${termText(a, b)} ergibt ${a + b}.` }
    const falsch: { text: string; feedback: string }[] = []
    for (const t of falscheTerme(a, b)) {
      const text = tab(t.a, t.b)
      if (text !== richtig.text && !falsch.some((f) => f.text === text) && falsch.length < 3) {
        falsch.push({ text, feedback: `Setze n = 1 ein: ${termText(a, b)} ergibt ${a + b}, nicht ${wertAus(t.a, t.b, 1)}.` })
      }
    }
    wahl(`term-entwickeln-mittel-zahlen-${a}-${b}`, 2, `Welche Zahlen gehören zu ${termText(a, b)} bei Figur 1, 2, 3, 4?`, undefined, [richtig, ...falsch], 0, [
      'Welche Zahl setzt du für n ein?',
      'Setze nacheinander 1, 2, 3 und 4 für n ein. Rechne zuerst das Mal.',
      `Für Figur 1 rechnest du ${a} ⋅ 1 + ${b}.`,
    ], z, form)
  }

  /* schwer 1: Figur 1 und Zuwachs im Text */
  z = 0
  for (const a of [2, 3, 4, 5]) for (const b of [1, 2, 3, 4, -1, -2]) {
    if (a + b < 2) continue
    z++
    const form = mitRest[z % 3]
    eingabe(`term-entwickeln-schwer-text-${a}-${b < 0 ? 'm' + -b : b}`, 3, `Figur 1 hat ${a + b} Hölzchen, bei jeder neuen Figur kommen ${a} dazu. Schreibe den Term.`, undefined, a, b, [
      hinweisZuwachs,
      'Die Zahl vor dem n ist der Zuwachs. Gehe von Figur 1 um einen Sprung zurück zu Figur 0.',
      `Figur 0 hat ${a + b} − ${a} Hölzchen.`,
    ], z, form)
  }

  /* schwer 2: zwei Figuren im Text */
  z = 0
  for (const a of [2, 3, 4, 5]) for (const b of [1, 2, 3]) {
    z++
    const m = 3 + (z % 2)
    const form = mitRest[z % 3]
    eingabe(`term-entwickeln-schwer-zwei-${a}-${b}`, 3, `Figur ${m} hat ${wertAus(a, b, m)}, Figur ${m + 1} hat ${wertAus(a, b, m + 1)} Hölzchen. Schreibe den Term.`, undefined, a, b, [
      'Wie viele Hölzchen kommen von der einen zur nächsten Figur dazu?',
      `Die Zahl vor dem n ist der Zuwachs. Gehe von Figur ${m} zurück bis Figur 0.`,
      `Von Figur ${m} bis Figur 0 sind es ${m} Sprünge zurück: ${wertAus(a, b, m)} − ${m} ⋅ ${a}.`,
    ], z + 1, form)
  }

  /* schwer 3: Tim schreibt einen Term */
  z = 0
  for (const a of [2, 3, 4, 5]) for (const b of [1, 2, 3]) {
    z++
    const form = mitRest[z % 3]
    const tim = falscheTerme(a, b)[z % 3]
    const zahlen = [1, 2, 3].map((n) => wertAus(a, b, n)).join(', ')
    const richtig = { text: `Nein, richtig ist ${termText(a, b)}.`, feedback: `Probiere Figur 1: ${termText(a, b)} ergibt ${a + b}.` }
    const falsch: { text: string; feedback: string }[] = [{ text: 'Ja, das stimmt.', feedback: pruefTipp(tim, a, b) }]
    for (const t of falscheTerme(a, b)) {
      if (falsch.length >= 4) break
      if (t.a === tim.a && t.b === tim.b) continue
      falsch.push({ text: `Nein, richtig ist ${termText(t.a, t.b)}.`, feedback: pruefTipp(t, a, b) })
    }
    wahl(`term-entwickeln-schwer-tim-${a}-${b}`, 3, `Figur 1, 2, 3 haben ${zahlen} Hölzchen. Tim schreibt ${termText(tim.a, tim.b)}. Was stimmt?`, undefined, [richtig, ...falsch], 0, [
      'Was ergibt Tims Term für die erste Figur?',
      'Setze n = 1 ein und vergleiche mit der Hölzchenzahl von Figur 1.',
      `Tims Term ergibt für Figur 1 den Wert ${wertAus(tim.a, tim.b, 1)}.`,
    ], z, form)
  }
  return ergebnis
}

/** Mit dem Term rechnen (Lernziel tv-3-3): Mit dem Term «an+b» die Hölzchenzahl einer Figur ausrechnen (vorwärts)
 *  und zu einer Hölzchenzahl die Figur finden (rückwärts: zuerst b abziehen, dann durch a teilen).
 *  Leicht: Bild + Term im Text, vorwärts. Mittel: vorwärts ohne Bild, rückwärts (Eingabe), «Welche Rechnung findet n?» (Auswahl).
 *  Schwer: rückwärts mit grossen Zahlen, «Ab welcher Figur mehr als …?», «Wann sind zwei Folgen gleich gross?», «Tim rechnet …» (Auswahl). */
export function termRechnenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  const termText = (a: number, b: number) => `${a === 1 ? '' : a}n+${b}`
  const wert = (a: number, b: number, n: number) => a * n + b
  const mitRest: HoelzchenForm[] = ['quadrate', 'dreiecke', 'zickzack']
  const erklaerung = (v: number): Aufgabe['erklaerung'] => {
    const f = mitRest[v % 3]
    return {
      ...hoelzchenErklaerung(f),
      termRechnenMitmach: { form: f, figur: 5, frage: { form: mitRest[(v + 1) % 3], figur: 6 + (v % 3) } },
    }
  }
  const eingabe = (id: string, schw: Schwierigkeit, frage: string, etikett: string, folge: Aufgabe['folge'] | undefined, w: number, fehler: { wert: number; text: string }[], weg: string, hinweise: string[], v: number) => {
    ergebnis.push(schwerZahl({ id, vorlage: 'term-rechnen', schw, themaId, stufe, frage, etikett, ...(folge ? { folge } : {}), wert: w, fehler: fehler.filter((f) => f.wert > 0 && f.wert !== w), weg, hinweise, erklaerung: erklaerung(v) }))
  }
  const wahl = (id: string, schw: Schwierigkeit, frage: string, optionen: { text: string; feedback: string }[], hinweise: string[], v: number) => {
    const gemischt = dreh(optionen, v % optionen.length)
    ergebnis.push({
      id, vorlage: 'term-rechnen', schwierigkeit: schw, themaId, stufe, frage, bild: null,
      antworten: gemischt, richtig: gemischt.findIndex((x) => x === optionen[0]), mischen: false, hinweise, erklaerung: erklaerung(v),
    })
  }
  const hinweisN = 'Welche Zahl ersetzt das n?'

  /* leicht: Bild + Term im Text, vorwärts */
  for (const form of mitRest) {
    const a = hoelzchenZuwachs(form)
    const b = hoelzchenStart(form)
    for (let n = 6; n <= 13; n++) {
      eingabe(`term-rechnen-leicht-${form}-${n}`, 1, `Die Folge hat den Term ${termText(a, b)}. Wie viele Hölzchen hat Figur ${n}?`, `Figur ${n}:`, { form, n: 0, zeige: [1, 2, 3], ohneGesucht: true }, wert(a, b, n), [
        { wert: a * n, text: `Der Term hat noch das +${b}. Es gehört zu jeder Figur.` },
        { wert: a * n + n, text: `Das n wird durch ${n} ersetzt. Das +${b} bleibt ${b}.` },
        { wert: b * n + a, text: `Die Zahl vor dem n ist ${a}, nicht ${b}.` },
      ], `${a} ⋅ ${n} + ${b} = ${wert(a, b, n)}.`, [hinweisN, `${a}n heisst ${a} ⋅ n. Setze ${n} für n ein.`, `Rechne zuerst ${a} ⋅ ${n}.`], n)
    }
  }

  /* mittel 1: vorwärts ohne Bild, grössere Figuren */
  let z = 0
  for (const a of [2, 3, 4, 5]) for (const b of [1, 2, 3]) for (const n of [11, 13, 15, 17, 19]) {
    if (wert(a, b, n) > 99 || (z++ % 2 === 1)) continue
    eingabe(`term-rechnen-mittel-vor-${a}-${b}-${n}`, 2, `Die Folge hat den Term ${termText(a, b)}. Wie viele Hölzchen hat Figur ${n}?`, `Figur ${n}:`, undefined, wert(a, b, n), [
      { wert: a * n, text: `Der Term hat noch das +${b}. Es gehört zu jeder Figur.` },
      { wert: a * n + n, text: `Das n wird durch ${n} ersetzt. Das +${b} bleibt ${b}.` },
      { wert: a * (n + b), text: `Das +${b} kommt erst nach dem Mal. Es wird nicht mit ${n} malgenommen.` },
    ], `${a} ⋅ ${n} + ${b} = ${wert(a, b, n)}.`, [hinweisN, `${a}n heisst ${a} ⋅ n. Setze ${n} für n ein. Rechne zuerst das Mal.`, `Rechne zuerst ${a} ⋅ ${n}.`], z)
  }

  /* mittel 2: rückwärts, Eingabe */
  z = 0
  for (const a of [2, 3, 4, 5]) for (const b of [1, 2, 3]) for (const n of [7, 9, 12, 14]) {
    const g = wert(a, b, n)
    if (g > 99) continue
    z++
    eingabe(`term-rechnen-mittel-rueck-${a}-${b}-${n}`, 2, `Eine Figur hat ${g} Hölzchen. Der Term ist ${termText(a, b)}. Welche Figur ist das?`, 'Figur:', undefined, n, [
      { wert: n + 1, text: `Figur ${n + 1} hätte ${wert(a, b, n + 1)} Hölzchen, nicht ${g}.` },
      { wert: n - 1, text: `Figur ${n - 1} hätte ${wert(a, b, n - 1)} Hölzchen, nicht ${g}.` },
      { wert: g - b, text: `${g - b} Hölzchen liegen in Blöcken zu ${a}. Gesucht ist die Zahl der Blöcke.` },
      { wert: g - a, text: `Abgezogen wird das +${b}, nicht die Zahl vor dem n.` },
    ], `${g} − ${b} = ${g - b}. ${g - b} : ${a} = ${n}.`, [
      `Welche Hölzchen gehören nicht zu den Blöcken?`,
      `Ziehe zuerst die ${b} einzelnen Hölzchen ab. Verteile den Rest auf Blöcke zu ${a}.`,
      `Rechne zuerst ${g} − ${b}.`,
    ], z)
  }

  /* mittel 3: Welche Rechnung findet n? */
  z = 0
  for (const a of [2, 3, 4, 5]) for (const b of [1, 2, 3]) {
    const n = 6 + ((a * 3 + b) % 6)
    const g = wert(a, b, n)
    z++
    wahl(`term-rechnen-mittel-wahl-${a}-${b}`, 2, `Der Term ist ${termText(a, b)}, die Figur hat ${g} Hölzchen. Welche Rechnung findet n?`, [
      { text: `(${g} − ${b}) : ${a}`, feedback: `Zuerst das +${b} abziehen, dann durch ${a} teilen.` },
      { text: `${g} : ${a} − ${b}`, feedback: `Der Rest muss zuerst weg, bevor geteilt wird.` },
      { text: `${g} − ${b} − ${a}`, feedback: `Die ${a} Hölzchen eines Blocks werden nicht abgezogen. Es wird geteilt.` },
      { text: `(${g} + ${b}) : ${a}`, feedback: `Das +${b} wird abgezogen, nicht dazugezählt.` },
      { text: `${g} ⋅ ${a} + ${b}`, feedback: `Das wäre der Weg vorwärts. Gesucht ist die Figur.` },
    ], [
      'Welche Hölzchen gehören nicht zu den Blöcken?',
      'Der Rest wird zuerst abgezogen. Dann wird auf die Blöcke verteilt.',
      `Prüfe bei jeder Rechnung: Wird zuerst das +${b} abgezogen?`,
    ], z)
  }

  /* schwer 1: rückwärts, grosse Zahlen */
  z = 0
  for (const a of [3, 4, 5]) for (const b of [1, 2, 3]) for (const n of [17, 19, 21, 23]) {
    const g = wert(a, b, n)
    if (g > 99) continue
    z++
    eingabe(`term-rechnen-schwer-rueck-${a}-${b}-${n}`, 3, `Figur n hat ${g} Hölzchen. Der Term ist ${termText(a, b)}. Welche Figur ist das?`, 'Figur:', undefined, n, [
      { wert: n + 1, text: `Figur ${n + 1} hätte ${wert(a, b, n + 1)} Hölzchen, nicht ${g}.` },
      { wert: n - 1, text: `Figur ${n - 1} hätte ${wert(a, b, n - 1)} Hölzchen, nicht ${g}.` },
      { wert: g - b, text: `${g - b} Hölzchen liegen in Blöcken zu ${a}. Gesucht ist die Zahl der Blöcke.` },
    ], `${g} − ${b} = ${g - b}. ${g - b} : ${a} = ${n}.`, [
      'Welche Hölzchen gehören nicht zu den Blöcken?',
      `Ziehe zuerst die ${b} einzelnen Hölzchen ab. Verteile den Rest auf Blöcke zu ${a}.`,
      `Rechne zuerst ${g} − ${b}.`,
    ], z)
  }

  /* schwer 2: Ab welcher Figur mehr als …? */
  z = 0
  for (const a of [2, 3, 4, 5]) for (const b of [1, 2, 3]) for (const grenze of [30, 50, 70]) {
    const n = Math.floor((grenze - b) / a) + 1
    if (wert(a, b, n) > 99) continue
    z++
    eingabe(`term-rechnen-schwer-grenze-${a}-${b}-${grenze}`, 3, `Ab welcher Figur hat die Folge ${termText(a, b)} mehr als ${grenze} Hölzchen?`, 'Figur:', undefined, n, [
      { wert: n - 1, text: `Figur ${n - 1} hat ${wert(a, b, n - 1)} Hölzchen. Das sind nicht mehr als ${grenze}.` },
    ], `Figur ${n - 1} hat ${wert(a, b, n - 1)} Hölzchen, Figur ${n} hat ${wert(a, b, n)}. Das ist die erste Figur mit mehr als ${grenze}.`, [
      'Welche Figur hätte genau so viele Hölzchen wie die Grenze?',
      `Rechne rückwärts: ${grenze} − ${b}, dann durch ${a}. Die gesuchte Figur kommt danach.`,
      `Rechne zuerst ${grenze} − ${b}.`,
    ], z)
  }

  /* schwer 3: Wann sind zwei Folgen gleich gross? */
  z = 0
  for (const a1 of [1, 2, 3]) for (const d of [1, 2]) for (const b2 of [1, 3]) for (const n of [4, 6, 8]) {
    const a2 = a1 + d
    const b1 = b2 + d * n
    if (wert(a2, b2, n) > 99) continue
    z++
    const A = (m: number) => wert(a1, b1, m)
    const B = (m: number) => wert(a2, b2, m)
    eingabe(`term-rechnen-schwer-gleich-${a1}-${d}-${b2}-${n}`, 3, `Folge A hat ${termText(a1, b1)}, Folge B hat ${termText(a2, b2)}. Bei welcher Figur sind sie gleich gross?`, 'Figur:', undefined, n, [
      { wert: n - 1, text: `Bei Figur ${n - 1} hat A ${A(n - 1)} und B ${B(n - 1)}. Sie sind noch nicht gleich.` },
      { wert: n + 1, text: `Bei Figur ${n + 1} hat A ${A(n + 1)} und B ${B(n + 1)}. Sie sind nicht mehr gleich.` },
      { wert: b1 - b2, text: `${b1 - b2} ist der Unterschied bei Figur 0. Gesucht ist die Nummer der Figur.` },
    ], `Bei Figur ${n} hat A ${A(n)} und B ${B(n)}.`, [
      'Wie gross ist der Unterschied von A und B bei einer ersten Figur?',
      'Probiere Figuren aus. Wer ist vorn, wer holt auf? Bei welcher Figur ist der Unterschied weg?',
      `Rechne für Figur ${Math.max(1, n - 2)} beide Terme aus.`,
    ], z)
  }

  /* schwer 4: Tim rechnet */
  z = 0
  for (const a of [2, 3, 4, 5]) for (const b of [1, 2, 3]) {
    const n = 8 + ((a + b * 2) % 7)
    const g = wert(a, b, n)
    const tim = Math.round(g / a) === n ? n + 1 : Math.round(g / a)
    z++
    wahl(`term-rechnen-schwer-tim-${a}-${b}`, 3, `Der Term ist ${termText(a, b)}, die Figur hat ${g} Hölzchen. Tim sagt: Figur ${tim}. Was stimmt?`, [
      { text: `Nein, zuerst ${b} abziehen: Figur ${n}.`, feedback: `Probe: ${a} ⋅ ${n} + ${b} = ${g}.` },
      { text: 'Ja, das stimmt.', feedback: `Figur ${tim} hätte ${wert(a, b, tim)} Hölzchen, nicht ${g}.` },
      ...[n - 1, n + 2, n + 1, n - 2].filter((m) => m !== tim && m !== n && m > 0).slice(0, 2).map((m) => ({ text: `Nein, es ist Figur ${m}.`, feedback: `Figur ${m} hätte ${wert(a, b, m)} Hölzchen, nicht ${g}.` })),
      { text: `Nein, es ist Figur ${g - b}.`, feedback: `${g - b} Hölzchen liegen in Blöcken zu ${a}. Gesucht ist die Zahl der Blöcke.` },
    ], [
      'Was hat Tim mit den Hölzchen gemacht, bevor er geteilt hat?',
      'Prüfe Tims Figur: Setze seine Zahl für n in den Term ein.',
      `Rechne ${a} ⋅ ${tim} + ${b}.`,
    ], z)
  }
  /* schwer 5: Gibt es diese Figur? (ganze Zahl oder nicht) */
  z = 0
  for (const a of [2, 3, 4, 5]) for (const b of [1, 2, 3]) {
    for (const gibt of [true, false]) {
      const n = 9 + ((a * 2 + b * 3 + (gibt ? 0 : 4)) % 8)
      const rest = gibt ? 0 : 1 + ((a + b) % (a - 1 || 1))
      const g = wert(a, b, n) + (gibt ? 0 : rest)
      const unten = Math.floor((g - b) / a)
      z++
      const frage = `Hat eine Figur der Folge ${termText(a, b)} genau ${g} Hölzchen?`
      const probe = (m: number) => `Figur ${m} hätte ${wert(a, b, m)} Hölzchen, nicht ${g}.`
      const ja = (m: number) => ({ text: `Ja, Figur ${m}.`, feedback: probe(m) })
      const hin = [
        'Wie viele Hölzchen liegen in Blöcken, wenn du die einzelnen weglegst?',
        `Ziehe ${b} ab und teile durch ${a}. Die Figurnummer muss eine ganze Zahl sein.`,
        `Rechne ${g} − ${b}.`,
      ]
      if (gibt) {
        wahl(`term-rechnen-schwer-gibt-ja-${a}-${b}`, 3, frage, [
          { text: `Ja, Figur ${n}.`, feedback: `Probe: ${a} ⋅ ${n} + ${b} = ${g}.` },
          ja(n + 1),
          ja(n - 1),
          { text: 'Nein, es gibt keine solche Figur.', feedback: `Zieh ${b} ab und teile durch ${a}. Prüfe, ob es aufgeht.` },
          { text: `Ja, Figur ${g - b}.`, feedback: `${g - b} Hölzchen liegen in Blöcken zu ${a}. Gesucht ist die Zahl der Blöcke.` },
        ], hin, z)
      } else {
        wahl(`term-rechnen-schwer-gibt-nein-${a}-${b}`, 3, frage, [
          { text: 'Nein, es gibt keine solche Figur.', feedback: `(${g} − ${b}) : ${a} geht nicht auf. Die Figurnummer muss eine ganze Zahl sein.` },
          ja(unten),
          ja(unten + 1),
          ja(unten - 1),
          { text: `Ja, Figur ${g - b}.`, feedback: `${g - b} Hölzchen liegen in Blöcken zu ${a}. Gesucht ist die Zahl der Blöcke.` },
        ], hin, z)
      }
    }
  }
  return ergebnis
}

/**
 * Vorlage «Welcher Graph passt?» (Level 3, Lernziel 3.4, Auswahl mit Bildern).
 * Leicht: Die Hölzchenfolge ist als Bild gezeigt. Mittel: Die Folge ist als Term gegeben.
 * Der Graph zeigt nur Punkte auf einem Gitter, keine Linie.
 */
export function graphWaehlenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const mitRest: HoelzchenForm[] = ['quadrate', 'dreiecke', 'zickzack']
  const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  const erklaerung = (v: number): Aufgabe['erklaerung'] => {
    const f = mitRest[v % 3]
    const a = 2 + (v % 3)
    const b = 1 + ((v + 1) % 3)
    return { ...hoelzchenErklaerung(f), graphMitmach: { form: f, frage: { a, b, v } } }
  }
  const bauen = (id: string, schw: Schwierigkeit, a: number, b: number, v: number, alsTerm: boolean, folge: Aufgabe['folge'] | undefined) => {
    const optionen = graphOptionen(a, b, v, alsTerm)
    const hoehe = graphHoehe(optionen.map((o) => o.folge))
    const gemischt = dreh(optionen, v % optionen.length)
    ergebnis.push({
      id, vorlage: 'graph-waehlen', schwierigkeit: schw, themaId, stufe,
      frage: alsTerm ? `Welcher Graph gehört zur Folge ${a}n+${b}?` : 'Welcher Graph gehört zu dieser Folge?',
      bild: null,
      ...(folge ? { folge } : {}),
      antworten: gemischt.map((o) => ({
        text: '',
        svg: graphSvg(o.folge, hoehe),
        alt: `Punkte auf einem Gitter. Figur 1 liegt bei ${o.folge.a + o.folge.b}, bei jeder Figur steigt es um ${o.folge.a}.`,
        feedback: o === optionen[0] ? `Figur 1 hat ${a + b} Hölzchen, und es kommen immer ${a} dazu.` : o.fehler,
      })),
      richtig: gemischt.findIndex((o) => o === optionen[0]),
      mischen: false,
      hinweise: alsTerm
        ? ['Welche Zahl ergibt der Term bei der ersten Figur?', 'Setze für n die Zahl 1 ein, dann die Zahl 2. Suche die passenden Punkte.', `Rechne ${a} ⋅ 1 + ${b}.`]
        : ['Wie viele Hölzchen hat die erste Figur? Wo liegt ihr Punkt?', 'Gehe von Punkt zu Punkt. Um wie viel steigt es jedes Mal? Zähle die neuen Hölzchen.', 'Zähle die Hölzchen der ersten Figur.'],
      erklaerung: erklaerung(v),
    })
  }
  let v = 0
  for (const form of mitRest) {
    const a = hoelzchenZuwachs(form)
    const b = hoelzchenStart(form)
    for (const zeige of [[1, 2, 3], [2, 3, 4]]) for (const k of [0, 1]) {
      v++
      bauen(`graph-waehlen-leicht-${form}-${zeige[0]}-${k}`, 1, a, b, v + k, false, { form, n: 0, zeige, ohneGesucht: true })
    }
  }
  for (const a of [2, 3, 4]) for (const b of [1, 2, 3, 4]) for (const k of [0, 1]) {
    v++
    bauen(`graph-waehlen-mittel-${a}-${b}-${k}`, 2, a, b, v + k, true, undefined)
  }
  return ergebnis
}

/**
 * Vorlage «Welche Angabe passt nicht?» (Level 3, Lernziel 3.4, Auswahl mit Bildern).
 * Bild, Tabelle, Term und Graph zeigen eine Folge. Eine der vier Angaben gehört zu einer anderen Folge.
 */
export function angabePasstNichtAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  const paare: [HoelzchenForm, HoelzchenForm][] = [
    ['quadrate', 'rechtecke'], ['dreiecke', 'zickzack'], ['dreiecke', 'quadrate'], ['zickzack', 'treppe'], ['quadrate', 'dreiecke'], ['treppe', 'dreiecke'],
  ]
  const arten = ['Bild', 'Tabelle', 'Term', 'Graph'] as const
  const wirkung = (f: HoelzchenForm) => ({ a: hoelzchenZuwachs(f), b: hoelzchenStart(f) })
  const erkl = (v: number): Aufgabe['erklaerung'] => {
    const f: HoelzchenForm[] = ['quadrate', 'dreiecke', 'zickzack']
    return { ...hoelzchenErklaerung(f[v % 3]), graphMitmach: { form: f[v % 3], frage: { a: 2 + (v % 3), b: 1 + ((v + 1) % 3), v } } }
  }
  let v = 0
  for (const [wahr, falsch] of paare) for (let art = 0; art < 4; art++) for (const k of [0, 1]) {
    v++
    const rechts = wirkung(wahr)
    const links = wirkung(falsch)
    const hoehe = graphHoehe([rechts, links])
    const karte = (i: number, f: HoelzchenForm) => {
      const w = wirkung(f)
      switch (arten[i]) {
        case 'Bild': {
          const m = hoelzchenMasse(f, 3)
          return bildKarteSvg([1, 2, 3].map((n) => hoelzchenPlaetze(f, n)), m)
        }
        case 'Tabelle': return tabelleKarteSvg(w)
        case 'Term': return termKarteSvg(w)
        default: return graphSvg(w, hoehe)
      }
    }
    const faktenWahr = `Figur 1 hat ${rechts.a + rechts.b} Hölzchen, dann kommen immer ${rechts.a} dazu.`
    const optionen = arten.map((name, i) => ({
      svg: karte(i, i === art ? falsch : wahr),
      alt: `${name} einer Hölzchenfolge`,
      feedback: i === art
        ? `${name}: Figur 1 hat ${links.a + links.b} Hölzchen, dann kommen immer ${links.a} dazu. Bei den anderen ist es anders.`
        : `${name}: ${faktenWahr}`,
      text: '',
    }))
    const gemischt = dreh(optionen, (v + k) % 4)
    ergebnis.push({
      id: `angabe-passt-nicht-${wahr}-${falsch}-${arten[art]}-${k}`, vorlage: 'angabe-passt-nicht', schwierigkeit: art === 1 || art === 2 ? 2 : 3, themaId, stufe,
      frage: 'Drei Angaben zeigen dieselbe Folge. Welche passt nicht dazu?',
      bild: null,
      antworten: gemischt,
      richtig: gemischt.findIndex((x) => x === optionen[art]),
      mischen: false,
      hinweise: [
        'Wie viele Hölzchen hat die erste Figur? Lies es in jeder Angabe ab.',
        'Vergleiche auch, wie viele Hölzchen von Figur zu Figur dazukommen. Drei Angaben sagen dasselbe.',
        'Schreibe zu jeder Angabe die Hölzchenzahl der ersten Figur auf.',
      ],
      erklaerung: erkl(v),
    })
  }
  return ergebnis
}

/**
 * Vorlage «Graph weiterdenken» (Level 3, Lernziel 3.4, Eingabe).
 * Der Graph zeigt die Punkte der Figuren 1 bis 3. Gesucht ist die Hölzchenzahl einer weiter entfernten Figur.
 */
export function graphWeiterAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const erkl = (v: number): Aufgabe['erklaerung'] => {
    const f: HoelzchenForm[] = ['quadrate', 'dreiecke', 'zickzack']
    return { ...hoelzchenErklaerung(f[v % 3]), graphMitmach: { form: f[v % 3], frage: { a: 2 + (v % 3), b: 1 + ((v + 1) % 3), v } } }
  }
  let v = 0
  for (const [schw, ns] of [[1, [5, 6]], [2, [6, 7]], [3, [9, 10, 12]]] as [Schwierigkeit, number[]][]) {
    const punkte = schw === 1 ? 4 : 3
    for (const a of [2, 3, 4]) for (const b of [1, 2, 3]) for (const n of ns) {
      v++
      const f = { a, b }
      const y3 = a * punkte + b
      const wert = a * n + b
      const schritte = n - punkte
      /* Die senkrechte Achse reicht nur knapp über die gezeigten Punkte, damit man die Hölzchenzahl genau ablesen kann */
      const hoehe = Math.ceil((y3 + 1) / 5) * 5
      const aufgabe = schwerZahl({
        id: `graph-weiter-${schw}-${a}-${b}-${n}`, vorlage: 'graph-weiter', schw, themaId, stufe,
        frage: `Der Graph zeigt ${punkte} Punkte. Wie viele Hölzchen hat Figur ${n}?`,
        etikett: `Figur ${n}:`,
        wert,
        fehler: [
          { wert: a * n, text: 'Der Graph beginnt nicht bei null. Lies ab, wie viele Hölzchen Figur 1 hat.' },
          { wert: y3 + schritte, text: 'Die Punkte steigen nicht um 1. Lies ab, um wie viel sie von Punkt zu Punkt steigen.' },
          { wert: wert + a, text: `Zähle die Sprünge von Figur ${punkte} bis Figur ${n} noch einmal.` },
          { wert: wert - a, text: `Zähle die Sprünge von Figur ${punkte} bis Figur ${n} noch einmal.` },
        ],
        weg: `${y3} + ${schritte} ⋅ ${a} = ${wert}.`,
        hinweise: [
          'Wie viele Hölzchen kommen von Punkt zu Punkt dazu?',
          `Von Figur ${punkte} bis Figur ${n} sind es ${schritte} Sprünge. Bei jedem kommen gleich viele Hölzchen dazu.`,
          `Rechne ${schritte} ⋅ ${a}.`,
        ],
        erklaerung: erkl(v),
      })
      aufgabe.bild = { svg: graphSvg(f, hoehe, punkte, true), alt: `Punkte auf einem Gitter. Figur 1 liegt bei ${a + b}, Figur ${punkte} bei ${y3}. Es steigt bei jeder Figur gleich viel.` }
      ergebnis.push(aufgabe)
    }
  }
  return ergebnis
}

/**
 * Vorlage «Welcher Term passt zur Situation?» (Level 3, Lernziel 3.5, Auswahl).
 * Eine Alltagssituation (Grundpreis plus Preis pro Stück, oder Start minus Verbrauch) wird als Term geschrieben.
 */
export function situationTermAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  interface Situation {
    id: string
    frage: (a: number, b: number) => string
    /** Satz über die Zahl, die nur einmal vorkommt (b) bzw. den Start */
    einmal: (b: number) => string
    /** Satz über die Zahl, die sich bei jedem Mal wiederholt (a) */
    jedes: (a: number) => string
    /** Was sich weniger statt mehr wird */
    minus?: boolean
  }
  const plus: Situation[] = [
    { id: 'eintritt', frage: (a, b) => `Eintritt ${b} Franken, jedes Getränk ${a} Franken. Welcher Term passt für n Getränke?`, einmal: (b) => `Die ${b} Franken Eintritt gibt es nur einmal.`, jedes: (a) => `Die ${a} Franken zahlt man bei jedem Getränk.` },
    { id: 'pizza', frage: (a, b) => `Pizza-Kurs: ${b} Franken Grundgebühr, jede Pizza ${a} Franken. Welcher Term passt für n Pizzen?`, einmal: (b) => `Die ${b} Franken Grundgebühr gibt es nur einmal.`, jedes: (a) => `Die ${a} Franken zahlt man bei jeder Pizza.` },
    { id: 'sparschwein', frage: (a, b) => `Im Sparschwein sind ${b} Franken. Jede Woche kommen ${a} dazu. Welcher Term passt für n Wochen?`, einmal: (b) => `Die ${b} Franken sind schon am Anfang drin.`, jedes: (a) => `Die ${a} Franken kommen in jeder Woche dazu.` },
    { id: 'velo', frage: (a, b) => `Velo mieten: ${b} Franken Grundpreis, jede Stunde ${a} Franken. Welcher Term passt für n Stunden?`, einmal: (b) => `Die ${b} Franken Grundpreis gibt es nur einmal.`, jedes: (a) => `Die ${a} Franken zahlt man in jeder Stunde.` },
    { id: 'klassenkasse', frage: (a, b) => `In der Klassenkasse sind ${b} Franken. Jedes Kind zahlt ${a} ein. Welcher Term passt für n Kindern?`, einmal: (b) => `Die ${b} Franken sind schon am Anfang drin.`, jedes: (a) => `Die ${a} Franken zahlt jedes Kind.` },
  ]
  const minus: Situation[] = [
    { id: 'tank', minus: true, frage: (a, b) => `Ein Tank hat ${b} Liter. Jeden Tag fliessen ${a} Liter aus. Welcher Term passt für n Tagen?`, einmal: (b) => `Die ${b} Liter sind der Start.`, jedes: (a) => `Die ${a} Liter fliessen an jedem Tag weg.` },
    { id: 'karte', minus: true, frage: (a, b) => `Auf der Karte sind ${b} Franken. Jedes Glace kostet ${a} Franken. Welcher Term passt für n Glaces?`, einmal: (b) => `Die ${b} Franken sind der Start.`, jedes: (a) => `Die ${a} Franken zahlt man bei jedem Glace.` },
  ]
  const bau = (s: Situation, schw: Schwierigkeit, a: number, b: number, v: number) => {
    const richtig = s.minus ? `${b}−${a}n` : `${a}n+${b}`
    const optionen = s.minus
      ? [
          { text: richtig, feedback: `Vom Start ${b} wird bei jedem Mal ${a} weggenommen.` },
          { text: `${a}n−${b}`, feedback: `${s.einmal(b)} Der Start steht ohne n.` },
          { text: `${b}+${a}n`, feedback: 'Hier wird etwas weggenommen. Es kommt nichts dazu.' },
          { text: `${b}n−${a}`, feedback: `${s.jedes(a)} Das passiert n-mal.` },
          { text: `${b - a}n`, feedback: `${s.einmal(b)} Das wird nicht bei jedem Mal abgezogen.` },
        ]
      : [
          { text: richtig, feedback: `${s.jedes(a)} ${s.einmal(b)}` },
          { text: `${b}n+${a}`, feedback: `${s.einmal(b)} Das passiert nicht n-mal.` },
          { text: `${a + b}n`, feedback: `${s.einmal(b)} Das wird nicht bei jedem Mal gezählt.` },
          { text: `${a}n−${b}`, feedback: 'Hier kommt etwas dazu. Es wird nichts abgezogen.' },
          { text: `n+${a + b}`, feedback: `${s.jedes(a)} Das passiert n-mal.` },
        ]
    const gemischt = dreh(optionen, v % optionen.length)
    ergebnis.push({
      id: `situation-term-${s.id}-${a}-${b}`,
      vorlage: 'situation-term',
      schwierigkeit: schw,
      themaId,
      stufe,
      frage: s.frage(a, b),
      bild: null,
      antworten: gemischt,
      richtig: gemischt.findIndex((x) => x === optionen[0]),
      mischen: false,
      hinweise: [
        'Was passiert nur einmal, und was bei jedem Mal?',
        s.minus
          ? 'Der Start steht vorne. Was bei jedem Mal weggeht, wird mit n malgenommen und abgezogen.'
          : 'Was bei jedem Mal dazukommt, wird mit n malgenommen. Was nur einmal ist, steht allein.',
        s.minus ? `Nach 1 Mal: ${b} − ${a}. Nach 2 Mal: ${b} − ${a} − ${a}.` : `Nach 1 Mal: ${a} + ${b}. Nach 2 Mal: ${a} + ${a} + ${b}.`,
      ],
      erklaerung: { ...textErklaerung(
        'Situationen als Term',
        [
          { titel: 'Einmal und jedes Mal', text: 'Was nur einmal vorkommt, steht allein. Was sich jedes Mal wiederholt, steht bei n.' },
          { titel: 'Term bilden', text: 'Eintritt 5 Franken, jedes Getränk 2 Franken: Der Preis ist 2n+5.' },
        ],
        'Zuerst den Start oder Grundpreis nehmen. Was jedes Mal dazukommt oder weggeht, kommt mit n dazu.',
      ), situationMitmach: { v } },
    })
  }
  let v = 0
  const leicht: [number, number][] = [[2, 5], [3, 4], [2, 8]]
  const mittel: [number, number][] = [[4, 7], [5, 6], [3, 9]]
  const schwer: [number, number][] = [[3, 20], [2, 18], [4, 24], [5, 30], [3, 15], [2, 14]]
  for (const s of plus) for (const [a, b] of leicht) bau(s, 1, a, b, v++)
  for (const s of plus) for (const [a, b] of mittel) bau(s, 2, a, b, v++)
  for (const s of minus) for (const [a, b] of schwer) bau(s, 3, a, b, v++)
  return ergebnis
}

/**
 * Vorlage «Rechne mit der Situation» (Level 3, Lernziel 3.5, Eingabe).
 * Vorwärts: Was kostet es bei n Stück? Rückwärts: Wie viele Stück waren es? Auch mit Abnahme (Tank, Guthaben).
 */
export function situationRechnenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  interface Sit {
    id: string
    intro: (a: number, b: number) => string
    vor: (n: number) => string
    rueck: (g: number) => string
    vorEtikett: string
    rueckEtikett: string
    einmal: (b: number) => string
    fehlt: (b: number) => string
  }
  const plus: Sit[] = [
    { id: 'eintritt', intro: (a, b) => `Eintritt ${b} Franken, jedes Getränk ${a} Franken.`, vor: (n) => `Was kostet es bei ${n} Getränken?`, rueck: (g) => `Es kostet ${g} Franken. Wie viele Getränke?`, vorEtikett: 'Franken:', rueckEtikett: 'Getränke:', einmal: (b) => `Die ${b} Franken Eintritt gibt es nur einmal.`, fehlt: (b) => `Der Eintritt von ${b} Franken fehlt noch.` },
    { id: 'pizza', intro: (a, b) => `Pizza-Kurs: ${b} Franken Grundgebühr, jede Pizza ${a} Franken.`, vor: (n) => `Was kostet es bei ${n} Pizzen?`, rueck: (g) => `Es kostet ${g} Franken. Wie viele Pizzen?`, vorEtikett: 'Franken:', rueckEtikett: 'Pizzen:', einmal: (b) => `Die ${b} Franken Grundgebühr gibt es nur einmal.`, fehlt: (b) => `Die Grundgebühr von ${b} Franken fehlt noch.` },
    { id: 'sparschwein', intro: (a, b) => `Im Sparschwein sind ${b} Franken. Jede Woche kommen ${a} dazu.`, vor: (n) => `Wie viele Franken nach ${n} Wochen?`, rueck: (g) => `Jetzt ${g} Franken. Wie viele Wochen sind vergangen?`, vorEtikett: 'Franken:', rueckEtikett: 'Wochen:', einmal: (b) => `Die ${b} Franken sind schon am Anfang drin.`, fehlt: (b) => `Die ${b} Franken vom Anfang fehlen noch.` },
    { id: 'velo', intro: (a, b) => `Velo mieten: ${b} Franken Grundpreis, jede Stunde ${a} Franken.`, vor: (n) => `Was kostet es bei ${n} Stunden?`, rueck: (g) => `Es kostet ${g} Franken. Wie viele Stunden?`, vorEtikett: 'Franken:', rueckEtikett: 'Stunden:', einmal: (b) => `Die ${b} Franken Grundpreis gibt es nur einmal.`, fehlt: (b) => `Der Grundpreis von ${b} Franken fehlt noch.` },
    { id: 'klassenkasse', intro: (a, b) => `In der Klassenkasse sind ${b} Franken. Jedes Kind zahlt ${a} ein.`, vor: (n) => `Wie viele Franken bei ${n} Kindern?`, rueck: (g) => `Jetzt ${g} Franken. Wie viele Kinder zahlten ein?`, vorEtikett: 'Franken:', rueckEtikett: 'Kinder:', einmal: (b) => `Die ${b} Franken sind schon am Anfang drin.`, fehlt: (b) => `Die ${b} Franken vom Anfang fehlen noch.` },
  ]
  const minus: Sit[] = [
    { id: 'tank', intro: (a, b) => `Tank mit ${b} Litern. Jeden Tag fliessen ${a} Liter aus.`, vor: (n) => `Wie viele Liter sind nach ${n} Tagen noch drin?`, rueck: (g) => `Noch ${g} Liter drin. Wie viele Tage sind vergangen?`, vorEtikett: 'Liter:', rueckEtikett: 'Tage:', einmal: (b) => `Die ${b} Liter sind der Start.`, fehlt: (b) => `Der Start von ${b} Litern fehlt noch.` },
    { id: 'karte', intro: (a, b) => `Karte mit ${b} Franken. Jedes Glace kostet ${a} Franken.`, vor: (n) => `Wie viele Franken sind nach ${n} Glaces noch drauf?`, rueck: (g) => `Noch ${g} Franken drauf. Wie viele Glaces wurden gekauft?`, vorEtikett: 'Franken:', rueckEtikett: 'Glaces:', einmal: (b) => `Die ${b} Franken sind der Start.`, fehlt: (b) => `Der Start von ${b} Franken fehlt noch.` },
  ]
  const hinweiseVor = (ab: boolean, a: number, n: number) => ab
    ? ['Was geht bei jedem Mal weg? Wie oft geschieht das?', 'Rechne zuerst alles, was weggegangen ist. Ziehe es dann vom Start ab.', `Rechne zuerst ${n} ⋅ ${a}.`]
    : ['Was gibt es nur einmal? Was kommt bei jedem Mal dazu?', 'Rechne alles zusammen, was bei jedem Mal dazukommt. Dazu kommt das Einmalige.', `Rechne zuerst ${n} ⋅ ${a}.`]
  const erklaerung = (v: number): Aufgabe['erklaerung'] => ({
    ...textErklaerung('Situationen als Term', [{ titel: 'Einmal und jedes Mal', text: 'Was nur einmal vorkommt, steht allein. Was sich jedes Mal wiederholt, wird mit der Anzahl malgenommen.' }], 'Zuerst das Einmalige. Dann alles, was jedes Mal dazukommt oder weggeht.'),
    situationMitmach: { v },
  })
  let v = 0
  const vorwaerts = (s: Sit, ab: boolean, schw: Schwierigkeit, a: number, b: number, n: number) => {
    const r = ab ? b - a * n : a * n + b
    v++
    const fehler = ab
      ? [
          { wert: b + a * n, text: 'Es wird weniger, nicht mehr.' },
          { wert: a * n, text: 'Das ist die Menge, die weggegangen ist. Gesucht ist, was übrig bleibt.' },
          { wert: b - a, text: `Es geht ${n}-mal etwas weg, nicht nur einmal.` },
        ]
      : [
          { wert: a * n, text: s.fehlt(b) },
          { wert: (a + b) * n, text: s.einmal(b) },
          { wert: a + b, text: `Das gilt nur für 1. Gesucht ist der Wert bei ${n}.` },
        ]
    ergebnis.push(schwerZahl({
      id: `situation-rechnen-vor-${s.id}-${a}-${b}-${n}`, vorlage: 'situation-rechnen', schw, themaId, stufe,
      frage: `${s.intro(a, b)} ${s.vor(n)}`, etikett: s.vorEtikett, wert: r,
      fehler: fehler.filter((f) => f.wert > 0 && f.wert !== r),
      weg: ab ? `${b} − ${n} ⋅ ${a} = ${r}.` : `${n} ⋅ ${a} + ${b} = ${r}.`,
      hinweise: hinweiseVor(ab, a, n), erklaerung: erklaerung(v),
    }))
  }
  const rueckwaerts = (s: Sit, ab: boolean, schw: Schwierigkeit, a: number, b: number, n: number) => {
    const g = ab ? b - a * n : a * n + b
    const rest = ab ? b - g : g - b
    v++
    const fehler = [
      { wert: rest, text: ab ? 'So viel ist insgesamt weggegangen. Gesucht ist, wie oft etwas weggegangen ist.' : 'So viel kommt insgesamt dazu. Gesucht ist, wie oft etwas dazugekommen ist.' },
      { wert: n + 1, text: `Bei ${n + 1} wäre es ${ab ? b - a * (n + 1) : a * (n + 1) + b}, nicht ${g}.` },
      { wert: n - 1, text: `Bei ${n - 1} wäre es ${ab ? b - a * (n - 1) : a * (n - 1) + b}, nicht ${g}.` },
    ]
    if (Number.isInteger(g / a)) fehler.push({ wert: g / a, text: ab ? 'Zuerst muss man wissen, wie viel weggegangen ist.' : s.einmal(b) })
    ergebnis.push(schwerZahl({
      id: `situation-rechnen-rueck-${s.id}-${a}-${b}-${n}`, vorlage: 'situation-rechnen', schw, themaId, stufe,
      frage: `${s.intro(a, b)} ${s.rueck(g)}`, etikett: s.rueckEtikett, wert: n,
      fehler: fehler.filter((f) => f.wert > 0 && f.wert !== n),
      weg: `${ab ? `${b} − ${g}` : `${g} − ${b}`} = ${rest}. ${rest} : ${a} = ${n}.`,
      hinweise: ab
        ? ['Wie viel ist schon weggegangen?', 'Ziehe das, was übrig ist, vom Start ab. Verteile den Rest auf gleiche Teile.', `Rechne zuerst ${b} − ${g}.`]
        : ['Was gehört nicht zu den einzelnen Teilen?', 'Ziehe zuerst das Einmalige ab. Verteile den Rest auf gleiche Teile.', `Rechne zuerst ${g} − ${b}.`],
      erklaerung: erklaerung(v),
    }))
  }
  for (const s of plus) for (const [a, b, n] of [[2, 5, 4], [3, 4, 5], [2, 8, 3]]) vorwaerts(s, false, 1, a, b, n)
  for (const s of plus) for (const [a, b, n] of [[4, 7, 9], [3, 5, 8]]) vorwaerts(s, false, 2, a, b, n)
  for (const s of plus) for (const [a, b, n] of [[2, 10, 7], [4, 5, 8]]) rueckwaerts(s, false, 2, a, b, n)
  for (const s of minus) for (const [a, b, n] of [[4, 30, 5], [3, 24, 6], [5, 40, 4]]) vorwaerts(s, true, 3, a, b, n)
  for (const s of minus) for (const [a, b, n] of [[4, 30, 6], [3, 24, 5], [5, 40, 6]]) rueckwaerts(s, true, 3, a, b, n)
  return ergebnis
}

/**
 * Vorlage «Was bedeutet die Zahl im Term?» (Level 3, Lernziel 3.5, Auswahl).
 * Das Kind bekommt Situation und Term und sagt, was eine Zahl oder das n bedeutet, oder wie sich der Term bei einer Änderung ändert.
 */
export function situationBedeutungAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  interface Sit {
    id: string
    minus?: boolean
    kopf: (t: string) => string
    einmal: string
    pro: string
    anz: string
    ges: string
    /** Satz, in dem sich der Preis pro Mal um 1 erhöht */
    mehr: string
  }
  const sits: Sit[] = [
    { id: 'eintritt', kopf: (t) => `Der Preis für n Getränke ist ${t} Franken.`, einmal: 'Der Eintritt, den man nur einmal zahlt', pro: 'Der Preis, der mit jedem Getränk dazukommt', anz: 'Die Anzahl der Getränke', ges: 'Der Preis für alle Getränke zusammen', mehr: 'Jedes Getränk kostet jetzt 1 Franken mehr.' },
    { id: 'pizza', kopf: (t) => `Der Preis für n Pizzen ist ${t} Franken.`, einmal: 'Die Grundgebühr, die man nur einmal zahlt', pro: 'Der Preis, der mit jeder Pizza dazukommt', anz: 'Die Anzahl der Pizzen', ges: 'Der Preis für alle Pizzen zusammen', mehr: 'Jede Pizza kostet jetzt 1 Franken mehr.' },
    { id: 'sparschwein', kopf: (t) => `Nach n Wochen sind ${t} Franken im Sparschwein.`, einmal: 'Das Geld, das am Anfang schon drin ist', pro: 'Das Geld, das jede Woche dazukommt', anz: 'Die Anzahl der Wochen', ges: 'Das ganze Geld im Sparschwein', mehr: 'Jede Woche kommt 1 Franken mehr dazu.' },
    { id: 'velo', kopf: (t) => `Der Preis für n Stunden ist ${t} Franken.`, einmal: 'Der Grundpreis, den man nur einmal zahlt', pro: 'Der Preis, der mit jeder Stunde dazukommt', anz: 'Die Anzahl der Stunden', ges: 'Der Preis für alle Stunden zusammen', mehr: 'Jede Stunde kostet jetzt 1 Franken mehr.' },
    { id: 'klassenkasse', kopf: (t) => `Bei n Kindern sind ${t} Franken in der Kasse.`, einmal: 'Das Geld, das am Anfang schon drin ist', pro: 'Das Geld, das jedes Kind einzahlt', anz: 'Die Anzahl der Kinder', ges: 'Das ganze Geld in der Kasse', mehr: 'Jedes Kind zahlt 1 Franken mehr ein.' },
    { id: 'tank', minus: true, kopf: (t) => `Nach n Tagen sind noch ${t} Liter im Tank.`, einmal: 'Die Liter am Anfang', pro: 'Die Liter, die jeden Tag ausfliessen', anz: 'Die Anzahl der Tage', ges: 'Die Liter, die noch im Tank sind', mehr: 'Jeden Tag fliesst 1 Liter mehr aus.' },
    { id: 'karte', minus: true, kopf: (t) => `Nach n Glaces sind noch ${t} Franken auf der Karte.`, einmal: 'Das Geld am Anfang', pro: 'Der Betrag, der mit jedem Glace weggeht', anz: 'Die Anzahl der Glaces', ges: 'Das Geld, das noch auf der Karte ist', mehr: 'Jedes Glace kostet jetzt 1 Franken mehr.' },
  ]
  const termText = (s: Sit, a: number, b: number) => (s.minus ? `${b}−${a === 1 ? '' : a}n` : `${a === 1 ? '' : a}n+${b}`)
  const erklaerung = (v: number): Aufgabe['erklaerung'] => ({
    ...textErklaerung('Situationen als Term', [{ titel: 'Einmal und jedes Mal', text: 'Was nur einmal vorkommt, steht allein. Was sich jedes Mal wiederholt, steht bei n.' }], 'Was allein steht, gibt es nur einmal. Was bei n steht, kommt bei jedem Mal.'),
    situationMitmach: { v },
  })
  let v = 0
  const bau = (id: string, schw: Schwierigkeit, frage: string, optionen: { text: string; feedback: string }[], hinweise: string[]) => {
    const k = v++
    const gemischt = dreh(optionen, k % optionen.length)
    ergebnis.push({
      id, vorlage: 'situation-bedeutung', schwierigkeit: schw, themaId, stufe, frage, bild: null,
      antworten: gemischt, richtig: gemischt.findIndex((x) => x === optionen[0]), mischen: false,
      hinweise, erklaerung: erklaerung(k),
    })
  }

  /* leicht: Was bedeutet die Zahl, die allein steht? */
  for (const s of sits.slice(0, 5)) for (const [a, b] of [[2, 5], [3, 8]]) {
    bau(`situation-bedeutung-allein-${s.id}-${a}-${b}`, 1, `${s.kopf(termText(s, a, b))} Was bedeutet die ${b}?`, [
      { text: s.einmal, feedback: `Die ${b} steht allein. Das gibt es nur einmal.` },
      { text: s.pro, feedback: `Das gilt bei jedem Mal. Die ${b} steht allein.` },
      { text: s.anz, feedback: `Wie viele es sind, zeigt das n. Die ${b} steht allein.` },
      { text: s.ges, feedback: 'Das Ganze ist der ganze Term, nicht eine einzelne Zahl.' },
    ], ['Steht die Zahl allein oder bei n?', 'Was allein steht, gibt es nur einmal. Was bei n steht, kommt bei jedem Mal.', `Setze für n die Zahl 1 ein: ${a} ⋅ 1 + ${b}. Welcher Teil ändert sich mit n?`])
  }
  /* mittel: Was bedeutet die Zahl vor dem n? */
  for (const s of sits.slice(0, 5)) for (const [a, b] of [[3, 7], [4, 6]]) {
    bau(`situation-bedeutung-vorn-${s.id}-${a}-${b}`, 2, `${s.kopf(termText(s, a, b))} Was bedeutet die ${a}?`, [
      { text: s.pro, feedback: `Die ${a} steht bei n. Das gilt bei jedem Mal.` },
      { text: s.einmal, feedback: `Das steht allein, ohne n. Die ${a} steht vor dem n.` },
      { text: s.anz, feedback: 'Wie viele es sind, zeigt das n selbst.' },
      { text: s.ges, feedback: 'Das Ganze ist der ganze Term, nicht eine einzelne Zahl.' },
    ], ['Steht die Zahl allein oder bei n?', 'Was bei n steht, kommt bei jedem Mal. Das n zählt, wie oft.', `Setze für n die Zahl 1 ein, dann die Zahl 2. Was ändert sich um ${a}?`])
  }
  /* schwer A: Was bedeutet das n? */
  sits.forEach((s, i) => {
    const a = 2 + (i % 3)
    const b = 4 + i
    bau(`situation-bedeutung-n-${s.id}-${a}-${b}`, 3, `${s.kopf(termText(s, a, b))} Was bedeutet das n?`, [
      { text: s.anz, feedback: 'Das n zählt, wie oft sich etwas wiederholt.' },
      { text: s.pro, feedback: 'Das ist eine feste Zahl im Term. Das n ändert sich.' },
      { text: s.einmal, feedback: 'Das ist eine feste Zahl im Term. Das n ändert sich.' },
      { text: s.ges, feedback: 'Das Ganze ist der ganze Term, nicht nur das n.' },
    ], ['Was ändert sich von Mal zu Mal? Was zählt das n?', 'Das n sagt, wie oft sich etwas wiederholt.', 'Setze für n zuerst die Zahl 1, dann die Zahl 2 ein. Vergleiche.'])
  })
  /* schwer B: Welcher Term stimmt nach der Änderung? */
  sits.forEach((s, i) => {
    const a = 2 + (i % 3)
    const b = 5 + i
    const t = (x: number, y: number) => termText(s, x, y)
    const optionen = s.minus
      ? [
          { text: t(a + 1, b), feedback: 'Die Änderung gilt bei jedem Mal. Darum ändert sich die Zahl bei n.' },
          { text: t(a, b + 1), feedback: 'Der Start ändert sich nicht. Die Änderung gilt bei jedem Mal.' },
          { text: t(a, b), feedback: 'Hier hat sich nichts geändert.' },
          { text: t(a - 1, b), feedback: 'Es geht mehr weg, nicht weniger.' },
        ]
      : [
          { text: t(a + 1, b), feedback: 'Die Änderung gilt bei jedem Mal. Darum ändert sich die Zahl bei n.' },
          { text: t(a, b + 1), feedback: 'Die Änderung gilt bei jedem Mal, nicht nur einmal.' },
          { text: t(a + 1, b + 1), feedback: 'Die Zahl, die allein steht, ändert sich nicht.' },
          { text: t(a, b), feedback: 'Hier hat sich nichts geändert.' },
        ]
    bau(`situation-bedeutung-aenderung-${s.id}-${a}-${b}`, 3, `${s.kopf(t(a, b))} ${s.mehr} Welcher Term stimmt jetzt?`, optionen, [
      'Ändert sich das, was nur einmal ist, oder das, was bei jedem Mal kommt?',
      'Was bei jedem Mal kommt, steht bei n. Was nur einmal ist, steht allein.',
      'Ändere nur die Zahl, die zum Geänderten gehört.',
    ])
  })
  return ergebnis
}

/**
 * Vorlage «Welches Angebot ist günstiger?» (Level 3, Lernziel 3.5).
 * Zwei Angebote haben je einen Term (Grundpreis plus Preis pro Stück). Leicht: Auswahl bei kleiner Anzahl.
 * Mittel: Unterschied der Preise ausrechnen (Eingabe). Schwer: Anzahl suchen, bei der beide gleich viel kosten (Eingabe).
 */
export function angebotVergleichenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  /** Ein Paar: [Preis pro Stück A, Grundpreis A, Preis pro Stück B, Grundpreis B] */
  type Paar = [number, number, number, number]
  interface Sit {
    id: string
    a: string
    b: string
    /** Mit Artikel: am Satzanfang (na, nb), mitten im Satz (ma, mb), nach «von» (va, vb) */
    na: string
    nb: string
    ma: string
    mb: string
    va: string
    vb: string
    basis: string
    stueck: string
    mehrzahl: string
    dativ: string
    leicht: [Paar, number][]
    mittel: [Paar, number][]
    schwer: Paar[]
  }
  const norm = {
    leicht: [[[3, 4, 2, 6], 1], [[3, 4, 2, 6], 2], [[3, 4, 2, 6], 4], [[4, 3, 2, 7], 3], [[4, 3, 2, 7], 2], [[2, 3, 1, 6], 3]] as [Paar, number][],
    mittel: [[[3, 4, 2, 10], 8], [[4, 6, 2, 14], 7], [[3, 5, 1, 11], 9], [[4, 3, 1, 12], 5]] as [Paar, number][],
    schwer: [[3, 4, 2, 10], [4, 6, 2, 14], [3, 2, 1, 12], [4, 2, 3, 9], [3, 5, 2, 13], [2, 4, 1, 13]] as Paar[],
  }
  const sits: Sit[] = [
    { id: 'velo', a: 'Laden A', b: 'Laden B', na: 'Laden A', nb: 'Laden B', ma: 'Laden A', mb: 'Laden B', va: 'von Laden A', vb: 'von Laden B', basis: 'Grundpreis', stueck: 'Stunde', mehrzahl: 'Stunden', dativ: 'Stunden', ...norm },
    { id: 'kurs', a: 'Kurs A', b: 'Kurs B', na: 'Kurs A', nb: 'Kurs B', ma: 'Kurs A', mb: 'Kurs B', va: 'von Kurs A', vb: 'von Kurs B', basis: 'Grundgebühr', stueck: 'Lektion', mehrzahl: 'Lektionen', dativ: 'Lektionen', ...norm },
    { id: 'abo', a: 'Abo A', b: 'Abo B', na: 'Abo A', nb: 'Abo B', ma: 'Abo A', mb: 'Abo B', va: 'von Abo A', vb: 'von Abo B', basis: 'Grundpreis', stueck: 'Gigabyte', mehrzahl: 'Gigabyte', dativ: 'Gigabyte', ...norm },
    {
      id: 'bad', a: 'Einzeleintritt', b: 'Abo', na: 'Der Einzeleintritt', nb: 'Das Abo', ma: 'der Einzeleintritt', mb: 'das Abo', va: 'vom Einzeleintritt', vb: 'vom Abo', basis: 'Grundpreis', stueck: 'Besuch', mehrzahl: 'Besuche', dativ: 'Besuchen',
      leicht: [[[3, 0, 1, 6], 1], [[3, 0, 1, 6], 3], [[3, 0, 1, 6], 4], [[4, 0, 2, 8], 2], [[4, 0, 2, 8], 4], [[2, 0, 1, 4], 3]],
      mittel: [[[3, 0, 1, 12], 9], [[4, 0, 2, 10], 8], [[3, 0, 2, 8], 10], [[5, 0, 2, 12], 6]],
      schwer: [[3, 0, 1, 12], [4, 0, 2, 10], [5, 0, 2, 12], [4, 0, 1, 12], [3, 0, 2, 12], [5, 0, 3, 8]],
    },
  ]
  const preis = (a: number, b: number, n: number) => a * n + b
  const rechnung = (a: number, b: number, n: number) => (b === 0 ? `${n} ⋅ ${a}` : `${n} ⋅ ${a} + ${b}`)
  const beschreibung = (s: Sit, name: string, a: number, b: number) => (b === 0 ? `${name}: ${a} Franken pro ${s.stueck}.` : `${name}: ${b} Franken ${s.basis}, ${a} Franken pro ${s.stueck}.`)
  const erklaerung = (v: number): Aufgabe['erklaerung'] => ({
    ...textErklaerung('Angebote vergleichen', [{ titel: 'Beide ausrechnen', text: 'Rechne den Preis jedes Angebots aus. Dann vergleiche die Zahlen.' }], 'Zuerst beide Preise ausrechnen. Dann vergleichen.'),
    angebotMitmach: { v },
  })
  let v = 0
  /** Welches Angebot ist günstiger? (leicht, Auswahl) */
  sits.forEach((s, si) => {
    for (let k = 0; k < 3; k++) {
      const [paar, n] = s.leicht[(k * 2 + si) % s.leicht.length]
      /* Bei jeder zweiten Situation sind A und B vertauscht, damit nicht immer dasselbe Angebot günstiger ist */
      const tausch = (si + k) % 2 === 1
      const [a1, b1, a2, b2] = tausch ? [paar[2], paar[3], paar[0], paar[1]] as Paar : paar
      const pA = preis(a1, b1, n)
      const pB = preis(a2, b2, n)
      const richtigText = pA < pB ? s.a : pA > pB ? s.b : 'Beide gleich teuer'
      const wahl = [
        { text: s.a, feedback: pA < pB ? `${s.na} kostet ${pA} Franken, ${s.mb} kostet ${pB} Franken.` : `${s.na} kostet ${pA} Franken. Rechne auch das andere Angebot aus.` },
        { text: s.b, feedback: pA > pB ? `${s.nb} kostet ${pB} Franken, ${s.ma} kostet ${pA} Franken.` : `${s.nb} kostet ${pB} Franken. Rechne auch das andere Angebot aus.` },
        { text: 'Beide gleich teuer', feedback: pA === pB ? `Beide kosten ${pA} Franken.` : 'Die Preise sind nicht gleich. Rechne beide aus.' },
      ]
      const gemischt = dreh(wahl, v++ % 3)
      ergebnis.push({
        id: `angebot-vergleichen-wahl-${s.id}-${a1}-${b1}-${a2}-${b2}-${n}`,
        vorlage: 'angebot-vergleichen', schwierigkeit: 1, themaId, stufe,
        frage: `${beschreibung(s, s.a, a1, b1)} ${beschreibung(s, s.b, a2, b2)} Was ist bei ${n} ${n === 1 ? s.stueck : s.dativ} günstiger?`,
        bild: null,
        antworten: gemischt,
        richtig: gemischt.findIndex((x) => x.text === richtigText),
        mischen: false,
        hinweise: [
          'Wie viel kostet jedes Angebot bei dieser Anzahl?',
          'Rechne für jedes Angebot den Grundpreis plus den Preis pro Stück mal die Anzahl. Vergleiche dann.',
          `Rechne zuerst ${rechnung(a1, b1, n)}.`,
        ],
        erklaerung: erklaerung(v),
      })
    }
  })
  /** Wie viel mehr kostet das teurere Angebot? (mittel, Eingabe) */
  sits.forEach((s, si) => {
    for (let k = 0; k < 3; k++) {
      const [paar, n] = s.mittel[(k + si) % s.mittel.length]
      const [a1, b1, a2, b2] = paar
      const pA = preis(a1, b1, n)
      const pB = preis(a2, b2, n)
      if (pA === pB) continue
      const teurer = pA > pB ? s.ma : s.mb
      const guenstiger = pA > pB ? s.mb : s.ma
      const d = Math.abs(pA - pB)
      v++
      ergebnis.push(schwerZahl({
        id: `angebot-vergleichen-unterschied-${s.id}-${a1}-${b1}-${a2}-${b2}-${n}`, vorlage: 'angebot-vergleichen', schw: 2, themaId, stufe,
        frage: `${beschreibung(s, s.a, a1, b1)} ${beschreibung(s, s.b, a2, b2)} Wie viel mehr kostet ${teurer} als ${guenstiger} bei ${n} ${s.dativ}?`,
        etikett: 'Franken:', wert: d,
        fehler: [
          { wert: pA, text: `Das ist der Preis ${s.va}. Gesucht ist der Unterschied zwischen beiden.` },
          { wert: pB, text: `Das ist der Preis ${s.vb}. Gesucht ist der Unterschied zwischen beiden.` },
          { wert: Math.abs(b1 - b2), text: 'Das ist nur der Unterschied beim Grundpreis.' },
          { wert: pA + pB, text: 'Gesucht ist der Unterschied, nicht die Summe.' },
        ].filter((f) => f.wert > 0 && f.wert !== d),
        weg: `${s.a}: ${rechnung(a1, b1, n)} = ${pA}. ${s.b}: ${rechnung(a2, b2, n)} = ${pB}. ${Math.max(pA, pB)} − ${Math.min(pA, pB)} = ${d}.`,
        hinweise: [
          'Wie viel kostet jedes Angebot bei dieser Anzahl?',
          'Rechne beide Preise einzeln aus. Ziehe dann den kleineren Preis vom grösseren ab.',
          `Rechne zuerst ${rechnung(a1, b1, n)}.`,
        ],
        erklaerung: erklaerung(v),
      }))
    }
  })
  /** Bei wie vielen Stück kosten beide gleich viel? (schwer, Eingabe) */
  sits.forEach((s, si) => {
    for (let k = 0; k < 3; k++) {
      const [a1, b1, a2, b2] = s.schwer[(k * 2 + si) % s.schwer.length]
      const n = (b2 - b1) / (a1 - a2)
      if (!Number.isInteger(n) || n < 2 || n > 10) continue
      const p = preis(a1, b1, n)
      v++
      const bei = (m: number) => `Bei ${m} ${m === 1 ? s.stueck : s.dativ} kostet ${s.ma} ${preis(a1, b1, m)} Franken und ${s.mb} ${preis(a2, b2, m)} Franken.`
      ergebnis.push(schwerZahl({
        id: `angebot-vergleichen-gleich-${s.id}-${a1}-${b1}-${a2}-${b2}`, vorlage: 'angebot-vergleichen', schw: 3, themaId, stufe,
        frage: `${beschreibung(s, s.a, a1, b1)} ${beschreibung(s, s.b, a2, b2)} Bei wie vielen ${s.dativ} kosten beide gleich viel?`,
        etikett: `${s.mehrzahl}:`, wert: n,
        fehler: [
          { wert: n + 1, text: `${bei(n + 1)} Das ist nicht gleich viel.` },
          { wert: n - 1, text: `${bei(n - 1)} Das ist nicht gleich viel.` },
          { wert: Math.abs(b2 - b1), text: 'Das ist nur der Unterschied beim Grundpreis. Er wird mit jedem Stück kleiner.' },
          { wert: p, text: 'Das ist der Preis. Gesucht ist die Anzahl.' },
        ].filter((f) => f.wert > 0 && f.wert !== n),
        weg: `${s.a}: ${rechnung(a1, b1, n)} = ${p}. ${s.b}: ${rechnung(a2, b2, n)} = ${p}.`,
        hinweise: [
          'Wer kostet am Anfang mehr? Wer wird mit jedem Stück schneller teurer?',
          'Rechne für 1, 2, 3 … Stück beide Preise aus. Vergleiche, bis sie gleich sind.',
          `Bei 1 ${s.stueck} kostet ${s.ma} ${preis(a1, b1, 1)} Franken, ${s.mb} ${preis(a2, b2, 1)} Franken.`,
        ],
        erklaerung: erklaerung(v),
      }))
    }
  })
  return ergebnis
}

/* ───────── Level 4, Lernziel 4.4: Dieselbe Figur auf verschiedene Arten zählen ───────── */
const ZW_NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
const zwDreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
const zwEinsetzen = (term: string, n: number) =>
  term.replace(/(\d)n/g, `$1 ⋅ ${n}`).replace(/(\d)\(/g, '$1 ⋅ (').replace(/n/g, String(n)).replace(/\+/g, ' + ').replace(/−/g, ' − ')
const zwErklaerung = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Eine Figur auf verschiedene Arten zählen', [{ titel: 'Gruppen zählen', text: 'Teile die Figur in gleiche Gruppen. Zähle jede Gruppe und rechne zusammen.' }], 'Gleiche Gruppen und was übrig bleibt: so entsteht der Term.'),
  zaehlweiseMitmach: { v },
})
const ZW_FIGUREN: ZaehlFigur[] = ['kreuz', 'rahmen', 'ecke']
const ZW_ALT: Record<ZaehlFigur, string> = { kreuz: 'Ein Kreuz aus Punkten', rahmen: 'Ein Rahmen aus Punkten', ecke: 'Eine Ecke aus Punkten' }

/** «Wie wurde gezählt?» (leicht, Auswahl): Die Farben im Bild zeigen die Zählweise. Gesucht ist der Term dazu. */
export function zaehlweiseErkennenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 0
  for (const f of ZW_FIGUREN) for (const z of [0, 1] as const) for (const n of [2, 3, 4]) {
    const fam = ZAEHL_FAMILIEN[f]
    const zw = fam.zw[z]
    const wahl = [
      { text: zw.term, feedback: `Die Farben zeigen: ${zw.satz}.` },
      ...zw.falsch.slice(0, 4).map((x) => ({ text: x.term, feedback: x.grund })),
    ]
    const gemischt = zwDreh(wahl, v % 5)
    v++
    ergebnis.push({
      id: `zaehlweise-erkennen-${f}-${z}-${n}`, vorlage: 'zaehlweise-erkennen', schwierigkeit: 1, themaId, stufe,
      frage: `Die Farben zeigen die Gruppen von Figur ${n}. Welcher Term passt dazu?`,
      bild: { svg: zaehlFigurSvg(f, n, z), alt: `${ZW_ALT[f]}. Gleiche Farbe heisst: gleiche Gruppe.` },
      antworten: gemischt, richtig: gemischt.findIndex((x) => x.text === zw.term), mischen: false,
      hinweise: ['Jede Farbe ist eine Gruppe. Wie viele Gruppen siehst du und wie gross sind sie?', zw.hinweis2, zw.hinweis3],
      erklaerung: zwErklaerung(v),
    })
  }
  return ergebnis
}

/** «Welcher Term gehört zur Zählweise?» (mittel, Auswahl): Die Zählweise steht in Worten, das Bild ist ungefärbt. */
export function zaehlweiseTermAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 0
  for (const f of ZW_FIGUREN) for (const z of [0, 1] as const) for (const n of [3, 4]) {
    const fam = ZAEHL_FAMILIEN[f]
    const zw = fam.zw[z]
    const wahl = [
      { text: zw.term, feedback: `Das passt: ${zw.satz}.` },
      ...zw.falsch.slice(0, 4).map((x) => ({ text: x.term, feedback: x.grund })),
    ]
    const gemischt = zwDreh(wahl, (v + 2) % 5)
    const name = ZW_NAMEN[v % 4]
    v++
    ergebnis.push({
      id: `zaehlweise-term-${f}-${z}-${n}`, vorlage: 'zaehlweise-term', schwierigkeit: 2, themaId, stufe,
      frage: `${name} zählt ${zw.satz}. Welcher Term gehört dazu?`,
      bild: { svg: zaehlFigurSvg(f, n, -1), alt: `${ZW_ALT[f]}, Figur ${n}` },
      antworten: gemischt, richtig: gemischt.findIndex((x) => x.text === zw.term), mischen: false,
      hinweise: ['Welche Teile werden gezählt? Wie oft kommt jedes Teil vor?', zw.hinweis2, zw.hinweis3],
      erklaerung: zwErklaerung(v),
    })
  }
  return ergebnis
}

/** «Gleich viele?» (mittel, Eingabe): Zwei Kinder zählen verschieden und kommen auf dieselbe Zahl. */
export function zaehlweiseGleichAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 0
  const zahlen: Record<ZaehlFigur, number[]> = { kreuz: [5, 7], rahmen: [6, 8], ecke: [7, 9] }
  for (const f of ZW_FIGUREN) for (const n of zahlen[f]) {
    const fam = ZAEHL_FAMILIEN[f]
    const [z1, z2] = fam.zw
    const wert = fam.wert(n)
    const tausch = v % 2 === 1
    const [t1, t2] = tausch ? [z2, z1] : [z1, z2]
    const [n1, n2] = [ZW_NAMEN[v % 4], ZW_NAMEN[(v + 1) % 4]]
    v++
    ergebnis.push(schwerZahl({
      id: `zaehlweise-gleich-${f}-${n}-${tausch ? 'b' : 'a'}`, vorlage: 'zaehlweise-gleich', schw: 2, themaId, stufe,
      frage: `${n1} zählt ${t1.term}, ${n2} zählt ${t2.term}. Wie viele Punkte hat Figur ${n}?`,
      etikett: 'Punkte:', wert,
      fehler: [...z1.falsch.slice(0, 2), ...z2.falsch.slice(0, 2)].map((x) => ({ wert: x.wert(n), text: 'Hier fehlt ein Teil des Terms oder es ist zu viel. Setze n in den ganzen Term ein.' })),
      weg: `Mit n = ${n}: ${zwEinsetzen(t1.term, n)} = ${wert} und ${zwEinsetzen(t2.term, n)} = ${wert}. Beide Zählweisen ergeben ${wert}.`,
      hinweise: ['Setze für n die Nummer der Figur ein.', 'Rechne zuerst die Klammern, dann Mal, dann Plus oder Minus.', `Setze n = ${n} ein: ${zwEinsetzen(t1.term, n)}.`],
      erklaerung: zwErklaerung(v),
    }))
  }
  return ergebnis
}

/** «Welcher Term passt nicht?» (schwer, Auswahl): Drei Terme zählen dieselbe Figur, einer nicht. */
export function zaehlweisePasstNichtAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 0
  for (const f of ZW_FIGUREN) for (const n of [3, 4]) for (const k of [0, 1]) {
    const fam = ZAEHL_FAMILIEN[f]
    const pool = zwDreh(fam.gleich, v % fam.gleich.length).slice(0, 3)
    const falsch = fam.nicht[(v + k) % fam.nicht.length]
    const punkte = fam.wert(n)
    const wahl = [
      { text: falsch.term, feedback: `Bei n = ${n} ergibt dieser Term ${falsch.wert(n)}. Die Figur hat ${punkte} Punkte.` },
      ...pool.map((t) => ({ text: t, feedback: `Setze n = ${n} ein und vergleiche mit der Punktzahl der Figur.` })),
    ]
    const gemischt = zwDreh(wahl, (v + 1) % 4)
    v++
    ergebnis.push({
      id: `zaehlweise-passt-${f}-${n}-${k}`, vorlage: 'zaehlweise-passt-nicht', schwierigkeit: 3, themaId, stufe,
      frage: 'Alle Kinder zählen dieselbe Figur. Welcher Term gehört nicht dazu?',
      bild: { svg: zaehlFigurSvg(f, n, -1), alt: `${ZW_ALT[f]}, Figur ${n}` },
      antworten: gemischt, richtig: gemischt.findIndex((x) => x.text === falsch.term), mischen: false,
      hinweise: ['Setze für n die Nummer der Figur ein. Was kommt heraus?', 'Zähle die Punkte der Figur. Drei Terme ergeben diese Zahl, einer nicht.', `Prüfe jeden Term einzeln mit n = ${n}.`],
      erklaerung: zwErklaerung(v),
    })
  }
  return ergebnis
}

/* ───────── Level 4, Lernziel 4.1: Gleichwertige Terme erkennen und widerlegen ───────── */
const GW_NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
const gwErklaerung = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Sind zwei Terme immer gleich?', [{ titel: 'Einsetzen und vergleichen', text: 'Setze für n verschiedene Zahlen ein. Vergleiche die Ergebnisse. Ein Beispiel mit verschiedenen Ergebnissen widerlegt die Behauptung.' }], 'Ein Gegenbeispiel widerlegt. Einige gleiche Beispiele beweisen nicht.'),
  gleichwertigMitmach: { v },
})

/** «Gleich oder nicht gleich?» (leicht, Auswahl): Eine Tabelle zeigt n = 1 bis 4. */
export function termeGleichAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const ns = [1, 2, 3, 4]
  const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  const bau = (id: string, l: string, r: string, gleich: boolean, v: number) => {
    const JA = 'Ja, die Terme sind immer gleich.'
    const NEIN = 'Nein, die Terme sind nicht immer gleich.'
    const wahl = [
      { text: JA, feedback: gleich ? 'In jeder Zeile sind beide Werte gleich.' : 'Schau in die Tabelle: In einer Zeile sind die Werte verschieden.' },
      { text: NEIN, feedback: gleich ? 'Schau in die Tabelle: In jeder Zeile sind beide Werte gleich.' : 'In einer Zeile sind die Werte verschieden.' },
      { text: 'Das kann man nicht wissen.', feedback: 'Doch: Mit Einsetzen kann man es prüfen.' },
      { text: 'Sie sind nur bei n = 1 gleich.', feedback: 'Prüfe jede Zeile der Tabelle einzeln.' },
    ]
    const g = dreh(wahl, v % 4)
    ergebnis.push({
      id, vorlage: 'terme-gleich', schwierigkeit: 1, themaId, stufe,
      frage: `${GW_NAMEN[v % 4]} sagt: ${l} und ${r} sind immer gleich. Stimmt das?`,
      bild: { svg: gleichTabelleSvg(l, r, ns), alt: `Tabelle mit den Werten von ${l} und ${r} für n = 1 bis 4` },
      antworten: g, richtig: g.findIndex((x) => x.text === (gleich ? JA : NEIN)), mischen: false,
      hinweise: ['Vergleiche die beiden Spalten der Tabelle Zeile für Zeile.', 'Sind die Werte in jeder Zeile gleich? Dann kann es stimmen. Ist eine Zeile verschieden, stimmt es nicht.', 'Schau zuerst die Zeile n = 1 an.'],
      erklaerung: gwErklaerung(v),
    })
  }
  GLEICHWERTIG.slice(0, 7).forEach(([l, r], i) => bau(`terme-gleich-ja-${i}`, i % 2 ? r : l, i % 2 ? l : r, true, i))
  UNGLEICH.filter((p) => stelle(p) >= 2 && stelle(p) <= 4).slice(0, 7).forEach((p, i) => bau(`terme-gleich-nein-${i}`, lin(p[0], p[1]), lin(p[2], p[3]), false, i + 7))
  return ergebnis
}

/** «Bei welchem n sind beide Terme gleich?» (mittel, Auswahl) */
export function termeGegenbeispielAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  UNGLEICH.slice(0, 14).forEach((p, i) => {
    const n0 = stelle(p)
    const l = lin(p[0], p[1]), r = lin(p[2], p[3])
    const kandidaten = [1, 2, 3, 4, 5, 6].filter((x) => x !== n0).sort((a, b) => Math.abs(a - n0) - Math.abs(b - n0)).slice(0, 3)
    const zahlen = [n0, ...kandidaten]
    const wahl = zahlen.map((n) => n === n0
      ? { text: String(n), feedback: `Bei n = ${n} ergeben beide Terme ${wertLinks(p, n)}. Bei jedem anderen n ist es verschieden.` }
      : { text: String(n), feedback: `Bei n = ${n} ergibt ${l} ${wertLinks(p, n)} und ${r} ${wertRechts(p, n)}. Das ist verschieden.` })
    const g = dreh(wahl, i % 4)
    ergebnis.push({
      id: `terme-gegenbeispiel-${i}-${l}-${r}`, vorlage: 'terme-gegenbeispiel', schwierigkeit: 2, themaId, stufe,
      frage: `${GW_NAMEN[i % 4]} sagt: ${l} und ${r} sind immer gleich. Nur bei einem n stimmt es. Bei welchem?`,
      bild: null,
      antworten: g, richtig: g.findIndex((x) => x.text === String(n0)), mischen: false,
      hinweise: ['Setze verschiedene Zahlen ein und vergleiche die Ergebnisse.', 'Gesucht ist das n, bei dem beide Terme dasselbe ergeben.', 'Rechne zuerst beide Terme für n = 1.'],
      erklaerung: gwErklaerung(i),
    })
  })
  return ergebnis
}

/** «Was darf sie sagen?» (mittel bis schwer, Auswahl): Ein Beispiel widerlegt, einige Beispiele beweisen nicht. */
export function termeBehauptungAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const dreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
  const hinweise = ['Was zeigt ein Beispiel? Was zeigt es nicht?', 'Ein Beispiel kann eine Behauptung widerlegen. Für alle n beweisen kann es sie nicht.', 'Frage dich: Wurde ein Beispiel gefunden, bei dem es nicht stimmt?']
  const zahlen: [number, number][] = [[1, 2], [2, 3], [1, 4], [3, 5], [2, 6], [4, 5], [1, 6]]
  GLEICHWERTIG.slice(0, 7).forEach(([l, r], i) => {
    const [x, y] = zahlen[i]
    const JA = 'Es stimmt für diese Zahlen. Für alle n ist damit noch nichts bewiesen.'
    const wahl = [
      { text: JA, feedback: 'Lena hat die Zahlen geprüft und es stimmt.' },
      { text: 'Es stimmt für alle n.', feedback: 'Zwei Beispiele reichen nicht, um alle n zu prüfen.' },
      { text: 'Es stimmt nur für diese Zahlen.', feedback: 'Das weiss Lena nicht. Sie hat nur diese Zahlen geprüft.' },
      { text: 'Es stimmt nicht.', feedback: 'Lena hat kein Beispiel gefunden, bei dem es nicht stimmt.' },
    ]
    const g = dreh(wahl, i % 4)
    ergebnis.push({
      id: `terme-behauptung-ja-${i}-${x}-${y}`, vorlage: 'terme-behauptung', schwierigkeit: 2, themaId, stufe,
      frage: `Lena prüft ${l} und ${r} mit n = ${x} und n = ${y}. Beide Male kommt dasselbe heraus. Was darf sie sagen?`,
      bild: null, antworten: g, richtig: g.findIndex((a) => a.text === JA), mischen: false, hinweise, erklaerung: gwErklaerung(i),
    })
  })
  UNGLEICH.filter((p) => stelle(p) >= 2).slice(0, 7).forEach((p, i) => {
    const n0 = stelle(p)
    const m = n0 + 1
    const l = lin(p[0], p[1]), r = lin(p[2], p[3])
    const NEIN = 'Es stimmt nicht immer. Ein Beispiel mit verschiedenen Ergebnissen genügt.'
    const wahl = [
      { text: NEIN, feedback: 'Bei diesem n sind die Ergebnisse verschieden.' },
      { text: 'Es stimmt meistens.', feedback: 'Lena hat schon ein Beispiel gefunden. Überlege, was das zeigt.' },
      { text: `Es stimmt, weil es bei n = ${n0} gleich ist.`, feedback: 'Ein einzelnes Beispiel zeigt nicht, dass es immer stimmt.' },
      { text: 'Sie muss noch mehr Zahlen prüfen.', feedback: 'Lena hat schon ein Beispiel gefunden. Überlege, was das zeigt.' },
    ]
    const g = dreh(wahl, (i + 1) % 4)
    ergebnis.push({
      id: `terme-behauptung-nein-${i}-${n0}`, vorlage: 'terme-behauptung', schwierigkeit: 3, themaId, stufe,
      frage: `Lena prüft ${l} und ${r}. Bei n = ${n0} sind sie gleich, bei n = ${m} nicht. Was darf sie sagen?`,
      bild: null, antworten: g, richtig: g.findIndex((a) => a.text === NEIN), mischen: false, hinweise, erklaerung: gwErklaerung(i + 7),
    })
  })
  return ergebnis
}

/** «Für welches n sind beide Terme gleich?» (schwer, Eingabe) */
export function termeGleicheStelleAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  UNGLEICH.filter((p) => stelle(p) >= 2 && stelle(p) <= 6).slice(0, 12).forEach((p, i) => {
    const n0 = stelle(p)
    const l = lin(p[0], p[1]), r = lin(p[2], p[3])
    const v0 = wertLinks(p, n0)
    const zeigt = (x: number) => `Bei n = ${x} ergibt ${l} ${wertLinks(p, x)} und ${r} ${wertRechts(p, x)}.`
    ergebnis.push(schwerZahl({
      id: `terme-gleiche-stelle-${i}-${l}-${r}`, vorlage: 'terme-gleiche-stelle', schw: 3, themaId, stufe,
      frage: `Für welches n sind ${l} und ${r} gleich?`,
      etikett: 'n:', wert: n0,
      fehler: [
        { wert: n0 - 1, text: `${zeigt(n0 - 1)} Das ist verschieden.` },
        { wert: n0 + 1, text: `${zeigt(n0 + 1)} Das ist verschieden.` },
        { wert: v0, text: 'Das ist der gemeinsame Wert. Gesucht ist das n.' },
      ].filter((f) => f.wert > 0),
      weg: `Bei n = ${n0} ergibt ${l} ${v0} und ${r} ${v0}.`,
      hinweise: ['Probiere kleine Zahlen für n aus.', 'Rechne beide Terme für n = 1, 2, 3 und vergleiche.', 'Rechne zuerst n = 1 für beide Terme.'],
      erklaerung: gwErklaerung(i),
    }))
  })
  return ergebnis
}

/* ───────── Level 4, Lernziel 4.2: Gleichartige Bausteine zusammenfassen ───────── */
const zfErklaerung = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Gleichartiges zusammenfassen', [{ titel: 'Nur Gleichartiges', text: 'Bausteine mit n zählt man zusammen. Zahlen ohne n zählt man auch zusammen. Beides bleibt getrennt.' }], 'n-Bausteine zusammen, Zahlen zusammen.'),
  zusammenMitmach: { v },
})
const zfN = (k: number) => (k === 1 ? 'n' : `${k}n`)
const zfDreh = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])

/** «Welche Bausteine kann man zusammenfassen?» (leicht, Auswahl) */
export function zusammenWelcheAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const satz: [number, number, number][] = [[3, 4, 2], [2, 5, 4], [4, 3, 3], [5, 6, 2], [2, 7, 6], [6, 2, 3], [3, 9, 5], [4, 8, 2], [2, 3, 5], [5, 4, 3], [3, 6, 4], [6, 5, 2]]
  satz.forEach(([a, b, c], i) => {
    const form = i % 3
    const teile = form === 0 ? [`${a}n`, `${b}`, `${c}n`] : form === 1 ? [`${b}`, `${a}n`, `${c}n`] : [`${a}n`, `${c}n`, `${b}`]
    const richtig = `${a}n und ${c}n`
    const wahl = [
      { text: richtig, feedback: 'Beide haben ein n.' },
      { text: `${a}n und ${b}`, feedback: 'Das n steht für eine unbekannte Zahl. Die einzelne Zahl ist fest. Sie sind nicht gleichartig.' },
      { text: `${b} und ${c}n`, feedback: 'Das n steht für eine unbekannte Zahl. Die einzelne Zahl ist fest. Sie sind nicht gleichartig.' },
      { text: 'Alle drei', feedback: 'Nur Gleichartiges kann man zusammenfassen.' },
    ]
    const g = zfDreh(wahl, i % 4)
    ergebnis.push({
      id: `zusammen-welche-${i}-${a}-${b}-${c}`, vorlage: 'zusammen-welche', schwierigkeit: 1, themaId, stufe,
      frage: `Welche Bausteine in ${teile.join('+')} kann man zusammenfassen?`,
      bild: { svg: bausteineSvg(teile.map((t) => ({ text: t, n: t.endsWith('n') }))), alt: `Die Bausteine ${teile.join(', ')}` },
      antworten: g, richtig: g.findIndex((x) => x.text === richtig), mischen: false,
      hinweise: ['Schau, welche Bausteine ein n haben.', 'Nur Bausteine mit n gehören zusammen. Zahlen allein gehören zu den Zahlen.', 'Wie viele Bausteine mit n gibt es?'],
      erklaerung: zfErklaerung(i),
    })
  })
  return ergebnis
}

/** «Fasse zusammen» (mittel, Auswahl): an+b+cn, b+an+cn, an+b+cn+d */
export function zusammenFassenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const satz: [number, number, number, number][] = [
    [3, 4, 2, 0], [2, 5, 4, 0], [4, 3, 3, 0], [5, 6, 2, 0], [3, 2, 6, 0], [6, 1, 2, 0],
    [3, 4, 2, 3], [2, 1, 5, 4], [4, 2, 3, 5], [5, 3, 2, 6], [3, 7, 4, 2], [6, 2, 3, 1], [2, 3, 7, 5], [4, 5, 5, 4],
  ]
  satz.forEach(([a, b, c, d], i) => {
    const t = d === 0 ? (i % 2 === 0 ? `${a}n+${b}+${c}n` : `${b}+${a}n+${c}n`) : `${a}n+${b}+${c}n+${d}`
    const zahl = b + d
    const richtig = `${a + c}n+${zahl}`
    const falsch = d === 0
      ? zusammenFalsch(a, b, c)
      : [
        { text: `${a + b + c + d}n`, feedback: 'Eine Zahl ohne n kann man nicht zu den n dazuzählen.' },
        { text: `${a + c}n+${b}`, feedback: 'Hier fehlt eine Zahl ohne n.' },
        { text: `${zahl}n+${a + c}`, feedback: 'Die Zahl vor dem n und die einzelne Zahl sind vertauscht.' },
      ]
    const wahl = [{ text: richtig, feedback: d === 0 ? `Die ${b} hat kein n und bleibt stehen.` : 'Die Zahlen ohne n werden zusammengezählt.' }, ...falsch.filter((f) => f.text !== richtig)]
    if (a * c !== a + c && d === 0) wahl.push({ text: `${a * c}n+${b}`, feedback: 'Bausteine mit n zählt man zusammen. Man multipliziert sie nicht.' })
    const g = zfDreh(wahl, i % wahl.length)
    ergebnis.push({
      id: `zusammen-fassen-${i}-${t}`, vorlage: 'zusammen-fassen', schwierigkeit: 2, themaId, stufe,
      frage: `Fasse zusammen: ${t}`, bild: null,
      antworten: g, richtig: g.findIndex((x) => x.text === richtig), mischen: false,
      hinweise: ['Welche Bausteine haben ein n?', 'Zähle die Zahlen vor dem n zusammen. Die Zahlen ohne n zählst du für sich.', `Rechne zuerst ${a} + ${c}.`],
      erklaerung: zfErklaerung(i),
    })
  })
  return ergebnis
}

/** «Mit Minus und mit n allein» (schwer, Auswahl) */
export function zusammenMinusAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  interface Fall { id: string; t: string; richtig: string; falsch: { text: string; feedback: string }[]; n: number }
  const faelle: Fall[] = []
  for (const [a, c, b] of [[7, 3, 2], [8, 5, 4], [9, 4, 3], [6, 2, 5]] as const) {
    faelle.push({ id: `minus-${a}-${c}-${b}`, t: `${a}n−${c}n+${b}`, richtig: `${zfN(a - c)}+${b}`, n: 1, falsch: [
      { text: `${zfN(a + c)}+${b}`, feedback: 'Das Minus bleibt ein Minus. Es wird nicht zu einem Plus.' },
      { text: `${zfN(a - c)}−${b}`, feedback: 'Die Zahl ohne n hat ein Plus davor. Das bleibt so.' },
      { text: zfN(a - c), feedback: 'Hier fehlt die Zahl ohne n.' },
      { text: `${a - c + b}n`, feedback: 'Eine Zahl ohne n kann man nicht zu den n dazuzählen.' },
    ] })
  }
  for (const [a, b] of [[4, 3], [5, 2], [3, 6], [6, 1]] as const) {
    faelle.push({ id: `nminus-${a}-${b}`, t: `${a}n−n+${b}`, richtig: `${zfN(a - 1)}+${b}`, n: 1, falsch: [
      { text: `${zfN(a)}+${b}`, feedback: 'Das einzelne n zählt auch: Es ist ein n.' },
      { text: `${zfN(a + 1)}+${b}`, feedback: 'Das n wird abgezogen, nicht dazugezählt.' },
      { text: `${zfN(a - 1)}−${b}`, feedback: 'Die Zahl ohne n hat ein Plus davor. Das bleibt so.' },
      { text: `${a - 1 + b}n`, feedback: 'Eine Zahl ohne n kann man nicht zu den n dazuzählen.' },
    ] })
  }
  for (const b of [3, 5, 2, 4]) {
    faelle.push({ id: `nn-${b}`, t: `n+n+${b}`, richtig: `2n+${b}`, n: 1, falsch: [
      { text: `n+${b}`, feedback: 'Es sind zwei n. Zähle beide.' },
      { text: `${2 + b}n`, feedback: 'Eine Zahl ohne n kann man nicht zu den n dazuzählen.' },
      { text: '2n', feedback: 'Hier fehlt die Zahl ohne n.' },
      { text: `3n+${b}`, feedback: 'Zähle genau, wie viele n es sind.' },
    ] })
  }
  for (const [a, b] of [[3, 4], [2, 5]] as const) {
    faelle.push({ id: `nplus-${a}-${b}`, t: `n+${a}n+${b}`, richtig: `${zfN(a + 1)}+${b}`, n: 1, falsch: [
      { text: `${zfN(a)}+${b}`, feedback: 'Das einzelne n zählt auch: Es ist ein n.' },
      { text: `${zfN(a - 1)}+${b}`, feedback: 'Das einzelne n wird dazugezählt, nicht abgezogen.' },
      { text: `${zfN(a + 1)}−${b}`, feedback: 'Die Zahl ohne n hat ein Plus davor. Das bleibt so.' },
      { text: `${a + 1 + b}n`, feedback: 'Eine Zahl ohne n kann man nicht zu den n dazuzählen.' },
    ] })
  }
  faelle.forEach((f, i) => {
    const wahl = [{ text: f.richtig, feedback: 'Bausteine mit n zusammen, Zahlen für sich.' }, ...f.falsch.filter((x, j, l) => x.text !== f.richtig && l.findIndex((y) => y.text === x.text) === j)]
    const g = zfDreh(wahl, i % wahl.length)
    ergebnis.push({
      id: `zusammen-minus-${f.id}`, vorlage: 'zusammen-minus', schwierigkeit: 3, themaId, stufe,
      frage: `Fasse zusammen: ${f.t}`, bild: null,
      antworten: g, richtig: g.findIndex((x) => x.text === f.richtig), mischen: false,
      hinweise: ['Welche Bausteine haben ein n? Das einzelne n zählt auch.', 'Rechne die Zahlen vor dem n. Das Zeichen davor bleibt. Die Zahl ohne n bleibt stehen.', 'Das einzelne n bedeutet ein n.'],
      erklaerung: zfErklaerung(i + 3),
    })
  })
  return ergebnis
}

/** «Welche Zahl?» (schwer, Eingabe): Zahl vor dem n oder einzelne Zahl nach dem Zusammenfassen */
export function zusammenZahlAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const vor: [number, number, number][] = [[3, 4, 2], [5, 2, 4], [6, 3, 5], [4, 6, 3], [7, 1, 4], [2, 8, 6]]
  vor.forEach(([a, b, c], i) => {
    const t = `${a}n+${b}+${c}n`
    ergebnis.push(schwerZahl({
      id: `zusammen-zahl-vor-${i}-${a}-${b}-${c}`, vorlage: 'zusammen-zahl', schw: 3, themaId, stufe,
      frage: `Fasse ${t} zusammen. Welche Zahl steht dann vor dem n?`,
      etikett: 'Zahl vor n:', wert: a + c,
      fehler: [
        { wert: a, text: 'Das ist nur ein Baustein mit n. Es gibt noch einen.' },
        { wert: c, text: 'Das ist nur ein Baustein mit n. Es gibt noch einen.' },
        { wert: a + b + c, text: 'Die Zahl ohne n gehört nicht zu den n.' },
        { wert: b, text: 'Das ist die Zahl ohne n. Gesucht ist die Zahl vor dem n.' },
      ],
      weg: `${a}n+${c}n: ${a} + ${c} = ${a + c}. Es gibt ${a + c} n.`,
      hinweise: ['Welche Bausteine haben ein n?', 'Zähle die Zahlen vor dem n zusammen.', `Rechne zuerst ${a} + ${c}.`],
      erklaerung: zfErklaerung(i),
    }))
  })
  const ein: [number, number, number, number][] = [[3, 4, 2, 5], [2, 3, 5, 6], [4, 2, 3, 7], [5, 6, 2, 4], [3, 1, 4, 8], [2, 5, 6, 3]]
  ein.forEach(([a, b, c, d], i) => {
    const t = `${a}n+${b}+${c}n+${d}`
    ergebnis.push(schwerZahl({
      id: `zusammen-zahl-allein-${i}-${a}-${b}-${c}-${d}`, vorlage: 'zusammen-zahl', schw: 3, themaId, stufe,
      frage: `Fasse ${t} zusammen. Welche Zahl steht dann allein, ohne n?`,
      etikett: 'Zahl ohne n:', wert: b + d,
      fehler: [
        { wert: b, text: 'Das ist nur eine der beiden Zahlen ohne n. Es gibt noch eine.' },
        { wert: d, text: 'Das ist nur eine der beiden Zahlen ohne n. Es gibt noch eine.' },
        { wert: a + c, text: 'Das ist die Zahl vor dem n. Gesucht ist die Zahl ohne n.' },
        { wert: a + b + c + d, text: 'Die Bausteine mit n gehören nicht dazu.' },
      ],
      weg: `${b} + ${d} = ${b + d}. Die Zahlen ohne n ergeben ${b + d}.`,
      hinweise: ['Welche Bausteine haben kein n?', 'Zähle die Zahlen ohne n zusammen.', `Rechne zuerst ${b} + ${d}.`],
      erklaerung: zfErklaerung(i + 6),
    }))
  })
  return ergebnis
}
