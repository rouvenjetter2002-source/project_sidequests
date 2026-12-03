/*
  Ausgefüllte Symbole für die Schüler-Seiten (Raster 24 × 24).
  Eigene Formen. Teile ohne Angaben sind ausgefüllt (currentColor),
  Teile mit stroke-Angaben sind dicke Linien.
*/
import type { IconTeil } from './icons'

const flaeche = (d: string): IconTeil => ({ tag: 'path', attrs: { d } })
const rundung = (d: string): IconTeil => ({
  tag: 'path',
  attrs: { d, stroke: 'currentColor', 'stroke-width': '1.4', 'stroke-linejoin': 'round' },
})
const linie = (d: string, breite = '2.6'): IconTeil => ({
  tag: 'path',
  attrs: { d, fill: 'none', stroke: 'currentColor', 'stroke-width': breite, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
})
const kreis = (cx: string, cy: string, r: string): IconTeil => ({ tag: 'circle', attrs: { cx, cy, r } })
const balken = (x: string, y: string, h: string): IconTeil => ({
  tag: 'rect',
  attrs: { x, y, width: '5', height: h, rx: '1.4' },
})

export const symbole = {
  haus: [rundung('M12 2.8 2.8 11.3h2.4V20a1 1 0 0 0 1 1H9.5v-6.2h5V21h3.3a1 1 0 0 0 1-1v-8.7h2.4L12 2.8z')],
  buch: [
    flaeche('M5 4.5A2.5 2.5 0 0 1 7.5 2H19a1 1 0 0 1 1 1v13H7.5A2.5 2.5 0 0 0 5 18.5V4.5z'),
    flaeche('M7.5 18H20v3a1 1 0 0 1-1 1H7.5a2 2 0 0 1 0-4z'),
  ],
  balken: [balken('3', '11', '10'), balken('9.5', '3', '18'), balken('16', '7.5', '13.5')],
  pokal: [
    flaeche('M7 3h10v7a5 5 0 0 1-10 0V3z'),
    linie('M7 5H4.8v2a3 3 0 0 0 3 3', '2'),
    linie('M17 5h2.2v2a3 3 0 0 1-3 3', '2'),
    flaeche('M10.8 14.5h2.4V18h-2.4z'),
    flaeche('M7.5 19h9a1 1 0 0 1 1 1v1.4h-11V20a1 1 0 0 1 1-1z'),
  ],
  tasche: [
    flaeche('M5.3 8h13.4a1 1 0 0 1 1 .9l1 11.2a1 1 0 0 1-1 1.1H4.3a1 1 0 0 1-1-1.1l1-11.2a1 1 0 0 1 1-.9z'),
    linie('M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5', '2.4'),
  ],
  person: [kreis('12', '7.5', '4.2'), flaeche('M3.5 21c0-4.7 3.8-7.3 8.5-7.3s8.5 2.6 8.5 7.3H3.5z')],
  hilfe: [linie('M9 9.3a3.1 3.1 0 1 1 4.7 2.7c-1.1.7-1.7 1.3-1.7 2.6'), kreis('12', '18.3', '1.5')],
  abmelden: [
    linie('M10 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H10'),
    linie('m15.5 7.5 4.5 4.5-4.5 4.5'),
    linie('M20 12H9.5'),
  ],
} satisfies Record<string, IconTeil[]>

export type SymbolName = keyof typeof symbole
