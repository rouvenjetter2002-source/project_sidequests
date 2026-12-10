/*
  TEST: Thema «Winkel und Konstruktionen» (m9), nach Lehrplan 21 (MA.2.A).
  Alles für dieses Thema steht in dieser Datei. Zum Löschen: diese Datei entfernen,
  dazu die Zeile mit «vorlagenWinkel» in dummyAufgaben.ts und LERNZIELE_WINKEL in lernziele.ts.
*/
import type { Aufgabe, AufgabeAntwort, Erklaerung, Schwierigkeit, Stufe } from './types'

/* ---------------- Zeichnen ---------------- */

const LINIE = '#26324a'
const ORANGE = '#f5a524'
const ORANGE_HELL = '#ffd9a0'

type Punkt = [number, number]
/** Punkt in Richtung «grad» (Mathe-Richtung: 0° = rechts, gegen den Uhrzeiger), Abstand «l» */
const hin = (v: Punkt, grad: number, l: number): Punkt => [v[0] + l * Math.cos((grad * Math.PI) / 180), v[1] - l * Math.sin((grad * Math.PI) / 180)]
const p = (q: Punkt) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`

/** Winkelfeld von «start» aus gegen den Uhrzeiger um «weite» Grad, Radius r */
function sektor(v: Punkt, start: number, weite: number, r: number, fuellung: string, rand: string): string {
  if (weite >= 359.9) return `<circle cx="${v[0]}" cy="${v[1]}" r="${r}" fill="${fuellung}" stroke="${rand}" stroke-width="3"/>`
  const a = hin(v, start, r)
  const b = hin(v, start + weite, r)
  return `<path d="M${p(v)} L${p(a)} A${r} ${r} 0 ${weite > 180 ? 1 : 0} 0 ${p(b)} Z" fill="${fuellung}" stroke="${rand}" stroke-width="3" stroke-linejoin="round"/>`
}

/** Alle Punkte, die gezeichnet werden: daraus wird der Bildausschnitt berechnet */
function rahmen(punkte: Punkt[], rand: number, inhalt: string): string {
  const xs = punkte.map((q) => q[0])
  const ys = punkte.map((q) => q[1])
  const x0 = Math.min(...xs) - rand
  const y0 = Math.min(...ys) - rand
  const b = Math.max(...xs) + rand - x0
  const h = Math.max(...ys) + rand - y0
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${b.toFixed(1)} ${h.toFixed(1)}" width="${Math.round(b * 2)}" height="${Math.round(h * 2)}" shape-rendering="geometricPrecision">${inhalt}</svg>`
}

const bogenPunkte = (v: Punkt, start: number, weite: number, r: number): Punkt[] => Array.from({ length: 13 }, (_, i) => hin(v, start + (weite * i) / 12, r))

interface WinkelBild {
  grad: number
  dreh: number
  l1?: number
  l2?: number
  /** Was orange leuchtet */
  markiere?: 'scheitel' | 'schenkel' | 'winkel'
  /** Beschriftete Punkte: [Buchstabe, Punkt, Richtung der Beschriftung in Grad] */
  punkte?: [string, Punkt, number][]
  r?: number
}

/** Ein Winkel: zwei Schenkel ab dem Scheitelpunkt, das Winkelfeld hell gefärbt */
function winkelTeile(v: Punkt, w: WinkelBild): { svg: string; punkte: Punkt[] } {
  const l1 = w.l1 ?? 120
  const l2 = w.l2 ?? 120
  const r = w.r ?? 34
  const e1 = hin(v, w.dreh, l1)
  const e2 = hin(v, w.dreh + w.grad, l2)
  const schenkel = (e: Punkt, farbe: string) => `<line x1="${v[0]}" y1="${v[1]}" x2="${e[0].toFixed(1)}" y2="${e[1].toFixed(1)}" stroke="${farbe}" stroke-width="${farbe === ORANGE ? 7 : 4.5}" stroke-linecap="round"/>`
  const feld = sektor(v, w.dreh, w.grad, r, w.markiere === 'winkel' ? ORANGE : ORANGE_HELL, w.markiere === 'winkel' ? ORANGE : LINIE)
  const scheitel = w.markiere === 'scheitel' ? `<circle cx="${v[0]}" cy="${v[1]}" r="9" fill="${ORANGE}" stroke="${LINIE}" stroke-width="2.5"/>` : `<circle cx="${v[0]}" cy="${v[1]}" r="4.5" fill="${LINIE}"/>`
  const beschriftung = (w.punkte ?? [])
    .map(([t, q, r]) => {
      const m = hin(q, r, 22)
      return `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="5" fill="${LINIE}"/><text x="${m[0].toFixed(1)}" y="${(m[1] + 8).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="${LINIE}">${t}</text>`
    })
    .join('')
  const svg = feld + schenkel(e1, LINIE) + schenkel(e2, w.markiere === 'schenkel' ? ORANGE : LINIE) + scheitel + beschriftung
  const extra = (w.punkte ?? []).flatMap(([, q, r]) => { const m = hin(q, r, 22); return [q, [m[0] - 10, m[1] - 12] as Punkt, [m[0] + 10, m[1] + 10] as Punkt] })
  return { svg, punkte: [v, e1, e2, ...bogenPunkte(v, w.dreh, w.grad, r), ...extra] }
}

function winkelSvg(w: WinkelBild): string {
  const t = winkelTeile([0, 0], w)
  return rahmen(t.punkte, 20, t.svg)
}

/** Zwei Winkel nebeneinander, unter jedem ein Buchstabe */
function zweiWinkelSvg(a: WinkelBild, b: WinkelBild): string {
  const ta = winkelTeile([0, 0], a)
  const ya = Math.max(...ta.punkte.map((q) => q[1]))
  const xa = Math.max(...ta.punkte.map((q) => q[0]))
  const xbMin = (() => {
    const tb0 = winkelTeile([0, 0], b)
    return Math.min(...tb0.punkte.map((q) => q[0]))
  })()
  const vb: Punkt = [xa - xbMin + 70, 0]
  const tb = winkelTeile(vb, b)
  const yb = Math.max(...tb.punkte.map((q) => q[1]))
  const mitte = (pk: Punkt[]) => (Math.min(...pk.map((q) => q[0])) + Math.max(...pk.map((q) => q[0]))) / 2
  const unten = Math.max(ya, yb) + 44
  const name = (x: number, t: string) => `<text x="${x.toFixed(1)}" y="${unten}" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="700" fill="${LINIE}">${t}</text>`
  return rahmen([...ta.punkte, ...tb.punkte, [0, unten + 6]], 20, ta.svg + tb.svg + name(mitte(ta.punkte), 'A') + name(mitte(tb.punkte), 'B'))
}

/** Uhr mit Stunden- und Minutenzeiger (volle Stunde), der kleinere Winkel zwischen den Zeigern ist hell gefärbt */
function uhrSvg(stunde: number): string {
  const v: Punkt = [0, 0]
  const R = 100
  const striche = Array.from({ length: 12 }, (_, i) => {
    const a = hin(v, 90 - 30 * i, R - 6)
    const b = hin(v, 90 - 30 * i, i % 3 === 0 ? R - 22 : R - 15)
    return `<line x1="${p(a).replace(' ', '" y1="')}" x2="${p(b).replace(' ', '" y2="')}" stroke="${LINIE}" stroke-width="${i % 3 === 0 ? 5 : 3}" stroke-linecap="round"/>`
  }).join('')
  const zahlen = Array.from({ length: 12 }, (_, i) => {
    const z = i === 0 ? 12 : i
    const q = hin(v, 90 - 30 * i, R - 38)
    return `<text x="${q[0].toFixed(1)}" y="${(q[1] + 7).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="700" fill="${LINIE}">${z}</text>`
  }).join('')
  const stundenRichtung = 90 - 30 * stunde
  const weite = 30 * Math.min(stunde, 12 - stunde)
  const start = stunde <= 6 ? stundenRichtung : 90
  const feld = sektor(v, start, weite, 30, ORANGE_HELL, LINIE)
  const zeiger = (grad: number, l: number, dicke: number) => {
    const e = hin(v, grad, l)
    return `<line x1="0" y1="0" x2="${e[0].toFixed(1)}" y2="${e[1].toFixed(1)}" stroke="${LINIE}" stroke-width="${dicke}" stroke-linecap="round"/>`
  }
  const inhalt = `<circle cx="0" cy="0" r="${R}" fill="#ffffff" stroke="${LINIE}" stroke-width="5"/>${striche}${zahlen}${feld}${zeiger(90, 82, 6)}${zeiger(stundenRichtung, 55, 9)}<circle cx="0" cy="0" r="7" fill="${LINIE}"/>`
  return rahmen([[-R, -R], [R, R]], 8, inhalt)
}

/* ---------------- Gemeinsames ---------------- */

type Art = 'spitz' | 'recht' | 'stumpf' | 'gestreckt' | 'überstumpf'
const artVon = (g: number): Art => (g < 90 ? 'spitz' : g === 90 ? 'recht' : g < 180 ? 'stumpf' : g === 180 ? 'gestreckt' : 'überstumpf')
/** «ein spitzer Winkel», «ein rechter Winkel» … */
const ART_TEXT: Record<Art, string> = {
  spitz: 'ein spitzer Winkel',
  recht: 'ein rechter Winkel',
  stumpf: 'ein stumpfer Winkel',
  gestreckt: 'ein gestreckter Winkel',
  überstumpf: 'ein überstumpfer Winkel',
}
const ART_REGEL: Record<Art, string> = {
  spitz: 'Ein spitzer Winkel ist kleiner als ein rechter Winkel, also kleiner als 90°.',
  recht: 'Ein rechter Winkel ist genau so gross wie die Ecke von einem Blatt Papier: 90°.',
  stumpf: 'Ein stumpfer Winkel ist grösser als ein rechter Winkel, aber kleiner als eine gerade Linie: zwischen 90° und 180°.',
  gestreckt: 'Bei einem gestreckten Winkel liegen beide Schenkel auf einer geraden Linie: 180°.',
  überstumpf: 'Ein überstumpfer Winkel ist grösser als eine gerade Linie, also grösser als 180°.',
}

const WINKELARTEN_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Was ist ein Winkel?', text: 'Zwei Schenkel beginnen im gleichen Punkt, dem Scheitelpunkt. Die Öffnung zwischen den Schenkeln ist der Winkel. Je weiter sich die Schenkel öffnen, desto grösser ist der Winkel.', bild: null },
    { titel: 'Die Papierecke', text: 'Die Ecke von einem Blatt Papier ist ein rechter Winkel. Er misst 90°. Mit der Papierecke kannst du jeden Winkel vergleichen.', bild: null },
    { titel: 'Kleiner oder grösser?', text: 'Ist der Winkel kleiner als die Papierecke, ist er spitz. Ist er grösser, aber die Schenkel bilden noch keine gerade Linie, ist er stumpf.', bild: null },
    { titel: 'Gerade Linie und mehr', text: 'Bilden beide Schenkel eine gerade Linie, ist der Winkel gestreckt: 180°. Ist die Öffnung noch grösser, heisst der Winkel überstumpf.', bild: null },
  ],
  merkeTitel: 'Winkelarten',
  merke: 'spitz: kleiner als 90°\nrecht: genau 90°\nstumpf: zwischen 90° und 180°\ngestreckt: genau 180°\nüberstumpf: grösser als 180°',
  merkeBild: null,
  kontrolle: 'Lege eine Papierecke an den Scheitelpunkt: Passt der Winkel hinein, ist er spitz.',
}

/** Drei falsche Arten, die zu einem typischen Fehler passen */
const FALSCHE_ARTEN: Record<Art, Art[]> = {
  spitz: ['recht', 'stumpf', 'überstumpf'],
  recht: ['spitz', 'stumpf', 'gestreckt'],
  stumpf: ['spitz', 'recht', 'überstumpf'],
  gestreckt: ['recht', 'stumpf', 'überstumpf'],
  überstumpf: ['spitz', 'stumpf', 'gestreckt'],
}

const groessenWort: Record<Art, string> = {
  spitz: 'kleiner als die Papierecke',
  recht: 'genau so gross wie die Papierecke',
  stumpf: 'grösser als die Papierecke, aber noch keine gerade Linie',
  gestreckt: 'eine gerade Linie',
  überstumpf: 'grösser als eine gerade Linie',
}

function artAntworten(richtig: Art, gemeint: string): AufgabeAntwort[] {
  const liste = [richtig, ...FALSCHE_ARTEN[richtig]]
  return liste.map((a) => ({
    text: a === 'recht' ? 'rechter Winkel' : `${a}er Winkel`,
    feedback: a === richtig ? `Richtig! ${ART_REGEL[a]}` : `Nein. ${gemeint} ist ${groessenWort[richtig]}. Darum ist es ${ART_TEXT[richtig]}.`,
  }))
}

/* ---------------- Level 1: Winkel erkennen und benennen ---------------- */

/**
 * Vorlage «Welche Winkelart ist das?» (Lernziel w1-arten, Auswahl mit 4 Antworten).
 * Ein Winkel als Bild, gedreht. Der Bogen markiert den gemeinten Winkel (auch beim rechten Winkel kein Quadrat, das würde die Antwort verraten).
 */
