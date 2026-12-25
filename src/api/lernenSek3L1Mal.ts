/* 3. Sek, Lektion 1 «Potenzen in Termen», Schritt 2: Potenzen malnehmen.
   Zwei Ketten hängen zusammen: a² ⋅ a³ ist eine Kette mit fünf a. Alle Zahlen hängen vom Kind ab. */
import type { KontrollAufgabe } from './lernenL1'
import { fallen, NAMEN, ohne, VON, type Niveau, type Zufall } from './lernenSek2Basis'
import { hash, zufall } from './plaettchen'
import { HOCHZAHL_TIPPEN, kette, lesePotenz, pot, potText, type KettenPaarBild, type KettenTeil, type PotenzAufgabe, type PotenzStation, type Rueckmeldung, type TitelBild } from './lernenSek3L1'
import { normiereTerm } from './termEingabe'
import type { AufgabeTeil } from './types'

export const ZIEL_MAL = 'tv-7-5-mal'
export const MERKSATZ_MAL = 'Steht zwischen Potenzen mit demselben Buchstaben ein ⋅, zählst du die Hochzahlen zusammen. Ein Buchstabe ohne Hochzahl zählt als einer.'

/* ---------- Rechnen ---------- */
const glied = (b: string, t: KettenTeil) => potText({ k: t.k ?? 1, b, e: t.e })
export const produkt = (b: string, teile: KettenTeil[]) => teile.map((t) => glied(b, t)).join(' ⋅ ')
export const ergebnis = (b: string, teile: KettenTeil[]) => ({ k: teile.reduce((s, t) => s * (t.k ?? 1), 1), b, e: teile.reduce((s, t) => s + t.e, 0) })
/** Die Karten einer Kette: 2a³ → 2, a, a, a */
export const kartenVon = (b: string, t: KettenTeil) => [...((t.k ?? 1) === 1 ? [] : [String(t.k)]), ...Array.from({ length: t.e }, () => b)]
export const ketten = (b: string, teile: KettenTeil[], mehr: Partial<KettenPaarBild> = {}): KettenPaarBild => ({ art: 'ketten', b, teile, zusammen: false, ...mehr })
const fertigeKette = (b: string, teile: KettenTeil[]) => ketten(b, teile, { zusammen: true, kurz: potText(ergebnis(b, teile)) })
/** «2 + 3 = 5» */
const summe = (teile: KettenTeil[]) => `${teile.map((t) => t.e).join(' + ')} = ${teile.reduce((s, t) => s + t.e, 0)}`

/** Rückmeldung zu einem eingetippten Ergebnis von a² ⋅ a³. null: richtig */
export function malTipp(eingabe: string, b: string, teile: KettenTeil[]): Rueckmeldung | null {
  const e = lesePotenz(eingabe), roh = normiereTerm(eingabe), r = ergebnis(b, teile), einzeln = teile.filter((t) => t.e === 1).length
  const fremd = roh.match(/[a-z]/g)?.find((x) => x !== b)
  if (fremd) return { text: `Der Buchstabe heisst hier ${b}, nicht ${fremd}.` }
  if (!e || e.b !== b) return { text: `Schreibe ${b} mit einer Hochzahl.`, kurz: true }
  if (e.k === r.k && e.e === r.e) return null
  if (e.e === 1) return { text: `${e.k === 1 ? 'Es fehlt noch die Hochzahl' : 'Zwischen den Buchstaben steht ⋅, nicht +'}. Wie oft steht ${b} in der ganzen Kette?` }
  if (e.e === r.e) return e.k === teile.reduce((s, t) => s + (t.k ?? 1), 0) && r.k > 1 ? { text: `Die Hochzahl stimmt. Schau die Zahlen vor dem ${b} noch einmal an: Welches Zeichen steht dazwischen?` } : { text: r.k === 1 ? `Die Hochzahl stimmt, aber vor dem ${b} steht keine Zahl.` : `Die Hochzahl stimmt. Schau die Zahlen vor dem ${b} noch einmal an.` }
  if (einzeln && e.e === r.e - einzeln) return { text: `Das einzelne ${b} gehört auch zur Kette. Zähle es mit.` }
  if (e.e === teile.reduce((s, t) => s * t.e, 1)) return { text: `Schreibe die Ketten aus. Wie oft steht ${b} in der ganzen Kette?` }
  return { text: `Zähle noch einmal, wie oft ${b} in der ganzen Kette steht.` }
}
export interface PaarKarte { text: string; e: number }
/** Rückmeldung zu den gebildeten Paaren. null: richtig */
export function paareTipp(paare: [number, number][], karten: PaarKarte[], b: string): string | null {
  const p = paare.find(([x, y]) => karten[x].e !== karten[y].e)
  return p ? `${karten[p[0]].text} und ${karten[p[1]].text} sind nicht gleich viel wert. Zähle bei beiden, wie oft ${b} dasteht.` : null
}
export function paareLoesung(karten: PaarKarte[]): [number, number][] {
  const l: [number, number][] = []
  karten.forEach((x, i) => { const j = karten.findIndex((y, k) => k > i && y.e === x.e); if (j > 0) l.push([i, j]) })
  return l
}

