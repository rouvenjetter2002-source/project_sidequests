/* Fachfarben: Eine Farbe ist entweder ein Name aus der Liste (zum Beispiel «mathe», «rosa») oder ein HEX-Code wie «#F54927».
   Aus einem HEX-Code werden hier die drei Abstufungen und das Leuchten berechnet, die die Kinder-Seiten brauchen (--k1, --k2, --k3, --kg). */
import type { KursFarbe } from './types'

const HEX = /^#[0-9A-F]{6}$/

/** Ist das ein HEX-Code (gross geschrieben, sechs Stellen)? */
export const istHexFarbe = (f: string | null | undefined): f is `#${string}` => !!f && HEX.test(f)

/** Macht aus «f54927», «#f54927» oder «#f52» einen sauberen HEX-Code. null, wenn es keiner ist. */
export function hexBereinigen(text: string): `#${string}` | null {
  let t = text.trim().replace(/^#/, '').toUpperCase()
  if (/^[0-9A-F]{3}$/.test(t)) t = t.split('').map((c) => c + c).join('')
  return /^[0-9A-F]{6}$/.test(t) ? (`#${t}` as `#${string}`) : null
}

type Hsl = [number, number, number]

function hexZuHsl(hex: string): Hsl {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  if (!d) return [0, 0, l]
  const s = d / (1 - Math.abs(2 * l - 1))
  const h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, s, l]
}

function hslZuHex(h: number, s: number, l: number): string {
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
  }
  return '#' + [f(0), f(8), f(4)].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase()
}

const zwischen = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))

/** Die vier Werte einer Fachfarbe. Die Mitte wird so angepasst, dass weisse Schrift darauf lesbar bleibt. */
export function farbenAusHex(hex: string): { k1: string; k2: string; k3: string; kg: string } {
  const [h, s0, l0] = hexZuHsl(hex)
  const s = zwischen(s0, 0.35, 0.9)
  const l = zwischen(l0, 0.4, 0.56)
  return {
    k1: hslZuHex(h, s, Math.min(0.8, l + 0.17)),
    k2: hslZuHex(h, s, l),
    k3: hslZuHex(h, s, Math.max(0.18, l - 0.13)),
    kg: hslZuHex(h, Math.min(1, s + 0.2), 0.62),
  }
}

/** Klasse für ein Element der Kinder-Seiten: Namen-Farben haben eine eigene Klasse, HEX-Farben die Klasse «farbe-eigen» (die Werte kommen aus farbStil). */
export const farbKlasse = (f: KursFarbe | string): string => (istHexFarbe(f) ? 'farbe-eigen' : `farbe-${f}`)

/** Zum Klassennamen gehörende Stil-Werte (nur bei HEX-Farben nötig) */
export function farbStil(f: KursFarbe | string): Record<string, string> | undefined {
  if (!istHexFarbe(f)) return undefined
  const w = farbenAusHex(f)
  return { '--k1': w.k1, '--k2': w.k2, '--k3': w.k3, '--kg': w.kg }
}

/** Die Hauptfarbe für kleine Farbpunkte und Streifen (Lehrer-Hub und Termine) */
export const farbPunkt = (f: KursFarbe | string): string => (istHexFarbe(f) ? farbenAusHex(f).k2 : `var(--kurs-${f}-2)`)

/** Hex-Wert einer Farbe, damit der Farbwähler sie zeigen kann (für Namen-Farben aus den Design-Werten gelesen) */
export function farbHex(f: KursFarbe | string): string {
  if (istHexFarbe(f)) return f
  if (typeof document === 'undefined') return '#2FB8A8'
  const wert = getComputedStyle(document.documentElement).getPropertyValue(`--kurs-${f}-2`).trim()
  return hexBereinigen(wert) ?? '#2FB8A8'
}