export function winkelArtAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const grade = [25, 35, 45, 60, 75, 80, 90, 100, 110, 125, 140, 155, 170, 180, 200, 230, 260, 290, 320]
  const drehungen = [0, 35, 110, 200, 290]
  for (const g of grade) {
    for (const d of drehungen) {
      const art = artVon(g)
      const knapp = (g >= 75 && g <= 110) || g >= 170
      const schwierigkeit: Schwierigkeit = art === 'überstumpf' || (knapp && d !== 0) ? 3 : knapp || d !== 0 ? 2 : 1
      ergebnis.push({
        id: `winkel-art-${g}-${d}`,
        vorlage: 'winkel-art',
        schwierigkeit,
        themaId,
        stufe,
        frage: 'Was für ein Winkel ist hier gefärbt?',
        bild: { svg: winkelSvg({ grad: g, dreh: d, r: g > 180 ? 26 : 36 }), alt: `Ein Winkel mit zwei Schenkeln. Der gefärbte Bogen zeigt den gemeinten Winkel.` },
        antworten: artAntworten(art, 'Der gefärbte Winkel'),
        richtig: 0,
        mischen: true,
        hinweise: ['Stell dir die Ecke von einem Blatt Papier vor. Das ist ein rechter Winkel.', art === 'überstumpf' || art === 'gestreckt' ? 'Achte auf den gefärbten Bogen: Ist er grösser als eine gerade Linie oder genau eine gerade Linie?' : 'Passt der gefärbte Winkel in die Papierecke hinein, oder ist er grösser?'],
        erklaerung: WINKELARTEN_ERKLAERUNG,
      })
    }
  }
  return ergebnis
}

/**
 * Vorlage «Winkel an der Uhr» (Lernziel w1-arten, Auswahl mit 4 Antworten).
 * Volle Stunden 1 bis 11. Gemeint ist der kleinere Winkel zwischen den Zeigern (hell gefärbt).
 */
export function winkelUhrAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const vergleich = (h: number) => {
    const g = 30 * Math.min(h, 12 - h)
    if (g === 90) return `Um ${h} Uhr zeigen die Zeiger genau wie die Ecke von einem Blatt Papier.`
    if (g === 180) return `Um 6 Uhr bilden die Zeiger eine gerade Linie.`
    return g < 90 ? `Um ${h} Uhr ist die Öffnung kleiner als um 3 Uhr. Um 3 Uhr ist es ein rechter Winkel.` : `Um ${h} Uhr ist die Öffnung grösser als um 3 Uhr, aber die Zeiger bilden noch keine gerade Linie.`
  }
  for (let h = 1; h <= 11; h++) {
    const g = 30 * Math.min(h, 12 - h)
    const art = artVon(g)
    const falsche: Art[] = art === 'spitz' ? ['recht', 'stumpf', 'gestreckt'] : art === 'stumpf' ? ['spitz', 'recht', 'gestreckt'] : art === 'recht' ? ['spitz', 'stumpf', 'gestreckt'] : ['spitz', 'recht', 'stumpf']
    ergebnis.push({
      id: `winkel-uhr-${h}`,
      vorlage: 'winkel-uhr',
      schwierigkeit: g === 90 || g === 180 || g === 30 ? 1 : g === 60 || g === 150 ? 2 : 3,
      themaId,
      stufe,
      frage: `Die Uhr zeigt ${h} Uhr. Was für einen Winkel bilden die beiden Zeiger?`,
      bild: { svg: uhrSvg(h), alt: `Eine Uhr. Der kurze Zeiger zeigt auf die ${h}, der lange Zeiger auf die 12.` },
      antworten: [art, ...falsche].map((a) => ({
        text: a === 'recht' ? 'rechter Winkel' : `${a}er Winkel`,
        feedback: a === art ? `Richtig! ${vergleich(h)}` : `Nein. ${vergleich(h)} Darum ist es ${ART_TEXT[art]}.`,
      })),
      richtig: 0,
      mischen: true,
      hinweise: ['Um 3 Uhr bilden die Zeiger einen rechten Winkel, um 6 Uhr eine gerade Linie.', `Ist die Öffnung um ${h} Uhr kleiner oder grösser als um 3 Uhr?`],
      erklaerung: WINKELARTEN_ERKLAERUNG,
    })
  }
  return ergebnis
}

const TEILE_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Der Scheitelpunkt', text: 'Jeder Winkel hat einen Punkt, an dem alles beginnt. Dieser Punkt heisst Scheitelpunkt. Er ist die Spitze vom Winkel.', bild: null },
    { titel: 'Die Schenkel', text: 'Vom Scheitelpunkt gehen zwei gerade Linien weg. Sie heissen Schenkel. Ein Winkel hat immer genau zwei Schenkel.', bild: null },
    { titel: 'Der Winkel', text: 'Die Öffnung zwischen den beiden Schenkeln ist der Winkel. Man zeigt ihn mit einem Bogen. Wie lang die Schenkel gezeichnet sind, ist egal.', bild: null },
  ],
  merkeTitel: 'Teile eines Winkels',
  merke: 'Scheitelpunkt: dort beginnen beide Schenkel.\nSchenkel: die zwei Linien.\nWinkel: die Öffnung dazwischen.\nLange Schenkel machen einen Winkel nicht grösser.',
  merkeBild: null,
  kontrolle: null,
}

/**
 * Vorlage «Teile eines Winkels» (Lernziel w1-teile).
 * A) Ein Teil leuchtet orange: Wie heisst er? (3 Antworten) B) Vier Punkte A bis D: Welcher ist der Scheitelpunkt? (4 Antworten)
 */
export function winkelTeileAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const NAMEN = { scheitel: 'der Scheitelpunkt', schenkel: 'ein Schenkel', winkel: 'der Winkel' } as const
  const ERKL = {
    scheitel: 'Der Scheitelpunkt ist der Punkt, an dem beide Schenkel beginnen.',
    schenkel: 'Ein Schenkel ist eine der beiden Linien, die vom Scheitelpunkt weggehen.',
    winkel: 'Der Winkel ist die Öffnung zwischen den beiden Schenkeln.',
  } as const
  const teile = ['scheitel', 'schenkel', 'winkel'] as const
  const grade = [40, 70, 120, 150]
  const drehungen = [0, 60, 160, 250]
  for (const teil of teile) {
    for (const g of grade) {
      for (const d of drehungen) {
        ergebnis.push({
          id: `winkel-teile-a-${teil}-${g}-${d}`,
          vorlage: 'winkel-teile',
          schwierigkeit: d === 0 ? 1 : 2,
          themaId,
          stufe,
          frage: 'Wie heisst der orange Teil?',
          bild: { svg: winkelSvg({ grad: g, dreh: d, markiere: teil }), alt: `Ein Winkel. ${teil === 'scheitel' ? 'Der Punkt, an dem beide Linien beginnen' : teil === 'schenkel' ? 'Eine der beiden Linien' : 'Die Öffnung zwischen den Linien'} ist orange.` },
          antworten: teile.map((t) => ({ text: NAMEN[t], feedback: t === teil ? `Richtig! ${ERKL[teil]}` : `Nein. ${ERKL[teil]} Orange ist also ${NAMEN[teil]}.` })),
          richtig: teile.indexOf(teil),
          mischen: true,
          hinweise: ['Ist der orange Teil ein Punkt, eine Linie oder eine Öffnung?', 'Punkt: Scheitelpunkt. Linie: Schenkel. Öffnung: Winkel.'],
          erklaerung: TEILE_ERKLAERUNG,
        })
      }
    }
  }
  // B) Welcher Punkt ist der Scheitelpunkt?
  const buchstaben = ['A', 'B', 'C', 'D']
  for (const g of [50, 80, 130]) {
    for (const d of [0, 90, 200]) {
      for (let k = 0; k < 4; k++) {
        if ((g / 10 + d / 10 + k) % 2 === 1) continue
        const v: Punkt = [0, 0]
        // Punkte: Scheitel, auf Schenkel 1, auf Schenkel 2, im Winkelfeld
        const orte: Punkt[] = [v, hin(v, d, 110), hin(v, d + g, 110), hin(v, d + g / 2, 62)]
        // Beschriftung weg von den Linien: Scheitel nach aussen, Schenkelpunkte nach aussen vom Winkel weg
        const richtung = [d + g / 2 + 180, d - 90, d + g + 90, d + g / 2]
        const namen = orte.map((_, i) => buchstaben[(i + k) % 4])
        const scheitelName = namen[0]
        const beschreibung = ['der Scheitelpunkt', 'auf einem Schenkel', 'auf dem anderen Schenkel', 'in der Öffnung, nicht auf einer Linie']
        ergebnis.push({
          id: `winkel-teile-b-${g}-${d}-${k}`,
          vorlage: 'winkel-teile',
          schwierigkeit: d === 0 ? 2 : 3,
          themaId,
          stufe,
          frage: 'Welcher Punkt ist der Scheitelpunkt?',
          bild: { svg: winkelSvg({ grad: g, dreh: d, punkte: orte.map((q, i) => [namen[i], q, richtung[i]] as [string, Punkt, number]) }), alt: 'Ein Winkel mit vier Punkten A, B, C und D.' },
          antworten: buchstaben.map((b) => {
            const i = namen.indexOf(b)
            return { text: `Punkt ${b}`, feedback: i === 0 ? `Richtig! Bei Punkt ${b} beginnen beide Schenkel.` : `Nein. Punkt ${b} liegt ${beschreibung[i]}. Der Scheitelpunkt ist Punkt ${scheitelName}: Dort beginnen beide Schenkel.` }
          }),
          richtig: buchstaben.indexOf(scheitelName),
          mischen: false,
          hinweise: ['Der Scheitelpunkt ist die Spitze vom Winkel.', 'Suche den Punkt, an dem beide Linien zusammenkommen.'],
          erklaerung: TEILE_ERKLAERUNG,
        })
      }
    }
  }
  return ergebnis
}

/**
 * Vorlage «Welcher Winkel ist grösser?» (Lernziel w1-teile, 4 Antworten in fester Reihenfolge).
 * Typischer Fehler: Wer längere Schenkel hat, sei grösser. Darum hat oft der kleinere Winkel die längeren Schenkel.
 */
export function winkelVergleichenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const faelle: { ga: number; gb: number; la: number; lb: number; s: Schwierigkeit }[] = [
    { ga: 40, gb: 80, la: 150, lb: 70, s: 2 },
    { ga: 110, gb: 60, la: 65, lb: 150, s: 2 },
    { ga: 30, gb: 50, la: 160, lb: 75, s: 3 },
    { ga: 130, gb: 100, la: 70, lb: 150, s: 3 },
    { ga: 60, gb: 60, la: 150, lb: 70, s: 3 },
    { ga: 90, gb: 90, la: 70, lb: 140, s: 3 },
    { ga: 45, gb: 120, la: 110, lb: 110, s: 1 },
    { ga: 140, gb: 70, la: 110, lb: 110, s: 1 },
    { ga: 50, gb: 50, la: 110, lb: 110, s: 1 },
  ]
  const drehungen: [number, number][] = [[0, 0], [20, 60], [90, 10]]
  faelle.forEach((f, i) => {
    drehungen.forEach(([da, db], j) => {
      const richtig = f.ga > f.gb ? 0 : f.ga < f.gb ? 1 : 2
      const lang = f.la > f.lb ? 'A' : f.lb > f.la ? 'B' : null
      const satz = richtig === 2 ? 'Beide Winkel sind gleich weit geöffnet.' : `Winkel ${richtig === 0 ? 'A' : 'B'} ist weiter geöffnet.`
      const lange = lang ? ` Winkel ${lang} hat nur längere Schenkel. Das macht ihn nicht grösser.` : ''
      ergebnis.push({
        id: `winkel-vergleichen-${i}-${j}`,
        vorlage: 'winkel-vergleichen',
        schwierigkeit: f.s,
        themaId,
        stufe,
        frage: 'Welcher Winkel ist grösser?',
        bild: { svg: zweiWinkelSvg({ grad: f.ga, dreh: da, l1: f.la, l2: f.la, r: 30 }, { grad: f.gb, dreh: db, l1: f.lb, l2: f.lb, r: 30 }), alt: 'Zwei Winkel A und B nebeneinander, mit verschieden langen Schenkeln.' },
        antworten: [
          { text: 'Winkel A', feedback: richtig === 0 ? `Richtig! ${satz}` : `Nein. ${satz}${lange}` },
          { text: 'Winkel B', feedback: richtig === 1 ? `Richtig! ${satz}` : `Nein. ${satz}${lange}` },
          { text: 'Beide sind gleich gross', feedback: richtig === 2 ? `Richtig! ${satz}${lange}` : `Nein. ${satz}` },
          { text: 'Das kann man nicht sagen', feedback: `Doch, das kann man sehen. ${satz}${lange}` },
        ],
        richtig,
        mischen: false,
        hinweise: ['Schau nur auf die Öffnung zwischen den Schenkeln, nicht auf ihre Länge.', 'Stell dir vor, du schiebst die beiden Winkel aufeinander. Welche Öffnung ist weiter?'],
        erklaerung: TEILE_ERKLAERUNG,
      })
    })
  })
  return ergebnis
}

/* ---------------- Level 2: Winkel schätzen und messen ---------------- */

/**
 * Geodreieck (halber Kreis) mit zwei Skalen und einem Winkel, dessen Scheitel im Nullpunkt liegt.
 * «links» = der erste Schenkel zeigt nach links (dann gilt die innere Skala).
 */