/* ---------- Aufgaben ---------- */
const buchstaben = (r: Zufall) => r.mischen(['a', 'x', 'n'])
const titel = (...zeilen: string[]): TitelBild => ({ art: 'titel', zeilen })
type Mehr = { rede?: string; text?: string; hinweise?: string[] }
const teile = (...e: number[]): KettenTeil[] => e.map((x) => ({ e: x }))
const HINWEIS_ZAHLEN = (b: string) => ['In der Kette darfst du die Reihenfolge ändern: zuerst die Zahlen, dann die Buchstaben.', `Rechne die Zahlen vor dem ${b} mit ⋅. Zähle dann die Hochzahlen zusammen.`]
const hinweise = (b: string, t: KettenTeil[]) => t.some((x) => (x.k ?? 1) > 1) ? HINWEIS_ZAHLEN(b) : t.some((x) => x.e === 1) ? [`Wie oft steht ${b} da, wenn keine Hochzahl dabei ist?`, 'Zähle die Buchstaben in allen Ketten zusammen.'] : [`Wie oft steht ${b} in jeder einzelnen Kette?`, 'Die Ketten hängen zusammen. Zähle alle Buchstaben.']
const danach = (b: string, t: KettenTeil[]) => `${produkt(b, t)} = ${potText(ergebnis(b, t))}`
const haengen = (b: string, t: KettenTeil[], mehr: Mehr = {}): PotenzAufgabe => ({ art: 'haengen', b, teile: t, bild: titel(produkt(b, t)), geloest: fertigeKette(b, t), text: `Hänge die Ketten für ${produkt(b, t)} aneinander. Schreibe dann das Ergebnis kurz.`, tipp: '', hinweise: hinweise(b, t), danach: danach(b, t), ...mehr })
const kurz = (b: string, t: KettenTeil[], mehr: Mehr = {}, geloest?: PotenzAufgabe['geloest']): PotenzAufgabe => ({ art: 'potenz', p: ergebnis(b, t), teile: t, bild: titel(produkt(b, t)), geloest: geloest ?? titel(produkt(b, t), potText(ergebnis(b, t))), text: `Schreibe ${produkt(b, t)} so kurz wie möglich.`, tipp: '', hinweise: hinweise(b, t), danach: danach(b, t), ...mehr })
const satz = (bild: TitelBild, text: string, muster: string, rede?: string): PotenzAufgabe => ({ art: 'satz', rede, bild, text, tipp: '', hinweise: [], danach: '', muster })

