/*
  Aussehen der Abzeichen (aus dem Design). Schlüssel = Abzeichen-ID aus den Schülerdaten.
  form: Kreis, Sechseck oder Zacken. farben: Rand hell/mittel/dunkel, Ring hell/dunkel,
  Körper oben/unten, Symbol oben/unten.
*/
export type AbzeichenForm = 'kreis' | 'sechseck' | 'zacken'
export type AbzeichenSymbol = 'flamme' | 'stern' | 'truhe' | 'haken' | 'krone'

export interface AbzeichenLook {
  form: AbzeichenForm
  symbol: AbzeichenSymbol
  farben: [string, string, string, string, string, string, string, string, string]
}

export const ABZEICHEN: Record<string, AbzeichenLook> = {
  feuerstarter: {
    form: 'sechseck',
    symbol: 'flamme',
    farben: ['#f0a068', '#7e3f1c', '#7e3f1c', '#f0a068', '#7e3f1c', '#8a2a12', '#4a1208', '#ffc069', '#ee6a1f'],
  },
  sternensammler: {
    form: 'zacken',
    symbol: 'stern',
    farben: ['#f6d36a', '#8a6212', '#8a6212', '#f6d36a', '#8a6212', '#2c3f86', '#171f4e', '#ffe083', '#e9a21e'],
  },
  'erster-stern': {
    form: 'kreis',
    symbol: 'stern',
    farben: ['#e8c8a0', '#7a4a22', '#7a4a22', '#e8c8a0', '#7a4a22', '#3a5a9a', '#1a2c58', '#ffe6b0', '#f0a840'],
  },
  sammler: {
    form: 'kreis',
    symbol: 'truhe',
    farben: ['#f6d36a', '#8a6212', '#8a6212', '#f6d36a', '#8a6212', '#5a3a14', '#2a1807', '#ffd98a', '#e08a2a'],
  },
  'perfekte-woche': {
    form: 'kreis',
    symbol: 'haken',
    farben: ['#d9a85a', '#6e4a14', '#6e4a14', '#d9a85a', '#6e4a14', '#14705f', '#0a3d36', '#a7f5d6', '#41c99a'],
  },
  allrounder: {
    form: 'sechseck',
    symbol: 'krone',
    farben: ['#dfe8f5', '#6a7c96', '#6a7c96', '#dfe8f5', '#6a7c96', '#1d4f9a', '#0c2552', '#d4f6ff', '#62c3ff'],
  },
  sterneregen: {
    form: 'zacken',
    symbol: 'stern',
    farben: ['#f1f5fb', '#7d8aa0', '#7d8aa0', '#f1f5fb', '#7d8aa0', '#0f3a6e', '#061a38', '#e8f4ff', '#7fc4ff'],
  },
}

/** Für Abzeichen ohne eigenes Aussehen */
export const ABZEICHEN_STANDARD: AbzeichenLook = ABZEICHEN.sammler

/** Eckpunkte eines Vielecks um den Mittelpunkt (32, 32) */
function vieleck(radien: number[], start = -90): string {
  const n = radien.length
  return (
    radien
      .map((r, i) => {
        const w = ((start + (360 / n) * i) * Math.PI) / 180
        return `${i === 0 ? 'M' : 'L'}${(32 + r * Math.cos(w)).toFixed(2)} ${(32 + r * Math.sin(w)).toFixed(2)}`
      })
      .join(' ') + 'Z'
  )
}

const sechs = (r: number) => vieleck([r, r, r, r, r, r])
const zacken = (aussen: number, innen: number) => vieleck(Array.from({ length: 16 }, (_, i) => (i % 2 === 0 ? aussen : innen)))

/** Drei Umrisse (aussen, Ring, Körper) pro Form */
export const FORMEN: Record<AbzeichenForm, [string, string, string]> = {
  kreis: ['', '', ''],
  sechseck: [sechs(31), sechs(25.5), sechs(23)],
  zacken: [zacken(32, 26), zacken(26, 21.5), zacken(23.5, 19.5)],
}

export const SYMBOLE: Record<AbzeichenSymbol, { transform: string; pfade: string[]; evenodd?: boolean; haken?: boolean }> = {
  flamme: {
    transform: 'translate(14.96 14.46) scale(1.420)',
    pfade: ['M12 2.5c1.2 3.2 5.8 5.6 5.8 11a5.8 5.8 0 0 1-11.6 0c0-2.3 1.1-3.8 2.3-4.8.1 2.1 1.1 3.2 2.3 3.5-.5-3.5-.9-6.4 1.2-9.7z'],
  },
  stern: {
    transform: 'translate(16.16 15.66) scale(1.320)',
    pfade: ['M12 2.3l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.5l-5.9 3.2 1.2-6.7L2.4 9.3l6.7-.9z'],
  },
  truhe: {
    transform: 'translate(14.96 14.46) scale(1.420)',
    pfade: ['M3.5 11V9.5A6.5 6.5 0 0 1 10 3h4a6.5 6.5 0 0 1 6.5 6.5V11z', 'M3.5 12.5h17V20a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 20zM10.8 14.5v3.2h2.4v-3.2z'],
    evenodd: true,
  },
  haken: {
    transform: 'translate(14.96 14.46) scale(1.420)',
    pfade: ['M6.5 12.8l3.6 3.6 7.4-8.2'],
    haken: true,
  },
  krone: {
    transform: 'translate(14.96 14.46) scale(1.420)',
    pfade: ['M2.5 8.5l4.8 4.2L12 4.5l4.7 8.2 4.8-4.2-2 11H4.5z'],
  },
}
