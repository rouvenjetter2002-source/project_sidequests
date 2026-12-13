/* Graphen für die Hölzchenfolgen (Level 3, Lernziel 3.4).
   Ein Graph besteht nur aus Punkten auf einem Gitter: Figurnummer nach rechts, Hölzchenzahl nach oben.
   Es gibt keine Linie zwischen den Punkten. */

export interface GraphFolge { a: number; b: number }

/** Anzahl Punkte (Figuren 1 bis 5) */
export const GRAPH_FIGUREN = 5

export const graphWert = (f: GraphFolge, n: number) => f.a * n + f.b

/** Höchster Wert auf der senkrechten Achse: ein Vielfaches von 5, für alle gezeigten Graphen gleich */
export const graphHoehe = (folgen: GraphFolge[]) => Math.max(10, Math.ceil(Math.max(...folgen.map((f) => graphWert(f, GRAPH_FIGUREN))) / 5) * 5)

/** Der Graph als SVG-Text (wird nur als Bild angezeigt). Farben fest, weil das Bild eine eigene Datei ist. */
export function graphSvg(f: GraphFolge, ymax: number, punkte: number = GRAPH_FIGUREN, hoch = false): string {
  /* hoch: höheres Bild, jede Hölzchenzahl ist beschriftet (zum genauen Ablesen) */
  const links = hoch ? 34 : 40, oben = 28, breite = hoch ? 38 : 34, unten = hoch ? 262 : 172
  const px = (x: number) => links + x * breite
  const py = (y: number) => unten - (y * (unten - oben)) / ymax
  const teile: string[] = []
  for (let x = 0; x <= GRAPH_FIGUREN; x++) teile.push(`<line x1="${px(x)}" y1="${oben}" x2="${px(x)}" y2="${unten}" stroke="${x === 0 ? '#26324a' : '#d5dbe8'}" stroke-width="${x === 0 ? 2.5 : 1.2}"/>`)
  /* Jede Hölzchenzahl hat ihre eigene Gitterlinie (dünn), jede fünfte ist kräftiger und beschriftet: So kann man genau ablesen. */
  for (let y = 0; y <= ymax; y++) teile.push(`<line x1="${links}" y1="${py(y).toFixed(1)}" x2="${px(GRAPH_FIGUREN)}" y2="${py(y).toFixed(1)}" stroke="${y === 0 ? '#26324a' : y % 5 === 0 ? '#8793b3' : '#c9d1e3'}" stroke-width="${y === 0 ? 2.5 : y % 5 === 0 ? 1.5 : 0.9}"/>`)
  for (let x = 1; x <= GRAPH_FIGUREN; x++) teile.push(`<text x="${px(x)}" y="${unten + 17}" font-size="13" font-weight="700" text-anchor="middle" fill="#26324a" font-family="sans-serif">${x}</text>`)
  const schritt = hoch ? 1 : 5
  for (let y = schritt; y <= ymax; y += schritt) teile.push(`<text x="${links - 6}" y="${(py(y) + (hoch ? 3.6 : 4.5)).toFixed(1)}" font-size="${hoch ? 10.5 : 13}" font-weight="700" text-anchor="end" fill="#26324a" font-family="sans-serif">${y}</text>`)
  teile.push(`<text x="${px(GRAPH_FIGUREN) + 2}" y="${unten + 36}" font-size="12" font-weight="700" text-anchor="end" fill="#5a6680" font-family="sans-serif">Figur</text>`)
  teile.push(`<text x="6" y="${oben - 14}" font-size="12" font-weight="700" text-anchor="start" fill="#5a6680" font-family="sans-serif">Hölzchen</text>`)
  for (let x = 1; x <= punkte; x++) teile.push(`<circle cx="${px(x)}" cy="${py(graphWert(f, x)).toFixed(1)}" r="${hoch ? 5 : 6.5}" fill="#f5a524" stroke="#26324a" stroke-width="2.2"/>`)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 ${unten + 42}" width="480" height="${(unten + 42) * 2}" shape-rendering="geometricPrecision">${teile.join('')}</svg>`
}

