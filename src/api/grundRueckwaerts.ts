import type { Rechenzeichen } from './grundRechenweg'

export interface Maschinenschritt {
  zeichen: Rechenzeichen
  zahl: number
}

export interface Rechenmaschine {
  start: number
  schritte: Maschinenschritt[]
  fehlenderSchritt?: { ausgang: number; zeichen: Rechenzeichen; zahl: number; vorrechnung?: string }
}

export interface Rechenwege {
  zahlen: [number, number, number]
  ziel: number
  loesungen: string[]
  ablenker: string[]
}

export function rechneSchritt(wert: number, schritt: Maschinenschritt): number {
  const { zeichen, zahl } = schritt
  if (zeichen === '+') return wert + zahl
  if (zeichen === '−') return wert - zahl
  if (zeichen === '·') return wert * zahl
  return wert / zahl
}

export function gegenSchritt(s: Maschinenschritt): Maschinenschritt {
  const gegenzeichen = { '+': '−', '−': '+', '·': ':', ':': '·' } as const
  return { zeichen: gegenzeichen[s.zeichen], zahl: s.zahl }
}

export const schrittText = (s: Maschinenschritt) => `${s.zeichen} ${s.zahl}`

export function maschinenWerte(d: Rechenmaschine): number[] {
  const werte = [d.start]
  for (const s of d.schritte) werte.push(rechneSchritt(werte.at(-1)!, s))
  return werte
}
