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
        ...(360 - g !== 30 * m ? [{ wert: 360 - g, text: 'Das ist der Rest bis zum ganzen Kreis. Gesucht ist der gefärbte Winkel.' }] : []),
      ]),
      hinweise: ['Von Zahl zu Zahl sind es 5 Minuten und 30°.', `Rechne: In 1 Minute sind es 6°. Wie viel ist ${m} · 6°?`],
      erklaerung: UHR_GRAD_ERKLAERUNG,
    })
  }
  return ergebnis
}

/* Winkel bezeichnen (gehört zu Level 2, Lernziel w2-messen) */

const GRIECH = ['α', 'β', 'γ', 'δ']
const GRIECH_NAME = ['Alpha', 'Beta', 'Gamma', 'Delta']

const BEZEICHNEN_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Ecken', text: 'Die Ecken einer Figur heissen A, B, C und so weiter. Man beschriftet sie gegen den Uhrzeiger.', bild: null },
    { titel: 'Griechische Buchstaben', text: 'Der Winkel bei A heisst α (Alpha). Bei B heisst er β (Beta), bei C γ (Gamma), bei D δ (Delta). Der 1. Buchstabe gehört zur 1. Ecke, der 2. zur 2. Ecke.', bild: null },
    { titel: 'Mit drei Punkten', text: 'Man kann einen Winkel auch mit drei Punkten nennen, zum Beispiel ∢ASB. Der Scheitelpunkt S steht immer in der Mitte.', bild: null },
    { titel: 'Die Richtung', text: 'Man liest gegen den Uhrzeiger: vom Schenkel durch A zum Schenkel durch B. ∢BSA ist darum der andere Winkel, aussen herum.', bild: null },
  ],
  merkeTitel: 'Winkel bezeichnen',
  merke: 'α bei A, β bei B, γ bei C, δ bei D.\n∢ASB: Der Scheitelpunkt steht in der Mitte.\nGegen den Uhrzeiger: vom Schenkel SA zum Schenkel SB.',
  merkeBild: null,
  kontrolle: null,
}

/** Figur mit beschrifteten Ecken A, B, C (, D); eine Ecke kann orange markiert sein */
function eckenSvg(ecken: Punkt[], dreh: number, markiert: number | null): string {
  const c = Math.cos((dreh * Math.PI) / 180)
  const s = Math.sin((dreh * Math.PI) / 180)
  const roh = ecken.map(([x, y]): Punkt => [x * c - y * s, -(x * s + y * c)])
  const ausdehnung = Math.max(Math.max(...roh.map((r) => r[0])) - Math.min(...roh.map((r) => r[0])), Math.max(...roh.map((r) => r[1])) - Math.min(...roh.map((r) => r[1])))
  const q = roh.map(([x, y]): Punkt => [(x * 280) / ausdehnung, (y * 280) / ausdehnung])
  const n = q.length
  const mitte: Punkt = [q.reduce((a, b) => a + b[0], 0) / n, q.reduce((a, b) => a + b[1], 0) / n]
  const richtung = (a: Punkt, b: Punkt) => (Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180) / Math.PI
  const teile: string[] = [`<polygon points="${q.map(p).join(' ')}" fill="#ffffff" stroke="${LINIE}" stroke-width="4.5" stroke-linejoin="round"/>`]
  const punkte: Punkt[] = [...q]
  if (markiert !== null) {
    const p0 = q[markiert]
    const start = richtung(p0, q[(markiert + 1) % n])
    let weite = richtung(p0, q[(markiert + n - 1) % n]) - start
    weite = ((weite % 360) + 360) % 360
    teile.push(sektor(p0, start, weite, 38, ORANGE, LINIE))
  }
  q.forEach((e, i) => {
    const weg = richtung(mitte, e)
    const t = hin(e, weg, 26)
    teile.push(`<circle cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="4.5" fill="${LINIE}"/><text x="${t[0].toFixed(1)}" y="${(t[1] + 8).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="700" fill="${LINIE}">${'ABCD'[i]}</text>`)
    punkte.push([t[0] - 12, t[1] - 14], [t[0] + 12, t[1] + 12])
  })
  return rahmen(punkte, 14, teile.join(''))
}

/**
 * Vorlage «Winkel bezeichnen» (Lernziel w2-messen).
 * A) Ein Winkel im Dreieck oder Viereck ist orange: α, β, γ oder δ? (3 oder 4 Antworten)
 * B) Bei welcher Ecke liegt γ? (3 oder 4 Antworten)
 * C) Winkel mit drei Punkten: ∢ASB. Falsch: Richtung vertauscht, Scheitelpunkt nicht in der Mitte (4 Antworten).
 */
export function winkelBezeichnenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const figuren: { id: string; ecken: Punkt[] }[] = [
    { id: 'd1', ecken: dreieckPunkte(50, 65) },
    { id: 'd2', ecken: dreieckPunkte(40, 100) },
    { id: 'd3', ecken: dreieckPunkte(75, 45) },
    { id: 'd4', ecken: dreieckPunkte(90, 40) },
  ]
  for (const w of [[80, 100, 85, 95], [65, 115, 75, 105], [100, 75, 110, 75]]) {
    const e = viereckPunkte(w)
    if (e) figuren.push({ id: `v${w[0]}-${w[1]}`, ecken: e })
  }
  const ecke = (i: number) => `${GRIECH[i]} (${GRIECH_NAME[i]}) gehört zur Ecke ${'ABCD'[i]}.`
  for (const f of figuren) {
    const n = f.ecken.length
    const figurName = n === 3 ? 'Dreieck' : 'Viereck'
    // A) Wie heisst der orange Winkel?
    for (let i = 0; i < n; i++) {
      for (const dreh of n === 4 ? [0, 130, 190] : [0, 130, 250]) {
        if ((i + dreh / 10) % 2 === 1 && n === 4) continue
        ergebnis.push({
          id: `winkel-bezeichnen-a-${f.id}-${i}-${dreh}`,
          vorlage: 'winkel-bezeichnen',
          schwierigkeit: dreh === 0 ? 1 : 2,
          themaId,
          stufe,
          frage: `Im ${figurName} ist ein Winkel orange. Wie heisst er?`,
          bild: { svg: eckenSvg(f.ecken, dreh, i), alt: `Ein ${figurName} mit den Ecken ${'ABCD'.slice(0, n).split('').join(', ')}. Der Winkel bei ${'ABCD'[i]} ist orange.` },
          antworten: GRIECH.slice(0, n).map((g, j) => ({ text: g, feedback: j === i ? `Richtig! Der orange Winkel liegt bei ${'ABCD'[i]}. ${ecke(i)}` : `Nein. ${ecke(j)} Der orange Winkel liegt bei ${'ABCD'[i]}, also heisst er ${GRIECH[i]}.` })),
          richtig: i,
          mischen: false,
          hinweise: ['Bei welchem Buchstaben liegt der orange Winkel?', 'α gehört zu A, β zu B, γ zu C, δ zu D.'],
          erklaerung: BEZEICHNEN_ERKLAERUNG,
        })
      }
    }
    // B) Bei welcher Ecke liegt …?
    for (let i = 0; i < n; i++) {
      const dreh = [40, 200][i % 2]
      ergebnis.push({
        id: `winkel-bezeichnen-b-${f.id}-${i}`,
        vorlage: 'winkel-bezeichnen',
        schwierigkeit: 2,
        themaId,
        stufe,
        frage: `Bei welcher Ecke liegt der Winkel ${GRIECH[i]}?`,
        bild: { svg: eckenSvg(f.ecken, dreh, null), alt: `Ein ${figurName} mit den Ecken ${'ABCD'.slice(0, n).split('').join(', ')}.` },
        antworten: 'ABCD'.slice(0, n).split('').map((b, j) => ({ text: `bei ${b}`, feedback: j === i ? `Richtig! ${ecke(i)}` : `Nein. Bei ${b} liegt ${GRIECH[j]}. ${ecke(i)}` })),
        richtig: i,
        mischen: false,
        hinweise: ['α ist der 1. griechische Buchstabe, β der 2., γ der 3., δ der 4.', 'Der 1. Buchstabe gehört zu A, der 2. zu B, der 3. zu C, der 4. zu D.'],
        erklaerung: BEZEICHNEN_ERKLAERUNG,
      })
    }
  }
  // C) Winkel mit drei Punkten
  const saetze = [['A', 'S', 'B'], ['P', 'Q', 'R'], ['C', 'M', 'D'], ['E', 'F', 'G']]
  const grade = [40, 65, 100, 135]
  const drehungen = [0, 70, 150, 220, 300]
  saetze.forEach(([x, v, y], si) => {
    grade.forEach((g, gi) => {
      for (const k of [0, 1, 2]) {
        const dreh = drehungen[(si + gi + 2 * k) % drehungen.length]
        // Die Buchstaben manchmal tauschen, damit der Scheitelpunkt nicht immer der mittlere Buchstabe im Alphabet ist
        const [s1, sv, s2] = k === 1 ? [v, x, y] : k === 2 ? [x, y, v] : [x, v, y]
        const o: Punkt = [0, 0]
        const e1 = hin(o, dreh, 120)
        const e2 = hin(o, dreh + g, 120)
        const richtig = `∢${s1}${sv}${s2}`
        const antworten: AufgabeAntwort[] = [
          { text: richtig, feedback: `Richtig! Der Scheitelpunkt ${sv} steht in der Mitte. Gegen den Uhrzeiger geht es vom Schenkel durch ${s1} zum Schenkel durch ${s2}.` },
          { text: `∢${s2}${sv}${s1}`, feedback: `Nein. ∢${s2}${sv}${s1} geht gegen den Uhrzeiger von ${s2} nach ${s1}. Das ist der andere Winkel, aussen herum. Richtig ist ${richtig}.` },
          { text: `∢${sv}${s1}${s2}`, feedback: `Nein. Der Scheitelpunkt ${sv} muss in der Mitte stehen. Richtig ist ${richtig}.` },
          { text: `∢${s1}${s2}${sv}`, feedback: `Nein. Der Scheitelpunkt ${sv} muss in der Mitte stehen, nicht am Ende. Richtig ist ${richtig}.` },
        ]
        ergebnis.push({
          id: `winkel-bezeichnen-c-${si}-${g}-${k}`,
          vorlage: 'winkel-bezeichnen',
          schwierigkeit: 3,
          themaId,
          stufe,
          frage: 'Wie heisst der orange Winkel? Man liest gegen den Uhrzeiger.',
          bild: {
            svg: winkelSvg({ grad: g, dreh, markiere: 'winkel', punkte: [[s1, e1, dreh - 90], [sv, o, dreh + g / 2 + 180], [s2, e2, dreh + g + 90]] }),
            alt: `Ein Winkel mit dem Scheitelpunkt ${sv}. Auf den Schenkeln liegen die Punkte ${s1} und ${s2}.`,
          },
          antworten,
          richtig: 0,
          mischen: true,
          hinweise: ['Welcher Punkt ist der Scheitelpunkt? Er steht in der Mitte.', 'Gegen den Uhrzeiger: Mit welchem Schenkel beginnt der orange Winkel?'],
          erklaerung: BEZEICHNEN_ERKLAERUNG,
        })
      }
    })
  })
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