function geodreieckSvg(g: number, links: boolean): string {
  const v: Punkt = [0, 0]
  const R = 200
  const teile: string[] = [`<path d="M${-R} 0 A${R} ${R} 0 0 1 ${R} 0 Z" fill="#dbeafe" fill-opacity="0.75" stroke="#5b7aa8" stroke-width="2.5"/>`]
  for (let t = 0; t <= 180; t += 5) {
    const lang = t % 10 === 0
    const a = hin(v, t, R)
    const b = hin(v, t, R - (lang ? 16 : 9))
    teile.push(`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="#5b7aa8" stroke-width="${lang ? 2 : 1.2}"/>`)
    if (lang) {
      // Zahlen aufrecht, damit Kinder sie gut lesen; bei 0 und 180 etwas über die Grundlinie
      const hoch = t === 0 || t === 180 ? -12 : 0
      const aussen = hin(v, t, R - 34)
      const innen = hin(v, t, R - 62)
      teile.push(`<text x="${aussen[0].toFixed(1)}" y="${(aussen[1] + hoch).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="15" font-weight="700" fill="${LINIE}">${t}</text>`)
      teile.push(`<text x="${innen[0].toFixed(1)}" y="${(innen[1] + hoch).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="13" font-weight="600" fill="#5b7aa8">${180 - t}</text>`)
    }
  }
  const start = links ? 180 - g : 0
  const e1 = hin(v, links ? 180 : 0, R + 24)
  const e2 = hin(v, links ? 180 - g : g, R + 24)
  teile.push(sektor(v, start, g, 30, ORANGE_HELL, LINIE))
  for (const e of [e1, e2]) teile.push(`<line x1="0" y1="0" x2="${e[0].toFixed(1)}" y2="${e[1].toFixed(1)}" stroke="${LINIE}" stroke-width="4" stroke-linecap="round"/>`)
  teile.push(`<circle cx="0" cy="0" r="5" fill="${LINIE}"/>`)
  return rahmen([[-R - 24, 0], [R + 24, 0], [0, -R], e2, [0, 12]], 12, teile.join(''))
}

const MESSEN_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Zwei Skalen', text: 'Auf dem Geodreieck stehen zwei Reihen mit Zahlen von 0 bis 180. Die eine zählt von rechts nach links, die andere von links nach rechts.', bild: null },
    { titel: 'Richtig anlegen', text: 'Die Mitte vom Geodreieck liegt genau auf dem Scheitelpunkt. Ein Schenkel liegt auf der Linie, wo die 0 steht.', bild: null },
    { titel: 'Welche Skala?', text: 'Nimm die Skala, die bei diesem Schenkel mit 0 beginnt. Zähle von 0 aus weiter bis zum anderen Schenkel.', bild: null },
    { titel: 'Prüfen', text: 'Ein spitzer Winkel hat weniger als 90°. Ein stumpfer Winkel hat mehr als 90°. So merkst du, ob du die richtige Skala genommen hast.', bild: null },
  ],
  merkeTitel: 'Winkel messen',
  merke: 'Mitte auf den Scheitelpunkt.\nEin Schenkel auf die 0.\nAuf der Skala ablesen, die bei diesem Schenkel mit 0 beginnt.',
  merkeBild: null,
  kontrolle: 'Spitzer Winkel: weniger als 90°. Stumpfer Winkel: mehr als 90°.',
}

/**
 * Vorlage «Winkel am Geodreieck ablesen» (Lernziel w2-messen, Zahl eintippen).
 * Typischer Fehler: an der falschen Skala ablesen (180 − g).
 */
export function winkelMessenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let g = 15; g <= 165; g += 5) {
    for (const links of [false, true]) {
      if (g % 10 !== 0 && (g + (links ? 5 : 0)) % 20 === 15) continue
      const skala = links ? 'innere' : 'äussere'
      const weg = `Der erste Schenkel liegt ${links ? 'links' : 'rechts'} auf der 0 der ${skala}n Skala. Auf dieser Skala zeigt der andere Schenkel auf ${g}. Der Winkel misst ${g}°.`
      const art = artVon(g)
      ergebnis.push({
        id: `winkel-messen-${g}-${links ? 'l' : 'r'}`,
        vorlage: 'winkel-messen',
        schwierigkeit: g % 10 !== 0 ? 3 : links ? 2 : 1,
        themaId,
        stufe,
        frage: 'Wie gross ist der gefärbte Winkel? Lies am Geodreieck ab.',
        bild: { breit: true, svg: geodreieckSvg(g, links), alt: `Ein Geodreieck liegt auf einem Winkel. Der erste Schenkel zeigt nach ${links ? 'links' : 'rechts'}.` },
        antworten: [{ text: `${g}°`, feedback: `Richtig! ${weg}` }],
        richtig: 0,
        mischen: false,
        zahl: {
          wert: g,
          gesamt: -1,
          nenner: -1,
          restZahl: -1,
          etikett: 'Grad:',
          stellen: 3,
          weg,
          rueck: { gesamt: '', nenner: '', rest: '', sonst: `Das stimmt noch nicht. Der Winkel ist ${art === 'recht' ? 'genau ein rechter Winkel' : ART_TEXT[art]}. Zähle auf der Skala, die beim ersten Schenkel mit 0 beginnt.` },
          fehler: g === 90 ? [] : [{ wert: 180 - g, text: `Du hast auf der falschen Skala abgelesen. Der Winkel ist ${ART_TEXT[art]}, also ${g < 90 ? 'weniger' : 'mehr'} als 90°. Nimm die Skala, die beim ${links ? 'linken' : 'rechten'} Schenkel mit 0 beginnt.` }],
        },
        hinweise: [`Der erste Schenkel liegt ${links ? 'links' : 'rechts'}. Welche Skala hat dort die 0?`, `Der Winkel ist ${ART_TEXT[art]}. Die Zahl ist also ${g < 90 ? 'kleiner' : g > 90 ? 'grösser' : 'genau'} ${g === 90 ? '90' : 'als 90'}.`],
        erklaerung: MESSEN_ERKLAERUNG,
      })
    }
  }
  return ergebnis
}

const UEBERSTUMPF_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Ein ganzer Kreis', text: 'Dreht sich ein Schenkel einmal ganz herum, sind das 360°. Das ist ein Vollwinkel.', bild: null },
    { titel: 'Zwei Winkel zusammen', text: 'Zwei Schenkel teilen den ganzen Kreis in zwei Winkel: einen kleinen und einen grossen. Zusammen sind sie immer 360°.', bild: null },
    { titel: 'Den grossen Winkel finden', text: 'Das Geodreieck misst nur bis 180°. Darum misst du den kleinen Winkel. Dann rechnest du 360° minus den kleinen Winkel.', bild: null },
  ],
  merkeTitel: 'Überstumpfe Winkel',
  merke: 'Kleiner Winkel + grosser Winkel = 360°.\nGrosser Winkel = 360° − kleiner Winkel.',
  merkeBild: null,
  kontrolle: 'Ein überstumpfer Winkel ist immer grösser als 180°.',
}

/** Bild: überstumpfer Winkel gefärbt, der kleine Winkel mit seiner Gradzahl beschriftet */
function ueberstumpfSvg(klein: number, dreh: number): string {
  const v: Punkt = [0, 0]
  const e1 = hin(v, dreh, 120)
  const e2 = hin(v, dreh + klein, 120)
  const gross = sektor(v, dreh + klein, 360 - klein, 34, ORANGE_HELL, LINIE)
  const kleinBogen = sektor(v, dreh, klein, 48, 'none', '#5b7aa8')
  const t = hin(v, dreh + klein / 2, 74)
  const text = `<text x="${t[0].toFixed(1)}" y="${(t[1] + 7).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="700" fill="#2f5c9e">${klein}°</text>`
  const linie = (e: Punkt) => `<line x1="0" y1="0" x2="${e[0].toFixed(1)}" y2="${e[1].toFixed(1)}" stroke="${LINIE}" stroke-width="4.5" stroke-linecap="round"/>`
  return rahmen([v, e1, e2, hin(v, dreh + klein / 2, 96), ...bogenPunkte(v, dreh + klein, 360 - klein, 34)], 20, gross + kleinBogen + linie(e1) + linie(e2) + text + `<circle cx="0" cy="0" r="4.5" fill="${LINIE}"/>`)
}

/**
 * Vorlage «Überstumpfen Winkel berechnen» (Lernziel w2-messen, Zahl eintippen).
 * Der kleine Winkel ist angeschrieben, gesucht ist der grosse (gefärbte). Typische Fehler: 180 − klein, den kleinen Winkel abschreiben.
 */
export function winkelUeberstumpfAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const kleine = [30, 40, 45, 60, 70, 80, 90, 100, 110, 120, 135, 150, 160]
  kleine.forEach((k, i) => {
    const dreh = [0, 50, 120, 200, 300][i % 5]
    const g = 360 - k
    const weg = `Zusammen sind die beiden Winkel 360°. Also: 360° − ${k}° = ${g}°.`
    ergebnis.push({
      id: `winkel-ueberstumpf-${k}`,
      vorlage: 'winkel-ueberstumpf',
      schwierigkeit: k % 10 === 0 && k <= 90 ? 1 : k % 10 === 0 ? 2 : 3,
      themaId,
      stufe,
      frage: `Der kleine Winkel misst ${k}°. Wie gross ist der gefärbte Winkel?`,
      bild: { svg: ueberstumpfSvg(k, dreh), alt: `Zwei Schenkel. Der kleine Winkel ist mit ${k} Grad beschriftet, der grosse Winkel aussen herum ist gefärbt.` },
      antworten: [{ text: `${g}°`, feedback: `Richtig! ${weg}` }],
      richtig: 0,
      mischen: false,
      zahl: {
        wert: g,
        gesamt: -1,
        nenner: -1,
        restZahl: -1,
        etikett: 'Grad:',
        stellen: 3,
        weg,
        rueck: { gesamt: '', nenner: '', rest: '', sonst: 'Das stimmt noch nicht. Der gefärbte Winkel ist überstumpf, also grösser als 180°.' },
        fehler: [
          { wert: k, text: `${k}° ist der kleine Winkel. Gesucht ist der grosse, gefärbte Winkel aussen herum.` },
          ...(k === 90 ? [] : [{ wert: 180 - k, text: 'Du hast mit 180° gerechnet. Ein ganzer Kreis hat aber 360°.' }]),
        ],
      },
      hinweise: ['Beide Winkel zusammen bilden einen ganzen Kreis: 360°.', `Rechne 360° − ${k}°.`],
      erklaerung: UEBERSTUMPF_ERKLAERUNG,
    })
  })
  return ergebnis
}

const SCHAETZEN_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Feste Winkel als Hilfe', text: 'Diese Winkel kennst du schon: Die Papierecke hat 90°. Eine gerade Linie hat 180°. Ein ganzer Kreis hat 360°.', bild: null },
    { titel: 'Die Hälfte der Papierecke', text: 'Faltest du die Papierecke in der Mitte, entsteht ein Winkel von 45°.', bild: null },
    { titel: 'So schätzt du', text: 'Vergleiche zuerst: Ist der Winkel kleiner oder grösser als 90°? Ist er kleiner oder grösser als 180°? Dann suchst du die Zahl, die am besten passt.', bild: null },
  ],
  merkeTitel: 'Winkel schätzen',
  merke: '45°: halbe Papierecke\n90°: Papierecke\n180°: gerade Linie\n360°: ganzer Kreis',
  merkeBild: null,
  kontrolle: null,
}

/**
 * Vorlage «Winkel schätzen» (Lernziel w2-schaetzen, Auswahl mit 4 Antworten).
 * Die falschen Antworten: der Winkel vom anderen Schenkel aus (180 − g), die falsche Winkelart, zu grob geschätzt.
 */
export function winkelSchaetzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const grade = [20, 30, 45, 60, 80, 100, 120, 135, 150, 170, 210, 240, 270, 300]
  const drehungen = [0, 40, 150, 260]
  for (const g of grade) {
    for (const d of drehungen) {
      const art = artVon(g)
      const kandidaten = [180 - g, g + 40, g - 40, 360 - g, g + 70, g - 70, 90, 180]
      const falsch: number[] = []
      for (const c of kandidaten) {
        if (falsch.length === 3) break
        if (c < 10 || c > 350 || [g, ...falsch].some((x) => Math.abs(x - c) < 25)) continue
        falsch.push(c)
      }
      const text = (x: number) => `etwa ${x}°`
      ergebnis.push({
        id: `winkel-schaetzen-${g}-${d}`,
        vorlage: 'winkel-schaetzen',
        schwierigkeit: [45, 90, 180, 270].includes(g) ? 1 : g < 180 ? 2 : 3,
        themaId,
        stufe,
        frage: 'Wie gross ist der gefärbte Winkel ungefähr?',
        bild: { svg: winkelSvg({ grad: g, dreh: d, r: g > 180 ? 28 : 36 }), alt: 'Ein Winkel mit zwei Schenkeln. Der gefärbte Bogen zeigt den gemeinten Winkel.' },
        antworten: [
          { text: text(g), feedback: `Richtig! Der Winkel ist ${ART_TEXT[art]} und misst etwa ${g}°.` },
          ...falsch.map((x) => ({
            text: text(x),
            feedback: artVon(x) !== art
              ? `Nein. ${x}° wäre ${ART_TEXT[artVon(x)]}. Der gefärbte Winkel ist aber ${ART_TEXT[art]}. Er misst etwa ${g}°.`
              : `Nein. Die Winkelart stimmt, aber ${x}° ist ${x > g ? 'zu gross' : 'zu klein'}. Der gefärbte Winkel misst etwa ${g}°.`,
          })),
        ],
        richtig: 0,
        mischen: true,
        hinweise: ['Ist der Winkel kleiner oder grösser als die Papierecke (90°)? Und als eine gerade Linie (180°)?', g < 90 ? 'Vergleiche mit der halben Papierecke: 45°.' : g < 180 ? 'Wie viel grösser als die Papierecke ist der Winkel ungefähr?' : 'Wie viel grösser als eine gerade Linie (180°) ist der Winkel ungefähr?'],
        erklaerung: SCHAETZEN_ERKLAERUNG,
      })
    }
  }
  return ergebnis
}

