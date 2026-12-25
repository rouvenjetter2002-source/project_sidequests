/* 2. Sek, Lektion 5 «Klammern und binomische Formeln», Schritt 3: Klammer im Quadrat.
   Ein Quadrat mit der Seite kL+b besteht aus dem grossen Quadrat (kL)², zwei gleichen Stücken kbL und dem kleinen Quadrat b². Alle Zahlen hängen vom Kind ab. */
import type { FelderBild } from './felder'
import type { KontrollAufgabe } from './lernenL1'
import { fallen, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import type { Rueckmeldung } from './lernenSek2L5'
import { buchstaben, fremderBuchstabe, satz, zeilen, type FelderAufgabe, type FelderBilder, type FelderPlan, type FelderStation, type FeldKarte } from './lernenSek2L5Klammer'
import { lesePoly, normiereTerm } from './termEingabe'
import type { AufgabeTeil } from './types'

/** Quadrat mit der Seite kL+b */
export interface Quadrat { L: string; k: number; b: number }
const vor = (x: number, L: string) => `${x === 1 ? '' : x}${L}`
export const seiteVon = (q: Quadrat) => `${vor(q.k, q.L)}+${q.b}`
export const hoch2 = (q: Quadrat) => `(${seiteVon(q)})²`
/** Fläche von einem der beiden gleichen Stücke */
export const stueckVon = (q: Quadrat) => vor(q.k * q.b, q.L)
export const beideStuecke = (q: Quadrat) => vor(2 * q.k * q.b, q.L)
const gross = (q: Quadrat) => vor(q.k * q.k, `${q.L}²`)
export const quadratTerm = (q: Quadrat) => `${gross(q)}+${beideStuecke(q)}+${q.b * q.b}`
export const langesQuadrat = (q: Quadrat) => `${gross(q)}+${stueckVon(q)}+${stueckVon(q)}+${q.b * q.b}`
/** Nur die beiden Quadrate, ohne die Stücke */
export const nurQuadrate = (q: Quadrat) => `${gross(q)}+${q.b * q.b}`
export const viererVon = (q: Quadrat): [string, string, string, string] => [gross(q), stueckVon(q), stueckVon(q), String(q.b * q.b)]
export const quadratBild = (q: Quadrat, felder?: [string, string, string, string], mehr: Partial<FelderBild> = {}): FelderBild => ({ art: 'felder', L: q.L, ...(q.k > 1 ? { k: q.k } : {}), p: q.b, q: q.b, ...(felder ? { felder } : {}), ...mehr })
/** Beide Quadrate liegen schon da, die zwei Stücke fehlen */
export const mitLuecken = (q: Quadrat, stueck = '', mehr: Partial<FelderBild> = {}) => quadratBild(q, [gross(q), stueck, stueck, String(q.b * q.b)], mehr)
export const vollesQuadrat = (q: Quadrat, mehr: Partial<FelderBild> = {}) => quadratBild(q, viererVon(q), mehr)
/** Dasselbe Quadrat mit einer Zahl statt dem Buchstaben */
export const wertBild = (q: Quadrat, n: number, mehr: Partial<FelderBild> = {}) => quadratBild(q, [String((q.k * n) ** 2), String(q.k * n * q.b), String(q.k * n * q.b), String(q.b * q.b)], { n, ...mehr })
export const N_MIN = 2, N_MAX = 8

/* ---------- Rückmeldungen ---------- */
/** Typische falsche Terme mit ihrem Tipp */
export function quadratFehler(q: Quadrat): [string, string][] {
  const { L, k, b } = q, g = gross(q), m = beideStuecke(q), bb = b * b
  return ([
    [nurQuadrate(q), 'Im grossen Quadrat fehlen noch zwei Stücke. Welche?'],
    [`${g}+${stueckVon(q)}+${bb}`, `Das Stück ${stueckVon(q)} kommt nicht nur einmal vor. Wie oft brauchst du es?`],
    [`${g}+${m}+${2 * b}`, `Das kleine Quadrat ist ${b} lang und ${b} breit. Wie gross ist seine Fläche?`],
    [`${g}+${m}+${b}`, `Das kleine Quadrat ist ${b} lang und ${b} breit. Wie gross ist seine Fläche?`],
    ...(k > 1 ? [[`${vor(k, `${L}²`)}+${m}+${bb}`, `Das grosse Quadrat ist ${k}${L} lang und ${k}${L} breit. Wie gross ist seine Fläche?`], [`${g}+${vor(2 * b, L)}+${bb}`, `Ein Stück ist ${k}${L} lang und ${b} breit. Wie gross sind zwei davon?`]] : []),
  ] as [string, string][]).filter(([x], i, l) => x !== quadratTerm(q) && l.findIndex(([y]) => y === x) === i)
}
const anzahlTeile = (t: string) => normiereTerm(t).match(/[^+−]+/g)?.length ?? 0
const gleichePoly = (x: string, y: string) => { const a = lesePoly(x), b = lesePoly(y); return !!a && !!b && a.q === b.q && a.a === b.a && a.b === b.b && a.k === b.k }
/** Rückmeldung zu einem Term. null: richtig und kurz */
export function termTipp(eingabe: string, a: { richtig: string; fallen: [string, string][]; tipp: string }): Rueckmeldung | null {
  const L = a.richtig.match(/[a-z]/)![0], fremd = fremderBuchstabe(eingabe, L)
  if (fremd) return fremd
  if (/[()]/.test(normiereTerm(eingabe))) return { text: 'Schreibe den Term ohne Klammer.', kurz: true }
  if (!lesePoly(eingabe)) return { text: `Schreibe einen Term mit ${L}.`, kurz: true }
  if (gleichePoly(eingabe, a.richtig)) return anzahlTeile(eingabe) > anzahlTeile(a.richtig) ? { text: 'Das stimmt. Fasse den Term noch zusammen.', kurz: true } : null
  return { text: a.fallen.find(([x]) => gleichePoly(eingabe, x))?.[1] ?? a.tipp }
}
export const TIPP_VIER = 'Das Quadrat besteht aus vier Teilen. Berechne jeden Teil einzeln.'
/** Rückmeldung zum Unterschied in einer Zeile der Tabelle. null: richtig */
export function unterschiedTipp(zahl: number, n: number, q: Quadrat): string | null {
  const s = q.k * n * q.b, ganz = (q.k * n + q.b) ** 2
  if (zahl === 2 * s) return null
  return zahl === s ? `Bei ${q.L} = ${n} ist das nur eines der beiden Stücke.` : `Bei ${q.L} = ${n} stimmt es noch nicht. Rechne ${ganz} − ${ganz - 2 * s}.`
}

/* ---------- Bausteine für Aufgaben ---------- */
type Mehr = { rede?: string; text?: string; hinweise?: string[]; geloest?: FelderBilder }
const danachVon = (q: Quadrat) => `${hoch2(q)} = ${quadratTerm(q)}`
const flaeche = (q: Quadrat, bild: FelderBilder, mehr: Mehr = {}): FelderAufgabe => ({ art: 'term', hochzahl: true, bild, geloest: bild.art === 'felder' ? vollesQuadrat(q) : zeilen(danachVon(q)), text: `Schreibe ${hoch2(q)} ohne Klammer, so kurz wie möglich.`, richtig: quadratTerm(q), fallen: quadratFehler(q), tipp: TIPP_VIER, hinweise: ['Aus welchen vier Teilen besteht das Quadrat mit dieser Seite?', 'Schreibe zuerst das grosse Quadrat, dann die beiden Stücke zusammen, dann das kleine Quadrat.'], danach: danachVon(q), ...mehr })
const legen = (r: Zufall, q: Quadrat, falsche: string[], mehr: Mehr = {}): FelderAufgabe => {
  const s = stueckVon(q), extra = falsche.filter((x, i) => x !== s && falsche.indexOf(x) === i), g = vor(q.k, q.L)
  return { art: 'legen', L: q.L, p: q.b, q: q.b, fest: [0, 3], bild: mitLuecken(q), geloest: vollesQuadrat(q),
    karten: r.mischen([{ text: s, ziel: 1, tipp: `Dieses Stück ist ${q.b} lang und ${g} breit. Welche Karte passt?` }, { text: s, ziel: 2, tipp: `Dieses Stück ist ${g} lang und ${q.b} breit. Welche Karte passt?` }, ...extra.map((t): FeldKarte => ({ text: t, ziel: -1, tipp: '' }))]),
    text: `Zieh die beiden fehlenden Stücke ins Quadrat oder tippe Karte und Feld an. ${extra.length === 1 ? 'Eine Karte bleibt' : 'Zwei Karten bleiben'} übrig.`, tipp: '', hinweise: ['Schau am Rand nach, wie lang und wie breit jedes Stück ist.', 'Eine Fläche ist Länge ⋅ Breite. Vergleiche die beiden Stücke miteinander.'], danach: `Die beiden fehlenden Stücke sind je ${s} gross.`, ...mehr }
}
const beide = (q: Quadrat, bild: FelderBilder, mehr: Mehr = {}): FelderAufgabe => ({ art: 'term', bild, geloest: quadratBild(q, viererVon(q), { hell: [1, 2] }), text: 'Wie gross sind die beiden fehlenden Stücke zusammen? Schreibe einen Term.', richtig: beideStuecke(q), fallen: stueckFallen(q), tipp: `Ein Stück ist ${vor(q.k, q.L)} lang und ${q.b} breit. Wie gross sind zwei davon?`, hinweise: ['Wie lang und wie breit ist eines dieser Stücke?', 'Berechne zuerst ein Stück. Es kommt zweimal vor.'], danach: `Beide Stücke zusammen sind ${beideStuecke(q)} gross.`, ...mehr })
const stueckFallen = (q: Quadrat): [string, string][] => ([[stueckVon(q), 'Das ist erst ein Stück.'], [`${gross(q).replace(/^\d*/, String(2 * q.k * q.b))}`, `Eine Seite vom Stück hat ein ${q.L}, die andere nicht.`], [String(q.b * q.b), 'So gross ist das kleine Quadrat.'], [quadratTerm(q), 'Das ist das ganze Quadrat.']])

/* ---------- Zahlen ---------- */
const BIS: Record<Niveau, number> = { leicht: 5, mittel: 9, schwer: 9 }
/** Verschiedene Zahlen von «ab» bis 5 (leicht) oder 9 */
const zahlen = (r: Zufall, niveau: Niveau, ab = 2): number[] => r.mischen(Array.from({ length: BIS[niveau] - ab + 1 }, (_, i) => ab + i))
const zweites = (niveau: Niveau, L: string, b: number, r: Zufall): Quadrat => (niveau === 'schwer' ? { L, k: r.wahl([2, 3]), b: Math.min(b, 6) } : { L, k: 1, b })

/* ═══════ Station 1: Was fehlt noch? (dasselbe Quadrat wie in der Theorie) ═══════ */
function wasFehlt(r: Zufall, niveau: Niveau): FelderStation {
  const b = r.wahl(zahlen(r, niveau, 3)), [b2, b3] = zahlen(r, niveau).filter((x) => x !== b), [L, M] = r.mischen(['a', 'x'])
  const z: Quadrat = { L: 'n', k: 1, b }, y = zweites(niveau, L, b2, r), x: Quadrat = { L: M, k: 1, b: b3 }
  const falsche = r.mischen([String(b), `${b}n²`, `n+${b}`]).slice(0, niveau === 'leicht' ? 1 : 2)
  const aufgaben: FelderAufgabe[] = [
    legen(r, z, falsche), flaeche(z, vollesQuadrat(z)),
    beide(y, mitLuecken(y, '?', { hell: [1, 2] }), { rede: `Das ist ein neues Quadrat. Seine Seite ist ${seiteVon(y)}.` }), flaeche(y, mitLuecken(y)),
  ]
  if (niveau === 'leicht') aufgaben.push(flaeche(x, quadratBild(x), { rede: `Jetzt berechnest du alle vier Teile selbst. Die Seite ist ${seiteVon(x)}.` }))
  if (niveau === 'schwer') aufgaben.push(satz(vollesQuadrat(z, { term: danachVon(z) }), `Warum ist ${hoch2(z)} nicht einfach ${nurQuadrate(z)}? Erkläre es in einem Satz.`, `Neben den beiden Quadraten gibt es noch zwei gleiche Stücke, und jedes ist ${stueckVon(z)} gross.`, 'Hier siehst du noch einmal das erste Quadrat.'))
  return { garten: { L: 'n', p: b, q: b }, rede: `Das ist das Quadrat aus der Theorie. Seine Seite ist ${seiteVon(z)}.`, bildText: 'Ein Quadrat aus vier Teilen', aufgaben, lob: 'Merke dir: Zu den beiden Quadraten kommen immer zwei gleiche Stücke dazu.' }
}

/* ═══════ Station 2: Das Quadrat wächst ═══════ */
function waechst(r: Zufall, niveau: Niveau): FelderStation {
  const [b, b2] = zahlen(r, niveau), [L] = r.mischen(['a', 'x']), z: Quadrat = { L: 'n', k: 1, b }, y = zweites(niveau, L, b2, r)
  const werte = r.mischen([3, 4, 5, 6, 7, 8]).slice(0, 3).sort((x, w) => x - w), n = r.wahl([10, 20, 30])
  const aufgaben: FelderAufgabe[] = [
    { art: 'wachsen', q: z, werte, bild: wertBild(z, N_MIN), geloest: wertBild(z, werte[2], { hell: [1, 2] }), text: `Stelle n ein und fülle die Tabelle aus. Um wie viel ist ${hoch2(z)} grösser als ${nurQuadrate(z)}?`, tipp: '', hinweise: ['Stelle im Bild zuerst die Zahl aus der Zeile ein. Dann siehst du beide Werte.', 'Der Unterschied ist der grössere Wert − der kleinere Wert. Vergleiche ihn mit den Stücken im Bild.'], danach: `Unterschied: ${werte.map((w) => `${2 * b * w} bei n = ${w}`).join(', ')}.` },
    { ...beide(z, zeilen(...werte.map((w) => `n = ${w}: ${2 * b * w} mehr`))), text: 'Wie heisst der Unterschied als Term mit n?', tipp: 'Teile einen Unterschied durch sein n. Was kommt bei jeder Zeile heraus?', hinweise: ['Vergleiche in jeder Zeile den Unterschied mit n.', 'Teile den Unterschied durch n. Es kommt immer dieselbe Zahl heraus.'], danach: `Der Unterschied ist immer ${beideStuecke(z)}. So gross sind die beiden Stücke zusammen.` },
    { art: 'zahl', rede: `Jetzt ist n viel grösser.`, bild: zeilen(hoch2(z), nurQuadrate(z), `n = ${n}`), geloest: zeilen(`Unterschied: ${beideStuecke(z)}`, `n = ${n}: ${2 * b} ⋅ ${n} = ${2 * b * n}`), text: `Um wie viel ist ${hoch2(z)} grösser als ${nurQuadrate(z)}, wenn n = ${n} ist?`, vor: 'Unterschied: ', nach: '', richtig: 2 * b * n, fallen: fallen(2 * b * n, [[b * n, 'Das ist erst ein Stück.'], [(n + b) ** 2, `Das ist der Wert von ${hoch2(z)}. Gesucht ist der Unterschied.`], [n * n + b * b, `Das ist der Wert von ${nurQuadrate(z)}. Gesucht ist der Unterschied.`], [2 * b + n, 'Der Term heisst nicht Zahl + n. Multipliziere.']]), tipp: 'Setze die Zahl in deinen Term für den Unterschied ein.', hinweise: ['Du musst nicht beide Terme ausrechnen. Welcher Term sagt dir den Unterschied?', 'Setze die Zahl in den Term für die beiden Stücke ein.'], danach: `${2 * b} ⋅ ${n} = ${2 * b * n}` },
  ]
  if (niveau !== 'leicht') aufgaben.push(beide(y, zeilen(hoch2(y), nurQuadrate(y)), { rede: 'Jetzt findest du den Unterschied ohne Tabelle.', text: `Um wie viel ist ${hoch2(y)} grösser als ${nurQuadrate(y)}? Schreibe einen Term.`, hinweise: ['Welche Teile vom grossen Quadrat fehlen im zweiten Term?', 'Berechne zuerst ein Stück. Es kommt zweimal vor.'] }))
  if (niveau === 'schwer') aufgaben.push(satz(wertBild(z, 6, { hell: [1, 2] }), 'Warum wird der Unterschied immer grösser, wenn n wächst? Erkläre es in einem Satz.', `Der Unterschied sind die beiden Stücke, und die werden länger, wenn n wächst.`, 'Schau noch einmal auf die beiden hellen Stücke.'))
  return { rede: `Wenn n wächst, wächst auch das Quadrat. Vergleiche ${hoch2(z)} mit ${nurQuadrate(z)}.`, bildText: 'Ein Quadrat, bei dem du n einstellst', aufgaben, lob: 'Merke dir: Der Unterschied sind immer die beiden gleichen Stücke.' }
}

/* ═══════ Station 3: Wo steckt der Fehler? ═══════ */
type Fehlerart = 'summe' | 'ohne' | 'verloren' | 'hoch' | 'doppelt' | 'vorne'
export interface Rechnung { zeilen: string[]; falsch: number; warum: string }
/** Eine fertige Rechnung mit genau einem Fehler. Danach wird mit dem Fehler richtig weitergerechnet */
export function falscheRechnung(q: Quadrat, art: Fehlerart): Rechnung {
  const { L, k, b } = q, s = seiteVon(q), st = stueckVon(q), g = gross(q), anfang = [hoch2(q), `= (${s})(${s})`]
  switch (art) {
    case 'summe': return { zeilen: [...anfang, `= ${g}+${st}+${st}+${2 * b}`, `= ${g}+${beideStuecke(q)}+${2 * b}`], falsch: 2, warum: `Das kleine Quadrat ist ${b} ⋅ ${b} = ${b * b} gross.` }
    case 'ohne': return { zeilen: [...anfang, `= ${g}+${b}²`, `= ${nurQuadrate(q)}`], falsch: 2, warum: `Die beiden Stücke mit ${st} fehlen.` }
    case 'verloren': return { zeilen: [...anfang, `= ${langesQuadrat(q)}`, `= ${g}+${st}+${b * b}`], falsch: 3, warum: `Zwei Stücke mit ${st} sind zusammen ${beideStuecke(q)} gross.` }
    case 'hoch': return { zeilen: [...anfang, `= ${langesQuadrat(q)}`, `= ${g}+${beideStuecke(q)}²+${b * b}`], falsch: 3, warum: `${st} und ${st} sind zusammen ${beideStuecke(q)}, ohne Hochzahl.` }
    case 'doppelt': return { zeilen: [hoch2(q), `= 2(${s})`, `= ${vor(2 * k, L)}+${2 * b}`], falsch: 1, warum: 'Die Klammer wird mit sich selbst multipliziert, nicht mit 2.' }
    case 'vorne': return { zeilen: [...anfang, `= ${vor(k, `${L}²`)}+${st}+${st}+${b * b}`, `= ${vor(k, `${L}²`)}+${beideStuecke(q)}+${b * b}`], falsch: 2, warum: `Das grosse Quadrat ist ${k}${L} lang und ${k}${L} breit, also ${g} gross.` }
  }
}
function fehlerSuche(r: Zufall, niveau: Niveau): FelderStation {
  const [L, M] = buchstaben(r), [b, b2] = zahlen(r, niveau, 3), [A, B] = r.mischen(NAMEN)
  const arten = r.mischen<Fehlerart>(niveau === 'leicht' ? ['summe', 'ohne', 'doppelt'] : ['summe', 'ohne', 'verloren', 'hoch', 'doppelt'])
  const z: Quadrat = { L, k: 1, b }, y = zweites(niveau, M, b2, r)
  const paar = (q: Quadrat, art: Fehlerart, NAME: string, mehr: Mehr = {}): FelderAufgabe[] => {
    const f = falscheRechnung(q, art), liste = f.zeilen
    return [
      { art: 'wahl', richtig: f.falsch, tipps: liste.map((_, i) => (i === 0 ? 'Das ist die Aufgabe selbst. Der Fehler passiert erst später.' : i < f.falsch ? 'Diese Zeile stimmt noch. Der Fehler passiert später.' : 'Hier wurde richtig weitergerechnet. Der Fehler ist schon vorher passiert.')), bild: { art: 'wahl', zeilen: liste, nummern: true }, geloest: { art: 'wahl', zeilen: liste, nummern: true, falsch: f.falsch }, text: 'In welcher Zeile passiert der Fehler? Tippe sie an.', tipp: '', hinweise: ['Vergleiche jede Zeile mit der Zeile davor. Passt beides zusammen?', `Setze für ${q.L} eine kleine Zahl ein. Ab welcher Zeile kommt etwas anderes heraus?`], danach: `Zeile ${f.falsch + 1} ist falsch. ${f.warum}`, ...mehr },
      flaeche(q, niveau === 'leicht' ? quadratBild(q) : { art: 'wahl', zeilen: liste, nummern: true, falsch: f.falsch }, { text: `Verbessere die Rechnung von ${NAME}. Wie heisst die letzte Zeile richtig?`, ...(niveau === 'leicht' ? {} : { geloest: zeilen(danachVon(q)) }) }),
    ]
  }
  const aufgaben = [...paar(z, arten[0], A), ...paar(y, niveau === 'schwer' ? 'vorne' : arten[1], B, { rede: `Auch ${B} hat einen Fehler gemacht.` })]
  if (niveau === 'schwer') aufgaben.push(satz(zeilen(hoch2(z), falscheRechnung(z, arten[0]).zeilen.at(-1)!.slice(2)), `Wie kannst du mit einer Zahl für ${L} prüfen, ob zwei Terme gleich sind? Erkläre es in einem Satz.`, `Ich setze in beide Terme dieselbe Zahl ein, und wenn etwas Verschiedenes herauskommt, sind sie nicht gleich.`, `Das sind der erste und der letzte Term von ${A}.`))
  return { rede: `${A} hat ${hoch2(z)} ausgerechnet. In einer Zeile ist ein Fehler passiert.`, bildText: 'Eine Rechnung mit einem Fehler', aufgaben, lob: 'Merke dir: Schreibe die Klammer zuerst zweimal auf. Dann vergisst du keinen Teil.' }
}

/* ═══════ Station 4: Zurück zum Quadrat ═══════ */
const seitenFallen = (q: Quadrat): [string, string][] => ([[`${vor(q.k, q.L)}+${2 * q.b}`, 'Die Zahl in der Mitte gehört zu zwei Stücken. Schau auf das kleine Quadrat.'], [`${vor(q.k, q.L)}+${q.b * q.b}`, `${q.b * q.b} ist die Fläche vom kleinen Quadrat. Wie lang ist seine Seite?`], [String(q.b), 'So lang ist nur das kleine Quadrat. Das grosse Quadrat gehört auch zur Seite.'], [quadratTerm(q), 'Das ist die Fläche. Gesucht ist die Länge einer Seite.'], ...(q.k > 1 ? [[`${q.L}+${q.b}`, `Das grosse Quadrat ist ${gross(q)} gross. Wie lang ist seine Seite?`], [`${q.k * q.k}${q.L}+${q.b}`, `Das grosse Quadrat ist ${gross(q)} gross. Wie lang ist seine Seite?`]] : [])] as [string, string][]).filter(([x], i, l) => x !== seiteVon(q) && l.findIndex(([y]) => y === x) === i)
const mitteFallen = (q: Quadrat) => fallen(2 * q.b, [[q.b, 'Das ist erst ein Stück. Es kommt zweimal vor.'], [q.b * q.b, 'So gross ist das kleine Quadrat. Gesucht sind die beiden Stücke.'], [4 * q.b, 'Es gibt nur zwei Stücke.']])
function zurueck(r: Zufall, niveau: Niveau): FelderStation {
  const [L, M, N] = buchstaben(r), [b, b2, b3] = zahlen(r, niveau), [w] = zahlen(r, niveau, 3), z: Quadrat = { L, k: 1, b }, y = zweites(niveau, M, b2, r), x: Quadrat = { L: N, k: 1, b: b3 }, v: Quadrat = { L, k: 1, b: w }
  const seite = (q: Quadrat, mitBild: boolean, mehr: Mehr = {}): FelderAufgabe => ({ art: 'term', bild: mitBild ? mitLuecken(q, '', { ohneSeiten: true, term: `Fläche: ${quadratTerm(q)}` }) : zeilen(quadratTerm(q)), geloest: mitBild ? vollesQuadrat(q, { term: `${quadratTerm(q)} = ${hoch2(q)}` }) : zeilen(`${quadratTerm(q)} = ${hoch2(q)}`), text: `Ein Quadrat hat die Fläche ${quadratTerm(q)}. Wie lang ist eine Seite?`, richtig: seiteVon(q), fallen: seitenFallen(q), tipp: 'Suche zuerst die Seite vom grossen und dann die Seite vom kleinen Quadrat.', hinweise: ['Schau auf die letzte Zahl. So gross ist das kleine Quadrat. Wie lang ist seine Seite?', 'Prüfe danach, ob auch die beiden Stücke in der Mitte passen.'], danach: `Die Seite ist ${seiteVon(q)}, denn ${hoch2(q)} = ${quadratTerm(q)}.`, ...mehr })
  const mitte = `${N}²+__${N}+${b3 * b3}`
  const aufgaben: FelderAufgabe[] = [
    seite(z, true), seite(y, niveau === 'leicht', { rede: niveau === 'leicht' ? 'Das ist ein neues Quadrat.' : 'Jetzt suchst du die Seite ohne Bild.' }),
    { art: 'zahl', rede: 'Bei diesem Quadrat fehlt eine Zahl.', bild: niveau === 'leicht' ? mitLuecken(x, '', { term: `Fläche: ${mitte}` }) : zeilen(mitte), geloest: vollesQuadrat(x, { term: danachVon(x) }), text: `Ein Quadrat hat die Fläche ${mitte}. Welche Zahl fehlt?`, vor: 'Zahl: ', nach: '', richtig: 2 * b3, fallen: mitteFallen(x), tipp: 'Wie lang ist die Seite vom kleinen Quadrat? Berechne damit die beiden Stücke.', hinweise: ['Wie lang ist die Seite vom kleinen Quadrat?', `Berechne damit ein Stück. Wie viele ${N} sind es bei zwei Stücken?`], danach: `Ein Stück ist ${stueckVon(x)} gross, zwei Stücke sind ${beideStuecke(x)}.` },
  ]
  if (niveau !== 'leicht') {
    const liste = r.mischen([quadratTerm(v), `${L}²+${w}${L}+${w * w}`, `${L}²+${2 * w}${L}+${2 * w}`, `${L}²+${2 * w + 2}${L}+${w * w}`]), richtig = liste.indexOf(quadratTerm(v))
    const wahl = { art: 'wahl' as const, zeilen: liste }
    aufgaben.push({ art: 'wahl', rede: 'Hier siehst du vier Flächen.', richtig, tipps: liste.map((t) => (t.endsWith(`+${2 * w}`) ? `Prüfe zuerst die letzte Zahl. Welche Zahl ergibt mit sich selbst multipliziert ${2 * w}?` : `Das kleine Quadrat hätte die Seite ${w}. Passen dann auch die beiden Stücke in der Mitte?`)), bild: wahl, geloest: { ...wahl, richtig }, text: `Nur eine dieser Flächen gehört zu einem Quadrat mit der Seite ${L}+__. Tippe sie an.`, tipp: '', hinweise: ['Suche zuerst bei jeder Fläche die Seite vom kleinen Quadrat.', 'Prüfe dann, ob in der Mitte zwei gleiche Stücke mit dieser Seite stehen.'], danach: `${quadratTerm(v)} = ${hoch2(v)}` })
  }
  if (niveau === 'schwer') { const falsch = `${N}²+${2 * b3 + 2}${N}+${b3 * b3}`; aufgaben.push(satz(zeilen(falsch), `Warum gehört ${falsch} nicht zu einem Quadrat mit der Seite ${seiteVon(x)}? Erkläre es in einem Satz.`, `Bei der Seite ${seiteVon(x)} müssten in der Mitte ${beideStuecke(x)} stehen, nicht ${2 * b3 + 2}${N}.`, 'Diese Fläche sieht nur fast richtig aus.')) }
  return { rede: 'Jetzt geht es zurück. Du kennst die Fläche vom Quadrat und suchst seine Seite.', bildText: 'Ein Quadrat, dessen Seite gesucht ist', aufgaben, lob: 'Merke dir: Die letzte Zahl verrät die Seite vom kleinen Quadrat. Die Mitte ist die Probe.' }
}

export const STATIONEN_QUADRAT: FelderPlan[] = [
  { id: 'kq1', titel: 'Was fehlt noch?', bau: wasFehlt },
  { id: 'kq2', titel: 'Das Quadrat wächst', bau: waechst },
  { id: 'kq3', titel: 'Wo steckt der Fehler?', bau: fehlerSuche },
  { id: 'kq4', titel: 'Zurück zum Quadrat', bau: zurueck },
]
export const ZIEL_QUADRAT = 'tv-6-2-quadrat'
export const merksatzQuadrat = (b: number) => `Das Quadrat von n+${b} besteht aus n², zwei gleichen Rechtecken und einem kleinen Quadrat. Vergiss die zwei Rechtecke nicht.`

/* ═══════ Lernkontrolle ═══════ */
export function kontrolleQuadrat(niveau: Niveau, nr: number): KontrollAufgabe[] {
  /* Jeder Platz in der Klasse bekommt ein anderes Paar von Zahlen und Buchstaben */
  const n = BIS[niveau] - 1, i = nr % n, j = Math.floor(nr / n) % 3, b = 2 + i, weiter = 1 + (Math.floor(nr / (3 * n)) % (n - 1)), b2 = 2 + ((i + weiter) % n), b3 = 2 + ((i + n - weiter) % n), L = ['x', 'a', 'n'][j], M = ['a', 'n', 'x'][j]
  const alsFehler = (l: [string, string][]) => l.map(([antwort, text]) => ({ antwort, text }))
  const aus = (q: Quadrat): AufgabeTeil => ({ frage: `Multipliziere aus: ${hoch2(q)}. Eine Hochzahl tippst du mit ^, zum Beispiel x^2 für x².`, art: 'term', kurz: true, etikett: 'Term:', richtig: quadratTerm(q), hinweise: ['Stell dir ein Quadrat mit dieser Seite vor. Aus wie vielen Teilen besteht es?', 'Es gibt zwei Quadrate und dazu zwei gleiche Stücke.', `Ein Stück ist ${vor(q.k, q.L)} lang und ${q.b} breit. Es kommt zweimal vor.`], fehler: alsFehler(quadratFehler(q)) })
  const seite = (q: Quadrat): AufgabeTeil => ({ frage: `Ein Quadrat hat die Fläche ${quadratTerm(q)}. Wie lang ist eine Seite? Schreibe einen Term.`, art: 'term', kurz: true, etikett: 'Seite:', richtig: seiteVon(q), hinweise: ['Aus welchen Teilen besteht das Quadrat?', 'Die letzte Zahl ist die Fläche vom kleinen Quadrat. Wie lang ist seine Seite?', `Das grosse Quadrat ist ${gross(q)} gross. Die Seite beginnt also mit ${vor(q.k, q.L)}.`], fehler: alsFehler(seitenFallen(q)) })
  const unterschied = (q: Quadrat): AufgabeTeil => ({ frage: `Um wie viel ist ${hoch2(q)} grösser als ${nurQuadrate(q)}? Schreibe einen Term.`, art: 'term', kurz: true, etikett: 'Term:', richtig: beideStuecke(q), hinweise: ['Welche Teile vom Quadrat fehlen im zweiten Term?', 'Es fehlen zwei gleiche Stücke.', `Ein Stück ist ${vor(q.k, q.L)} lang und ${q.b} breit.`], fehler: alsFehler(stueckFallen(q).filter(([x]) => x !== beideStuecke(q))) })
  const eins = (B: string, zahl: number): Quadrat => ({ L: B, k: 1, b: zahl }), zwei = (B: string, zahl: number): Quadrat => ({ L: B, k: niveau === 'schwer' ? 2 : 1, b: zahl })
  if (niveau === 'leicht') return [{ id: 'k3', station: 'kq1', lernziel: ZIEL_QUADRAT, titel: 'Klammer im Quadrat', teile: [aus(eins(L, b)), seite(eins(M, b2))] }]
  return [
    { id: 'k5', station: 'kq1', lernziel: ZIEL_QUADRAT, titel: 'Quadrat ausmultiplizieren', teile: [aus(eins(L, b)), aus(zwei(M, b2))] },
    { id: 'k6', station: 'kq4', lernziel: ZIEL_QUADRAT, titel: 'Seite und Unterschied', teile: [seite(zwei(M, b)), unterschied(eins(L, b3))] },
  ]
}