/* ---------------- Level 6: Grundkonstruktionen ---------------- */

/** Bausteine einer Konstruktionszeichnung (Mathe-Koordinaten, y nach oben) */
type Teil =
  | { typ: 'strecke'; a: Punkt; b: Punkt; farbe?: string; dicke?: number; gestrichelt?: boolean }
  | { typ: 'bogen'; m: Punkt; r: number; von: number; bis: number }
  | { typ: 'punkt'; p: Punkt; text?: string; richtung?: number; ohnePunkt?: boolean }
  | { typ: 'rechter'; p: Punkt; richtung: number }

const ZIRKEL = '#8a97ab'

/** Zeichnet die Bausteine, um «dreh» Grad gedreht */
function konstruktionSvg(teile: Teil[], dreh: number): string {
  const c = Math.cos((dreh * Math.PI) / 180)
  const s = Math.sin((dreh * Math.PI) / 180)
  const rot = ([x, y]: Punkt): Punkt => [x * c - y * s, -(x * s + y * c)]
  const svg: string[] = []
  const punkte: Punkt[] = []
  for (const t of teile) {
    if (t.typ === 'strecke') {
      const a = rot(t.a)
      const b = rot(t.b)
      punkte.push(a, b)
      svg.push(`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${t.farbe ?? LINIE}" stroke-width="${t.dicke ?? 4}" stroke-linecap="round"${t.gestrichelt ? ' stroke-dasharray="8 7"' : ''}/>`)
    } else if (t.typ === 'bogen') {
      const m = rot(t.m)
      const a = hin(m, t.von + dreh, t.r)
      const b = hin(m, t.bis + dreh, t.r)
      punkte.push(...bogenPunkte(m, t.von + dreh, t.bis - t.von, t.r))
      svg.push(`<path d="M${p(a)} A${t.r} ${t.r} 0 ${t.bis - t.von > 180 ? 1 : 0} 0 ${p(b)}" fill="none" stroke="${ZIRKEL}" stroke-width="2.5"/>`)
    } else if (t.typ === 'punkt') {
      const q = rot(t.p)
      punkte.push(q)
      if (!t.ohnePunkt) svg.push(`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="5" fill="${LINIE}"/>`)
      if (t.text) {
        const l = hin(q, (t.richtung ?? 90) + dreh, 22)
        punkte.push([l[0] - 14, l[1] - 14], [l[0] + 14, l[1] + 14])
        svg.push(`<text x="${l[0].toFixed(1)}" y="${(l[1] + 8).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="${LINIE}">${t.text}</text>`)
      }
    } else {
      const q = rot(t.p)
      const a = hin(q, t.richtung + dreh, 16)
      const b = hin(q, t.richtung + 90 + dreh, 16)
      const m = hin(q, t.richtung + 45 + dreh, 16 * Math.SQRT2)
      const d = hin(q, t.richtung + 45 + dreh, 9)
      svg.push(`<path d="M${p(a)} L${p(m)} L${p(b)}" fill="none" stroke="${BLAU}" stroke-width="2.5"/><circle cx="${d[0].toFixed(1)}" cy="${d[1].toFixed(1)}" r="2.6" fill="${BLAU}"/>`)
    }
  }
  // Konstruierte Linien zuletzt (oben), damit sie gut sichtbar sind
  return rahmen(punkte, 16, svg.join(''))
}

type Konstruktion = 'mittelsenkrechte' | 'winkelhalbierende' | 'lot' | 'senkrechte' | 'parallele'
const KONSTRUKTIONEN: Konstruktion[] = ['mittelsenkrechte', 'winkelhalbierende', 'lot', 'senkrechte', 'parallele']
const K_NAME: Record<Konstruktion, string> = { mittelsenkrechte: 'Mittelsenkrechte', winkelhalbierende: 'Winkelhalbierende', lot: 'Lot', senkrechte: 'Senkrechte', parallele: 'Parallele' }

