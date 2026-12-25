/* 3. Sek, Lektion 1 «Potenzen in Termen», Schritt 3: Potenz einer Potenz.
   (a²)³ sind drei gleiche Päckchen, in jedem liegt a ⋅ a. Alle Zahlen hängen vom Kind ab. */
import type { KontrollAufgabe } from './lernenL1'
import { fallen, NAMEN, ohne, VON, type Niveau, type Zufall } from './lernenSek2Basis'
import { hash, zufall } from './plaettchen'
import { HOCHZAHL_TIPPEN, lesePotenz, pot, potText, type FachKarte, type KettenPaarBild, type KettenTeil, type Potenz, type PotenzAufgabe, type PotenzStation, type Rueckmeldung, type TitelBild } from './lernenSek3L1'
import { ergebnis, kartenVon, ketten, produkt } from './lernenSek3L1Mal'
import { normiereTerm } from './termEingabe'
import { hoch } from './termRechner'
import type { AufgabeTeil } from './types'

export const ZIEL_HOCH = 'tv-7-5-hoch'
export const MERKSATZ_HOCH = 'Bei einer Potenz in der Klammer rechnest du die Hochzahlen mit ⋅, denn jedes Päckchen ist gleich gross. Bei zwei Ketten nebeneinander zählst du sie zusammen.'

/* ---------- Rechnen ---------- */
/** n Päckchen, in jedem liegt dasselbe */
export interface Pack { teil: KettenTeil; n: number }
export const inhalt = (b: string, t: KettenTeil) => potText({ k: t.k ?? 1, b, e: t.e })
export const klammer = (b: string, p: Pack) => `(${inhalt(b, p.teil)})${hoch(p.n)}`
export const packWert = (b: string, p: Pack): Potenz => ({ k: (p.teil.k ?? 1) ** p.n, b, e: p.teil.e * p.n })
export const packTeile = (p: Pack): KettenTeil[] => Array.from({ length: p.n }, () => p.teil)
export const packBild = (b: string, p: Pack, mehr: Partial<KettenPaarBild> = {}): KettenPaarBild => ketten(b, packTeile(p), { pack: true, zusammen: true, raum: p.n, ...mehr })
const gleicherInhalt = (s: KettenTeil, t: KettenTeil) => s.e === t.e && (s.k ?? 1) === (t.k ?? 1)

/** Rückmeldung zu den hingelegten Päckchen. null: richtig */
export function packTipp(gepackt: KettenTeil[], b: string, p: Pack): string | null {
  if (gepackt.some((t) => !gleicherInhalt(t, p.teil))) return `In jedem Päckchen liegt ${inhalt(b, p.teil)}. Schau dir den Inhalt noch einmal an.`
  if (gepackt.length !== p.n) return `Es sind noch ${gepackt.length < p.n ? 'zu wenige' : 'zu viele'} Päckchen. Welche Hochzahl steht nach der Klammer?`
  return null
}
/** Rückmeldung zu einem eingetippten Ergebnis von (a²)³. null: richtig */
export function hochTipp(eingabe: string, b: string, p: Pack): Rueckmeldung | null {
  const e = lesePotenz(eingabe), r = packWert(b, p), k = p.teil.k ?? 1, fremd = normiereTerm(eingabe).match(/[a-z]/g)?.find((x) => x !== b)
  if (fremd) return { text: `Der Buchstabe heisst hier ${b}, nicht ${fremd}.` }
  if (!e || e.b !== b) return { text: `Schreibe ${b} mit einer Hochzahl.`, kurz: true }
  if (e.k === r.k && e.e === r.e) return null
  if (e.e === r.e) {
    if (k === 1) return { text: `Die Hochzahl stimmt, aber vor dem ${b} steht keine Zahl.` }
    return { text: e.k === k || e.k === 1 ? `Die Hochzahl stimmt. In jedem Päckchen liegt aber auch eine ${k}.` : e.k === k * p.n ? `Die Hochzahl stimmt. Zwischen den Päckchen steht aber ⋅, nicht +. Was gibt das mit der ${k}?` : `Die Hochzahl stimmt. Rechne noch einmal nur mit den Zahlen aus allen Päckchen.` }
  }
  if (e.e === 1) return { text: `${e.k === 1 ? 'Es fehlt noch die Hochzahl' : 'Zwischen den Buchstaben steht ⋅, nicht +'}. Wie oft steht ${b} in allen Päckchen zusammen?` }
  if (e.e === p.teil.e) return { text: `So viele ${b} liegen in einem einzigen Päckchen. Wie viele Päckchen sind es?` }
  return { text: `Es sind ${p.n} gleiche Päckchen. Wie viele ${b} liegen in jedem?` }
}

