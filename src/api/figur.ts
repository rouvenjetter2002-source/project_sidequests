/* Bausteine für Lernziel tv-5-4: Terme für Figuren aus mehreren Teilen (Umfang, Fläche, Rauminhalt).
   Die Bilder sind einfache Skizzen (nicht massstabgetreu). Der Alternativtext nennt alle Masse, daraus rechnen die Tests alles neu nach. */
import { L5, lin5, waehle5 } from './klammer'

export { L5, lin5, waehle5 }
export interface Bild { svg: string; alt: string }
const TEXT = '#1f2a44'
const KANTE = '#5a6680'
const BLAU = '#4fd6e6'
const ORANGE = '#ffbd5a'
const GRAU = '#d9dfec'
const t = (x: number, y: number, s: string, anker: 'start' | 'middle' | 'end' = 'middle') => `<text x="${x}" y="${y}" font-size="24" font-weight="800" text-anchor="${anker}" fill="${TEXT}" font-family="sans-serif">${s}</text>`
const r = (x: number, y: number, w: number, h: number, f: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" fill-opacity="0.9" stroke="${KANTE}" stroke-width="2.5"/>`
const svg = (w: number, h: number, inhalt: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 ${w} ${h + 14}" width="${w}" height="${h + 14}">${inhalt}</svg>`

/** Einfaches Rechteck: Breite und Höhe sind Zahlen oder ein Buchstabe */
export const rechteckAlt = (breite: string, hoehe: string) => `Rechteck ${breite} breit, ${hoehe} hoch.`
export function rechteck(breite: string, hoehe: string): Bild {
  return { alt: rechteckAlt(breite, hoehe), svg: svg(250, 170, `${r(50, 14, 180, 100, BLAU)}${t(140, 146, breite)}${t(38, 72, hoehe, 'end')}`) }
}
/** Zwei Rechtecke nebeneinander mit gleicher Höhe */
export function zweiRechtecke(b1: string, b2: string, h: string): Bild {
  return { alt: `Zwei Rechtecke nebeneinander, ${b1} und ${b2} breit, ${h} hoch.`, svg: svg(300, 170, `${r(50, 14, 130, 100, BLAU)}${r(180, 14, 70, 100, ORANGE)}${t(115, 146, b1)}${t(215, 146, b2)}${t(38, 72, h, 'end')}`) }
}
/** L-Form: unten ein Rechteck (L breit, h1 hoch), links oben ein kleineres (w2 breit, h2 hoch) */
export function lForm(L: string, h1: number, w2: number, h2: number): Bild {
  return { alt: `L-Form: unten ${L} breit und ${h1} hoch, oben ${w2} breit und ${h2} hoch.`, svg: svg(330, 230, `${r(50, 20, 100, 70, ORANGE)}${r(50, 90, 220, 90, BLAU)}${t(160, 212, L)}${t(284, 142, String(h1), 'start')}${t(100, 12, String(w2))}${t(38, 62, String(h2), 'end')}`) }
}
/** Treppe: unten L breit, darüber w2 breit, ganz oben w3 breit (alle links bündig) */
export function treppe(L: string, h1: number, w2: number, h2: number, w3: number, h3: number): Bild {
  return { alt: `Treppe: unten ${L} breit und ${h1} hoch, darüber ${w2} breit und ${h2} hoch, ganz oben ${w3} breit und ${h3} hoch.`, svg: svg(340, 280, `${r(50, 20, 70, 60, GRAU)}${r(50, 80, 120, 60, ORANGE)}${r(50, 140, 220, 80, BLAU)}${t(85, 12, String(w3))}${t(38, 58, String(h3), 'end')}${t(38, 118, String(h2), 'end')}${t(160, 250, L)}${t(284, 188, String(h1), 'start')}${t(150, 70, String(w2))}`) }
}
/** Quader: Länge L (vorne), Breite b (nach hinten), Höhe c */
export function quader(L: string, b: number, c: number): Bild {
  const vorne = r(40, 80, 180, 90, BLAU)
  const oben = `<polygon points="40,80 80,45 260,45 220,80" fill="${ORANGE}" fill-opacity="0.9" stroke="${KANTE}" stroke-width="2.5"/>`
  const rechts = `<polygon points="220,80 260,45 260,135 220,170" fill="${GRAU}" fill-opacity="0.95" stroke="${KANTE}" stroke-width="2.5"/>`
  return { alt: `Quader mit den Kanten ${L}, ${b} und ${c}.`, svg: svg(300, 220, `${vorne}${oben}${rechts}${t(130, 204, L)}${t(28, 133, String(c), 'end')}${t(250, 190, String(b), 'start')}`) }
}