/** Fertige Konstruktion als Bausteine. «v» verändert die Form ein wenig (0 bis 2). */
function konstruktionTeile(k: Konstruktion, v: number): Teil[] {
  const o = ORANGE
  if (k === 'mittelsenkrechte') {
    const h = 90 + 15 * v
    const r = 130 + 10 * v
    const y = Math.sqrt(r * r - h * h)
    const wB = (Math.atan2(y, h) * 180) / Math.PI
    return [
      { typ: 'strecke', a: [-h, 0], b: [h, 0] },
      { typ: 'bogen', m: [-h, 0], r, von: wB - 18, bis: wB + 18 }, { typ: 'bogen', m: [-h, 0], r, von: -wB - 18, bis: -wB + 18 },
      { typ: 'bogen', m: [h, 0], r, von: 180 - wB - 18, bis: 180 - wB + 18 }, { typ: 'bogen', m: [h, 0], r, von: 180 + wB - 18, bis: 180 + wB + 18 },
      { typ: 'strecke', a: [0, -y - 30], b: [0, y + 30], farbe: o, dicke: 4.5 },
      { typ: 'rechter', p: [0, 0], richtung: 0 },
      { typ: 'punkt', p: [-h, 0], text: 'A', richtung: 200 }, { typ: 'punkt', p: [h, 0], text: 'B', richtung: 340 },
    ]
  }
  if (k === 'winkelhalbierende') {
    const a = 70 + 20 * v
    const r1 = 90
    const p1 = hinM([0, 0], 0, r1)
    const p2 = hinM([0, 0], a, r1)
    const r2 = r1
    const abst = 2 * r1 * Math.sin(((a / 2) * Math.PI) / 180) / 2
    const tief = Math.sqrt(r2 * r2 - abst * abst)
    const mitte = hinM([0, 0], a / 2, r1 * Math.cos(((a / 2) * Math.PI) / 180))
    const x = hinM(mitte, a / 2, tief)
    const w1 = (Math.atan2(x[1] - p1[1], x[0] - p1[0]) * 180) / Math.PI
    const w2 = (Math.atan2(x[1] - p2[1], x[0] - p2[0]) * 180) / Math.PI
    return [
      { typ: 'strecke', a: [0, 0], b: hinM([0, 0], 0, 220) }, { typ: 'strecke', a: [0, 0], b: hinM([0, 0], a, 220) },
      { typ: 'bogen', m: [0, 0], r: r1, von: -10, bis: a + 10 },
      { typ: 'bogen', m: p1, r: r2, von: w1 - 15, bis: w1 + 15 }, { typ: 'bogen', m: p2, r: r2, von: w2 - 15, bis: w2 + 15 },
      { typ: 'strecke', a: [0, 0], b: hinM([0, 0], a / 2, 240), farbe: o, dicke: 4.5 },
      { typ: 'punkt', p: [0, 0], text: 'S', richtung: 180 + a / 2 },
    ]
  }
  if (k === 'lot') {
    const d = 100 + 10 * v
    const r = 130
    const x = Math.sqrt(r * r - d * d)
    const r2 = 110
    const unten = -Math.sqrt(r2 * r2 - x * x)
    const w = (Math.atan2(unten, -x) * 180) / Math.PI
    return [
      { typ: 'strecke', a: [-190, 0], b: [190, 0] },
      { typ: 'bogen', m: [0, d], r, von: 270 - 35 - 5 * v, bis: 270 + 35 + 5 * v },
      { typ: 'bogen', m: [x, 0], r: r2, von: w - 15, bis: w + 15 }, { typ: 'bogen', m: [-x, 0], r: r2, von: 180 - w - 15, bis: 180 - w + 15 },
      { typ: 'strecke', a: [0, d + 20], b: [0, unten - 15], farbe: o, dicke: 4.5 },
      { typ: 'rechter', p: [0, 0], richtung: 0 },
      { typ: 'punkt', p: [0, d], text: 'P', richtung: 20 },
      { typ: 'punkt', p: [175, 0], text: 'g', richtung: 300, ohnePunkt: true },
    ]
  }
  if (k === 'senkrechte') {
    // P liegt auf g: zuerst zwei Punkte auf g gleich weit von P, dann zwei gleich grosse Bögen darüber
    const r1 = 70 + 10 * v
    const r2 = 125
    const y = Math.sqrt(r2 * r2 - r1 * r1)
    const w = (Math.atan2(y, -r1) * 180) / Math.PI
    return [
      { typ: 'strecke', a: [-190, 0], b: [190, 0] },
      { typ: 'bogen', m: [0, 0], r: r1, von: -18, bis: 18 }, { typ: 'bogen', m: [0, 0], r: r1, von: 162, bis: 198 },
      { typ: 'bogen', m: [r1, 0], r: r2, von: w - 15, bis: w + 15 }, { typ: 'bogen', m: [-r1, 0], r: r2, von: 180 - w - 15, bis: 180 - w + 15 },
      { typ: 'strecke', a: [0, -40], b: [0, y + 30], farbe: o, dicke: 4.5 },
      { typ: 'rechter', p: [0, 0], richtung: 0 },
      { typ: 'punkt', p: [0, 0], text: 'P', richtung: 225 },
      { typ: 'punkt', p: [175, 0], text: 'g', richtung: 300, ohnePunkt: true },
    ]
  }
  const d = 90 + 15 * v
  return [
    { typ: 'strecke', a: [-190, 0], b: [190, 0] },
    { typ: 'strecke', a: [-40, d], b: [-40, 0], gestrichelt: true, farbe: ZIRKEL, dicke: 3 },
    { typ: 'rechter', p: [-40, 0], richtung: 0 },
    { typ: 'rechter', p: [-40, d], richtung: 270 },
    { typ: 'strecke', a: [-190, d], b: [190, d], farbe: o, dicke: 4.5 },
    { typ: 'punkt', p: [-40, d], text: 'P', richtung: 135 },
    { typ: 'punkt', p: [175, 0], text: 'g', richtung: 300, ohnePunkt: true },
  ]
}
/** Wie hin(), aber in Mathe-Koordinaten (y nach oben) */
const hinM = (v: Punkt, grad: number, l: number): Punkt => [v[0] + l * Math.cos((grad * Math.PI) / 180), v[1] + l * Math.sin((grad * Math.PI) / 180)]

const KONSTRUKTION_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Mittelsenkrechte', text: 'Sie geht senkrecht durch die Mitte einer Strecke AB. Jeder Punkt auf ihr ist gleich weit von A und von B entfernt.', bild: null },
    { titel: 'Winkelhalbierende', text: 'Sie teilt einen Winkel in zwei gleich grosse Winkel. Jeder Punkt auf ihr ist gleich weit von beiden Schenkeln entfernt.', bild: null },
    { titel: 'Lot', text: 'Das Lot geht von einem Punkt P senkrecht auf eine Gerade g. P liegt nicht auf g. Das Lot ist der kürzeste Weg von P zu g.', bild: null },
    { titel: 'Senkrechte in P', text: 'Hier liegt der Punkt P auf der Geraden g. Die Senkrechte geht durch P und steht senkrecht auf g: 90°.', bild: null },
    { titel: 'Parallele', text: 'Eine Parallele zu g hat überall den gleichen Abstand zu g. Die beiden Geraden schneiden sich nie.', bild: null },
  ],
  merkeTitel: 'Grundkonstruktionen',
  merke: 'Mittelsenkrechte: gleich weit von A und B.\nWinkelhalbierende: gleich weit von beiden Schenkeln.\nLot: P liegt nicht auf g, senkrecht, kürzester Weg.\nSenkrechte in P: P liegt auf g, senkrecht.\nParallele: überall gleicher Abstand.',
  merkeBild: null,
  kontrolle: null,
}

const K_ERKENNEN: Record<Konstruktion, string> = {
  mittelsenkrechte: 'Die orange Linie geht senkrecht durch die Mitte der Strecke AB. Das ist die Mittelsenkrechte.',
  winkelhalbierende: 'Die orange Linie teilt den Winkel bei S in zwei gleich grosse Teile. Das ist die Winkelhalbierende.',
  lot: 'Die orange Linie geht von P senkrecht auf die Gerade g. P liegt nicht auf g. Das ist das Lot.',
  senkrechte: 'Der Punkt P liegt auf der Geraden g. Die orange Linie steht in P senkrecht auf g. Das ist die Senkrechte in P.',
  parallele: 'Die orange Linie geht durch P und hat überall den gleichen Abstand zu g. Das ist die Parallele.',
}

/**
 * Vorlage «Welche Konstruktion ist das?» (Lernziel w6-konstruieren, 4 Antworten in fester Reihenfolge).
 * Die fertige Konstruktion mit Zirkelbögen, die konstruierte Linie orange.
 */
export function konstruktionErkennenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (const k of KONSTRUKTIONEN) {
    for (let v = 0; v < 3; v++) {
      for (const dreh of [0, 35, 160]) {
        ergebnis.push({
          id: `konstruktion-erkennen-${k}-${v}-${dreh}`,
          vorlage: 'konstruktion-erkennen',
          schwierigkeit: dreh === 0 ? 1 : 2,
          themaId,
          stufe,
          frage: 'Welche Linie wurde hier konstruiert? Sie ist orange.',
          bild: { svg: konstruktionSvg(konstruktionTeile(k, v), dreh), alt: 'Eine Konstruktion mit Zirkelbögen. Die konstruierte Linie ist orange.' },
          antworten: KONSTRUKTIONEN.map((x) => ({ text: x === 'lot' ? 'das Lot von P auf g' : x === 'senkrechte' ? 'die Senkrechte in P' : x === 'parallele' ? 'eine Parallele' : `die ${K_NAME[x]}`, feedback: x === k ? `Richtig! ${K_ERKENNEN[k]}` : `Nein. ${K_ERKENNEN[k]}` })),
          richtig: KONSTRUKTIONEN.indexOf(k),
          mischen: false,
          hinweise: ['Was ist gegeben: eine Strecke AB, ein Winkel bei S oder ein Punkt P und eine Gerade g?', 'Steht die orange Linie senkrecht? Liegt P auf g oder daneben?'],
          erklaerung: KONSTRUKTION_ERKLAERUNG,
        })
      }
    }
  }
  return ergebnis
}