/* ---------- Eine Hochzahl einstellen ---------- */
/** aussen: (a²)^? · innen: (a^?)³ · kette: a² ⋅ a^? */
export type StellForm = 'aussen' | 'innen' | 'kette'
export interface Stellen { form: StellForm; b: string; /** Die bekannte Seite */ teil: KettenTeil; /** Bei innen: Zahl der Päckchen */ n: number; richtig: number; max: number; mitBild: boolean }
const alsPack = (s: Stellen, v: number): Pack => (s.form === 'innen' ? { teil: { ...s.teil, e: v }, n: s.n } : { teil: s.teil, n: v })
export const stellWert = (s: Stellen, v: number): Potenz => (s.form === 'kette' ? ergebnis(s.b, [s.teil, { e: v }]) : packWert(s.b, alsPack(s, v)))
export const stellTerm = (s: Stellen, v: number) => (s.form === 'kette' ? `${inhalt(s.b, s.teil)} ⋅ ${pot(s.b, v)}` : klammer(s.b, alsPack(s, v)))
const luecke = (s: Stellen) => { const z = potText(stellWert(s, s.richtig)); return s.form === 'aussen' ? `(${inhalt(s.b, s.teil)}) hoch ? = ${z}` : s.form === 'innen' ? `(${(s.teil.k ?? 1) === 1 ? '' : s.teil.k}${s.b} hoch ?)${hoch(s.n)} = ${z}` : `${inhalt(s.b, s.teil)} ⋅ ${s.b} hoch ? = ${z}` }
export function stellBild(s: Stellen, v: number, fertig = false): KettenPaarBild | TitelBild {
  const oben = fertig ? `${stellTerm(s, v)} = ${potText(stellWert(s, v))}` : luecke(s)
  if (!s.mitBild) return { art: 'titel', zeilen: [oben] }
  return s.form === 'kette' ? ketten(s.b, [s.teil, { e: v }], { zusammen: true, titel: oben, raum: s.teil.e + s.max }) : packBild(s.b, alsPack(s, v), { titel: oben, raum: s.max })
}
export function stellTipp(s: Stellen, v: number): string | null {
  if (v === s.richtig) return null
  const w = stellWert(s, v)
  if (v === 1 && s.form === 'aussen') return 'Das ist ein einziges Päckchen. Es braucht noch mehr.'
  return `${stellTerm(s, v)} ist ${v < s.richtig ? 'erst' : 'schon'} ${potText(w)}. Das ist ${v < s.richtig ? 'zu wenig' : 'zu viel'}.`
}

/* ---------- Eigene Terme zu einem Ergebnis ---------- */
/** form 0: a▢ ⋅ a▢, 1: (a▢)▢, 2: a▢ ⋅ a▢ ⋅ a▢ */
export interface Weg { form: 0 | 1 | 2; z: string[] }
export const FELDER = [2, 2, 3] as const
export const wegWert = (w: Weg) => { const z = w.z.map(Number); return w.form === 1 ? z[0] * z[1] : z.reduce((s, x) => s + x, 0) }
export const wegText = (b: string, w: Weg) => (w.form === 1 ? `(${pot(b, Number(w.z[0]))})${hoch(Number(w.z[1]))}` : w.z.map((x) => pot(b, Number(x))).join(' ⋅ '))
/** Rückmeldung zu den gefundenen Termen. null: alle stimmen, sind verschieden, und einer hat eine Klammer */
export function wegeTipp(wege: Weg[], b: string, ziel: number): string | null {
  for (const w of wege) {
    if (w.z.some((x) => Number(x) < 1)) return 'Nimm nur Hochzahlen ab 1.'
    if (w.form === 1 && w.z.some((x) => Number(x) === 1)) return 'Nimm bei der Klammer nur Hochzahlen ab 2, sonst ist es kein neuer Weg.'
    if (wegWert(w) !== ziel) return `${wegText(b, w)} ist ${pot(b, wegWert(w))}, nicht ${pot(b, ziel)}.`
  }
  const art = (w: Weg) => `${w.form}|${(w.form === 1 ? w.z.map(Number) : w.z.map(Number).sort((x, y) => x - y)).join(',')}`
  if (new Set(wege.map(art)).size < wege.length) return 'Zwei deiner Terme sind gleich, nur die Reihenfolge ist anders. Suche noch einen neuen.'
  if (!wege.some((w) => w.form === 1)) return 'Das stimmt alles. Es fehlt noch ein Term mit einer Klammer.'
  return null
}
const teiler = (n: number) => Array.from({ length: n - 2 }, (_, i) => i + 2).filter((x) => n % x === 0)
export function wegeLoesung(ziel: number): Weg[] {
  const t = teiler(ziel), e = t[t.length >> 1], zwei: Weg = t.length > 1 ? { form: 1, z: [t[0], ziel / t[0]].map(String) } : { form: 0, z: ['1', String(ziel - 1)] }
  return [{ form: 0, z: ['2', String(ziel - 2)] }, { form: 1, z: [String(e), String(ziel / e)] }, zwei.z[0] === String(e) ? { form: 0, z: ['1', String(ziel - 1)] } : zwei]
}