/** Zwei Hochzahlen, deren Summe und Produkt verschieden sind */
const PAARE = [[2, 3], [3, 2], [2, 4], [4, 2], [3, 4], [4, 3], [2, 5], [5, 2]]
const paarOhne = (r: Zufall, bis: number, weg: number[][]) => r.wahl(PAARE.filter(([p, q]) => p + q <= bis && !weg.some(([x, y]) => (x === p && y === q) || (x === q && y === p))))

/* ═══════ Station 1: Ketten zusammenhängen (die erste Kette kennt das Kind aus der Theorie) ═══════ */
function kettenZusammen(r: Zufall, niveau: Niveau): PotenzStation {
  const [L, M, N] = buchstaben(r), [p, q] = r.wahl([[2, 3], [3, 2], [2, 4], [4, 2], [3, 4], [4, 3]]), einzel = r.wahl(ohne([3, 4, 5, 6], [p + q - 1])), q2 = r.wahl(ohne([2, 3, 4, 5], [q, p]).filter((x) => p + x <= 7)), [s, t] = paarOhne(r, 7, [[p, q2]]), [k, k2] = r.mischen([2, 3, 4, 5])
  const drei = r.wahl([[2, 1, 3], [3, 1, 2], [2, 3, 1], [1, 2, 4], [2, 2, 3], [3, 2, 2], [1, 3, 3]]), lang = r.mischen([5, 6, 7, 8, 9]).slice(0, 2)
  const mitZahl = [{ k, e: 2 }, { k: k2, e: r.wahl([3, 4]) }], zahlRede = `Jetzt steht vor jeder Kette noch eine Zahl: ${produkt(N, mitZahl)}.`
  const erste = haengen(L, teile(p, q2)), allein = haengen(M, teile(einzel, 1), { rede: `Hier hat ein ${M} keine Hochzahl. Es ist trotzdem eine Kette, nur eine ganz kurze.` })
  const aufgaben: PotenzAufgabe[] = niveau === 'leicht' ? [erste, allein, haengen(N, teile(s, t), { rede: `Jetzt kommen zwei Ketten mit ${N}.` })]
    : niveau === 'mittel' ? [erste, allein, haengen(N, mitZahl, { rede: zahlRede })]
    : [haengen(L, teile(...drei), { rede: 'Es dürfen auch drei Ketten sein.' }), haengen(N, mitZahl, { rede: zahlRede }), kurz(M, teile(...lang), { rede: 'Diese Ketten sind zu lang zum Legen.' }),
      satz(titel(produkt(M, teile(einzel, 1))), `${r.wahl(NAMEN)} meint: Das ${M} ohne Hochzahl zählt nicht, das Ergebnis ist ${pot(M, einzel)}. Warum stimmt das nicht? Erkläre es in einem Satz.`, `Das ${M} ohne Hochzahl steht einmal in der Kette, darum ist die ganze Kette um ein ${M} länger.`, 'Schau dir zuletzt noch diese Rechnung an.')]
  return { ketten: { b: L, p, q, einzel }, rede: `Die Kette ${pot(L, p)} kennst du aus der Theorie. Hier hängst du sie mit anderen Ketten zusammen.`, bildText: 'Ein Feld, in dem Ketten zusammenhängen', aufgaben, lob: 'Merke dir: Hängen die Ketten zusammen, zählst du alle Buchstaben.' }
}