const SCHRITTE: Record<Konstruktion, { schritte: string[]; falsch: string; warum: string }> = {
  mittelsenkrechte: {
    schritte: ['Zirkel in A einstechen, weiter als die halbe Strecke öffnen und einen Bogen über und unter AB zeichnen.', 'Mit der gleichen Zirkelöffnung in B einstechen und wieder einen Bogen über und unter AB zeichnen.', 'Die beiden Schnittpunkte der Bögen mit einer Geraden verbinden.'],
    falsch: 'Den Zirkel weniger weit als die halbe Strecke öffnen.',
    warum: 'Ist der Zirkel weniger weit als die halbe Strecke geöffnet, schneiden sich die Bögen nicht.',
  },
  winkelhalbierende: {
    schritte: ['Zirkel im Scheitelpunkt S einstechen und einen Bogen zeichnen, der beide Schenkel schneidet.', 'In beiden Schnittpunkten mit gleicher Zirkelöffnung einstechen und je einen Bogen im Winkelfeld zeichnen.', 'Den Scheitelpunkt S mit dem Schnittpunkt der beiden Bögen verbinden.'],
    falsch: 'Bei den beiden Bögen im Winkelfeld die Zirkelöffnung verändern.',
    warum: 'Die beiden Bögen im Winkelfeld brauchen die gleiche Zirkelöffnung. Sonst liegt der Schnittpunkt nicht in der Mitte.',
  },
  lot: {
    schritte: ['Zirkel in P einstechen und einen Bogen zeichnen, der die Gerade g zweimal schneidet.', 'In beiden Schnittpunkten mit gleicher Zirkelöffnung einstechen und je einen Bogen auf der anderen Seite von g zeichnen.', 'P mit dem Schnittpunkt der beiden Bögen verbinden.'],
    falsch: 'Zirkel in P einstechen und einen Bogen zeichnen, der g nicht erreicht.',
    warum: 'Der erste Bogen muss die Gerade g zweimal schneiden. Sonst fehlen die beiden Punkte für den nächsten Schritt.',
  },
  senkrechte: {
    schritte: ['Zirkel in P einstechen und auf beiden Seiten von P einen kleinen Bogen zeichnen, der g schneidet.', 'Den Zirkel weiter öffnen. In beiden Schnittpunkten einstechen und je einen Bogen über g zeichnen.', 'P mit dem Schnittpunkt der beiden Bögen verbinden.'],
    falsch: 'Für die Bögen über g den Zirkel gleich weit öffnen wie beim ersten Bogen.',
    warum: 'Mit der gleichen Öffnung treffen sich die Bögen nur in P. Es gibt keinen neuen Punkt. Der Zirkel muss weiter geöffnet sein.',
  },
  parallele: {
    schritte: ['Von P aus das Lot auf die Gerade g zeichnen.', 'Das Geodreieck in P so anlegen, dass seine Mittellinie genau auf dem Lot liegt.', 'Entlang der langen Kante eine Gerade durch P zeichnen.'],
    falsch: 'Durch P eine Linie zeichnen, die ungefähr gleich schräg aussieht wie g.',
    warum: 'Nach Augenmass wird die Linie nicht genau parallel. Sie muss senkrecht auf dem Lot stehen, so wie g.',
  },
}

/**
 * Vorlage «Was ist Schritt 1, 2 oder 3?» (Lernziel w6-konstruieren, 4 Antworten gemischt).
 * Die drei Schritte der Konstruktion und ein typischer Fehler als falsche Antwort.
 */
export function konstruktionReihenfolgeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (const k of KONSTRUKTIONEN) {
    const { schritte, falsch, warum } = SCHRITTE[k]
    const ziel = k === 'mittelsenkrechte' ? 'die Mittelsenkrechte der Strecke AB' : k === 'winkelhalbierende' ? 'die Winkelhalbierende des Winkels bei S' : k === 'lot' ? 'das Lot von P auf die Gerade g' : k === 'senkrechte' ? 'die Senkrechte zur Geraden g im Punkt P (P liegt auf g)' : 'die Parallele zu g durch P'
    schritte.forEach((richtig, n) => {
      const andere = schritte.filter((_, j) => j !== n)
      ergebnis.push({
        id: `konstruktion-reihenfolge-${k}-${n + 1}`,
        vorlage: 'konstruktion-reihenfolge',
        schwierigkeit: n === 0 ? 1 : n === 2 ? 2 : 3,
        themaId,
        stufe,
        frage: `Du konstruierst ${ziel}. Was ist Schritt ${n + 1}?`,
        bild: { svg: konstruktionSvg(konstruktionTeile(k, 1), 0), alt: 'Die fertige Konstruktion zur Hilfe. Die konstruierte Linie ist orange.' },
        antworten: [
          { text: richtig, feedback: `Richtig! Das ist Schritt ${n + 1}.` },
          ...andere.map((x) => ({ text: x, feedback: `Das ist Schritt ${schritte.indexOf(x) + 1}. Schritt ${n + 1} heisst: ${richtig}` })),
          { text: falsch, feedback: `Nein. ${warum}` },
        ],
        richtig: 0,
        mischen: true,
        hinweise: ['Schau die fertige Konstruktion an: Welche Bögen wurden zuerst gezeichnet?', 'Die gerade Linie zeichnet man immer zuletzt.'],
        erklaerung: KONSTRUKTION_ERKLAERUNG,
      })
    })
  }
  return ergebnis
}

/**
 * Vorlage «Was gilt für die Linie?» (Lernziel w6-eigenschaften, 4 Antworten gemischt).
 * Eigenschaften der vier Grundkonstruktionen, auch umgekehrt gefragt.
 */