/* ---------- Aufgaben ---------- */
const buchstaben = (r: Zufall) => r.mischen(['a', 'x', 'n'])
const titel = (...zeilen: string[]): TitelBild => ({ art: 'titel', zeilen })
type Mehr = { rede?: string; text?: string; hinweise?: string[] }
const pack = (e: number, n: number, k?: number): Pack => ({ teil: k ? { k, e } : { e }, n })
const teile = (...e: number[]): KettenTeil[] => e.map((x) => ({ e: x }))
const danach = (b: string, p: Pack) => `${klammer(b, p)} = ${potText(packWert(b, p))}`
const hinweise = (b: string, p: Pack) => [`Was liegt in einem Päckchen? Wie viele Päckchen sind es?`, p.teil.k ? `In jedem Päckchen liegt auch eine ${p.teil.k}. Rechne zuerst mit den Zahlen, zähle dann die ${b}.` : `In jedem Päckchen liegen gleich viele ${b}. Zähle alle zusammen.`]
/** Bis 12 Karten haben im Bild Platz */
const passt = (b: string, p: Pack) => kartenVon(b, p.teil).length * p.n <= 12
const packen = (r: Zufall, b: string, p: Pack, mehr: Mehr = {}): PotenzAufgabe => {
  const { teil, n } = p, andere: KettenTeil[] = teil.k ? [{ e: teil.e }, { k: teil.k, e: teil.e + 1 }] : teile(...(n === teil.e ? [teil.e + 1, 1] : [n, r.wahl(ohne([1, 2, 3, 4], [teil.e, n]))]))
  return { art: 'packen', b, pack: p, vorrat: r.mischen([teil, ...andere]), bild: titel(klammer(b, p)), geloest: packBild(b, p, { kurz: potText(packWert(b, p)) }), text: `Lege die Päckchen für ${klammer(b, p)} hin. Schreibe dann das Ergebnis kurz.`, tipp: '', hinweise: [`Der Term in der Klammer sagt, was in einem Päckchen liegt. Die Hochzahl danach sagt, wie viele es sind.`, hinweise(b, p)[1]], danach: danach(b, p), ...mehr }
}
const kurz = (b: string, p: Pack, mehr: Mehr = {}): PotenzAufgabe => ({ art: 'potenz', p: packWert(b, p), pack: p, bild: titel(klammer(b, p)), geloest: passt(b, p) ? packBild(b, p, { kurz: potText(packWert(b, p)) }) : titel(danach(b, p)), text: `Schreibe ${klammer(b, p)} so kurz wie möglich.`, tipp: '', hinweise: hinweise(b, p), danach: danach(b, p), ...mehr })
const satz = (bild: TitelBild, text: string, muster: string, rede?: string): PotenzAufgabe => ({ art: 'satz', rede, bild, text, tipp: '', hinweise: [], danach: '', muster })

/* ═══════ Station 1: Päckchen packen (die ersten Päckchen kennt das Kind aus der Theorie) ═══════ */
function packenStation(r: Zufall, niveau: Niveau): PotenzStation {
  const [L, M, N] = buchstaben(r), [p, n] = r.wahl(niveau === 'leicht' ? [[2, 3], [3, 2]] : [[2, 3], [3, 2], [2, 4], [4, 2]]), [k, e, m] = r.wahl([[2, 2, 2], [2, 2, 3], [3, 2, 2], [2, 3, 2], [3, 3, 2], [4, 2, 2], [5, 2, 2], [5, 3, 2]])
  const [g, h] = r.wahl([[4, 3], [3, 4], [5, 2], [2, 5], [2, 6], [6, 2]]), name = r.wahl(NAMEN), [u, v] = r.wahl([[2, 3], [3, 2], [2, 4], [4, 2], [3, 3]])
  const erste = packen(r, L, pack(p, n)), tausch = packen(r, M, pack(n, p), { rede: `Jetzt sind die beiden Hochzahlen vertauscht. Was ändert sich an den Päckchen?` })
  const aufgaben: PotenzAufgabe[] = niveau === 'leicht' ? [erste, tausch, packen(r, N, pack(2, 2), { rede: `Zum Schluss kommen Päckchen mit ${N}.` })]
    : niveau === 'mittel' ? [erste, tausch, kurz(N, pack(g, h), { rede: 'Diese Päckchen legst du nicht mehr hin. Stell sie dir vor.' })]
    : [tausch, packen(r, N, pack(e, m, k), { rede: `Jetzt liegt in jedem Päckchen auch noch eine Zahl.` }), kurz(L, pack(g, h), { rede: 'Diese Päckchen legst du nicht mehr hin. Stell sie dir vor.' }),
      satz(titel(klammer(M, pack(u, v))), `${name} meint: ${klammer(M, pack(u, v))} ist ${pot(M, u + v)}. Warum stimmt das nicht? Erkläre es in einem Satz.`, `Es sind ${v} gleiche Päckchen mit je ${u} ${M}, darum rechnet man ${v} ⋅ ${u} und zählt nicht ${u} + ${v}.`, 'Schau dir zuletzt noch diese Potenz an.')]
  if (niveau === 'schwer') tausch.rede = undefined
  return { pack: { b: L, p, n }, rede: niveau === 'schwer' ? 'In der Theorie hast du Päckchen gesehen. Hier legst du selbst welche hin.' : `Die Päckchen für ${klammer(L, pack(p, n))} kennst du aus der Theorie. Lege sie jetzt selbst hin.`, bildText: 'Ein Feld für gleich grosse Päckchen', aufgaben, lob: 'Merke dir: Die Hochzahl nach der Klammer sagt, wie viele Päckchen es sind.' }
}

