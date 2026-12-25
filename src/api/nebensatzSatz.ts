/* Schreibweise der Sätze im Thema «Haupt- und Nebensätze»: «|» trennt die Teilsätze (dort steht im Satz ein Komma), «*» steht vor der Personalform,
   «~» vor den übrigen Teilen des Verbs (Partizip, Infinitiv, abgetrennte Vorsilbe), «_» hält die Wörter eines Satzglieds zusammen, «^» steht vor einem Relativpronomen.
   Ein Teilsatz ist ein Nebensatz, wenn er mit einem dieser Wörter oder mit einem Relativpronomen beginnt. Ein Teil ohne Personalform ist der Rest eines Hauptsatzes, in dem ein Nebensatz steckt. «bis zum Ende» ist keiner, darum steht dort «bis_zum_Ende». */
import type { ErkBild, ErkKarte, GliederStand, TeilsatzStand } from './erklaerungKarte'
import { gross, wahlKarte } from './faelle2'

export const HAUPT = 27, NEBEN = 28
const EINLEITER = ['weil', 'wenn', 'dass', 'obwohl', 'als', 'bis', 'ob', 'damit', 'sobald', 'falls', 'bevor', 'nachdem']
export interface Teilsatz { /** Wörter, wie sie im Satz stehen, auch mit Komma in einer Aufzählung */ w: string[]; /** Nummer der Personalform */ v: number; /** Nummern der übrigen Verbteile */ starr: number[]; neben: boolean; text: string; /** Stellen im Teilsatz: jedes Satzglied, das Einleitewort und die Personalform */ stellen: string[] }
export interface Gefuege { teile: Teilsatz[]; text: string }
export function liesTeilsatz(t: string): Teilsatz {
  const stuecke = t.trim().split(' '), roh = stuecke.flatMap((x) => x.split('_')), w = roh.map((x) => x.replace(/^[*~^]/, ''))
  return { w, v: roh.findIndex((x) => x[0] === '*'), starr: roh.flatMap((x, i) => (x[0] === '~' ? [i] : [])), neben: stuecke[0][0] === '^' || EINLEITER.includes(stuecke[0]), text: w.join(' '), stellen: stuecke.map((x) => x.replace(/^[*~^]/, '').replace(/_/g, ' ')) }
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
export const ORD = ['ersten', 'zweiten', 'dritten']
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

/* ---------- Ein einzelner Teilsatz in Stücken ---------- */
export const stueckBild = (teile: string[], v: number, vor: Omit<GliederStand, 'folge'>, nach: Omit<GliederStand, 'folge'>): ErkBild => { const folge = teile.map((_, i) => i); return { art: 'glieder', teile, verb: [v], vor: { folge, ...vor }, nach: { folge, ...nach }, schluss: '', klein: true } }
export const liesForm = (stuecke: string[], v: number): ErkKarte => {
  const t = stuecke.map((x, i) => (i === v ? `*${x}` : x)).join(' ')
  return pfKarte('Die Personalform', `«${stuecke.join(' ')}» Welches Wort ist die Personalform?`, liesTeilsatz(t), stueckBild(stuecke, v, {}, { verb: true }), `«${stuecke[v]}» passt zur Person. Es ist die Personalform.`)
}
/** Die Personalform gleitet an ihre Stelle. teile: die Stücke des Hauptsatzes mit der Personalform an zweiter Stelle, davor steht bei Bedarf das Einleitewort */
export function gleitKarte(haupt: string[], konj: string): ErkKarte {
  const v = haupt[1], teile = [konj, ...haupt], alle = haupt.map((_, i) => i + 1), folge = konj ? [0, 1, ...alle.slice(2), 2] : [2, 1, ...alle.slice(2)]
  const bild: ErkBild = { art: 'glieder', teile, verb: [2], vor: { folge: alle, verb: true }, nach: { folge, verb: true }, schluss: konj ? '' : '?', klein: true }
  return konj ? wahlKarte('Der Nebensatz', `Jetzt kommt «${konj}» davor. Wohin wandert «${v}»?`, bild, ['an die erste Stelle', 'an die zweite Stelle', 'an den Schluss'], 'an den Schluss', `Sprich laut weiter: «${konj} ${haupt[0]} …»`, `«${v}» gleitet an den Schluss. So wird daraus ein Nebensatz.`)
    : wahlKarte('Die Frage', `Mach daraus eine Frage. Wohin wandert «${v}»?`, bild, ['an die erste Stelle', 'an die zweite Stelle', 'an den Schluss'], 'an die erste Stelle', 'Denke an eine Frage wie «Kommst du mit?». Wo steht dort das Verb?', `«${v}» gleitet nach vorne. Davor steht nichts mehr.`)
}
