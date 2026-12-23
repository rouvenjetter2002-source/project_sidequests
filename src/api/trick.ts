/* Zahlentricks: Anweisungen und Zwischenstände. Gebraucht von Lektion 5 und von den Übungsaufgaben (rechteckSpiel.ts). */
export type TrickSchritt = { art: 'plus' | 'minus' | 'mal' | 'durch'; z: number } | { art: 'weg' }
/** Zwischenstand: a Beutel und b einzelne Kugeln */
export interface TrickStand { a: number; b: number }
const ZEICHEN = { plus: '+', minus: '−', mal: '⋅', durch: '÷' }
export const schrittKurz = (s: TrickSchritt) => (s.art === 'weg' ? '− deine Zahl' : `${ZEICHEN[s.art]} ${s.z}`)
export const schrittText = (s: TrickSchritt) => (s.art === 'plus' ? `Zähle ${s.z} dazu.` : s.art === 'minus' ? `Zähle ${s.z} weg.` : s.art === 'mal' ? `Rechne mal ${s.z}.` : s.art === 'durch' ? (s.z === 2 ? 'Halbiere.' : `Teile durch ${s.z}.`) : 'Zähle deine Zahl weg.')
export const trickSchritt = (x: TrickStand, s: TrickSchritt): TrickStand => (s.art === 'plus' ? { a: x.a, b: x.b + s.z } : s.art === 'minus' ? { a: x.a, b: x.b - s.z } : s.art === 'mal' ? { a: x.a * s.z, b: x.b * s.z } : s.art === 'durch' ? { a: x.a / s.z, b: x.b / s.z } : { a: x.a - 1, b: x.b })
/** Alle Zwischenstände, beginnend mit der gedachten Zahl */
export const trickStaende = (schritte: TrickSchritt[]): TrickStand[] => schritte.reduce((l, s) => [...l, trickSchritt(l[l.length - 1], s)], [{ a: 1, b: 0 }])
export const trickWert = (x: TrickStand, n: number) => Math.round((x.a * n + x.b) * 1000) / 1000
/** «2n+6», «n−1», «3» */
export function standTerm(x: TrickStand): string {
  const rund = (y: number) => String(Math.round(Math.abs(y) * 100) / 100)
  const n = x.a === 0 ? '' : `${x.a < 0 ? '−' : ''}${Math.abs(x.a) === 1 ? '' : rund(x.a)}n`
  if (x.b === 0) return n || '0'
  return n ? `${n}${x.b < 0 ? '−' : '+'}${rund(x.b)}` : `${x.b < 0 ? '−' : ''}${rund(x.b)}`
}