/* ═══════ Station 2: Zusammenzählen oder malnehmen? ═══════ */
type Rechnung = { mal: boolean; p: number; q: number }
const rechnung = (b: string, x: Rechnung) => (x.mal ? klammer(b, pack(x.p, x.q)) : produkt(b, teile(x.p, x.q)))
const wertVon = (x: Rechnung) => (x.mal ? x.p * x.q : x.p + x.q)
const zeile = (b: string, x: Rechnung): string => { const g = (e: number) => Array.from({ length: e }, () => b).join(' ⋅ '); return x.mal ? Array.from({ length: x.q }, () => `(${g(x.p)})`).join(' ⋅ ') : `${g(x.p)} ⋅ ${g(x.q)}` }
function sortieren(r: Zufall, niveau: Niveau): PotenzStation {
  const [L, M, N] = buchstaben(r), i = VON[niveau]
  const MAL = [[[2, 2], [2, 3], [3, 2]], [[2, 3], [3, 2], [2, 4], [4, 2], [5, 2], [3, 3], [3, 4], [2, 5]], [[3, 4], [4, 3], [5, 3], [6, 2], [2, 7], [4, 4], [5, 4], [3, 5]]][i], PLUS = [[[1, 2], [3, 1], [2, 4], [4, 2], [1, 4], [5, 1]], [[1, 4], [5, 1], [4, 3], [6, 2], [2, 5], [7, 1]], [[1, 8], [9, 1], [5, 7], [8, 4], [7, 6], [6, 9]]][i]
  /* Ein Paar hat dieselben Hochzahlen: Nur die Klammer macht den Unterschied */
  const [e, n] = r.wahl(MAL.filter(([x, y]) => x !== y)), zwei = r.wahl(MAL.filter(([x, y]) => x !== e || y !== n)), rest = r.mischen(PLUS.filter(([x, y]) => x !== e || y !== n))
  const vier: Rechnung[] = [{ mal: true, p: e, q: n }, { mal: false, p: e, q: n }, { mal: true, p: zwei[0], q: zwei[1] }, { mal: false, p: rest[0][0], q: rest[0][1] }]
  const drei = r.wahl(MAL.filter((x) => ![[e, n], zwei].some(([p, q]) => p === x[0] && q === x[1]))), alle: Rechnung[] = niveau === 'leicht' ? vier : [...vier, { mal: true, p: drei[0], q: drei[1] }, { mal: false, p: rest[1][0], q: rest[1][1] }]
  const karte = (x: Rechnung): FachKarte => ({ text: rechnung(L, x), fach: x.mal ? 1 : 0, tipp: x.mal ? 'Achte auf die Klammer: Was sagt die Hochzahl danach?' : 'Hier steht keine Klammer. Wie hängen die Ketten zusammen?' })
  const reihen = r.mischen(vier), tipps = (x: Rechnung) => fallen(wertVon(x), x.mal ? [[x.p + x.q, 'Hier sind es gleich grosse Päckchen.'], [x.p, 'So viele sind es in einem einzigen Päckchen.']] : [[x.p * x.q, 'Hier hängen zwei Ketten zusammen, es sind keine Päckchen.'], ...(x.q === 1 || x.p === 1 ? [[wertVon(x) - 1, `Das einzelne ${L} gehört auch zur Kette.`] as [number, string]] : [])])
  const [s, t] = r.wahl(MAL.filter(([x, y]) => x + y !== x * y)), mal = r.wahl([true, false]), z = mal ? s * t : s + t, falsch = mal ? s + t : s * t
  const antworten = r.mischen([
    { text: rechnung(M, { mal, p: s, q: t }), tipp: '' },
    { text: rechnung(M, { mal: !mal, p: s, q: t }), tipp: `Das ist ${pot(M, falsch)}. ${mal ? 'Hier hängen nur zwei Ketten zusammen.' : 'Hier sind es gleich grosse Päckchen.'}` },
    { text: `${pot(M, s)} + ${pot(M, z - s)}`, tipp: 'Hier steht ein + zwischen den Potenzen. Dann hängen die Ketten nicht zusammen.' },
    { text: `${z}${M}`, tipp: `Das ist eine Summe: ${z}-mal ${M} zusammengezählt.` },
  ])
  const aufgaben: PotenzAufgabe[] = [
    { art: 'felder', faecher: ['zusammen\u00adzählen', 'malnehmen'], karten: r.mischen(alle).map(karte), bild: titel(), text: 'Musst du die Hochzahlen zusammenzählen oder malnehmen? Zieh jede Karte in ihr Feld oder tippe Karte und Feld an.', tipp: '', hinweise: ['Wo siehst du eine Klammer?', 'Eine Klammer mit Hochzahl bedeutet gleiche Päckchen. Ohne Klammer hängen einfach zwei Ketten zusammen.'], danach: `${rechnung(L, vier[1])}: Hochzahlen zusammenzählen. ${rechnung(L, vier[0])}: Hochzahlen malnehmen.` },
    { art: 'tabelle', b: L, zeilen: reihen.map((x) => ({ rechnung: rechnung(L, x), kette: niveau === 'leicht' ? zeile(L, x) : '', e: wertVon(x), tipp: tipps(x) })), bild: titel(), text: 'Rechne jetzt aus: Welche Hochzahl hat jedes Ergebnis?', tipp: '', hinweise: ['Schau bei jeder Zeile zuerst, ob eine Klammer da ist.', 'Mit Klammer rechnest du die Hochzahlen mit ⋅, ohne Klammer mit +.'], danach: `Die Hochzahlen sind ${reihen.map(wertVon).join(', ').replace(/, (\d+)$/, ' und $1')}.` },
    { art: 'wahl', antworten, richtig: antworten.findIndex((x) => !x.tipp), bild: titel(pot(M, z)), geloest: titel(`${rechnung(M, { mal, p: s, q: t })} = ${pot(M, z)}`), text: `Welcher Term ist gleich viel wert wie ${pot(M, z)}?`, tipp: '', hinweise: ['Rechne bei jedem Term zuerst die Hochzahl vom Ergebnis aus.', 'Achte auf Klammern und auf das Zeichen zwischen den Potenzen.'], danach: `${rechnung(M, { mal, p: s, q: t })} = ${pot(M, z)}`, rede: `Jetzt steht das Ergebnis schon da: ${pot(M, z)}.` },
  ]
  if (niveau === 'schwer') {
    const [a, c, d] = r.wahl([[2, 3, 2], [3, 2, 3], [4, 2, 3], [1, 3, 3], [5, 2, 2], [2, 4, 2]]), T = `${pot(N, a)} ⋅ ${klammer(N, pack(c, d))}`
    aufgaben.push({ art: 'potenz', p: { k: 1, b: N, e: a + c * d }, teile: teile(a, c * d), bild: titel(T), geloest: titel(T, `${produkt(N, teile(a, c * d))} = ${pot(N, a + c * d)}`), text: `Schreibe ${T} als eine Potenz.`, tipp: '', hinweise: ['Löse zuerst die Klammer auf.', 'Danach hängen zwei Ketten zusammen.'], danach: `${T} = ${pot(N, a + c * d)}`, rede: 'Hier brauchst du beides nacheinander.' },
      satz(titel(rechnung(L, vier[1]), rechnung(L, vier[0])), 'Woran erkennst du, ob du die Hochzahlen zusammenzählst oder malnimmst? Erkläre es in einem Satz.', 'Steht eine Potenz in einer Klammer mit Hochzahl, sind es gleiche Päckchen und ich rechne ⋅, stehen zwei Potenzen mit ⋅ nebeneinander, zähle ich zusammen.', 'Diese zwei Terme sehen fast gleich aus.'))
  }
  return { rede: 'Manchmal zählst du die Hochzahlen zusammen, manchmal rechnest du sie mit\u00a0⋅. Schau genau hin.', bildText: 'Zwei Felder für die Karten', aufgaben, lob: 'Merke dir: Achte zuerst auf die Klammer.' }
}