export function konstruktionEigenschaftAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const fragen: { id: string; frage: string; richtig: string; falsch: [string, string][]; s: Schwierigkeit }[] = [
    { id: 'ms-punkt', frage: 'Was gilt für jeden Punkt auf der Mittelsenkrechten der Strecke AB?', richtig: 'Er ist gleich weit von A und von B entfernt.', falsch: [['Er ist gleich weit von zwei Schenkeln entfernt.', 'Das gilt für die Winkelhalbierende.'], ['Er liegt auf der Strecke AB.', 'Nur ein Punkt der Mittelsenkrechten liegt auf AB: die Mitte.'], ['Er ist der Mittelpunkt von AB.', 'Es gibt nur einen Mittelpunkt. Die Mittelsenkrechte hat viele Punkte.']], s: 1 },
    { id: 'ms-winkel', frage: 'Wie schneidet die Mittelsenkrechte die Strecke AB?', richtig: 'In der Mitte und rechtwinklig.', falsch: [['In der Mitte, aber schräg.', 'Die Mittelsenkrechte steht senkrecht auf AB: 90°.'], ['Rechtwinklig, aber irgendwo.', 'Sie geht genau durch die Mitte von AB.'], ['Gar nicht, sie ist parallel zu AB.', 'Sie schneidet AB in der Mitte.']], s: 1 },
    { id: 'wh-punkt', frage: 'Was gilt für jeden Punkt auf der Winkelhalbierenden?', richtig: 'Er ist gleich weit von beiden Schenkeln entfernt.', falsch: [['Er ist gleich weit von zwei Punkten A und B entfernt.', 'Das gilt für die Mittelsenkrechte.'], ['Er ist gleich weit vom Scheitelpunkt entfernt.', 'Die Punkte sind verschieden weit vom Scheitelpunkt entfernt.'], ['Er liegt auf einem Schenkel.', 'Die Winkelhalbierende liegt zwischen den Schenkeln.']], s: 2 },
    { id: 'wh-teilt', frage: 'Was macht die Winkelhalbierende mit dem Winkel?', richtig: 'Sie teilt ihn in zwei gleich grosse Winkel.', falsch: [['Sie verdoppelt ihn.', 'Sie halbiert den Winkel, sie verdoppelt ihn nicht.'], ['Sie teilt ihn in zwei rechte Winkel.', 'Zwei rechte Winkel gibt es nur, wenn der Winkel 180° hat.'], ['Sie teilt den gegenüberliegenden Schenkel in zwei gleiche Teile.', 'Sie teilt den Winkel, nicht eine Strecke.']], s: 1 },
    { id: 'lot-winkel', frage: 'Welchen Winkel bildet das Lot mit der Geraden g?', richtig: '90°', falsch: [['45°', 'Das Lot steht senkrecht auf g.'], ['180°', '180° wäre eine gerade Linie. Das Lot steht senkrecht auf g.'], ['Das hängt vom Punkt P ab.', 'Egal wo P liegt: Das Lot steht immer senkrecht auf g.']], s: 1 },
    { id: 'sk-lot', frage: 'Was ist der Unterschied zwischen dem Lot von P auf g und der Senkrechten in P?', richtig: 'Beim Lot liegt P neben g, bei der Senkrechten liegt P auf g.', falsch: [['Beim Lot liegt P auf g, bei der Senkrechten liegt P neben g.', 'Es ist umgekehrt: Beim Lot liegt P neben g.'], ['Das Lot steht senkrecht auf g, die Senkrechte steht schräg.', 'Beide stehen senkrecht auf g: 90°.'], ['Das Lot ist parallel zu g.', 'Das Lot steht senkrecht auf g. Parallel ist die Parallele.']], s: 2 },
    { id: 'lot-kurz', frage: 'Was ist der kürzeste Weg von einem Punkt P zu einer Geraden g?', richtig: 'Das Lot von P auf g.', falsch: [['Eine Parallele zu g durch P.', 'Die Parallele trifft g nie.'], ['Jeder Weg von P zu g ist gleich lang.', 'Schräge Wege sind länger als der senkrechte.'], ['Eine schräge Linie von P zu g.', 'Schräge Wege sind länger als der senkrechte.']], s: 2 },
    { id: 'par-abstand', frage: 'Was gilt für eine Parallele h zur Geraden g?', richtig: 'h hat überall den gleichen Abstand zu g.', falsch: [['h schneidet g rechtwinklig.', 'Das wäre eine Senkrechte, keine Parallele.'], ['h schneidet g irgendwo weit weg.', 'Parallelen schneiden sich nie.'], ['h ist immer kürzer als g.', 'Geraden sind unendlich lang. Wichtig ist der gleiche Abstand.']], s: 1 },
    { id: 'um-ms', frage: 'Alle Punkte, die gleich weit von A und von B entfernt sind, liegen auf …', richtig: 'der Mittelsenkrechten von AB.', falsch: [['der Winkelhalbierenden.', 'Die Winkelhalbierende gehört zu zwei Schenkeln, nicht zu zwei Punkten.'], ['einer Parallelen zu AB.', 'Eine Parallele zu AB hat überall den gleichen Abstand zur Strecke, nicht zu A und B.'], ['der Strecke AB.', 'Nur die Mitte von AB ist gleich weit von A und B entfernt.']], s: 2 },
    { id: 'um-wh', frage: 'Alle Punkte im Winkelfeld, die gleich weit von beiden Schenkeln entfernt sind, liegen auf …', richtig: 'der Winkelhalbierenden.', falsch: [['der Mittelsenkrechten.', 'Die Mittelsenkrechte gehört zu zwei Punkten, nicht zu zwei Schenkeln.'], ['einem Lot.', 'Ein Lot steht senkrecht auf einer Geraden.'], ['einem Schenkel.', 'Auf einem Schenkel ist der Abstand zu diesem Schenkel 0.']], s: 2 },
    { id: 'um-par', frage: 'Alle Punkte auf einer Seite von g, die genau 3 cm von g entfernt sind, liegen auf …', richtig: 'einer Parallelen zu g.', falsch: [['einem Lot auf g.', 'Auf dem Lot hat jeder Punkt einen anderen Abstand zu g.'], ['einem Kreis um einen Punkt von g.', 'Ein Kreis hat den gleichen Abstand zu einem Punkt, nicht zu einer Geraden.'], ['der Mittelsenkrechten.', 'Die Mittelsenkrechte gehört zu einer Strecke AB.']], s: 3 },
  ]
  for (const f of fragen) {
    ergebnis.push({
      id: `konstruktion-eigenschaft-${f.id}`,
      vorlage: 'konstruktion-eigenschaft',
      schwierigkeit: f.s,
      themaId,
      stufe,
      frage: f.frage,
      bild: null,
      antworten: [{ text: f.richtig, feedback: 'Richtig!' }, ...f.falsch.map(([text, warum]) => ({ text, feedback: `Nein. ${warum}` }))],
      richtig: 0,
      mischen: true,
      hinweise: ['Denke an das Bild der Konstruktion.', 'Mittelsenkrechte: zwei Punkte. Winkelhalbierende: zwei Schenkel. Lot: senkrecht. Parallele: gleicher Abstand.'],
      erklaerung: KONSTRUKTION_ERKLAERUNG,
    })
  }
  return ergebnis
}

/**
 * Vorlage «Mit den Eigenschaften rechnen» (Lernziel w6-eigenschaften, Zahl eintippen).
 * Halbe Strecke, gleicher Abstand zu A und B, halber Winkel, gleicher Abstand zur Parallelen.
 */
export function konstruktionRechnenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const neu = (id: string, s: Schwierigkeit, frage: string, wert: number, einheit: 'cm' | 'Grad', weg: string, fehler: { wert: number; text: string }[], hinweise: [string, string]) =>
    ergebnis.push({
      id: `konstruktion-rechnen-${id}`,
      vorlage: 'konstruktion-rechnen',
      schwierigkeit: s,
      themaId,
      stufe,
      frage,
      bild: null,
      antworten: [{ text: einheit === 'cm' ? `${wert} cm` : `${wert}°`, feedback: `Richtig! ${weg}` }],
      richtig: 0,
      mischen: false,
      zahl: { ...zahlFeld(wert, weg, 'Das stimmt noch nicht. Denke an die Eigenschaft der Linie.', fehler), etikett: einheit === 'cm' ? 'cm:' : 'Grad:' },
      hinweise,
      erklaerung: KONSTRUKTION_ERKLAERUNG,
    })
  for (const l of [6, 8, 10, 12, 14, 16]) {
    neu(`ms-halb-${l}`, 1, `Die Strecke AB ist ${l} cm lang. Die Mittelsenkrechte schneidet AB im Punkt M. Wie lang ist AM?`, l / 2, 'cm', `Die Mittelsenkrechte geht durch die Mitte von AB. ${l} cm : 2 = ${l / 2} cm.`, [{ wert: l, text: `${l} cm ist die ganze Strecke AB. M liegt in der Mitte.` }], ['Die Mittelsenkrechte geht genau durch die Mitte von AB.', `Rechne ${l} cm : 2.`])
  }
  for (const [d, ab] of [[5, 6], [7, 10], [9, 8], [4, 6], [11, 12]]) {
    neu(`ms-gleich-${d}`, 2, `Die Strecke AB ist ${ab} cm lang. Der Punkt P liegt auf der Mittelsenkrechten von AB und ist ${d} cm von A entfernt. Wie weit ist P von B entfernt?`, d, 'cm', `Jeder Punkt auf der Mittelsenkrechten ist gleich weit von A und von B entfernt: ${d} cm.`, [{ wert: ab / 2, text: `${ab / 2} cm ist die halbe Strecke AB. Gesucht ist der Abstand von P zu B.` }, { wert: ab, text: `${ab} cm ist die Strecke AB. Gesucht ist der Abstand von P zu B.` }], ['Was gilt für jeden Punkt auf der Mittelsenkrechten?', 'P ist gleich weit von A und von B entfernt.'])
  }
  for (const w of [40, 60, 80, 90, 110, 130, 150, 70, 50]) {
    neu(`wh-${w}`, w % 20 === 0 ? 1 : 2, `Ein Winkel misst ${w}°. Die Winkelhalbierende teilt ihn. Wie gross ist jeder der beiden Teile?`, w / 2, 'Grad', `Die Winkelhalbierende teilt den Winkel in zwei gleich grosse Teile. ${w}° : 2 = ${w / 2}°.`, [{ wert: w, text: `${w}° ist der ganze Winkel. Teile ihn durch 2.` }, { wert: 2 * w, text: 'Die Winkelhalbierende halbiert den Winkel, sie verdoppelt ihn nicht.' }, { wert: 90 - w / 2, text: `Du hast mit 90° gerechnet. Rechne ${w}° : 2.` }], ['Die Winkelhalbierende teilt den Winkel in zwei gleich grosse Teile.', `Rechne ${w}° : 2.`])
  }
  for (const a of [2, 3, 4, 5, 6]) {
    neu(`par-${a}`, 2, `Die Gerade h ist parallel zu g. Der Abstand von h zu g ist ${a} cm. Der Punkt Q liegt auf h. Wie weit ist Q von g entfernt?`, a, 'cm', `Eine Parallele hat überall den gleichen Abstand zu g. Q ist also ${a} cm von g entfernt.`, [{ wert: 2 * a, text: 'Der Abstand verändert sich nicht. Eine Parallele hat überall den gleichen Abstand.' }], ['Was gilt für eine Parallele zu g?', 'Der Abstand ist überall gleich gross.'])
  }
  return ergebnis
}

