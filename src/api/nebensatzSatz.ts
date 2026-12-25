/* Schreibweise der Sätze im Thema «Haupt- und Nebensätze»: «|» trennt die Teilsätze (dort steht im Satz ein Komma), «*» steht vor der Personalform,
   «~» vor den übrigen Teilen des Verbs (Partizip, Infinitiv, abgetrennte Vorsilbe), «_» hält die Wörter eines Satzglieds zusammen.
   Ein Teilsatz ist ein Nebensatz, wenn er mit einem dieser Wörter beginnt. «bis zum Ende» ist keiner, darum steht dort «bis_zum_Ende». */
import type { ErkBild, ErkKarte, TeilsatzStand } from './erklaerungKarte'
import { gross, wahlKarte } from './faelle2'

export const HAUPT = 27, NEBEN = 28
const EINLEITER = ['weil', 'wenn', 'dass', 'obwohl', 'als', 'bis']
export interface Teilsatz { /** Wörter, wie sie im Satz stehen, auch mit Komma in einer Aufzählung */ w: string[]; /** Nummer der Personalform */ v: number; /** Nummern der übrigen Verbteile */ starr: number[]; neben: boolean; text: string; /** Stellen im Teilsatz: jedes Satzglied, das Einleitewort und die Personalform */ stellen: string[] }
export interface Gefuege { teile: Teilsatz[]; text: string }
export function liesTeilsatz(t: string): Teilsatz {
  const stuecke = t.trim().split(' '), roh = stuecke.flatMap((x) => x.split('_')), w = roh.map((x) => x.replace(/^[*~]/, ''))
  return { w, v: roh.findIndex((x) => x[0] === '*'), starr: roh.flatMap((x, i) => (x[0] === '~' ? [i] : [])), neben: EINLEITER.includes(stuecke[0]), text: w.join(' '), stellen: stuecke.map((x) => x.replace(/^[*~]/, '').replace(/_/g, ' ')) }
}
export function liesGefuege(t: string): Gefuege {
  const teile = t.split('|').map(liesTeilsatz)
  return { teile, text: `${gross(teile.map((x) => x.text).join(', '))}.` }
}
export const nur = (w: string) => w.replace(/[.,?!]/g, '')
/** Alle Wörter des Satzes mit Komma und Punkt. nr: zu welchem Teilsatz das Wort gehört, i: seine Nummer darin */
export const alleWoerter = (g: Gefuege) => g.teile.flatMap((x, nr) => x.w.map((w, i) => ({ nr, i, t: `${nr || i ? w : gross(w)}${i === x.w.length - 1 ? (nr === g.teile.length - 1 ? '.' : ',') : ''}` })))

/* ---------- Gemeinsame Karten der Mitmach-Erklärung ---------- */
/** Der ganze Satz oder ein einzelner Teilsatz (dann klein und ohne Punkt) */
export const satzBild = (g: Gefuege | Teilsatz, vor: Partial<TeilsatzStand>, nach: Partial<TeilsatzStand>): ErkBild => {
  const teile = 'teile' in g ? g.teile : [g]
  return { art: 'teilsaetze', teile: teile.map(({ w, v }) => ({ w, v })), allein: !('teile' in g), vor: { verben: [], ...vor }, nach: { verben: [], ...nach } }
}
/** Die Personalform und zwei andere Wörter aus dem Teilsatz, zuerst die übrigen Verbteile */
function pfWahl(x: Teilsatz): string[] {
  const andere = x.w.map((_, i) => i).filter((i) => i !== x.v).sort((a, b) => Number(x.starr.includes(b)) - Number(x.starr.includes(a)) || x.w[b].length - x.w[a].length || a - b)
  return [...new Set([x.v, ...andere].map((i) => nur(x.w[i])))].slice(0, 3).sort()
}
export const PF_TIPP = 'Sprich den Teil zuerst mit «ich» und dann mit «du». Welches Wort ändert sich?'
export const pfKarte = (titel: string, auftrag: string, x: Teilsatz, bild: ErkBild, lob: string): ErkKarte => wahlKarte(titel, auftrag, bild, pfWahl(x), x.w[x.v], PF_TIPP, lob)
const ORD = ['ersten', 'zweiten', 'dritten']
/** Eine Karte pro Teilsatz: Personalform suchen. Sie leuchtet auf, und der Teilsatz rückt in eine eigene Zeile */
export const pfKarten = (g: Gefuege): ErkKarte[] => g.teile.map((x, k) => {
  const bis = (n: number): Partial<TeilsatzStand> => ({ verben: g.teile.map((_, i) => i).slice(0, n), auf: g.teile.map((_, i) => i).slice(1, n), schild: 'name' })
  return pfKarte(k ? 'Die nächste Personalform' : 'Die erste Personalform', `Welches Wort ist im ${ORD[k]} Teil die Personalform?`, x, satzBild(g, bis(k), bis(k + 1)), `«${x.w[x.v]}» passt zur Person. Es ist die Personalform.`)
})
export const nameVon = (x: Teilsatz) => (x.neben ? 'Nebensatz' : 'Hauptsatz')
/** Beide Namen, wenn die Personalformen schon leuchten: Welcher Teilsatz ist der Nebensatz? */
export function welcherKarte(g: Gefuege): ErkKarte {
  const n = g.teile.findIndex((x) => x.neben), offen = { verben: g.teile.map((_, i) => i), auf: [1] }, pf = (i: number) => g.teile[i].w[g.teile[i].v]
  return wahlKarte('Haupt- oder Nebensatz?', 'In welchem Teil steht die Personalform am Schluss?', satzBild(g, offen, { ...offen, namen: Object.fromEntries(g.teile.map((x, i) => [i, x.neben ? NEBEN : HAUPT])) }), ['im ersten Teil', 'im zweiten Teil'], `im ${ORD[n]} Teil`,
    'Schau nach jeder Personalform: Kommt im gleichen Teil noch ein Wort?', `«${gross(g.teile[n].text)}» ist der Nebensatz. ${n ? `Dort steht «${pf(n)}» am Schluss.` : `Er zählt als erste Stelle des ganzen Satzes. Darum steht «${pf(1)}» an zweiter Stelle.`}`)
}
