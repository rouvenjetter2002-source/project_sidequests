/* Bausteine für Lernziel tv-6-5: Besondere Folgen (Fibonacci-Folge, Quadrat- und Dreieckszahlen aus Einheitsquadraten).
   Die Tests rechnen jede Aufgabe aus den Zahlen im Text neu nach. */
import { waehle5 } from './klammer'

export { waehle5 }
export interface Bild { svg: string; alt: string }
/** Fibonacci-artige Folge: jede Zahl ist die Summe der zwei Zahlen davor */
export function fib(a: number, b: number, laenge: number): number[] {
  const l = [a, b]
  while (l.length < laenge) l.push(l[l.length - 1] + l[l.length - 2])
  return l.slice(0, laenge)
}
/** Dreieckszahl: Treppe mit n Reihen */
export const tri = (n: number) => (n * (n + 1)) / 2
export const folgeText = (w: number[]) => w.join(', ')

const BLAU = '#4fd6e6'
const RAND = '#5a6680'
const TXT = '#1f2a44'
/** Zahlenkarten nebeneinander, die ersten Karten gefüllt */
export function karten(zahlen: number[]): Bild {
  const w = 52
  const luecke = 8
  const breite = zahlen.length * w + (zahlen.length - 1) * luecke + 20
  const k = zahlen.map((z, i) => `<rect x="${10 + i * (w + luecke)}" y="10" width="${w}" height="46" rx="8" fill="${BLAU}" fill-opacity="0.9" stroke="${RAND}" stroke-width="2.5"/><text x="${10 + i * (w + luecke) + w / 2}" y="40" font-size="22" font-weight="800" text-anchor="middle" fill="${TXT}" font-family="sans-serif">${z}</text>`).join('')
  return { alt: `Zahlenkarten: ${zahlen.join(', ')}.`, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breite} 66" width="${breite}" height="66">${k}</svg>` }
}
/** Drei Figuren aus Kästchen: Quadrate (s Kästchen pro Seite) oder Treppen (s Reihen) */
export function kaestchen(art: 'quadrat' | 'treppe', s: number): Bild {
  const seiten = [s, s + 1, s + 2]
  const sp = 11
  const luecke = 26
  const breite = seiten.reduce((a, x) => a + (art === 'quadrat' ? x : x) * sp, 0) + luecke * 2 + 30
  const hoehe = seiten[2] * sp + 20
  let x0 = 15
  let z = ''
  for (const n of seiten) {
    for (let r = 0; r < n; r++) {
      const spalten = art === 'quadrat' ? n : r + 1
      for (let c = 0; c < spalten; c++) z += `<rect x="${x0 + c * sp}" y="${10 + r * sp}" width="${sp}" height="${sp}" fill="${BLAU}" fill-opacity="0.9" stroke="${RAND}" stroke-width="1.2"/>`
    }
    x0 += n * sp + luecke
  }
  const beschr = art === 'quadrat' ? `Quadrate mit ${s}, ${s + 1} und ${s + 2} Kästchen pro Seite` : `Treppen mit ${s}, ${s + 1} und ${s + 2} Reihen`
  return { alt: `Drei Figuren aus Kästchen: ${beschr}.`, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breite} ${hoehe}" width="${breite}" height="${hoehe}">${z}</svg>` }
}