/* ═══════ Station 2: Die Regel finden ═══════ */
function regelFinden(r: Zufall, niveau: Niveau): PotenzStation {
  const [L, M, N] = buchstaben(r), zwei = [2, 2], a = paarOhne(r, 7, []), b = paarOhne(r, niveau === 'leicht' ? 7 : 8, [a]), e = r.wahl([3, 4, 5]), drei = r.wahl([[2, 3, 2], [3, 2, 4], [2, 4, 3], [4, 1, 3]])
  const reihen = [a, ...(niveau === 'leicht' ? [] : [zwei]), b, ...(niveau === 'schwer' ? [drei] : [[e, 1]])], T = reihen.map((x) => teile(...x))
  const gross = r.mischen([5, 6, 7, 8, 9, 10]), [k, k2] = r.mischen([2, 3, 4, 5]), [B1, B2] = r.mischen(['a', 'x', 'n'])
  const antworten = r.mischen([
    { text: 'Du zählst die Hochzahlen zusammen.', tipp: '' },
    { text: 'Du rechnest die Hochzahlen mit ⋅.', tipp: `Prüfe es bei ${produkt(L, teile(...a))}: ${a[0]} ⋅ ${a[1]} ist nicht die Hochzahl vom Ergebnis.${niveau === 'leicht' ? '' : ` Nur bei ${produkt(L, teile(...zwei))} geht es zufällig auf.`}` },
    { text: 'Du nimmst die grössere Hochzahl.', tipp: `Prüfe es bei ${produkt(L, teile(...a))}. Die ganze Kette ist länger als jede einzelne.` },
    { text: 'Du zählst die Hochzahlen zusammen und dann noch 1 dazu.', tipp: `Prüfe es bei ${produkt(L, teile(...a))}. Das gibt eins zu viel.` },
  ])
  const richtig = antworten.findIndex((x) => !x.tipp)
  const aufgaben: PotenzAufgabe[] = [
    { art: 'tabelle', b: L, zeilen: T.map((t) => ({ rechnung: produkt(L, t), kette: niveau === 'schwer' ? '' : t.map((x) => kette(L, x.e)).join(' ⋅ '), e: ergebnis(L, t).e, tipp: malTippZeile(L, t) })), bild: titel(), text: 'Welche Hochzahl hat jedes Ergebnis? Fülle die Tabelle aus.', tipp: '', hinweise: [`Wie oft steht ${L} in der ganzen Kette?`, niveau === 'schwer' ? 'Stell dir die Ketten hintereinander vor. Zähle alle Buchstaben.' : 'Zähle in jeder Zeile die Buchstaben der ganzen Kette.'], danach: `Die Hochzahlen sind ${T.map((t) => ergebnis(L, t).e).join(', ').replace(/, (\d+)$/, ' und $1')}.` },
    { art: 'wahl', antworten, richtig, bild: titel(...T.slice(0, 4).map((t) => danach(L, t))), text: 'Vergleiche in jeder Rechnung die Hochzahlen. Welcher Satz stimmt immer?', tipp: '', hinweise: ['Prüfe jeden Satz mit jeder Zeile.', 'Ein Satz stimmt nur, wenn er in keiner Zeile falsch ist.'], danach: antworten[richtig].text },
    kurz(M, teile(gross[0], gross[1]), { rede: 'Jetzt brauchst du die Regel. Diese Ketten sind zu lang zum Aufschreiben.', hinweise: ['Welcher Satz hat immer gestimmt?', 'Du brauchst nur die beiden Hochzahlen.'] }),
  ]
  if (niveau !== 'leicht') aufgaben.push(kurz(N, [{ k, e: gross[2] }, { k: k2, e: gross[3] }], { rede: 'Zum Schluss steht vor jeder Potenz noch eine Zahl.' }))
  if (niveau === 'schwer') aufgaben.push(satz(titel(`${pot(B1, 2)} ⋅ ${pot(B2, 3)}`), `Warum kann man ${pot(B1, 2)} ⋅ ${pot(B2, 3)} nicht als eine einzige Potenz schreiben? Erkläre es in einem Satz.`, `In der Kette stehen verschiedene Buchstaben, und eine Hochzahl zählt immer nur gleiche Buchstaben.`, 'Hier hilft die Regel nicht.'))
  return { rede: 'In jeder Zeile hängen Ketten zusammen. Achte auf die Hochzahlen, dann findest du eine Regel.', bildText: 'Eine Tabelle mit Rechnungen und Hochzahlen', aufgaben, lob: 'Merke dir: Bei demselben Buchstaben zählst du die Hochzahlen zusammen.' }
}
/** Tipps zu falschen Hochzahlen in der Tabelle */
function malTippZeile(b: string, t: KettenTeil[]): Record<number, string> {
  const s = ergebnis(b, t).e, p = t.reduce((x, y) => x * y.e, 1)
  return fallen(s, [...(t.some((x) => x.e === 1) ? [[s - 1, `Das einzelne ${b} gehört auch zur Kette. Zähle es mit.`] as [number, string]] : []), [p, `Rechne die Hochzahlen nicht mit ⋅. Zähle, wie oft ${b} dasteht.`]])
}