/* ---------------- Level 7: Dreiecke konstruieren und besondere Kreise ---------------- */

const DREIECK_KONSTRUIEREN_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Drei Seiten', text: 'Lege drei Stäbe zu einem Dreieck. Das klappt nur, wenn die zwei kürzeren Stäbe zusammen länger sind als der längste. Sonst kommen sie oben nicht zusammen.', bild: null },
    { titel: 'Genug Angaben', text: 'Ein Dreieck ist eindeutig, wenn du drei passende Angaben hast: drei Seiten, zwei Seiten mit dem Winkel dazwischen oder eine Seite mit den beiden Winkeln daran.', bild: null },
    { titel: 'Nur Winkel reichen nicht', text: 'Kennst du nur die drei Winkel, gibt es kleine und grosse Dreiecke mit genau diesen Winkeln. Die Grösse ist dann nicht festgelegt.', bild: null },
  ],
  merkeTitel: 'Dreiecke konstruieren',
  merke: 'Zwei kürzere Seiten zusammen > längste Seite.\nEindeutig: 3 Seiten, 2 Seiten mit Winkel dazwischen, 1 Seite mit 2 Winkeln.\nNur 3 Winkel: Grösse fehlt.',
  merkeBild: null,
  kontrolle: null,
}

/**
 * Vorlage «Gibt es ein Dreieck mit diesen Seiten?» (Lernziel w7-dreieck, 4 Antworten in fester Reihenfolge).
 * Dreiecksungleichung. Typische Fehler: «mit drei Seiten geht es immer», gleich lang wird für möglich gehalten.
 */
export function dreiecksungleichungAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const tripel: [number, number, number][] = [
    [3, 4, 5], [5, 5, 8], [4, 6, 7], [6, 7, 12], [2, 9, 10], [5, 8, 4],
    [2, 3, 7], [3, 4, 9], [1, 5, 8], [4, 2, 10], [3, 3, 8],
    [3, 4, 7], [5, 6, 11], [2, 8, 6], [4, 5, 9],
  ]
  tripel.forEach((t, i) => {
    const s = [...t].sort((x, y) => x - y)
    const kurz = s[0] + s[1]
    const fall = kurz > s[2] ? 0 : kurz < s[2] ? 1 : 2
    const rechnung = `Die zwei kürzeren Seiten: ${s[0]} cm + ${s[1]} cm = ${kurz} cm. Die längste Seite: ${s[2]} cm.`
    const urteil = ['Die zwei kürzeren sind zusammen länger: Das Dreieck gibt es.', 'Die zwei kürzeren sind zusammen zu kurz: Sie kommen nicht zusammen.', 'Die zwei kürzeren sind genau so lang wie die längste: Das «Dreieck» wird ganz flach, eine Linie.'][fall]
    const antworten = [
      'Ja, die zwei kürzeren Seiten sind zusammen länger als die längste.',
      'Nein, die zwei kürzeren Seiten sind zusammen zu kurz.',
      'Nein, die zwei kürzeren Seiten sind zusammen genau so lang wie die längste.',
      'Ja, mit drei Seiten gibt es immer ein Dreieck.',
    ]
    ergebnis.push({
      id: `dreiecksungleichung-${i}`,
      vorlage: 'dreiecksungleichung',
      schwierigkeit: fall === 2 ? 3 : Math.abs(kurz - s[2]) <= 2 ? 2 : 1,
      themaId,
      stufe,
      frage: `Gibt es ein Dreieck mit den Seiten ${t[0]} cm, ${t[1]} cm und ${t[2]} cm?`,
      bild: null,
      antworten: antworten.map((text, j) => ({ text, feedback: j === fall ? `Richtig! ${rechnung} ${urteil}` : j === 3 ? `Nein, nicht mit allen Längen geht es. ${rechnung} ${urteil}` : `Nein. ${rechnung} ${urteil}` })),
      richtig: fall,
      mischen: false,
      hinweise: ['Suche die längste Seite. Zähle die beiden anderen zusammen.', 'Sind die beiden kürzeren zusammen länger, genau gleich lang oder kürzer als die längste?'],
      erklaerung: DREIECK_KONSTRUIEREN_ERKLAERUNG,
    })
  })
  return ergebnis
}

/**
 * Vorlage «Ist das Dreieck eindeutig?» (Lernziel w7-dreieck, 4 Antworten in fester Reihenfolge).
 * SSS, SWS, WSW: eindeutig. WWW (Summe 180): Grösse fehlt. WWW (Summe nicht 180): gibt es nicht.
 */
export function dreieckEindeutigAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  type Fall = { text: string; richtig: 0 | 1 | 2; grund: string; s: Schwierigkeit }
  const faelle: Fall[] = [
    { text: 'a = 5 cm, b = 6 cm, c = 7 cm', richtig: 0, grund: 'Drei Seiten, und die zwei kürzeren sind zusammen länger als die längste. Das Dreieck ist eindeutig.', s: 1 },
    { text: 'a = 4 cm, b = 4 cm, c = 6 cm', richtig: 0, grund: 'Drei Seiten, und die zwei kürzeren sind zusammen länger als die längste. Das Dreieck ist eindeutig.', s: 1 },
    { text: 'b = 5 cm, c = 7 cm und der Winkel α = 50° zwischen diesen Seiten', richtig: 0, grund: 'Zwei Seiten und der Winkel dazwischen legen das Dreieck fest.', s: 2 },
    { text: 'a = 6 cm, b = 4 cm und der Winkel γ = 80° zwischen diesen Seiten', richtig: 0, grund: 'Zwei Seiten und der Winkel dazwischen legen das Dreieck fest.', s: 2 },
    { text: 'c = 8 cm und die Winkel α = 40° und β = 60° an dieser Seite', richtig: 0, grund: 'Eine Seite und die beiden Winkel daran legen das Dreieck fest.', s: 2 },
    { text: 'a = 5 cm und die Winkel β = 70° und γ = 45° an dieser Seite', richtig: 0, grund: 'Eine Seite und die beiden Winkel daran legen das Dreieck fest.', s: 2 },
    { text: 'α = 50°, β = 60°, γ = 70°', richtig: 1, grund: 'Nur Winkel sind bekannt. Es gibt kleine und grosse Dreiecke mit diesen Winkeln.', s: 3 },
    { text: 'α = 90°, β = 30°, γ = 60°', richtig: 1, grund: 'Nur Winkel sind bekannt. Es gibt kleine und grosse Dreiecke mit diesen Winkeln.', s: 3 },
    { text: 'α = 60°, β = 60°, γ = 60°', richtig: 1, grund: 'Nur Winkel sind bekannt. Gleichseitige Dreiecke gibt es in jeder Grösse.', s: 3 },
    { text: 'α = 80°, β = 70°, γ = 50°', richtig: 2, grund: '80° + 70° + 50° = 200°. Im Dreieck müssen es 180° sein.', s: 3 },
    { text: 'a = 3 cm, b = 4 cm, c = 9 cm', richtig: 2, grund: '3 cm + 4 cm = 7 cm ist kürzer als 9 cm. Die Seiten kommen nicht zusammen.', s: 2 },
    { text: 'c = 6 cm und die Winkel α = 100° und β = 90° an dieser Seite', richtig: 2, grund: '100° + 90° sind schon mehr als 180°. Die beiden Schenkel treffen sich nie.', s: 3 },
  ]
  const antworten = [
    'Ja, das Dreieck ist eindeutig festgelegt.',
    'Nein, es gibt verschieden grosse Dreiecke damit.',
    'Nein, dieses Dreieck gibt es gar nicht.',
    'Nein, man braucht immer alle drei Seiten und alle drei Winkel.',
  ]
  faelle.forEach((f, i) => {
    ergebnis.push({
      id: `dreieck-eindeutig-${i}`,
      vorlage: 'dreieck-eindeutig',
      schwierigkeit: f.s,
      themaId,
      stufe,
      frage: `Von einem Dreieck kennst du: ${f.text}. Kannst du es eindeutig konstruieren?`,
      bild: null,
      antworten: antworten.map((text, j) => ({ text, feedback: j === f.richtig ? `Richtig! ${f.grund}` : j === 3 ? `Nein, drei passende Angaben reichen. ${f.grund}` : `Nein. ${f.grund}` })),
      richtig: f.richtig,
      mischen: false,
      hinweise: ['Sind es Seiten, Winkel oder beides?', 'Drei Seiten, zwei Seiten mit Winkel dazwischen oder eine Seite mit zwei Winkeln daran: eindeutig. Nur Winkel: Die Grösse fehlt.'],
      erklaerung: DREIECK_KONSTRUIEREN_ERKLAERUNG,
    })
  })
  return ergebnis
}