/* ═══════ Station 3: Welche Hochzahl fehlt? ═══════ */
const stellen = (s: Stellen, mehr: Mehr = {}): PotenzAufgabe => ({
  art: 'stellen', stellen: s, bild: stellBild(s, 1), geloest: stellBild(s, s.richtig, true), text: s.form === 'aussen' ? `Wie viele Päckchen brauchst du für ${potText(stellWert(s, s.richtig))}? Stelle die Hochzahl ein.` : s.form === 'innen' ? `Wie viele ${s.b} liegen in jedem Päckchen? Stelle die Hochzahl ein.` : `Wie lang ist die zweite Kette? Stelle die Hochzahl ein.`, tipp: '',
  hinweise: s.form === 'aussen' ? [`Wie viele ${s.b} liegen in einem Päckchen?`, `Leg in Gedanken ein Päckchen nach dem anderen hin und zähle mit, bis es passt.`] : s.form === 'innen' ? ['Wie viele Päckchen sind es?', `Alle ${s.b} sind gleichmässig auf die Päckchen verteilt.`] : [`Wie viele ${s.b} hat die erste Kette schon?`, `Zähle weiter, bis die ganze Kette lang genug ist.`],
  danach: `${stellTerm(s, s.richtig)} = ${potText(stellWert(s, s.richtig))}`, ...mehr,
})
function fehlt(r: Zufall, niveau: Niveau): PotenzStation {
  const [L, M, N] = buchstaben(r), S = (form: StellForm, b: string, teil: KettenTeil, n: number, richtig: number, max: number, mitBild: boolean): Stellen => ({ form, b, teil, n, richtig, max, mitBild })
  let aufgaben: PotenzAufgabe[]
  if (niveau === 'leicht') {
    const [e, n] = r.wahl([[2, 3], [3, 2], [2, 2]]), [x, y] = r.wahl([[2, 3], [3, 2], [2, 2]].filter(([u, v]) => u !== e || v !== n)), p = r.wahl([1, 2, 3]), q = r.wahl(ohne([2, 3, 4], [p]).filter((v) => p + v <= 6))
    aufgaben = [stellen(S('aussen', L, { e }, 0, n, 4, true)), stellen(S('aussen', M, { e: x }, 0, y, 4, true)), stellen(S('kette', N, { e: p }, 0, q, 5, true), { rede: 'Hier ist keine Klammer. Zwei Ketten hängen zusammen.' })]
  } else if (niveau === 'mittel') {
    const [e, n] = r.wahl([[2, 3], [2, 4], [3, 3], [3, 2]]), [x, y] = r.wahl([[4, 3], [3, 4], [2, 6], [5, 2], [2, 5]]), [u, v] = r.wahl([[2, 4], [3, 3], [4, 3], [5, 2], [3, 4], [4, 2]]), p = r.wahl([2, 3, 4, 5]), q = r.wahl(ohne([3, 4, 5, 6, 7], [p]))
    aufgaben = [stellen(S('aussen', L, { e }, 0, n, 4, true)), stellen(S('innen', M, { e: 0 }, v, u, 9, false), { rede: 'Jetzt fehlt die Hochzahl in der Klammer.' }), stellen(S('kette', N, { e: p }, 0, q, 9, false), { rede: 'Hier ist keine Klammer. Zwei Ketten hängen zusammen.' }), stellen(S('aussen', L, { e: x }, 0, y, 9, false), { rede: 'Zum Schluss noch einmal mit Klammer.' })]
  } else {
    const [e, n] = r.wahl([[3, 5], [4, 4], [5, 3], [4, 5], [6, 3], [3, 6], [7, 2], [2, 8]]), [u, v] = r.wahl([[4, 3], [5, 3], [6, 2], [3, 5], [5, 4], [7, 2]]), [k, w, m] = r.wahl([[2, 2, 3], [3, 2, 2], [2, 3, 4], [3, 4, 3], [2, 4, 3], [5, 3, 2], [4, 2, 3], [2, 2, 5]]), gerade = r.wahl([2, 3, 4]), z = r.wahl([5, 7, 11])
    aufgaben = [stellen(S('aussen', L, { e }, 0, n, 9, false)), stellen(S('innen', M, { e: 0 }, v, u, 9, false), { rede: 'Jetzt fehlt die Hochzahl in der Klammer.' }), stellen(S('aussen', N, { k, e: w }, 0, m, Math.max(4, m + 1), false), { rede: 'Hier liegt in jedem Päckchen auch noch eine Zahl.' }),
      satz(titel(`(${pot(L, gerade)}) hoch ? = ${pot(L, z)}`), `Warum gibt es hier keine passende Hochzahl? Erkläre es in einem Satz.`, `In jedem Päckchen liegen ${gerade} ${L}, und mit ganzen Päckchen kommt man nie genau auf ${z}.`, 'Diese Aufgabe hat keine Lösung.')]
  }
  return { rede: 'Das Ergebnis steht schon da, aber eine Hochzahl fehlt.', bildText: 'Eine Rechnung, bei der eine Hochzahl fehlt', aufgaben, lob: 'Merke dir: Überlege zuerst, was in einem Päckchen liegt.' }
}

