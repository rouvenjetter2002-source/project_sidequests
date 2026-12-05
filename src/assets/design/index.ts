/*
  Bilder aus dem Design. Der Dateiname (ohne .webp) ist der Schlüssel in den Schülerdaten,
  z. B. figur «fuchs» → karten/fuchs.webp. Neues Bild: in den passenden Ordner legen, fertig.
*/
import { KATZE_BREITE, KATZE_FPS, KATZE_HOEHE, katzeLaufplan, type Laufplan } from './katzeAblauf'
import { ROBOTER_BREITE, ROBOTER_FPS, ROBOTER_HOEHE, ROBOTER_UNTEN, roboterPlan } from './roboterAblauf'

function sammle(module: Record<string, string>): Record<string, string> {
  const ergebnis: Record<string, string> = {}
  for (const [pfad, url] of Object.entries(module)) {
    const name = pfad.split('/').pop()?.replace('.webp', '')
    if (name) ergebnis[name] = url
  }
  return ergebnis
}

/** Hintergrund-Szene hinter einer freigestellten Figur auf der Karte (Dateiname = Figur, z. B. szenen/katze.webp) */
export const szenenBilder = sammle(import.meta.glob<string>('./szenen/*.webp', { eager: true, query: '?url', import: 'default' }))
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

/**
 * Roboter in drei Stufen (aus Videos freigestellt): je Ordner figuren/roboter-1 bis roboter-3 mit lauf und steht.
 * Wege dazu in roboterAblauf.ts.
 */
const roboterBilder = import.meta.glob<string>('./figuren/roboter-*/*.webp', { eager: true, query: '?url', import: 'default' })
function roboterStufe(stufe: number): { folge: string[]; steht: string } {
  const vorsatz = `./figuren/roboter-${stufe}/`
  const namen = Object.keys(roboterBilder).filter((k) => k.startsWith(vorsatz)).sort()
  const reihe = (v: string) => namen.filter((k) => k.slice(vorsatz.length).startsWith(`${v}-`)).map((k) => roboterBilder[k])
  return { folge: reihe('lauf'), steht: roboterBilder[`${vorsatz}steht.webp`] }
}

/** Alles, was die Seiten brauchen, um eine laufende Figur zu zeigen */
export interface FigurAnimation {
  id: string
  /** Bilder in der Reihenfolge Anlauf, Schritt, Abbremsen */
  folge: string[]
  steht: string
  /** Grösse eines Bildes in Bildpunkten */
  breite: number
  hoehe: number
  fps: number
  plan: (weg: number) => Laufplan
  /** Faktor auf die Anzeigehöhe: Figuren füllen ihr Bild unterschiedlich aus */
  anzeige: number
  /** Leerer Rand unter den Füssen, als Anteil der Bildhöhe */
  unten: number
  /** Höhe des Stehbildes auf der Karte, in Prozent der Kartenhöhe */
  karte: number
  /** Die Bühne auf der Aufgaben-Seite wird höher, damit die Figur gross genug ist */
  hoch?: boolean
}
const animationen: Record<string, FigurAnimation> = {
  katze: { id: 'katze', folge: katzeFolge, steht: katzeSteht, breite: KATZE_BREITE, hoehe: KATZE_HOEHE, fps: KATZE_FPS, plan: katzeLaufplan, anzeige: 1, unten: 0, karte: 69 },
}
for (const stufe of [1, 2, 3]) {
  const id = `roboter-${stufe}`
  const bilder = roboterStufe(stufe)
  if (bilder.steht) {
    animationen[id] = { id, ...bilder, breite: ROBOTER_BREITE, hoehe: ROBOTER_HOEHE, fps: ROBOTER_FPS, plan: (weg) => roboterPlan(stufe, weg), anzeige: 1.15, unten: ROBOTER_UNTEN, karte: 92, hoch: true }
  }
}
/** null = diese Figur läuft nicht (Platzhalter oder unbekannt) */
export const figurAnimation = (id: string | null | undefined): FigurAnimation | null => (id ? (animationen[id] ?? null) : null)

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