const KREISE_ERKLAERUNG: Erklaerung = {
  schritte: [
    { titel: 'Umkreis', text: 'Der Umkreis geht durch alle drei Ecken. Sein Mittelpunkt ist gleich weit von allen Ecken entfernt. Darum liegt er auf den Mittelsenkrechten der Seiten.', bild: null },
    { titel: 'Inkreis', text: 'Der Inkreis liegt innen und berührt alle drei Seiten. Sein Mittelpunkt ist gleich weit von allen Seiten entfernt. Darum liegt er auf den Winkelhalbierenden.', bild: null },
    { titel: 'Thaleskreis', text: 'Zeichne einen Halbkreis über der Strecke AB. Liegt C auf diesem Halbkreis, ist der Winkel bei C immer 90°.', bild: null },
  ],
  merkeTitel: 'Besondere Kreise',
  merke: 'Umkreis: durch die Ecken, Mittelsenkrechten.\nInkreis: berührt die Seiten, Winkelhalbierende.\nThaleskreis: Winkel bei C = 90°.',
  merkeBild: null,
  kontrolle: null,
}

/** Dreieck mit Umkreis oder Inkreis und dessen Mittelpunkt (ohne Hilfslinien, damit die Antwort nicht im Bild steht) */
function kreisDreieckSvg(ecken: Punkt[], art: 'um' | 'in'): string {
  const [a, b, c] = ecken.map(([x, y]): Punkt => [x, -y])
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]))
  const sq = (q: Punkt) => q[0] * q[0] + q[1] * q[1]
  let m: Punkt
  let r: number
  if (art === 'um') {
    m = [(sq(a) * (b[1] - c[1]) + sq(b) * (c[1] - a[1]) + sq(c) * (a[1] - b[1])) / d, (sq(a) * (c[0] - b[0]) + sq(b) * (a[0] - c[0]) + sq(c) * (b[0] - a[0])) / d]
    r = Math.hypot(a[0] - m[0], a[1] - m[1])
  } else {
    const la = Math.hypot(b[0] - c[0], b[1] - c[1])
    const lb = Math.hypot(a[0] - c[0], a[1] - c[1])
    const lc = Math.hypot(a[0] - b[0], a[1] - b[1])
    const u = la + lb + lc
    m = [(la * a[0] + lb * b[0] + lc * c[0]) / u, (la * a[1] + lb * b[1] + lc * c[1]) / u]
    const s = u / 2
    r = Math.sqrt(((s - la) * (s - lb) * (s - lc)) / s)
  }
  const kreis = `<circle cx="${m[0].toFixed(1)}" cy="${m[1].toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${ORANGE}" stroke-width="4"/>`
  const drei = `<polygon points="${[a, b, c].map(p).join(' ')}" fill="${BLAU_HELL}" fill-opacity="0.5" stroke="${LINIE}" stroke-width="4.5" stroke-linejoin="round"/>`
  const punkt = `<circle cx="${m[0].toFixed(1)}" cy="${m[1].toFixed(1)}" r="5" fill="${ORANGE}" stroke="${LINIE}" stroke-width="2"/>`
  const rand: Punkt[] = art === 'um' ? [[m[0] - r, m[1] - r], [m[0] + r, m[1] + r]] : [a, b, c]
  return rahmen([...rand, a, b, c], 14, drei + kreis + punkt)
}

/**
 * Vorlage «Umkreis oder Inkreis?» (Lernziel w7-kreise, 4 Antworten in fester Reihenfolge).
 * A) Bild: Welcher Kreis, und wie findet man seinen Mittelpunkt? B) Ohne Bild: Schnittpunkt welcher Linien?
 */
export function umkreisInkreisAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  const dreiecke: Punkt[][] = [
    [[0, 0], [300, 0], [110, 190]], [[0, 0], [280, 0], [200, 160]], [[0, 0], [300, 0], [150, 120]], [[0, 0], [260, 0], [40, 200]], [[0, 0], [300, 0], [230, 90]],
  ]
  const antworten = ['Umkreis: Schnittpunkt der Mittelsenkrechten', 'Inkreis: Schnittpunkt der Winkelhalbierenden', 'Umkreis: Schnittpunkt der Winkelhalbierenden', 'Inkreis: Schnittpunkt der Mittelsenkrechten']
  const GRUND = {
    um: 'Der Kreis geht durch alle drei Ecken: Das ist der Umkreis. Sein Mittelpunkt ist gleich weit von den Ecken entfernt, also der Schnittpunkt der Mittelsenkrechten.',
    in: 'Der Kreis liegt innen und berührt alle drei Seiten: Das ist der Inkreis. Sein Mittelpunkt ist gleich weit von den Seiten entfernt, also der Schnittpunkt der Winkelhalbierenden.',
  }
  dreiecke.forEach((d, i) => {
    for (const art of ['um', 'in'] as const) {
      const richtig = art === 'um' ? 0 : 1
      ergebnis.push({
        id: `umkreis-inkreis-${art}-${i}`,
        vorlage: 'umkreis-inkreis',
        schwierigkeit: 2,
        themaId,
        stufe,
        frage: 'Welcher Kreis ist orange gezeichnet? Und wie findet man seinen Mittelpunkt?',
        bild: { svg: kreisDreieckSvg(d, art), alt: art === 'um' ? 'Ein Dreieck. Ein oranger Kreis geht durch alle drei Ecken.' : 'Ein Dreieck. Ein oranger Kreis liegt innen und berührt alle drei Seiten.' },
        antworten: antworten.map((text, j) => ({ text, feedback: j === richtig ? `Richtig! ${GRUND[art]}` : j === 3 - richtig + (art === 'um' ? -1 : 1) ? `Der Name stimmt, aber die Linien nicht. ${GRUND[art]}` : `Nein. ${GRUND[art]}` })),
        richtig,
        mischen: false,
        hinweise: ['Geht der Kreis durch die Ecken, oder berührt er die Seiten?', 'Gleich weit von den Ecken: Mittelsenkrechten. Gleich weit von den Seiten: Winkelhalbierende.'],
        erklaerung: KREISE_ERKLAERUNG,
      })
    }
  })
  // B) ohne Bild
  const fragen: { id: string; frage: string; richtig: number; grund: string }[] = [
    { id: 'um', frage: 'Ein Kreis soll durch alle drei Ecken eines Dreiecks gehen. Wo liegt sein Mittelpunkt?', richtig: 0, grund: GRUND.um },
    { id: 'in', frage: 'Ein Kreis soll im Dreieck alle drei Seiten berühren. Wo liegt sein Mittelpunkt?', richtig: 1, grund: GRUND.in },
    { id: 'ecken', frage: 'Ein Punkt soll von allen drei Ecken eines Dreiecks gleich weit entfernt sein. Welcher Punkt ist das?', richtig: 0, grund: 'Gleich weit von den Ecken: Das ist der Mittelpunkt vom Umkreis, der Schnittpunkt der Mittelsenkrechten.' },
    { id: 'seiten', frage: 'Ein Punkt soll von allen drei Seiten eines Dreiecks gleich weit entfernt sein. Welcher Punkt ist das?', richtig: 1, grund: 'Gleich weit von den Seiten: Das ist der Mittelpunkt vom Inkreis, der Schnittpunkt der Winkelhalbierenden.' },
  ]
  for (const f of fragen) {
    ergebnis.push({
      id: `umkreis-inkreis-frage-${f.id}`,
      vorlage: 'umkreis-inkreis',
      schwierigkeit: 3,
      themaId,
      stufe,
      frage: f.frage,
      bild: null,
      antworten: antworten.map((text, j) => ({ text, feedback: j === f.richtig ? `Richtig! ${f.grund}` : `Nein. ${f.grund}` })),
      richtig: f.richtig,
      mischen: false,
      hinweise: ['Geht es um die Ecken oder um die Seiten?', 'Gleich weit von zwei Punkten: Mittelsenkrechte. Gleich weit von zwei Seiten: Winkelhalbierende.'],
      erklaerung: KREISE_ERKLAERUNG,
    })
  }
  return ergebnis
}

