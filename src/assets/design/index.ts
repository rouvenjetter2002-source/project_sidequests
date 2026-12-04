/*
  Bilder aus dem Design. Der Dateiname (ohne .webp) ist der Schlüssel in den Schülerdaten,
  z. B. figur «fuchs» → karten/fuchs.webp. Neues Bild: in den passenden Ordner legen, fertig.
*/
function sammle(module: Record<string, string>): Record<string, string> {
  const ergebnis: Record<string, string> = {}
  for (const [pfad, url] of Object.entries(module)) {
    const name = pfad.split('/').pop()?.replace('.webp', '')
    if (name) ergebnis[name] = url
  }
  return ergebnis
}

export const figurKarten = sammle(import.meta.glob<string>('./karten/*.webp', { eager: true, query: '?url', import: 'default' }))
/**
 * Freigestellte Katze (ohne Hintergrund), aus einem Video: Anlauf (start), ein Schritt zum Wiederholen (lauf),
 * Abbremsen (bremse) und das Stehbild. Zeiten und Wege dazu stehen in katzeAblauf.ts.
 */
const katzeBilder = sammle(import.meta.glob<string>('./figuren/katze/*.webp', { eager: true, query: '?url', import: 'default' }))
const katzeReihe = (vorsatz: string): string[] =>
  Object.keys(katzeBilder)
    .filter((k) => k.startsWith(`${vorsatz}-`))
    .sort()
    .map((k) => katzeBilder[k])
export const katzeSteht: string = katzeBilder['steht']
/** Alle Laufbilder hintereinander: erst Anlauf, dann Schritt, dann Abbremsen */
export const katzeFolge: string[] = [...katzeReihe('start'), ...katzeReihe('lauf'), ...katzeReihe('bremse')]
export const rahmenBilder = sammle(import.meta.glob<string>('./rahmen/*.webp', { eager: true, query: '?url', import: 'default' }))
export const hintergrundBilder = sammle(import.meta.glob<string>('./hintergruende/*.webp', { eager: true, query: '?url', import: 'default' }))
export const rangBilder = sammle(import.meta.glob<string>('./raenge/*.webp', { eager: true, query: '?url', import: 'default' }))
export const symbolBilder = sammle(import.meta.glob<string>('./symbole/*.webp', { eager: true, query: '?url', import: 'default' }))

/**
 * Lage und Grösse der Figurenkarte pro Rahmen (Werte aus dem Design).
 * Rechts/oben in Pixel, Breite/Höhe in Pixel, «fenster» in Prozent des Rahmens.
 * Rahmen ohne eigenen Eintrag benutzen die Werte von «silber».
 */
export interface RahmenMass {
  rechts: number
  oben: number
  breite: number
  hoehe: number
  fenster: { links: number; oben: number; breite: number; hoehe: number }
}

const SILBER: RahmenMass = {
  rechts: 213.9,
  oben: -24.4,
  breite: 263.1,
  hoehe: 394.7,
  fenster: { links: 6.15, oben: 6.25, breite: 87.7, hoehe: 85.09 },
}

export const rahmenMasse: Record<string, RahmenMass> = {
  silber: SILBER,
  schlicht: {
    rechts: 213.0,
    oben: -25.7,
    breite: 264.9,
    hoehe: 397.4,
    fenster: { links: 5.76, oben: 5.86, breite: 88.48, hoehe: 85.81 },
  },
  drachenschuppen: {
    rechts: 220.3,
    oben: -12.9,
    breite: 250.4,
    hoehe: 375.6,
    fenster: { links: 7.32, oben: 7.1, breite: 85.25, hoehe: 83.53 },
  },
}

export function masseFuerRahmen(rahmen: string | null): RahmenMass {
  return (rahmen && rahmenMasse[rahmen]) || SILBER
}
