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

/** Alle Aufgaben des Themas (bisher nur Level 1) */
export function winkelAufgaben(themaId: string): Aufgabe[] {
  return [...winkelArtAufgaben(themaId, 1), ...winkelUhrAufgaben(themaId, 1), ...winkelTeileAufgaben(themaId, 1), ...winkelVergleichenAufgaben(themaId, 1)]
}

/** Namen der Aufgabentypen (für die Testseite) */
export const WINKEL_VORLAGEN_NAMEN: Record<string, string> = {
  'winkel-art': 'Winkelart erkennen (Auswahl)',
  'winkel-uhr': 'Winkel an der Uhr (Auswahl)',
  'winkel-teile': 'Teile eines Winkels (Auswahl)',
  'winkel-vergleichen': 'Welcher Winkel ist grösser? (Auswahl)',
}