/** Uhr nur mit dem Minutenzeiger: er startet bei der 12 (gestrichelt) und ist um «minuten» weitergelaufen */
function minutenSvg(minuten: number): string {
  const v: Punkt = [0, 0]
  const R = 100
  const striche = Array.from({ length: 60 }, (_, i) => {
    const gross = i % 5 === 0
    const a = hin(v, 90 - 6 * i, R - 6)
    const b = hin(v, 90 - 6 * i, R - (gross ? 18 : 11))
    return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${LINIE}" stroke-width="${gross ? 3.5 : 1.5}" stroke-linecap="round"/>`
  }).join('')
  const zahlen = Array.from({ length: 12 }, (_, i) => {
    const q = hin(v, 90 - 30 * i, R - 34)
    return `<text x="${q[0].toFixed(1)}" y="${(q[1] + 7).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="700" fill="${LINIE}">${i === 0 ? 12 : i}</text>`
  }).join('')
  const ziel = 90 - 6 * minuten
  const feld = sektor(v, ziel, 6 * minuten, 30, ORANGE_HELL, LINIE)
  const e0 = hin(v, 90, 80)
  const e1 = hin(v, ziel, 80)
  const inhalt = `<circle cx="0" cy="0" r="${R}" fill="#ffffff" stroke="${LINIE}" stroke-width="5"/>${striche}${zahlen}${feld}<line x1="0" y1="0" x2="${e0[0].toFixed(1)}" y2="${e0[1].toFixed(1)}" stroke="#8a97ab" stroke-width="5" stroke-dasharray="8 7" stroke-linecap="round"/><line x1="0" y1="0" x2="${e1[0].toFixed(1)}" y2="${e1[1].toFixed(1)}" stroke="${LINIE}" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="0" r="7" fill="${LINIE}"/>`
  return rahmen([[-R, -R], [R, R]], 8, inhalt)
}

const UHR_GRAD_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Die Uhr ist ein Kreis', text: 'Ein Zeiger, der einmal ganz herum läuft, dreht sich um 360°.', bild: null },
    { titel: 'Von Zahl zu Zahl', text: 'Auf der Uhr stehen 12 Zahlen. 360° : 12 = 30°. Von einer Zahl zur nächsten sind es also 30°.', bild: null },
    { titel: 'Von Minute zu Minute', text: 'Eine Stunde hat 60 Minuten. 360° : 60 = 6°. In einer Minute dreht sich der Minutenzeiger um 6°.', bild: null },
  ],
  merkeTitel: 'Winkel an der Uhr',
  merke: 'Von Zahl zu Zahl: 30°.\nIn 1 Minute dreht sich der Minutenzeiger um 6°.',
  merkeBild: null,
  kontrolle: 'Um 3 Uhr sind es 90°, um 6 Uhr 180°.',
}

/**
 * Vorlage «Grad an der Uhr» (Lernziel w2-schaetzen, Zahl eintippen).
 * A) Volle Stunden: Winkel zwischen den Zeigern (der kleinere). B) Um wie viel Grad dreht sich der Minutenzeiger in m Minuten?
 */
export function winkelUhrGradAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const zahl = (wert: number, weg: string, sonst: string, fehler: { wert: number; text: string }[]) => ({
    wert, gesamt: -1, nenner: -1, restZahl: -1, etikett: 'Grad:', stellen: 3, weg,
    rueck: { gesamt: '', nenner: '', rest: '', sonst },
    fehler: fehler.filter((f) => f.wert !== wert),
  })
  for (let h = 1; h <= 11; h++) {
    const schritte = Math.min(h, 12 - h)
    const g = 30 * schritte
    const weg = `Zwischen den Zeigern liegen ${schritte} ${schritte === 1 ? 'Abstand' : 'Abstände'} von Zahl zu Zahl. ${schritte} · 30° = ${g}°.`
    ergebnis.push({
      id: `winkel-uhr-grad-h${h}`,
      vorlage: 'winkel-uhr-grad',
      schwierigkeit: h === 3 || h === 6 || h === 9 ? 1 : 2,
      themaId,
      stufe,
      frage: `Die Uhr zeigt ${h} Uhr. Wie gross ist der gefärbte Winkel zwischen den Zeigern?`,
      bild: { svg: uhrSvg(h), alt: `Eine Uhr. Der kurze Zeiger zeigt auf die ${h}, der lange Zeiger auf die 12.` },
      antworten: [{ text: `${g}°`, feedback: `Richtig! ${weg}` }],
      richtig: 0,
      mischen: false,
      zahl: zahl(g, weg, 'Das stimmt noch nicht. Zähle die Abstände von Zahl zu Zahl. Jeder Abstand ist 30°.', [
        { wert: schritte, text: `${schritte} ist die Zahl der Abstände. Jeder Abstand ist aber 30°.` },
        { wert: 360 - g, text: 'Das ist der grosse Winkel aussen herum. Gesucht ist der kleine, gefärbte Winkel.' },
        { wert: 5 * schritte, text: 'Du hast mit 5 gerechnet, wie bei den Minuten. Von Zahl zu Zahl sind es aber 30°.' },
      ]),
      hinweise: ['Von einer Zahl zur nächsten sind es 30°.', `Zähle die Abstände zwischen den Zeigern. Dann rechne mal 30°.`],
      erklaerung: UHR_GRAD_ERKLAERUNG,
    })
  }
  for (const m of [5, 10, 15, 20, 25, 30, 40, 45, 50]) {
    const g = 6 * m
    const weg = `In 1 Minute dreht sich der Minutenzeiger um 6°. ${m} · 6° = ${g}°.`
    ergebnis.push({
      id: `winkel-uhr-grad-m${m}`,
      vorlage: 'winkel-uhr-grad',
      schwierigkeit: m === 15 || m === 30 ? 1 : m % 15 === 0 || m === 10 || m === 20 ? 2 : 3,
      themaId,
      stufe,
      frage: `Der Minutenzeiger läuft ${m} Minuten weiter. Um wie viel Grad dreht er sich?`,
      bild: { svg: minutenSvg(m), alt: `Eine Uhr. Gestrichelt: der Minutenzeiger am Anfang bei der 12. Durchgezogen: der Minutenzeiger ${m} Minuten später.` },
      antworten: [{ text: `${g}°`, feedback: `Richtig! ${weg}` }],
      richtig: 0,
      mischen: false,
      zahl: zahl(g, weg, 'Das stimmt noch nicht. Ein ganzer Kreis hat 360°, und eine Stunde hat 60 Minuten.', [
        { wert: m, text: `${m} ist die Zahl der Minuten. Gesucht sind die Grad: Jede Minute sind 6°.` },
        { wert: 30 * m, text: 'Du hast mit 30° gerechnet. 30° sind es von Zahl zu Zahl, also für 5 Minuten. Für 1 Minute sind es 6°.' },
        { wert: 360 - g, text: 'Das ist der Rest bis zum ganzen Kreis. Gesucht ist der gefärbte Winkel.' },
      ]),
      hinweise: ['Von Zahl zu Zahl sind es 5 Minuten und 30°.', `Rechne: In 1 Minute sind es 6°. Wie viel ist ${m} · 6°?`],
      erklaerung: UHR_GRAD_ERKLAERUNG,
    })
  }
  return ergebnis
}

/* ---------------- Level 3: Winkel an Geraden ---------------- */

const BLAU = '#2f5c9e'
const BLAU_HELL = '#dbeafe'

interface Sektor { start: number; weite: number; art: 'gegeben' | 'gesucht'; text: string }

/** Strahlen ab einem Punkt (Richtungen in Grad) und gefärbte Winkel mit Beschriftung */
function strahlenSvg(richtungen: number[], sektoren: Sektor[]): string {
  const v: Punkt = [0, 0]
  const L = 130
  const teile: string[] = []
  const punkte: Punkt[] = [v]
  for (const s of sektoren) {
    const r = s.weite < 40 ? 46 : 36
    teile.push(sektor(v, s.start, s.weite, r, s.art === 'gesucht' ? ORANGE_HELL : BLAU_HELL, s.art === 'gesucht' ? LINIE : BLAU))
    const abstand = s.weite < 40 ? 78 : s.weite < 70 ? 66 : 58
    const t = hin(v, s.start + s.weite / 2, abstand)
    teile.push(`<text x="${t[0].toFixed(1)}" y="${(t[1] + 7).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="700" fill="${s.art === 'gesucht' ? '#9a5b00' : BLAU}">${s.text}</text>`)
    punkte.push([t[0] - 24, t[1] - 14], [t[0] + 24, t[1] + 12])
  }
  for (const d of richtungen) {
    const e = hin(v, d, L)
    punkte.push(e)
    teile.push(`<line x1="0" y1="0" x2="${e[0].toFixed(1)}" y2="${e[1].toFixed(1)}" stroke="${LINIE}" stroke-width="4.5" stroke-linecap="round"/>`)
  }
  teile.push(`<circle cx="0" cy="0" r="4.5" fill="${LINIE}"/>`)
  return rahmen(punkte, 18, teile.join(''))
}

const NEBEN_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Eine gerade Linie', text: 'Eine gerade Linie ist ein gestreckter Winkel. Er misst 180°.', bild: null },
    { titel: 'Ein Strahl teilt ihn', text: 'Geht vom Punkt auf der Linie ein Strahl weg, entstehen zwei Winkel. Sie liegen nebeneinander und heissen Nebenwinkel.', bild: null },
    { titel: 'Zusammen 180°', text: 'Die beiden Nebenwinkel füllen zusammen die gerade Linie. Darum sind sie zusammen immer 180°. Den fehlenden Winkel findest du mit 180° minus den bekannten Winkel.', bild: null },
  ],
  merkeTitel: 'Nebenwinkel',
  merke: 'Nebenwinkel sind zusammen 180°.\nFehlender Winkel = 180° − bekannter Winkel.',
  merkeBild: null,
  kontrolle: 'Rechne zur Probe: Beide Winkel zusammen müssen 180° geben.',
}

const zahlFeld = (wert: number, weg: string, sonst: string, fehler: { wert: number; text: string }[]) => ({
  wert, gesamt: -1, nenner: -1, restZahl: -1, etikett: 'Grad:', stellen: 3, weg,
  rueck: { gesamt: '', nenner: '', rest: '', sonst },
  fehler: fehler.filter((f, i, alle) => f.wert !== wert && f.wert > 0 && alle.findIndex((x) => x.wert === f.wert) === i),
})

/**
 * Vorlage «Nebenwinkel berechnen» (Lernziel w3-neben, Zahl eintippen).
 * Eine gerade Linie, ein Strahl. Ein Winkel ist angeschrieben, der andere gesucht.
 * Typische Fehler: mit 360° gerechnet, mit 90° gerechnet, den bekannten Winkel abgeschrieben.
 */
export function nebenwinkelAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let a = 20; a <= 160; a += 5) {
    for (const d of [0, 30, 160]) {
      if ((a / 5 + d / 10) % 2 === 1) continue
      const b = 180 - a
      const gegebenLinks = (a + d) % 4 === 0
      // Linie von d bis d+180, Strahl bei d+a (gegeben rechts) oder d+b (gegeben links)
      const strahl = gegebenLinks ? d + b : d + a
      const sektoren: Sektor[] = gegebenLinks
        ? [{ start: d, weite: b, art: 'gesucht', text: '?' }, { start: d + b, weite: a, art: 'gegeben', text: `${a}°` }]
        : [{ start: d, weite: a, art: 'gegeben', text: `${a}°` }, { start: d + a, weite: b, art: 'gesucht', text: '?' }]
      const weg = `Beide Winkel zusammen sind eine gerade Linie: 180°. 180° − ${a}° = ${b}°.`
      ergebnis.push({
        id: `nebenwinkel-${a}-${d}`,
        vorlage: 'nebenwinkel',
        schwierigkeit: a % 10 === 0 && d === 0 ? 1 : a % 10 === 0 ? 2 : 3,
        themaId,
        stufe,
        frage: `Ein Winkel misst ${a}°. Wie gross ist der gefärbte Nebenwinkel?`,
        bild: { svg: strahlenSvg([d, d + 180, strahl], sektoren), alt: `Eine gerade Linie und ein Strahl. Ein Winkel ist mit ${a} Grad beschriftet, der andere hat ein Fragezeichen.` },
        antworten: [{ text: `${b}°`, feedback: `Richtig! ${weg}` }],
        richtig: 0,
        mischen: false,
        zahl: zahlFeld(b, weg, `Das stimmt noch nicht. Beide Winkel zusammen müssen 180° geben.`, [
          { wert: 360 - a, text: 'Du hast mit 360° gerechnet. Die beiden Winkel liegen aber an einer geraden Linie: zusammen 180°.' },
          { wert: Math.abs(90 - a), text: 'Du hast mit 90° gerechnet. Die beiden Winkel bilden zusammen eine gerade Linie, also 180°.' },
          { wert: a, text: `${a}° ist der bekannte Winkel. Gesucht ist der andere, gefärbte Winkel.` },
        ]),
        hinweise: ['Die beiden Winkel liegen an einer geraden Linie. Wie viel Grad hat eine gerade Linie?', `Rechne 180° − ${a}°.`],
        erklaerung: NEBEN_ERKLAERUNG,
      })
    }
  }
  return ergebnis
}

const VOLL_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Rund um einen Punkt', text: 'Gehen von einem Punkt mehrere Strahlen weg, entstehen mehrere Winkel. Zusammen füllen sie einen ganzen Kreis.', bild: null },
    { titel: 'Zusammen 360°', text: 'Ein ganzer Kreis hat 360°. Alle Winkel rund um den Punkt sind zusammen also 360°.', bild: null },
    { titel: 'Den fehlenden Winkel finden', text: 'Zähle zuerst die bekannten Winkel zusammen. Rechne dann 360° minus diese Summe.', bild: null },
  ],
  merkeTitel: 'Vollwinkel',
  merke: 'Alle Winkel rund um einen Punkt sind zusammen 360°.',
  merkeBild: null,
  kontrolle: 'Zähle zur Probe alle Winkel zusammen: Es müssen 360° sein.',
}

