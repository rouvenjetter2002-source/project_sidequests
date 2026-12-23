/*
  Bilder aus dem Design. Der Dateiname (ohne .webp) ist der Schlüssel in den Schülerdaten,
  z. B. figur «fuchs» → karten/fuchs.webp. Neues Bild: in den passenden Ordner legen, fertig.
*/
import { KATZE_BREITE, KATZE_FPS, KATZE_HOEHE, katzeLaufplan, type Laufplan } from './katzeAblauf'
import { STEINGOLEM_BREITE, STEINGOLEM_FPS, STEINGOLEM_HOEHE, STEINGOLEM_UNTEN, steingolemPlan } from './steingolemAblauf'
import { ADLER_BREITE, ADLER_FPS, ADLER_HOEHE, ADLER_UNTEN, adlerPlan } from './adlerAblauf'
import { POLARWOLF_BREITE, POLARWOLF_FPS, POLARWOLF_HOEHE, POLARWOLF_UNTEN, polarwolfPlan } from './polarwolfAblauf'
import { DRACHE_BREITE, DRACHE_FPS, DRACHE_HOEHE, DRACHE_UNTEN, drachePlan } from './dracheAblauf'
import { PANTHER_BREITE, PANTHER_FPS, PANTHER_HOEHE, PANTHER_UNTEN, pantherPlan } from './pantherAblauf'
import { PINGUIN_BREITE, PINGUIN_FPS, PINGUIN_HOEHE, PINGUIN_UNTEN, pinguinPlan } from './pinguinAblauf'
import { ZOMBIE_BREITE, ZOMBIE_FPS, ZOMBIE_HOEHE, ZOMBIE_UNTEN, zombiePlan } from './zombieAblauf'
import { HAI_BREITE, HAI_FPS, HAI_HOEHE, HAI_UNTEN, haiPlan } from './haiAblauf'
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

/** Polarwolf (aus einem Video freigestellt): Ordner figuren/polarwolf mit start-001…, lauf-001…, bremse-001… und steht. Weg dazu in polarwolfAblauf.ts. */
const wolfBilder = sammle(import.meta.glob<string>('./figuren/polarwolf/*.webp', { eager: true, query: '?url', import: 'default' }))
const wolfReihe = (vorsatz: string): string[] =>
  Object.keys(wolfBilder)
    .filter((k) => k.startsWith(`${vorsatz}-`))
    .sort()
    .map((k) => wolfBilder[k])
/** Alle Bilder hintereinander: erst Anlauf, dann Schritt, dann Auslaufen */
const wolfFolge: string[] = [...wolfReihe('start'), ...wolfReihe('lauf'), ...wolfReihe('bremse')]

/** Hai (aus einem Video freigestellt): Ordner figuren/hai mit start-001…, lauf-001…, bremse-001… und steht. Weg dazu in haiAblauf.ts. */
const haiBilder = sammle(import.meta.glob<string>('./figuren/hai/*.webp', { eager: true, query: '?url', import: 'default' }))
const haiReihe = (vorsatz: string): string[] =>
  Object.keys(haiBilder)
    .filter((k) => k.startsWith(`${vorsatz}-`))
    .sort()
    .map((k) => haiBilder[k])
/** Alle Bilder hintereinander: erst Anlauf, dann Schlag, dann Auslaufen */
const haiFolge: string[] = [...haiReihe('start'), ...haiReihe('lauf'), ...haiReihe('bremse')]

/** Drache (aus einem Video freigestellt): Ordner figuren/drache mit start-001…, lauf-001…, bremse-001… und steht. Weg dazu in dracheAblauf.ts. */
const dracheBilder = sammle(import.meta.glob<string>('./figuren/drache/*.webp', { eager: true, query: '?url', import: 'default' }))
const dracheReihe = (vorsatz: string): string[] =>
  Object.keys(dracheBilder)
    .filter((k) => k.startsWith(`${vorsatz}-`))
    .sort()
    .map((k) => dracheBilder[k])
/** Alle Bilder hintereinander: erst Abheben, dann Flügelschlag, dann Landen */
const dracheFolge: string[] = [...dracheReihe('start'), ...dracheReihe('lauf'), ...dracheReihe('bremse')]

/** Panther (aus einem Video freigestellt): Ordner figuren/panther mit start-001…, lauf-001…, bremse-001… und steht. Weg dazu in pantherAblauf.ts. */
const pantherBilder = sammle(import.meta.glob<string>('./figuren/panther/*.webp', { eager: true, query: '?url', import: 'default' }))
const pantherReihe = (vorsatz: string): string[] =>
  Object.keys(pantherBilder)
    .filter((k) => k.startsWith(`${vorsatz}-`))
    .sort()
    .map((k) => pantherBilder[k])
/** Alle Bilder hintereinander: erst Losschleichen, dann Schritt, dann Anhalten */
const pantherFolge: string[] = [...pantherReihe('start'), ...pantherReihe('lauf'), ...pantherReihe('bremse')]

/** Zombie (aus einem Video freigestellt): Ordner figuren/zombie mit start-001…, lauf-001…, bremse-001… und steht. Weg dazu in zombieAblauf.ts. */
const zombieBilder = sammle(import.meta.glob<string>('./figuren/zombie/*.webp', { eager: true, query: '?url', import: 'default' }))
const zombieReihe = (vorsatz: string): string[] =>
  Object.keys(zombieBilder)
    .filter((k) => k.startsWith(`${vorsatz}-`))
    .sort()
    .map((k) => zombieBilder[k])
const zombieFolge: string[] = [...zombieReihe('start'), ...zombieReihe('lauf'), ...zombieReihe('bremse')]

