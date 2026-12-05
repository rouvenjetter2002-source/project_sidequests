/* Einfache selbst gezeichnete Dinge (Apfel, Kugel, Stern) für die Vorlage «Bruch einer Menge».
   Alle Formen sind um den Punkt (0 0) gezeichnet und haben etwa den Radius 1. */
export type MengenArt = 'apfel' | 'kugel' | 'stern'

export interface Pfad {
  d: string
  fill: string
  stroke: string
  /** Strichbreite in Einheiten der Form (Radius 1) */
  breite: number
}

export const FARBEN = {
  apfel: '#e8443a',
  apfelRand: '#8f1f1a',
  blatt: '#52b04a',
  stiel: '#6b4a2b',
  kugel: '#4a8bf0',
  kugelRand: '#1f4aa8',
  glanz: '#ffffff',
  stern: '#f5c518',
  sternRand: '#b8860b',
}

const sternPunkte = (() => {
  const punkte: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 1.1 : 0.48
    const w = (Math.PI * i) / 5 - Math.PI / 2
    punkte.push(`${(r * Math.cos(w)).toFixed(3)} ${(r * Math.sin(w)).toFixed(3)}`)
  }
  return `M${punkte.join(' L')} Z`
})()

export function formPfade(art: MengenArt): Pfad[] {
  if (art === 'apfel')
    return [
      { d: 'M0 -1.05 C0 -1.3 0.1 -1.45 0.28 -1.55', fill: 'none', stroke: FARBEN.stiel, breite: 0.12 },
      { d: 'M0.1 -1.3 C0.45 -1.65 0.85 -1.55 0.9 -1.4 C0.65 -1.1 0.3 -1.1 0.1 -1.3 Z', fill: FARBEN.blatt, stroke: FARBEN.blatt, breite: 0.04 },
      { d: 'M0 -0.8 C0.55 -1.1 1 -0.6 0.95 0.05 C0.9 0.75 0.45 1.05 0 0.92 C-0.45 1.05 -0.9 0.75 -0.95 0.05 C-1 -0.6 -0.55 -1.1 0 -0.8 Z', fill: FARBEN.apfel, stroke: FARBEN.apfelRand, breite: 0.1 },
    ]
  if (art === 'kugel')
    return [
      { d: 'M-1 0 A1 1 0 1 0 1 0 A1 1 0 1 0 -1 0 Z', fill: FARBEN.kugel, stroke: FARBEN.kugelRand, breite: 0.1 },
      { d: 'M-0.6 -0.3 A0.7 0.7 0 0 1 -0.2 -0.65', fill: 'none', stroke: FARBEN.glanz, breite: 0.14 },
    ]
  return [{ d: sternPunkte, fill: FARBEN.stern, stroke: FARBEN.sternRand, breite: 0.1 }]
}

/** Bild zur Aufgabe: n gleiche Dinge in einer oder zwei Reihen, möglichst gross */
export function mengeSvg(art: MengenArt, n: number): string {
  const reihen = n <= 6 ? 1 : 2
  const spalten = Math.ceil(n / reihen)
  const abstand = Math.min(72, 380 / spalten)
  const gr = Math.min(reihen === 1 ? 28 : 21, abstand * 0.4)
  const hoehe = reihen === 1 ? 86 : 140
  /* Der Apfel mit Stiel und Blatt reicht weiter nach oben als nach unten: nach unten schieben, damit er mittig sitzt */
  const versatz = art === 'apfel' ? 0.325 * gr : 0
  let inhalt = ''
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / spalten)
    const imRand = reihen === 2 && r === 1 ? n - spalten : spalten
    const s = i % spalten
    const x = 200 + (s - (imRand - 1) / 2) * abstand
    const y = (reihen === 1 ? hoehe / 2 : 38 + r * 66) + versatz
    inhalt += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${gr.toFixed(1)})">${formPfade(art)
      .map((p) => `<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.breite}" stroke-linejoin="round" stroke-linecap="round"/>`)
      .join('')}</g>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ${hoehe}">${inhalt}</svg>`
}