/**
 * Vorlage «Winkel rund um einen Punkt» (Lernziel w3-neben, Zahl eintippen).
 * 3 oder 4 Winkel um einen Punkt, einer fehlt. Typische Fehler: mit 180° gerechnet, die Summe der bekannten Winkel eingetippt.
 */
export function vollwinkelAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const saetze: number[][] = [
    [120, 100], [150, 90], [90, 90], [130, 110], [100, 140], [160, 80], [110, 125], [95, 145],
    [90, 80, 110], [100, 60, 120], [70, 90, 85], [120, 45, 90], [60, 100, 75], [80, 80, 80], [110, 55, 95], [45, 135, 90],
  ]
  saetze.forEach((bekannt, i) => {
    const summe = bekannt.reduce((x, y) => x + y, 0)
    const fehlt = 360 - summe
    const dreh = [0, 70, 200, 300][i % 4]
    const position = i % (bekannt.length + 1)
    const alle = [...bekannt.slice(0, position), fehlt, ...bekannt.slice(position)]
    const sektoren: Sektor[] = []
    const richtungen: number[] = []
    let start = dreh
    alle.forEach((w, j) => {
      richtungen.push(start)
      sektoren.push({ start, weite: w, art: j === position ? 'gesucht' : 'gegeben', text: j === position ? '?' : `${w}°` })
      start += w
    })
    const plus = bekannt.map((x) => `${x}°`).join(' + ')
    const weg = `Alle Winkel zusammen sind 360°. ${plus} = ${summe}°. 360° − ${summe}° = ${fehlt}°.`
    ergebnis.push({
      id: `vollwinkel-${i}`,
      vorlage: 'vollwinkel',
      schwierigkeit: bekannt.length === 2 && bekannt.every((x) => x % 10 === 0) ? 1 : bekannt.length === 2 ? 2 : 3,
      themaId,
      stufe,
      frage: 'Wie gross ist der gefärbte Winkel?',
      bild: { svg: strahlenSvg(richtungen, sektoren), alt: `${alle.length} Winkel rund um einen Punkt. Bekannt sind ${bekannt.map((x) => `${x} Grad`).join(', ')}. Ein Winkel hat ein Fragezeichen.` },
      antworten: [{ text: `${fehlt}°`, feedback: `Richtig! ${weg}` }],
      richtig: 0,
      mischen: false,
      zahl: zahlFeld(fehlt, weg, 'Das stimmt noch nicht. Alle Winkel rund um den Punkt müssen zusammen 360° geben.', [
        { wert: summe, text: `${summe}° sind die bekannten Winkel zusammen. Gesucht ist, was bis 360° noch fehlt.` },
        ...(summe < 180 ? [{ wert: 180 - summe, text: 'Du hast mit 180° gerechnet. Die Winkel liegen aber rund um einen Punkt: zusammen 360°.' }] : []),
      ]),
      hinweise: ['Alle Winkel rund um einen Punkt sind zusammen 360°.', `Zähle zuerst zusammen: ${plus}. Was fehlt noch bis 360°?`],
      erklaerung: VOLL_ERKLAERUNG,
    })
  })
  return ergebnis
}

const SCHEITEL_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Zwei Geraden kreuzen sich', text: 'Kreuzen sich zwei Geraden, entstehen vier Winkel. Je zwei liegen einander gegenüber.', bild: null },
    { titel: 'Gegenüber: gleich gross', text: 'Winkel, die einander gegenüberliegen, heissen Scheitelwinkel. Sie sind immer gleich gross.', bild: null },
    { titel: 'Nebeneinander: zusammen 180°', text: 'Winkel, die nebeneinander an einer Geraden liegen, heissen Nebenwinkel. Sie sind zusammen 180°.', bild: null },
  ],
  merkeTitel: 'Scheitelwinkel und Nebenwinkel',
  merke: 'Scheitelwinkel (gegenüber): gleich gross.\nNebenwinkel (nebeneinander): zusammen 180°.',
  merkeBild: null,
  kontrolle: 'Alle vier Winkel zusammen sind 360°.',
}

/** Vier Winkel an zwei sich kreuzenden Geraden: Sektor i (0 bis 3), beginnend bei Richtung d */
const kreuzSektor = (d: number, a: number, i: number): { start: number; weite: number } => {
  const starts = [d, d + a, d + 180, d + 180 + a]
  return { start: starts[i], weite: i % 2 === 0 ? a : 180 - a }
}

/**
 * Vorlage «Winkel an zwei Geraden berechnen» (Lernziel w3-scheitel, Zahl eintippen).
 * Ein Winkel ist bekannt, gesucht ist der gegenüberliegende (gleich gross) oder ein danebenliegender (180° − a).
 */
export function scheitelwinkelAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (const a of [30, 40, 50, 55, 60, 65, 70, 75, 80, 100, 110, 120, 125, 135, 140, 150]) {
    for (const [gesucht, d] of [[2, 10], [1, 0], [3, 30], [2, 100]] as [number, number][]) {
      const gegeben = (a + d) % 20 === 0 ? 1 : 0
      const wertVon = (i: number) => (i % 2 === 0 ? a : 180 - a)
      const g0 = wertVon(gegeben)
      const ziel = (gegeben + gesucht) % 4
      const w = wertVon(ziel)
      const gegenueber = (ziel - gegeben + 4) % 4 === 2
      const weg = gegenueber ? `Die beiden Winkel liegen einander gegenüber. Scheitelwinkel sind gleich gross: ${w}°.` : `Die beiden Winkel liegen nebeneinander an einer Geraden. 180° − ${g0}° = ${w}°.`
      const s0 = kreuzSektor(d, a, gegeben)
      const s1 = kreuzSektor(d, a, ziel)
      ergebnis.push({
        id: `scheitelwinkel-${a}-${gesucht}-${d}`,
        vorlage: 'scheitelwinkel',
        schwierigkeit: gegenueber ? 1 : a % 10 === 0 ? 2 : 3,
        themaId,
        stufe,
        frage: 'Zwei Geraden kreuzen sich. Wie gross ist der gefärbte Winkel?',
        bild: { svg: strahlenSvg([d, d + a, d + 180, d + 180 + a], [{ ...s0, art: 'gegeben', text: `${g0}°` }, { ...s1, art: 'gesucht', text: '?' }]), alt: `Zwei Geraden kreuzen sich. Ein Winkel ist mit ${g0} Grad beschriftet. Der gefärbte Winkel liegt ${gegenueber ? 'gegenüber' : 'daneben'}.` },
        antworten: [{ text: `${w}°`, feedback: `Richtig! ${weg}` }],
        richtig: 0,
        mischen: false,
        zahl: zahlFeld(w, weg, 'Das stimmt noch nicht. Liegt der gefärbte Winkel gegenüber oder daneben?', [
          { wert: 180 - w, text: gegenueber ? 'Der gefärbte Winkel liegt gegenüber, nicht daneben. Gegenüberliegende Winkel sind gleich gross.' : 'Der gefärbte Winkel liegt daneben, nicht gegenüber. Nebeneinander sind die Winkel zusammen 180°.' },
          { wert: 360 - g0, text: 'Du hast mit 360° gerechnet. Zwei Winkel nebeneinander an einer Geraden sind zusammen 180°.' },
        ]),
        hinweise: ['Liegt der gefärbte Winkel gegenüber vom bekannten Winkel oder direkt daneben?', 'Gegenüber: gleich gross. Daneben: zusammen 180°.'],
        erklaerung: SCHEITEL_ERKLAERUNG,
      })
    }
  }
  return ergebnis
}

/**
 * Vorlage «Scheitelwinkel oder Nebenwinkel?» (Lernziel w3-scheitel, 4 Antworten in fester Reihenfolge).
 * Zwei Winkel α und β sind gefärbt. Die Antwort nennt Namen und Regel; die falschen verwechseln Namen oder Regel.
 */
export function winkelPaareAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const paare: [number, number][] = [[0, 2], [1, 3], [0, 1], [1, 2], [2, 3], [3, 0]]
  for (const a of [40, 60, 70, 110, 130]) {
    paare.forEach(([i, j], k) => {
      const d = [0, 20, 80, 150, 200, 300][(k + a / 10) % 6]
      const scheitel = (j - i + 4) % 4 === 2
      const antworten = [
        { text: 'Scheitelwinkel: gleich gross', ok: scheitel },
        { text: 'Nebenwinkel: zusammen 180°', ok: !scheitel },
        { text: 'Scheitelwinkel: zusammen 180°', ok: false },
        { text: 'Nebenwinkel: gleich gross', ok: false },
      ]
      const regel = scheitel ? 'α und β liegen einander gegenüber. Das sind Scheitelwinkel, und sie sind gleich gross.' : 'α und β liegen nebeneinander an einer Geraden. Das sind Nebenwinkel, und sie sind zusammen 180°.'
      ergebnis.push({
        id: `winkel-paare-${a}-${i}${j}`,
        vorlage: 'winkel-paare',
        schwierigkeit: a === 40 || a === 130 ? 1 : 2,
        themaId,
        stufe,
        frage: 'Wie heissen die Winkel α und β, und was gilt für sie?',
        bild: { svg: strahlenSvg([d, d + a, d + 180, d + 180 + a], [{ ...kreuzSektor(d, a, i), art: 'gegeben', text: 'α' }, { ...kreuzSektor(d, a, j), art: 'gesucht', text: 'β' }]), alt: `Zwei Geraden kreuzen sich. Die Winkel Alpha und Beta liegen ${scheitel ? 'einander gegenüber' : 'nebeneinander'}.` },
        antworten: antworten.map((x) => ({
          text: x.text,
          feedback: x.ok ? `Richtig! ${regel}` : x.text.startsWith(scheitel ? 'Scheitel' : 'Neben') ? `Der Name stimmt, aber die Regel nicht. ${regel}` : `Nein. ${regel}`,
        })),
        richtig: antworten.findIndex((x) => x.ok),
        mischen: false,
        hinweise: ['Liegen α und β einander gegenüber oder nebeneinander?', 'Gegenüber: Scheitelwinkel. Nebeneinander an einer Geraden: Nebenwinkel.'],
        erklaerung: SCHEITEL_ERKLAERUNG,
      })
    })
  }
  return ergebnis
}

/* ---------------- Level 4: Winkelsumme in Figuren ---------------- */

interface Ecke { wert: number; art: 'gegeben' | 'gesucht' | 'leer'; text: string }

/** Ein Vieleck aus Punkten (gegen den Uhrzeiger) mit Winkelbögen an den Ecken */
function vieleckSvg(ecken: Punkt[], winkel: Ecke[], dreh: number, gleicheSeiten: number[] = []): string {
  // Drehen und in SVG-Koordinaten (y nach unten) umrechnen
  const c = Math.cos((dreh * Math.PI) / 180)
  const s = Math.sin((dreh * Math.PI) / 180)
  const roh = ecken.map(([x, y]): Punkt => [x * c - y * s, -(x * s + y * c)])
  // Alle Figuren gleich gross zeichnen (längste Ausdehnung 300), damit die Schrift überall gleich gross wirkt
  const ausdehnung = Math.max(Math.max(...roh.map((r) => r[0])) - Math.min(...roh.map((r) => r[0])), Math.max(...roh.map((r) => r[1])) - Math.min(...roh.map((r) => r[1])))
  const q = roh.map(([x, y]): Punkt => [(x * 300) / ausdehnung, (y * 300) / ausdehnung])
  const n = q.length
  const teile: string[] = []
  const punkte: Punkt[] = [...q]
  const richtung = (a: Punkt, b: Punkt) => (Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180) / Math.PI
  winkel.forEach((w, i) => {
    if (w.art === 'leer') return
    const p0 = q[i]
    const nach = q[(i + 1) % n]
    const start = richtung(p0, nach)
    const r = w.wert < 40 ? 40 : 30
    if (w.wert === 90 && w.art === 'gegeben') {
      const a = hin(p0, start, 22)
      const b = hin(p0, start + 90, 22)
      const m = hin(p0, start + 45, 22 * Math.SQRT2)
      teile.push(`<path d="M${p(a)} L${p(m)} L${p(b)}" fill="none" stroke="${BLAU}" stroke-width="3"/><circle cx="${hin(p0, start + 45, 13)[0].toFixed(1)}" cy="${hin(p0, start + 45, 13)[1].toFixed(1)}" r="3" fill="${BLAU}"/>`)
    } else {
      teile.push(sektor(p0, start, w.wert, r, w.art === 'gesucht' ? ORANGE_HELL : BLAU_HELL, w.art === 'gesucht' ? LINIE : BLAU))
    }
    const abstand = w.wert < 35 ? 72 : w.wert < 60 ? 58 : w.wert === 90 && w.art === 'gegeben' ? 46 : 50
    const t = hin(p0, start + w.wert / 2, abstand)
    teile.push(`<text x="${t[0].toFixed(1)}" y="${(t[1] + 7).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="19" font-weight="700" fill="${w.art === 'gesucht' ? '#9a5b00' : BLAU}">${w.text}</text>`)
    punkte.push([t[0] - 22, t[1] - 12], [t[0] + 22, t[1] + 12])
  })
  teile.unshift(`<polygon points="${q.map(p).join(' ')}" fill="#ffffff" stroke="${LINIE}" stroke-width="4.5" stroke-linejoin="round"/>`)
  // Gleich lange Seiten: ein kleiner Strich quer über die Mitte (Seite i geht von Ecke i zu Ecke i+1)
  for (const i of gleicheSeiten) {
    const a0 = q[i]
    const b0 = q[(i + 1) % n]
    const m: Punkt = [(a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2]
    const quer = richtung(a0, b0) + 90
    const x1 = hin(m, quer, 11)
    const x2 = hin(m, quer, -11)
    teile.push(`<line x1="${x1[0].toFixed(1)}" y1="${x1[1].toFixed(1)}" x2="${x2[0].toFixed(1)}" y2="${x2[1].toFixed(1)}" stroke="${LINIE}" stroke-width="4" stroke-linecap="round"/>`)
  }
  return rahmen(punkte, 16, teile.join(''))
}

/** Dreieck mit den Innenwinkeln a (bei A), b (bei B), c (bei C); Grundseite 300 */
function dreieckPunkte(a: number, b: number): Punkt[] {
  const c = 180 - a - b
  const rad = Math.PI / 180
  const ac = (300 * Math.sin(b * rad)) / Math.sin(c * rad)
  return [[0, 0], [300, 0], [ac * Math.cos(a * rad), ac * Math.sin(a * rad)]]
}

/** Viereck mit den Innenwinkeln w[0..3] (gegen den Uhrzeiger, Summe 360) */
function viereckPunkte(w: number[]): Punkt[] | null {
  const rad = Math.PI / 180
  const th = [0, 180 - w[1]]
  th.push(th[1] + 180 - w[2])
  th.push(th[2] + 180 - w[3])
  const u = th.map((t) => [Math.cos(t * rad), Math.sin(t * rad)])
  for (const [l1, l2] of [[240, 170], [200, 200], [260, 140], [180, 240]]) {
    // l1 u0 + l2 u1 + l3 u2 + l4 u3 = 0 nach l3, l4 auflösen
    const rx = -(l1 * u[0][0] + l2 * u[1][0])
    const ry = -(l1 * u[0][1] + l2 * u[1][1])
    const det = u[2][0] * u[3][1] - u[3][0] * u[2][1]
    if (Math.abs(det) < 1e-6) continue
    const l3 = (rx * u[3][1] - u[3][0] * ry) / det
    const l4 = (u[2][0] * ry - rx * u[2][1]) / det
    if (l3 < 90 || l4 < 90 || l3 > 420 || l4 > 420) continue
    const a: Punkt = [0, 0]
    const b: Punkt = [l1, 0]
    const c: Punkt = [b[0] + l2 * u[1][0], b[1] + l2 * u[1][1]]
    const d: Punkt = [c[0] + l3 * u[2][0], c[1] + l3 * u[2][1]]
    return [a, b, c, d]
  }
  return null
}

const DREIECK_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Drei Ecken abreissen', text: 'Schneide ein Dreieck aus Papier aus. Reisse die drei Ecken ab und lege sie mit den Spitzen aneinander.', bild: null },
    { titel: 'Eine gerade Linie', text: 'Die drei Ecken ergeben zusammen genau eine gerade Linie. Eine gerade Linie hat 180°.', bild: null },
    { titel: 'Immer 180°', text: 'Das klappt bei jedem Dreieck. Die drei Winkel im Dreieck sind zusammen immer 180°. Den fehlenden Winkel findest du mit 180° minus die beiden bekannten Winkel.', bild: null },
  ],
  merkeTitel: 'Winkelsumme im Dreieck',
  merke: 'α + β + γ = 180°\nFehlender Winkel = 180° − die beiden bekannten Winkel.',
  merkeBild: null,
  kontrolle: 'Zähle zur Probe alle drei Winkel zusammen: Es müssen 180° sein.',
}

