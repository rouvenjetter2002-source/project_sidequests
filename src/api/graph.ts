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
export function graphSvg(f: GraphFolge, ymax: number): string {
  const links = 40, oben = 28, breite = 34, unten = 172
  const px = (x: number) => links + x * breite
  const py = (y: number) => unten - (y * (unten - oben)) / ymax
  const teile: string[] = ['<rect x="0" y="0" width="240" height="214" rx="12" fill="#ffffff"/>']
  for (let x = 0; x <= GRAPH_FIGUREN; x++) teile.push(`<line x1="${px(x)}" y1="${oben}" x2="${px(x)}" y2="${unten}" stroke="${x === 0 ? '#26324a' : '#d5dbe8'}" stroke-width="${x === 0 ? 2.5 : 1.2}"/>`)
  for (let y = 0; y <= ymax; y += 5) teile.push(`<line x1="${links}" y1="${py(y).toFixed(1)}" x2="${px(GRAPH_FIGUREN)}" y2="${py(y).toFixed(1)}" stroke="${y === 0 ? '#26324a' : '#d5dbe8'}" stroke-width="${y === 0 ? 2.5 : 1.2}"/>`)
  for (let x = 1; x <= GRAPH_FIGUREN; x++) teile.push(`<text x="${px(x)}" y="${unten + 17}" font-size="13" font-weight="700" text-anchor="middle" fill="#26324a" font-family="sans-serif">${x}</text>`)
  for (let y = 5; y <= ymax; y += 5) teile.push(`<text x="${links - 7}" y="${(py(y) + 4.5).toFixed(1)}" font-size="13" font-weight="700" text-anchor="end" fill="#26324a" font-family="sans-serif">${y}</text>`)
  teile.push(`<text x="${px(GRAPH_FIGUREN) + 2}" y="${unten + 34}" font-size="12" font-weight="700" text-anchor="end" fill="#5a6680" font-family="sans-serif">Figur</text>`)
  teile.push(`<text x="6" y="${oben - 14}" font-size="12" font-weight="700" text-anchor="start" fill="#5a6680" font-family="sans-serif">Hölzchen</text>`)
  for (let x = 1; x <= GRAPH_FIGUREN; x++) teile.push(`<circle cx="${px(x)}" cy="${py(graphWert(f, x)).toFixed(1)}" r="6.5" fill="#f5a524" stroke="#26324a" stroke-width="2.2"/>`)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 214" width="480" height="428" shape-rendering="geometricPrecision">${teile.join('')}</svg>`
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
