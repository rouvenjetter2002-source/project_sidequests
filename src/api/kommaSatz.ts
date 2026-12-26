/* Schreibweise der Sätze im Thema «Kommasetzung»: «+» steht vor jedem Teil einer Aufzählung, «_» hält die Wörter eines Teils zusammen.
   Stehen zwei Teile direkt nebeneinander, gehört dort ein Komma hin. Steht ein Bindewort dazwischen, nicht. Steht etwas anderes dazwischen, beginnt eine neue Aufzählung.
   Hier stehen auch die gemeinsamen Karten der Mitmach-Erklärung. */
import type { ErkBild, ErkKarte, ReihenStand } from './erklaerungKarte'
import type { SpracheSpiel } from './spracheSpiel'
import { gross, wahlKarte } from './faelle2'

const BINDEWORT = ['und', 'oder', 'sowie', 'noch', 'als_auch']
/** Stehen vor dem ersten Teil und gehören zu «noch», «als auch» oder «oder» */
const DAVOR = ['weder', 'sowohl', 'entweder', 'nicht_nur']
/** Verbinden zwei Teile, davor steht aber ein Komma */
const GEGEN = ['aber', 'sondern', 'sondern_auch']
/** t: das Wort ohne Komma und Punkt. g: Nummer des Teils, r: Nummer der Aufzählung, sonst -1 */
export interface ReihenWort { t: string; g: number; r: number; binde: boolean }
export interface Glied { t: string; von: number; bis: number; r: number }
export interface Reihensatz { w: ReihenWort[]; glieder: Glied[]; /** Nach diesen Wörtern steht ein Komma */ kommas: number[]; text: string }

export function mitKommas(w: ReihenWort[], kommas: number[]): string {
  return `${w.map((x, i) => `${x.t}${kommas.includes(i) ? ',' : ''}`).join(' ')}.`
}
export function liesReihe(t: string): Reihensatz {
  const stuecke = t.trim().split(' '), w: ReihenWort[] = [], glieder: Glied[] = [], kommas: number[] = []
  let r = -1, seit: string[] = ['Anfang']
  stuecke.forEach((x, k) => {
    if (x[0] !== '+') {
      const gegen = GEGEN.includes(x) && stuecke[k - 1]?.[0] === '+' && stuecke[k + 1]?.[0] === '+', binde = gegen || BINDEWORT.includes(x) && stuecke[k - 1]?.[0] === '+' && stuecke[k + 1]?.[0] === '+' || DAVOR.includes(x) && stuecke[k + 1]?.[0] === '+'
      if (gegen) kommas.push(w.length - 1)
      x.split('_').forEach((y) => w.push({ t: y, g: -1, r: -1, binde }))
      seit.push(x)
      return
    }
    if (seit.length && !(seit.length === 1 && [...BINDEWORT, ...GEGEN].includes(seit[0]))) r += 1
    /* Nach dem Teil mit «und» ist die Aufzählung fertig: Gleich danach beginnt eine neue */
    else if (!seit.length && BINDEWORT.includes(stuecke[k - 2])) r += 1
    else if (!seit.length) kommas.push(w.length - 1)
    const teil = x.slice(1).split('_'), von = w.length
    teil.forEach((y) => w.push({ t: y, g: glieder.length, r, binde: false }))
    glieder.push({ t: teil.join(' '), von, bis: w.length - 1, r })
    seit = []
  })
  w[0].t = gross(w[0].t)
  return { w, glieder, kommas, text: mitKommas(w, kommas) }
}
export const ohneKommas = (s: Reihensatz) => mitKommas(s.w, [])
/** Die Teile einer Aufzählung */
export const reihe = (s: Reihensatz, r: number) => s.glieder.filter((g) => g.r === r)
export const reihenZahl = (s: Reihensatz) => new Set(s.glieder.map((g) => g.r)).size
/** Orte, an denen Kinder gern ein falsches Komma setzen */
export function falscheOrte(s: Reihensatz, r = 0) {
  const g = reihe(s, r), letzt = g.at(-1)!, vorletzt = g.at(-2)!
  return { vorBinde: vorletzt.bis, nachBinde: letzt.von - 1, vorne: g[0].von - 1, hinten: letzt.bis < s.w.length - 1 ? letzt.bis : -1 }
}
/** Wo das Bindewort steht, vor dem ein Komma steht, sonst -1 */
export const gegenOrt = (s: Reihensatz) => s.w.findIndex((x, i) => x.binde && ['aber', 'sondern'].includes(x.t) && s.kommas.includes(i - 1))
/** Tipp, wenn nach diesem Wort kein Komma hingehört */
export function kommaTipp(s: Reihensatz, k: number): string {
  const x = s.w[k], n = s.w[k + 1]
  if (!n || s.kommas.includes(k)) return ''
  if (x.g >= 0 && x.g === n.g) return `«${s.glieder[x.g].t}» gehört zusammen. Trenne es nicht.`
  if (x.g >= 0 && n.binde) return `Nach «${x.t}» kommt «${n.t}». Braucht es dort noch ein Komma?`
  if (x.binde && ['aber', 'sondern'].includes(x.t)) return `«${x.t}» gehört zu dem, was danach kommt. Trenne es nicht davon.`
  if (x.binde && n.binde) return `«${x.t.toLowerCase()} ${n.t}» gehört zusammen. Trenne es nicht.`
  if (x.binde) return `«${x.t.toLowerCase()}» verbindet schon. Direkt danach steht kein Komma.`
  if (gegenOrt(s) >= 0 && (x.g < 0 || n.g < 0)) return `Nach «${x.t}» braucht es kein Komma. Suche zuerst das Bindewort, das einen Gegensatz zeigt.`
  if (x.r >= 0 && n.r > x.r) return 'Hier ist die erste Aufzählung fertig, und die zweite beginnt. Dazwischen steht kein Komma.'
  if (n.g >= 0 || n.binde) return 'Hier beginnt die Aufzählung erst. Davor steht kein Komma.'
  if (x.g >= 0) return 'Hier ist die Aufzählung schon fertig. Danach steht kein Komma.'
  return 'Hier wird nichts aufgezählt. Welche Wörter gehören zu einer Aufzählung?'
}

