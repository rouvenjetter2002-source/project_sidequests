/* Bausteine für Lernziel tv-5-2: Ein Produkt als Rechteck zeichnen und daraus eine Summe ablesen.
   Alle Aufgaben entstehen aus diesen Funktionen. Die Tests rechnen jede Aufgabe aus den Massen neu nach. */
import { lin5, L5, waehle5 } from './klammer'

export { L5, waehle5, lin5 }
export interface Teil { text: string; art: 'l' | 'z' }
/** Alternativtext, den die Tests zurücklesen: «Rechteck 3 hoch, Breite n und 4.» */
export const rechteckAlt = (h: number, teile: Teil[]) => `Rechteck ${h} hoch, Breite ${teile.map((t) => t.text).join(' und ')}.`
export function leseRechteck(alt: string): { h: number; teile: string[] } | null {
  const m = /Rechteck (\d+) hoch, Breite (.+)\./.exec(alt)
  return m ? { h: Number(m[1]), teile: m[2].split(' und ') } : null
}

/** Das Rechteck als SVG: Höhe links, Breite oben als Summe, Teilungslinie gestrichelt, die Teilstücke unten beschriftet */
export function rechteckSvg(h: number, teile: Teil[], gesucht: 'nichts' | 'links' | 'ganz' = 'nichts'): string {
  const breite = (t: Teil) => (t.art === 'l' ? 150 : 40 + 14 * Number(t.text))
  const rand = 46
  const hoehe = 90
  let x = rand
  const felder = teile.map((t) => {
    const w = breite(t)
    const f = `<rect x="${x}" y="30" width="${w}" height="${hoehe}" fill="${t.art === 'l' ? '#4fd6e6' : '#ffbd5a'}" fill-opacity="0.85" stroke="#5a6680" stroke-width="2"/><text x="${x + w / 2}" y="${30 + hoehe + 28}" font-size="24" font-weight="800" text-anchor="middle" fill="#1f2a44" font-family="sans-serif">${t.text}</text>`
    x += w
    return f
  })
  const ganz = x - rand
  const mitte = rand + ganz / 2
  const summe = teile.map((t) => t.text).join('+')
  const frage = gesucht === 'nichts' ? '' : `<text x="${gesucht === 'links' ? rand + breite(teile[0]) / 2 : mitte}" y="${30 + hoehe / 2 + 9}" font-size="28" font-weight="800" text-anchor="middle" fill="#1f2a44" font-family="sans-serif">?</text>`
  const teilung = teile.length > 1 ? `<line x1="${rand + breite(teile[0])}" y1="30" x2="${rand + breite(teile[0])}" y2="${30 + hoehe}" stroke="#1f2a44" stroke-width="3" stroke-dasharray="7 5"/>` : ''
  const kopf = `<path d="M${rand} 24 L${rand} 16 L${rand + ganz} 16 L${rand + ganz} 24" fill="none" stroke="#5a6680" stroke-width="2.5" stroke-linecap="round"/><text x="${mitte}" y="12" font-size="22" font-weight="800" text-anchor="middle" fill="#1f2a44" font-family="sans-serif">${teile.length > 1 ? `(${summe})` : summe}</text>`
  const links = `<text x="${rand - 12}" y="${30 + hoehe / 2 + 9}" font-size="26" font-weight="800" text-anchor="end" fill="#1f2a44" font-family="sans-serif">${h}</text>`
  const H = 30 + hoehe + 40
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -10 ${x + 12} ${H + 10}" width="${x + 12}" height="${H + 10}">${felder.join('')}${teilung}${kopf}${links}${frage}</svg>`
}
export const rechteckBild = (h: number, teile: Teil[], gesucht: 'nichts' | 'links' | 'ganz' = 'nichts') => ({ svg: rechteckSvg(h, teile, gesucht), alt: rechteckAlt(h, teile) })