/**
 * Vorlage «Fehlender Winkel im Dreieck» (Lernziel w4-dreieck, Zahl eintippen).
 * Zwei Winkel sind angeschrieben, auch rechtwinklige Dreiecke (mit Quadrat-Zeichen).
 * Typische Fehler: mit 360° gerechnet, die Summe der bekannten Winkel eingetippt, nur einen Winkel abgezogen.
 */
export function dreieckWinkelAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const saetze: [number, number][] = [[60, 70], [50, 60], [40, 80], [70, 45], [35, 65], [55, 75], [30, 100], [110, 40], [45, 105], [45, 45], [80, 65], [40, 95], [90, 35], [90, 50], [90, 62], [30, 90], [60, 60], [75, 75]]
  saetze.forEach(([a, b], i) => {
    const c = 180 - a - b
    const gesucht = i % 3
    const w = [a, b, c]
    const ziel = w[gesucht]
    const bekannt = w.filter((_, j) => j !== gesucht)
    const ecken: Ecke[] = w.map((x, j) => ({ wert: x, art: j === gesucht ? 'gesucht' : 'gegeben', text: j === gesucht ? '?' : `${x}°` }))
    const dreh = [0, 25, 160, 250, 320][i % 5]
    const weg = `Im Dreieck sind alle Winkel zusammen 180°. ${bekannt[0]}° + ${bekannt[1]}° = ${bekannt[0] + bekannt[1]}°. 180° − ${bekannt[0] + bekannt[1]}° = ${ziel}°.`
    const rechtwinklig = bekannt.includes(90)
    ergebnis.push({
      id: `dreieck-winkel-${a}-${b}-${gesucht}`,
      vorlage: 'dreieck-winkel',
      schwierigkeit: bekannt.every((x) => x % 10 === 0) ? (rechtwinklig ? 2 : 1) : rechtwinklig ? 2 : 3,
      themaId,
      stufe,
      frage: 'Wie gross ist der gefärbte Winkel im Dreieck?',
      bild: { svg: vieleckSvg(dreieckPunkte(a, b), ecken, dreh), alt: `Ein Dreieck. Bekannt sind ${bekannt[0]} Grad und ${bekannt[1]} Grad. Der dritte Winkel hat ein Fragezeichen.` },
      antworten: [{ text: `${ziel}°`, feedback: `Richtig! ${weg}` }],
      richtig: 0,
      mischen: false,
      zahl: zahlFeld(ziel, weg, 'Das stimmt noch nicht. Alle drei Winkel zusammen müssen 180° geben.', [
        { wert: 360 - bekannt[0] - bekannt[1], text: 'Du hast mit 360° gerechnet. Im Dreieck sind alle Winkel zusammen 180°.' },
        { wert: bekannt[0] + bekannt[1], text: `${bekannt[0] + bekannt[1]}° sind die beiden bekannten Winkel zusammen. Gesucht ist, was bis 180° noch fehlt.` },
        { wert: 180 - bekannt[0], text: `Du hast nur ${bekannt[0]}° abgezogen. Ziehe beide bekannten Winkel ab.` },
        { wert: 180 - bekannt[1], text: `Du hast nur ${bekannt[1]}° abgezogen. Ziehe beide bekannten Winkel ab.` },
      ]),
      hinweise: ['Alle drei Winkel im Dreieck sind zusammen 180°.', `Zähle ${bekannt[0]}° und ${bekannt[1]}° zusammen. Was fehlt noch bis 180°?`],
      erklaerung: DREIECK_ERKLAERUNG,
    })
  })
  return ergebnis
}

/**
 * Vorlage «Gibt es dieses Dreieck?» (Lernziel w4-dreieck, 4 Antworten in fester Reihenfolge).
 * Drei Winkel ohne Bild. Die falschen Antworten: mit 360° verwechselt, mehr/weniger falsch eingeschätzt.
 */
export function dreieckMoeglichAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const tripel: [number, number, number][] = [
    [60, 60, 60], [50, 60, 70], [90, 45, 45], [100, 40, 40], [30, 60, 90], [20, 75, 85], [110, 35, 35],
    [60, 70, 80], [90, 50, 60], [100, 50, 40], [45, 45, 100],
    [50, 50, 70], [30, 60, 80], [40, 40, 90], [20, 30, 120],
    [90, 90, 90], [120, 120, 120],
  ]
  tripel.forEach((t, i) => {
    const summe = t[0] + t[1] + t[2]
    const antworten = [
      { text: 'Ja, zusammen sind sie 180°.', ok: summe === 180 },
      { text: 'Nein, zusammen sind sie mehr als 180°.', ok: summe > 180 },
      { text: 'Nein, zusammen sind sie weniger als 180°.', ok: summe < 180 },
      { text: 'Ja, zusammen sind sie 360°.', ok: false },
    ]
    const fakt = `${t[0]}° + ${t[1]}° + ${t[2]}° = ${summe}°.`
    const urteil = summe === 180 ? 'Das sind genau 180°: Das Dreieck gibt es.' : `Das sind ${summe > 180 ? 'mehr' : 'weniger'} als 180°: Dieses Dreieck gibt es nicht.`
    ergebnis.push({
      id: `dreieck-moeglich-${i}`,
      vorlage: 'dreieck-moeglich',
      schwierigkeit: summe === 360 ? 1 : Math.abs(summe - 180) >= 20 ? 2 : 3,
      themaId,
      stufe,
      frage: `Ein Dreieck soll die Winkel ${t[0]}°, ${t[1]}° und ${t[2]}° haben. Gibt es dieses Dreieck?`,
      bild: null,
      antworten: antworten.map((x, j) => ({
        text: x.text,
        feedback: x.ok ? `Richtig! ${fakt} ${urteil}` : j === 3 ? `Nein. Im Dreieck sind die Winkel zusammen 180°, nicht 360°. ${fakt} ${urteil}` : `Nein. ${fakt} ${urteil}`,
      })),
      richtig: antworten.findIndex((x) => x.ok),
      mischen: false,
      hinweise: ['Zähle alle drei Winkel zusammen.', 'Bei einem Dreieck müssen es genau 180° sein.'],
      erklaerung: DREIECK_ERKLAERUNG,
    })
  })
  return ergebnis
}

const VIERECK_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Eine Diagonale', text: 'Zeichne im Viereck eine Linie von einer Ecke zur gegenüberliegenden Ecke. Diese Linie heisst Diagonale.', bild: null },
    { titel: 'Zwei Dreiecke', text: 'Die Diagonale teilt das Viereck in zwei Dreiecke. Jedes Dreieck hat zusammen 180°.', bild: null },
    { titel: 'Zusammen 360°', text: 'Zwei Dreiecke ergeben 2 · 180° = 360°. Darum sind die vier Winkel im Viereck zusammen immer 360°.', bild: null },
  ],
  merkeTitel: 'Winkelsumme im Viereck',
  merke: 'Im Viereck sind alle vier Winkel zusammen 360°.\nFehlender Winkel = 360° − die drei bekannten Winkel.',
  merkeBild: null,
  kontrolle: 'Zähle zur Probe alle vier Winkel zusammen: Es müssen 360° sein.',
}

/**
 * Vorlage «Fehlender Winkel im Viereck» (Lernziel w4-viereck, Zahl eintippen).
 * Drei Winkel angeschrieben. Typische Fehler: mit 180° gerechnet, Summe der bekannten eingetippt, «alle 90°» angenommen.
 */
export function viereckWinkelAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const saetze: number[][] = [[90, 90, 120], [100, 80, 70], [110, 70, 110], [60, 120, 100], [85, 95, 80], [120, 75, 85], [95, 105, 70], [130, 60, 90], [80, 100, 115], [70, 125, 95], [100, 100, 100], [75, 85, 110]]
  saetze.forEach((bekannt, i) => {
    const summe = bekannt.reduce((x, y) => x + y, 0)
    const fehlt = 360 - summe
    const pos = i % 4
    const alle = [...bekannt.slice(0, pos), fehlt, ...bekannt.slice(pos)]
    const punkte = viereckPunkte(alle)
    if (!punkte) return
    const ecken: Ecke[] = alle.map((x, j) => ({ wert: x, art: j === pos ? 'gesucht' : 'gegeben', text: j === pos ? '?' : `${x}°` }))
    const plus = bekannt.map((x) => `${x}°`).join(' + ')
    const weg = `Im Viereck sind alle Winkel zusammen 360°. ${plus} = ${summe}°. 360° − ${summe}° = ${fehlt}°.`
    ergebnis.push({
      id: `viereck-winkel-${i}`,
      vorlage: 'viereck-winkel',
      schwierigkeit: bekannt.filter((x) => x === 90).length >= 2 ? 1 : bekannt.every((x) => x % 10 === 0) ? 2 : 3,
      themaId,
      stufe,
      frage: 'Wie gross ist der gefärbte Winkel im Viereck?',
      bild: { svg: vieleckSvg(punkte, ecken, [0, 20, 200, 300][i % 4]), alt: `Ein Viereck. Bekannt sind ${bekannt.map((x) => `${x} Grad`).join(', ')}. Ein Winkel hat ein Fragezeichen.` },
      antworten: [{ text: `${fehlt}°`, feedback: `Richtig! ${weg}` }],
      richtig: 0,
      mischen: false,
      zahl: zahlFeld(fehlt, weg, 'Das stimmt noch nicht. Alle vier Winkel zusammen müssen 360° geben.', [
        { wert: summe, text: `${summe}° sind die drei bekannten Winkel zusammen. Gesucht ist, was bis 360° noch fehlt.` },
        { wert: 90, text: 'Nicht jedes Viereck hat rechte Winkel. Rechne mit der Winkelsumme 360°.' },
        ...(summe < 180 ? [{ wert: 180 - summe, text: 'Du hast mit 180° gerechnet. Im Viereck sind alle Winkel zusammen 360°.' }] : []),
      ]),
      hinweise: ['Alle vier Winkel im Viereck sind zusammen 360°.', `Zähle zuerst zusammen: ${plus}. Was fehlt noch bis 360°?`],
      erklaerung: VIERECK_ERKLAERUNG,
    })
  })
  return ergebnis
}

