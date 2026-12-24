/* Bausteine für Lernziel tv-6-4: Terme für Flächen aufstellen, die nicht nur aus Rechtecken bestehen.
   Alle Masse sind so gewählt, dass die Hälfte aufgeht (kein Bruch in der Eingabe). Die Tests rechnen alles aus den Texten nach. */
import { L5, waehle5 } from './klammer'
import { lin5 } from './klammer'
import { poly } from './binom'

export { L5, waehle5, lin5, poly }
export interface Bild { svg: string; alt: string }

const BLAU = '#4fd6e6'
const ORANGE = '#ffbd5a'
const ROSA = '#c9a5ff'
const RAND = '#5a6680'
const TXT = '#1f2a44'
const t = (x: number, y: number, s: string, f = 18, anker = 'middle') => `<text x="${x}" y="${y}" font-size="${f}" font-weight="800" text-anchor="${anker}" fill="${TXT}" font-family="sans-serif">${s}</text>`
const rect = (x: number, y: number, w: number, h: number, f: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" fill-opacity="0.9" stroke="${RAND}" stroke-width="2.5"/>`
const rahmen = (inhalt: string, w = 300, h = 170): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inhalt}</svg>`

/** L-Form aus Rechteck A (L und L+s) und Rechteck B (t und u) */
export function lFormBild(L: string, s: number, tt: number, u: number): Bild {
  return {
    alt: `L-Form aus zwei Rechtecken. Rechteck A hat die Seiten ${L} und ${L}+${s}. Rechteck B hat die Seiten ${tt} und ${u}.`,
    svg: rahmen(`${rect(50, 14, 100, 110, BLAU)}${rect(150, 74, 70, 50, ORANGE)}${t(100, 74, 'A', 26)}${t(185, 104, 'B', 22)}${t(100, 146, L)}${t(34, 74, `${L}+${s}`, 14, 'end')}${t(185, 146, String(tt))}${t(228, 104, String(u), 18, 'start')}`),
  }
}
/** Rechteck mit ausgeschnittenem Quadrat in der Ecke */
export function lochBild(L: string, s: number, tt: number): Bild {
  return {
    alt: `Rechteck mit den Seiten ${L} und ${L}+${s}. Ein Quadrat mit der Seite ${tt} ist aus der Ecke ausgeschnitten.`,
    svg: rahmen(`${rect(60, 14, 160, 110, BLAU)}<rect x="170" y="14" width="50" height="50" fill="#ffffff" fill-opacity="0.95" stroke="${RAND}" stroke-width="2.5" stroke-dasharray="6 4"/>${t(195, 45, String(tt))}${t(140, 146, L)}${t(54, 74, `${L}+${s}`, 14, 'end')}`),
  }
}
export function paraBild(L: string, h: number): Bild {
  return {
    alt: `Parallelogramm mit der Grundseite ${L} und der Höhe ${h}.`,
    svg: rahmen(`<polygon points="80,124 230,124 260,24 110,24" fill="${ROSA}" fill-opacity="0.9" stroke="${RAND}" stroke-width="2.5"/><line x1="110" y1="24" x2="110" y2="124" stroke="${RAND}" stroke-width="2" stroke-dasharray="6 4"/>${t(155, 146, L)}${t(118, 80, String(h), 18, 'start')}`),
  }
}
export function dreieckBild(L: string, h: number): Bild {
  return {
    alt: `Dreieck mit der Grundseite 2${L} und der Höhe ${h}.`,
    svg: rahmen(`<polygon points="60,124 240,124 150,24" fill="${ORANGE}" fill-opacity="0.9" stroke="${RAND}" stroke-width="2.5"/><line x1="150" y1="24" x2="150" y2="124" stroke="${RAND}" stroke-width="2" stroke-dasharray="6 4"/>${t(150, 146, `2${L}`)}${t(142, 80, String(h), 18, 'end')}`),
  }
}