/** Pinguin (aus einem Video freigestellt): Ordner figuren/pinguin mit start-001…, lauf-001…, bremse-001… und steht. Weg dazu in pinguinAblauf.ts. */
const pinguinBilder = sammle(import.meta.glob<string>('./figuren/pinguin/*.webp', { eager: true, query: '?url', import: 'default' }))
const pinguinReihe = (vorsatz: string): string[] =>
  Object.keys(pinguinBilder)
    .filter((k) => k.startsWith(`${vorsatz}-`))
    .sort()
    .map((k) => pinguinBilder[k])
/** Alle Bilder hintereinander: erst Loswatscheln, dann Doppelschritt, dann Anhalten */
const pinguinFolge: string[] = [...pinguinReihe('start'), ...pinguinReihe('lauf'), ...pinguinReihe('bremse')]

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
  /** Wie viel der Bildbreite die stehende Figur links und rechts der Mitte braucht (ohne Angabe: das ganze Bild).
   *  Damit steht eine Figur mit breitem Bild (Adler mit Platz für die Flügel) trotzdem auf dem ersten Punkt. */
  halbeBreite?: number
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
if (wolfBilder.steht) {
  animationen.polarwolf = { id: 'polarwolf', folge: wolfFolge, steht: wolfBilder.steht, breite: POLARWOLF_BREITE, hoehe: POLARWOLF_HOEHE, fps: POLARWOLF_FPS, plan: polarwolfPlan, anzeige: 1, unten: POLARWOLF_UNTEN }
}
if (haiBilder.steht) {
  /* Das Bild ist breit (der Hai ist lang), darum wird er etwas kleiner gezeigt */
  animationen.hai = { id: 'hai', folge: haiFolge, steht: haiBilder.steht, breite: HAI_BREITE, hoehe: HAI_HOEHE, fps: HAI_FPS, plan: haiPlan, anzeige: 0.8, unten: HAI_UNTEN }
}
if (dracheBilder.steht) {
  /* Wie beim Adler: Der Ausschnitt zeigt auch die Flughöhe, darum wird er grösser gezeigt */
  animationen.drache = { id: 'drache', folge: dracheFolge, steht: dracheBilder.steht, breite: DRACHE_BREITE, hoehe: DRACHE_HOEHE, fps: DRACHE_FPS, plan: drachePlan, anzeige: 1.4, unten: DRACHE_UNTEN, halbeBreite: 0.35 }
}
if (pantherBilder.steht) {
  /* Er ist lang und flach, darum ist das Bild niedriger als bei den anderen */
  animationen.panther = { id: 'panther', folge: pantherFolge, steht: pantherBilder.steht, breite: PANTHER_BREITE, hoehe: PANTHER_HOEHE, fps: PANTHER_FPS, plan: pantherPlan, anzeige: 0.65, unten: PANTHER_UNTEN, halbeBreite: 0.44 }
}
if (zombieBilder.steht) {
  animationen.zombie = { id: 'zombie', folge: zombieFolge, steht: zombieBilder.steht, breite: ZOMBIE_BREITE, hoehe: ZOMBIE_HOEHE, fps: ZOMBIE_FPS, plan: zombiePlan, anzeige: 1, unten: ZOMBIE_UNTEN, halbeBreite: 0.4 }
}
if (pinguinBilder.steht) {
  animationen.pinguin = { id: 'pinguin', folge: pinguinFolge, steht: pinguinBilder.steht, breite: PINGUIN_BREITE, hoehe: PINGUIN_HOEHE, fps: PINGUIN_FPS, plan: pinguinPlan, anzeige: 0.92, unten: PINGUIN_UNTEN, halbeBreite: 0.4 }
}
if (adlerBilder.steht) {
  /* Der Bildausschnitt zeigt auch die Flughöhe: die Figur steht darin klein, darum wird der Ausschnitt grösser gezeigt */
  animationen.adler = { id: 'adler', folge: adlerFolge, steht: adlerBilder.steht, breite: ADLER_BREITE, hoehe: ADLER_HOEHE, fps: ADLER_FPS, plan: adlerPlan, anzeige: 1.4, unten: ADLER_UNTEN, halbeBreite: 0.23 }
}
/** null = diese Figur läuft nicht (Platzhalter oder unbekannt) */
export const figurAnimation = (id: string | null | undefined): FigurAnimation | null => (id ? (animationen[id] ?? null) : null)
export const hintergrundBilder = sammle(import.meta.glob<string>('./hintergruende/*.{webp,png,jpg,jpeg}', { eager: true, query: '?url', import: 'default' }))
/** Bilder der Stern-Effekte für den Shop (Dateiname = Kennung ohne «effekt-») */
export const effektBilder = sammle(import.meta.glob<string>('./effekte/*.webp', { eager: true, query: '?url', import: 'default' }))
/** Bilder der Sound-Pakete im Shop */
export const soundBilder = sammle(import.meta.glob<string>('./sounds/*.webp', { eager: true, query: '?url', import: 'default' }))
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

export const rahmenMasse: Record<string, RahmenMass> = {
  /* Noch kein Rahmen-Bild: die Karte füllt das Fenster ganz aus. Neue Rahmen kommen hier mit ihrem Fenster-Mass dazu. */
  keiner: { rechts: 0, oben: -16.7, breite: 268.6, hoehe: 369.3, fenster: { links: 0, oben: 0, breite: 100, hoehe: 100 } },
}

export function masseFuerRahmen(_rahmen?: string | null): RahmenMass {
  return rahmenMasse.keiner
}
