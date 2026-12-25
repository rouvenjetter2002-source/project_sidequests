/* 3. Sek, Lektion 1 «Potenzen in Termen», Schritt 4: Potenzen teilen (nur mittel und schwer).
   a⁵ : a² steht als Bruch da. Jedes a im Nenner nimmt ein a im Zähler weg. Alle Zahlen hängen vom Kind ab. */
import type { KontrollAufgabe } from './lernenL1'
import { fallen, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { hash, zufall } from './plaettchen'
import { HOCHZAHL_TIPPEN, lesePotenz, pot, potText, type KettenTeil, type Potenz, type PotenzAufgabe, type PotenzStation, type Rueckmeldung, type TitelBild } from './lernenSek3L1'
import { normiereTerm } from './termEingabe'
import type { AufgabeTeil } from './types'

export const ZIEL_TEILEN = 'tv-7-5-teilen'
export const merksatzTeilen = (b = 'a') => `Teilst du Potenzen mit demselben Buchstaben, ziehst du die Hochzahlen voneinander ab. Jedes ${b} im Nenner nimmt ein ${b} im Zähler weg.`

/* ---------- Bild ---------- */
/** Ein Bruch aus Karten. Zähler und Nenner beginnen am selben Rand: Was untereinander liegt, ist ein Paar */
export interface BruchBild {
  art: 'bruch'
  b: string
  z: KettenTeil
  n: KettenTeil
  /** So viele Paare sind schon weggenommen */
  weg?: number
  /** Einzeln weggenommene Karten (beim Ziehen) */
  wegZ?: number[]
  wegN?: number[]
  /** Dieses Paar leuchtet (1 = das erste) */
  hell?: number
  /** Hier stehen die Karten noch nicht, sondern ein «?» */
  ohne?: ('z' | 'n')[]
  titel?: string
  kurz?: string
}
export const bruch = (b: string, z: KettenTeil, n: KettenTeil, mehr: Partial<BruchBild> = {}): BruchBild => ({ art: 'bruch', b, z, n, ...mehr })

/* ---------- Rechnen ---------- */
/** Zähler durch Nenner */
export interface Teilung { z: KettenTeil; n: KettenTeil }
const T = (p: number, q: number, k = 1, l = 1): Teilung => ({ z: { k, e: p }, n: { k: l, e: q } })
export const teil = (b: string, t: KettenTeil) => (t.e === 0 ? String(t.k ?? 1) : potText({ k: t.k ?? 1, b, e: t.e }))
/** «a⁵ : a²» oder «12a⁵ : (3a²)» */
export const teilText = (b: string, t: Teilung) => `${teil(b, t.z)} : ${(t.n.k ?? 1) > 1 ? `(${teil(b, t.n)})` : teil(b, t.n)}`
export const teilWert = (t: Teilung): KettenTeil => ({ k: (t.z.k ?? 1) / (t.n.k ?? 1), e: t.z.e - t.n.e })
export const teilErgebnis = (b: string, t: Teilung) => teil(b, teilWert(t))
const gleichung = (b: string, t: Teilung) => `${teilText(b, t)} = ${teilErgebnis(b, t)}`

/** Rückmeldung zu den weggenommenen Karten. null: Es gibt kein Paar mehr */
export function kuerzTipp(z: number, n: number, b: string, t: Teilung): string | null {
  if (z !== n) return `Im Zähler hast du ${z} ${b} weggenommen, im Nenner ${n}. Es müssen immer gleich viele sein.`
  if (n < Math.min(t.z.e, t.n.e)) return `Im Zähler und im Nenner steht immer noch ein ${b}. Nimm auch diese Paare weg.`
  return null
}
/** Rückmeldung zu einem eingetippten Ergebnis von a⁵ : a². null: richtig */
export function teilTipp(eingabe: string, b: string, t: Teilung): Rueckmeldung | null {
  const roh = normiereTerm(eingabe), r = teilWert(t), k = r.k ?? 1, fremd = roh.match(/[a-z]/g)?.find((x) => x !== b), zahl = /^\d+$/.test(roh) ? Number(roh) : null
  if (fremd) return { text: `Der Buchstabe heisst hier ${b}, nicht ${fremd}.` }
  const e: Potenz | null = zahl !== null ? { k: zahl, b, e: 0 } : lesePotenz(eingabe)
  if (!e || e.b !== b) return { text: `Schreibe ${b} mit einer Hochzahl.`, kurz: true }
  if (e.k === k && e.e === r.e) return null
  if (r.e === 0) return { text: e.e === 0 && e.k === 0 ? `Es bleibt nicht 0 übrig. Wie viel ist ${b} : ${b}?` : `Alle ${b} verschwinden. Wie viel ist ${b} : ${b}?` }
  if (e.e === 0) return { text: `Im Zähler bleibt noch ein ${b} übrig. Schreibe es dazu.` }
  if (e.e === r.e) return { text: k === 1 ? `Die Hochzahl stimmt, aber vor dem ${b} steht keine Zahl.` : e.k === (t.z.k ?? 1) - (t.n.k ?? 1) ? 'Die Hochzahl stimmt. Die Zahlen davor teilst du, du ziehst sie nicht ab.' : `Die Hochzahl stimmt. Teile noch die Zahlen vor dem ${b}.` }
  if (e.e === 1 && e.k === r.e) return { text: `${e.k}${b} ist eine Summe. Hier bleibt eine Kette mit ⋅ übrig.` }
  if (e.e === t.z.e + t.n.e) return { text: 'Das sind mehr als vorher. Beim Teilen verschwinden Buchstaben.' }
  return { text: `Nimm Paare weg. Wie viele ${b} verschwinden im Zähler?` }
}

/* ---------- Rechenweg ---------- */
/** Ein Zwischenstand (Potenz) oder ein Schritt (⋅ oder : mit einer Potenz) */
export interface WegTeil { z?: '⋅' | ':'; e: number; offen: boolean }
/** «a²», «⋅ a⁵», «: a³» */
export const wegTeilText = (b: string, t: WegTeil) => `${t.z ? `${t.z} ` : ''}${pot(b, t.e)}`
export function wegTeilTipp(werte: string[], b: string, teile: WegTeil[]): string | null {
  const i = teile.findIndex((t, k) => t.offen && Number(werte[k]) !== t.e)
  if (i < 0) return null
  const t = teile[i], w = Number(werte[i])
  if (t.z) return `Vergleiche, was vor und nach dem Schritt mit ${t.z} steht. Wie viele ${b} ${t.z === ':' ? 'sind verschwunden' : 'sind dazugekommen'}?`
  /* Der Anfang ist gesucht: rückwärts denken */
  if (i === 0) return `Der Anfang stimmt noch nicht. Danach kommen ${teile[1].e} ${b} dazu.`
  const s = teile[i - 1]
  if (s.offen) return 'Dieser Zwischenstand stimmt noch nicht.'
  return s.z === ':' ? `Nach dem Schritt «${wegTeilText(b, s)}» sind es ${w > t.e ? 'weniger' : 'mehr'} ${b}. Beim Teilen verschwinden so viele, wie im Nenner stehen.` : `Nach dem Schritt «${wegTeilText(b, s)}» sind es ${w > t.e ? 'weniger' : 'mehr'} ${b}. Beim Rechnen mit ⋅ zählst du die Hochzahlen zusammen.`
}

/* ---------- Lücken ---------- */
/** Eine Rechnung mit einer Lücke. null: Hier fehlt die Karte */
export interface LueckenZeile { z: '⋅' | ':'; vorn: KettenTeil | null; hinten: KettenTeil | null; erg: KettenTeil; /** Nummer der richtigen Karte */ karte: number }
export function zeilenText(b: string, l: LueckenZeile, karte?: KettenTeil): string {
  const v = l.vorn ?? karte, h = l.hinten ?? karte
  return `${v ? teil(b, v) : '?'} ${l.z} ${h ? (l.z === ':' && (h.k ?? 1) > 1 ? `(${teil(b, h)})` : teil(b, h)) : '?'}`
}
/** Rückmeldung zu den gelegten Karten: lage[Karte] = Zeile. null: richtig */
export function lueckenTipp(lage: Record<number, number>, b: string, zeilen: LueckenZeile[], karten: KettenTeil[]): string | null {
  for (const [i, l] of zeilen.entries()) {
    const k = Number(Object.keys(lage).find((x) => lage[Number(x)] === i))
    if (k === l.karte) continue
    const v = l.vorn ?? karten[k], h = l.hinten ?? karten[k], text = zeilenText(b, l, karten[k])
    if (l.z === ':' && v.e < h.e) return `Bei ${text} stehen im Nenner mehr ${b} als im Zähler. So kann es nicht aufgehen.`
    if (l.z === ':' && (v.k ?? 1) % (h.k ?? 1) !== 0) return `Bei ${text} gehen die Zahlen nicht auf. Schau dir auch die Zahl vor dem ${b} an.`
    const w: KettenTeil = l.z === ':' ? teilWert({ z: v, n: h }) : { k: (v.k ?? 1) * (h.k ?? 1), e: v.e + h.e }
    return `${text} ist ${teil(b, w)}, nicht ${teil(b, l.erg)}.`
  }
  return null
}

/* ---------- Aufgaben ---------- */
const buchstaben = (r: Zufall) => r.mischen(['a', 'x', 'n'])
const titel = (...zeilen: string[]): TitelBild => ({ art: 'titel', zeilen })
type Mehr = { rede?: string; text?: string; hinweise?: string[] }
const hinweise = (b: string, t: Teilung) => [`Wie sieht die Rechnung als Bruch aus, wenn du alles ausschreibst?`, (t.z.k ?? 1) > 1 ? `Teile zuerst die Zahlen. Jedes ${b} im Nenner nimmt dann ein ${b} im Zähler weg.` : `Jedes ${b} im Nenner nimmt ein ${b} im Zähler weg.`]
const fertig = (b: string, t: Teilung) => bruch(b, t.z, t.n, { weg: Math.min(t.z.e, t.n.e), kurz: teilErgebnis(b, t) })
const kuerzen = (b: string, t: Teilung, mehr: Mehr = {}): PotenzAufgabe => ({ art: 'kuerzen', b, teilung: t, bild: bruch(b, t.z, t.n), geloest: fertig(b, t), text: `Zieh bei ${teilText(b, t)} immer ein ${b} aus dem Zähler und ein ${b} aus dem Nenner weg, bis es kein Paar mehr gibt. Schreibe dann, was bleibt.`, tipp: '', hinweise: [`Karten, die untereinander liegen, sind ein Paar.`, hinweise(b, t)[1]], danach: gleichung(b, t), ...mehr })
const kurz = (b: string, t: Teilung, mehr: Mehr & { term?: string; vorher?: string } = {}): PotenzAufgabe => {
  const { term = teilText(b, t), vorher, ...rest } = mehr, w = teilWert(t)
  return { art: 'potenz', p: { k: w.k ?? 1, b, e: w.e }, teilung: t, bild: titel(term), geloest: titel(term, ...(vorher ? [vorher] : []), teilErgebnis(b, t)), text: `Schreibe ${term} so kurz wie möglich.`, tipp: '', hinweise: hinweise(b, t), danach: `${term} = ${teilErgebnis(b, t)}`, ...rest }
}
const satz = (bild: PotenzAufgabe['bild'], text: string, muster: string, rede?: string): PotenzAufgabe => ({ art: 'satz', rede, bild, text, tipp: '', hinweise: [], danach: '', muster })
/** Zahl und Nenner vor den Buchstaben, die Teilung geht auf */
const ZAHLEN = [[12, 3], [12, 4], [10, 2], [10, 5], [15, 3], [15, 5], [8, 2], [8, 4], [20, 4], [20, 5], [18, 3], [18, 6], [14, 2], [21, 3], [24, 4]]
const paare = (von: number, bis: number, passt: (p: number, q: number) => boolean): [number, number][] => { const l: [number, number][] = []; for (let p = von; p <= bis; p++) for (let q = 2; q < p - 1; q++) if (passt(p, q)) l.push([p, q]); return l }
/** Rest, Nenner und p : q sind verschieden: Kein Fehler führt zufällig zum richtigen Ergebnis */
const klar = (p: number, q: number) => p - q !== q && p - q !== p / q

/* ═══════ Station 1: Paare wegnehmen (die erste Aufgabe kennt das Kind aus der Theorie) ═══════ */
function wegnehmen(r: Zufall, niveau: Niveau): PotenzStation {
  const [L, M, N] = buchstaben(r), [p, q] = r.wahl([[5, 2], [6, 2], [5, 3], [7, 3], [6, 4], [7, 4], [7, 2]]), [s, t] = r.wahl(paare(5, 7, klar).filter(([x, y]) => x !== p && x - y !== p - q)), [g, h] = r.wahl(paare(8, 12, klar)), [k, l] = r.wahl(ZAHLEN), [u, v] = r.wahl(paare(4, 6, klar)), [k2, l2] = r.wahl(ZAHLEN.filter(([x]) => x !== k)), name = r.wahl(NAMEN), [x, y] = r.wahl([[6, 2], [6, 3], [8, 2], [8, 4], [9, 3]])
  const erste = kuerzen(L, T(p, q)), gross = 'Diese Rechnung ist zu lang für Karten. Stell dir den Bruch vor.'
  const aufgaben: PotenzAufgabe[] = niveau !== 'schwer' ? [erste, kuerzen(M, T(s, t), { rede: `Jetzt steht ${M} auf den Karten.` }), kurz(N, T(g, h), { rede: gross })]
    : [erste, kuerzen(N, T(u, v, k, l), { rede: `Hier steht vor den Buchstaben noch eine Zahl. Teile die Zahlen, und nimm bei den ${N} Paare weg.` }), kurz(M, T(g, h, k2, l2), { rede: gross }),
      satz(titel(teilText(M, T(x, y))), `${name} meint: ${teilText(M, T(x, y))} ist ${pot(M, x / y)}. Warum stimmt das nicht? Erkläre es in einem Satz.`, `Jedes ${M} im Nenner nimmt ein ${M} im Zähler weg, darum rechnet man ${x} − ${y} und nicht ${x} : ${y}.`, 'Schau dir zuletzt noch diese Rechnung an.')]
  return { teilen: { b: L, p, q }, rede: `Den Bruch zu ${teilText(L, T(p, q))} kennst du aus der Theorie. Nimm die Paare jetzt selbst weg.`, bildText: 'Ein Bruch aus Karten', aufgaben, lob: 'Merke dir: Es verschwinden immer gleich viele aus dem Zähler und aus dem Nenner.' }
}

/* ═══════ Station 2: Mit Zahlen prüfen ═══════ */
function pruefen(r: Zufall, niveau: Niveau): PotenzStation {
  const [L, M, N] = buchstaben(r), [p, q] = r.wahl([[5, 2], [6, 2], [5, 3], [6, 4]]), [s, t] = r.wahl([[6, 2], [6, 3], [8, 2], [8, 4]].filter(([x]) => x !== p)), rest = r.wahl([2, 3]), n = r.wahl([4, 5, 6, 7, 8]), w = r.wahl(rest === 2 ? [5, 6, 7, 8, 9] : [3, 4, 5, 6]), name = r.wahl(NAMEN)
  const D = T(p, q), F = T(s, t)
  const tabelle = (b: string, d: Teilung, vermutung: number, spalten: number[]) => {
    const wert = (e: number) => spalten.map((x) => x ** e), hoch = (e: number) => spalten.map((x) => fallen(x ** e, [[x * e, `Schreibe ${pot(x, e)} zuerst als Kette.`]]))
    return [
      { text: pot(b, d.z.e), werte: wert(d.z.e), gegeben: spalten.map((x) => x ** d.z.e > 100), fallen: hoch(d.z.e) },
      { text: pot(b, d.n.e), werte: wert(d.n.e), gegeben: spalten.map(() => false), fallen: hoch(d.n.e) },
      { text: teilText(b, d), werte: wert(d.z.e - d.n.e), gegeben: spalten.map(() => false), fallen: spalten.map((x) => fallen(x ** (d.z.e - d.n.e), [[x ** d.z.e - x ** d.n.e, 'Hier teilst du, du ziehst nicht ab.']])), sonst: spalten.map((x) => `Teile die zwei Zahlen darüber: ${x ** d.z.e} : ${x ** d.n.e}.`) },
      { text: pot(b, vermutung), werte: wert(vermutung), gegeben: spalten.map(() => false), fallen: hoch(vermutung) },
    ]
  }
  const zahlen = (b: string, d: Teilung, x: number) => `${b} = ${x}: ${x ** d.z.e} : ${x ** d.n.e} = ${x ** (d.z.e - d.n.e)}`
  const eins = r.mischen([
    { text: `${teilText(L, D)} ist beide Male gleich viel wie ${pot(L, p - q)}.`, tipp: '' },
    { text: `${teilText(L, D)} ist immer gleich viel, egal welche Zahl man einsetzt.`, tipp: 'Vergleiche die Ergebnisse für 2 und für 3. Sind sie gleich?' },
    { text: `${pot(L, p - q)} ist grösser als ${teilText(L, D)}.`, tipp: 'Vergleiche die beiden letzten Zeilen der Tabelle noch einmal.' },
    { text: `${teilText(L, D)} ist gleich viel wie ${pot(L, q)}.`, tipp: `Vergleiche in der Tabelle die Zeile ${pot(L, q)} mit der Zeile darunter.` },
  ])
  const zwei = r.mischen([
    { text: pot(M, s - t), tipp: '' },
    { text: pot(M, s / t), tipp: `Diese Potenz hast du gerade geprüft: Sie ist ${2 ** (s / t)}.` },
    { text: pot(M, s + t), tipp: 'Das ist viel mehr als der Zähler allein. Beim Teilen wird es weniger.' },
    { text: `${s - t}${M}`, tipp: `Für ${M} = 2 ist ${s - t}${M} erst ${2 * (s - t)}. Das ist zu wenig.` },
  ])
  const richtig = (l: { tipp: string }[]) => l.findIndex((x) => !x.tipp), erg = w ** rest, G = T(n + rest, n)
  const aufgaben: PotenzAufgabe[] = [
    { art: 'probe', b: L, spalten: [2, 3], zeilen: tabelle(L, D, p - q, [2, 3]), bild: titel(), text: `Setze ${L} = 2 und ${L} = 3 ein und fülle die Tabelle aus.`, tipp: '', hinweise: ['Schreibe jede Potenz zuerst als Kette.', `Für ${teilText(L, D)} teilst du die erste Zahl durch die zweite.`], danach: `Für ${L} = 2 sind beide ${2 ** (p - q)}, für ${L} = 3 sind beide ${3 ** (p - q)}.` },
    { art: 'wahl', antworten: eins, richtig: richtig(eins), bild: titel(...[2, 3].map((x) => `${zahlen(L, D, x)}, ${pot(x, p - q)} = ${x ** (p - q)}`)), text: 'Was zeigen dir diese Zahlen?', tipp: '', hinweise: ['Vergleiche zuerst die Ergebnisse für 2, dann die Ergebnisse für 3.', `Schau, wie viel ${teilText(L, D)} ist und wie viel ${pot(L, p - q)} ist.`], danach: `${teilText(L, D)} = ${pot(L, p - q)}`, rede: 'Schau dir deine Ergebnisse noch einmal an.' },
    { art: 'probe', b: M, spalten: [2], zeilen: tabelle(M, F, s / t, [2]), bild: titel(), text: `${name} behauptet: ${teilText(M, F)} ist ${pot(M, s / t)}. Prüfe es mit ${M} = 2.`, tipp: '', hinweise: ['Schreibe jede Potenz zuerst als Kette.', `Rechne beide Seiten aus: ${teilText(M, F)} und ${pot(M, s / t)}.`], danach: `${teilText(M, F)} ist ${2 ** (s - t)}, aber ${pot(M, s / t)} ist ${2 ** (s / t)}.`, rede: 'Mit einer Zahl findest du auch Fehler.' },
    { art: 'wahl', antworten: zwei, richtig: richtig(zwei), bild: titel(zahlen(M, F, 2)), geloest: titel(gleichung(M, F), `${pot(2, s - t)} = ${2 ** (s - t)}`), text: `${name} hat sich geirrt. Welcher Term passt wirklich zu ${teilText(M, F)}?`, tipp: '', hinweise: [`Setze in jede Antwort ${M} = 2 ein.`, `Jedes ${M} im Nenner nimmt ein ${M} im Zähler weg.`], danach: gleichung(M, F) },
    { art: 'zahl', vor: 'Ergebnis: ', nach: '', bild: titel(teilText(N, G)), geloest: titel(gleichung(N, G), `${pot(w, rest)} = ${erg}`), text: `Setze ${N} = ${w} ein. Wie viel ist ${teilText(N, G)}? Kürze zuerst.`, richtig: erg, fallen: fallen(erg, [[w * rest, `Übrig bleibt eine Kette mit ⋅. Schreibe sie zuerst auf.`], [w ** (rest + 1), `Es bleibt ein ${N} weniger übrig.`], [w ** (rest - 1), `Es bleibt noch ein ${N} mehr übrig.`]]), tipp: `Nimm zuerst Paare weg. Wie viele ${N} bleiben?`, hinweise: [`Du musst nicht mit grossen Zahlen rechnen. Nimm zuerst Paare weg.`, `Setze die Zahl erst ein, wenn du nicht mehr kürzen kannst.`], danach: `${gleichung(N, G)}, und ${pot(w, rest)} = ${erg}.`, rede: 'Wer zuerst kürzt, hat weniger zu rechnen.' },
  ]
  if (niveau === 'schwer') aufgaben.push(satz(titel(`${M} = 1`, teilText(M, F)), `${name} prüft den Fehler mit ${M} = 1 und merkt nichts. Warum hilft die Zahl 1 hier nicht? Erkläre es in einem Satz.`, `Jede Potenz von 1 ist wieder 1, darum gibt mit ${M} = 1 auch ein falscher Term dasselbe Ergebnis.`, 'Nicht jede Zahl ist für eine Probe gleich gut.'))
  return { rede: 'Stimmt die Regel wirklich? Mit eingesetzten Zahlen kannst du sie prüfen.', bildText: 'Eine Tabelle für eingesetzte Zahlen', aufgaben, lob: 'Merke dir: Bist du unsicher, setze eine Zahl ein und rechne beide Seiten aus.' }
}

/* ═══════ Station 3: Rechenweg ═══════ */
/** Aus einem Anfang und den Schritten die ganze Reihe. offen: Diese Teile fehlen (0 = Anfang, 1 = erster Schritt …) */
export function wegTeile(anfang: number, schritte: ['⋅' | ':', number][], offen: number[]): WegTeil[] {
  const l: WegTeil[] = [{ e: anfang, offen: false }]
  let e = anfang
  for (const [z, x] of schritte) { e += z === '⋅' ? x : -x; l.push({ z, e: x, offen: false }, { e, offen: false }) }
  return l.map((t, i) => ({ ...t, offen: offen.includes(i) }))
}
const wegTerm = (b: string, l: WegTeil[]) => [l[0], ...l.filter((t) => t.z)].map((t) => wegTeilText(b, t)).join(' ')
function rechenweg(r: Zufall, niveau: Niveau): PotenzStation {
  const [L, M, N] = buchstaben(r)
  /** Anfang, ⋅ mal, : durch. Alle Zwischenstände sind mindestens hoch 2 und verschieden */
  const plan = (n: 2 | 3, bis: number): WegTeil[] => { for (;;) { const s = r.wahl([2, 3, 4, 5]), x = r.wahl([2, 3, 4, 5, 6]), y = r.wahl([2, 3, 4, 5, 6]), v = r.wahl([2, 3, 4, 5]), l = wegTeile(s, n === 2 ? [['⋅', x], [':', y]] : r.wahl([true, false]) ? [['⋅', x], [':', y], ['⋅', v]] : [['⋅', x], [':', y], [':', v]], []); const e = l.filter((t) => !t.z).map((t) => t.e); if (e.every((k) => k >= 2 && k <= bis) && new Set(e).size === e.length && x !== y) return l } }
  const weg = (b: string, l: WegTeil[], offen: 'stand' | 'schritt' | 'anfang', mehr: Mehr = {}): PotenzAufgabe => {
    const teile = l.map((t, i) => ({ ...t, offen: offen === 'schritt' ? !!t.z : offen === 'anfang' ? !t.z && i !== 2 : !t.z && i > 0 }))
    return { art: 'weg', b, teile, bild: titel(), text: offen === 'schritt' ? `Welche Hochzahlen fehlen bei den Schritten?` : offen === 'anfang' ? 'Womit hat der Weg begonnen, und wie geht er weiter? Schreibe die fehlenden Hochzahlen.' : 'Rechne Schritt für Schritt. Schreibe jede Hochzahl ins Feld.', tipp: '',
      hinweise: offen === 'schritt' ? [`Vergleiche immer die Potenz davor mit der Potenz danach.`, `Bei ⋅ kommen ${b} dazu, bei : verschwinden welche.`] : offen === 'anfang' ? [`Geh vom bekannten Zwischenstand aus rückwärts.`, `Vor dem Schritt mit ⋅ waren es weniger ${b}.`] : [`Bei welchem Zeichen werden es mehr ${b}, bei welchem weniger?`, 'Bei ⋅ zählst du die Hochzahlen zusammen, bei : ziehst du sie ab.'],
      danach: `${wegTerm(b, l)} = ${pot(b, l.at(-1)!.e)}`, ...mehr }
  }
  const [s, x, y] = r.wahl([[2, 5, 3], [3, 4, 2], [5, 4, 2], [2, 6, 3], [4, 5, 7], [6, 2, 5], [3, 5, 6], [4, 4, 3]]), [k, l, m] = r.wahl([[2, 6, 4], [3, 4, 2], [2, 9, 6], [4, 5, 10], [5, 4, 2], [6, 2, 3], [3, 8, 6], [2, 10, 5]])
  const vorher = (b: string, z: Teilung) => teilText(b, z), A = T(s + x, y), Z = T(s + x, y, k * l, m)
  const schluss = 'Zum Schluss steht alles in einer einzigen Rechnung.'
  const aufgaben: PotenzAufgabe[] = niveau !== 'schwer' ? [
    weg(L, plan(2, 9), 'stand'), weg(M, plan(3, 9), 'stand', { rede: 'Dieser Weg hat einen Schritt mehr.' }), weg(N, plan(2, 9), 'schritt', { rede: 'Jetzt kennst du die Zwischenstände, aber die Schritte fehlen.' }),
    kurz(L, A, { term: `${pot(L, s)} ⋅ ${pot(L, x)} : ${pot(L, y)}`, vorher: vorher(L, A), rede: schluss, hinweise: ['Rechne der Reihe nach, wie beim Rechenweg.', 'Zähle zuerst die ersten beiden Hochzahlen zusammen. Zieh dann die dritte ab.'] }),
  ] : [
    weg(L, plan(3, 12), 'stand'), weg(M, plan(3, 12), 'schritt', { rede: 'Jetzt kennst du die Zwischenstände, aber die Schritte fehlen.' }), weg(N, plan(2, 12), 'anfang', { rede: 'Hier fehlt sogar der Anfang.' }),
    kurz(L, Z, { term: `${k}${pot(L, s)} ⋅ ${l}${pot(L, x)} : (${m}${pot(L, y)})`, vorher: vorher(L, Z), rede: schluss, hinweise: ['Rechne zuerst mit den Zahlen vor den Buchstaben.', 'Zähle dann die ersten beiden Hochzahlen zusammen und zieh die dritte ab.'] }),
  ]
  return { rede: 'Hier rechnest du mehrere Schritte nacheinander. Nach jedem Schritt steht wieder eine Potenz.', bildText: 'Ein Rechenweg mit mehreren Schritten', aufgaben, lob: 'Merke dir: Bei ⋅ zählst du die Hochzahlen zusammen, bei : ziehst du sie ab.' }
}

/* ═══════ Station 4: Welche Karte fehlt? ═══════ */
function karteFehlt(r: Zufall, niveau: Niveau): PotenzStation {
  const [L, M, N] = buchstaben(r)
  /** Drei Rechnungen: a⁷ : __ = a³, __ : a² = a⁵, a³ ⋅ __ = a⁸. Dazu eine Karte, die übrig bleibt */
  const drei = (b: string, bis: number, mehr: Mehr = {}): PotenzAufgabe => {
    for (;;) {
      const [p, q] = r.wahl(paare(6, bis, klar)), [s, t] = r.wahl(paare(5, bis, klar)), x = r.wahl([2, 3, 4, 5]), y = r.wahl([2, 3, 4, 5, 6]), falsch = r.wahl([p - q + p, s - t, p - q, x + y].filter((e) => e >= 2 && e <= 12)), e = [q, s, y, falsch]
      if (new Set(e).size < 4 || new Set([p - q, t, x]).size < 3) continue
      const reihe = r.mischen(e), nr = (v: number) => reihe.indexOf(v)
      return luecken(b, r.mischen<LueckenZeile>([{ z: ':', vorn: { e: p }, hinten: null, erg: { e: p - q }, karte: nr(q) }, { z: ':', vorn: null, hinten: { e: t }, erg: { e: s - t }, karte: nr(s) }, { z: '⋅', vorn: { e: x }, hinten: null, erg: { e: x + y }, karte: nr(y) }]), reihe.map((v) => ({ e: v })), mehr)
    }
  }
  const mitZahl = (b: string, mehr: Mehr = {}): PotenzAufgabe => {
    for (;;) {
      const [[k, l], [m, n]] = r.mischen(ZAHLEN).slice(0, 2), [p, q] = r.wahl(paare(4, 9, klar)), [s, t] = r.wahl(paare(4, 9, klar)), h = r.wahl([2, 3, 4, 5]), x = r.wahl([2, 3, 4]), y = r.wahl([2, 3, 4, 5])
      /* Die übrige Karte hat eine richtige Hochzahl, aber die falsche Zahl */
      const karten: KettenTeil[] = [{ k: l, e: q }, { k: m, e: s }, { k: h, e: y }, { k: k / l, e: q }]
      if (new Set(karten.map((c) => teil(b, c))).size < 4 || k / l === l || h * 2 === m) continue
      const reihe = r.mischen(karten), nr = (c: KettenTeil) => reihe.indexOf(c)
      return luecken(b, r.mischen<LueckenZeile>([{ z: ':', vorn: { k, e: p }, hinten: null, erg: { k: k / l, e: p - q }, karte: nr(karten[0]) }, { z: ':', vorn: null, hinten: { k: n, e: t }, erg: { k: m / n, e: s - t }, karte: nr(karten[1]) }, { z: '⋅', vorn: { k: 2, e: x }, hinten: null, erg: { k: 2 * h, e: x + y }, karte: nr(karten[2]) }]), reihe, mehr)
    }
  }
  const [p, q] = r.wahl(paare(6, 12, (x, y) => klar(x, y) && y > 2 && x - y > 2)), R = p - q, f = r.wahl([3, 4, 5, 6, 7, 8]), B = niveau === 'schwer' ? N : M
  const antworten = r.mischen([
    { text: teilText(B, T(p, q)), tipp: '' },
    { text: teilText(B, T(R * 2, 2)), tipp: `Hier fallen nur 2 ${B} weg. Wie viele bleiben dann im Zähler?` },
    { text: `${pot(B, p)} − ${pot(B, q)}`, tipp: 'Hier steht − zwischen den Potenzen. Die Potenzen werden also nicht geteilt.' },
    { text: `${R}${B}`, tipp: `Das ist eine Summe: ${R}-mal ${B} zusammengezählt.` },
  ])
  const welcher: PotenzAufgabe = { art: 'wahl', antworten, richtig: antworten.findIndex((a) => !a.tipp), bild: titel(pot(B, R)), geloest: titel(gleichung(B, T(p, q))), text: `Welcher Term ist gleich viel wert wie ${pot(B, R)}?`, tipp: '', hinweise: ['Rechne bei jedem Term zuerst aus, welche Hochzahl herauskommt.', 'Achte auf das Zeichen zwischen den Potenzen.'], danach: gleichung(B, T(p, q)), rede: `Jetzt steht nur das Ergebnis da: ${pot(B, R)}.` }
  const eins = (b: string, rede: string) => kurz(b, T(f, f), { rede, hinweise: [`Wie viele Paare kannst du wegnehmen?`, `Denk daran, wie viel ${b} : ${b} ist.`] })
  const aufgaben: PotenzAufgabe[] = niveau !== 'schwer' ? [drei(L, 9), welcher, drei(N, 11, { rede: 'Hier sind es wieder Karten, diesmal mit grösseren Hochzahlen.' })]
    : [mitZahl(L), welcher, eins(M, 'Bei dieser Rechnung sind Zähler und Nenner genau gleich.'), satz(titel(teilText(M, T(f, f))), `Warum ist ${teilText(M, T(f, f))} immer gleich viel, egal welche Zahl ausser 0 man für ${M} einsetzt? Erkläre es in einem Satz.`, `Zähler und Nenner sind immer dieselbe Zahl, und eine Zahl geteilt durch sich selbst ist 1.`)]
  return { rede: 'In jeder Rechnung fehlt eine Karte. Eine Karte bleibt übrig.', bildText: 'Drei Rechnungen, in jeder fehlt eine Karte', aufgaben, lob: 'Merke dir: Überlege zuerst, wie viele Buchstaben verschwinden oder dazukommen.' }
}
const luecken = (b: string, zeilen: LueckenZeile[], karten: KettenTeil[], mehr: Mehr = {}): PotenzAufgabe => ({ art: 'luecken', b, zeilen, karten, bild: titel(), text: 'Lege in jede Lücke die Karte, die passt. Zieh sie hinein oder tippe Karte und Lücke an.', tipp: '', hinweise: [`Achte zuerst auf das Zeichen: Werden es mehr ${b} oder weniger?`, `Bei : verschwinden so viele ${b}, wie im Nenner stehen. Der Nenner steht nach dem Zeichen.`], danach: `${zeilen.map((l) => `${zeilenText(b, l, karten[l.karte])} = ${teil(b, l.erg)}`).join(', ')}`, ...mehr })

export const STATIONEN_TEILEN = [
  { id: 'pt1', titel: 'Paare wegnehmen', bau: wegnehmen },
  { id: 'pt2', titel: 'Mit Zahlen prüfen', bau: pruefen },
  { id: 'pt3', titel: 'Rechenweg', bau: rechenweg },
  { id: 'pt4', titel: 'Welche Karte fehlt?', bau: karteFehlt },
]

/* ═══════ Lernkontrolle (nur mittel und schwer) ═══════ */
type Fehler = { antwort: string; text: string }
export function kontrolleTeilen(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  if (niveau === 'leicht') return []
  const r = zufall(hash(`${wurzel}|mischenS3L1T|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L1T#${samen}`) + platz, [L, M] = [['x', 'a'], ['n', 'x'], ['a', 'n']][nr % 3]
  const nimm = <X>(l: X[]) => { const m = r.mischen(l); return m[nr % m.length] }
  const eindeutig = (l: (Fehler | null)[], richtig: string) => l.filter((x): x is Fehler => !!x && x.antwort !== richtig).filter((x, i, a) => a.findIndex((y) => y.antwort === x.antwort) === i)
  const alsPotenz = (b: string, t: Teilung, term = teilText(b, t)): AufgabeTeil => {
    const w = teilWert(t), k = w.k ?? 1, richtig = teil(b, w), zahl = k > 1, f = (kk: number, e: number): Fehler | null => (e < 1 || !Number.isInteger(e) || !Number.isInteger(kk) ? null : { antwort: teil(b, { k: kk, e }), text: teilTipp(teil(b, { k: kk, e }), b, t)?.text ?? '' })
    return { frage: `Schreibe ${zahl ? 'so kurz wie möglich' : 'als eine Potenz'}: ${term}. ${HOCHZAHL_TIPPEN}`, art: 'term', etikett: zahl ? 'Term:' : 'Potenz:', richtig, fehler: eindeutig([f(k, t.z.e / t.n.e), f(k, t.z.e + t.n.e), ...(zahl ? [f((t.z.k ?? 1) - (t.n.k ?? 1), w.e), f(1, w.e)] : [f(w.e, 1)]), f(k, w.e + 1)], richtig),
      hinweise: ['Wie sieht die Rechnung als Bruch aus, wenn du alles ausschreibst?', term.includes('⋅') ? 'Rechne zuerst, was mit ⋅ verbunden ist. Danach nimmst du Paare weg.' : zahl ? `Teile zuerst nur die Zahlen. Nimm dann bei den ${b} Paare weg.` : `Jedes ${b} im Nenner nimmt ein ${b} im Zähler weg.`, `Im Zähler steht ${b} ${t.z.e}-mal.`] }
  }
  const [p, q] = nimm(paare(6, 9, klar)), [s, x, y] = nimm([[2, 5, 3], [3, 4, 2], [4, 3, 2], [2, 6, 5], [5, 3, 2], [3, 5, 6], [6, 2, 3]]), [k, l] = nimm(ZAHLEN), [g, h] = nimm(paare(5, 8, klar)), [w, u, v] = nimm([[2, 6, 2], [2, 7, 3], [2, 7, 4], [3, 6, 4], [3, 5, 2], [5, 5, 3], [4, 6, 4], [2, 8, 3], [10, 7, 4]]), [c, d] = nimm(paare(6, 10, klar))
  const W = T(u, v), rest = u - v, erg = w ** rest
  const wert: AufgabeTeil = { frage: `Wie viel ist ${teilText(M, W)} für ${M} = ${w}?`, art: 'zahl', etikett: 'Ergebnis:', richtig: String(erg), hinweise: ['Du musst nicht mit grossen Zahlen rechnen. Was kannst du zuerst tun?', 'Kürze zuerst. Setze die Zahl erst am Schluss ein.', `Im Zähler steht ${M} ${u}-mal, im Nenner ${v}-mal.`],
    fehler: eindeutig([{ antwort: String(w * rest), text: 'Übrig bleibt eine Kette mit ⋅. Schreibe sie auf und rechne sie aus.' }, { antwort: String(w ** (rest + 1)), text: `Es bleibt ein ${M} weniger übrig.` }, { antwort: String(w ** (rest - 1)), text: `Es bleibt noch ein ${M} mehr übrig.` }], String(erg)) }
  const fehlt: AufgabeTeil = { frage: `Welche Zahl steht für das Fragezeichen? ${pot(L, c)} : ${L} hoch ? = ${pot(L, c - d)}`, art: 'zahl', etikett: 'Hochzahl:', richtig: String(d), hinweise: [`Wie viele ${L} stehen am Anfang, wie viele am Schluss?`, `Jedes ${L} im Nenner nimmt ein ${L} im Zähler weg.`, `Am Anfang steht ${L} ${c}-mal da.`],
    fehler: eindeutig([{ antwort: String(c - d), text: `So viele ${L} bleiben übrig. Gefragt ist, wie viele verschwinden.` }, { antwort: String(2 * c - d), text: 'Das ist zu viel. Beim Teilen verschwinden Buchstaben.' }], String(d)) }
  const reihe = alsPotenz(M, T(s + x, y), `${pot(M, s)} ⋅ ${pot(M, x)} : ${pot(M, y)}`)
  return [
    { id: 'k7', station: 'pt1', lernziel: ZIEL_TEILEN, titel: 'Potenzen teilen', teile: [alsPotenz(L, T(p, q)), ...(niveau === 'schwer' ? [alsPotenz(M, T(g, h, k, l))] : [reihe])] },
    { id: 'k8', station: 'pt3', lernziel: ZIEL_TEILEN, titel: 'Einsetzen und ergänzen', teile: [wert, fehlt, ...(niveau === 'schwer' ? [reihe] : [])] },
  ]
}