/** Regelmässiges Vieleck mit allen Diagonalen von einer Ecke aus; die Dreiecke abwechselnd gefärbt */
function zerlegtSvg(n: number): string {
  const R = 110
  const q: Punkt[] = Array.from({ length: n }, (_, i) => hin([0, 0], 270 - 180 / n + (360 * i) / n, R))
  const dreiecke = Array.from({ length: n - 2 }, (_, i) => `<polygon points="${[q[0], q[i + 1], q[i + 2]].map(p).join(' ')}" fill="${i % 2 === 0 ? ORANGE_HELL : BLAU_HELL}" stroke="none"/>`)
  const diagonalen = Array.from({ length: n - 3 }, (_, i) => `<line x1="${q[0][0].toFixed(1)}" y1="${q[0][1].toFixed(1)}" x2="${q[i + 2][0].toFixed(1)}" y2="${q[i + 2][1].toFixed(1)}" stroke="${LINIE}" stroke-width="3" stroke-dasharray="9 6"/>`)
  return rahmen(q, 14, dreiecke.join('') + `<polygon points="${q.map(p).join(' ')}" fill="none" stroke="${LINIE}" stroke-width="4.5" stroke-linejoin="round"/>` + diagonalen.join(''))
}

const VIELECK_NAME: Record<number, string> = { 4: 'Viereck', 5: 'Fünfeck', 6: 'Sechseck', 7: 'Siebeneck', 8: 'Achteck' }

/**
 * Vorlage «Winkelsumme im Vieleck» (Lernziel w4-viereck, Zahl eintippen).
 * A) In wie viele Dreiecke teilen die Diagonalen? B) Wie gross ist die Winkelsumme? (Anzahl Dreiecke · 180°)
 */
export function vieleckSummeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (let n = 4; n <= 8; n++) {
    const name = VIELECK_NAME[n]
    const d = n - 2
    const summe = 180 * d
    const bild = { svg: zerlegtSvg(n), alt: `Ein ${name}. Von einer Ecke aus gehen gestrichelte Linien zu den anderen Ecken. Sie teilen das ${name} in Dreiecke.` }
    const wegA = `Die gestrichelten Linien teilen das ${name} in ${d} Dreiecke. Es sind immer 2 weniger als Ecken: ${n} − 2 = ${d}.`
    ergebnis.push({
      id: `vieleck-summe-a${n}`,
      vorlage: 'vieleck-summe',
      schwierigkeit: n <= 5 ? 1 : 2,
      themaId,
      stufe,
      frage: `In wie viele Dreiecke ist das ${name} geteilt?`,
      bild,
      antworten: [{ text: String(d), feedback: `Richtig! ${wegA}` }],
      richtig: 0,
      mischen: false,
      zahl: { wert: d, gesamt: -1, nenner: -1, restZahl: -1, etikett: 'Dreiecke:', stellen: 1, weg: wegA, rueck: { gesamt: '', nenner: '', rest: '', sonst: 'Zähle die gefärbten Dreiecke noch einmal.' }, fehler: [{ wert: n, text: `${n} ist die Zahl der Ecken. Zähle die gefärbten Dreiecke.` }, { wert: n - 3, text: `${n - 3} ist die Zahl der gestrichelten Linien. Zähle die Dreiecke dazwischen.` }].filter((f) => f.wert !== d) },
      hinweise: ['Zähle die gefärbten Flächen.', 'Jede Fläche ist ein Dreieck.'],
      erklaerung: VIERECK_ERKLAERUNG,
    })
    const wegB = `Das ${name} besteht aus ${d} Dreiecken. Jedes hat 180°. ${d} · 180° = ${summe}°.`
    ergebnis.push({
      id: `vieleck-summe-b${n}`,
      vorlage: 'vieleck-summe',
      schwierigkeit: n === 4 ? 1 : n <= 6 ? 2 : 3,
      themaId,
      stufe,
      frage: `Wie gross sind alle Winkel im ${name} zusammen?`,
      bild,
      antworten: [{ text: `${summe}°`, feedback: `Richtig! ${wegB}` }],
      richtig: 0,
      mischen: false,
      zahl: zahlFeld(summe, wegB, 'Das stimmt noch nicht. Zähle die Dreiecke und rechne mal 180°.', [
        { wert: 180 * n, text: `Du hast mit ${n} Dreiecken gerechnet. Es sind aber nur ${d} Dreiecke.` },
        { wert: 90 * n, text: `Du hast ${n} · 90° gerechnet. Nur beim Rechteck sind alle Winkel 90°. Rechne mit den Dreiecken.` },
        { wert: 360, text: '360° ist die Winkelsumme im Viereck. Zähle hier die Dreiecke.' },
      ]),
      hinweise: ['Jedes Dreieck hat zusammen 180°.', `Es sind ${d} Dreiecke. Rechne ${d} · 180°.`],
      erklaerung: VIERECK_ERKLAERUNG,
    })
  }
  return ergebnis
}

/* ---------------- Level 5: Parallelen und besondere Dreiecke ---------------- */

/** Zwei waagrechte Parallelen und eine schräge Gerade (Richtung t). Oben Kreuzung 1, unten Kreuzung 2. Winkel-Positionen 0 bis 3 wie bei kreuzSektor. */
function parallelenSvg(t: number, markierungen: { kreuzung: 1 | 2; pos: number; art: 'gegeben' | 'gesucht'; text: string }[]): string {
  const H = 130
  const k2: Punkt = [0, 0]
  const k1: Punkt = [H / Math.tan((t * Math.PI) / 180), -H]
  const breite = 190
  const links = Math.min(k1[0], k2[0]) - breite
  const rechts = Math.max(k1[0], k2[0]) + breite
  const teile: string[] = []
  const punkte: Punkt[] = [[links, -H], [rechts, 0]]
  for (const m of markierungen) {
    const k = m.kreuzung === 1 ? k1 : k2
    const s = kreuzSektor(0, t, m.pos)
    teile.push(sektor(k, s.start, s.weite, s.weite < 40 ? 42 : 32, m.art === 'gesucht' ? ORANGE_HELL : BLAU_HELL, m.art === 'gesucht' ? LINIE : BLAU))
    const tp = hin(k, s.start + s.weite / 2, s.weite < 40 ? 72 : s.weite < 70 ? 60 : 54)
    teile.push(`<text x="${tp[0].toFixed(1)}" y="${(tp[1] + 7).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="19" font-weight="700" fill="${m.art === 'gesucht' ? '#9a5b00' : BLAU}">${m.text}</text>`)
    punkte.push([tp[0] - 22, tp[1] - 12], [tp[0] + 22, tp[1] + 12])
  }
  const linie = (a: Punkt, b: Punkt, dicke = 4.5) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${LINIE}" stroke-width="${dicke}" stroke-linecap="round"/>`
  teile.push(linie([links, -H], [rechts, -H]), linie([links, 0], [rechts, 0]))
  // Pfeile zeigen: die beiden Linien sind parallel
  for (const y of [-H, 0]) {
    const x = rechts - 40
    teile.push(`<path d="M${x - 8} ${y - 8} L${x} ${y} L${x - 8} ${y + 8}" fill="none" stroke="${LINIE}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`)
  }
  const e1 = hin(k1, t, 70)
  const e2 = hin(k2, t + 180, 70)
  punkte.push(e1, e2)
  teile.push(linie(e2, e1))
  teile.push(`<circle cx="${k1[0].toFixed(1)}" cy="${k1[1].toFixed(1)}" r="4.5" fill="${LINIE}"/><circle cx="0" cy="0" r="4.5" fill="${LINIE}"/>`)
  return rahmen(punkte, 14, teile.join(''))
}

const PARALLELEN_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Zwei Kreuzungen', text: 'Eine Gerade schneidet zwei Parallelen. So entstehen zwei Kreuzungen mit je vier Winkeln.', bild: null },
    { titel: 'Stufenwinkel', text: 'Schiebst du die obere Kreuzung entlang der schrägen Geraden nach unten, passt sie genau auf die untere. Winkel an der gleichen Stelle heissen Stufenwinkel. Sie sind gleich gross.', bild: null },
    { titel: 'Wechselwinkel', text: 'Die beiden Winkel zwischen den Parallelen, schräg gegenüber auf verschiedenen Seiten der schrägen Geraden, heissen Wechselwinkel. Auch sie sind gleich gross.', bild: null },
    { titel: 'Alle anderen', text: 'Ist ein Winkel nicht gleich gross, dann ist er der Nebenwinkel davon. Dann rechnest du 180° minus den bekannten Winkel.', bild: null },
  ],
  merkeTitel: 'Winkel an Parallelen',
  merke: 'Stufenwinkel: gleich gross.\nWechselwinkel: gleich gross.\nSonst: zusammen 180°.',
  merkeBild: null,
  kontrolle: 'Spitze Winkel sind gleich gross wie die anderen spitzen Winkel, stumpfe wie die anderen stumpfen.',
}

/**
 * Vorlage «Winkel an Parallelen berechnen» (Lernziel w5-parallelen, Zahl eintippen).
 * Ein Winkel an der oberen Kreuzung ist bekannt, gesucht ist einer an der unteren.
 * Gleiche «Sorte» (beide spitz oder beide stumpf) → gleich gross, sonst 180° − a.
 */
export function parallelenWinkelAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (const t of [40, 50, 55, 60, 65, 70, 110, 115, 120, 125, 130, 140]) {
    for (const [i, j] of [[0, 0], [2, 0], [1, 1], [3, 1], [0, 1], [3, 0], [2, 2], [1, 3]] as [number, number][]) {
      if ((t / 5 + i + j) % 3 === 0) continue
      const wert = (x: number) => (x % 2 === 0 ? t : 180 - t)
      const a = wert(i)
      const w = wert(j)
      const gleich = i % 2 === j % 2
      const beziehung = i === j ? 'Stufenwinkel' : (i === 2 && j === 0) || (i === 3 && j === 1) ? 'Wechselwinkel' : null
      const weg = gleich
        ? `${beziehung ? `Die beiden Winkel sind ${beziehung}.` : 'Die beiden Winkel sind gleich gross (über einen Stufenwinkel).'} Sie sind gleich gross: ${w}°.`
        : `Unten an der gleichen Stelle wie oben liegt der Stufenwinkel mit ${a}°. Der gefärbte Winkel ist sein Nebenwinkel: 180° − ${a}° = ${w}°.`
      ergebnis.push({
        id: `parallelen-winkel-${t}-${i}${j}`,
        vorlage: 'parallelen-winkel',
        schwierigkeit: i === j ? 1 : gleich ? 2 : 3,
        themaId,
        stufe,
        frage: 'Die beiden waagrechten Linien sind parallel. Wie gross ist der gefärbte Winkel?',
        bild: { svg: parallelenSvg(t, [{ kreuzung: 1, pos: i, art: 'gegeben', text: `${a}°` }, { kreuzung: 2, pos: j, art: 'gesucht', text: '?' }]), alt: `Zwei parallele Linien und eine schräge Gerade. Oben ist ein Winkel mit ${a} Grad beschriftet, unten hat ein Winkel ein Fragezeichen.` },
        antworten: [{ text: `${w}°`, feedback: `Richtig! ${weg}` }],
        richtig: 0,
        mischen: false,
        zahl: zahlFeld(w, weg, 'Das stimmt noch nicht. Ist der gefärbte Winkel gleich gross wie der bekannte oder sein Nebenwinkel?', [
          { wert: 180 - w, text: gleich ? 'Der gefärbte Winkel ist gleich gross wie der bekannte, nicht sein Nebenwinkel. Beide sind ' + (w < 90 ? 'spitz.' : 'stumpf.') : `Der bekannte Winkel ist ${a < 90 ? 'spitz' : 'stumpf'}, der gefärbte aber ${w < 90 ? 'spitz' : 'stumpf'}. Darum sind sie nicht gleich gross.` },
          { wert: 360 - a, text: 'Du hast mit 360° gerechnet. Nebenwinkel sind zusammen 180°.' },
        ]),
        hinweise: ['Schiebe die obere Kreuzung in Gedanken entlang der schrägen Geraden nach unten.', `Ist der gefärbte Winkel ${a < 90 ? 'spitz wie' : 'stumpf wie'} der bekannte? Dann ist er gleich gross. Sonst rechne 180° − ${a}°.`],
        erklaerung: PARALLELEN_ERKLAERUNG,
      })
    }
  }
  return ergebnis
}

/**
 * Vorlage «Welche Winkel sind das?» (Lernziel w5-parallelen, 4 Antworten in fester Reihenfolge).
 * α und β sind gefärbt: Stufenwinkel, Wechselwinkel, Scheitelwinkel oder Nebenwinkel.
 */