/** Thaleskreis: Durchmesser AB, C auf dem Kreis so, dass der Winkel bei A «a» Grad misst */
function thalesSvg(a: number, gesucht: 'B' | 'C'): string {
  const R = 140
  const A: Punkt = [-R, 0]
  const B: Punkt = [R, 0]
  const C: Punkt = hin([0, 0], 2 * a, R)
  const richtung = (von: Punkt, nach: Punkt) => (Math.atan2(-(nach[1] - von[1]), nach[0] - von[0]) * 180) / Math.PI
  const bogen = (ecke: Punkt, nach: Punkt, weite: number, art: 'gegeben' | 'gesucht', text: string) => {
    const start = richtung(ecke, nach)
    const r = weite < 40 ? 40 : 30
    const t = hin(ecke, start + weite / 2, weite < 40 ? 70 : 52)
    return sektor(ecke, start, weite, r, art === 'gesucht' ? ORANGE_HELL : BLAU_HELL, art === 'gesucht' ? LINIE : BLAU) + `<text x="${t[0].toFixed(1)}" y="${(t[1] + 7).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="19" font-weight="700" fill="${art === 'gesucht' ? '#9a5b00' : BLAU}">${text}</text>`
  }
  const teile = [
    `<path d="M${-R} 0 A${R} ${R} 0 0 1 ${R} 0" fill="none" stroke="${ZIRKEL}" stroke-width="3"/>`,
    `<polygon points="${[A, B, C].map(p).join(' ')}" fill="#ffffff" stroke="${LINIE}" stroke-width="4.5" stroke-linejoin="round"/>`,
    bogen(A, B, a, 'gegeben', `${a}°`),
    gesucht === 'B' ? bogen(B, C, 90 - a, 'gesucht', '?') : bogen(C, A, 90, 'gesucht', '?'),
    `<circle cx="0" cy="0" r="4" fill="${ZIRKEL}"/>`,
  ]
  const name = (q: Punkt, t: string, dx: number, dy: number) => `<text x="${(q[0] + dx).toFixed(1)}" y="${(q[1] + dy).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="${LINIE}">${t}</text>`
  const cRichtung = hin(C, 2 * a, 24)
  teile.push(name(A, 'A', -20, 8), name(B, 'B', 20, 8), name(cRichtung, 'C', 0, 8))
  return rahmen([[-R - 34, -R - 34], [R + 34, 20]], 6, teile.join(''))
}

/**
 * Vorlage «Thaleskreis» (Lernziel w7-kreise, Zahl eintippen).
 * AB ist ein Durchmesser, C liegt auf dem Kreis. A) Winkel bei C (immer 90°). B) Winkel bei B: 90° − a.
 */
export function thaleskreisAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  for (const a of [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70]) {
    for (const gesucht of ['B', 'C'] as const) {
      if (gesucht === 'C' && a % 10 !== 0) continue
      const w = gesucht === 'C' ? 90 : 90 - a
      const weg = gesucht === 'C' ? 'C liegt auf dem Halbkreis über AB (Thaleskreis). Darum ist der Winkel bei C ein rechter Winkel: 90°.' : `Der Winkel bei C ist 90° (Thaleskreis). Im Dreieck sind alle Winkel zusammen 180°. 180° − 90° − ${a}° = ${w}°.`
      ergebnis.push({
        id: `thaleskreis-${a}-${gesucht}`,
        vorlage: 'thaleskreis',
        schwierigkeit: gesucht === 'C' ? 2 : a % 10 === 0 ? 2 : 3,
        themaId,
        stufe,
        frage: `Über der Strecke AB ist ein Halbkreis gezeichnet. C liegt auf dem Halbkreis. Wie gross ist der Winkel bei ${gesucht}?`,
        bild: { svg: thalesSvg(a, gesucht), alt: `Ein Halbkreis über der Strecke AB. Der Punkt C liegt auf dem Halbkreis. Der Winkel bei A misst ${a} Grad.` },
        antworten: [{ text: `${w}°`, feedback: `Richtig! ${weg}` }],
        richtig: 0,
        mischen: false,
        zahl: zahlFeld(w, weg, gesucht === 'C' ? 'Das stimmt noch nicht. Denke an den Thaleskreis.' : 'Das stimmt noch nicht. Wie gross ist zuerst der Winkel bei C?', gesucht === 'C'
          ? [{ wert: 180 - a, text: 'Den Winkel bei B kennst du nicht. Du brauchst ihn aber auch nicht: C liegt auf dem Thaleskreis.' }, { wert: a, text: 'Der Winkel bei C ist nicht gleich wie bei A. C liegt auf dem Thaleskreis.' }]
          : [{ wert: 180 - a, text: `Du hast den Winkel bei C vergessen. Er ist 90°. Rechne 180° − 90° − ${a}°.` }, { wert: a, text: 'Das Dreieck ist nicht gleichschenklig. Rechne mit dem rechten Winkel bei C.' }, { wert: 90, text: '90° ist der Winkel bei C. Gesucht ist der Winkel bei B.' }]),
        hinweise: ['Liegt C auf dem Halbkreis über AB, ist der Winkel bei C immer 90°.', gesucht === 'C' ? 'Das heisst Satz des Thales.' : `Rechne 180° − 90° − ${a}°.`],
        erklaerung: KREISE_ERKLAERUNG,
      })
    }
  }
  return ergebnis
}

/** Alle Aufgaben des Themas (Level 1 bis 7) */
export function winkelAufgaben(themaId: string): Aufgabe[] {
  return [
    ...winkelArtAufgaben(themaId, 1), ...winkelUhrAufgaben(themaId, 1), ...winkelTeileAufgaben(themaId, 1), ...winkelVergleichenAufgaben(themaId, 1),
    ...winkelMessenAufgaben(themaId, 2), ...winkelUeberstumpfAufgaben(themaId, 2), ...winkelSchaetzenAufgaben(themaId, 2), ...winkelUhrGradAufgaben(themaId, 2), ...winkelBezeichnenAufgaben(themaId, 2),
    ...nebenwinkelAufgaben(themaId, 3), ...vollwinkelAufgaben(themaId, 3), ...scheitelwinkelAufgaben(themaId, 3), ...winkelPaareAufgaben(themaId, 3),
    ...dreieckWinkelAufgaben(themaId, 4), ...dreieckMoeglichAufgaben(themaId, 4), ...viereckWinkelAufgaben(themaId, 4), ...vieleckSummeAufgaben(themaId, 4),
    ...parallelenWinkelAufgaben(themaId, 5), ...parallelenPaareAufgaben(themaId, 5), ...gleichschenkligAufgaben(themaId, 5), ...dreieckArtAufgaben(themaId, 5),
    ...konstruktionErkennenAufgaben(themaId, 6), ...konstruktionReihenfolgeAufgaben(themaId, 6), ...konstruktionEigenschaftAufgaben(themaId, 6), ...konstruktionRechnenAufgaben(themaId, 6),
    ...dreiecksungleichungAufgaben(themaId, 7), ...dreieckEindeutigAufgaben(themaId, 7), ...umkreisInkreisAufgaben(themaId, 7), ...thaleskreisAufgaben(themaId, 7),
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
  'winkel-bezeichnen': 'Winkel bezeichnen (Auswahl)',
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
  'konstruktion-erkennen': 'Welche Konstruktion ist das? (Auswahl)',
  'konstruktion-reihenfolge': 'Konstruktion: Was ist Schritt 1, 2, 3? (Auswahl)',
  'konstruktion-eigenschaft': 'Was gilt für die Linie? (Auswahl)',
  'konstruktion-rechnen': 'Mit den Eigenschaften rechnen (Eingabe)',
  'dreiecksungleichung': 'Gibt es ein Dreieck mit diesen Seiten? (Auswahl)',
  'dreieck-eindeutig': 'Ist das Dreieck eindeutig? (Auswahl)',
  'umkreis-inkreis': 'Umkreis oder Inkreis? (Auswahl)',
  'thaleskreis': 'Thaleskreis (Eingabe)',
}