/** Ein oder mehrere Sätze, in die das Kind Kommas setzt */
export function kommaSpiel(saetze: Reihensatz[], vorgabe?: number[]): SpracheSpiel {
  let ab = 0
  const start = saetze.map((s) => { const a = ab; ab += s.w.length; return a })
  return {
    art: 'sStriche', verb: '', woerter: saetze.flatMap((s) => s.w.map((x, i) => (i === s.w.length - 1 ? `${x.t}.` : x.t))), richtig: saetze.flatMap((s, k) => s.kommas.map((i) => i + start[k])),
    komma: { fallen: saetze.flatMap((s) => s.w.map((_, i) => kommaTipp(s, i))), ...(vorgabe ? { vorgabe } : {}) }, ...(saetze.length > 1 ? { neu: start.slice(1) } : {}),
  }
}
const und = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0])
export const wegText = (s: Reihensatz) => (s.kommas.length === 1 ? `Das Komma steht nach «${s.w[s.kommas[0]].t}».` : `Die Kommas stehen nach ${und(s.kommas.map((k) => `«${s.w[k].t}»`))}.`)

/* ---------- Gemeinsame Karten der Mitmach-Erklärung ---------- */
export const reihenBild = (s: Reihensatz, vor: ReihenStand, nach: ReihenStand): ErkBild => ({ art: 'aufzaehlung', woerter: s.w, vor, nach })
const auswahl = (gut: string, andere: string[]) => [...new Set([gut, ...andere])].slice(0, 3).sort((a, b) => a.localeCompare(b, 'de'))
const ORDNUNG = ['ersten ', 'zweiten ', 'dritten ']
const nach = (s: Reihensatz, k: number) => `nach «${s.w[k].t}»`
/** Pro Aufzählung: ihre Teile finden, das Bindewort finden, die Kommas setzen. mia: So hat Mia die Kommas gesetzt, eines ist zu viel */
export function reihenKarten(s: Reihensatz, mia?: number[]): ErkKarte[] {
  const n = reihenZahl(s)
  if (!n) { const b = reihenBild(s, { reihen: [], binde: [], kommas: [] }, { reihen: [], binde: [], kommas: [], ganz: true }); return [wahlKarte('Eine Aufzählung?', 'Werden in diesem Satz mehrere Dinge aufgezählt?', b, ['Ja', 'Nein'], 'Nein', 'Suche Wörter, die gleich nebeneinander stehen oder mit «und» verbunden sind.', 'Hier wird nichts aufgezählt. Der Satz ist lang, aber er braucht kein Komma.')] }
  return Array.from({ length: n }, (_, r) => r).flatMap((r): ErkKarte[] => {
    const g = reihe(s, r), bis = (k: number) => Array.from({ length: k }, (_, i) => i), fertig = mia ?? s.kommas.filter((k) => s.w[k].r < r)
    const a: ReihenStand = { reihen: bis(r), binde: bis(r), kommas: fertig }, b: ReihenStand = { ...a, reihen: bis(r + 1) }, c: ReihenStand = { ...b, binde: bis(r + 1) }
    const binde = s.w.filter((x, i) => x.binde && i > g[0].von && i < g.at(-1)!.von).map((x) => x.t).join(' '), davor = s.w[g[0].von - 1]?.binde ? s.w[g[0].von - 1].t.toLowerCase() : ''
    const wo = n > 1 ? ORDNUNG[r] : '', aussen = s.w.filter((x) => x.r !== r && !x.binde).sort((x, y) => Number(y.r >= 0) - Number(x.r >= 0) || y.t.length - x.t.length).map((x) => x.t), kern = g[0].t
    const karten = [wahlKarte('Die Aufzählung', n > 1 ? `Was gehört zur ${wo}Aufzählung?` : 'Was gehört zur Aufzählung?', reihenBild(s, a, b), auswahl(kern, [...aussen, binde]), kern, g.some((x) => x.von < x.bis) ? 'Suche Teile, die gleich gebaut sind und nebeneinander stehen.' : 'Suche Wörter von der gleichen Art, die nebeneinander stehen.', `Aufgezählt werden ${['zwei', 'drei', 'vier', 'fünf'][g.length - 2]} Teile. Jeder Teil hat jetzt einen Rahmen.`)]
    const letzte = `Zwischen «${g.at(-2)!.t}» und «${g.at(-1)!.t}»`
    if (binde) karten.push(wahlKarte('Das Bindewort', `Was verbindet «${g.at(-2)!.t}» und «${g.at(-1)!.t}»?`, reihenBild(s, b, c), auswahl(davor ? `${davor} … ${binde}` : binde, davor ? ['nur ein Komma', 'gar nichts'] : ['ein Komma', 'gar nichts']), davor ? `${davor} … ${binde}` : binde, 'Lies, was genau zwischen den beiden steht.', `${letzte} steht «${binde}». Dort braucht es kein Komma.`))
    const vor = binde ? c : b, hier = s.kommas.filter((k) => s.w[k].r === r)
    if (mia) {
      const falsch = mia.find((k) => !s.kommas.includes(k))!
      karten.push(wahlKarte('Das falsche Komma', 'Welches Komma ist zu viel?', reihenBild(s, vor, { ...vor, kommas: s.kommas }), auswahl(nach(s, falsch), mia.map((k) => nach(s, k))), nach(s, falsch), 'Ein Komma steht nur dort, wo zwei Rahmen direkt nebeneinander stehen.', 'Dieses Komma fliegt weg. Die anderen stehen richtig zwischen zwei Teilen.'))
      return karten
    }
    const dann: ReihenStand = { ...vor, kommas: [...fertig, ...hier] }, bild = reihenBild(s, vor, dann)
    if (!hier.length) karten.push(wahlKarte('Braucht es ein Komma?', `Braucht die ${wo}Aufzählung ein Komma?`.replace('ersten', 'erste').replace('zweiten', 'zweite'), reihenBild(s, vor, { ...dann, ...(r === n - 1 ? { ganz: true } : {}) }), ['Ja', 'Nein'], 'Nein', 'Stehen irgendwo zwei Rahmen direkt nebeneinander?', 'Nirgends stehen zwei Teile direkt nebeneinander. Darum braucht es kein Komma.'))
    else if (hier.length === 1) karten.push(wahlKarte('Das Komma', 'Wo gehört das Komma hin?', bild, auswahl(nach(s, hier[0]), [nach(s, g[1].bis), nach(s, g.at(-1)!.bis)]), nach(s, hier[0]), 'Wo stehen zwei Rahmen direkt nebeneinander?', `Zwischen «${g[0].t}» und «${g[1].t}» steht kein Bindewort. Darum trennt sie ein Komma.`))
    else karten.push(wahlKarte('Die Kommas', 'Wie viele Kommas braucht es hier?', bild, [hier.length - 1, hier.length, hier.length + 1].map(String), String(hier.length), 'Zähle, wie oft zwei Rahmen direkt nebeneinander stehen.', 'Überall, wo zwei Teile direkt nebeneinander stehen, trennt sie ein Komma.'))
    return karten
  })
}
