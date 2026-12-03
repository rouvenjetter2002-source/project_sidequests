/* Welche Bild-Formen es für Bruchteile gibt (Kreis, Streifen, Rechteck) und wie sie aufgeteilt sind. */

export type Form = 'kreis' | 'streifen' | 'rechteck'

/** Zeilen × Spalten. Streifen = 1 Zeile. Rechteck = Raster (n muss sich in 2 × mindestens 2 teilen lassen). */
export function rasterFuer(form: Form, n: number): { zeilen: number; spalten: number } {
  if (form === 'streifen') return { zeilen: 1, spalten: n }
  let zeilen = 2
  for (let z = 2; z * z <= n; z++) if (n % z === 0) zeilen = z
  return { zeilen, spalten: n / zeilen }
}

/** Welche Formen für n Teile sinnvoll sind (Streifen nur bis 8, sonst zu schmal; Rechteck nur wenn n nicht prim ist) */
export function formenFuer(n: number): Form[] {
  const formen: Form[] = ['kreis']
  if (n <= 8) formen.push('streifen')
  if ([4, 6, 8, 9, 10, 12].includes(n)) formen.push('rechteck')
  return formen
}

/** Ein Teil als Rechteck in einem 200×200-Bild: Position und Grösse */
export function zelle(form: Form, n: number, i: number) {
  const { zeilen, spalten } = rasterFuer(form, n)
  const breite = form === 'streifen' ? 184 / spalten : Math.min(184 / spalten, 150 / zeilen)
  const hoehe = form === 'streifen' ? 72 : breite
  const x0 = 100 - (breite * spalten) / 2
  const y0 = 100 - (hoehe * zeilen) / 2
  const sp = i % spalten
  const ze = Math.floor(i / spalten)
  return { x: x0 + sp * breite, y: y0 + ze * hoehe, breite, hoehe }
}