/* ═══════ Station 3: Gleich viel wert ═══════ */
/** Alle Arten, e auf zwei Ketten zu verteilen: 5 = 1 + 4 = 2 + 3 */
const zerlegungen = (e: number) => Array.from({ length: Math.floor(e / 2) }, (_, i) => [i + 1, e - i - 1])
function gleichViel(r: Zufall, niveau: Niveau): PotenzStation {
  const [L, M] = buchstaben(r)
  const spiel = (b: string, anzahl: number, drei: boolean): { karten: PaarKarte[]; rest: KettenTeil[] } => {
    const alle = r.mischen([4, 5, 6, 7, 8]).slice(0, anzahl + 1), karten: PaarKarte[] = [], dreh = (l: number[]) => (r.wahl([true, false]) ? l : [...l].reverse())
    alle.slice(0, anzahl).forEach((e, i) => {
      const [x, y] = r.mischen(zerlegungen(e)), zweite = drei && i === 0 ? r.mischen([1, 2, e - 3].map((z, j, l) => (j === 2 ? e - l[0] - l[1] : z))) : dreh(y)
      karten.push({ text: produkt(b, teile(...dreh(x))), e }, { text: produkt(b, teile(...zweite)), e })
    })
    const rest = teile(...dreh(r.wahl(zerlegungen(alle[anzahl]))))
    return { karten: r.mischen([...karten, { text: produkt(b, rest), e: alle[anzahl] }]), rest }
  }
  const aufgabe = (b: string, s: { karten: PaarKarte[]; rest: KettenTeil[] }, mehr: Mehr = {}): PotenzAufgabe[] => [
    { art: 'paare', b, karten: s.karten, bild: titel(), text: 'Bilde Paare, die gleich viel wert sind. Tippe dazu zwei Karten an. Eine Karte bleibt übrig.', tipp: '', hinweise: [`Wie oft steht ${b} auf jeder Karte, wenn du sie ausschreibst?`, 'Rechne jede Karte zuerst zu einer einzigen Potenz.'], danach: `Übrig bleibt ${produkt(b, s.rest)}.`, ...mehr },
    kurz(b, s.rest, { text: `Schreibe auch die übrige Karte als eine Potenz.` }),
  ]
  const eins = spiel(L, niveau === 'leicht' ? 2 : 3, niveau === 'schwer'), zwei = spiel(M, 2, niveau === 'schwer')
  const w = 2, probe = r.wahl([[2, 3], [3, 2], [1, 4], [2, 4], [1, 3]]), t = teile(...probe), s = probe[0] + probe[1], [x, y] = probe.map((e) => w ** e)
  const aufgaben: PotenzAufgabe[] = [...aufgabe(L, eins),
    ...(niveau === 'leicht' ? [] : aufgabe(M, zwei, { rede: `Das Gleiche noch einmal mit ${M}.` })),
    { art: 'zahl', vor: 'Ergebnis: ', nach: '', bild: titel(danach(M, t)), geloest: titel(`${x} ⋅ ${y} = ${x * y}`, `${pot(2, s)} = ${x * y}`), text: `Setze ${M} = 2 ein und rechne ${produkt(M, t)} aus.`, richtig: x * y, fallen: fallen(x * y, [[x + y, 'Zwischen den Potenzen steht ⋅, nicht +.'], [2 * s, `Die Hochzahl sagt, wie oft die 2 in der Kette steht.`], [2 ** (probe[0] * probe[1]), 'Rechne zuerst jede Potenz einzeln aus.']]), tipp: 'Rechne zuerst jede Potenz einzeln aus.', hinweise: ['Schreibe für jeden Buchstaben die 2.', 'Rechne zuerst jede Potenz einzeln aus. Dann kommt das ⋅ dazwischen.'], danach: `${x} ⋅ ${y} = ${x * y}, und ${pot(2, s)} ist auch ${x * y}.`, rede: 'Mit einer Zahl kannst du prüfen, ob die Regel stimmt.' },
  ]
  if (niveau === 'schwer') aufgaben.push(satz(titel(`${pot(L, 2)} ⋅ ${pot(L, 3)}`, `${pot(L, 3)} ⋅ ${pot(L, 2)}`), 'Warum darfst du die Reihenfolge der zwei Potenzen vertauschen? Erkläre es in einem Satz.', `In der ganzen Kette stehen gleich viele ${L}, egal welche Kette zuerst kommt.`, 'Diese zwei Rechnungen sind gleich viel wert.'))
  return { rede: 'Verschiedene Rechnungen können gleich viel wert sein. Du erkennst es an der ganzen Kette.', bildText: 'Karten mit Rechnungen', aufgaben, lob: 'Merke dir: Gleich viele Buchstaben in der Kette bedeuten gleich viel wert.' }
}