export function parallelenPaareAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const NAMEN = ['Stufenwinkel', 'Wechselwinkel', 'Scheitelwinkel', 'Nebenwinkel'] as const
  const ERKL: Record<(typeof NAMEN)[number], string> = {
    Stufenwinkel: 'α und β liegen an verschiedenen Kreuzungen an der gleichen Stelle. Das sind Stufenwinkel.',
    Wechselwinkel: 'α und β liegen zwischen den Parallelen, schräg gegenüber auf verschiedenen Seiten der schrägen Geraden. Das sind Wechselwinkel.',
    Scheitelwinkel: 'α und β liegen an der gleichen Kreuzung einander gegenüber. Das sind Scheitelwinkel.',
    Nebenwinkel: 'α und β liegen an der gleichen Kreuzung nebeneinander. Das sind Nebenwinkel.',
  }
  type Fall = { k: [1 | 2, 1 | 2]; pos: [number, number]; name: (typeof NAMEN)[number] }
  const faelle: Fall[] = [
    { k: [1, 2], pos: [0, 0], name: 'Stufenwinkel' }, { k: [1, 2], pos: [1, 1], name: 'Stufenwinkel' }, { k: [1, 2], pos: [2, 2], name: 'Stufenwinkel' }, { k: [1, 2], pos: [3, 3], name: 'Stufenwinkel' },
    { k: [1, 2], pos: [2, 0], name: 'Wechselwinkel' }, { k: [1, 2], pos: [3, 1], name: 'Wechselwinkel' },
    { k: [1, 1], pos: [0, 2], name: 'Scheitelwinkel' }, { k: [2, 2], pos: [1, 3], name: 'Scheitelwinkel' },
    { k: [1, 1], pos: [0, 1], name: 'Nebenwinkel' }, { k: [2, 2], pos: [2, 3], name: 'Nebenwinkel' },
  ]
  for (const t of [50, 65, 115, 130]) {
    faelle.forEach((f, n) => {
      ergebnis.push({
        id: `parallelen-paare-${t}-${n}`,
        vorlage: 'parallelen-paare',
        schwierigkeit: f.name === 'Stufenwinkel' || f.name === 'Nebenwinkel' ? 1 : f.name === 'Scheitelwinkel' ? 2 : 3,
        themaId,
        stufe,
        frage: 'Die beiden waagrechten Linien sind parallel. Wie heissen die Winkel α und β?',
        bild: { svg: parallelenSvg(t, [{ kreuzung: f.k[0], pos: f.pos[0], art: 'gegeben', text: 'α' }, { kreuzung: f.k[1], pos: f.pos[1], art: 'gesucht', text: 'β' }]), alt: `Zwei parallele Linien und eine schräge Gerade mit den Winkeln Alpha und Beta.` },
        antworten: NAMEN.map((x) => ({ text: x, feedback: x === f.name ? `Richtig! ${ERKL[f.name]}` : `Nein. ${ERKL[f.name]}` })),
        richtig: NAMEN.indexOf(f.name),
        mischen: false,
        hinweise: ['Liegen α und β an der gleichen Kreuzung oder an verschiedenen?', 'Gleiche Kreuzung: gegenüber oder nebeneinander? Verschiedene Kreuzungen: gleiche Stelle oder schräg gegenüber zwischen den Parallelen?'],
        erklaerung: PARALLELEN_ERKLAERUNG,
      })
    })
  }
  return ergebnis
}

const BESONDERE_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Gleichschenklig', text: 'Ein gleichschenkliges Dreieck hat zwei gleich lange Seiten. Man zeichnet sie mit einem kleinen Strich. Die beiden Winkel unten an der dritten Seite sind gleich gross.', bild: null },
    { titel: 'Spitze bekannt', text: 'Kennst du den Winkel an der Spitze, rechnest du zuerst 180° minus diesen Winkel. Der Rest gehört zu den zwei gleichen Winkeln. Darum teilst du ihn durch 2.', bild: null },
    { titel: 'Gleichseitig', text: 'Ein gleichseitiges Dreieck hat drei gleich lange Seiten. Alle drei Winkel sind gleich gross: 180° : 3 = 60°.', bild: null },
  ],
  merkeTitel: 'Besondere Dreiecke',
  merke: 'Gleichschenklig: zwei gleiche Winkel.\nGleichseitig: alle Winkel 60°.',
  merkeBild: null,
  kontrolle: 'Zähle zur Probe alle drei Winkel zusammen: Es müssen 180° sein.',
}

/**
 * Vorlage «Winkel im gleichschenkligen Dreieck» (Lernziel w5-dreiecke, Zahl eintippen).
 * A) Spitze bekannt, ein Basiswinkel gesucht: (180 − γ) : 2. B) Basiswinkel bekannt, Spitze gesucht: 180 − 2β. C) Basiswinkel bekannt, der andere gesucht.
 * Typische Fehler: nicht durch 2 geteilt, nur einmal abgezogen.
 */
export function gleichschenkligAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const spitzen = [20, 30, 40, 50, 70, 80, 90, 100, 110, 120, 130, 140]
  spitzen.forEach((g, i) => {
    const b = (180 - g) / 2
    for (const fall of ['a', 'b', 'c'] as const) {
    const dreh = [0, 30, 180, 270][(i + fall.charCodeAt(0)) % 4]
    // Ecken: A (links unten), B (rechts unten), C (Spitze); Seiten AC (2) und BC (1) gleich lang
    const ecken: Ecke[] = [
      { wert: b, art: fall === 'a' || fall === 'c' ? 'gesucht' : 'gegeben', text: fall === 'b' ? `${b}°` : '?' },
      { wert: b, art: fall === 'c' ? 'gegeben' : 'leer', text: `${b}°` },
      { wert: g, art: fall === 'a' ? 'gegeben' : fall === 'b' ? 'gesucht' : 'leer', text: fall === 'a' ? `${g}°` : '?' },
    ]
    const ziel = fall === 'b' ? g : b
    const weg = fall === 'a'
      ? `Für die zwei gleichen Winkel bleiben 180° − ${g}° = ${180 - g}°. Geteilt durch 2: ${180 - g}° : 2 = ${b}°.`
      : fall === 'b'
        ? `Die beiden unteren Winkel sind gleich: 2 · ${b}° = ${2 * b}°. 180° − ${2 * b}° = ${g}°.`
        : `Die beiden Winkel an der Grundseite sind im gleichschenkligen Dreieck gleich gross: ${b}°.`
    const fehler = fall === 'a'
      ? [{ wert: 180 - g, text: `${180 - g}° ist für beide gleichen Winkel zusammen. Teile noch durch 2.` }, { wert: g, text: 'Der Winkel an der Spitze ist anders gross als die beiden unteren Winkel.' }]
      : fall === 'b'
        ? [{ wert: 180 - b, text: `Du hast nur einen Winkel abgezogen. Es gibt zwei gleiche Winkel mit ${b}°.` }, { wert: b, text: 'Der Winkel an der Spitze ist nicht gleich wie die unteren Winkel. Rechne 180° minus beide unteren Winkel.' }]
        : [{ wert: 180 - 2 * b, text: 'Das ist der Winkel an der Spitze. Gesucht ist der andere Winkel unten.' }, { wert: 180 - b, text: 'Die beiden unteren Winkel sind gleich gross, nicht zusammen 180°.' }]
    ergebnis.push({
      id: `gleichschenklig-${g}-${fall}`,
      vorlage: 'gleichschenklig',
      schwierigkeit: fall === 'c' ? 1 : fall === 'b' ? 2 : 3,
      themaId,
      stufe,
      frage: 'Das Dreieck ist gleichschenklig. Wie gross ist der gefärbte Winkel?',
      bild: { svg: vieleckSvg(dreieckPunkte(b, b), ecken, dreh, [1, 2]), alt: `Ein gleichschenkliges Dreieck. Zwei Seiten haben einen kleinen Strich: Sie sind gleich lang.` },
      antworten: [{ text: `${ziel}°`, feedback: `Richtig! ${weg}` }],
      richtig: 0,
      mischen: false,
      zahl: zahlFeld(ziel, weg, 'Das stimmt noch nicht. Im gleichschenkligen Dreieck sind die beiden Winkel an der Grundseite gleich gross.', fehler),
      hinweise: ['Die beiden Winkel zwischen der Grundseite und den gleich langen Seiten sind gleich gross.', fall === 'a' ? `Rechne zuerst 180° − ${g}°. Dann teile durch 2.` : fall === 'b' ? `Rechne 180° − ${b}° − ${b}°.` : 'Welcher Winkel ist gleich gross wie der bekannte?'],
      erklaerung: BESONDERE_ERKLAERUNG,
    })
    }
  })
  return ergebnis
}

/**
 * Vorlage «Was für ein Dreieck ist das?» (Lernziel w5-dreiecke, 4 Antworten in fester Reihenfolge).
 * Zwei oder drei Winkel sind genannt (den dritten muss man manchmal ausrechnen). Jedes Tripel passt zu genau einer Antwort.
 */
export function dreieckArtAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const ARTEN = ['gleichseitig', 'gleichschenklig', 'rechtwinklig', 'stumpfwinklig'] as const
  type DArt = (typeof ARTEN)[number]
  const faelle: [number, number, number, DArt][] = [
    [60, 60, 60, 'gleichseitig'],
    [50, 50, 80, 'gleichschenklig'], [70, 70, 40, 'gleichschenklig'], [75, 30, 75, 'gleichschenklig'], [80, 20, 80, 'gleichschenklig'],
    [90, 30, 60, 'rechtwinklig'], [90, 25, 65, 'rechtwinklig'], [55, 90, 35, 'rechtwinklig'], [20, 70, 90, 'rechtwinklig'],
    [110, 40, 30, 'stumpfwinklig'], [25, 125, 30, 'stumpfwinklig'], [100, 35, 45, 'stumpfwinklig'], [20, 25, 135, 'stumpfwinklig'],
  ]
  const GRUND: Record<DArt, string> = {
    gleichseitig: 'Alle drei Winkel sind 60°: Das Dreieck ist gleichseitig.',
    gleichschenklig: 'Zwei Winkel sind gleich gross: Das Dreieck ist gleichschenklig.',
    rechtwinklig: 'Ein Winkel ist genau 90°: Das Dreieck ist rechtwinklig.',
    stumpfwinklig: 'Ein Winkel ist grösser als 90°: Das Dreieck ist stumpfwinklig.',
  }
  faelle.forEach(([a, b, c, art], i) => {
    for (const nurZwei of [false, true]) {
      const dritter = nurZwei ? ` Der dritte Winkel ist ${c}°: 180° − ${a}° − ${b}° = ${c}°.` : ''
      ergebnis.push({
        id: `dreieck-art-${i}-${nurZwei ? 2 : 3}`,
        vorlage: 'dreieck-art',
        schwierigkeit: nurZwei ? 3 : art === 'gleichseitig' || art === 'rechtwinklig' ? 1 : 2,
        themaId,
        stufe,
        frage: nurZwei ? `Ein Dreieck hat die Winkel ${a}° und ${b}°. Was für ein Dreieck ist es?` : `Ein Dreieck hat die Winkel ${a}°, ${b}° und ${c}°. Was für ein Dreieck ist es?`,
        bild: null,
        antworten: ARTEN.map((x) => ({ text: x, feedback: x === art ? `Richtig!${dritter} ${GRUND[art]}` : art === 'gleichseitig' && x === 'gleichschenklig' ? 'Fast. Ein gleichseitiges Dreieck ist auch gleichschenklig. Alle drei Winkel sind aber 60°: Das genauere Wort ist gleichseitig.' : `Nein.${dritter} ${GRUND[art]}` })),
        richtig: ARTEN.indexOf(art),
        mischen: false,
        hinweise: nurZwei ? [`Rechne zuerst den dritten Winkel aus: 180° − ${a}° − ${b}°.`, 'Sind zwei Winkel gleich? Ist ein Winkel 90° oder grösser?'] : ['Sind zwei oder drei Winkel gleich gross?', 'Ist ein Winkel genau 90° oder grösser als 90°?'],
        erklaerung: BESONDERE_ERKLAERUNG,
      })
    }
  })
  return ergebnis
}

/** Alle Aufgaben des Themas (bisher Level 1 bis 5) */
export function winkelAufgaben(themaId: string): Aufgabe[] {
  return [
    ...winkelArtAufgaben(themaId, 1), ...winkelUhrAufgaben(themaId, 1), ...winkelTeileAufgaben(themaId, 1), ...winkelVergleichenAufgaben(themaId, 1),
    ...winkelMessenAufgaben(themaId, 2), ...winkelUeberstumpfAufgaben(themaId, 2), ...winkelSchaetzenAufgaben(themaId, 2), ...winkelUhrGradAufgaben(themaId, 2),
    ...nebenwinkelAufgaben(themaId, 3), ...vollwinkelAufgaben(themaId, 3), ...scheitelwinkelAufgaben(themaId, 3), ...winkelPaareAufgaben(themaId, 3),
    ...dreieckWinkelAufgaben(themaId, 4), ...dreieckMoeglichAufgaben(themaId, 4), ...viereckWinkelAufgaben(themaId, 4), ...vieleckSummeAufgaben(themaId, 4),
    ...parallelenWinkelAufgaben(themaId, 5), ...parallelenPaareAufgaben(themaId, 5), ...gleichschenkligAufgaben(themaId, 5), ...dreieckArtAufgaben(themaId, 5),
  ]
}

/** Namen der Aufgabentypen (für die Testseite) */
export const WINKEL_VORLAGEN_NAMEN: Record<string, string> = {
  'winkel-art': 'Winkelart erkennen (Auswahl)',
  'winkel-uhr': 'Winkel an der Uhr (Auswahl)',
  'winkel-teile': 'Teile eines Winkels (Auswahl)',
  'winkel-vergleichen': 'Welcher Winkel ist grösser? (Auswahl)',
  'winkel-messen': 'Winkel am Geodreieck ablesen (Eingabe)',
  'winkel-ueberstumpf': 'Überstumpfen Winkel berechnen (Eingabe)',
  'winkel-schaetzen': 'Winkel schätzen (Auswahl)',
  'winkel-uhr-grad': 'Grad an der Uhr (Eingabe)',
  'nebenwinkel': 'Nebenwinkel berechnen (Eingabe)',
  'vollwinkel': 'Winkel rund um einen Punkt (Eingabe)',
  'scheitelwinkel': 'Winkel an zwei Geraden berechnen (Eingabe)',
  'winkel-paare': 'Scheitelwinkel oder Nebenwinkel? (Auswahl)',
  'dreieck-winkel': 'Fehlender Winkel im Dreieck (Eingabe)',
  'dreieck-moeglich': 'Gibt es dieses Dreieck? (Auswahl)',
  'viereck-winkel': 'Fehlender Winkel im Viereck (Eingabe)',
  'vieleck-summe': 'Winkelsumme im Vieleck (Eingabe)',
  'parallelen-winkel': 'Winkel an Parallelen berechnen (Eingabe)',
  'parallelen-paare': 'Stufen-, Wechsel-, Scheitel- oder Nebenwinkel? (Auswahl)',
  'gleichschenklig': 'Winkel im gleichschenkligen Dreieck (Eingabe)',
  'dreieck-art': 'Was für ein Dreieck ist das? (Auswahl)',
}