/* ═══════ Station 4: Viele Wege ═══════ */
function vieleWege(r: Zufall, niveau: Niveau): PotenzStation {
  const [M, N] = r.mischen(['x', 'n']), ziel = niveau === 'leicht' ? 6 : 12, Z = pot('a', ziel)
  const [e, n] = r.wahl([[[2, 2], [2, 3], [3, 2]], [[2, 2], [2, 3], [3, 2], [2, 4]], [[2, 3], [3, 2], [2, 4], [4, 2], [3, 3]]][VON[niveau]]), w = r.wahl(e * n > (niveau === 'leicht' ? 4 : 6) ? [2] : e * n > 4 ? [2, 3] : [2, 3, 4, 5]), p = pack(e, n), innen = w ** e, x = innen ** n
  const probe: PotenzAufgabe = { art: 'zahl', vor: 'Ergebnis: ', nach: '', bild: titel(klammer(M, p)), geloest: titel(`${klammer(M, p)} = ${pot(M, e * n)}`, `${pot(innen, n)} = ${x >= 1000 ? `${Math.floor(x / 1000)}'${String(x % 1000).padStart(3, '0')}` : x}`), text: `Setze ${M} = ${w} ein. Wie viel ist ${klammer(M, p)}?`, richtig: x, fallen: fallen(x, [[w ** (e + n), `Es sind ${n} gleiche Päckchen. Rechne zuerst aus, wie viel ein Päckchen wert ist.`], [innen * n, `Zwischen den Päckchen steht ⋅, nicht +.`], [innen, 'So viel ist ein einziges Päckchen wert.'], [w * e * n, 'Die Hochzahl sagt, wie oft die Zahl in der Kette steht.']]), tipp: 'Rechne zuerst aus, was in der Klammer steht.', hinweise: ['Schreibe für den Buchstaben die Zahl.', 'Rechne zuerst die Klammer aus, dann die Hochzahl danach.'], danach: `${pot(innen, n)} = ${x >= 1000 ? `${Math.floor(x / 1000)}'${String(x % 1000).padStart(3, '0')}` : x}`, rede: 'Mit einer Zahl rechnest du zuerst aus, was in der Klammer steht.' }
  const letzte = niveau === 'leicht' ? kurz(N, pack(...r.wahl<[number, number]>([[2, 2], [2, 3], [3, 2]])), { rede: `Rechne zum Schluss noch einmal mit ${N}.` })
    : niveau === 'mittel' ? kurz(N, pack(...r.wahl<[number, number]>([[3, 4], [5, 2], [4, 3], [2, 5], [6, 2], [3, 3]])), { rede: `Rechne zum Schluss noch einmal mit ${N}.` })
    : kurz(N, pack(...r.wahl<[number, number, number]>([[4, 3, 2], [3, 3, 3], [5, 2, 4], [3, 4, 2], [6, 2, 5], [4, 2, 6], [2, 3, 4]])), { rede: 'Zum Schluss steht in der Klammer auch noch eine Zahl.' })
  const aufgaben: PotenzAufgabe[] = [
    { art: 'wege', b: 'a', ziel, formen: niveau === 'leicht' ? [0, 1] : [0, 1, 2], bild: titel(Z), text: `Finde drei verschiedene Terme, die ${Z} ergeben. Mindestens einer hat eine Klammer.`, tipp: '', hinweise: [`Denk an ${ziel} Karten mit a. Wie kannst du sie verteilen?`, 'Für die Klammer müssen alle Päckchen gleich gross sein. Für die anderen Terme dürfen die Ketten verschieden lang sein.'], danach: `Alle drei Terme sind gleich viel wert wie ${Z}.` },
    probe, letzte,
  ]
  if (niveau === 'schwer') aufgaben.push(satz(titel(pot('a', 7)), `Warum findest du für ${pot('a', 7)} keinen Term mit einer Klammer und zwei Hochzahlen ab 2? Erkläre es in einem Satz.`, 'Die Päckchen müssen gleich gross sein, und 7 kann man nicht in gleich grosse Päckchen aufteilen.', `Für ${Z} gibt es viele Wege, für ${pot('a', 7)} nicht.`))
  return { rede: `Hier suchst du selbst Terme. Alle sollen gleich viel wert sein wie ${Z}.`, bildText: 'Drei Zeilen für eigene Terme', aufgaben, lob: 'Merke dir: Es gibt viele Wege zum gleichen Ergebnis.' }
}
export const STATIONEN_HOCH = [
  { id: 'pp1', titel: 'Päckchen packen', bau: packenStation },
  { id: 'pp2', titel: 'Zusammenzählen oder malnehmen?', bau: sortieren },
  { id: 'pp3', titel: 'Welche Hochzahl fehlt?', bau: fehlt },
  { id: 'pp4', titel: 'Viele Wege zu a¹²', leicht: 'Viele Wege zu a⁶', bau: vieleWege },
]

/* ═══════ Lernkontrolle ═══════ */
type Fehler = { antwort: string; text: string }
export function kontrolleHoch(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS3L1H|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L1H#${samen}`) + platz, [L, M] = [['n', 'a'], ['a', 'x'], ['x', 'n']][nr % 3]
  const nimm = <T>(l: T[]) => { const m = r.mischen(l); return m[nr % m.length] }
  const packTeil = (b: string, p: Pack): AufgabeTeil => {
    const w = packWert(b, p), richtig = potText(w), k = p.teil.k, l: Fehler[] = []
    const dazu = (x: Potenz) => { const antwort = potText(x); if (antwort !== richtig && !l.some((f) => f.antwort === antwort)) l.push({ antwort, text: hochTipp(antwort, b, p)!.text }) }
    dazu({ ...w, e: p.teil.e + p.n }); if (k) { dazu({ ...w, k: k * p.n }); dazu({ ...w, k }) }
    dazu({ ...w, e: p.teil.e }); if (!k) l.push({ antwort: `${w.e}${b}`, text: 'Zwischen den Buchstaben steht ⋅, nicht +.' })
    return { frage: `Schreibe ${k ? 'so kurz wie möglich' : 'als eine Potenz'}: ${klammer(b, p)}. ${HOCHZAHL_TIPPEN}`, art: 'term', etikett: k ? 'Term:' : 'Potenz:', richtig, fehler: l,
      hinweise: ['Was liegt in einem Päckchen? Wie viele Päckchen sind es?', k ? 'Rechne zuerst nur mit den Zahlen, dann mit den Buchstaben.' : `Zähle, wie oft ${b} in allen Päckchen zusammen steht.`, `In einem Päckchen steht ${b} ${p.teil.e}-mal.`] }
  }
  if (niveau === 'leicht') { const [x, y] = nimm([[[2, 3], [2, 2]], [[3, 2], [2, 2]], [[2, 2], [3, 2]], [[2, 2], [2, 3]], [[2, 3], [3, 2]], [[3, 2], [2, 3]]]); return [{ id: 'k5', station: 'pp1', lernziel: ZIEL_HOCH, titel: 'Potenz einer Potenz', teile: [packTeil(L, pack(x[0], x[1])), packTeil(M, pack(y[0], y[1]))] }] }
  const [e, n] = nimm([[3, 2], [2, 3], [4, 2], [2, 4], [5, 2], [3, 3], [4, 3], [3, 4]]), [k, i, m] = nimm([[2, 2, 3], [3, 2, 2], [2, 4, 2], [5, 3, 2], [4, 2, 2], [2, 3, 3], [3, 4, 2]]), [a, c, d] = nimm([[2, 3, 2], [3, 2, 2], [4, 2, 3], [4, 3, 2], [2, 2, 4], [3, 4, 2]])
  const luecken = (form: StellForm, b: string, t: number, q: number, x: number): AufgabeTeil => {
    const s: Stellen = { form, b, teil: { e: t }, n: q, richtig: x, max: 9, mitBild: false }, ziel = stellWert(s, x).e, andere = form === 'innen' ? q : t
    return { frage: `Welche Zahl steht für das Fragezeichen? ${luecke(s)}`, art: 'zahl', etikett: 'Hochzahl:', richtig: String(x), hinweise: [form === 'innen' ? 'Wie viele Päckchen sind es?' : `Wie viele ${b} liegen in einem Päckchen?`, form === 'innen' ? `Verteile alle ${b} gleichmässig auf die Päckchen.` : 'Leg in Gedanken ein Päckchen nach dem anderen hin.', form === 'innen' ? `Insgesamt steht ${b} ${ziel}-mal da.` : `Zwei Päckchen geben zusammen ${pot(b, 2 * t)}.`],
      fehler: ([[ziel - andere, 'Hier sind es gleich grosse Päckchen, nicht zwei Ketten nebeneinander.'], [ziel, `Das ist die Hochzahl vom Ergebnis. Gesucht ist eine andere.`], [ziel * andere, 'Das ist zu viel. Das Ergebnis steht schon da.']] as [number, string][]).filter(([y], j, l) => y !== x && l.findIndex(([z]) => z === y) === j).map(([y, text]) => ({ antwort: String(y), text })) }
  }
  const [f, g] = nimm([[2, 5], [3, 3], [4, 3], [5, 2], [3, 4], [2, 6], [6, 2], [4, 4]].filter(([x]) => niveau !== 'schwer' || x > 2)), [u, v] = nimm([[3, 5], [4, 3], [5, 3], [2, 4], [6, 2], [5, 4]])
  const beides: AufgabeTeil = { frage: `Schreibe als eine Potenz: ${pot(M, a)} ⋅ ${klammer(M, pack(c, d))}. ${HOCHZAHL_TIPPEN}`, art: 'term', etikett: 'Potenz:', richtig: pot(M, a + c * d), hinweise: ['Wo siehst du Päckchen, wo eine einzelne Kette?', 'Löse zuerst die Klammer auf. Danach hängen zwei Ketten zusammen.', `Beginne mit der Klammer: ${d} Päckchen mit je ${c} ${M}.`],
    fehler: ([[a + c + d, 'In der Klammer sind es gleich grosse Päckchen.'], [a * c * d, 'Die erste Kette steht vor den Päckchen. Sie kommt nur einmal dazu.'], [c * d, `Vergiss ${pot(M, a)} vor der Klammer nicht.`]] as [number, string][]).filter(([y], j, l) => y !== a + c * d && l.findIndex(([z]) => z === y) === j).map(([y, text]) => ({ antwort: pot(M, y), text })) }
  return [
    { id: 'k5', station: 'pp1', lernziel: ZIEL_HOCH, titel: 'Potenz einer Potenz', teile: [packTeil(L, pack(e, n)), ...(niveau === 'schwer' ? [packTeil(M, pack(i, m, k))] : [beides])] },
    { id: 'k6', station: 'pp3', lernziel: ZIEL_HOCH, titel: 'Welche Hochzahl fehlt?', teile: [luecken('aussen', M, f, 0, g), ...(niveau === 'schwer' ? [luecken('innen', L, 0, v, u), beides] : [luecken('innen', L, 0, v, u)])] },
  ]
}