/* ═══════ Station 4: Wo steckt der Fehler? ═══════ */
interface Heft { name: string; b: string; t: KettenTeil[]; zeilen: string[]; falsch: number; warum: string }
function wasIstFalsch(r: Zufall, niveau: Niveau): PotenzStation {
  const [L, M] = buchstaben(r), [n1, n2] = r.mischen(NAMEN)
  /** Die Hochzahlen mit ⋅ statt + gerechnet: Die letzte Zeile ist falsch */
  const malStattPlus = (name: string, b: string): Heft => { const [p, q] = paarOhne(r, 7, []); return { name, b, t: teile(p, q), zeilen: [`${pot(b, p)} = ${kette(b, p)}`, `${pot(b, q)} = ${kette(b, q)}`, `${produkt(b, teile(p, q))} = ${pot(b, p * q)}`], falsch: 2, warum: `Zähle zusammen: ${summe(teile(p, q))}` } }
  /** Eine Kette falsch ausgeschrieben */
  const verzaehlt = (name: string, b: string): Heft => { const [p, q] = r.wahl([[3, 2], [4, 2], [4, 3], [3, 4], [2, 4], [2, 3]]), i = r.wahl([0, 1]), e = [p, q], f = [p, q]; f[i] += p + q > 6 ? -1 : 1; return { name, b, t: teile(p, q), zeilen: [`${pot(b, e[0])} = ${kette(b, f[0])}`, `${pot(b, e[1])} = ${kette(b, f[1])}`, `${produkt(b, teile(p, q))} = ${pot(b, f[0] + f[1])}`], falsch: i, warum: `${pot(b, e[i])} ist ${kette(b, e[i])}` } }
  /** Zahlen davor zusammengezählt */
  const zahlen = (name: string, b: string): Heft => { const [k, k2] = r.mischen([2, 3, 4, 5]), [p, q] = paarOhne(r, 7, []), t = [{ k, e: p }, { k: k2, e: q }]; return { name, b, t, zeilen: [`${k} ⋅ ${k2} = ${k + k2}`, `${pot(b, p)} ⋅ ${pot(b, q)} = ${pot(b, p + q)}`, `${produkt(b, t)} = ${k + k2}${pot(b, p + q)}`], falsch: 0, warum: `Zwischen den Zahlen steht ein ⋅, also ${k} ⋅ ${k2} = ${k * k2}` } }
  /** Das einzelne a vergessen */
  const vergessen = (name: string, b: string): Heft => { const p = r.wahl([3, 4, 5]), t = teile(p, 1); return { name, b, t, zeilen: [`${pot(b, p)} = ${kette(b, p)}`, `${b} ohne Hochzahl zählt nicht`, `${produkt(b, t)} = ${pot(b, p)}`], falsch: 1, warum: `Ein ${b} ohne Hochzahl steht einmal in der Kette` } }
  const seite = (h: Heft, mehr: Mehr = {}): PotenzAufgabe[] => {
    const bild = titel(`${h.name} rechnet:`, produkt(h.b, h.t))
    return [
      { art: 'wahl', nummern: true, antworten: h.zeilen.map((text, i) => ({ text, tipp: i > h.falsch ? 'Diese Zeile ist nur falsch, weil vorher schon etwas nicht stimmt.' : 'Diese Zeile stimmt. Prüfe die anderen.' })), richtig: h.falsch, bild, text: `In welcher Zeile macht ${h.name} den Fehler? Tippe sie an.`, tipp: '', hinweise: ['Prüfe Zeile für Zeile und beginne mit der ersten.', h.t.some((x) => x.k) ? 'Schau immer, welches Zeichen in der Aufgabe steht.' : 'Zähle die Buchstaben in jeder Kette.'], danach: `Zeile ${h.falsch + 1} ist falsch. ${h.warum}.`, ...mehr },
      kurz(h.b, h.t, { text: `Verbessere: Wie heisst das richtige Ergebnis von ${produkt(h.b, h.t)}?` }, titel(produkt(h.b, h.t), potText(ergebnis(h.b, h.t)))),
    ]
  }
  const von = (name: string) => ({ rede: `Jetzt kommt die Rechnung von ${name}.` })
  const hefte = [[malStattPlus(n1, L), vergessen(n2, M)], [zahlen(n1, L), r.wahl([malStattPlus, verzaehlt])(n2, M)], [r.wahl([malStattPlus, verzaehlt])(n1, L), zahlen(n2, M)]][VON[niveau]]
  const aufgaben = hefte.flatMap((h, i) => seite(h, i ? von(h.name) : {}))
  if (niveau === 'schwer') { const h = hefte[1]; aufgaben.push(satz(titel(`${produkt(h.b, h.t)} = ${potText(ergebnis(h.b, h.t))}`), 'Warum rechnest du die Zahlen mit ⋅, zählst die Hochzahlen aber zusammen? Erkläre es in einem Satz.', 'In der Kette steht überall ⋅, darum rechnet man die Zahlen mit ⋅, und die Hochzahl zählt nur, wie viele Buchstaben es sind.', `Das ist das richtige Ergebnis zur Rechnung von ${h.name}.`)) }
  return { rede: `${n1} hat eine Rechnung gelöst und dabei einen Fehler gemacht. Findest du ihn?`, bildText: 'Eine Rechnung mit einem Fehler', aufgaben, lob: 'Merke dir: Schreibe im Zweifel die Ketten auf und zähle nach.' }
}
export const STATIONEN_MAL = [
  { id: 'pm1', titel: 'Ketten zusammenhängen', bau: kettenZusammen },
  { id: 'pm2', titel: 'Die Regel finden', bau: regelFinden },
  { id: 'pm3', titel: 'Gleich viel wert', bau: gleichViel },
  { id: 'pm4', titel: 'Wo steckt der Fehler?', bau: wasIstFalsch },
]

