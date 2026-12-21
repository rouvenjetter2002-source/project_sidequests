/* Bausteine für Lernziel tv-6-1: Folgen untersuchen, die schneller als gleichmässig wachsen (Einstieg: kn²+c).
   Figur n hat k·n²+c Plättchen. Die Tests rechnen jede Aufgabe aus den Zahlen im Text neu nach. */
import { L5, waehle5 } from './klammer'

export { L5, waehle5 }
export interface Bild { svg: string; alt: string }
/** Anzahl Plättchen von Figur n bei kn²+c */
export const fq = (k: number, c: number, n: number) => k * n * n + c
/** Der Term kn²+c, zum Beispiel «2n²+3», «n²−1» oder «3n²» */
export const qt = (k: number, c: number) => `${k === 1 ? '' : k}n²${c > 0 ? `+${c}` : c < 0 ? `−${-c}` : ''}`
/** Eine Folge als Text: «2, 5, 10 und 17» */
export const folgeText = (w: number[]) => `${w.slice(0, -1).join(', ')} und ${w[w.length - 1]}`

const KAL = '#4fd6e6'
const NEU = '#ffbd5a'
/** Ein oder mehrere Plättchen-Quadrate nebeneinander. neu = Seitenlänge, deren äusserste Reihe (unten und rechts) farbig ist */
export function quadrate(seiten: number[], alt: string, farbigNeu = false): Bild {
  const sp = seiten.some((s) => s > 9) ? 8 : 10
  const r = sp * 0.36
  const luecke = 26
  const breite = seiten.reduce((a, s) => a + s * sp, 0) + luecke * (seiten.length - 1)
  const hoehe = Math.max(...seiten) * sp
  const W = Math.max(breite + 30, 120)
  const H = hoehe + 30
  let x0 = (W - breite) / 2
  let punkte = ''
  seiten.forEach((s, idx) => {
    for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) {
      const neu = farbigNeu && idx === seiten.length - 1 && (i === s - 1 || j === s - 1)
      punkte += `<circle cx="${(x0 + j * sp + sp / 2).toFixed(1)}" cy="${(15 + i * sp + sp / 2).toFixed(1)}" r="${r.toFixed(1)}" fill="${neu ? NEU : KAL}" stroke="#5a6680" stroke-width="0.8"/>`
    }
    x0 += s * sp + luecke
  })
  return { alt, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${punkte}</svg>` }
}

/** Figur aus einem Quadrat (m Reihen mit m Plättchen) und z Zusatzreihen mit je m Plättchen (farbig, rechts angebaut) */
export function quadratMitZusatz(m: number, z: number, alt: string): Bild {
  const sp = m + z > 9 ? 8 : 10
  const r = sp * 0.36
  const W = Math.max((m + z) * sp + 30, 120)
  const H = m * sp + 30
  const x0 = (W - (m + z) * sp) / 2
  let punkte = ''
  for (let i = 0; i < m; i++) for (let j = 0; j < m + z; j++) {
    const neu = j >= m
    punkte += `<circle cx="${(x0 + j * sp + sp / 2).toFixed(1)}" cy="${(15 + i * sp + sp / 2).toFixed(1)}" r="${r.toFixed(1)}" fill="${neu ? NEU : KAL}" stroke="#5a6680" stroke-width="0.8"/>`
  }
  return { alt, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${punkte}</svg>` }
}
