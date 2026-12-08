/*
  Bilder aus dem Design. Der Dateiname (ohne .webp) ist der Schlüssel in den Schülerdaten,
  z. B. figur «fuchs» → karten/fuchs.webp. Neues Bild: in den passenden Ordner legen, fertig.
*/
import { KATZE_BREITE, KATZE_FPS, KATZE_HOEHE, katzeLaufplan, type Laufplan } from './katzeAblauf'
import { STEINGOLEM_BREITE, STEINGOLEM_FPS, STEINGOLEM_HOEHE, STEINGOLEM_UNTEN, steingolemPlan } from './steingolemAblauf'
import { ADLER_BREITE, ADLER_FPS, ADLER_HOEHE, ADLER_UNTEN, adlerPlan } from './adlerAblauf'
import { ROBOTER_BREITE, ROBOTER_FPS, ROBOTER_HOEHE, ROBOTER_UNTEN, roboterPlan } from './roboterAblauf'

function sammle(module: Record<string, string>): Record<string, string> {
  const ergebnis: Record<string, string> = {}
  for (const [pfad, url] of Object.entries(module)) {
    const name = pfad.split('/').pop()?.replace(/\.(webp|png|jpe?g)$/, '')
    if (name) ergebnis[name] = url
  }
  return ergebnis
}

/** Kartenbild jeder Figur: die Figur in ihrer Szene (Dateiname = Figur, z. B. karten/katze.webp) */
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

/** Adler (aus einem Video freigestellt): Ordner figuren/adler mit flug-001… und steht. Weg dazu in adlerAblauf.ts. */
const adlerBilder = sammle(import.meta.glob<string>('./figuren/adler/*.webp', { eager: true, query: '?url', import: 'default' }))
const adlerFolge: string[] = Object.keys(adlerBilder).filter((k) => k.startsWith('flug-')).sort().map((k) => adlerBilder[k])

/** Roboter (aus einem Video freigestellt): Ordner figuren/roboter mit lauf-01… und steht. Weg dazu in roboterAblauf.ts. */
const roboterBilder = sammle(import.meta.glob<string>('./figuren/roboter/*.webp', { eager: true, query: '?url', import: 'default' }))
const roboterFolge: string[] = Object.keys(roboterBilder).filter((k) => k.startsWith('lauf-')).sort().map((k) => roboterBilder[k])

/** Steingolem (aus einem Video freigestellt): Ordner figuren/steingolem mit lauf-01… und steht. Weg dazu in steingolemAblauf.ts. */
const golemBilder = sammle(import.meta.glob<string>('./figuren/steingolem/*.webp', { eager: true, query: '?url', import: 'default' }))
const golemReihe = (vorsatz: string): string[] =>
  Object.keys(golemBilder)
    .filter((k) => k.startsWith(`${vorsatz}-`))
    .sort()
    .map((k) => golemBilder[k])
/** Alle Bilder hintereinander: erst Anlauf, dann Schritt, dann Auslaufen */
const golemFolge: string[] = [...golemReihe('start'), ...golemReihe('lauf'), ...golemReihe('bremse')]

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
  /** Die Bühne auf der Aufgaben-Seite wird höher, damit die Figur gross genug ist */
  hoch?: boolean
}
const animationen: Record<string, FigurAnimation> = {
  katze: { id: 'katze', folge: katzeFolge, steht: katzeSteht, breite: KATZE_BREITE, hoehe: KATZE_HOEHE, fps: KATZE_FPS, plan: katzeLaufplan, anzeige: 1, unten: 0.017 },
}
if (roboterBilder.steht) {
  animationen.roboter = { id: 'roboter', folge: roboterFolge, steht: roboterBilder.steht, breite: ROBOTER_BREITE, hoehe: ROBOTER_HOEHE, fps: ROBOTER_FPS, plan: roboterPlan, anzeige: 1.05, unten: ROBOTER_UNTEN }
}
if (golemBilder.steht) {
  animationen.steingolem = { id: 'steingolem', folge: golemFolge, steht: golemBilder.steht, breite: STEINGOLEM_BREITE, hoehe: STEINGOLEM_HOEHE, fps: STEINGOLEM_FPS, plan: steingolemPlan, anzeige: 1, unten: STEINGOLEM_UNTEN }
}
if (adlerBilder.steht) {
  /* Der Bildausschnitt zeigt auch die Flughöhe: die Figur steht darin klein, darum wird der Ausschnitt grösser gezeigt */
  animationen.adler = { id: 'adler', folge: adlerFolge, steht: adlerBilder.steht, breite: ADLER_BREITE, hoehe: ADLER_HOEHE, fps: ADLER_FPS, plan: adlerPlan, anzeige: 1.4, unten: ADLER_UNTEN }
}
/** null = diese Figur läuft nicht (Platzhalter oder unbekannt) */
export const figurAnimation = (id: string | null | undefined): FigurAnimation | null => (id ? (animationen[id] ?? null) : null)

export const rahmenBilder = sammle(import.meta.glob<string>('./rahmen/*.webp', { eager: true, query: '?url', import: 'default' }))
export const hintergrundBilder = sammle(import.meta.glob<string>('./hintergruende/*.{webp,png,jpg,jpeg}', { eager: true, query: '?url', import: 'default' }))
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
  /* Rahmen aus Bildern (1454 × 1922): das Fenster hat das Verhältnis der Karten, die Karte füllt es genau aus */
  silber: { rechts: 0, oben: -8, breite: 266.3, hoehe: 352, fenster: { links: 7.02, oben: 5.31, breite: 86.04, hoehe: 89.44 } },
  gold: { rechts: 0, oben: -8, breite: 266.3, hoehe: 352, fenster: { links: 7.02, oben: 5.36, breite: 85.97, hoehe: 89.33 } },
  obsidian: { rechts: 0, oben: -8, breite: 266.3, hoehe: 352, fenster: { links: 7.02, oben: 5.31, breite: 85.97, hoehe: 89.39 } },
  /* Schlicht = Titan-Rahmen */
  schlicht: { rechts: 0, oben: -8, breite: 266.4, hoehe: 352, fenster: { links: 7.01, oben: 5.25, breite: 85.99, hoehe: 89.5 } },
  drachenschuppen: {
    rechts: 220.3,
    oben: -12.9,
    breite: 250.4,
    hoehe: 375.6,
    fenster: { links: 7.32, oben: 7.1, breite: 85.25, hoehe: 83.53 },
  },
}

export function masseFuerRahmen(rahmen: string | null): RahmenMass {
  return rahmenMasse[rahmen ?? 'schlicht'] || SILBER
}