/* ---- Angaben zu einer Folge als Bild-Karten (für «Was passt nicht?») ---- */
const huelle = (inhalt: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 214" width="480" height="428" shape-rendering="geometricPrecision">${inhalt}</svg>`

/** Term als Karte, zum Beispiel «3n+1» */
export function termKarteSvg(f: GraphFolge): string {
  return huelle(`<text x="120" y="125" font-size="68" font-weight="800" text-anchor="middle" fill="#26324a" font-family="sans-serif">${f.b === 0 ? `${f.a}n` : `${f.a}n+${f.b}`}</text>`)
}

/** Tabelle als Karte: Figur 1 bis 4 und ihre Hölzchenzahlen */
export function tabelleKarteSvg(f: GraphFolge): string {
  const zeilen: string[] = []
  const spalten = 4, x0 = 12, br = 54
  const zelle = (x: number, y: number, text: string | number, fett: boolean, fuell: string) =>
    `<rect x="${x}" y="${y}" width="${br}" height="54" fill="${fuell}" stroke="#26324a" stroke-width="2"/><text x="${x + br / 2}" y="${y + 36}" font-size="26" font-weight="${fett ? 800 : 700}" text-anchor="middle" fill="#26324a" font-family="sans-serif">${text}</text>`
  for (let i = 0; i < spalten; i++) {
    zeilen.push(zelle(x0 + i * br, 48, i + 1, true, '#e8edf7'))
    zeilen.push(zelle(x0 + i * br, 102, graphWert(f, i + 1), false, '#ffffff'))
  }
  return huelle(`${zeilen.join('')}<text x="${x0}" y="182" font-size="15" font-weight="700" fill="#5a6680" font-family="sans-serif">oben: Figur, unten: Hölzchen</text>`)
}

/** Bild als Karte: die Figuren 1, 2 und 3. Die Hölzchen kommen als Linien (Ort, Länge) von aussen. */
export function bildKarteSvg(plaetze: { x1: number; y1: number; x2: number; y2: number }[][], masse: { b: number; h: number }): string {
  const sk = Math.min(68 / Math.max(masse.b, 1), 100 / Math.max(masse.h, 1))
  const teile: string[] = []
  plaetze.forEach((figur, k) => {
    /* Jede Figur sitzt in ihrer eigenen Spalte: waagrecht mittig, unten auf gleicher Linie, die Beschriftung mittig darunter */
    const eigeneBreite = Math.max(...figur.map((p) => Math.max(p.x1, p.x2)))
    const mitte = 8 + k * 76 + 38
    const ox = mitte - (eigeneBreite * sk) / 2
    const unten = (214 - (masse.h * sk + 28)) / 2 + masse.h * sk
    const oy = unten - masse.h * sk
    figur.forEach((p) => {
      const l = `x1="${(ox + p.x1 * sk).toFixed(1)}" y1="${(oy + p.y1 * sk).toFixed(1)}" x2="${(ox + p.x2 * sk).toFixed(1)}" y2="${(oy + p.y2 * sk).toFixed(1)}"`
      teile.push(`<line ${l} stroke="#a8793b" stroke-width="8" stroke-linecap="round"/><line ${l} stroke="#e8c58b" stroke-width="5" stroke-linecap="round"/>`)
    })
    teile.push(`<text x="${mitte.toFixed(1)}" y="${(unten + 24).toFixed(1)}" font-size="14" font-weight="700" text-anchor="middle" fill="#5a6680" font-family="sans-serif">Figur ${k + 1}</text>`)
  })
  return huelle(teile.join(''))
}

export interface GraphOption { folge: GraphFolge; fehler: string }

/** Die richtige Folge und drei typische Fehler (anderer Start, anderer Zuwachs, vertauscht). v dreht die Auswahl. */
export function graphOptionen(a: number, b: number, v: number, alsTerm: boolean): GraphOption[] {
  const roh: GraphFolge[] = [
    { a, b: b + 2 }, { a: a + 1, b }, { a: b, b: a }, { a, b: b + 1 }, { a: a - 1, b }, { a: a + 2, b }, { a, b: b > 1 ? b - 1 : b + 3 },
  ]
  const gesehen = new Set([`${a}/${b}`])
  const kandidaten = roh.filter((f) => f.a >= 1 && f.b >= 0 && !gesehen.has(`${f.a}/${f.b}`) && (gesehen.add(`${f.a}/${f.b}`), true))
  const drehung = v % kandidaten.length
  const wahl = [...kandidaten.slice(drehung), ...kandidaten.slice(0, drehung)].slice(0, 3)
  const wort = alsTerm ? `Für Figur 1 ergibt ${a}n+${b} den Wert ${a + b}.` : `Figur 1 hat ${a + b} Hölzchen.`
  return [
    { folge: { a, b }, fehler: `${wort} Es kommen immer ${a} dazu.` },
    ...wahl.map((f) => ({
      folge: f,
      fehler: f.a + f.b !== a + b
        ? `Dieser Graph beginnt bei ${f.a + f.b} Hölzchen. ${wort}`
        : `Dieser Graph steigt um ${f.a} pro Figur. ${alsTerm ? `Der Term wächst um ${a} pro Figur.` : `Die Folge wächst um ${a}.`}`,
    })),
  ]
}