/* ═══════ Lernkontrolle ═══════ */
type Fehler = { antwort: string; text: string }
export function kontrolleMal(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS3L1M|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L1M#${samen}`) + platz, [L, M] = [['a', 'x'], ['x', 'n'], ['n', 'a']][nr % 3]
  const nimm = <T>(l: T[]) => { const m = r.mischen(l); return m[nr % m.length] }
  const produktTeil = (b: string, t: KettenTeil[]): AufgabeTeil => {
    const p = ergebnis(b, t), richtig = potText(p), zahlen = t.some((x) => x.k), mal = t.reduce((s, x) => s * x.e, 1), l: Fehler[] = []
    const dazu = (x: string, text: string) => { if (x !== richtig && !l.some((f) => f.antwort === x)) l.push({ antwort: x, text }) }
    if (t.some((x) => x.e === 1)) dazu(potText({ ...p, e: p.e - 1 }), `Das einzelne ${b} gehört auch zur Kette. Zähle es mit.`)
    dazu(potText({ ...p, e: mal }), `Schreibe die Ketten aus. Wie oft steht ${b} in der ganzen Kette?`)
    if (zahlen) dazu(potText({ ...p, k: t.reduce((s, x) => s + (x.k ?? 1), 0) }), `Schau die Zahlen vor dem ${b} noch einmal an: Welches Zeichen steht dazwischen?`)
    dazu(`${zahlen ? p.k * p.e : p.e}${b}`, 'Zwischen den Buchstaben steht ⋅, nicht +.')
    return { frage: `Schreibe ${zahlen ? 'so kurz wie möglich' : 'als eine Potenz'}: ${produkt(b, t)}. ${HOCHZAHL_TIPPEN}`, art: 'term', etikett: zahlen ? 'Term:' : 'Potenz:', richtig, fehler: l,
      hinweise: [`Wie sieht die ganze Kette aus?`, zahlen ? 'Rechne zuerst nur mit den Zahlen, dann mit den Buchstaben.' : `Zähle, wie oft ${b} in der ganzen Kette steht.`, zahlen ? `Beginne mit ${t[0].k} ⋅ ${t[1].k}.` : `In der ersten Kette steht ${b} ${t[0].e}-mal.`] }
  }
  const zwei = () => teile(...nimm(PAARE)), einzel = teile(...nimm([[3, 1], [1, 4], [4, 1], [1, 5], [5, 1], [1, 3], [6, 1]]))
  if (niveau === 'leicht') return [{ id: 'k3', station: 'pm1', lernziel: ZIEL_MAL, titel: 'Potenzen malnehmen', teile: [produktTeil(L, zwei()), produktTeil(M, einzel)] }]
  const [k, k2] = nimm([[2, 3], [2, 5], [3, 4], [4, 5], [3, 5], [4, 2], [5, 3], [6, 2]]), [p, q] = nimm(PAARE), [u, v] = nimm([[1, 3], [2, 3], [3, 2], [4, 1], [2, 4], [1, 5]]), W = 2 ** (u + v)
  const wert: AufgabeTeil = { frage: `Wie viel ist ${produkt(L, teile(u, v))} für ${L} = 2?`, art: 'zahl', etikett: 'Ergebnis:', richtig: String(W), hinweise: ['Schreibe für jeden Buchstaben die 2.', 'Rechne jede Potenz einzeln aus, oder fasse sie zuerst zusammen.', 'Beginne mit 2 ⋅ 2.'],
    fehler: ([[2 ** u + 2 ** v, 'Zwischen den Potenzen steht ⋅, nicht +.'], [2 * (u + v), 'Die Hochzahl sagt, wie oft die 2 in der Kette steht.'], [2 ** (u * v), 'Schreibe die ganze Kette auf und zähle nach.']] as [number, string][]).filter(([x], i, a) => x !== W && a.findIndex(([y]) => y === x) === i).map(([x, text]) => ({ antwort: String(x), text })) }
  const drei = teile(...nimm([[2, 1, 3], [3, 2, 1], [1, 4, 2], [2, 3, 2], [3, 1, 4], [2, 2, 3]]))
  return [
    { id: 'k3', station: 'pm1', lernziel: ZIEL_MAL, titel: 'Eine Kette aus zwei Ketten', teile: [produktTeil(L, niveau === 'schwer' ? drei : zwei()), produktTeil(M, einzel)] },
    { id: 'k4', station: 'pm4', lernziel: ZIEL_MAL, titel: 'Zahlen und Potenzen', teile: [produktTeil(M, [{ k, e: p }, { k: k2, e: q }]), wert] },
  ]
}
